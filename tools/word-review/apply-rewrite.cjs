#!/usr/bin/env node
/* apply-rewrite.cjs — the bands 1–4 card rewrite (the word audit's writing pass), applied from one READ ledger:
   tools/word-review/rewrite.tsv.

   Owner, 20 Dec 2026: rewrite the meanings and sentences of bands 1–4 after the safety sweep. Each card was written
   to tools/word-review/WRITE-GUIDE.md by one reader and read again by a second; a row is `word TAB ps TAB d TAB s TAB
   themes TAB why` (themes: the subject themes kept for the new meaning, comma-separated, or "-"). For every served
   copy of the word this writes:

     words-data.js / words-data-2.js   `d` and `ps` (word-stores, round-trip safe); `s` on a record that carries one
     words-data-s.js                   `s` for a boot-tier record (its pair replaced, or inserted in boot order)
     words-extra.js                    `d`, `ps` and `s` on the record's own line (a literal, one record a line)
     qc-corpus-fixes.json              one `definitions` {w,d} and one `sentences` {w,s} row, so a regeneration of the
                                       shards re-applies it; a `sentencesDeleted` row for the word goes
     tools/word-review/sentences.tsv   a word the safety sweep rewrote takes the new sentence there too (its why says
                                       so), so tests/safe-sentences.cjs holds the card as served
     tools/word-review/safe-ledger.tsv the new sentence's row (it was read twice, to SAFE-GUIDE.md as well)
     tools/theme-review/ledger.tsv     the word's row: the hash of the definition the page now serves, and the themes
                                       kept ("-" none); a word with no row and no theme gets none. Then theme-tags.

   Refused (listed, nothing written for that word): a cards.tsv word (cards.tsv owns it), a word whose meaning or
   sentence is in words-patch.js DEF or SENT (the patch would win), a word the safety sweep dropped the sentence of
   unless the row's why says "undrop" (a person decides that), and a word not served. Idempotent; --dry writes nothing.
   After it: node tools/theme-tags.cjs → node tools/wordband/build.cjs → build-curriculum → build-feed →
   build-placement → theme-tags --check; guards tests/rewrite-cards.cjs, safe-sentences, data-lint, card-fixes.   */
'use strict';
const fs = require('fs'), path = require('path');
const { open, APP } = require('../word-stores.cjs');
const { shash } = require('./safe-screen.cjs');

const DRY = process.argv.includes('--dry');
const XQ = (k) => new RegExp('([,{])' + k + ':"(?:[^"\\\\]|\\\\.)*"');
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tsvRows = (p) => fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n').map((ln, i) => ({ ln, i })).filter(({ ln }) => ln && ln[0] !== '#') : [];

function rewrites(root) {
  return tsvRows(path.join(root || APP, 'tools', 'word-review', 'rewrite.tsv')).map(({ ln, i }) => {
    const v = ln.split('\t');
    return { line: i + 1, n: v.length, word: v[0], ps: v[1], d: v[2], s: v[3], themes: v[4] == null ? '' : v[4], why: v[5] == null ? '' : v[5] };
  });
}

function patchKeys(t, name) {
  const m = t.match(new RegExp('var ' + name + ' = Object\\.assign\\(Object\\.create\\(null\\), \\{([\\s\\S]*?)\\n {2}\\}\\);'));
  return new Set(((m && m[1]) || '').match(/^\s+"?([A-Za-z][A-Za-z' -]*)"?:\s/gm)?.map((k) => k.trim().replace(/:$/, '').replace(/^"|"$/g, '')) || []);
}

