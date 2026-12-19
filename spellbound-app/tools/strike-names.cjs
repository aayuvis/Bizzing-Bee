#!/usr/bin/env node
/* strike-names.cjs — take the NAMES out of the served word list, where they live, from a READ ledger.

   The rule is old (FIX-BEE v2, qc-corpus-fixes.json `properNouns`): the served corpus is a list of words
   to SPELL, so particular people, places, peoples, nationalities, faiths named as such, scriptures, caste
   and race terms and proper adjectives are not in it. data-lint holds it with a capital-letter check and
   a set of gloss patterns, and neither can see a name stored in lowercase with an ordinary-looking gloss
   (`saturn`, `micronesia`, `weimaraner`, `muscovy`). The 19 Dec 2026 word audit READ every candidate —
   tools/word-review/names.tsv, `word TAB verdict TAB note TAB signals` — and this applies its NAME rows:

     words-data.js, words-data-2.js   the served shards — the record goes (word-stores, round-trip safe)
     words-extra.js                   the hand-written literal — the record's line goes
     words-data-s.js                  its boot-tier example sentence goes with it
     trail-map-data.js                the Atlas stop pools (a JS literal, edited by token, as strike-served does)
     tools/theme-review/ledger.tsv    the theme verdicts of a word no longer served (theme-tags fails on a
                                      ledger row with no served word)
     qc-corpus-fixes.json `removed`   one row per word, why "proper noun: …", so a regeneration of the shards
                                      re-applies it, as the ledger's note asks

   What it does NOT touch, on purpose: the 130k library (words-full.js) and everything keyed for it — lore,
   alternates, synonyms, sounds, the voice index. A name is not a word to SPELL, but the dictionary may still
   define it, and its recorded clip still plays there.

   NOT struck, whatever names.tsv says:
     TAXON rows — genus, family and order names stay (qc-corpus-fixes.json `restored`, 5 Sep: "a spelling bee
       does ask genus, family and order names. Do NOT re-strike these");
     a NAME row whose word is on that `restored` list — the owner restored it; it waits for the owner;
     CALENDAR rows — the days and months stay as one class (the 5 Sep sweep kept Wednesday; data-lint pins it).

   Idempotent. --dry prints what it would do and changes nothing. Then: node tools/build-curriculum.cjs,
   node tools/build-feed.cjs, node tools/build-placement.cjs, node tools/theme-tags.cjs --check,
   node tests/data-lint.cjs.                                                                            */
'use strict';
const fs = require('fs'), path = require('path');
const { open, APP } = require('./word-stores.cjs');
const DRY = process.argv.includes('--dry');
const lc = (w) => String(w == null ? '' : w).toLowerCase().trim();

const FIX = path.join(APP, 'qc-corpus-fixes.json');
const fixText = fs.readFileSync(FIX, 'utf8'), fix = JSON.parse(fixText);
if (JSON.stringify(fix, null, 1) !== fixText) throw new Error('qc-corpus-fixes.json does not round-trip through JSON.stringify(x, null, 1) — refusing to edit it');
const RESTORED = new Set(fix.restored.words.map(lc));

/* the ledger's NAME rows, less the restored words */
const rows = fs.readFileSync(path.join(APP, 'tools/word-review/names.tsv'), 'utf8').split('\n')
  .filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
const WHY = new Map(), held = [];
for (const [w, v, note] of rows) {
  if (v !== 'NAME') continue;
  if (RESTORED.has(lc(w))) { held.push(lc(w)); continue; }
  WHY.set(lc(w), String(note || '').trim() || 'a name, not a word to spell');
}
const struck = (w) => WHY.has(lc(w));
const report = {}, note = (k, n) => { report[k] = (report[k] || 0) + n; }, saves = [], deleted = new Set();

/* the JSON shards */
for (const f of ['words-data.js', 'words-data-2.js']) {
  const o = open(f), arrs = o.records();
  if (!arrs.length) throw new Error(f + ': no record array found');
  for (const a of arrs) for (let i = a.length - 1; i >= 0; i--) if (a[i] && struck(a[i].w)) { deleted.add(lc(a[i].w)); a.splice(i, 1); note(f, 1); }
  saves.push(o);
}
/* words-extra.js: one record a line, `  {w:"…",…},` */
let extra = fs.readFileSync(path.join(APP, 'words-extra.js'), 'utf8');
extra = extra.split('\n').filter((ln) => {
  const m = ln.match(/^\s*\{w:"([^"]+)"/);
  if (!m || !struck(m[1])) return true;
  deleted.add(lc(m[1])); note('words-extra.js', 1); return false;
}).join('\n');
/* the boot tier's sentences */
{
  const o = open('words-data-s.js'), a = o.get('SB_SENT_BOOT');
  if (!Array.isArray(a)) throw new Error('words-data-s.js: no SB_SENT_BOOT');
  for (let i = a.length - 1; i >= 0; i--) if (struck(a[i][0])) { a.splice(i, 1); note('words-data-s.js', 1); }
  saves.push(o);
}
/* the Atlas stop pools (the same token edit as strike-served.cjs) */
let mapText = fs.readFileSync(path.join(APP, 'trail-map-data.js'), 'utf8'), mapN = 0;
mapText = mapText.replace(/^(window\.SB_TRAIL_MAP=)(.*)$/m, (all, head, body) => head + body.replace(/"([a-z][a-z'-]*)",?(?=[\],"])/g, (tok, w) => {
  if (!struck(w)) return tok; mapN++; return '';
}));
note('trail-map-data.js', mapN);
/* the theme verdicts of a word no longer served */
const LEDGER = path.join(APP, 'tools/theme-review/ledger.tsv');
const ledger = fs.readFileSync(LEDGER, 'utf8').split('\n'), ledgerKept = ledger.filter((ln) => !(ln && ln[0] !== '#' && struck(ln.split('\t')[0])));
note('tools/theme-review/ledger.tsv', ledger.length - ledgerKept.length);
/* the record, so a regeneration re-applies it */
const have = new Set(fix.removed.map((x) => lc(x.w)));
for (const w of [...deleted].sort()) if (!have.has(w)) { fix.removed.push({ w, why: 'proper noun: ' + WHY.get(w) + ' (word audit, 19 Dec 2026: tools/word-review/names.tsv)' }); note('qc-corpus-fixes.json removed', 1); }

if (!DRY) {
  for (const o of saves) o.save();
  fs.writeFileSync(path.join(APP, 'words-extra.js'), extra);
  if (mapN) fs.writeFileSync(path.join(APP, 'trail-map-data.js'), mapText);
  fs.writeFileSync(LEDGER, ledgerKept.join('\n'));
  fs.writeFileSync(FIX, JSON.stringify(fix, null, 1));
}
console.log((DRY ? '[dry] ' : '') + 'strike-names: ' + WHY.size + ' NAME rows (' + held.length + ' held: on the restored list — ' + held.join(', ') + ')');
for (const k of Object.keys(report)) console.log('  ' + k + ': ' + report[k]);
const absent = [...WHY.keys()].filter((w) => !deleted.has(w) && !have.has(w));
console.log('  deleted from the served list: ' + deleted.size + (absent.length ? '; not served, nothing to do: ' + absent.length : ''));
