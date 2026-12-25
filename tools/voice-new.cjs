/* tools/voice-new.cjs — the words recorded since December 2026: voice/n/<word>.mp3.

   The big voice corpus (voice/w, 128,000 clips) is not in the site: it streams from the repository's main branch. A clip recorded now would be a 404 there until
   someone merges, so the new ones are a folder of their own that ships with the site, and voice-words.js names them twice: in SB_WVOICE (this word has a clip) and
   in SB_WVOICE_N (its clip is in voice/n, and it wins over an older one in voice/w). app3's wordClip reads both; voice-cdn.js leaves voice/n on the site.

   Put a clip in voice/n, then:  node tools/voice-new.cjs            writes voice-words.js (idempotent)
                                 node tools/voice-new.cjs --check    writes nothing; exit 1 when the lists and the folder differ
   Guard: tests/voice-new.cjs. */
'use strict';
const fs = require('fs'), path = require('path');
const KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
function build(root) {
  const f = path.join(root, 'voice-words.js'), src = fs.readFileSync(f, 'utf8'), dir = path.join(root, 'voice', 'n');
  const keys = fs.readdirSync(dir).filter((x) => x.endsWith('.mp3')).map((x) => x.slice(0, -4)).sort(), odd = keys.filter((k) => !KEY.test(k));
  if (odd.length) throw new Error('voice/n: a clip is named for its word, a–z, 0–9 and single hyphens: ' + odd.join(' '));
  const m = src.match(/^window\.SB_WVOICE="([^"]*)";$/m); if (!m) throw new Error('voice-words.js: no SB_WVOICE line');
  const all = m[1].split('|'), have = new Set(all), add = keys.filter((k) => !have.has(k));
  const list = add.length ? all.concat(add).sort() : all;
  let out = src.replace(/^window\.SB_WVOICE_N="[^"]*";\n?/m, '').replace(m[0], () => 'window.SB_WVOICE="' + list.join('|') + '";').replace(/\n*$/, '\n');
  out = out.replace(/(voice\/w\/<key>\.mp3)[^\n]*?(\d+) keys\./, (_, a) => a + '. ' + list.length + ' keys.');
  out += 'window.SB_WVOICE_N="' + keys.join('|') + '";\n';
  return { f, src, out, keys, add, n: list.length };
}
module.exports = { build };
if (require.main === module) {
  const r = build(process.env.SB_ROOT || path.resolve(__dirname, '..')), same = r.out === r.src;
  if (process.argv.includes('--check')) { console.log(same ? `voice-words.js names the ${r.keys.length} clips in voice/n` : 'voice-words.js and voice/n differ: run node tools/voice-new.cjs'); process.exit(same ? 0 : 1); }
  if (!same) fs.writeFileSync(r.f, r.out);
  console.log(`${r.keys.length} clips in voice/n, ${r.add.length} of them words that had none; ${r.n} words have a clip`);
}
