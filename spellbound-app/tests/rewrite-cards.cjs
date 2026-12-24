/* THE COMMONEST CARDS WERE REWRITTEN IN PLAIN WORDS, AND READ TWICE (20 Dec 2026, the word audit's writing pass). @check

   Owner: rewrite the meanings and sentences of bands 1–4 after the safety sweep (REPORT.md §6 item 9). The audit read
   a sample of cards against Merriam-Webster and found 57% with a fault a child meets: a rare sense as the meaning, a
   dictionary gloss ("of or relating to…"), the word inside its own meaning, a sentence in another sense or missing.
   Every served card at bands 1–4 was read against tools/word-review/WRITE-GUIDE.md: KEPT, or rewritten in fresh words
   (never a dictionary's) and read again by a second reader. The rewrites are tools/word-review/rewrite.tsv
   (`word ps d s themes why`), applied by tools/word-review/apply-rewrite.cjs. Here, over the corpus as the page loads it:
     1. THE LEDGER: six columns, one row a word, a real part of speech, subject themes that exist, a why; none on a
        cards.tsv word or a words-patch.js DEF/SENT word (they own those cards).
     2. THE CARD RULES (RULES.md, WRITE-GUIDE.md) on every row: the meaning never uses the word, an inflection, its
        base, its stem or its parts (D1, D1s, D1b — audit.cjs's own rule); a noun is not glossed as an action nor a
        verb, adjective or adverb as a thing (D3); no meaning opens "is …" / "are …" (G1, gloss-clean's rule) and
        words-patch.js's SB_GLOSS_OK — the check My Feed and the word of the hour use — accepts each (G2); one plain meaning — no ";", brackets, "e.g.", "of or relating to",
        "characterized by", "any of various", "especially" (D4, D11); ≤ 100 characters (D5); lowercase start, no full
        stop (D8); the sentence has the headword as written (S1), is whole with 6–28 words (S3) and never carries the
        record's misspelling (S8); neither carries a word audit.cjs reads for kid-safety (D7, S5).
     3. SERVED: the page's first copy of each word has the row's meaning, part of speech and sentence.
     4. KEPT FOR A REGENERATION: qc-corpus-fixes.json has the row's definition and sentence once, and no
        sentencesDeleted row for the word.
     5. READ FOR SAFETY: safe-ledger.tsv has the row's sentence (tests/safe-sentences.cjs holds the rest of that).
     6. THEMES: a word with a theme-ledger row has it on the definition the page serves, keeping the row's themes, and
        carries exactly those subject tags.
   Proved by breaking (20 Dec 2026; each a scratch root of symlinks with ONE file copied and changed, SB_ROOT at it, the
   tree never touched; failing sections in brackets):
     · rewrite.tsv: are's meaning back to "a word used with we, you …"   → 3 fail [§2 "D3 a verb as a thing" · §3 · §4]
     · rewrite.tsv: belongs's meaning "is the property of someone"       → 3 fail [§2 G1 + G2 · §3 · §4]
     · rewrite.tsv: a backtick in belongs's meaning                      → 3 fail [§2 G2 alone · §3 · §4]
     · rewrite.tsv: far's part of speech "adverbb"                       → 2 fail [§1 · §3 "far ps"]
     · rewrite.tsv: a row appended for settle (a cards.tsv word)         → 1 fails [§1 "a cards.tsv word"]
     · words-data.js: far's served meaning hand-edited                   → 2 fail [§3 · §6 "no row on the definition the
                                                                            page serves"]
     · qc-corpus-fixes.json: far's definitions row deleted               → 1 fails [§4]
     · safe-ledger.tsv: far's row given another hash                     → 1 fails [§5]
     · theme ledger: Amazon's row given another hash                     → 1 fails [§6 rows]
     · theme ledger: Amazon's row keeping "-" instead of waterways       → 1 fails [§6 "kept -"]
   G1/G2 and the verb clause of D3 were added after the first full apply: the node suite's gloss-clean caught five
   meanings opening "is …" (belongs, burns, depends, exists, tends) that this test let through, and 23 D3 cards were
   caught here. §6 read the theme ledger by word alone, so a word with two rows (one per served definition) was checked
   against whichever came last; it is keyed by (word, dhash) now, as theme-tags reads it.
   The borrowed words' cards (borrowed.tsv) are read here too, by the same rules; tests/borrowed-words.cjs holds the rest of what they owe.
   Run: node tests/rewrite-cards.cjs                                                                            */
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.resolve(__dirname, '..'), ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : APP;
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const show = (a, n = 4) => (a.length ? ' — ' + a.slice(0, n).join(' | ') + (a.length > n ? ' …' : '') : '');

