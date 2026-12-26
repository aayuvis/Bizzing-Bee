/* FAMOUS LINES — the lines themselves: real, credited, short, and each on the card of a word it really holds.            @check

   Owner, 26 Dec 2026: "I would remove the quote and poems segment but use them in reference to the words … explore how famous
   people used this word." The 5,188 quotations with no source left the app that day. What stands in their place is
   tools/famous/lines.tsv (561 lines on 725 words, cut into famous-lines.js) and tools/famous/champion.tsv (the hundred lines of
   Say It Like a Champion, cut into champion-lines.js). tools/famous/check.cjs holds the lines word for word against the
   source texts, which are not in this repo; this holds everything that can be read here:
     1. THE FILES ARE THEIR LEDGERS' — built again in a scratch folder, both come out the same;
     2. EVERY LINE — says who, in what work, in what year and of which kind; names the source it was read in; is at most 200
        letters; no two lines are the same, and a word has one line;
     3. THE WORD IS IN ITS LINE — famous.js finds the printed form as a whole word, and that form is the headword or a form of it;
     4. THE WORD IS ONE THE APP SERVES — in the library after words-patch.js, not struck, with a meaning to show beside the line;
     5. SAFE — no line or note holds a word on the family filter;
     6. "READ MORE" LEADS TO THE LINE — the piece it names stands in Lines Worth Keeping, holds that line, and has its painting;
     7. NEHRU'S SPEECH IS ONE SENTENCE — it may still be in copyright in the United States, so the book prints the line the
        world knows, with its credit, and no more;
     8. THE BOOK — ten chapters of ten, each line with who, where, a year, a meaning and a word that stands in it.
   Proved by breaking, each one replacement in a scratch root (SB_ROOT): a word moved to another line in famous-lines.js → 1 and 3
   fail; a year taken out of the ledger → 1 and 2; "tryst" struck → 4 (the first check read the list as text, found the wrong place
   and passed); a piece's number moved back by one, and built → 6; a second sentence put into the speech → 7; a line's first word
   changed in the ledger alone → 1; a champion line's word changed → 1 and 8.
   Run: node tests/famous-lines.cjs                                                                                          */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os'), cp = require('child_process');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0; const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const some = (a) => a.length ? ' — ' + a.length + ': ' + a.slice(0, 4).join('; ') : '';
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* 1. the built files are what the ledgers build: the builders run over a scratch folder that borrows the inputs */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fam-'));
for (const d of ['tools', 'books', 'reader-art']) fs.symlinkSync(path.join(ROOT, d), path.join(tmp, d));
for (const [tool, out] of [['build.cjs', 'famous-lines.js'], ['champion.cjs', 'champion-lines.js']]) {
  let err = ''; try { cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/famous', tool)], { env: Object.assign({}, process.env, { SB_ROOT: tmp }), stdio: 'pipe' }); } catch (e) { err = String(e.stderr || e).split('\n').find((l) => /Error/.test(l)) || 'failed'; }
  ok(!err && fs.readFileSync(path.join(tmp, out), 'utf8') === read(out), `${out} is what its ledger builds` + (err ? ' — ' + err : ''));
}

/* the app's own reader of the lines, over the app's own words */
const { load } = require(path.join(ROOT, 'tools/feed-corpus.cjs')), C = load(ROOT), W = C.win;
const nkey = (w) => String(w || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const ctx = { console, app: {}, nkey, esc: String, escA: String, iconSVG: () => '', lazyNeed: () => {}, document: { getElementById: () => ({}) } }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['famous-lines.js', 'famous.js', 'champion-lines.js', 'books/poem-chapters.js']) vm.runInContext(read(f), ctx, { filename: f });
const D = ctx.SB_FAMOUS, F = ctx.SB_FAM, words = F.words(), rows = require(path.join(ROOT, 'tools/famous/ledger.cjs'))(ROOT);

/* 2. every line */
ok(D.L.length >= 561 && words.length >= 725, `${D.L.length} lines stand on ${words.length} words`);
const thin = rows.filter((r) => !r.who.trim() || !r.source.trim() || !/\d|^traditional$/.test(r.year) || !F.KIND[r.kind] || (!r.work.trim() && !/letter|document/.test(r.kind))).map((r) => r.line.slice(0, 40));
ok(rows.length === D.L.length && !thin.length, 'every line names who, the work, the year, its kind and the source it was read in' + some(thin));
const long = D.L.filter((l) => l[0].length > 200 || l[0].length < 12).map((l) => l[0].slice(0, 40)), notes = D.L.filter((l) => (l[3] || '').length > 150).map((l) => l[3].slice(0, 40));
ok(!long.length && !notes.length, 'no line is over 200 letters, no note over 150' + some(long.concat(notes)));
const seen = new Map(), twice = []; for (const l of D.L) { const k = l[0].toLowerCase().replace(/[^a-z]/g, ''); if (seen.has(k)) twice.push(l[0].slice(0, 40)); seen.set(k, 1); }
ok(!twice.length, 'no line stands twice' + some(twice));
const used = new Set(words.map((w) => F.of(w).i)); ok(used.size === D.L.length, `every line is on a word's card (${used.size})`);

/* 3. the word is in its line */
const lost = words.filter((w) => { const x = F.of(w); return !F.at(x.line, x.form); }); ok(!lost.length, 'every word stands whole in its line' + some(lost));
const stem = (w) => w.replace(/(ies|ied|ying)$/, 'y').replace(/(es|ed|est|eth|ing|er|s|d)$/, '').replace(/(.)\1$/, '$1').replace(/e$/, '');
const odd = words.filter((w) => { const f = nkey(F.of(w).form), a = stem(w), b = stem(f); return f !== w && !(a.slice(0, 3) === b.slice(0, 3) && Math.abs(w.length - f.length) <= 4); }).map((w) => w + ' ← ' + F.of(w).form);
ok(!odd.length, 'the form a line prints is the headword or one of its own' + some(odd));

/* 4. the word is served, with a meaning */
const rec = new Map(); for (const r of W.SB_DATA.nsf) if (r && r.w && !rec.has(nkey(r.w))) rec.set(nkey(r.w), r);
const gone = words.filter((w) => !rec.has(w) || !String(rec.get(w).d || '').trim()); ok(rec.size > 40000 && !gone.length, `every word is in the library with a meaning (${rec.size} served)` + some(gone));
const A = { window: {} }, src = read('app3.js'); vm.createContext(A);   /* the strike lists as the page runs them, not as text */
vm.runInContext(src.slice(src.indexOf('const SB_UNSAFE_RE'), src.indexOf('function mergeHard(')) + ';this.__=[...CORE_STRIKE,...CORE_CUT];', A);
const STRUCK = new Set(A.__.map((w) => nkey(w))), struck = words.filter((w) => STRUCK.has(w)); ok(STRUCK.size > 300 && !struck.length, `none of them is on the strike lists (${STRUCK.size})` + some(struck));

/* 5. safe */
const kid = {}; kid.window = kid; vm.createContext(kid); vm.runInContext(read('kid-safe.js'), kid); const KS = Object.keys(kid).filter((k) => /^SB_/.test(k));
const BAD = /\b(sex\w*|naked|whore\w*|bastard\w*|damn\w*|bitch\w*|rape\w*|suicide|nigg\w*|slut\w*|piss\w*|fuck\w*|shit\w*|erotic|lust\w*|breasts?|harlot\w*|strumpet\w*|incest\w*|gypsy|gypsies|savages?|heathens?|negro\w*)\b/i;
const blue = D.L.filter((l) => BAD.test(l[0] + ' ' + (l[3] || ''))).map((l) => l[0].slice(0, 60)); ok(KS.length > 0 && !blue.length, 'no line or note holds a word on the family filter' + some(blue));

/* 6. read more */
const plain = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, ''), P = ctx.SB_POEMS, wrong = [], bare = []; let n = 0;
for (const w of words) { const x = F.of(w); if (!x.piece) continue; n++; const [ch, i] = x.piece.split('.'), p = P[ch] && P[ch].pieces[+i];
  const parts = x.line.split('…').map(plain).filter(Boolean); if (!p || !parts.every((t) => plain(p.lines.join(' ')).includes(t))) wrong.push(w + ' → ' + x.piece);
  if (!D.P[x.piece] || !fs.existsSync(path.join(ROOT, 'reader-art', 'pp-' + D.P[x.piece] + '.webp'))) bare.push(x.piece); }
