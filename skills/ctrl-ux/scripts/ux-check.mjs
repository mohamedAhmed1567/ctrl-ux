#!/usr/bin/env node
// ctrl-ux checker — opens a page in Playwright and reports UX problems a
// reviewer can measure: missing screen states, contrast, touch-target size,
// focus visibility, overflow, labels, RTL/Arabic problems and AI-look tells.
//
// Usage:
//   node ux-check.mjs <url-or-html-file> [options]
//
// Options:
//   --mobile               390x844 viewport, touch, DPR 2 (default: 1280x800)
//   --width N --height N   custom viewport
//   --theme light|dark     emulate color scheme; dark also sets data-theme="dark" and .dark on <html>
//   --rtl                  force RTL/Arabic checks (auto when <html dir="rtl"> or lang is ar/he/fa/ur)
//   --states a,b,c         required states per screen (default: loading,empty,error,success,offline)
//   --no-states            skip the state-coverage check (e.g. for a single marketing page)
//   --max-focus N          how many Tab stops to test for visible focus (default 40)
//   --screenshot FILE      save a full-page screenshot
//   --json FILE            save the full report as JSON
//   --wait MS              extra wait after load (default 300)
//
// Exit code: 0 = no blocking problems, 1 = blocking problems, 2 = could not run.
//
// Part of the ctrl-ux plugin by Ctrl + AI. MIT license.

import { existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// ---------- args ----------
const argv = process.argv.slice(2);
const opts = { mobile: false, theme: 'light', rtl: false, states: ['loading', 'empty', 'error', 'success', 'offline'], checkStates: true, maxFocus: 40, wait: 300 };
let target = null;
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  const next = () => argv[++i];
  if (a === '--mobile') opts.mobile = true;
  else if (a === '--width') opts.width = Number(next());
  else if (a === '--height') opts.height = Number(next());
  else if (a === '--theme') opts.theme = next();
  else if (a === '--rtl') opts.rtl = true;
  else if (a === '--states') opts.states = next().split(',').map((s) => s.trim()).filter(Boolean);
  else if (a === '--no-states') opts.checkStates = false;
  else if (a === '--max-focus') opts.maxFocus = Number(next());
  else if (a === '--screenshot') opts.screenshot = next();
  else if (a === '--json') opts.json = next();
  else if (a === '--wait') opts.wait = Number(next());
  else if (a === '-h' || a === '--help') { printHelp(); process.exit(0); }
  else if (!a.startsWith('--') && !target) target = a;
  else { console.error(`Unknown option: ${a}`); process.exit(2); }
}
if (!target) { printHelp(); process.exit(2); }

function printHelp() {
  console.log('Usage: node ux-check.mjs <url-or-html-file> [--mobile] [--theme dark] [--rtl] [--states loading,empty,error,success,offline] [--no-states] [--screenshot out.png] [--json out.json]');
}

// ---------- load playwright from the skill dir or the user's project ----------
async function loadPlaywright() {
  const tries = ['playwright', 'playwright-core', '@playwright/test'];
  for (const name of tries) {
    try { const m = await import(name); return m.chromium ? m : m.default; } catch {}
  }
  const req = createRequire(path.join(process.cwd(), 'noop.js'));
  for (const name of tries) {
    try { const p = req.resolve(name); const m = await import(pathToFileURL(p).href); return m.chromium ? m : m.default; } catch {}
  }
  console.error('ux-check: Playwright not found.\nInstall it in your project:  npm i -D playwright && npx playwright install chromium');
  process.exit(2);
}

const pw = await loadPlaywright();
const url = existsSync(target) ? pathToFileURL(path.resolve(target)).href : target;
const viewport = opts.mobile ? { width: 390, height: 844 } : { width: 1280, height: 800 };
if (opts.width) viewport.width = opts.width;
if (opts.height) viewport.height = opts.height;

let browser;
try {
  browser = await pw.chromium.launch();
} catch (e) {
  console.error('ux-check: could not start Chromium. Run:  npx playwright install chromium\n' + e.message);
  process.exit(2);
}
const context = await browser.newContext({
  viewport,
  deviceScaleFactor: opts.mobile ? 2 : 1,
  hasTouch: opts.mobile,
  isMobile: opts.mobile,
  colorScheme: opts.theme === 'dark' ? 'dark' : 'light',
  reducedMotion: 'reduce',
});
const page = await context.newPage();
const consoleErrors = [];
page.on('pageerror', (e) => consoleErrors.push(String(e.message || e)));
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

