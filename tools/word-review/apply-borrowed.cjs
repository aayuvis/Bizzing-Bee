#!/usr/bin/env node
/* apply-borrowed.cjs — the harder words borrowed from the 130k library into the served list, from one READ ledger:
   tools/word-review/borrowed.tsv (`word TAB ps TAB meaning TAB sentence TAB respelling TAB origin TAB misspelling TAB y TAB bp TAB bee level TAB themes`).

   Owner, 24 Dec 2026: "since we have a dearth of hard and harder words borrow from the ancillary long list … into the main list". How a word was
   chosen, and what was refused, is tools/word-review/BORROWED.md. Every meaning and sentence was written for this app (WRITE-GUIDE.md, SAFE-GUIDE.md)
   and read a second time; every respelling was checked.

   It only ADDS. A word already served is left as it is, so once a word is in, it is an ordinary served word: its card is changed in rewrite.tsv, its
   sentence in sentences.tsv, never here. For a missing word it writes:

     words-data-2.js                   the record, on the borrowed words' own push line (made the first time)
     qc-corpus-fixes.json              one `definitions` and one `sentences` row, so a regeneration of the shards re-applies the card
     tools/word-review/safe-ledger.tsv the sentence's row (it was read)
     tools/theme-review/ledger.tsv     the kept themes, for a word that has any

   Refused, by name: a word on kid-safe's or app3's strike lists, struck before (qc-corpus-fixes `removed`), a NAME row of names.tsv, or with no row in
   tools/wordband/steps.tsv (its step is read first: tools/wordband/STEPS.md). Idempotent; --dry writes nothing.
   After it: tools/theme-tags.cjs → tools/wordband/build.cjs → build-curriculum → build-feed → build-placement → tools/circuit/build-cases.cjs →
   theme-tags --check. Guard: tests/borrowed-words.cjs. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { open, strikeLists, APP } = require('../word-stores.cjs');
const { shash } = require('./safe-screen.cjs');

const HEAD = '/* Borrowed from the 130k library, Dec 2026 (owner: "we have a dearth of hard and harder words"): written fresh for this app and read\n' +
  '   twice. Rows: tools/word-review/borrowed.tsv; tool: tools/word-review/apply-borrowed.cjs, which only adds. */';
const COLS = ['w', 'ps', 'd', 's', 'p', 'o', 'm', 'y', 'bp', 'nt', 'th'];
/* an origin's theme tag, as the served list tags that origin already */
const TAG = [[/^latin$/i, 'olatin'], [/^old english$/i, 'ooldeng'], [/french|anglo-norman/i, 'ofrench'], [/greek/i, 'ogreek'], [/^(italian|spanish|portuguese|catalan)$/i, 'oiberian'],
  [/^(german|yiddish|norse|norwegian|danish|swedish)$/i, 'onordic'], [/^(dutch|afrikaans)$/i, 'odutch'], [/^(arabic|hebrew|aramaic|amharic|maltese)$/i, 'osemitic'],
  [/^(sanskrit|hindi|urdu|tamil|bengali|panjabi|sinhala)$/i, 'osouth'], [/^(japanese|korean|chinese|mandarin chinese)$/i, 'oeastasia'], [/^(russian|ukrainian|polish)$/i, 'oslavic'],
  [/^(malay|hawaiian|maori|tagalog|samoan|rapanui)$/i, 'opacific'], [/^(welsh|irish|scots|scottish gaelic)$/i, 'oceltic'], [/^(turkish|persian)$/i, 'oturkic'],
  [/^(zulu|swahili|tswana|xhosa|yoruba|bantu|guarani|hopi|kalaallisut|halkomelem|powhatan|quechua|ojibwa|catawba|pidgin delaware)$/i, 'oworld']];
const tagOf = (o) => (TAG.find(([re]) => re.test(o || '')) || [, ''])[1];

function rows(root) {
  return fs.readFileSync(path.join(root || APP, 'tools', 'word-review', 'borrowed.tsv'), 'utf8').split('\n').map((ln, i) => ({ ln, i })).filter(({ ln }) => ln && ln[0] !== '#')
    .map(({ ln, i }) => { const v = ln.split('\t'), r = { line: i + 1, n: v.length }; COLS.forEach((k, j) => { r[k] = v[j]; }); return r; });
}
function record(r) {
  const t = [tagOf(r.o)].concat(r.th === '-' ? [] : r.th.split(',')).filter(Boolean), out = { w: r.w, d: r.d, s: r.s, p: r.p };
  if (r.o !== '-') out.o = r.o; out.y = +r.y; out.bp = +r.bp; if (r.m !== '-') out.m = r.m; out.nt = r.nt; out.ps = r.ps; if (t.length) out.t = t;
  return out;
}