function apply(root, dry) {
  const R = root || APP, rows = rewrites(R), errs = [], refused = [], did = [];
  const J = ['words-data.js', 'words-data-2.js'].map((f) => open(f, R)), SO = open('words-data-s.js', R);
  const SB = SO.get('SB_SENT_BOOT');
  if (!Array.isArray(SB)) throw new Error('words-data-s.js: no SB_SENT_BOOT');
  const boot = [], b2 = [];
  J[0].records().forEach((a) => a.forEach((r) => { if (r && r.w) boot.push(r); }));
  J[1].records().forEach((a) => a.forEach((r) => { if (r && r.w) b2.push(r); }));
  const byB = new Map(), by2 = new Map();
  boot.forEach((r) => { if (!byB.has(r.w)) byB.set(r.w, []); byB.get(r.w).push(r); });
  b2.forEach((r) => { if (!by2.has(r.w)) by2.set(r.w, []); by2.get(r.w).push(r); });
  const order = new Map(); boot.forEach((r, i) => { if (!order.has(r.w)) order.set(r.w, i); });
  const xp = path.join(R, 'words-extra.js'), xt = fs.readFileSync(xp, 'utf8'), xl = xt.split('\n');
  const byX = new Map(); xl.forEach((ln, i) => { const m = ln.match(/^\s*\{w:("(?:[^"\\]|\\.)*"),/); if (m) { const w = JSON.parse(m[1]); if (!byX.has(w)) byX.set(w, []); byX.get(w).push(i); } });
  const patch = fs.readFileSync(path.join(R, 'words-patch.js'), 'utf8'), DEF = patchKeys(patch, 'DEF'), SENT = patchKeys(patch, 'SENT');
  const fixP = path.join(R, 'qc-corpus-fixes.json'), fixT = fs.readFileSync(fixP, 'utf8'), fix = JSON.parse(fixT);
  if (JSON.stringify(fix, null, 1) !== fixT) throw new Error('qc-corpus-fixes.json does not round-trip through JSON.stringify(x, null, 1) — refusing to edit it');
  const cardW = new Set(require('./apply-cards.cjs').cards(R).map((c) => c.word));
  const sp = path.join(R, 'tools', 'word-review', 'sentences.tsv'), st = fs.existsSync(sp) ? fs.readFileSync(sp, 'utf8') : '';
  const sRows = st.split('\n').filter(Boolean).map((l) => l.split('\t')), sBy = new Map(sRows.map((r, i) => [r[0], i]));
  const set = (r, k, v, where, w) => { if (r[k] !== v) { did.push([where, w, k]); r[k] = v; } };
  const seen = new Set(), done = [];
  /* qc-corpus-fixes.json's sections indexed by word, once (a scan per card made 20,000 cards take minutes) */
  const FIX_IX = new Map(), fixIx = (sec) => {
    if (!FIX_IX.has(sec)) { const m = new Map(); fix[sec].forEach((x) => { if (!m.has(x.w)) m.set(x.w, []); m.get(x.w).push(x); }); FIX_IX.set(sec, m); }
    return FIX_IX.get(sec);
  };

  for (const c of rows) {
    const at = 'rewrite.tsv line ' + c.line + ': ';
    if (c.n !== 6) { errs.push(at + c.n + ' columns, not 6'); continue; }
    if (!c.word || !c.ps || !c.d || !c.s) { errs.push(at + 'an empty field'); continue; }
    if (seen.has(c.word)) { errs.push(at + '"' + c.word + '" twice'); continue; }
    seen.add(c.word);
    if (cardW.has(c.word)) { refused.push([c.word, 'a cards.tsv word']); continue; }
    if (DEF.has(c.word) || SENT.has(c.word)) { refused.push([c.word, 'in words-patch.js ' + (DEF.has(c.word) ? 'DEF' : 'SENT')]); continue; }
    const si = sBy.get(c.word);
    if (si != null && sRows[si][1] === '-' && !/\bundrop\b/i.test(c.why)) { refused.push([c.word, 'the safety sweep dropped its sentence (' + sRows[si][2] + ')']); continue; }
    const inB = byB.get(c.word) || [], in2 = by2.get(c.word) || [], inX = byX.get(c.word) || [];
    if (!inB.length && !in2.length && !inX.length) { refused.push([c.word, 'not served']); continue; }
    inB.forEach((r) => { set(r, 'd', c.d, 'words-data.js', c.word); set(r, 'ps', c.ps, 'words-data.js', c.word); if ('s' in r) set(r, 's', c.s, 'words-data.js', c.word); });
    in2.forEach((r) => { set(r, 'd', c.d, 'words-data-2.js', c.word); set(r, 'ps', c.ps, 'words-data-2.js', c.word); set(r, 's', c.s, 'words-data-2.js', c.word); });
    inX.forEach((i) => {
      let ln = xl[i];
      for (const [k, v] of [['d', c.d], ['ps', c.ps], ['s', c.s]]) {
        const re = XQ(k);
        ln = re.test(ln) ? ln.replace(re, (m, a) => a + k + ':' + JSON.stringify(v)) : ln.replace(/^(\s*\{w:"(?:[^"\\]|\\.)*")/, '$1,' + k + ':' + JSON.stringify(v));
      }
      if (ln !== xl[i]) { xl[i] = ln; did.push(['words-extra.js', c.word, 'd/ps/s']); }
    });
    if (inB.length) {
      const k0 = SB.findIndex((p) => p[0] === c.word);
      if (k0 >= 0) { if (SB[k0][1] !== c.s) { SB[k0][1] = c.s; did.push(['words-data-s.js', c.word, 's']); } }
      else if (!inB.some((r) => 's' in r)) {
        const me = order.get(c.word);
        let k = SB.findIndex((p) => order.has(p[0]) && order.get(p[0]) > me); if (k < 0) k = SB.length;
        SB.splice(k, 0, [c.word, c.s]); did.push(['words-data-s.js', c.word, 's (inserted)']);
      }
    }
    const up = (sec, val, key) => {
      const ix = fixIx(sec), hit = ix.get(c.word) || [];
      if (!hit.length) { const o = { w: c.word, [key]: val }; fix[sec].push(o); ix.set(c.word, [o]); did.push(['qc-corpus-fixes.json', c.word, key + ' (added)']); return; }
      if (hit[0][key] !== val) { hit[0][key] = val; did.push(['qc-corpus-fixes.json', c.word, key]); }
      if (hit.length > 1) { fix[sec] = fix[sec].filter((x) => x.w !== c.word || x === hit[0]); ix.set(c.word, [hit[0]]); did.push(['qc-corpus-fixes.json', c.word, key + ' (one row, not ' + hit.length + ')']); }
    };
    up('definitions', c.d, 'd'); up('sentences', c.s, 's');
    const dl = fix.sentencesDeleted.length; fix.sentencesDeleted = fix.sentencesDeleted.filter((x) => x.w !== c.word);
    if (fix.sentencesDeleted.length !== dl) did.push(['qc-corpus-fixes.json', c.word, 'sentencesDeleted (dropped)']);
    if (si != null && sRows[si][1] !== c.s) {
      sRows[si][1] = c.s; if (!/bands 1–4 rewrite/.test(sRows[si][2])) sRows[si][2] += '; then the bands 1–4 rewrite (20 Dec 2026)';
      did.push(['sentences.tsv', c.word, 's']);
    }
    done.push(c);
  }
  if (errs.length) return { errs, refused, did, rows };
  if (!dry) {
    J.forEach((o) => o.save()); SO.save();
    const t = JSON.stringify(fix, null, 1); if (t !== fixT) fs.writeFileSync(fixP, t);
    const x = xl.join('\n'); if (x !== xt) fs.writeFileSync(xp, x);
    const s2 = sRows.map((r) => r.join('\t')).join('\n') + (st.endsWith('\n') ? '\n' : ''); if (st && s2 !== st) fs.writeFileSync(sp, s2);
  }
  /* the safety ledger: the new sentences were read */
  const lp = path.join(R, 'tools', 'word-review', 'safe-ledger.tsv'), lt = fs.readFileSync(lp, 'utf8');
  const L = new Map(lt.split('\n').filter(Boolean).map((l) => [l.split('\t')[0], l]));
  done.forEach((c) => { const row = c.word + '\t' + shash(c.s) + '\tOK'; if (L.get(c.word) !== row) { L.set(c.word, row); did.push(['safe-ledger.tsv', c.word, 'row']); } });
  const lNext = [...L.keys()].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)).map((k) => L.get(k)).join('\n') + '\n';
  if (lNext !== lt && !dry) fs.writeFileSync(lp, lNext);
  /* the theme ledger, from the definition the page now serves (after words-patch) */
  const T = require(path.join(R, 'tools', 'theme-tags.cjs'));
  const tp = path.join(R, 'tools', 'theme-review', 'ledger.tsv'), tt = fs.readFileSync(tp, 'utf8');
  const head = tt.split('\n').filter((l) => l && l[0] === '#'), body = tt.split('\n').filter((l) => l && l[0] !== '#');
  /* The ledger is keyed by (word, dhash): a word served with two definitions (perch the bird, perch the verb) has a row
     for each, and a row for a definition this pass did not touch is never dropped. For a rewritten word, its row for the
     definition the page now serves first is written, and only its rows for a definition no longer served go. */
  const S = dry ? null : T.served(R), live = new Map(), liveH = new Map();
  if (S) S.recs.forEach((r, i) => {
    if (!S.live.has(i)) return;
    if (!live.has(r.w)) live.set(r.w, S.live.get(i));
    if (!liveH.has(r.w)) liveH.set(r.w, new Set());
    liveH.get(r.w).add(T.dhash(S.live.get(i)));
  });
  const wOf = (l) => l.split('\t')[0], kOf = (l) => l.split('\t').slice(0, 2).join('\t');
  /* the ledger's rows by word: a card touches only its own word's rows, and the file is written sorted */
  const byWord = new Map(); body.forEach((l) => { const w = wOf(l); if (!byWord.has(w)) byWord.set(w, []); byWord.get(w).push(l); });
  done.forEach((c) => {
    const th = c.themes && c.themes !== '-' ? c.themes : '-';
    const mine = byWord.get(c.word) || [];
    if (!mine.length && th === '-') return;
    const row = c.word + '\t' + T.dhash(S ? live.get(c.word) : c.d) + '\t' + th, key = kOf(row);
    const lh = S ? liveH.get(c.word) || new Set() : null;
    const next = mine.filter((l) => kOf(l) !== key && (!lh || lh.has(l.split('\t')[1])));
    next.push(row);
    const before = mine.slice().sort().join('\n'), after = next.slice().sort().join('\n');
    if (before !== after) did.push(['theme ledger', c.word, 'row']);
    byWord.set(c.word, next);
  });
  const rowsT = []; byWord.forEach((ls) => ls.forEach((l) => rowsT.push(l)));
  const tNext = head.concat(rowsT.sort()).join('\n') + (tt.endsWith('\n') ? '\n' : '');
  if (tNext !== tt && !dry) fs.writeFileSync(tp, tNext);
  return { errs, refused, did, rows };
}

module.exports = { apply, rewrites };

if (require.main === module) {
  const r = apply(null, DRY);
  if (r.errs.length) { console.error(r.errs.join('\n')); process.exit(1); }
  const by = {}; r.did.forEach(([f]) => { by[f] = (by[f] || 0) + 1; });
  console.log((DRY ? '[dry] ' : '') + r.rows.length + ' cards; ' + r.did.length + ' changes' + (r.did.length ? ': ' + Object.entries(by).map(([f, n]) => f + ' ' + n).join(', ') : ' (already applied)'));
  if (r.refused.length) console.log(r.refused.length + ' refused:\n' + r.refused.map((x) => '  ' + x.join(' — ')).join('\n'));
}
