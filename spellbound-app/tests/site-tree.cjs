/* ONLY THE APP'S FILES ARE ON THE SITE (25 Dec 2026) — @check

   The deploy copies over the live branch and deletes nothing, so what left the app stayed on the site: 109 files, 13.9 MB, on the
   day this was written (old games, review pages, ledgers). tools/site-tree.cjs is the one rule now. Held here:
     1. every file index.html and boot-lazy.js name, and every script and style of the app, is in what the rule ships; no review
        note, ledger, test, tool or internal document is;
     2. tidy, on a small tree: a page that left the app goes, a left-out file goes, an empty folder goes; CNAME, .nojekyll, the
        redirect pages and the three chapter files stay; a file the source has and the tree lacks is reported; and a tidy-up that
        would take away more than a quarter of the site is refused with nothing deleted;
     3. list: a fingerprint is the SHA-256 of the bytes served; index.html, the worker, sound and the branch's own files are not in it;
     4. both deploy scripts run tidy, then list, after minifying and before the checks, and stop if either fails.
   Each case gets its own few-kilobyte tree in the system's temporary folder; the test itself removes nothing.
   Proved by breaking (one file each in a scratch root, SB_ROOT): LEAVE_OUT without the qc- ledgers → 1 and 2; the quarter rule
   loosened → 2; a deploy script that goes on when `list` fails → 4.
   Run: node tests/site-tree.cjs                                                                                          */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), { execFileSync } = require('child_process');
const APP = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.join(__dirname, '..'), GIT = path.join(__dirname, '..');
const T = require(path.join(APP, 'tools', 'site-tree.cjs'));
let bad = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) bad++; };

/* ---- 1. what ships ---- */
const ship = new Set(T.shipped(GIT));
const page = fs.readFileSync(path.join(APP, 'index.html'), 'utf8') + fs.readFileSync(path.join(APP, 'boot-lazy.js'), 'utf8');
const named = new Set((page.match(/['"][A-Za-z0-9._/-]+\.(js|css|json|html|woff2?|png|jpg|webp|svg|mp3)(?=['"?])/g) || []).map((s) => s.slice(1)));
const lost = [...named].filter((f) => fs.existsSync(path.join(GIT, f)) && !ship.has(f));
ok(named.size > 80 && !lost.length, `every file the page and its loader name is shipped (${named.size} names)` + (lost.length ? ': ' + lost.join(', ') : ''));
const SOURCE_ONLY = ['words-full.js', 'words-hard.js'];
const top = execFileSync('git', ['ls-files'], { cwd: GIT, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter((f) => /^[^/]+\.(js|css)$/.test(f) && !ship.has(f) && !SOURCE_ONLY.includes(f));
ok(!top.length, 'every script and style of the app is shipped' + (top.length ? ': not ' + top.join(', ') : ''));
const inner = [...ship].filter((f) => /^(qc-|tests\/|tools\/|qa\/|docs\/|circuit\/|grade-map\/|voice\/(w|pipeline)\/|fixbee-notes|CLAUDE|GAMES-LEDGER|TESTING|package)|\.(sh|py|log|sql)$|review\.html$/.test(f));
ok(!inner.length, 'no review note, ledger, test, tool or internal document is' + (inner.length ? ': ' + inner.slice(0, 5).join(', ') : ''));
ok(ship.has('LICENSES-THIRD-PARTY.md') && ship.has('music/CREDITS.md'), 'the credits a page names are');

/* ---- 2. tidy ---- */
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'site-tree-')), SRC = path.join(TMP, 'src');
const put = (d, f, s) => { const p = path.join(d, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s || f); };
const app = ['index.html', 'app3.js', 'sw.js', 'a11y.css', 'app-art/a.webp', 'app-art/b.webp', 'voice/d/x.mp3', 'fonts/f.woff2', 'icons/i.png', 'music/CREDITS.md', 'LICENSES-THIRD-PARTY.md', 'books/poem-chapters.js', 'worlds4.js', 'today.js', 'gym.js', 'lore.js'];
const own = ['CNAME', '.nojekyll', 'books/vol-1.html', 'books/eponym-chapters.js', '.git/HEAD'];
for (const f of app.concat(['CNAME', 'qc-fixes.json', 'CLAUDE.md', 'circuit/BUILD.md', 'tests/a.cjs'])) put(SRC, f);
execFileSync('git', ['init', '-q'], { cwd: SRC }); execFileSync('git', ['add', '-A'], { cwd: SRC });
put(SRC, 'trivia-review.html');                                      // on disk, never committed: the tar copy takes it along
let n = 0; const site = (more) => { const d = path.join(TMP, 'site' + (++n)); for (const f of app.concat(own, more || [])) put(d, f); return d; };
const left = (d, f) => fs.existsSync(path.join(d, f));

const A = site(['trivia.js', 'trivia-review.html', 'qc-fixes.json', 'circuit/BUILD.md', 'old/deep/x.png']), r = T.tidy(SRC, A);
ok(r.gone.sort().join() === ['circuit/BUILD.md', 'old/deep/x.png', 'qc-fixes.json', 'trivia-review.html', 'trivia.js'].join() && !left(A, 'old') && !left(A, 'circuit') && !r.miss.length,
  `what left the app, and what is not for the site, goes with its empty folders (${r.gone.join(', ')})`);
ok(app.concat(own).every((f) => left(A, f)), 'the app, the domain file, the redirect pages and the chapter files stay');
fs.renameSync(path.join(A, 'app3.js'), path.join(TMP, 'dropped.js')); ok(T.tidy(SRC, A).miss.join() === 'app3.js', 'a file the copy dropped is reported');
const B = site(Array.from({ length: 12 }, (_, i) => 'was-app-' + i + '.js')); let no = ''; try { T.tidy(SRC, B); } catch (e) { no = e.message; }
ok(/refusing/.test(no) && left(B, 'was-app-0.js') && left(B, 'was-app-11.js'), 'a tidy-up of more than a quarter of the site is refused, and nothing is deleted');

/* ---- 3. list ---- */
const C = site(); put(C, 'app3.js', 'let a=1;'); const L = T.list(C, '20261226a');
ok(L.v === '20261226a' && L.f['app3.js'] === crypto.createHash('sha256').update('let a=1;').digest('hex').slice(0, 10) && !!L.f['app-art/a.webp'], 'a fingerprint is of the bytes in the file');
ok(!['index.html', 'sw.js', 'files.json', 'CNAME', '.nojekyll', 'books/vol-1.html', 'voice/d/x.mp3', '.git/HEAD'].some((f) => L.f[f]), 'the page, the worker, sound and the branch’s own files are not listed');

/* ---- 4. both scripts ---- */
for (const [s, v] of [['deploy-prod.sh', 'WT'], ['deploy-internal.sh', 'STG']]) { const t = fs.readFileSync(path.join(APP, s), 'utf8');
  const at = [`node "$SRC/tools/minify.cjs" "$${v}" || die`, `node "$SRC/tools/site-tree.cjs" tidy "$SRC" "$${v}" || die`, `node "$SRC/tools/site-tree.cjs" list "$${v}" "$STAMP" || die`, 'say "4. CNAME"', 'say "6. Asset references"', 'git add -A'].map((x) => t.indexOf(x));
  ok(at.every((p, i) => p > 0 && (!i || p > at[i - 1])), `${s}: minify, tidy, list, then the checks, then the push (${at.join(' ')})`); }

console.log(bad ? `\n${bad} FAILED` : '\nonly the app’s files are on the site'); process.exit(bad ? 1 : 0);
