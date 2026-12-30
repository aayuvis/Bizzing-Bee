/* FIRST-LOAD BUDGET (FIX-BEE N2, family standard §11) — measured the way a phone pays for it.

   The audit measured ~41MB on a desktop first load (29MB on a phone). Most of that was not
   the first screen at all: the idle queue in boot-lazy.js fetched every data file the app
   owns (the 15MB second word shard, 6MB of etymology, 4.4MB of alternate senses…) the moment
   the page went quiet, whether or not the child ever opened the screen that reads them.

   THE BUDGET (family standard §11):
     · first screen ≤ 1.5 MB transferred on a phone
     · initial JavaScript ≤ 400 KB gzipped
     · data and art lazy per route — no word clip, no data shard the screen does not use
   Measured here at 390×844 (a phone), over tests/lib/serve.cjs, which gzips like Pages —
   localhost and file:// both serve uncompressed and overstate everything 3-4x — and serves
   the JS minified exactly as deploy-*.sh ships it (tools/minify.cjs). Bytes are the
   server's own count of what it sent (+300 a response for headers), for everything from
   navigation until nothing has been sent for 4s, with no interaction — so a service
   worker's warm-up fetches count too. `RAW=1` also prints the unminified figure. Two first screens: a NEW visitor (no profile: the opening page) and
   a RETURNING speller (a profile on the device: Home).

   It measures the tree it is pointed at: SRC=<dir> (a deploy tree, which is minified by
   deploy-*.sh) — by default the source folder. `REPORT=1` prints every resource.
   EVERY SCRIPT THREE WAYS (road to 4.5, P1.13): for each first screen it prints each script's raw size (the source),
   minified size (deploy's copy) and gzip (of the minified bytes, level 6 — what a phone downloads), and their totals;
   the JS figure it ratchets is the gzip one, which is what the family's "≤ 400 KB" means. It also holds the first
   screen's images (`img`, the asset half of P1.14) and fails, by name, on any script that LEFT the boot list coming
   back (OFF_BOOT: since P1.13 step 3 that includes the Word Atlas's code and data on both screens; until then the Atlas
   data was held off the landing only, as OFF_LANDING). The plan that took both screens under 400 KB is
   docs/first-load-plan.md, and 400 KB is a HARD line now beside the ratchet.
   Proved by breaking (each put back after): voice-review-lists.js, trivia-icons.js and advanced.js put back in
   index.html (6 fail: both screens' total and JS ceilings — 939 > 925, 1014 > 1000 — and "nothing that left the
   boot list comes back", naming all three); FIRST restored on the landing (3 fail: the new visitor's total, its JS
   at 981 > 925, and the check naming trail-data.js); Home's Atlas card pointed back at atlas-map.jpg (2 fail: the
   returning speller's total and its images, 213 KB > 105). P1.13 step 3: trail.js put back in index.html (8 fail: both
   screens' total, ceiling, the hard 400 line at 418 KB, and the check naming trail.js); FIRST restored at
   DOMContentLoaded (8 fail, the same four on both screens, naming trail-data.js; 445 KB); THE HARD LINE ALONE — the
   boot word tier put back with the ratchet raised to 2000 KB and words-data taken off OFF_BOOT (2 fail: only the
   hard line, 723 KB > 400, on both screens).
   Run: node tests/first-load.cjs                                                         */
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const { serve } = require('./lib/serve.cjs');
const SRC = process.env.SRC || path.resolve(__dirname, '..');
const KB = 1024, MB = 1024 * 1024;
/* THE FAMILY TARGET (standard §11), reported every run with the gap still to close. */
const TARGET = { total: 1.5 * MB, js: 400 * KB };
/* THE RATCHET — what this build is held to, and the only figures that fail the test. Set
   from the measurement after FIX-BEE N2 (2 Oct 2026) with ~4% headroom; lower them as each
   remaining lever lands (see fixbee-notes/d-platform.md), never raise them to make a
   change pass. Before N2 a first load was 12.3MB gzipped (~41MB as the audit measured it,
   uncompressed); after it, ~1.7MB with 1.22MB of JavaScript.
     What stands between this and the target, measured:
     · words-data.js, the 8,000-word boot tier: 594KB of the 1,219KB of JS. Sharding it
       smaller means re-keying app3's curriculum memos (defaultStages, journeySorted…),
       which are built ONCE from whatever SB_DATA holds at first render.
     · app3.js: 277KB minified — needs a code split, i.e. app3 changes.
     · the opening splash's audio and art (126KB + 88KB) on a returning speller's load,
       and the opening page's screenshots and avatar row (~340KB) on a new visitor's. */