try {
  await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
} catch (e) {
  try { await page.goto(url, { waitUntil: 'load', timeout: 45000 }); } catch (e2) {
    console.error(`ux-check: could not open ${url}\n${e2.message}`);
    await browser.close();
    process.exit(2);
  }
}
if (opts.theme === 'dark') {
  await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; document.documentElement.classList.add('dark'); });
}
await page.evaluate(() => document.fonts && document.fonts.ready);
await page.waitForTimeout(opts.wait);

// ---------- in-page audit ----------
const audit = await page.evaluate(({ forceRtl, requiredStates, checkStates, mobile }) => {
  const issues = [];
  const info = {};
  const add = (level, check, message, samples = []) => issues.push({ level, check, message, samples: samples.slice(0, 6), count: samples.length || 1 });
  if (mobile && !document.querySelector('meta[name=viewport]')) add('block', 'overflow', 'No <meta name="viewport" content="width=device-width, initial-scale=1">: phones render this page zoomed out at ~980px');

  // --- helpers ---
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const colorCache = new Map();
  function toRGBA(str) {
    if (!str) return null;
    if (colorCache.has(str)) return colorCache.get(str);
    let out = null;
    if (str === 'transparent' || str === 'rgba(0, 0, 0, 0)') out = [0, 0, 0, 0];
    else {
      const m = str.match(/^rgba?\(([^)]+)\)$/);
      if (m) {
        const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
        out = [p[0], p[1], p[2], p.length > 3 ? p[3] : 1];
      } else {
        // oklch(), color(), hsl() … let the canvas convert it
        ctx.clearRect(0, 0, 1, 1);
        ctx.fillStyle = '#000';
        ctx.fillStyle = str;
        ctx.fillRect(0, 0, 1, 1);
        const d = ctx.getImageData(0, 0, 1, 1).data;
        out = [d[0], d[1], d[2], d[3] / 255];
      }
    }
    colorCache.set(str, out);
    return out;
  }
  const blend = (fg, bg) => {
    const a = fg[3];
    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
  };
  const lum = (c) => {
    const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

  function visible(el) {
    if (el.closest('[data-na]')) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none') return false;
    // visually-hidden (sr-only) pattern
    if (r.width <= 1 && r.height <= 1) return false;
    if (cs.clip === 'rect(0px, 0px, 0px, 0px)' || cs.clipPath === 'inset(50%)') return false;
    return true;
  }
  function where(el) {
    const scr = el.closest('[data-screen]');
    const st = el.closest('[data-state]');
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const cls = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 3);
    if (cls.length) s += '.' + cls.join('.');
    const ctxs = scr ? ` [${scr.dataset.screen}${st && st.dataset.state ? '/' + st.dataset.state : ''}]` : '';
    const txt = (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 50);
    return `${s}${ctxs}${txt ? ` "${txt}"` : ''}`;
  }
  const ownText = (el) => Array.from(el.childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim();
  const isDisabled = (el) => !!el.closest(':disabled, [aria-disabled="true"], [inert]');
  const AR = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/;

  // Effective background behind an element (walks ancestors, composites alpha).
  function bgOf(el) {
    const layers = [];
    let uncertain = false;
    let opacity = 1;
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      opacity *= Number(cs.opacity);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') uncertain = true;
      const c = toRGBA(cs.backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 0.99) break; }
    }
    let base = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) base = blend(layers[i], base);
    return { bg: base, uncertain: uncertain && layers.every((l) => l[3] < 0.99), opacity };
  }
  // What is actually painted under the text? An absolutely positioned photo,
  // gradient or colored layer behind it is not an ancestor, so check the stack.
  function paintedBg(el) {
    const res = bgOf(el);
    let r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) {
      el.scrollIntoView({ block: 'center', inline: 'center' });
      r = el.getBoundingClientRect();
    }
    const x = Math.min(Math.max(r.left + Math.min(r.width / 2, 12), 0), innerWidth - 1);
    const y = Math.min(Math.max(r.top + r.height / 2, 0), innerHeight - 1);
    const stack = document.elementsFromPoint(x, y);
    const i = stack.indexOf(el);
    if (i < 0) return res;
    const layers = [];
    for (const n of stack.slice(i)) {
      if (n !== el && ['IMG', 'VIDEO', 'CANVAS', 'svg', 'IFRAME'].includes(n.tagName)) return { ...res, uncertain: true };
      const cs = getComputedStyle(n);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return { ...res, uncertain: true };
      const c = toRGBA(cs.backgroundColor);
      if (c && c[3] > 0) { layers.push(c); if (c[3] >= 0.99) break; }
    }
    let base = [255, 255, 255, 1];
    for (let k = layers.length - 1; k >= 0; k--) base = blend(layers[k], base);
    return { bg: base, uncertain: false, opacity: res.opacity };
  }

  const html = document.documentElement;
  const dir = (html.getAttribute('dir') || getComputedStyle(html).direction || '').toLowerCase();
  const lang = (html.getAttribute('lang') || '').toLowerCase();
  const bodyText = document.body ? document.body.innerText : '';
  const arabicShare = bodyText ? (bodyText.match(new RegExp(AR.source, 'g')) || []).length / Math.max(1, bodyText.replace(/\s/g, '').length) : 0;
  const isRtl = forceRtl || dir === 'rtl' || /^(ar|he|fa|ur)/.test(lang) || arabicShare > 0.3;
  info.direction = dir || '(none)';
  info.lang = lang || '(none)';
  info.arabicShare = Math.round(arabicShare * 100) + '%';
  info.rtlChecks = isRtl;

  const all = Array.from(document.querySelectorAll('body *')).filter((el) => !['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'svg', 'path'].includes(el.tagName));

  // ---------- 1. State coverage ----------
  if (checkStates) {
    const screens = new Map();
    document.querySelectorAll('[data-screen]').forEach((el) => {
      const name = el.dataset.screen;
      if (!screens.has(name)) screens.set(name, new Map());
      const states = screens.get(name);
      const own = el.dataset.state;
      if (own) states.set(own, el);
      el.querySelectorAll('[data-state]').forEach((s) => { if (s.closest('[data-screen]') === el) states.set(s.dataset.state, s); });
    });
    document.querySelectorAll('[data-state]').forEach((s) => {
      if (!s.closest('[data-screen]')) add('warn', 'states', `data-state="${s.dataset.state}" is not inside a [data-screen] element`, [where(s)]);
    });
    info.screens = Object.fromEntries([...screens].map(([k, v]) => [k, [...v.keys()]]));
    if (screens.size === 0) {
      add('block', 'states', 'No states gallery found: no [data-screen] elements. Render every screen × state with data-screen/data-state (see references/05-screens.md), or pass --no-states for a single static page.');
    } else {
      const missing = [];
      for (const [name, states] of screens) {
        const miss = requiredStates.filter((s) => !states.has(s));
        if (miss.length) missing.push(`${name}: missing ${miss.join(', ')}`);
      }
      if (missing.length) add('block', 'states', `${missing.length} screen(s) missing required states (${requiredStates.join(', ')}). Add them, or mark impossible ones <section data-screen="x" data-state="y" data-na="reason">.`, missing);
      // quality of specific states
      const noAction = [], noBusy = [];
      for (const [name, states] of screens) {
        for (const [st, el] of states) {
          if (el.hasAttribute('data-na')) continue;
          const actions = el.querySelectorAll('button, a[href], [role=button], input[type=submit]');
          if ((st === 'error' || st === 'empty') && actions.length === 0) noAction.push(`${name}/${st}`);
          if (st === 'loading' && !el.querySelector('[aria-busy="true"], [role=progressbar], [role=status]') && el.getAttribute('aria-busy') !== 'true') noBusy.push(`${name}/loading`);
        }
      }
      if (noAction.length) add('warn', 'states', 'Empty/error states without any action to recover or move forward', noAction);
      if (noBusy.length) add('warn', 'states', 'Loading states not announced to screen readers (add aria-busy="true" on the region or role="status")', noBusy);
    }
  }

  // ---------- 2. Contrast ----------
  const contrastFails = new Map();
  const contrastUnknown = [];
  let textChecked = 0;
  for (const el of all) {
    const t = ownText(el);
    if (!t || !visible(el)) continue;
    if (isDisabled(el)) continue;
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const large = size >= 24 || (size >= 18.66 && weight >= 700);
    const need = large ? 3 : 4.5;
    const { bg, uncertain, opacity } = paintedBg(el);
    let fg = toRGBA(cs.color);
    if (!fg) continue;
    fg = [...fg.slice(0, 3), fg[3] * opacity];
    const fgOn = blend(fg, bg);
    const r = ratio(fgOn, bg);
    textChecked++;
    if (uncertain) { contrastUnknown.push(where(el)); continue; }
    if (r + 0.005 < need) {
      const key = `${hex(fgOn)} on ${hex(bg)} = ${r.toFixed(2)}:1 (needs ${need}:1${large ? ', large text' : ''})`;
      if (!contrastFails.has(key)) contrastFails.set(key, []);
      contrastFails.get(key).push(where(el));
    }
  }
  info.textElementsChecked = textChecked;
  for (const [key, els] of contrastFails) add('block', 'contrast', `Text contrast ${key} — ${els.length} element(s)`, els);
  if (contrastUnknown.length) add('warn', 'contrast', 'Text over a gradient or image: contrast not measurable automatically, check by eye', contrastUnknown);

  // Non-text contrast: input borders
  const weakInputs = [];
  document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]), select, textarea').forEach((el) => {
    if (!visible(el) || isDisabled(el)) return;
    const cs = getComputedStyle(el);
    const { bg } = bgOf(el.parentElement || el);
    const own = toRGBA(cs.backgroundColor);
    const bw = parseFloat(cs.borderBottomWidth) || 0;
    const bc = toRGBA(cs.borderBottomColor);
    const borderR = bw > 0 && bc ? ratio(blend(bc, bg), bg) : 0;
    const fillR = own && own[3] > 0 ? ratio(blend(own, bg), bg) : 0;
    if (Math.max(borderR, fillR) < 3) weakInputs.push(`${where(el)} (boundary ${Math.max(borderR, fillR).toFixed(2)}:1)`);
  });
  if (weakInputs.length) add('warn', 'contrast', 'Input boundary below 3:1 against its background (WCAG 1.4.11): users may not see where to type', weakInputs);

  // ---------- 3. Touch targets ----------
  const INTERACTIVE = 'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=checkbox], [role=radio], [role=switch], [role=menuitem], [role=option], [tabindex]:not([tabindex="-1"])';
  const small = [];
  const seen = new Set();
  let targetsChecked = 0;
  document.querySelectorAll(INTERACTIVE).forEach((el) => {
    let box = el;
    if ((el.type === 'checkbox' || el.type === 'radio') && el.closest('label')) box = el.closest('label');
    if (el.tagName === 'INPUT' && el.id) { const l = document.querySelector(`label[for="${CSS.escape(el.id)}"]`); if (l && !visible(el)) box = l; }
    if (seen.has(box) || !visible(box) || isDisabled(el)) return;
    seen.add(box);
    // inline links inside running text are exempt
    if (el.tagName === 'A' && getComputedStyle(el).display === 'inline') {
      const p = el.parentElement;
      if (p && ownText(p).length > 0) return;
    }
    const r = box.getBoundingClientRect();
    targetsChecked++;
    if (r.width < 43.5 || r.height < 43.5) small.push(`${where(el)} — ${Math.round(r.width)}×${Math.round(r.height)}`);
  });
  info.targetsChecked = targetsChecked;
  if (small.length) add('block', 'targets', `${small.length} touch target(s) smaller than 44×44 px (use min-width/min-height or padding; pseudo-element hit areas are not measured)`, small);

  // ---------- 4. Names & labels ----------
  const unnamed = [];
  document.querySelectorAll('button, a[href], [role=button]').forEach((el) => {
    if (!visible(el)) return;
    const name = (el.innerText || '').trim() || el.getAttribute('aria-label') || el.getAttribute('title') || (el.getAttribute('aria-labelledby') && document.getElementById(el.getAttribute('aria-labelledby'))?.innerText) || el.querySelector('img[alt]:not([alt=""])')?.alt || el.querySelector('svg title')?.textContent;
    if (!name || !String(name).trim()) unnamed.push(where(el) + ' ' + el.outerHTML.slice(0, 80));
  });
  if (unnamed.length) add('block', 'labels', 'Buttons/links with no accessible name (icon-only? add aria-label in the UI language)', unnamed);
  const unlabeled = [];
  document.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]), select, textarea').forEach((el) => {
    if (!visible(el) && !(el.closest('label') && visible(el.closest('label')))) return;
    const has = el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label') || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) || el.getAttribute('title');
    if (!has) unlabeled.push(where(el) + (el.placeholder ? ` (placeholder only: "${el.placeholder}")` : ''));
  });
  if (unlabeled.length) add('block', 'labels', 'Form fields without a label (a placeholder is not a label)', unlabeled);
  const noAlt = Array.from(document.querySelectorAll('img:not([alt])')).filter(visible).map(where);
  if (noAlt.length) add('block', 'labels', 'Images without alt (use alt="" for decorative ones)', noAlt);
  if (!document.querySelector('h1')) add('info', 'labels', 'No <h1> on the page');

  // ---------- 5. Overflow ----------
  const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
  if (sw > cw + 1) add('block', 'overflow', `Page scrolls horizontally: content is ${sw}px wide in a ${cw}px viewport`);
  const spills = [];
  document.querySelectorAll('[data-screen]').forEach((frame) => {
    if (!visible(frame)) return;
    const fr = frame.getBoundingClientRect();
    frame.querySelectorAll('*').forEach((el) => {
      if (!ownText(el) || !visible(el)) return;
      // skip content inside horizontal scrollers
      for (let p = el.parentElement; p && p !== frame; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') return; }
      const r = el.getBoundingClientRect();
      if (r.right > fr.right + 2 || r.left < fr.left - 2) spills.push(where(el));
    });
  });
  if (spills.length) add('block', 'overflow', 'Text spills outside its screen frame (long text not wrapping or truncating?)', spills);
  const clipped = [];
  all.forEach((el) => {
    if (!ownText(el) || !visible(el)) return;
    const cs = getComputedStyle(el);
    if ((cs.overflow === 'hidden' || cs.overflowY === 'hidden') && el.scrollHeight > el.clientHeight + 2 && cs.webkitLineClamp === 'none' && cs.textOverflow !== 'ellipsis') clipped.push(where(el));
  });
  if (clipped.length) add('warn', 'overflow', 'Text clipped vertically by overflow:hidden (check Arabic marks and long text)', clipped);

  // ---------- 6. RTL / Arabic ----------
  if (isRtl) {
    if (dir !== 'rtl') add('block', 'rtl', '<html> has no dir="rtl" although the content is Arabic/RTL');
    if (!lang) add('block', 'rtl', '<html> has no lang attribute (use lang="ar" or "ar-EG")');
    const spaced = [], italic = [], tightLh = [], leftAligned = [], fonts = new Map(), noArFont = [];
    const AR_FONTS = /(ibm plex sans arabic|cairo|tajawal|readex|noto (kufi|sans|naskh) arabic|amiri|almarai|alexandria|changa|el messiri|rubik|vazirmatn|baloo bhaijaan|lalezar|reem kufi|harmattan|markazi|lateef|scheherazade|mada|lemonada|zain|marhey|kufam|rakkas|aref ruqaa|mirza|katibeh|jomhuria|noto sans arabic ui|alyamama|blaka|gulzar|qahiri|beiruti|playpen sans arabic|ruwudu|handjet|thmanyah|somar|ge ss|dubai|diodrum|29lt|bahij|din next arabic|frutiger arabic)/i;
    for (const el of all) {
      const t = ownText(el);
      if (!t || !AR.test(t) || !visible(el)) continue;
      const cs = getComputedStyle(el);
      const size = parseFloat(cs.fontSize);
      const ls = cs.letterSpacing === 'normal' ? 0 : parseFloat(cs.letterSpacing);
      if (Math.abs(ls) > 0.01) spaced.push(`${where(el)} (letter-spacing ${cs.letterSpacing})`);
      if (cs.fontStyle !== 'normal') italic.push(where(el));
      const lh = cs.lineHeight === 'normal' ? null : parseFloat(cs.lineHeight) / size;
      const multiLine = el.getBoundingClientRect().height > size * 2.2;
      const isHeading = /^H[1-6]$/.test(el.tagName) || size >= 22;
      if (lh !== null && multiLine) {
        if (!isHeading && lh < 1.5) tightLh.push(`${where(el)} (line-height ${lh.toFixed(2)})`);
        if (isHeading && lh < 1.25) tightLh.push(`${where(el)} (heading line-height ${lh.toFixed(2)})`);
      }
      if (cs.textAlign === 'left') leftAligned.push(where(el));
      const fam = cs.fontFamily;
      fonts.set(fam, (fonts.get(fam) || 0) + 1);
      if (!AR_FONTS.test(fam) && !noArFont.some((x) => x.startsWith(`font-family: ${fam.slice(0, 60)} `))) noArFont.push(`font-family: ${fam.slice(0, 60)} — e.g. ${where(el)}`);
    }
    info.arabicFontStacks = Object.fromEntries([...fonts].sort((a, b) => b[1] - a[1]).slice(0, 5));
    const loaded = new Set();
    if (document.fonts) document.fonts.forEach((f) => { if (f.status === 'loaded') loaded.add(f.family.replace(/["']/g, '')); });
    info.loadedWebFonts = [...loaded];
    if (spaced.length) add('block', 'rtl', 'Letter-spacing on Arabic text (breaks letter joining; use 0)', spaced);
    if (italic.length) add('block', 'rtl', 'Italic/oblique Arabic text (Arabic has no italic; browsers fake a slant)', italic);
    if (tightLh.length) add('warn', 'rtl', 'Arabic line-height too tight (body ≥ 1.6 recommended, ≥ 1.5 required; headings ≥ 1.3)', tightLh);
    if (leftAligned.length) add('warn', 'rtl', 'Arabic text explicitly aligned left (use text-align: start)', leftAligned);
    if (noArFont.length) add('warn', 'rtl', 'Arabic text not using a known Arabic web font (falls back to a system font?)', noArFont);

    // digits: mixing per screen (or page)
    const scopes = document.querySelectorAll('[data-screen]').length ? Array.from(document.querySelectorAll('[data-screen]')) : [document.body];
    const mixed = [];
    scopes.forEach((s) => {
      const tx = s.innerText || '';
      if (/[0-9]/.test(tx) && /[٠-٩۰-۹]/.test(tx)) mixed.push(s.dataset?.screen ? `${s.dataset.screen}${s.dataset.state ? '/' + s.dataset.state : ''}` : 'page');
    });
    if (mixed.length) add('warn', 'rtl', 'Western (0-9) and Arabic-Indic (٠-٩) digits mixed on the same screen', mixed);

    // bidi: Arabic + phone/signed number/code in one text node without isolation
    const bidi = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const RISKY = /(\+\d[\d\s-]{6,}|[+\-−]\s?\d+(\.\d+)?%?|\b0\d{9,10}\b|[A-Za-z]{2,}-\d+|\b[A-Za-z]+[\w.-]*@[\w.-]+)/;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const tx = n.textContent;
      if (!AR.test(tx) || !RISKY.test(tx)) continue;
      const p = n.parentElement;
      if (!p || !visible(p) || p.closest('bdi, [dir="ltr"]')) continue;
      bidi.push(`${where(p)} — "${tx.trim().slice(0, 60)}"`);
    }
    if (bidi.length) add('warn', 'rtl', 'Mixed-direction run (phone, signed number, code, email) inside Arabic text without <bdi>/dir="ltr" isolation', bidi);

    // inputs that must stay LTR
    const ltrInputs = [];
    document.querySelectorAll('input').forEach((el) => {
      const t = (el.type || '').toLowerCase();
      const hint = `${el.name} ${el.id} ${el.autocomplete} ${el.inputMode}`.toLowerCase();
      if (['tel', 'email', 'url'].includes(t) || /phone|mobile|email|card|otp|cc-number|promo|code/.test(hint)) {
        if (visible(el) && getComputedStyle(el).direction !== 'ltr') ltrInputs.push(where(el));
      }
    });
    if (ltrInputs.length) add('warn', 'rtl', 'Phone/email/card/code inputs should be dir="ltr" (aligned to the end)', ltrInputs);

    // physical properties in stylesheets, inline styles and utility classes
    const phys = new Map();
    const PHYS_PROPS = ['margin-left', 'margin-right', 'padding-left', 'padding-right', 'border-left-width', 'border-right-width', 'border-top-left-radius', 'border-top-right-radius', 'border-bottom-left-radius', 'border-bottom-right-radius'];
    const scan = (rules) => {
      for (const r of rules) {
        if (r.cssRules && !r.selectorText) { scan(r.cssRules); continue; }
        if (!r.style || !r.selectorText) continue;
        if (/\[dir|:dir\(|rtl|ltr/i.test(r.selectorText)) continue;
        const hits = [];
        for (const p of PHYS_PROPS) {
          const v = r.style.getPropertyValue(p);
          if (!v || /^0(px)?$|^auto$/.test(v.trim())) continue;
          const twin = p.includes('left') ? p.replace('left', 'right') : p.replace('right', 'left');
          if (r.style.getPropertyValue(twin) === v) continue; // symmetric left/right is direction-neutral
          hits.push(`${p}: ${v}`);
        }
        for (const p of ['left', 'right']) { const v = r.style.getPropertyValue(p); if (v && v.trim() !== 'auto') hits.push(`${p}: ${v}`); }
        const ta = r.style.getPropertyValue('text-align'); if (ta === 'left' || ta === 'right') hits.push(`text-align: ${ta}`);
        const fl = r.style.getPropertyValue('float'); if (fl === 'left' || fl === 'right') hits.push(`float: ${fl}`);
        if (hits.length) phys.set(r.selectorText.slice(0, 60), hits.join('; '));
      }
    };
    let unreadable = 0;
    for (const sh of Array.from(document.styleSheets)) { try { scan(sh.cssRules); } catch { unreadable++; } }
    const classHits = new Map();
    const PHYS_CLASS = /(^|\s)(-?m[lr]-|p[lr]-|-?left-|-?right-|text-left|text-right|rounded-[lr](-|\s|$)|rounded-[tb][lr]|border-[lr](-|\s|$)|float-(left|right)|space-x-)\S*/g;
    document.querySelectorAll('[class]').forEach((el) => {
      const c = typeof el.className === 'string' ? el.className : '';
      for (const m of c.matchAll(PHYS_CLASS)) { const k = m[0].trim(); if (/(^|:)(rtl|ltr):/.test(k)) continue; classHits.set(k, (classHits.get(k) || 0) + 1); }
    });
    document.querySelectorAll('[style]').forEach((el) => {
      const s = el.getAttribute('style');
      if (/(margin|padding)-(left|right)|(^|;|\s)(left|right)\s*:|text-align:\s*(left|right)/.test(s)) phys.set(`inline style on ${where(el)}`, s.slice(0, 80));
    });
    const physList = [...phys].map(([k, v]) => `${k} { ${v} }`).concat([...classHits].map(([k, n]) => `class ${k} ×${n}`));
    if (physList.length) add('warn', 'rtl', 'Physical left/right properties (use logical: margin-inline-start, ps-/pe-, start-/end-, text-start). Fine only if this product is RTL-only and they are intentional.', physList);
    if (unreadable) info.unreadableStylesheets = unreadable;

    // directional icons — list for a manual mirror check
    const dirIcons = [];
    document.querySelectorAll('button, a, [role=button]').forEach((el) => {
      const name = `${el.getAttribute('aria-label') || ''} ${el.innerText || ''} ${typeof el.className === 'string' ? el.className : ''}`;
      if (el.querySelector('svg, img, i') && /back|next|prev|forward|arrow|chevron|رجوع|ارجع|السابق|التالي|الجاي|كمل/i.test(name) && visible(el)) dirIcons.push(where(el));
    });
    if (dirIcons.length) add('info', 'rtl', 'Directional icons found: confirm they point the RTL way (back → right, next → left)', dirIcons);
  }

  // ---------- 7. AI-look tells (warnings) ----------
  const gradText = [], purple = [], emoji = [], trackedCaps = [], transAll = [];
  const EMOJI = /\p{Extended_Pictographic}/u;
  const hue = (c) => { const [r, g, b] = c.slice(0, 3).map((v) => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); const d = mx - mn; if (!d) return { h: 0, s: 0 }; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; const l = (mx + mn) / 2; return { h, s: d / (1 - Math.abs(2 * l - 1)) }; };
  for (const el of all) {
    if (!visible(el)) continue;
    const cs = getComputedStyle(el);
    if (cs.backgroundImage.includes('gradient')) {
      if ((cs.webkitBackgroundClip || cs.backgroundClip) === 'text') gradText.push(where(el));
      const cols = cs.backgroundImage.match(/(rgba?|oklch|oklab|hsla?|color)\([^()]*(\([^()]*\)[^()]*)*\)/g) || [];
      const hs = cols.map((c) => toRGBA(c)).filter((c) => c && c[3] > 0.2).map(hue);
      if (hs.some((x) => x.h >= 245 && x.h <= 300 && x.s > 0.35) && hs.length > 1) purple.push(where(el));
    }
    if (cs.transitionProperty.split(',').map((s) => s.trim()).includes('all') && parseFloat(cs.transitionDuration) > 0) transAll.push(where(el));
    const t = ownText(el);
    if (t && EMOJI.test(t) && el.closest('button, a, h1, h2, h3, h4, label, [role=button], [role=tab], nav')) emoji.push(where(el));
    if (t && cs.textTransform === 'uppercase' && parseFloat(cs.letterSpacing) > 0.5 && /[A-Za-z]/.test(t)) trackedCaps.push(where(el));
  }
  if (gradText.length) add('warn', 'ai-look', 'Gradient text', gradText);
  if (purple.length) add('warn', 'ai-look', 'Purple/indigo gradients', purple);
  if (emoji.length) add('warn', 'ai-look', 'Emoji used in buttons, headings, labels or nav', emoji);
  if (trackedCaps.length) add('warn', 'ai-look', 'Tracked ALL-CAPS labels', trackedCaps);
  if (transAll.length) add('warn', 'ai-look', '`transition: all` (animate specific properties instead)', transAll);

  // mark focusables for the keyboard pass
  const focusables = Array.from(document.querySelectorAll(INTERACTIVE)).filter((el) => visible(el) && !el.disabled);
  focusables.forEach((el, i) => { el.setAttribute('data-uxc-i', String(i)); });
  window.__uxcBase = focusables.map((el) => {
    const cs = getComputedStyle(el);
    return [cs.outlineStyle, cs.outlineWidth, cs.outlineColor, cs.boxShadow, cs.borderColor, cs.backgroundColor, cs.textDecorationLine, cs.color].join('|');
  });
  info.focusables = focusables.length;
  return { issues, info };
}, { forceRtl: opts.rtl, requiredStates: opts.states, checkStates: opts.checkStates, mobile: opts.mobile });

// ---------- keyboard focus pass ----------
const noFocus = [];
const reached = new Set();
const limit = Math.min(opts.maxFocus, audit.info.focusables || 0);
await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); window.scrollTo(0, 0); });
for (let i = 0; i < limit; i++) {
  await page.keyboard.press('Tab');
  const res = await page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return null;
    const idx = el.getAttribute('data-uxc-i');
    const cs = getComputedStyle(el);
    const now = [cs.outlineStyle, cs.outlineWidth, cs.outlineColor, cs.boxShadow, cs.borderColor, cs.backgroundColor, cs.textDecorationLine, cs.color].join('|');
    const base = idx != null ? window.__uxcBase[Number(idx)] : null;
    const outlineVisible = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
    const changed = base !== null && base !== now;
    const label = `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''} "${(el.innerText || el.getAttribute('aria-label') || el.value || '').trim().slice(0, 40)}"`;
    const scr = el.closest('[data-screen]');
    return { idx, label: label + (scr ? ` [${scr.dataset.screen}${scr.dataset.state ? '/' + scr.dataset.state : ''}]` : ''), ok: outlineVisible || changed };
  });
  if (!res) continue;
  if (reached.has(res.idx ?? res.label)) break; // wrapped around
  reached.add(res.idx ?? res.label);
  if (!res.ok) noFocus.push(res.label);
}
if (noFocus.length) audit.issues.push({ level: 'block', check: 'focus', message: `${noFocus.length} of ${reached.size} keyboard stops show no visible focus change (add a :focus-visible ring)`, samples: noFocus.slice(0, 6), count: noFocus.length });
audit.info.focusStopsTested = reached.size;
if (consoleErrors.length) audit.issues.push({ level: 'warn', check: 'runtime', message: 'JavaScript errors in the console', samples: consoleErrors.slice(0, 6), count: consoleErrors.length });