ok(n > 100 && !wrong.length, `"Read more" opens the page that prints the line (${n} words)` + some(wrong)); ok(!bare.length, 'and each of those pages has its painting' + some(bare));
const pics = Object.keys(F.KIND).map((k) => F.art({ kind: k, piece: '' })).filter((f) => !fs.existsSync(path.join(ROOT, f))); ok(!pics.length, 'every kind of line has its picture' + some(pics));

/* 7. Nehru */
const N = Object.values(P).flatMap((c) => c.pieces || []).filter((p) => /nehru/i.test(p.a || '')), nt = N.map((p) => p.lines.join(' ')).join(' ');
ok(N.length === 1 && (nt.match(/[.!?](\s|$)/g) || []).length === 1 && nt.length < 260 && /tryst with destiny/i.test(nt), `Nehru's speech is the one famous sentence (${nt.length} letters)`);

/* 8. the book */
const B = ctx.SB_CHAMPION, Q = B.flatMap((c) => c.quotes); ok(B.length === 10 && B.every((c) => c.quotes.length === 10 && c.sub) && new Set(Q.map((q) => q.w)).size === 100, 'Say It Like a Champion: ten chapters of ten lines, a hundred words');
const qb = Q.filter((q) => !(q.a && q.who && q.at && q.y > 0 && q.m && q.p && q.d) || q.q.length > 200).map((q) => q.a), qw = Q.filter((q) => { const f = plain(q.w).slice(0, Math.max(4, plain(q.w).length - 3)); return !plain(q.q).includes(f); }).map((q) => q.w + ' — ' + q.q.slice(0, 40));
ok(!qb.length, 'each says who, where it stands, its year and what it means' + some(qb)); ok(!qw.length, 'and the word to learn is in its line' + some(qw));
const late = Q.filter((q) => q.y > 1930).map((q) => q.a + ' ' + q.y); ok(!late.length, 'none was first printed after 1930' + some(late));
ok(!Q.some((q) => BAD.test(q.q + ' ' + q.m)), 'and none holds a word on the family filter');
console.log(fails ? `\n${fails} FAILED` : '\nevery famous line holds'); process.exit(fails ? 1 : 0);
