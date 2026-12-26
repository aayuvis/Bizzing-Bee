/* DATA LINT — the facts the app prints must not contradict themselves (FIX-BEE D7, Oct 2026).

   Node only, no browser: it reads the shipped data files the way the app does.
   1. A word's "often misspelled" form is never the word. 97 boot-shard words (4,845 across the
      library) printed 'Often misspelled "army"' under "army". app3's realMiss() also refuses it.
   2. No quotation is credited to a whole people — "Native American proverb", "African proverb",
      a tribe's "proverb" — or to Chief Seattle, unless it carries a `src`. Those are the classic
      misattribution genres: "the rain falls on the just and the unjust" is Matthew 5:45, and the
      Seattle lines are generally traced to a 1971 screenplay, not to Seattle. 124 were removed.
   3. Quotes need a source. None of the library's ~5,000 had one, so the count of unsourced quotes could
      only fall; on 26 Dec 2026 the list left the app and the count is 0. The lines that stand on word
      cards (famous-lines.js) and in Say It Like a Champion (champion-lines.js) each name their work.
   4. No question of Word Lore's bank credits a saying to a whole people, and the bank's index counts right.
   Run: node tests/data-lint.cjs                                                              */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f });
const norm = s => String(s).trim().toLowerCase();

/* ---- 1. m ≠ w ---- */
['words-data.js', 'words-data-2.js', 'words-hard.js', 'words-full.js'].forEach(run);
const parse = v => typeof v === 'string' ? JSON.parse(v) : v || [];
const pools = { 'served corpus (words-data + -2)': ctx.SB_DATA.nsf, 'library (words-full)': parse(ctx.SB_FULL), 'championship shard (words-hard)': parse(ctx.SB_HARD) };
for (const [name, arr] of Object.entries(pools)) {
  const self = arr.filter(w => w && w.m != null && norm(w.m) === norm(w.w));
  ok(arr.length > 1000 && self.length === 0, `${name}: no word is "often misspelled" as itself — ${self.length} of ${arr.length}` + (self.length ? ' e.g. ' + self.slice(0, 5).map(w => w.w).join(', ') : '')); }
