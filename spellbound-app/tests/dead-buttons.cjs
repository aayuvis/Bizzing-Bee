/* EVERY BUTTON DOES SOMETHING (25 Dec 2026) — @check

   A button is a name in the page (data-act="openGym") and a function in the app under the same name. Take the function away and
   the button stays: it looks right, it can be tapped, and nothing happens. No error, no red test. It was found while the original
   layout left: "Go and practise" on the coach's page had pointed at nothing (levelup) since the page it opened was dropped, and it
   was live. This reads every such name in the shipped scripts (written out, chosen in a template, or handed to a button-maker as
   act: 'name' or as its second word), and every app.name( the code calls, and asks the running app, with every screen's file in, for its function.
     · a screen with its own listener keeps its names in its own table: the name must be a key in the same file
     · a door that waits for its screen's file (_scr) and is still there once the file is in counts as nothing
     · INERT is the one name that means "do nothing" on purpose
   Proved by breaking (one file each in a scratch root, SB_ROOT): "levelup" back on the coach's page; mlBtn handed 'openMyList';
   a template's second choice misspelled ('buyItm'); exitGame's function renamed: each fails and is named.
   Run: node tests/dead-buttons.cjs   (~10 s)                                                                                */
'use strict';
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const { booted } = require('./lib/wait.cjs');
const ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.join(__dirname, '..');
let bad = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) bad++; };
const INERT = new Set(['popKeep']);   // trail.js: a card over the map swallows its own taps

const src = {}; for (const f of fs.readdirSync(ROOT)) if (/\.(js|html)$/.test(f) && fs.statSync(path.join(ROOT, f)).size < 3e6) src[f] = fs.readFileSync(path.join(ROOT, f), 'utf8');
const names = new Map(), put = (n, f) => { if (!names.has(n)) names.set(n, new Set()); names.get(n).add(f); };
for (const f in src) { const t = src[f];
  for (const m of t.matchAll(/(?<!\[)data-(?:act|inp|chg)=\\?["']([A-Za-z]\w+)\\?["']/g)) put(m[1], f);
  for (const m of t.matchAll(/data-act="\$\{([^{}]*)\}"/g)) for (const s of m[1].matchAll(/[?:]\s*'([A-Za-z]\w+)'/g)) put(s[1], f);
  if (/^(app3|games|gym|lore|trail|today)/.test(f)) for (const m of t.matchAll(/\bact:\s*'([a-z]\w+)'/g)) put(m[1], f);
  for (const m of t.matchAll(/\b(?:mlBtn|mlGo|sbsGo|sbsBtn|sbsRow|tchip)\((?:'[^']*'|[^,()]+),\s*'([a-z]\w+)'/g)) put(m[1], f);
  for (const m of t.matchAll(/(?<![\w.])app\.([A-Za-z]\w+)\s*\(/g)) put(m[1], f); }   /* and what the code itself calls */

(async () => {
  ok(names.size > 400, `read ${names.size} names of buttons and calls in ${Object.keys(src).length} files`);
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }), pg = await b.newPage(), errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.addInitScript(() => { try { localStorage.setItem('sb_saas_v2', JSON.stringify({ theme: 'spellbound', mode: 'light', pin: '1234', activeIdx: 0, children: [{ name: 'Ahana', age: 9, ageBand: '8-10', avatar: 'panda', coins: 9, lists: { journey: { xp: 9 } }, activeList: 'journey' }] })); } catch (e) {} });
  await pg.goto('file://' + ROOT + '/index.html'); await booted(pg);
  /* every group but the word and library shards, which hold no screen */
  const late = await pg.evaluate(async () => { const out = [], G = Object.keys(SB_LAZY.group).concat(Object.keys(SB_LAZY.reg)).filter((g) => !/^(wf:|words|sents|fi|fb|voice)/.test(g));
    await Promise.all([...new Set(G)].map((g) => Promise.race([new Promise((r) => { try { SB_LAZY.need(g, r); } catch (e) { r(); } }), new Promise((r) => setTimeout(() => { out.push(g); r(); }, 40000))]))); return out; });
  ok(!late.length, 'every screen\'s file is in' + (late.length ? ' — still waiting for ' + late.join(', ') : ''));
  const none = await pg.evaluate((a) => a.filter((n) => typeof app[n] !== 'function' || app[n]._scr), [...names.keys()]);
  const dead = none.filter((n) => !INERT.has(n) && ![...names.get(n)].every((f) => new RegExp('(?:^|[\\s,{])' + n + '\\s*(?::\\s*(?:async\\s*)?(?:function|\\(|\\w+\\s*=>)|\\([^)]*\\)\\s*\\{)', 'm').test(src[f])));
  ok(!dead.length, `every one of them has its function (${none.length - dead.length} in their own screen's table)` + dead.map((n) => `\n         ${n} — ${[...names.get(n)].join(', ')}`).join(''));
  ok(![...INERT].some((n) => !names.has(n)), 'the names that do nothing on purpose are still in use');
  ok(!errs.length, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close(); console.log(bad ? `\n${bad} FAILED` : '\nno dead buttons'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.log('  FAIL ' + (e.stack || e)); process.exit(1); });
