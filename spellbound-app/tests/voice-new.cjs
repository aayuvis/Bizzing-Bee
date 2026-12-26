/* A WORD RECORDED SINCE DECEMBER 2026 IS HEARD (24 Dec 2026). @check

   Owner: "We can make th recording of the words". The 128,000 old clips stream from the repository's main branch, so a clip recorded now would be a 404 there and the
   device's own voice would read the word. The new ones are voice/n/<word>.mp3: shipped with the site, listed by tools/voice-new.cjs. Real code, no browser:
     1. THE LISTS ARE THE FOLDER: voice-words.js is exactly what the tool writes, and every new clip's word is also in the list of all voiced words.
     2. THE APP ASKS FOR THE RIGHT FILE: app3's own wordClip gives voice/n for a new clip (also where an older one exists) and voice/w for the rest, and each
        borrowed word has a clip in the repository at the address the app asks for.
     3. ON THE SITE IT STAYS ON THE SITE: voice-cdn.js, run as on bizzingbee.com, leaves voice/n where it is and still sends voice/w to the main branch.
     4. IT SHIPS: neither deploy script leaves out voice/n, and both still leave out voice/w.
     5. IT IS A CLIP: MPEG frames all the way through, 24 kHz mono, half a second to three seconds long, none silent by its size, and the folder stays light.
   Proved by breaking (24 Dec 2026, one file each in a scratch root, SB_ROOT): a word missing from the new list (2 fail and a missing file) · the app asks voice/w for every
   clip (2) · voice-cdn.js sends voice/n to the main branch (1) · the production deploy leaves voice/n out (1) · a borrowed word with no clip (1) · a clip cut to 900 bytes (1).
   Run: node tests/voice-new.cjs                                                                                                                              */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.SB_ROOT ? path.resolve(process.env.SB_ROOT) : path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), has = (f) => fs.existsSync(path.join(ROOT, f));
let fails = 0;
const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const show = (a, n = 6) => (a.length ? ' — ' + a.length + ': ' + a.slice(0, n).join(' ') + (a.length > n ? ' …' : '') : '');

/* 1 — the lists are the folder */
const V = require(path.join(ROOT, 'tools', 'voice-new.cjs')).build(ROOT), W = {}; new Function('window', read('voice-words.js'))(W);
const all = new Set(String(W.SB_WVOICE || '').split('|')), mine = String(W.SB_WVOICE_N || '').split('|').filter(Boolean);
ok(V.out === V.src && mine.length === V.keys.length && mine.length > 0, `voice-words.js names the ${V.keys.length} clips in voice/n (else run node tools/voice-new.cjs)`);
ok(mine.every((k) => all.has(k)), 'and each of their words is in the list of all voiced words' + show(mine.filter((k) => !all.has(k))));

/* 2 — the app asks for the right file */
const a3 = read('app3.js'), at = a3.indexOf('let _wvSet=null'), end = a3.indexOf('\n/*', a3.indexOf('function wordClip(')), nk = a3.match(/^(?:const nkey\s*=|function nkey\()[^\n]*/m) || read('app2.js').match(/^(?:const nkey\s*=|function nkey\()[^\n]*/m);
ok(at > 0 && end > at && !!nk, 'app3.js still holds wordClip right after `let _wvSet`');
const ctx = { window: W, SB_WVOICE: W.SB_WVOICE }; vm.createContext(ctx);
vm.runInContext(nk[0] + '\n' + a3.slice(at, end) + '\nthis.wordClip = wordClip;', ctx);
const wrong = mine.filter((k) => ctx.wordClip(k) !== 'voice/n/' + k + '.mp3' || !has('voice/n/' + k + '.mp3'));
ok(!wrong.length, `the app plays each new clip from voice/n, its own file (${mine.filter((k) => has('voice/w/' + k + '.mp3')).length} of them in place of an older one)` + show(wrong));
ok(ctx.wordClip('honey') === 'voice/w/honey.mp3' && ctx.wordClip('zzqx') === null, 'an older clip is still asked for in voice/w, and a word with none has none');
const rows = require(path.join(ROOT, 'tools', 'word-review', 'apply-borrowed.cjs')).rows(ROOT), mute = rows.filter((r) => { const c = ctx.wordClip(r.w); return !c || !has(c); }).map((r) => r.w);
ok(!mute.length, `every one of the ${rows.length} borrowed words has its clip` + show(mute));

/* 3 — on the site it stays on the site */
const got = []; function Native(s) { got.push(s); }
const site = { window: { Audio: Native, SB_VOICE_VER: '7' }, location: { hostname: 'www.bizzingbee.com', protocol: 'https:' } }; site.window.window = site.window; vm.createContext(site);
vm.runInContext(read('voice-cdn.js'), site);
new site.window.Audio('voice/n/' + mine[0] + '.mp3'); new site.window.Audio('voice/w/honey.mp3');
ok(site.window.Audio !== Native && got[0] === 'voice/n/' + mine[0] + '.mp3', 'on bizzingbee.com a new clip comes from the site itself');
ok(/^https:\/\/raw\.githubusercontent\.com\/.*\/main\/spellbound-app\/voice\/w\/honey\.mp3\?v=7$/.test(got[1]), 'and an older one from the main branch, as before');

/* 4 — it ships */
const LEFT = ['voice/w', 'voice/pipeline', 'voice/tq*.mp3', 'voice/rebuild-queue.json'];
for (const f of ['deploy-prod.sh', 'deploy-internal.sh']) {
  const ex = [...read(f).matchAll(/--exclude=['"]?\.?\/?(voice[^'"\s]*)/g)].map((m) => m[1].replace(/\/\*?$/, '')), more = ex.filter((x) => !LEFT.includes(x));
  ok(ex.includes('voice/w') && !more.length && !/rm [^\n]*voice\/n/.test(read(f)), `${f} leaves the old corpus out of the site and voice/n in it` + show(more));
}

/* 5 — it is a clip */
const BR = { 1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] };
function sound(b) {                                         /* seconds of 24 kHz mono MPEG-2 layer III, 0 when a frame is not one */
  let i = b.toString('latin1', 0, 3) === 'ID3' ? 10 + (b[6] << 21 | b[7] << 14 | b[8] << 7 | b[9]) : 0, n = 0;
  while (i + 4 <= b.length) { if (b[i] !== 0xff || (b[i + 1] & 0xfe) !== 0xf2 || (b[i + 2] >> 2 & 3) !== 1 || b[i + 3] >> 6 !== 3) return 0; const kb = BR[2][b[i + 2] >> 4]; if (!kb) return 0; i += Math.floor(72000 * kb / 24000) + (b[i + 2] >> 1 & 1); n++; }
  return n * 576 / 24000;
}
let total = 0; const bad = mine.filter((k) => { if (!has('voice/n/' + k + '.mp3')) return true; const b = fs.readFileSync(path.join(ROOT, 'voice', 'n', k + '.mp3')); total += b.length; const s = sound(b); return s < .5 || s > 3.1; });
ok(!bad.length, 'each is a whole clip, 24 kHz mono, half a second to three seconds long' + show(bad));
ok(total < 7.5e6, `the folder stays light: ${(total / 1e6).toFixed(1)} MB (ceiling 7.5)`);

console.log(fails ? `\n${fails} FAILED` : '\nall good');
process.exit(fails ? 1 : 0);