/* FIX-BEE v2 (2 Oct 2026) lowered it: the boot tier's sentences moved to words-data-s.js (−200KB),
   the landing's screenshots all lazy (−250KB), and the opening splash became opt-in — the family
   standard has no load screens for now (−240KB of its audio and art). Both first screens are now
   ~1.27MB: the 1.5MB family target is MET. The 400KB JS target is not: words-data.js (354KB) and
   app3.js (288KB) are what is left. */
/* ROAD TO 4.5, P1 — load weight (10 Oct 2026). Measured before: new visitor 1300 KB / JS 1021 KB, returning speller
   1330 KB / JS 1021 KB (image 113 KB). The batch took four scripts nobody's first paint reads out of index.html
   (the voice tester's lists, trivia.js, trivia-icons.js, advanced.js — boot-lazy loads them at their doors), held
   the Atlas data off the opening page (FIRST waits for the first tap there), and served the plates as WebP: new
   visitor ~1184 KB / JS 905, returning ~1276 KB / JS 981 (image 99). The ceilings below are those with ~2%
   headroom. What is left to the 400 KB target is app3.js (~310 KB gz) and the boot word shard (~353 KB gz): the
   plan that takes both off the first screen, screen by screen, is docs/first-load-plan.md.
     js   = the JavaScript's GZIPPED bytes as the server sent them (minified as deploy ships it) — the family's
            "initial JavaScript ≤ 400 KB gzipped" is this figure, and it is the ratchet.
     img  = the images' bytes on the first screen (the ASSET half of P1.14: a plate that grows, or a new picture
            on a first screen, fails here). */
/* ROAD TO 4.5, P1.13 step 1 (10 Oct 2026): the boot word tier left the first screen (words-data.js + words-extra.js +
   words-patch.js, boot-lazy's `words1` bundle — Home draws from the generated curriculum-data.js). Measured after: new
   visitor 833 KB / JS 554, returning 909–925 / JS 629 (were 1184 / 905 and 1276 / 980; the fonts vary). Ceilings ~2% over. */
/* P1.13 step 2 (10 Oct 2026): app3.js split by screen — app3.js keeps the first screens and the shell; each screen's code
   is a lazy app3-*.js fetched at its door. Measured after: new visitor 691 KB / JS 411, returning 782 / JS 487. */
/* P1.13 step 3 (10 Oct 2026): Home's Atlas card from the road alone — trail-home.js over trail-home-data.js (generated by
   tools/build-trail-home.cjs); trail.js and trail-data.js are lazy (boot-lazy `atlas`) and FIRST is gone, so neither first
   screen fetches the Atlas. Measured after: new visitor 649 KB / JS 369, returning 665 / JS 369 (370 / 650 and 370 / 666 with boot-lazy's
   two-in-flight loader). THE 400 KB GZIP LINE IS
   MET ON BOTH FIRST SCREENS and is now a hard limit too (below): the ratchet may only come down, and whatever it says,
   neither first screen may cross 400 KB of JavaScript again. */
/* THE FIVE-TAB LAYOUT IS THE RETURNING SPELLER'S FIRST SCREEN (23 Dec 2026, owner: "Wire the new app into bizzing bee.com"): its code
   (app3-simple.js, 15.5 KB gz) is the one lazy screen file allowed there — preloaded, and standing on app3.js alone. The quotes' file (gone since 26 Dec 2026)
   and tips-data.js left both first screens to pay for it. Measured: new visitor 642 KB / JS 359, returning ~600 / JS 375. */