/* app3's code, file by file (the P1.13 split moved the word card's line to app3-gym.js — tests/lib/app3-src.cjs) */
const A3 = require('./lib/app3-src.cjs').files(ROOT);
const shows = A3.reduce((t, [, s]) => t + (s.match(/Often misspelled “/g) || []).length, 0), guarded = A3.reduce((t, [, s]) => t + (s.match(/\$\{realMiss\(w\)\?[^]*?Often misspelled “/g) || []).length, 0);
ok(shows >= 2 && shows === guarded, `every "Often misspelled" line on screen goes through realMiss() (${guarded} of ${shows})`);

/* ---- 1b. NAMES ARE NOT SPELLING WORDS (FIX-BEE v2 Fix-first: "remove proper nouns from the
   spelling lists"; E10, S4). The served corpus carried WordNet's NAME senses: "philip: husband of
   Elizabeth II", "latinos: a native of Latin America", "Islamic: of or relating to or supporting
   Islamism", and common words glossed as people ("eddy: founder of Christian Science"). The patterns
   below are the ones the review used; a gloss that matches one is a name, not a word, unless the word
   is an eponym (named AFTER someone, which is the point of that list). qc-corpus-fixes.json `properNouns`
   records what was done. Proved by breaking: with the old words-data*.js this fails on 1,900+. */
{
  const C = ctx.SB_DATA.nsf;
  const NAT = 'united states|american|english|british|french|german|italian|spanish|russian|greek|roman|scottish|irish|dutch|swedish|norwegian|danish|austrian|polish|chinese|japanese|hebrew|israeli|egyptian|canadian|australian|welsh|swiss|belgian|flemish|portuguese|mexican|persian|prussian|athenian|babylonian';
  const ROLE = 'poet|writer|novelist|composer|painter|statesman|politician|general|philosopher|physicist|chemist|astronomer|mathematician|explorer|inventor|architect|sculptor|dramatist|playwright|singer|actor|actress|king|queen|saint|prophet|soldier|admiral|economist|journalist|historian|scientist|engineer|botanist|physician|businessman|industrialist|jurist|comedian|financier';
  const NAME = [
    new RegExp('^(a |an |the )?((' + NAT + ')[ -](born )?)+([a-z]+ )?(' + ROLE + ')s?\\b', 'i'),
    /\(\s*(c\.?\s*)?\d{1,4}\s*(bc|ad)?\s*-\s*(c\.?\s*)?\d{1,4}\s*(bc|ad)?\s*\)|\(\s*born (in )?\d{4}\s*\)/i,
    /\b(boy|girl)'?s name\b/i,
    /^\((greek|roman|norse|egyptian|arthurian|classical)( mythology| legend)\)|^\((old testament|new testament)\)/i,
    /^(a |an |the )?(native|inhabitant|citizen|native or inhabitant) of (the )?[A-Z]/,
    /^(the )?capital( (and|&) (largest|chief) (city|port))? of\b/i,
    /^(a |an |the )?((large|small|landlocked|island|independent|former|ancient)\s+)*(country|republic|monarchy|kingdom|state|city|town|river|island|province|county)\s+(in|on|off|between|bordering)\b(?! which)/i,
    /\bsupporting Islamism\b|\bJudeo-Christian and Islamic religions\b/,
    /^(the )?((ancient|chief|national) )*((greek|roman|egyptian|norse|teutonic|babylonian|assyrian|celtic|persian|hindu|sumerian|italian) )+(god|goddess|deity)\b|^(chief )?(god|goddess) of\b|\bavatar of vishnu\b/i,
  ];
  const named = C.filter(e => e && e.d && !(e.t || []).includes('eponyms') && NAME.some(r => r.test(e.d)));
  ok(named.length === 0, `served corpus: no gloss is a person, place, people or faith named as such — ${named.length}` + (named.length ? ' e.g. ' + named.slice(0, 6).map(e => e.w + ': ' + e.d.slice(0, 40)).join(' | ') : ''));
  const W = new Set(C.map(e => e && norm(e.w)));
  const gone = ['philip', 'latinos', 'islamic', 'aaron', 'paris', 'shakespeare', 'krishna', 'jesus', 'allah', 'muslims', 'hindus'].filter(w => W.has(w));
  ok(gone.length === 0, `the names the audit found are gone from the spelling lists — ${gone.join(', ') || 'none left'}`);
  const kept = ['eddy', 'marks', 'begins', 'mosque', 'synagogue', 'karma', 'wednesday', 'herculean', 'samurai'].filter(w => !W.has(w));
  ok(kept.length === 0, `ordinary words that once carried a name sense, and the words of faith, stay — ${kept.join(', ') || 'all present'}`);
  const q = JSON.parse(fs.readFileSync(path.join(ROOT, 'qc-corpus-fixes.json'), 'utf8'));
  const rec = new Set(q.removed.filter(x => /^proper noun:/.test(x.why)).map(x => norm(x.w)));
  ok(rec.size > 1500 && !!q.properNouns, `every name taken out is recorded in qc-corpus-fixes.json, so a regeneration re-applies it (${rec.size})`);
  /* 1c. THE NAMES THAT LOOK LIKE WORDS (19 Dec 2026 word audit). The patterns above cannot see a name stored in
     lower case with an ordinary gloss (saturn, micronesia, weimaraner). tools/word-review/names.tsv READ every
     candidate; tools/strike-names.cjs applied its NAME rows. Both ways: a NAME row is not served (unless the owner's
     `restored` list holds the word), and every row the reading KEPT — TAXON (the 5 Sep restore), CALENDAR, WORD,
     FIXDEF — is still served, so a strike that ran too wide fails here too.
     Proved by breaking (scratch roots, one file each, the tree untouched): the served shards from before the strike
     → 1,384 NAME words served; one TAXON record (abelmoschus) taken out of words-data-2.js → "1 gone"; a whole line
     of the shard taken out → 715 gone; a verdict misspelt NAMES → the verdict check. */
  const RS = new Set(((q.restored || {}).words || []).map(norm));
  const rows = fs.readFileSync(path.join(ROOT, 'tools/word-review/names.tsv'), 'utf8').split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split('\t'));
  const nameRows = rows.filter(r => r[1] === 'NAME' && !RS.has(norm(r[0])));
  const back = nameRows.filter(r => W.has(norm(r[0]))).map(r => r[0]);
  ok(nameRows.length > 1300 && back.length === 0, `no word the names reading called a NAME is served (${nameRows.length} rows) — ${back.length}` + (back.length ? ': ' + back.slice(0, 8).join(', ') : ''));
  const keptRows = rows.filter(r => /^(TAXON|CALENDAR|WORD|FIXDEF)\b/.test(r[1]));
  const lost = keptRows.filter(r => !W.has(norm(r[0]))).map(r => r[0]);
  ok(keptRows.length > 1500 && lost.length === 0, `every word the names reading kept (taxa, the calendar, words) is still served (${keptRows.length} rows) — ${lost.length} gone` + (lost.length ? ': ' + lost.slice(0, 8).join(', ') : ''));
  const unread = rows.filter(r => !/^(NAME|TAXON|CALENDAR|WORD|FIXDEF)(:restored)?$/.test(r[1] || '')).map(r => r[0] + '=' + r[1]);
  ok(unread.length === 0, `every names.tsv row carries a verdict the strike knows — ${unread.length}` + (unread.length ? ': ' + unread.slice(0, 5).join(', ') : ''));
}

