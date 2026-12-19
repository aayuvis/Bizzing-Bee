#!/usr/bin/env node
/* theme-tags.cjs — the SUBJECT theme tags of the served words, written from a READ ledger.

   Theme Journeys are assembled from each word's baked tags (`t`: "body", "law", "time" …). Those tags were
   written by a keyword tagger, and on 19 Dec 2026 the owner found Human Body & Medicine opening on "size",
   "eric" (an old Irish-law payment), "orb", "analogy" and "rash". Measured then over the served corpus:
   99,158 (word, theme) pairs across the 52 subject themes, of which fewer than half even had the theme's own
   keyword in the definition — "cheerleader" and "supercomputers" in Human Body, "clambake" in Rocks &
   Minerals, every plant FAMILY in Family & Kinship. A keyword cannot tell a tortoise's limbs from anatomy.

   So every candidate pair (a word's subject tag, or its definition matching a theme's `re`) was READ — 44,851
   words, each judged on its definition against tools/theme-review/GUIDE.md — and the verdicts are the
   ledger, tools/theme-review/ledger.tsv: `word <TAB> dhash <TAB> kept` (dhash = the first 10 hex of the sha1
   of the definition as the page serves it, whitespace folded; kept = the subject themes the reader kept,
   comma-joined, or "-"). This tool makes the served shards say exactly that:

     a reviewed record's subject tags become its ledger row's `kept` — its other tags (origins, championship,
     eponyms …) are untouched, in their order; a record with no `t` that the ledger covers gets one, so the
     definition classifier in app3's themeWords (a fallback for words with no tags) cannot put it back;
     a served record that carries a subject tag the ledger has never seen is an ERROR — a word added to the
     library tomorrow is reviewed before it joins a theme.

   Over words-data.js, words-extra.js and words-data-2.js (the served corpus), matched as the page serves them:
   the two JSON stores through tools/word-stores.cjs (round-trip safe), words-extra.js — a hand-written literal
   that appends the words words-data.js lacks — run as the page runs it and rewritten one record line at a time,
   and words-patch.js over all of it, because it rewrites some definitions and removes some words. `eponyms` is not a subject theme here (it is
   the named-after-a-person shelf the eponym clusters and the difficulty model read) and is left alone.
   The 130k library (words-full.js) is not touched: subject themes read the served corpus only (app3
   themeWords), so its unreviewed tags never reach a theme.

   Run: node tools/theme-tags.cjs [--check]   (--check: change nothing, exit 1 if the shards differ)
   Guard: tests/theme-tags.cjs.                                                                         */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const { open } = require('./word-stores.cjs');
const APP = path.resolve(__dirname, '..');
const CHECK = process.argv.includes('--check');
const FILES = ['words-data.js', 'words-data-2.js'];   /* the JSON stores; words-extra.js is read between them (served) */

const norm = (d) => String(d || '').replace(/\s+/g, ' ').trim();
const dhash = (d) => crypto.createHash('sha1').update(norm(d)).digest('hex').slice(0, 10);

/* the subject themes: a definition classifier, no origin field, no eponym tag, and not the eponym shelf */
function subjects(root) {
  const w = { console }; w.window = w;
  vm.runInNewContext(fs.readFileSync(path.join(root || APP, 'themes-data.js'), 'utf8'), w);
  return w.SB_THEMES.themes.filter((t) => t.re && !t.ore && !t.tag && t.id !== 'eponyms').map((t) => t.id);
}

function readLedger(root) {
  const L = new Map(), SUBJ = new Set(subjects(root)), errs = [];
  const txt = fs.readFileSync(path.join(root || APP, 'tools/theme-review/ledger.tsv'), 'utf8');
  txt.split('\n').forEach((ln, i) => {
    if (!ln || ln[0] === '#') return;
    const [w, h, kept] = ln.split('\t');
    if (!w || !/^[0-9a-f]{10}$/.test(h || '') || kept == null) { errs.push('ledger line ' + (i + 1) + ' is malformed'); return; }
    const ks = kept === '-' ? [] : kept.split(',');
    ks.forEach((k) => { if (!SUBJ.has(k)) errs.push('ledger line ' + (i + 1) + ' keeps "' + k + '", which is not a subject theme'); });
    const key = w + '\t' + h;
    if (L.has(key)) errs.push('ledger line ' + (i + 1) + ' repeats ' + w);
    L.set(key, ks);
  });
  return { L, SUBJ, errs };
}

/* the served records, in the page's order, each paired with the definition the PAGE serves (after words-patch).
   words-data.js and words-data-2.js are JSON stores (tools/word-stores.cjs edits them); words-extra.js is a
   hand-written literal that appends the words words-data.js lacks, one record a line — it runs here exactly as
   on the page (its own duplicate check), and its records are rewritten line by line (`EXTRA`). */
