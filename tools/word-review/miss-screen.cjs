/* miss-screen.cjs — may a child be SHOWN this recorded misspelling? (20 Dec 2026, the word audit)

   A record's `m` is not a hidden field. app3's realMiss prints it under the word ("Often misspelled …", the word card
   and the drill card), the Spelling Gym's Spot the Error asks a child to FIND it in a line of words (gym.js misspell),
   and the Word Doctor files it as the patient's error. The kid-safe list (kid-safe.js) screens a headword and its
   meaning; nothing screened the misspelling, and the served list carried country → an obscenity, pawn and prawns →
   "porn(s)", spas → "spaz", wonk → "wank", pub → "pube", cox → "cocks", kicked → a slur, rapper → "raper".

   screen(word, miss) → null when the misspelling may be shown, else why not:
     1. kid-safe would refuse the misspelling AS A HEADWORD (its families, SB_UNSAFE_RE, the stigma scan) while it
        lets the word itself through — "dopy" for dopey is not new to the child, "spaz" for spas is;
     2. it shows one of the CRUDE stems below that the word itself does not contain. Only a stem the ERROR brings in
        counts: cockpit's "cockpitt" and puberty's "pubertee" show the child nothing the word did not.
   CRUDE is the obscene, sexual and slur stems a child reads at a glance inside a longer string. It is deliberately
   NOT kid-safe's list (which is whole words: "ass" in "gass" or "kill" in "killometer" is no harm) — and it is data a
   person can read. Used by tests/misspell-safe.cjs and tools/word-review/apply-misspell.cjs. Node only. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const CRUDE = ['cunt', 'cock', 'fuck', 'shit', 'porn', 'wank', 'spaz', 'pube', 'raper', 'rapist', 'dick', 'piss',
  'tits', 'turd', 'cum$', 'fag', 'chink', 'kike', '^wop', 'retard', 'dyke', 'anal$', 'semen', 'sext', 'sexiest',
  'moron', 'beaner', 'nigg', 'twat', 'slut', 'whore', 'bitch', 'penis', 'vagin', 'dildo', 'jizz', 'orgasm', 'pussy',
  'bollock', '^spic$', 'gook', 'coon', 'homo$', 'tranny', 'paki$', 'crap$', '^arse$', 'boob', '^nazi'];
const STEMS = CRUDE.map((s) => ({ s: s.replace(/[$^]/g, ''), re: new RegExp(s.replace(/\$$/, '(?![a-z])').replace(/^\^/, '(?<![a-z])'), 'i') }));

function load(root) {
  const R = root || path.resolve(__dirname, '..', '..');
  const src = fs.readFileSync(path.join(R, 'app3.js'), 'utf8'), u = src.match(/const SB_UNSAFE_RE=(\/.*\/[a-z]*);/);
  if (!u) throw new Error('miss-screen: no SB_UNSAFE_RE in app3.js');
  const win = {}; win.window = win; vm.createContext(win);
  vm.runInContext('window.SB_UNSAFE_RE=' + u[1] + ';', win);
  vm.runInContext(fs.readFileSync(path.join(R, 'kid-safe.js'), 'utf8'), win);
  const KS = win.SB_KID_SAFE;
  function screen(word, miss) {
    const w = String(word || ''), m = String(miss || '').trim();
    if (!m || m.toLowerCase() === w.toLowerCase()) return null;
    const ks = KS.why({ w: m, d: '' }, 99);
    if (ks && !KS.why({ w, d: '' }, 99)) return 'kid-safe would refuse it as a word (' + ks + ')';
    for (const x of STEMS) if (x.re.test(m) && !w.toLowerCase().includes(x.s)) return 'it shows "' + x.s + '", which the word does not';
    return null;
  }
  return { screen, KS };
}
module.exports = { load, CRUDE };