/* ---- 2 & 3. quotations ---- */
/* the 5,188 lines with no source left on 26 Dec 2026, and the ratchet with them stands at nothing: what the app prints of
   other people's words is champion-lines.js and famous-lines.js, and every line of both says where it stands in print */
const OLD = fs.readdirSync(ROOT).filter(f => /^quotes(-lib)?\.js$/.test(f)); ok(!OLD.length, 'the two files of unsourced quotations are gone' + (OLD.length ? ' — ' + OLD.join(' ') : ''));
run('champion-lines.js'); run('famous-lines.js');
const FM = ctx.SB_FAMOUS, Q = ctx.SB_CHAMPION.flatMap(c => c.quotes.map(q => ({ q: q.q, a: q.a, who: q.who, src: q.at + ', ' + q.y }))).concat(FM.L.map(l => { const c = FM.C[l[1]]; return { q: l[0], a: c[0], who: '', src: c[1] || c[3] === 'document' || c[3] === 'letter' ? (c[1] || c[0]) + ', ' + c[2] : '' }; }));
const GROUP = /\b(native american|indigenous|first nations|cherokee|hopi|arapaho|sioux|lakota|dakota|cheyenne|apache|tuscarora|shenandoah|kiowa|pueblo|inuit|navajo|ojibwe|cree|blackfoot|mohawk|iroquois|aboriginal)\b|^(african|latin american|middle eastern|bantu) (proverb|saying)/i;
const gb = Q.filter(q => GROUP.test(q.a) && !/ proverb$/.test(q.a) || /^chief seattle$/i.test(q.a));   // a proverb a printed collection gives to one named people stands, with the collection's name
ok(Q.length > 600 && gb.length === 0, `no line is credited to a whole people or to "Chief Seattle" — ${gb.length} of ${Q.length}` + (gb.length ? ': ' + gb.slice(0, 4).map(q => `${q.a} — "${q.q.slice(0, 40)}…"`).join('; ') : ''));
const UNSOURCED_MAX = 0;   // the ratchet: it only ever fell, and it is at the floor
const unsourced = Q.filter(q => !/\S.*\d{3,4}|traditional$/.test(q.src)).map(q => q.a + ' — ' + q.q.slice(0, 30));
ok(unsourced.length <= UNSOURCED_MAX, `every line names the work it stands in, and its year — ${unsourced.length} without` + (unsourced.length ? ': ' + unsourced.slice(0, 4).join('; ') : ''));

/* ---- 4. Word Lore's question bank ---- */
const items = []; ctx.SB_TRIVIA = { _add: (lv, a) => a.forEach(x => items.push(x)) };
for (let i = 1; i <= 5; i++) run('trivia-q' + i + '.js');
const CITE = /\b(native american|chief seattle|cherokee|hopi|lakota|sioux|apache|dakota|cheyenne|arapaho|indigenous|aboriginal)('s)? (proverb|saying)\b|\bchief seattle\b|\b(african|latin american|middle eastern) proverb/i;
const tb = items.filter(x => CITE.test(x.q + ' ' + x.c.join(' ') + ' ' + x.f));
ok(items.length > 8500 && tb.length === 0, `no question credits a saying to a whole people — ${tb.length}` + (tb.length ? ': ' + tb.map(x => x.id).join(' ') : ''));
/* the index the app reads must agree with the shards it describes */
run('trivia-data.js');
const by = {}; items.forEach(x => { by[x.lv] = (by[x.lv] || 0) + 1; });
const idx = ctx.SB_TRIVIA.byLevel || {};
ok([1, 2, 3, 4, 5].every(l => idx[l] === by[l]), `trivia-data.js byLevel matches the shards — ${JSON.stringify(idx)} vs ${JSON.stringify(by)}`);

console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