function apply(root, dry) {
  const R = root || APP, all = rows(R), errs = [], refused = [], did = [];
  const J = ['words-data.js', 'words-data-2.js'].map((f) => open(f, R)), served = new Set();
  J.forEach((o) => o.records().forEach((a) => a.forEach((r) => { if (r && r.w) served.add(r.w.toLowerCase()); })));
  for (const m of fs.readFileSync(path.join(R, 'words-extra.js'), 'utf8').matchAll(/^\s*\{w:"((?:[^"\\]|\\.)*)"/gm)) served.add(m[1].toLowerCase());
  const { STRIKE, CUT } = strikeLists(R), fixP = path.join(R, 'qc-corpus-fixes.json'), fixT = fs.readFileSync(fixP, 'utf8'), fix = JSON.parse(fixT);
  if (JSON.stringify(fix, null, 1) !== fixT) throw new Error('qc-corpus-fixes.json does not round-trip through JSON.stringify(x, null, 1) — refusing to edit it');
  const gone = new Set(fix.removed.map((x) => String(x.w).toLowerCase()));
  const names = new Set(fs.readFileSync(path.join(R, 'tools', 'word-review', 'names.tsv'), 'utf8').split('\n').map((l) => l.split('\t')).filter((v) => v[1] === 'NAME').map((v) => v[0].toLowerCase()));
  const steps = new Set(fs.readFileSync(path.join(R, 'tools', 'wordband', 'steps.tsv'), 'utf8').split('\n').map((l) => l.split('\t')[0]));
  const K = {}; K.window = K; vm.createContext(K); vm.runInContext(fs.readFileSync(path.join(R, 'kid-safe.js'), 'utf8'), K);
  const seen = new Set(), add = [];
  for (const r of all) {
    const at = 'borrowed.tsv line ' + r.line + ': ';
    if (r.n !== COLS.length) { errs.push(at + r.n + ' columns, not ' + COLS.length); continue; }
    if (COLS.some((k) => !r[k])) { errs.push(at + 'an empty field'); continue; }
    if (seen.has(r.w)) { errs.push(at + '"' + r.w + '" twice'); continue; } seen.add(r.w);
    if (served.has(r.w.toLowerCase())) continue;
    const no = STRIKE.has(r.w) || CUT.has(r.w) ? 'on a strike list (app3.js)' : gone.has(r.w) ? 'struck before (qc-corpus-fixes.json)' : names.has(r.w) ? 'a name (names.tsv)'
      : !steps.has(r.w) ? 'no row in tools/wordband/steps.tsv' : typeof K.kidSafe === 'function' && !K.kidSafe(record(r), { age: 16 }) ? 'kid-safe.js refuses it' : '';
    if (no) refused.push([r.w, no]); else add.push(r);
  }
  if (errs.length || !add.length) return { errs, refused, add, rows: all };
  const o = J[1], line = o.parts.find((x, i) => o.text.split('\n')[x.i - 1] === HEAD.split('\n')[1]);
  if (dry) return { errs, refused, add, rows: all };
  if (line) { line.v.push(...add.map(record)); o.save(); }
  else {
    const p = path.join(R, 'words-data-2.js'), end = '\n\ntry{ if(window.SB_WORDS_PATCH) window.SB_WORDS_PATCH(); }catch(e){}';
    if (o.text.split(end).length !== 2) throw new Error('words-data-2.js: its last line is not where the borrowed words are added before');
    fs.writeFileSync(p, o.text.replace(end, () => '\n' + HEAD + '\nwindow.SB_DATA.nsf.push.apply(window.SB_DATA.nsf, ' + JSON.stringify(add.map(record)) + ');' + end));
  }
  for (const [sec, k] of [['definitions', 'd'], ['sentences', 's']]) { const have = new Set(fix[sec].map((x) => x.w)); add.forEach((r) => { if (!have.has(r.w)) fix[sec].push({ w: r.w, [k]: r[k] }); }); }
  fs.writeFileSync(fixP, JSON.stringify(fix, null, 1));
  const lp = path.join(R, 'tools', 'word-review', 'safe-ledger.tsv'), L = new Map(fs.readFileSync(lp, 'utf8').split('\n').filter(Boolean).map((l) => [l.split('\t')[0], l]));
  add.forEach((r) => L.set(r.w, r.w + '\t' + shash(r.s) + '\tOK'));
  fs.writeFileSync(lp, [...L.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).map((k) => L.get(k)).join('\n') + '\n');
  const T = require(path.join(R, 'tools', 'theme-tags.cjs')), tp = path.join(R, 'tools', 'theme-review', 'ledger.tsv'), tt = fs.readFileSync(tp, 'utf8'), tl = tt.split('\n').filter(Boolean);
  const S = T.served(R), live = new Map(); S.recs.forEach((r, i) => { if (S.live.has(i) && !live.has(r.w)) live.set(r.w, S.live.get(i)); });
  const body = tl.filter((l) => l[0] !== '#').concat(add.filter((r) => r.th !== '-').map((r) => r.w + '\t' + T.dhash(live.get(r.w)) + '\t' + r.th));
  fs.writeFileSync(tp, tl.filter((l) => l[0] === '#').concat(body.sort()).join('\n') + (tt.endsWith('\n') ? '\n' : ''));
  return { errs, refused, add, rows: all };
}

module.exports = { apply, rows, record, tagOf, HEAD };

if (require.main === module) {
  const dry = process.argv.includes('--dry'), r = apply(null, dry);
  if (r.errs.length) { console.error(r.errs.slice(0, 40).join('\n')); process.exit(1); }
  console.log((dry ? '[dry] ' : '') + r.rows.length + ' rows; ' + r.add.length + ' added' + (r.add.length ? '' : ' (all in)'));
  if (r.refused.length) console.log(r.refused.length + ' refused:\n' + r.refused.map((x) => '  ' + x.join(' — ')).join('\n'));
}