/* THE GAMES' ONE LOOK (24 Dec 2026): the Mock Bee's old painted CSS left index.html (33 KB). Measured: new visitor 641 KB / JS 358, returning 600 / 374;
   the two totals came down with it (665 → 655, 680 → 640). */
/* THE APP MADE SIMPLER (25 Dec 2026): the original layout, the Word Gym page, My Feed's page, Word Forge, Bizzing Trivia and Hive Mind left. Measured: new visitor
   594 KB / JS 328, returning 554 / 346; the four came down with it (655 → 605, 366 → 333, 640 → 575, 377 → 351). */
/* A WORLD IS THE DESIGN OF THE BOXES (30 Dec 2026): what the avatars' cards say left both first screens (26 KB; avCards, at the tap that opens one), and the scene that stood
   at the top of the tabs for a day left with its bee. Measured: new visitor 571 KB / JS 302, returning 532 / 320; the five came down (605 → 577, 333 → 306, 575 → 542, 351 → 326, images 105 → 80). */
const CEILING = { 'new visitor': { total: 577 * KB, js: 306 * KB, img: 90 * KB }, 'returning speller': { total: 542 * KB, js: 326 * KB, img: 80 * KB } };
/* Scripts that LEFT the boot list (P1.13) or never belonged on it. One coming back to a first screen fails, by name:
   the boot word tier and the ladder that rides with it are among them (step 1), app3's lazy screen files (step 2), and
   the Word Atlas's code and curriculum (step 3 — on BOTH first screens now; it used to be the opening page only, as
   OFF_LANDING, while Home's card waited for trail-data.js). */
const OFF_BOOT = /(^|\/)(voice-review-lists|advanced|library|words-data|words-extra|words-patch|curriculum-ladder|app3-[a-z0-9-]+|trail|trail-data)\.js$|^words-full\//;
const zlib = require('zlib');
const { minifyJs } = require('../tools/minify.cjs');
/* raw (the source file) · minified (as deploy-*.sh ships it) · gzip (of the minified bytes, level 6 — what the
   server sends, less its headers), for one file of the tree under test */
const weigh = (rel) => { const f = path.join(SRC, rel.split('?')[0]); let raw = 0, min = 0, gz = 0;
  try { const t = fs.readFileSync(f, 'utf8'); raw = Buffer.byteLength(t); let m = t; try { m = minifyJs(t, path.basename(f)); } catch (e) {}
    min = Buffer.byteLength(m); gz = zlib.gzipSync(m, { level: 6 }).length; } catch (e) {}
  return { raw, min, gz }; };
const seededScreen = (name) => name === 'returning speller';
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const seed = { theme: 'spellbound', mode: 'light', premium: false, activeIdx: 0, pin: '1234',
  children: [{ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'bizzy', theme: 'spellbound', coins: 50, xp: 40, level: 3,
    lists: { default: { xp: 30 } }, activeList: 'default', missed: [], unlockedThemes: ['spellbound'] }] };