if (opts.screenshot) {
  mkdirSync(path.dirname(path.resolve(opts.screenshot)), { recursive: true });
  await page.screenshot({ path: opts.screenshot, fullPage: true });
}
await browser.close();

// ---------- report ----------
const order = { block: 0, warn: 1, info: 2 };
audit.issues.sort((a, b) => order[a.level] - order[b.level]);
const count = (lvl) => audit.issues.filter((i) => i.level === lvl).length;
const byCheck = (check, lvl) => audit.issues.filter((i) => i.check === check && (!lvl || i.level === lvl)).reduce((n, i) => n + i.count, 0);
const summary = {
  target, viewport: `${viewport.width}x${viewport.height}`, theme: opts.theme,
  blocking: count('block'), warnings: count('warn'),
  missingStates: byCheck('states', 'block'), contrastFails: byCheck('contrast', 'block'), smallTargets: byCheck('targets', 'block'),
  noFocus: byCheck('focus', 'block'), labelProblems: byCheck('labels', 'block'), overflow: byCheck('overflow', 'block'),
  rtlBlocking: byCheck('rtl', 'block'), rtlWarnings: byCheck('rtl', 'warn'), aiLookTells: byCheck('ai-look', 'warn'),
};
const icon = { block: '❌', warn: '⚠️ ', info: 'ℹ️ ' };
const lines = [];
lines.push(`ctrl-ux check · ${target} · ${summary.viewport} · ${opts.theme}`);
lines.push(`Screens found: ${Object.keys(audit.info.screens || {}).length} · text checked: ${audit.info.textElementsChecked} · targets: ${audit.info.targetsChecked} · focus stops: ${audit.info.focusStopsTested} · RTL checks: ${audit.info.rtlChecks ? 'on' : 'off'} (dir=${audit.info.direction}, lang=${audit.info.lang})`);
lines.push('');
lines.push('| Check | Result |');
lines.push('|---|---|');
lines.push(`| Missing states | ${summary.missingStates} |`);
lines.push(`| Contrast failures (elements) | ${summary.contrastFails} |`);
lines.push(`| Targets < 44px | ${summary.smallTargets} |`);
lines.push(`| No visible focus | ${summary.noFocus} |`);
lines.push(`| Label/name problems | ${summary.labelProblems} |`);
lines.push(`| Overflow | ${summary.overflow} |`);
lines.push(`| RTL blocking / warnings | ${summary.rtlBlocking} / ${summary.rtlWarnings} |`);
lines.push(`| AI-look tells | ${summary.aiLookTells} |`);
lines.push('');
for (const i of audit.issues) {
  lines.push(`${icon[i.level]} [${i.check}] ${i.message}`);
  for (const s of i.samples) lines.push(`     · ${s}`);
  if (i.samples.length && i.count > i.samples.length) lines.push(`     · …and ${i.count - i.samples.length} more`);
}
if (audit.info.arabicFontStacks) lines.push('', `Arabic font stacks: ${JSON.stringify(audit.info.arabicFontStacks)}`, `Loaded web fonts: ${audit.info.loadedWebFonts.join(', ') || '(none)'}`);
lines.push('', summary.blocking ? `RESULT: FAIL — ${summary.blocking} blocking issue group(s)` : 'RESULT: PASS — no blocking issues');
console.log(lines.join('\n'));

if (opts.json) {
  mkdirSync(path.dirname(path.resolve(opts.json)), { recursive: true });
  writeFileSync(opts.json, JSON.stringify({ summary, info: audit.info, issues: audit.issues }, null, 2));
}
process.exit(summary.blocking ? 1 : 0);
