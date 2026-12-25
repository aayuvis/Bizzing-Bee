// @check: The printed books are not public: no volume, plate, quiz bank or generator is in this repo, nothing in the app opens the
// site they were on, and both deploys carry the reader's chapter files and no printed volume. (Owner, 24 Dec 2026: "take the
// books off the public site and repo".)
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let bad = 0; const ok = (c, m) => { console.log((c ? '  OK   ' : '  FAIL ') + m); if (!c) bad++; };
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

/* 1. what git holds, or would take at the next `git add` (outside a repo: what is on the disk) */
let files; try { files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', 'books', 'tools', 'app-art'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter((f) => f && fs.existsSync(path.join(ROOT, f))); } catch (e) { files = []; }
if (!files.length) files = fs.readdirSync(path.join(ROOT, 'books')).map((f) => 'books/' + f);
const vol = files.filter((f) => /^books\/(.*\.(html|pdf|jpe?g|webp|zip)|art\/|design-system\/|mkbooks|trivia-rounds)/.test(f));
ok(!vol.length, 'no printed volume, plate, quiz bank or book generator is in the repo' + (vol.length ? ' — ' + vol.slice(0, 4).join(', ') : ` (${files.length} files read)`));

/* 2. the app never opens a printed volume: the picture host is read for pictures, and only by the reader */
const js = fs.readdirSync(ROOT).filter((f) => /\.js$/.test(f)); const out = [];
for (const f of js) { const t = read(f); if (!/SB_BOOKS_URL|bizzing-bee-books/.test(t)) continue;
  if (!/^(app3|reader)\.js$/.test(f)) out.push(f + ' names the books site');
  if (/window\.open\([^)]*(SB_BOOKS_URL|SITE|bizzing-bee-books)/.test(t)) out.push(f + ' opens it'); }
ok(js.length > 60 && !out.length, 'nothing in the app opens the site the books were on' + (out.length ? ' — ' + out.join(' · ') : ''));
ok(/const ART = SITE \+ 'art\/'/.test(read('reader.js')) && (read('reader.js').match(/\bSITE\b/g) || []).length === 2, 'the reader uses that address for pictures and for nothing else');

/* 3. both deploys ship the three chapter files the reader loads, from the source, and refuse a printed volume */
const lazy = read('boot-lazy.js').match(/books\/[a-z-]+\.js/g) || [];
for (const s of ['deploy-prod.sh', 'deploy-internal.sh']) { const t = read(s);
  const ships = ((t.match(/for f in ([a-z -]+); do cp "\$SRC\/books\/\$f\.js"/) || [])[1] || '').split(' ').filter(Boolean).map((f) => 'books/' + f + '.js');
  ok(lazy.length === 3 && lazy.every((f) => ships.includes(f)) && ships.every((f) => fs.existsSync(path.join(ROOT, f))), `${s} copies every chapter file the reader loads (${lazy.length})`);
  ok(/die "a printed volume/.test(t), `${s} stops if a printed volume is in the deploy tree`); }
console.log(bad ? bad + ' FAILED' : 'all good'); process.exit(bad ? 1 : 0);
