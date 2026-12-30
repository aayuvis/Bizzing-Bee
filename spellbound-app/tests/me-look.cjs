/* EVERY PAGE UNDER ME WEARS THE FIVE TABS' LOOK (29 Dec 2026)   @check @browser

   The owner: "all the pages within me have the old design and have not been updated with the new style and design".

   My page, the Parent zone, the Shop's four tabs, Medals, the Hive Post, Settings (a child's and a grown-up's), Help, the
   Teacher's Corner, add child, and the sheets those open (the wallet, the PIN, the plans, sign in, the backup, the avatar
   card) are opened at 390 (light) and 1280 (dusk) and measured, not read off the stylesheet:
     FLAT       no row, tile, tab or button has a border, a shadow or the old hexagon sticker (::before / ::after). A CARD has one edge, its world's
                (--bx-e), no shadow outside it, and its world's mark only UNDER its words (z-index below 0): since 30 Dec 2026 a world is the
                design of the boxes (owner: "they should be part of the display as design of boxes"; tests/worlds-boxes.cjs).
                A rule BETWEEN two rows (one side only) is allowed, and so is the ring round the one that is chosen.
     TYPE       every visible word is in the page's own face — no Fraunces, no mono — and is 14px or larger as drawn;
                the page's title is 900 and at least 32px, at the content's left edge.
     ONE        at most one accent button (.sbs-go) on a screen.
     TABS       a row of tabs is .sbs-pill, and the chosen one is the dark one (its ground is the page's ink).
     RARITY     an avatar says how rare it is with a dot and a word: no coloured outline, no glow, day or night.
     ONE WAY    Settings is a page in the same frame: one X, no Back pill beside it.

   SB_ROOT=<dir> runs against another tree.
   PROVED BY BREAKING (29 Dec 2026, a scratch root of symlinks with ONE file replaced):
     a 1.5px outline back on the looks for sale → FLAT (Worlds, Extras, Grand Prix, both sizes); the tier word in Fraunces →
     TYPE; a medal's name at 11px → TYPE ("small"); "Add child" as a second .sbs-go → ONE (Parent zone, "2 accent buttons");
     a purple ring and glow on Epic avatars → FLAT; a Back pill beside Settings' X → ONE WAY; the chosen Shop tab in the
     old purple → TABS (all four tabs, both sizes).
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/me-look.cjs */
'use strict';
const { chromium } = require('playwright');
const path = require('path');
const { until } = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const some = (a) => (a.length ? ' — ' + a.slice(0, 6).join(' | ') + (a.length > 6 ? ' … (' + a.length + ')' : '') : '');