const C = require(path.join(APP, 'tools', 'feed-corpus.cjs')).load(ROOT);
const T = require(path.join(APP, 'tools', 'theme-tags.cjs'));
const { shash } = require(path.join(APP, 'tools', 'word-review', 'safe-screen.cjs'));
const tsv = (f) => { const p = path.join(ROOT, 'tools', 'word-review', f); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t')) : []; };
const own = tsv('rewrite.tsv'), ownW = new Set(own.map((r) => r[0]));
/* the borrowed words' cards (borrowed.tsv, Dec 2026) were written to the same guide and owe the same rules; once one has a rewrite.tsv row, that row is its card */
const lent = tsv('borrowed.tsv').filter((r) => !ownW.has(r[0])).map((r) => [r[0], r[1], r[2], r[3], r[10], 'borrowed']), rows = own.concat(lent);
const cardW = new Set(tsv('cards.tsv').map((r) => r[0]));
const PS = new Set(['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'plural noun', 'abbreviation', 'prefix', 'suffix']);
const SUBJ = new Set(T.subjects(ROOT));
const patch = fs.readFileSync(path.join(ROOT, 'words-patch.js'), 'utf8');
const keys = (name) => { const m = patch.match(new RegExp('var ' + name + ' = Object\\.assign\\(Object\\.create\\(null\\), \\{([\\s\\S]*?)\\n {2}\\}\\);')); return new Set(((m && m[1]) || '').match(/^\s+"?([A-Za-z][A-Za-z' -]*)"?:\s/gm)?.map((k) => k.trim().replace(/:$/, '').replace(/^"|"$/g, '')) || []); };
const DEF = keys('DEF'), SENT = keys('SENT');

/* 1 — the ledger */
const shape = rows.filter((r) => r.length !== 6 || !PS.has(r[1]) || !r[2] || !r[3] || !r[5] || !(r[4] === '-' || r[4].split(',').every((k) => SUBJ.has(k))) || cardW.has(r[0]) || DEF.has(r[0]) || SENT.has(r[0]))
  .map((r) => r[0] + (cardW.has(r[0]) ? ' (a cards.tsv word)' : DEF.has(r[0]) || SENT.has(r[0]) ? ' (a words-patch word)' : ''));
const words = rows.map((r) => r[0]);
ok(rows.length > 0 && !shape.length && new Set(words).size === words.length,
  `rewrite.tsv: ${own.length} rows and borrowed.tsv: ${lent.length}, one a word, six columns, a real part of speech, subject themes that exist, none on a card another ledger owns` + show(shape));

/* 2 — the card rules (D1 is audit.cjs's own rule, copied) */
const lc = (s) => String(s == null ? '' : s).toLowerCase();
const toks = (s) => (lc(s).replace(/[‘’]/g, "'").match(/[a-z]+(?:'[a-z]+)?/g) || []).map((t) => t.replace(/'s$/, ''));
const ALL = new Set(C.DATA.map((e) => lc(e.w)));
const SUF = ['ically', 'ations', 'ation', 'itions', 'ition', 'nesses', 'ness', 'ments', 'ment', 'ities', 'ity', 'iously', 'ious', 'ously', 'ous',
  'fully', 'ful', 'lessly', 'less', 'ably', 'able', 'ibly', 'ible', 'ally', 'ings', 'ing', 'ied', 'ies', 'ed', 'ers', 'er', 'est', 'ly',
  'ism', 'isms', 'ists', 'ist', 'ive', 'ize', 'ise', 'ized', 'ised', 'ence', 'ance', 'ency', 'ancy', 'ent', 'ant', 'ical', 'ic', 'al', 'es', 's', 'y', 'e'];
const stem = (w) => { for (const s of SUF) if (w.length - s.length >= 4 && w.endsWith(s)) return w.slice(0, -s.length); return w; };
const INFL = (w) => [w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing', w + 'er', w + 'est', w + 'ly',
  w.replace(/y$/, 'ies'), w.replace(/y$/, 'ied'), w.replace(/e$/, 'ing'), w.replace(/([bdgklmnprt])$/, '$1$1ed'), w.replace(/([bdgklmnprt])$/, '$1$1ing')];
function selfUse(w, text) {
  if (!/^[a-z]+$/.test(w)) return null;
  const Tk = toks(text), inf = new Set(INFL(w)), st = stem(w);
  for (const t of Tk) { if (t === w) return 'D1 "' + t + '"'; if (inf.has(t)) return 'D1 "' + t + '"'; if (t.length >= 4 && INFL(t).includes(w)) return 'D1 base "' + t + '"'; }
  if (st.length >= 4) for (const t of Tk) {
    if (t.length < 4 || t === w) continue;
    const ts = stem(t);
    if (t.startsWith(st) || (ts.length >= 4 && ts === st) || (st.length >= 5 && t.includes(st))) return 'D1s "' + t + '"';
  }
  for (const t of Tk) if (t.length >= 4 && t !== w && w.includes(t) && ALL.has(t) && !['able', 'ness', 'tion', 'ment', 'less', 'ship', 'ward', 'like'].includes(t)) return 'D1b "' + t + '"';
  return null;
}
const UNSAFE = /\b(?<!either |same |opposite |each |one |the other )(sex|sexual(?:ly)?|intercourse|genital(?:s|ia)?|penis|vagina|erotic|porn\w*|orgasm\w*|prostitut\w*|rape[ds]?|raping|masturbat\w*|nude|naked|brothel|fornicat\w*|incest|whore|semen|condom|testicle\w*|nipple\w*)\b/i;
const rule = [];
for (const [w, ps, d, s] of rows) {
  const rec = C.WORD[w] || {}, why = [];
  const su = selfUse(lc(w), d); if (su) why.push(su);
  if ((ps === 'noun' || ps === 'plural noun') && /^to\s/i.test(d)) why.push('D3 a noun as an action');
  if (/^(adjective|adverb|verb)$/.test(ps) && /^(a|an|the)\s/i.test(d)) why.push('D3 a' + (ps[0] === 'a' ? 'n ' : ' ') + ps + ' as a thing');
  if (/^(is|are)\s/i.test(d)) why.push('G1 opens "' + d.split(' ')[0] + '"');
  if (!C.win.SB_GLOSS_OK(d)) why.push('G2 SB_GLOSS_OK refuses it');
  if (/[;()]|\balso,|\be\.g\./i.test(d)) why.push('D4');
  if (/\b(of or relating to|characterized by|any of various|especially)\b/i.test(d)) why.push('D11 a dictionary formula');
  if (d.length > 100) why.push('D5 ' + d.length + ' chars');
  if (!/^[a-z]/.test(d) || /[.,;:]$/.test(d) || /\s{2}/.test(d)) why.push('D8');
  if (UNSAFE.test(d)) why.push('D7');
  const wre = (x) => new RegExp('(^|[^A-Za-z])' + x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z]|$)');
  if (!wre(w).test(s) && !(/^[a-z]/.test(w) && wre(w[0].toUpperCase() + w.slice(1)).test(s))) why.push('S1 the headword as written');
  const n = s.split(/\s+/).filter(Boolean).length;
  if (!/^[A-Z‘'"“]/.test(s) || !/[.!?]['"’”]?$/.test(s) || n < 6 || n > 28) why.push('S3 (' + n + ' words)');
  if (rec.m && toks(s).includes(lc(rec.m))) why.push('S8 ' + rec.m);
  if (UNSAFE.test(s)) why.push('S5');
  if (why.length) rule.push(w + ': ' + why.join(', '));
}
ok(!rule.length, 'every rewritten card keeps the card rules: no word, inflection, base, stem or part in its own meaning; the shape of its part of speech; one plain meaning ≤ 100 characters; a whole sentence with the headword and not its misspelling' + show(rule));

/* 3 — served */
const miss = [], off = [];
for (const [w, ps, d, s] of rows) {
  const r = C.WORD[w]; if (!r) { miss.push(w); continue; }
  const bad = [r.d !== d && 'd', r.ps !== ps && 'ps', r.s !== s && 's'].filter(Boolean);
  if (bad.length) off.push(w + ' ' + bad.join('/') + (r.d !== d ? ' ("' + String(r.d).slice(0, 30) + '…")' : ''));
}
ok(!miss.length && !off.length, `the page serves each card as written — meaning, part of speech and sentence (${rows.length} words)` + show(miss.map((w) => w + ' not served').concat(off)));

/* 4 — kept for a regeneration */
const fix = JSON.parse(fs.readFileSync(path.join(ROOT, 'qc-corpus-fixes.json'), 'utf8')), kept = [];
const fd = new Map(), fs2 = new Map(), del = new Set(fix.sentencesDeleted.map((x) => x.w));
fix.definitions.forEach((x) => fd.set(x.w, (fd.get(x.w) || []).concat(x.d)));
fix.sentences.forEach((x) => fs2.set(x.w, (fs2.get(x.w) || []).concat(x.s)));
for (const [w, , d, s] of rows) {
  const dd = fd.get(w) || [], ss = fs2.get(w) || [];
  if (dd.length !== 1 || dd[0] !== d) kept.push(w + ' definition');
  if (ss.length !== 1 || ss[0] !== s) kept.push(w + ' sentence');
  if (del.has(w)) kept.push(w + ' still in sentencesDeleted');
}
ok(!kept.length, 'qc-corpus-fixes.json carries each definition and sentence once, so a regeneration of the shards re-applies them' + show(kept));

/* 5 — read for safety */
const SL = new Map(tsv('safe-ledger.tsv').map((r) => [r[0], r[1]]));
const unread = rows.filter(([w, , , s]) => SL.get(w) !== shash(s)).map((r) => r[0]);
ok(!unread.length, 'every rewritten sentence has its safe-ledger row (it was read to SAFE-GUIDE.md)' + show(unread));

/* 6 — themes */
const S = T.served(ROOT), live = new Map(), tags = new Map();
S.recs.forEach((r, i) => { if (S.live.has(i) && !live.has(r.w)) { live.set(r.w, S.live.get(i)); tags.set(r.w, (r.t || []).filter((k) => SUBJ.has(k))); } });
/* keyed by (word, dhash), as theme-tags reads it: a word may have a row per definition the page serves (perch, vale) */
const LB = new Map(fs.readFileSync(path.join(ROOT, 'tools', 'theme-review', 'ledger.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t')).map((x) => [x[0] + '\t' + x[1], x]));
const LW = new Set([...LB.values()].map((x) => x[0]));
const lrow = [], ltag = [];
for (const [w, , , , th] of rows) {
  const want = th === '-' ? [] : th.split(','), x = LB.get(w + '\t' + T.dhash(live.get(w)));
  if (!x) { if (want.length || LW.has(w)) lrow.push(w + (LW.has(w) ? ' has no row on the definition the page serves' : ' has no row but keeps ' + th)); }
  else if (x[2] !== th) lrow.push(w + ' kept ' + x[2]);
  const have = (tags.get(w) || []).slice().sort().join(','), exp = want.slice().sort().join(',');
  if (have !== exp) ltag.push(w + ' carries ' + (have || 'none') + ', not ' + (exp || 'none'));
}
ok(!lrow.length, 'the theme ledger reads each rewritten card on the definition the page serves, keeping the row\'s themes' + show(lrow));
ok(!ltag.length, 'and the page carries exactly those subject tags (run node tools/theme-tags.cjs after apply-rewrite)' + show(ltag));

console.log(fails ? `\n${fails} FAILED` : '\nall good');
process.exit(fails ? 1 : 0);
