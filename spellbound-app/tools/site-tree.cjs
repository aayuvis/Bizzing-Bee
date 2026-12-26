/* WHAT IS ON THE SITE (25 Dec 2026). Both deploy scripts end their copy with this, so there is one rule and one place:

     node tools/site-tree.cjs tidy <source> <deploy tree>    the tree holds the files the source has (git ls-files), less LEAVE_OUT,
                                                             plus KEEP — and nothing else
     node tools/site-tree.cjs list <deploy tree> <stamp>     writes files.json: every file's fingerprint, for sw.js

   TIDY. The copy extracts over the live branch and never deletes, so a page that left the app stayed on the site for good: on
   25 Dec 2026 that was 6 MB nobody could reach (Trivia, Word Forge, Daily Buzz, review pages for grown-ups, old pictures) and
   6 MB more the source has and the app never asks for (review notes, repair ledgers). A new thing to leave out is a line in LEAVE_OUT.
   It refuses to take away more than a quarter of the tree: that is a mistake in the source, not a tidy-up.

   LIST. After a release a phone asked for all 11.9 MB again, because every address carries the one ?v= stamp. files.json says
   what is IN each file (the first ten hex digits of its SHA-256, taken after minifying), so sw.js can answer an address with the
   copy it already has when the contents are the same. index.html is not in it (always fetched), nor sound (kept as heard).

   Guard: tests/site-tree.cjs (the rule, both scripts), tests/release-cost.cjs (what a release costs a phone).                  */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFileSync } = require('child_process');

/* in the source, never on the site */
const LEAVE_OUT = [
  /^(tests|tools|qa|pipeline|node_modules|design-pack|eponyms|analogy-review|docs|grade-map|tour|circuit|fixbee-notes)\//,
  /^voice\/(w|pipeline)\//, /^voice\/tq[^/]*\.mp3$/, /^voice\/rebuild-queue\.json$/,
  /^books\//,                                             // its three chapter files and the redirect stubs are in KEEP
  /^qc-[^/]*$/, /^trivia-all\.json$/, /^words-(full|hard)\.js$/,
  /^(backend\.html|supabase-schema\.sql|package(-lock)?\.json|_cut\.txt)$/, /(^|\/)\.gitignore$/,
  /\.(sh|py|log)$/, /^(?!LICENSES-THIRD-PARTY)[^/]*\.md$/,  // privacy.html names LICENSES-THIRD-PARTY.md
  /^assets\/bee\.svg$/,
];
/* on the site, and not (or not only) in the source */
const KEEP = [/^CNAME$/, /^\.nojekyll$/, /^books\/[^/]+\.html$/, /^books\/(eponym|ultra|poem)-chapters\.js$/];

const isOut = (f) => LEAVE_OUT.some((r) => r.test(f)), isKept = (f) => KEEP.some((r) => r.test(f));
const tracked = (src) => execFileSync('git', ['ls-files', '-z'], { cwd: src, maxBuffer: 1 << 28 }).toString('utf8').split('\0').filter(Boolean);
/* what the source puts on the site */
const shipped = (src) => tracked(src).filter((f) => f !== 'CNAME' && (!isOut(f) || isKept(f)));   // CNAME is the branch's own: the review site must have none

function walk(root, dir, out) {
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (!dir && e.name === '.git') continue;
    const f = dir ? dir + '/' + e.name : e.name;
    if (e.isDirectory()) walk(root, f, out); else out.push(f);
  }
  return out;
}

function tidy(src, tree) {
  const want = new Set(shipped(src)), all = walk(tree, '', []), gone = all.filter((f) => !want.has(f) && !isKept(f));
  if (gone.length * 4 > all.length) throw new Error(`${gone.length} of ${all.length} files on the site are not in the source: refusing to take that many away`);
  let bytes = 0; const by = {};
  for (const f of gone) { const p = path.join(tree, f); bytes += fs.lstatSync(p).size; const k = f.includes('/') ? f.split('/')[0] + '/' : f; by[k] = (by[k] || 0) + 1; fs.unlinkSync(p);
    for (let d = path.dirname(p); d !== path.resolve(tree) && d.startsWith(path.resolve(tree)) && !fs.readdirSync(d).length; d = path.dirname(d)) fs.rmdirSync(d); }
  const have = new Set(walk(tree, '', [])), miss = [...want].filter((f) => !have.has(f));
  return { gone, bytes, by, miss };
}

const LISTED = (f) => f !== 'index.html' && f !== 'sw.js' && f !== 'files.json' && !isKept(f) && !/\.(mp3|wav|ogg|m4a)$/i.test(f);
const print = (buf) => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 10);
function list(tree, stamp) {
  const f = {}; for (const n of walk(tree, '', []).filter(LISTED).sort()) f[n] = print(fs.readFileSync(path.join(tree, n)));
  return { v: stamp, f };
}

module.exports = { LEAVE_OUT, KEEP, shipped, tidy, list, print, LISTED };

if (require.main === module) {
  const [cmd, a, b] = process.argv.slice(2);
  try {
    if (cmd === 'tidy' && a && b) {
      const r = tidy(path.resolve(a), path.resolve(b));
      console.log(`   ${r.gone.length} file(s) that are not the app's taken off the site (${(r.bytes / 1e6).toFixed(1)} MB)` + (r.gone.length ? ': ' + Object.entries(r.by).map(([k, n]) => k + (n > 1 ? ' ×' + n : '')).join(', ') : ''));
      if (r.miss.length) throw new Error(`${r.miss.length} file(s) of the source are missing from the deploy tree: ${r.miss.slice(0, 6).join(', ')}`);
    } else if (cmd === 'list' && a && /^\d{8}[a-z]*$/.test(b || '')) {
      const r = list(path.resolve(a), b); fs.writeFileSync(path.join(a, 'files.json'), JSON.stringify(r));
      console.log(`   files.json: ${Object.keys(r.f).length} fingerprints, ${Math.round(fs.statSync(path.join(a, 'files.json')).size / 1024)} KB`);
    } else throw new Error('usage: site-tree.cjs tidy <source> <tree> | list <tree> <stamp>');
  } catch (e) { console.error('   ' + e.message); process.exit(1); }
}