const SEED = (mode) => {
  try { if (localStorage.t_seed) return;
    const day = (n) => { const d = new Date(Date.now() - n * 864e5); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const k = { name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', theme: 'spellbound', coins: 340, tier: 'regional', unlockedThemes: ['spellbound', 'aurora'], lists: { journey: { xp: 130 } }, activeList: 'journey',
      daysPlayed: [day(1), day(2)], trail: { lap: 1, done: { u1: { 1: 90 }, u2: { 1: 88 } }, chk: {}, seen: {}, st: {}, elap: 1, edone: {}, echk: {} }, missed: [{ w: 'rhythm', n: 3 }, { w: 'necessary', n: 1 }], mast: {},
      dayLog: { [day(1)]: { app: 1900, prac: 900, words: 20 }, [day(2)]: { app: 700, prac: 300, words: 9 } } };
    localStorage.sb_saas_v2 = JSON.stringify({ theme: 'spellbound', mode, pin: '1234', activeIdx: 0, children: [k, Object.assign({}, k, { name: 'Theo', avatar: 'fox' })] }); localStorage.t_seed = '1'; } catch (e) {} };

/* [name, open it, the box that is measured, what must be there first] */
const PAGES = [
  ['My page', () => app.setNav('progress'), '.sbs-mainf', '.mp-words'],
  ['Parent zone', () => { state.progTab = 'parent'; set({ nav: 'progress' }); }, '.sbs-mainf', '.sb-rc-curriculum'],
  ['Shop: Avatars', () => { state.shopTab = 'avatars'; app.setNav('shop'); }, '.sbs-mainf', '.bz-av'],
  ['Shop: Worlds', () => app.shopTab('worlds'), '.sbs-mainf', '.bz-wcard-n'],
  ['Shop: Extras', () => app.shopTab('extras'), '.sbs-mainf', '.bz-fcard'],
  ['Shop: Grand Prix', () => app.shopTab('race'), '.sbs-mainf', '.bz-fcard'],
  ['Medals', () => { state.collTab = 'badges'; app.openCollection(); }, '.sbs-mainf', '.bz-medals'],
  ['Hive Post', () => app.collTab('post'), '.sbs-mainf', '.hp-post'],
  ['Help', () => app.setNav('help'), '.sbs-mainf', 'details'],
  ['Teacher’s Corner', () => { state.teachOk = true; set({ nav: 'teacher', screen: 'app', conceptSel: null }); }, '.sbs-mainf', '[data-tc-words] .tc-word'],
  ['Settings', () => { app.setNav('settings'); }, '#sb-set-ov .sbs-mainf', '#sb-set-ov .bz-settings'],
  ['Settings, grown-ups', () => { state._setGrown = true; app.setNav('settings'); render(); }, '#sb-set-ov .sbs-mainf', '#sb-set-ov [data-act="addChild"]'],
  ['the wallet', () => { state.settingsOpen = false; app.openWallet(); }, '.bz-sheet', '.bz-sheet'],
  ['the PIN', () => { state.walletOpen = false; state.pinDlg = { label: 'Parent zone — grown-ups only', typed: '12' }; render(); }, '[data-pin-dlg]', '[data-pin-dlg] button'],
  ['the plans', () => { state.pinDlg = null; state._planOk = true; state.showTiers = true; render(); }, '.pg-sheet', '[data-act="closeTiers"]'],
  ['sign in', () => { state.showTiers = false; state.authSheet = 'signup'; render(); }, '.pg-sheet', '.pg-sheet input'],
  ['the backup sheet', () => { state.authSheet = null; state.cloudSheet = 'consent'; render(); }, '.pg-sheet', '.pg-sheet .sbs-go'],
  ['an avatar card', () => { state.cloudSheet = null; state.shopTab = 'avatars'; app.setNav('shop'); setTimeout(() => app.showAvCard('bumble'), 200); }, '.avc-card', '.avc-ov .avc-card'],
  ['add child', () => { document.querySelectorAll('.avc-ov').forEach((e) => e.remove()); app.addChild(); }, '.sb-onb', '.sb-onb input'],
  ['add child, the age', () => { set({ onbStep: 1, draft: Object.assign(state.draft, { name: 'Mira' }) }); }, '.sb-onb', '.sb-onb-opt'],
  ['add child, the world', () => set({ onbStep: 3 }), '.sb-onb', '.sb-onb-w']
];

const MEASURE = (sel) => {
  const box = document.querySelector(sel); if (!box) return { gone: true };
  const root = document.getElementById('root'), Z = (e) => (e.closest('#root') && parseFloat(getComputedStyle(root).zoom)) || 1;
  const shown = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && !(e.checkVisibility && !e.checkVisibility()) && !/rect\(0/.test(cs.clip); };
  const nm = (e) => (e.className && e.className.baseVal === undefined ? '.' + String(e.className).trim().split(/\s+/)[0] : e.tagName.toLowerCase()) + ' "' + (e.innerText || '').trim().slice(0, 18).replace(/\s+/g, ' ') + '"';
  const SIDES = ['Top', 'Right', 'Bottom', 'Left'], out = { border: [], shadow: [], sticker: [], face: [], small: [], go: [], tabs: [], rare: [] };
  const box_ = [...box.querySelectorAll('*')].filter((e) => !e.closest('svg') && !e.matches('.bz-frame,.bz-plate') && shown(e));   /* a frame and a name plate are the goods: a child buys their edge */
  const CARD = '.sb-card,.sbs-block,.sbs-stat,.sbs-tile,.bz-mecard,.bz-wcard,.bz-fcard,.bz-av,.won,.hp-card,.tc-card', edge = (() => { const s = document.createElement('i'); s.style.cssText = 'color:var(--bx-e)'; box.appendChild(s); const c = getComputedStyle(s).color; s.remove(); return c; })();
  for (const e of box_) { const cs = getComputedStyle(e), r = e.getBoundingClientRect(), card = e.matches(CARD), mine = card && SIDES.every((s) => cs['border' + s + 'Color'] === edge && parseFloat(cs['border' + s + 'Width']) <= 2);
    const drawn = SIDES.filter((s) => parseFloat(cs['border' + s + 'Width']) > 0 && cs['border' + s + 'Style'] !== 'none' && !/rgba\(.*, 0\)$|transparent/.test(cs['border' + s + 'Color']));
    if (drawn.length > 1 && r.height > 30 && !mine && !e.matches('td,th')) out.border.push(nm(e));                  /* a printed table keeps its lines */
    if (/(^|\s)(?!0px 0px 0px 0px)\d/.test(cs.boxShadow) && cs.boxShadow !== 'none' && r.height > 30 && !(card && cs.boxShadow.split(/,(?![^(]*\))/).every((x) => /inset/.test(x))) && !/^(rgb|color)[^)]*\) 0px 0px 0px \d+px( inset)?$/.test(cs.boxShadow)) out.shadow.push(nm(e));
    if (e.matches('.sb-card,.sbs-block,.bz-av,.hp-card,.hp-row,.tc-card')) for (const p of ['::before', '::after']) { const q = getComputedStyle(e, p); if (q.content !== 'none' && q.content !== 'normal' && q.display !== 'none' && !(+q.zIndex < 0 && cs.isolation === 'isolate')) out.sticker.push(nm(e) + p); }
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()); if (!own && !e.matches('input,select')) continue;
    const size = parseFloat(cs.fontSize) * Z(e); if (size < 13.95) out.small.push(nm(e) + ' ' + size.toFixed(1));
    if (/fraunces|georgia|^serif|mono|courier|fredoka|bungee|baloo/i.test(cs.fontFamily.split(',')[0])) out.face.push(nm(e) + ' ' + cs.fontFamily.split(',')[0]); }
  out.go = [...box.querySelectorAll('.sbs-go')].filter(shown).map(nm);
  const ink = (() => { const s = document.createElement('i'); s.style.cssText = 'color:var(--s-ink)'; box.appendChild(s); const c = getComputedStyle(s).color; s.remove(); return c; })();
  for (const row of box.querySelectorAll('.pg-pills')) { const b = [...row.querySelectorAll('button')], on = b.filter((x) => x.getAttribute('aria-selected') === 'true' || x.getAttribute('aria-pressed') === 'true');
    if (b.some((x) => !x.matches('.sbs-pill'))) out.tabs.push('not a pill: ' + nm(b.find((x) => !x.matches('.sbs-pill'))));
    for (const x of on) if (getComputedStyle(x).backgroundColor !== ink) out.tabs.push('chosen but not dark: ' + nm(x)); }
  for (const a of box.querySelectorAll('.bz-av')) { const cs = getComputedStyle(a), im = a.querySelector('.bz-av-art>*'); const b = a.querySelector('figcaption b'), dot = b && getComputedStyle(b, '::before'), d = dot && dot.content !== 'none' && parseFloat(dot.width) >= 7 && b.textContent.trim();
    if (parseFloat(cs.outlineWidth) && cs.outlineStyle !== 'none') out.rare.push(nm(a) + ' outlined'); if (cs.boxShadow !== 'none' || cs.animationName !== 'none') out.rare.push(nm(a) + ' glows');
    if (im && /drop-shadow\(rgba?\([^)]*\) 0px 0px (?!0px)/.test(getComputedStyle(im).filter)) out.rare.push(nm(a) + ' art glows'); if (!d) out.rare.push(nm(a) + ' has no dot and word'); }
  const t = box.querySelector('.sb-thead-t,.pg-sheet-h h2,.sb-onb-card h2'); if (t) { const cs = getComputedStyle(t), r = t.getBoundingClientRect(), b = box.getBoundingClientRect(), pad = parseFloat(getComputedStyle(box).paddingLeft) * Z(box);
    out.title = { size: parseFloat(cs.fontSize) * Z(t), weight: +cs.fontWeight, left: Math.round(r.left - b.left - pad), text: t.textContent.trim() }; }
  return out; };

