/* @check — the syllable line shows the word's own letters divided, or nothing (word audit, 19 Dec 2026).
   `sy` in the served corpus is a phonetic transcription for ~33,000 words ("aboard" -> "ah.bao.rd", "awful" ->
   "aa.fah.l"), and the word card (app3-library.js viewWordCardPop) and the study card (app3-gym.js) printed it under
   the word. app3.js `syShow(sy, w)` returns sy only when its pieces ARE the word's letters; every line goes through it.
   This runs app3's own syShow, read from app3.js, over every served word.
   Breaks (each one file in a scratch root, SB_ROOT): syShow returning sy unconditionally -> 3 fail (the fixtures, the
   corpus, the count); the word card's old condition put back -> its file fails; the study card's -> its file fails.
   Run: node tests/syllables-shown.cjs */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) fails++; };

/* app3's own function, read from the tree under test */
const src = fs.readFileSync(path.join(ROOT, 'app3.js'), 'utf8');
const grab = (name) => { const i = src.search(new RegExp('^(?:const ' + name + ' =|function ' + name + '\\()', 'm'));
  if (i < 0) return ''; const j = src.indexOf('\n', src.indexOf(name === 'nkey' ? ';' : '; }', i)); return src.slice(i, j + 1); };
const ctx = {}; vm.createContext(ctx);
const code = grab('nkey') + grab('syShow');
ok(/function syShow\(/.test(code), 'app3.js defines syShow');
try { vm.runInContext(code + ';this.syShow=syShow;', ctx); } catch (e) { ok(false, 'syShow runs: ' + e.message); }
const syShow = ctx.syShow || (() => 'x');

ok(syShow('ah.bao.rd', 'aboard') === '' && syShow('aa.fah.l', 'awful') === '' && syShow('', 'cat') === '' &&
   syShow('cat', 'cat') === '' && syShow('a.bil.i.ty', 'ability') === 'a.bil.i.ty' && syShow('Ab\u00b7sent', 'absent') === 'Ab\u00b7sent',
   'a phonetic transcription is never shown; the word\'s own letters, divided, are');

/* every served word, as the page serves it */
const C = require(path.join(ROOT, 'tools/feed-corpus.cjs')).load();
let shown = 0, wrong = [];
for (const r of C.DATA) { const s = syShow(r.sy, r.w); if (!s) continue; shown++;
  if (s.replace(/[.\u00b7\s-]/g, '').toLowerCase() !== String(r.w).toLowerCase().replace(/[\s-]/g, '')) wrong.push(r.w + ' ' + s); }
ok(!wrong.length, `every syllable line shown divides the word's own letters (${wrong.slice(0, 4).join(', ') || 'none wrong'})`);
const withSy = C.DATA.filter((r) => r.sy).length;
ok(shown < withSy * 0.8, `the transcriptions stay off the cards: ${shown} of ${withSy} records with sy are shown`);

/* every line that prints a record's sy, in every shipped script, goes through it (the first version checked two
   sites; it found three more in the Library and one in app3.js) */
const shipped = fs.readdirSync(ROOT).filter((f) => /\.js$/.test(f) && fs.statSync(path.join(ROOT, f)).size < 3e6);
let printers = 0;
for (const f of shipped) {
  const t = fs.readFileSync(path.join(ROOT, f), 'utf8'); if (!/esc\(\w+\.sy\)/.test(t)) continue;
  const lines = t.split('\n').filter((l) => /esc\(\w+\.sy\)/.test(l)); printers += lines.length;
  const bare = lines.filter((l) => !/syShow\(/.test(l));
  ok(!bare.length, `${f}: every syllable line asks syShow (${lines.length} line(s), ${bare.length} without it)`);
}
/* six until 26 Dec 2026, when the page of quotations left and its word with it */
ok(printers >= 5, `the sweep reaches the syllable lines it guards (${printers} found; the word card, the study card, the vocabulary card, the list row, the drill)`);
console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