async function measure(b, srv, seeded) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  if (seeded) await ctx.addInitScript(s => { try { if (!localStorage.getItem('sb_t_seeded')) { localStorage.setItem('sb_saas_v2', JSON.stringify(s)); localStorage.setItem('sb_t_seeded', '1'); } } catch (e) {} }, seed);
  const pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(e.message));
  const off = []; pg.on('request', r => { if (!r.url().startsWith(srv.url) && !/^(data|blob):/.test(r.url())) off.push(r.url()); });
  const from = srv.log.length, t0 = Date.now();
  await pg.goto(srv.url + 'index.html', { waitUntil: 'load' });
  // quiet = the server has sent nothing for 4s (cap 25s). The server's own log is the
  // count, so a service worker's fetches are in it too.
  const lastT = () => (srv.log.length > from ? srv.log[srv.log.length - 1].t : t0);
  while (Date.now() - lastT() < 4000 && Date.now() - t0 < 25000) await pg.waitForTimeout(250);
  const screen = await pg.evaluate(() => ({ screen: state.screen, nav: state.nav }));
  await ctx.close();
  const kind = u => /\.js$/.test(u) ? 'js' : /\.css$/.test(u) ? 'css' : /\.(woff2?|ttf)$/.test(u) ? 'font' : /\.(mp3|wav|ogg)$/.test(u) ? 'audio'
    : /\.(png|jpe?g|webp|svg|gif)$/.test(u) ? 'image' : /\.html$/.test(u) ? 'doc' : 'other';
  /* +300 bytes a response for headers, which the body count leaves out */
  const rows = srv.log.slice(from).map(r => ({ short: r.path.replace(/^\//, ''), bytes: r.bytes + 300, kind: kind(r.path) }));
  const sum = k => rows.filter(r => !k || r.kind === k).reduce((t, r) => t + r.bytes, 0);
  return { rows, screen, errs, off, total: sum(), by: { doc: sum('doc'), js: sum('js'), css: sum('css'), font: sum('font'), image: sum('image'), audio: sum('audio'), other: sum('other') } };
}

const fmt = n => (n / KB).toFixed(1).padStart(8) + ' KB';

(async () => {
  /* served MINIFIED, as deploy-*.sh ships it (tools/minify.cjs over the deploy copy) */
  const srv = await serve(SRC, { minify: process.env.MINIFY !== '0' });
  const raw = process.env.RAW ? await serve(SRC) : null;
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  const out = {};
  for (const [name, seeded] of [['new visitor', false], ['returning speller', true]]) {
    const m = await measure(b, srv, seeded);
    if (raw) { const r = await measure(b, raw, seeded); console.log(`\n  (unminified, for reference: ${(r.total / KB).toFixed(0)} KB total, ${(r.by.js / KB).toFixed(0)} KB JS)`); }
    out[name] = m;
    console.log(`\n${name.toUpperCase()} — lands on ${m.screen.screen}/${m.screen.nav}, ${m.rows.length} requests, ${(m.total / MB).toFixed(2)} MB transferred`);
    console.log('  ' + Object.entries(m.by).filter(([, v]) => v).map(([k, v]) => `${k} ${(v / KB).toFixed(0)}KB`).join(' · '));
    if (process.env.REPORT) m.rows.slice().sort((a, b) => b.bytes - a.bytes).forEach(r => console.log('   ' + fmt(r.bytes) + '  ' + r.kind.padEnd(6) + r.short + (r.failed ? '  [' + r.failed + ']' : '')));
    else m.rows.slice().sort((a, b) => b.bytes - a.bytes).slice(0, 8).forEach(r => console.log('   ' + fmt(r.bytes) + '  ' + r.kind.padEnd(6) + r.short));
    const C = CEILING[name];
    /* every script on this first screen, three ways: what a developer edits, what deploy ships, what a phone downloads */
    const js = m.rows.filter(r => r.kind === 'js').map(r => Object.assign({ f: r.short.split('?')[0] }, weigh(r.short))).sort((a, b) => b.gz - a.gz);
    const T = js.reduce((t, r) => ({ raw: t.raw + r.raw, min: t.min + r.min, gz: t.gz + r.gz }), { raw: 0, min: 0, gz: 0 });
    console.log(`  JS, ${js.length} files:      raw ${(T.raw / KB).toFixed(0).padStart(5)} KB · minified ${(T.min / KB).toFixed(0).padStart(5)} KB · gzip ${(T.gz / KB).toFixed(0).padStart(4)} KB`);
    (process.env.REPORT ? js : js.slice(0, 14)).forEach(r => console.log(`     ${(r.raw / KB).toFixed(1).padStart(8)} raw ${(r.min / KB).toFixed(1).padStart(8)} min ${(r.gz / KB).toFixed(1).padStart(7)} gz  ${r.f}`));
    if (!process.env.REPORT && js.length > 14) console.log(`     … ${js.length - 14} more under ${(js[14].gz / KB).toFixed(1)} KB gz each (REPORT=1 lists them all)`);
    ok(m.total <= C.total, `${name}: first screen ${(m.total / KB).toFixed(0)} KB transferred — ceiling ${C.total / KB} KB`);
    ok(m.by.js <= C.js, `${name}: initial JavaScript ${(m.by.js / KB).toFixed(0)} KB gzipped (${(T.gz / KB).toFixed(0)} KB of it script bytes, ${(T.min / KB).toFixed(0)} KB minified, ${(T.raw / KB).toFixed(0)} KB raw) — ceiling ${C.js / KB} KB`);
    ok(m.by.image <= C.img, `${name}: images on the first screen ${(m.by.image / KB).toFixed(0)} KB — ceiling ${C.img / KB} KB` + (m.rows.filter(r => r.kind === 'image').length ? ' (' + m.rows.filter(r => r.kind === 'image').sort((a, b) => b.bytes - a.bytes).slice(0, 3).map(r => r.short.split('?')[0] + ' ' + (r.bytes / KB).toFixed(0) + ' KB').join(', ') + ')' : ''));
    /* THE FAMILY'S LINE, HARD (P1.13 step 3): met on both first screens, so it is a limit now, not a target */
    ok(m.by.js <= TARGET.js, `${name}: initial JavaScript ${(m.by.js / KB).toFixed(0)} KB gzipped — the family's hard line is ${TARGET.js / KB} KB, whatever the ratchet says`);
    const back = m.rows.filter(r => OFF_BOOT.test(r.short.split('?')[0]) && !(seededScreen(name) && /(^|\/)app3-simple\.js/.test(r.short)));
    ok(!back.length, `${name}: nothing that left the boot list comes back (the voice tester's lists, the Advanced Pack, the library, the boot word tier, app3's screen files, the Word Atlas and its curriculum)` + (back.length ? ' — ' + back.map(r => r.short).join(', ') : ''));
    console.log(`  TARGET family §11: ${(m.total / KB).toFixed(0)}/${TARGET.total / KB} KB total` + (m.total > TARGET.total ? ` — ${((m.total - TARGET.total) / KB).toFixed(0)} KB to go` : ' — MET') +
      `; ${(m.by.js / KB).toFixed(0)}/${TARGET.js / KB} KB JS` + (m.by.js > TARGET.js ? ` — ${((m.by.js - TARGET.js) / KB).toFixed(0)} KB to go` : ' — MET'));
    /* The splash's own cue and stinger (app-art/*.mp3) are the opening show's, reported as
       a gap for whoever owns the splash. Any OTHER audio at boot — a word clip, narration —
       is a preload nobody asked for, and fails. */
    const audio = m.rows.filter(r => r.kind === 'audio');
    const splash = audio.filter(r => /^app-art\/[a-z0-9-]+\.mp3$/.test(r.short)), stray = audio.filter(r => !splash.includes(r));
    ok(!stray.length, `${name}: no word clip or narration fetched before the child asks for it` + (stray.length ? ' — ' + stray.map(r => r.short).join(', ') : ''));
    if (splash.length) console.log(`  GAP  the opening splash fetches its sound at boot: ${splash.map(r => r.short).join(', ')} (${(splash.reduce((t, r) => t + r.bytes, 0) / KB).toFixed(0)} KB)`);
    const shards = m.rows.filter(r => /words-data-2|words-lore|word-alternates|word-synonyms|words-full|words-hard|famous-lines|champion-lines|figurative-data|concepts-data|trivia-q\d|trivia-words|voice-words|lessons-data|nsf-vocab26/.test(r.short));
    ok(!shards.length, `${name}: no data shard the first screen does not read` + (shards.length ? ' — ' + shards.map(r => r.short).join(', ') : ''));
    ok(!m.off.length, `${name}: nothing fetched from another host` + (m.off.length ? ' — ' + m.off.slice(0, 3).join(', ') : ''));
    ok(!m.errs.length, `${name}: no page errors` + (m.errs.length ? ' — ' + m.errs.slice(0, 3).join(' | ') : ''));
  }
  ok(out['new visitor'].screen.screen === 'landing' && out['returning speller'].screen.screen === 'app' && out['returning speller'].screen.nav === 'simple',
    'the two first screens are the ones measured (new → landing, returning → Today in the five-tab layout)');
  await b.close(); await srv.close(); if (raw) await raw.close();
  console.log(fails ? `\n${fails} FAILED` : '\nall first-load budgets hold');
  process.exit(fails ? 1 : 0);
})();