(async () => {
  const srv = await require('./lib/serve.cjs').serve(ROOT); const b = await chromium.launch(process.env.SB_CHROME ? { executablePath: process.env.SB_CHROME } : {});
  const errs = [];
  for (const [w, h, mode] of [[390, 844, 'light'], [1280, 860, 'dusk']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }); await c.addInitScript(SEED, mode);
    const pg = await c.newPage(); pg.on('pageerror', (e) => errs.push(e.message)); await pg.goto(srv.url + 'index.html'); await until(pg, () => !!document.querySelector('.sbs'), null, 30000);
    for (const [name, go, sel, wait] of PAGES) {
      await pg.evaluate(`(${go.toString()})()`); await until(pg, (q) => !!document.querySelector(q), wait, 25000); await pg.waitForTimeout(350);
      const m = await pg.evaluate(MEASURE, sel), at = `${name} (${w} ${mode})`;
      if (m.gone) { ok(false, `${at}: ${sel} is not on the screen`); continue; }
      const bad = [].concat(m.border.map((x) => 'outlined ' + x), m.shadow.map((x) => 'shadow ' + x), m.sticker.map((x) => 'sticker ' + x), m.face.map((x) => 'face ' + x), m.small.map((x) => 'small ' + x), m.tabs, m.rare);
      ok(!bad.length, `${at}: flat, in the page's own face, nothing under 14px` + some([...new Set(bad)]));
      ok(m.go.length <= 1, `${at}: ${m.go.length} accent button${m.go.length === 1 ? '' : 's'}` + (m.go.length > 1 ? some(m.go) : ''));
      if (m.title && sel !== '.pg-sheet' && sel !== '.bz-sheet') ok(m.title.size >= 31.9 && m.title.weight >= 900 && Math.abs(m.title.left) <= (/onb/.test(sel) && w > 700 ? 999 : 2), `${at}: the title "${m.title.text}" is ${Math.round(m.title.size)}px, ${m.title.weight}, at the left edge (${m.title.left})`);
      if (name === 'Settings') { const x = await pg.evaluate(() => [...document.querySelectorAll('#sb-set-ov button')].filter((e) => /close|back/i.test((e.getAttribute('aria-label') || '') + e.textContent)).map((e) => e.getAttribute('aria-label') || e.textContent.trim()));
        ok(x.length === 1, `${at}: one way out (${x.join(', ')})`); }
    }
    await c.close();
  }
  ok(!errs.length, 'no page errors' + some(errs));
  await b.close(); console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('  FAIL crashed: ' + (e && e.stack || e)); process.exit(1); });