const EXTRA = 'words-extra.js';
function served(root) {
  const stores = FILES.map((f) => open(f, root));
  const recs = [], at = new Map();   /* at: record index → its line in words-extra.js */
  const take = (o) => o.records().forEach((arr) => arr.forEach((r) => recs.push(r)));
  take(stores[0]);
  const xtext = fs.readFileSync(path.join(root || APP, EXTRA), 'utf8'), xlines = xtext.split('\n');
  const xw = { console }; xw.window = xw; xw.SB_DATA = { nsf: recs.slice() };
  vm.runInNewContext(xtext, xw);
  const lineOf = new Map();
  xlines.forEach((ln, i) => { const m = ln.match(/^\s*\{w:"([^"]+)"/); if (m) lineOf.set(m[1], i); });
  xw.SB_DATA.nsf.slice(recs.length).forEach((r) => {
    if (!lineOf.has(r.w)) throw new Error('theme-tags: ' + EXTRA + ' appends "' + r.w + '" from no line of its own');
    at.set(recs.length, lineOf.get(r.w)); recs.push(r); });
  stores.slice(1).forEach(take);
  const clones = recs.map((r, i) => Object.assign({}, r, { __i: i }));
  const win = { console }; win.window = win; win.SB_DATA = { nsf: clones };
  vm.runInNewContext(fs.readFileSync(path.join(root || APP, 'words-patch.js'), 'utf8'), win);
  if (typeof win.SB_WORDS_PATCH === 'function') win.SB_WORDS_PATCH();
  const live = new Map();   /* record index → the definition the page shows; a removed record is absent */
  win.SB_DATA.nsf.forEach((c) => { if (c && c.__i != null) live.set(c.__i, c.d); });
  return { stores, recs, live, extra: { at, lines: xlines, root } };
}

/* words-extra.js: a record's `t:[…]` rewritten on its own line (added before the closing brace if it had none) */
function saveExtra(extra, changes) {
  let n = 0;
  changes.forEach(({ i, next }) => {
    if (!extra.at.has(i)) return;
    const li = extra.at.get(i), ln = extra.lines[li], lit = 't:' + JSON.stringify(next);
    const out = /([,{])t:\[[^\]]*\]/.test(ln) ? ln.replace(/([,{])t:\[[^\]]*\]/, (m, a) => a + lit) : ln.replace(/\}(\s*,?\s*)$/, ',' + lit + '}$1');
    if (out === ln) throw new Error('theme-tags: could not rewrite ' + EXTRA + ' line ' + (li + 1));
    extra.lines[li] = out; n++;
  });
  if (n) fs.writeFileSync(path.join(extra.root || APP, EXTRA), extra.lines.join('\n'));
  return n;
}

/* what a record's t becomes: its non-subject tags in order, with the kept subject tags in their old places,
   and any kept tag it did not carry appended */
function retag(t, kept, SUBJ) {
  const keep = new Set(kept), orig = Array.isArray(t) ? t : [];
  const out = orig.filter((x) => !SUBJ.has(x) || keep.has(x));
  kept.forEach((k) => { if (out.indexOf(k) < 0) out.push(k); });
  return out;
}

function plan(root) {
  const { L, SUBJ, errs } = readLedger(root);
  const { stores, recs, live, extra } = served(root);
  const changes = [], unreviewed = [];
  recs.forEach((r, i) => {
    if (!r || !r.w || !live.has(i)) return;
    const key = r.w + '\t' + dhash(live.get(i));
    const kept = L.get(key);
    if (!kept) {
      if ((r.t || []).some((x) => SUBJ.has(x))) unreviewed.push(r.w + ' (' + (r.t || []).filter((x) => SUBJ.has(x)).join(',') + ')');
      return;
    }
    const next = retag(r.t, kept, SUBJ);
    const same = Array.isArray(r.t) && r.t.length === next.length && r.t.every((x, j) => x === next[j]);
    if (!same) changes.push({ r, next, i });
  });
  return { stores, extra, changes, unreviewed, errs, ledger: L.size };
}

module.exports = { plan, served, saveExtra, EXTRA, readLedger, subjects, dhash, norm, retag, FILES };

if (require.main === module) {
  const p = plan();
  if (p.errs.length) { p.errs.slice(0, 20).forEach((e) => console.error('  ' + e)); console.error('theme-tags: the ledger is malformed'); process.exit(1); }
  if (p.unreviewed.length) {
    console.error('theme-tags: ' + p.unreviewed.length + ' served words carry a subject tag the ledger has not reviewed, e.g. ' + p.unreviewed.slice(0, 8).join('; '));
    process.exit(1);
  }
  if (CHECK) { console.log('theme-tags: ' + p.ledger + ' ledger rows; ' + p.changes.length + ' records differ from it'); process.exit(p.changes.length ? 1 : 0); }
  p.changes.forEach(({ r, next }) => { r.t = next; });
  const n = p.stores.map((o) => o.save()).reduce((a, b) => a + b, 0);
  const x = saveExtra(p.extra, p.changes);
  console.log('theme-tags: ' + p.changes.length + ' records retagged from ' + p.ledger + ' ledger rows (' + n + ' data lines rewritten, ' + x + ' ' + EXTRA + ' records)');
}
