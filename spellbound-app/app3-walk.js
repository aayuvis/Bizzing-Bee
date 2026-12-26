"use strict";
/* app3-walk.js — THE WALK: one Atlas stop, walked in one go (Bee Simple, 23 Dec 2026).

   Owner: "ensure it's very intuitive for kids and easy to interact with and interesting and sticky … we are making learning
   fun for kids"; then "Rewire not retire". The journey is the same journey — the Atlas's stops, chapters, narrator, words,
   the 70% that opens the next stop, its coins. What changed is how a child moves through it. A stop used to open on a page
   of numbered steps (read the chapter, then the cards, then a drill, then a quiz), and a child had to choose. Now one tap
   on the road goes straight in, and every screen asks for ONE thing.

   A WALK IS TEN WORDS IN ABOUT FIVE MINUTES, and the screen changes what it asks every few seconds:
     sc  a scene of the stop's own explainer — its picture, its recorded narrator, one line of text;
     bu  LOOK at a word (its tricky letters coloured, its memory hook), HIDE it, BUILD it from pieces: a right piece stays,
         a wrong one hops back, two wrong ones and the right one glows — nobody is ever stuck;
     ga  the word with its tricky letters missing: pick the ones that go there;
     he  hear a word, tap it among three;
     sp  hear it and TYPE it — two words or more after it was met, so it is remembered, not copied;
     re  a word that was missed comes round again at the end, until it is right.
   Then the comb is full, Bizzy flies to the next stone, and the next stop is one tap away.

   WHAT COUNTS. Only the first typed try at a word (sp) is evidence, scored exactly as Today's ten scores one: logBand,
   markMastered, clearMiss, gainXp and one `answer` coin, or addMiss. Building, picking and the second look write no
   mastery and pay nothing. At the end the ten go to the Atlas's own SB_TRAIL_PRACTICED — the same record, gate and stop coin
   as a practice round — so a walked stop is walked in the full app too.

   KEPT RULES. The word is on no part of the page while it is typed (WK_T is every line that screen prints: a word among
   them is never drawn; the meaning is masked, the sentence only spoken). A right answer may move on by itself; a miss
   holds. No Math.random: the plan, the pieces and the choices are the same for the same child, stop and set. The comb
   shows what is done, never a score or a total; nothing counts days or runs. Keyboard: Enter goes on, letters and digits
   place pieces and pick, 1 / 2 / 3 are the voice while typing; every one of them is a button of 44px or more. The walk is
   the child's own record, c.walk: leave half way and Today says "Carry on". No word, clip or picture was made for it.
   Guard: tests/simple-walk.cjs.

   A LESSON CAN ALWAYS BE DONE AGAIN (owner, 24 Dec 2026: "I like the way you have redesigned the lessons … there must just be a way for the
   kids to go back to the stop and do the lesson again"). Until then a stop whose chapter was once read gave ten words and no lesson at all,
   and nothing on the screen led back to it. Three doors now: a walked stop on the road says "Lesson again" and opens with its scenes, the
   first of them with "Skip to the words" beside it (W.read, wkSkip); while a stop is being walked, "Lesson" stands in the frame's bar and plays
   the scenes from the first, then the child is back on the very screen they left (W.les, wkLes, wkWords); and the end of the walk has "The
   lesson again". A replay writes nothing: no step, no score, no coin. The bar's door is away while a word is typed (the lesson may show it),
   while a right answer moves on, and while the word is "lesson" itself; its place is kept, so the comb never jumps.

   A TEST OF A CHILD'S OWN LIST IS TYPED ON THIS SCREEN (My lists, app3-lists.js; app3-shared.js ownPath): `state.wkAsk = 'list:<key>|<part>'`,
   where the part is a ten (t0, t1 …), a fifty (f0 …) or the words just missed (m, state.mlMiss). Nothing but typing: hear it, type it, the
   next one; a missed word is shown and does not come round again. Its record is c.lwalk, beside a stop's c.walk, so neither ever
   loses the other half way (state.wkOwn says which one is on the screen); one left half way waits on its own list (L.w) while another is
   taken, for as long as it takes. No scenes, no Atlas record, no gate, no stop coin.
   A word Bee holds is scored exactly as above; a word Bee does not know (a name, a new word) keeps its record on the list
   alone and pays its coin once. The child chose the words, so none is dropped for being on the screen: the LABEL steps aside
   instead (wkT). The list's swipe cards stand on this nav too (state.wkCards), so the frame's X goes back to the list: while they are up
   there is no walk on the screen (wkRec). Guard: tests/my-lists.cjs.

   REVISE IS A WALK TOO (owner, 23 Dec 2026: the Review tab). `list:~due` walks the words that slipped on an earlier day, ten at a time:
   looked at, built, then typed two words later. `list:~check` is a plain check of words whose gap is over: typed, nothing shown first.
   `list:~trap-<pattern>` is the Coach's: words with the pattern that catches this child, their own misses first.
   None is a list anybody keeps — it is read from the child's record when it opens (wkList) — and its walk is c.dwalk, a third
   record, so revising never loses a stop or a list left half way. Guard: tests/simple-review.cjs. */

const WK_N = 10;
/* every line the typing screen prints: none of these words is ever asked (today.js's rule) */
const WK_T = { sp: 'Now spell it', re: 'One more time', hear: 'Hear it', slow: 'Slowly', sent: 'In a sentence', mean: 'Meaning:', check: 'Check',
  ph: 'spell it', peek: 'Look again', empty: 'Type the word first', prompt: 'Listen, then spell the word.', aIn: 'Spell the word you hear', later: 'Leave it for another day', close: 'Close back to', comb: 'Words spelled on this walk' };
/* a child's own list may hold "check" or "slowly": the line that prints it says it another way while that word is asked */
const WK_ALT = { sp: 'Your turn', re: 'Try again', hear: 'Play', slow: 'Tortoise speed', sent: 'Use it', check: 'Done', ph: 'type here', peek: 'Peek', prompt: 'Your turn to type.', aIn: 'Answer', comb: 'Progress', empty: 'Nothing typed yet' };
const wkHas = (t) => { const W = wkRec(), w = wkTyping(W) ? wkWord(W) : null; if(!w) return false; const k = nkey(w.w), T = ' ' + nkey(t).replace(/[^\p{L}'-]+/gu, ' ') + ' '; return T.includes(' ' + k + ' '); };
const wkIn = (t) => { const W = wkRec(); return !!W && !!W.list && wkHas(t); };
const wkT = (k) => (!wkIn(WK_T[k]) ? WK_T[k] : !wkIn(WK_ALT[k] || '') ? WK_ALT[k] || '' : '');

/* ------------------------------------------------------------------ small things */
const wkKid = () => { try{ return active(); }catch(e){ return null; } };
const wkIc = (n, s, w) => { try{ return iconSVG(n, s || 20, w); }catch(e){ return ''; } };
/* stirred at the end: seeds that differ in their last letter alone came out in order, and the right choice sat in the middle half the time */
const wkHash = (s) => { let h = 2166136261; for(let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return h >>> 0; };
/* the same order every time for the same seed */
const wkMix = (a, seed) => a.map((x, i) => [wkHash(seed + '|' + i), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
const wkSay = (t, W) => { try{ say(t); }catch(e){}
  /* a word of the child's own list that sounds like another (their, there): its sentence follows, or nobody could know which */
  try{ if(W && W.list && wkTyping(W) && homPartners(t).length){ const w = wkWord(W), at = W.i; if(w && w.s) setTimeout(() => { const X = wkRec(); if(X && X.i === at && wkTyping(X) && state.nav === 'walk') saySentence(w.s, w.w); }, 1500); } }catch(e){} };
const wkBuzz = (k) => { try{ sfx(k); }catch(e){} };
const wkCap = (s) => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
const wkPlain = (w) => /^[a-zà-öø-ÿœ]{3,14}$/.test(String((w && w.w) || ''));   /* élan and café are words of a stop too; an accent is never asked for (spellKey) */
const wkSame = (a, b) => spellKey(a) === spellKey(b);
const wkVerb = (t) => String(t || '').replace(/[^\x20-\x7E’—]/g, '').replace(/\s+/g, ' ').trim();   /* the region's own line, without its emoji */

/* ------------------------------------------------------------------ the tricky letters of a word */
/* What a child could write instead: one sound, several spellings. A row is the letters and their look-alikes; the first row
   that fits a word names its tricky part. Endings first (they are what spellers miss), then starts, then the middle. */
const WK_LOOK = [
  [/(t|s|c)ion$/, ['tion', 'sion', 'cion', 'cian']], [/cian$/, ['cian', 'tion', 'sion']], [/(a|i)ble$/, ['able', 'ible', 'abel']], [/age$/, ['age', 'ige', 'idge']], [/ine$/, ['ine', 'een', 'in']], [/ice$/, ['ice', 'iss', 'ise']],
  [/(a|e)nce$/, ['ance', 'ence', 'ense']], [/(a|e)ncy$/, ['ancy', 'ency', 'ensy']], [/(i|e|u)ous$/, ['ious', 'eous', 'uous']], [/ous$/, ['ous', 'us', 'ose']],
  [/que$/, ['que', 'ck', 'k']], [/gue$/, ['gue', 'g', 'ge']], [/ette$/, ['ette', 'et', 'ett']], [/ture$/, ['ture', 'cher', 'tcher']], [/sure$/, ['sure', 'shure', 'zure']],
  /* the magic e: the whole team, so the choice is "ake" or "aik", not a lone vowel */
  [/[^aeiou]([aeiou][bcdfgklmnpstvz]e)$/, (g) => [g, ({ a: 'ai', e: 'ee', i: 'y', o: 'oa', u: 'oo' })[g[0]] + g[1] + (g[0] === 'i' ? 'e' : ''), g.slice(0, 2)]],
  [/eau/, ['eau', 'o', 'oe']], [/oire?$/, ['oir', 'oire', 'war']], [/ought/, ['ought', 'aught', 'ort']], [/aught/, ['aught', 'ought', 'ort']], [/ough/, ['ough', 'augh', 'uff']], [/augh/, ['augh', 'ough', 'arf']], [/eigh/, ['eigh', 'ay', 'aigh']],
  [/igh/, ['igh', 'ie', 'eigh']], [/^kn/, ['kn', 'n', 'gn']], [/^gn/, ['gn', 'n', 'kn']], [/^wr/, ['wr', 'r', 'rh']], [/^ps/, ['ps', 's', 'sc']], [/^rh/, ['rh', 'r', 'wr']],
  [/^pn/, ['pn', 'n', 'kn']], [/^mn/, ['mn', 'n', 'gn']], [/^wh/, ['wh', 'w', 'hw']], [/mb$/, ['mb', 'm', 'mm']], [/tch/, ['tch', 'ch', 'tsh']], [/dge/, ['dge', 'ge', 'dje']],
  [/ph/, ['ph', 'f', 'ff']], [/sch/, ['sch', 'sk', 'sh']], [/ck/, ['ck', 'k', 'c']], [/qu/, ['qu', 'kw', 'cu']], [/sc(?=[eiy])/, ['sc', 's', 'c']],
  [/(a|e)nt$/, ['ant', 'ent', 'int']], [/(a|e|o)ry$/, ['ary', 'ery', 'ory']], [/([bcdfglmnprstz])\1/, null],
  [/ei/, ['ei', 'ie', 'ee']], [/ie/, ['ie', 'ei', 'ee']], [/ai/, ['ai', 'ay', 'ei']], [/ay/, ['ay', 'ai', 'ey']], [/ee/, ['ee', 'ea', 'ie']], [/ea/, ['ea', 'ee', 'ie']],
  [/oa/, ['oa', 'ow', 'oe']], [/ow/, ['ow', 'ou', 'oa']], [/ou/, ['ou', 'ow', 'oo']], [/oo/, ['oo', 'ou', 'ue']], [/au/, ['au', 'aw', 'or']], [/aw/, ['aw', 'au', 'or']],
  [/oi/, ['oi', 'oy', 'oe']], [/oy/, ['oy', 'oi', 'oe']], [/ew/, ['ew', 'ue', 'oo']], [/ue/, ['ue', 'ew', 'oo']], [/sh/, ['sh', 'ch', 'sch']], [/ch/, ['ch', 'tch', 'k']], [/th/, ['th', 'f', 'tt']],
  [/(e|o|a)r$/, ['er', 'or', 'ar']], [/c(?=[eiy])/, ['c', 's', 'sc']], [/g(?=[eiy])/, ['g', 'j', 'dg']], [/x/, ['x', 'cks', 'gs']], [/y$/, ['y', 'ey', 'ie']], [/k/, ['k', 'c', 'ck']], [/z/, ['z', 's', 'zz']]];
/* the pieces a stop is about, read off its own title: "com- / con- / col-" → a word that starts with one asks for it, and
   its brothers in the title are the choices */
function wkTokens(title){ const out = [];
  String(title || '').split(/\s*[\/,&]\s*|\s+(?=-)|\s+/).forEach((t) => { const m = /^(-?)([a-z]{1,7})(-?)$/.exec(t.trim()); if(!m) return;
    if(m[1] || m[3]) out.push({ t: m[2], pre: !!m[3] && !m[1], suf: !!m[1] && !m[3] });
    else if(m[2].length > 1 && !/^(or|as)$/.test(m[2]) && WK_LOOK.some((r) => Array.isArray(r[1]) && r[1][0] === m[2])) out.push({ t: m[2] }); });
  return out; }
/* would this spelling be another word, or one no child should meet? Then it is not offered. */
/* a wrong spelling is READ by a child: it never brings in a rude stem the word does not have (hospice → "hospiss", phage →
   "fage"). The stems are tools/word-review/miss-screen.cjs's, whose screen the test runs over every word a stop can bring. */
const WK_RUDE = /cunt|cock|fuck|shit|porn|wank|spaz|pube|raper|rapist|dick|piss|tits|turd|cum(?![a-z])|fag|chink|kike|^wop|retard|dyke|anal(?![a-z])|semen|sext|moron|beaner|nigg|twat|slut|whore|bitch|penis|vagin|dildo|jizz|orgasm|pussy|bollock|^spic$|gook|coon|homo(?![a-z])|tranny|paki(?![a-z])|crap(?![a-z])|^arse$|boob|^nazi/;
const wkRude = (f, w) => { const m = WK_RUDE.exec(f); return !!m && !w.includes(m[0]); };
function wkFalse(f, w){ if(f === w || !/^[a-z]+$/.test(f) || wkRude(f, w)) return false;
  try{ if(wordIndex()[f]) return false; }catch(e){}
  try{ if(!kidSafeAll({ w: f, d: '' })) return false; }catch(e){}
  return true; }
/* the tricky part of a word: { i, g, o } — where it is, its letters, and the choices in a fixed order */
function wkGap(w, title){ const seed = 'gap|' + w, tries = [];
  const T = wkTokens(title).sort((a, b) => b.t.length - a.t.length);
  for(const x of T){ const i = x.suf ? (w.endsWith(x.t) ? w.length - x.t.length : -1) : x.pre ? (w.startsWith(x.t) ? 0 : -1) : w.indexOf(x.t);
    if(i < 0 || x.t.length >= w.length - 1) continue;
    const near = !x.pre && !x.suf ? [] : T.filter((y) => y.suf === x.suf && y.pre === x.pre && y.t !== x.t).map((y) => y.t), row = WK_LOOK.find((r) => Array.isArray(r[1]) && r[1].includes(x.t));
    tries.push([i, x.t, near.slice(0, 1).concat(row ? row[1] : [], near.slice(1))]); break; }
  for(const [re, alts] of WK_LOOK){ const m = re.exec(w), one = typeof alts === 'function', g = m && (one ? m[1] : m[0]); if(!m || g.length >= w.length) continue;
    tries.push([m.index + m[0].length - g.length, g, one ? alts(g) : alts || [m[1]]]); }
  /* last: one vowel inside the word, against the two it sounds like when nobody leans on it */
  const vs = []; for(let i = 1; i < w.length - 1; i++) if('aeiou'.includes(w[i]) && !'aeiouy'.includes(w[i - 1]) && !'aeiouy'.includes(w[i + 1])) vs.push(i);
  wkMix(vs, seed).forEach((i) => tries.push([i, w[i], wkMix('aeiou'.split(''), seed + i)]));
  for(const [i, g, alts] of tries){
    const o = alts.filter((a, k) => a !== g && alts.indexOf(a) === k && wkFalse(w.slice(0, i) + a + w.slice(i + g.length), w)).slice(0, 2);
    if(o.length === 2 || (o.length === 1 && /^(.)\1$/.test(g))) return { i, g, o: wkMix([g].concat(o), seed + 'o') }; }
  return null; }
/* THE BEATS OF A WORD, as a child claps them: won·der·ful, mis·take, ta·ble, na·tion. One consonant between two vowels goes
   with the second; two part company unless they make one sound or start a word together; a silent e is no beat; a
   consonant before "le" goes with it. A word of one beat comes apart at its vowel: kn·igh·t, spl·a·sh. */
const WK_V = /^(?:aa|ae(?!r)|eoi|ieu|eu(?![ms]$)|augh|ough|eigh|igh(?=t|$|[^aeiou])|eau|ai|ay|ee|ea|oa|oo|ou|ow(?![aeiou])|oi(?!s[mt]|ng$|c$|cis)|oy(?![aeiou]{2})|au|aw(?![aeiou])|ew(?![aeiou])|ei(?!sm$|sts?$|ng$)|ey(?![aeiou])|ie(?!t|nt|nc)|ue(?=$|[sd]$|sday)|ui(?=t$|ts$|ce|se|l[dt])|oe(?![mt]$|t[ir])|[aeiouy])/;
const WK_ON = ['ch', 'sh', 'th', 'ph', 'wh', 'gh', 'rh', 'kn', 'bl', 'br', 'cl', 'cr', 'dr', 'fl', 'fr', 'gl', 'gr', 'pl', 'pr', 'tr', 'tw', 'thr', 'shr', 'chr', 'phr', 'str', 'spr', 'scr', 'spl', 'sch', 'st', 'sp', 'sc', 'sk', 'sl', 'sm', 'sn', 'sw', 'qu'];
/* the beats no rule can see */
const WK_EX = { theater: 'the-a-ter', people: 'peo-ple', create: 'cre-ate', science: 'sci-ence', argue: 'ar-gue', element: 'el-e-ment', vehement: 've-he-ment', rosemary: 'rose-ma-ry', cereal: 'ce-re-al', nuclear: 'nu-cle-ar', arboreal: 'ar-bo-re-al',
  herculean: 'her-cu-le-an', promethean: 'pro-me-the-an', genealogy: 'ge-ne-a-lo-gy', quinoa: 'qui-no-a', coincide: 'co-in-cide', coalesce: 'co-a-lesce', coeval: 'co-e-val', measles: 'mea-sles', peyote: 'pey-o-te', buoyancy: 'buoy-an-cy', kafkaesque: 'kaf-ka-esque', zeitgeist: 'zeit-geist', poltergeist: 'pol-ter-geist', preempt: 'pre-empt', reassign: 're-as-sign' };
const WK_OFF = ['monger', 'groom', 'smith', 'thing', 'where', 'ment', 'less', 'ness', 'some', 'ship', 'hood', 'slaw', 'work', 'side', 'time', 'ful', 'ly'];
function wkBeats(w, say){ if(Object.prototype.hasOwnProperty.call(WK_EX, w)) return WK_EX[w].split('-');
  if(/^dis[aeiou]/.test(w) && w.length > 7) return ['dis'].concat(wkBeats(w.slice(3), say));
  for(const x of WK_OFF){ const st = w.slice(0, -x.length); if(w.endsWith(x) && st.length >= 3 && /[aeiouy]/.test(st) && /([^aeiou]e|[aeiouy][^aeiou]|[iy])$/.test(st) && !(x === 'some' && st.length < 4 && !/e$/.test(st))) return wkBeats(st).concat(x); }
  const bare = w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').length === w.length ? w.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : w, v = [];
  for(let i = 0; i < bare.length; ){ const c = bare[i], rest = bare.slice(i), nx = bare[i + 1] || '';
    if(c === 'q' && nx === 'u'){ i += 2; continue; }
    if(c === 'g' && nx === 'u' && /^[aei]./.test(bare.slice(i + 2))){ i += 2; continue; }
    if(c === 'y' && 'aeiou'.includes(nx) && nx && (i === 0 || !'aeou'.includes(bare[i - 1]))){ i++; continue; }
    const m = WK_V.exec(rest); if(!m){ i++; continue; }
    /* tion, cious, gion, cial: the i only softens the letter before it */
    let g = m[0]; const soft = i > 0 && /[ctsgx]/.test(bare[i - 1]) && /^(?:[ie]ou|i[ao]|eo(?=n))/.exec(rest) || (/[ct]/.test(bare[i - 1]) && /^ie(?=n)/.exec(rest)); if(soft) g = soft[0];
    if(g === 'ea' && v.length && i + 2 === bare.length) g = 'e';   /* i·de·a, a·re·a */
    v.push([i, i + g.length]); i += g.length; }
  /* the silent endings: -e after a consonant (never -le, whose l is its beat), and -ed that is only /d/ or /t/ */
  const last = v[v.length - 1], n = bare.length; let le = -1;
  if(v.length > 1 && /gue$/.test(bare) && last[0] === n - 2) v.pop();
  else if(v.length > 1 && last[0] === n - 1 && bare[n - 1] === 'e' && w[n - 1] === 'e' && (!'aeiou'.includes(bare[n - 2]) || /que$/.test(bare)) && !/(?:ee|ay|ey)$/i.test(say || '')){ v.pop(); if(bare[n - 2] === 'l' && !'aeiouylr'.includes(bare[n - 3])) le = n - 3 - (/ckle$/.test(bare) ? -1 : 0); }
  else if(v.length > 1 && /[^aeioutd]ed$/.test(bare) && !/(?:hundr|nak|wick|rugg|sacr|crook|ragg|jagg|wretch|kindr|hatr)ed$/.test(bare)) v.pop();
  else if(v.length > 1 && /[^aeiouscxzgh]es$/.test(bare) && last[0] === n - 2) v.pop();
  const cuts = [];
  for(let k = 1; k < v.length; k++){ const a = v[k - 1][1], b = v[k][0], C = bare.slice(a, b);
    if(C.length < 2){ cuts.push(C === 'x' ? b : a); continue; }
    if(C === 'ck' || C === 'tch'){ cuts.push(b); continue; }
    /* the longest start-of-a-word cluster goes right, but one consonant stays left when there is one to spare (hos·pi·tal) */
    let j = C.length - 1; for(let t = 0; t < C.length; t++) if(WK_ON.includes(C.slice(t))){ j = t; break; }
    if(j === 0 && C[0] === 's' && !(C === 'sh' || (/^sch?$/.test(C) && /[eiy]/.test(bare[b])))) j = 1; if(j === 0 && C.length === 3 && C[0] === 's') j = 1; if(/^s?ck/.test(C)) j = Math.max(j, C.indexOf('ck') + 2); cuts.push(a + j); }
  if(le > 0 && le > (cuts[cuts.length - 1] || 0)) cuts.push(le);
  const out = []; let at = 0; cuts.filter((c, i) => c > (cuts[i - 1] || 0) && c < n).concat(n).forEach((c) => { out.push(w.slice(at, c)); at = c; });
  return out; }
/* may a piece stand alone on a tile? (kid-safe's `struck` words — won, tas, phi — are not unsafe, only not words of ours) */
const wkTileOk = (x) => { if(/^(?:cum|tits?|ass|sex|fag|cock|dick|wog|nig|pis|homo|anal|poo|slut|boob|kill|die|fat|raper?|rapist)$/.test(x)) return false;
  try{ const y = window.SB_KID_SAFE ? SB_KID_SAFE.why({ w: x, d: '' }, 99) : null; return !y || y === 'struck'; }catch(e){ return true; } };
function wkSplit(w, say){ let p = wkBeats(w, say);
  if(p.length < 2 && /[^aeiou]{1,2}ed$/.test(w) && w.length > 5) p = [w.slice(0, -2), 'ed'];
  if(p.length < 2){ const b = w, m = /^(qu|[^aeiouy]*)([aeiouy](?:[aeiouw]|y(?![aeiou])|gh)*)(.*)$/.exec(b); p = m ? [m[1], m[2], m[3]].filter(Boolean) : [w]; if(p.length < 2) p = w.split(''); }
  /* five pieces at most: the two shortest neighbours join; and no piece may be a word no child should meet */
  const join = (i) => p.splice(i, 2, p[i] + p[i + 1]);
  for(let i = 0; i < p.length; i++){ if(!wkTileOk(p[i]) && p.length > 2){ join(i ? i - 1 : 0); i = -1; } }
  /* two pieces and one of them is such a word (rac·coon): the cut moves a letter or two (racc·oon) */
  if(p.length === 2 && !p.every(wkTileOk)) for(const d of [1, -1, 2, -2]){ const at = p[0].length + d, a = w.slice(0, at), b = w.slice(at); if(a.length > 1 && b.length > 1 && wkTileOk(a) && wkTileOk(b)){ p = [a, b]; break; } }
  while(p.length > 5){ let at = 0; for(let i = 1; i < p.length - 1; i++) if((p[i] + p[i + 1]).length < (p[at] + p[at + 1]).length) at = i; join(at); }
  return p; }
/* the pieces a word is built from: its letters when it is short, else its beats — and one look-alike of the tricky piece */
function wkPieces(x0){ const w = x0.w, gap = x0.g, seed = 'pc|' + w;
  if(w.length <= 5) return { p: w.split(''), t: wkTurn(w.split(''), seed) };
  const p = wkSplit(w, x0.p), t = p.slice(); if(gap){ let at = 0; for(const x of p){ if(gap.i >= at && gap.i + gap.g.length <= at + x.length){
      const alt = gap.o.find((a) => a !== gap.g), fake = x.slice(0, gap.i - at) + alt + x.slice(gap.i - at + gap.g.length);
      if(!p.includes(fake) && wkTileOk(fake)) t.push(fake); break; } at += x.length; } }
  return { p, t: wkTurn(t, seed) }; }
/* never handed over already in order */
function wkTurn(a, seed){ for(let k = 0; k < 6; k++){ const m = wkMix(a, seed + k); if(m.some((x, i) => x !== a[i])) return m; } return a.slice().reverse(); }

/* ------------------------------------------------------------------ the walk's record */
const wkSlot = (own) => (own === 'due' ? 'dwalk' : own ? 'lwalk' : 'walk');   /* a stop's walk, a walk of the child's own list, a walk of the words to revise */
const wkRec = (c, own) => { if(state.wkCards && own == null) return null; c = c || wkKid(); const w = c && c[wkSlot(own == null ? state.wkOwn : own)]; return w && typeof w === 'object' && Array.isArray(w.ws) && Array.isArray(w.steps) ? w : null; };
/* an unfinished walk a child can carry on with: two weeks, as a drill left half way (RESUME_DAYS) */
function wkOpen(c){ const w = wkRec(c, state.wkOwn || false); return w && !w.done && Date.now() - (w.at || 0) < 14 * 864e5 ? w : null; }
function wkShown(c){ const t = Object.values(WK_T).concat(SIMPLE_TABS.map((x) => x[1]), 'Bizzing Bee', (c && c.name) || '');
  return new Set(t.join(' ').toLowerCase().match(/[a-z]+/g) || []); }
/* THE TEN WORDS: the stop's own teaching words first, ten a set; then the words of the set this child owes next, the ones
   they have not met before the ones they have. Read by key from the served corpus, kid-safe for this child. */
function wkTen(c, P){ const shown = wkShown(c), out = [], have = new Set(), M = (c && c.mast) || {};
  const add = (w) => { if(out.length >= WK_N || !w || !wkPlain(w) || have.has(w.w) || shown.has(w.w) || !kidSafe(w, c)) return; have.add(w.w);
    out.push({ w: w.w, d: w.d || '', s: w.s || '', p: w.p || '', h: w.h || '', y: w.y || 0 }); };
  const ix = (() => { try{ return nwIndex(); }catch(e){ return {}; } })(), of = (k) => ix[nkey(k)] || (() => { try{ return wordIndex()[nkey(k)]; }catch(e){ return null; } })();
  const teach = P.words.filter((x) => wkPlain(x) && !shown.has(x.w)).map((x) => { const r = of(x.w) || {}; return { w: x.w, d: x.d || r.d, s: x.s || r.s, p: x.p || r.p, h: x.h || r.h, y: r.y || 0 }; });
  teach.slice(P.set * WK_N, P.set * WK_N + WK_N).forEach(add);
  const met = (k) => { const m = M[k]; return !m ? 0 : m.b >= 2 ? 2 : 1; };
  const pool = P.pool.map(of).filter(Boolean); [0, 1, 2].forEach((n) => pool.filter((w) => met(nkey(w.w)) === n).forEach(add));
  teach.forEach(add); if(out.length < WK_N) (P.all || []).map(of).filter(Boolean).forEach(add);
  return out; }
/* THE PLAN, in five legs: a scene, two new words, then the two words before them typed. Nothing is typed straight after it is
   shown, and no two screens in a row ask the same thing. */
function wkPlan(ws, scenes){ const s = [], n = ws.length;
  const meet = (i) => { if(i < n) s.push([ws[i].g && i % 2 ? 'ga' : 'bu', i]); };
  const spell = (i) => { if(i >= 0 && i < n) s.push(['sp', i]); };
  const hear = (i) => { const o = wkTrio(ws, i); if(o) s.push(['he', i, o]); };
  for(let leg = 0; leg < 5; leg++){ if(leg < scenes) s.push(['sc', leg]);
    meet(leg * 2); meet(leg * 2 + 1); if(leg === 2) hear(4); if(leg === 4) hear(8);
    spell(leg * 2 - 2); spell(leg * 2 - 1); }
  for(let i = 5; i < scenes; i++) s.push(['sc', i]);
  spell(8); spell(9); return s; }
/* a second try at a stop: no scenes; only the words that slipped are built again, and all ten are typed */
function wkPlanAgain(ws, slipped){ const s = [], bad = ws.map((w, i) => i).filter((i) => slipped.has(ws[i].w)), good = ws.map((w, i) => i).filter((i) => !slipped.has(ws[i].w));
  bad.forEach((i, k) => { s.push(['bu', i]); if(k % 2 && good.length) s.push(['sp', good.shift()]); });
  bad.forEach((i) => { s.push(['sp', i]); if(good.length) s.push(['sp', good.shift()]); });
  good.forEach((i) => s.push(['sp', i])); return s; }
/* three words of this walk that sound different from each other */
function wkTrio(ws, i){ const w = ws[i]; if(!w) return null; const twin = (a, b) => { try{ return a.p && a.p === b.p || ownTwins(a.w).includes(nkey(b.w)); }catch(e){ return false; } };
  const near = ws.slice(0, i + 2).filter((x) => x !== w && !twin(x, w)).sort((a, b) => (Math.abs(a.w.length - w.w.length) - Math.abs(b.w.length - w.w.length)) || (a.w < b.w ? -1 : 1));
  const o = []; near.forEach((x) => { if(o.length < 2 && !o.some((y) => twin(x, y))) o.push(x); });
  return o.length === 2 ? wkMix([w.w, o[0].w, o[1].w], 'he|' + w.w) : null; }
/* the second half of the word list is lazy: a stop short of ten plain words without it waits for it */
const wkFull = () => { try{ return SB_LAZY.ready('words2'); }catch(e){ return true; } };
function wkBuild(c, uid){ const P = window.SB_TRAIL_WALK && SB_TRAIL_WALK.stop(uid); if(!P || !P.open) return null;
  const was = wkRec(c), again = was && was.done && was.uid === uid && was.lap === P.lap && was.out && !was.out.open;
  let ws, steps;
  if(again){ ws = was.ws; steps = wkPlanAgain(ws, new Set(was.res.filter((r) => !r.ok).map((r) => r.w))); }
  else { ws = wkTen(c, P); if(ws.length < WK_N && !wkFull()) return 'words2'; if(ws.length < 4) return null; const title = P.title + ' ' + P.sub; ws.forEach((w) => { const g = wkGap(w.w, title); if(g) w.g = g; });
    steps = wkPlan(ws, wkScenes(P).length); }
  c.walk = { uid, read: P.read ? 1 : 0, lap: P.lap, set: again ? was.set : P.set, act: P.act, title: P.title, ws, steps, i: 0, ph: '', res: [], met: [], got: [], coins: 0, at: Date.now(), done: 0 };
  SB_TRAIL_WALK.begin(uid, c.walk.set); try{ save(); }catch(e){} return c.walk; }

/* ------------------------------------------------------------------ ten words of the child's own list */
const WK_ART = ['meadow', 'forum', 'library', 'strait', 'grandtrunk', 'stage'];
const wkList = (c, key) => { if(/^~/.test(key)) return wkDueList(c, key); const L = ((c && c.builtLists) || {})[key]; return L && Array.isArray(L.ws) && L.ws.length ? L : null; };
/* the words to revise, and the words ready for a check (never one that is already to revise), as they stand now */
const wkReady = (c) => { const M = (c && c.mast) || {}, due = new Set(homeDueWords(c)), d = mastDay(); return Object.keys(M).filter((k) => mastIsDue(M[k], d) && !due.has(k)).sort((a, b) => M[a].due - M[b].due || (a < b ? -1 : 1)); };
/* the words of a pattern: the child's own misses with it, then words of THEIR band that carry it, a different hand each day
   (trapWords fills up from the easiest word of the whole road — `rev`, `cap` — which teaches nobody a Latin ending) */
function wkTrap(c, k){ const out = [], has = new Set(), add = (w) => { const q = nkey(w); if(q && !has.has(q) && out.length < 12){ has.add(q); out.push(w); } };
  try{ const hit = trapHit(k), own = new Set((c.missed || []).map((m) => nkey(m.w))), T = trapWords(k), day = Math.floor(Date.now() / 864e5); T.filter((w) => own.has(nkey(w.w))).forEach((w) => add(w.w));
    const b = wohBandNow(), P = [b, b - 1, b + 1].map((n) => (n > 0 ? wohPool(n) : []).filter((w) => w.w.length > 4 && w.w.length < 13 && hit(w) && kidSafe(w, c)));
    P.forEach((L) => L.map((w) => [wkHash(day + '|' + w.w), w.w]).sort((a, z) => a[0] - z[0]).slice(0, 12).forEach((x) => add(x[1]))); if(out.length < 6) T.forEach((w) => add(w.w)); }catch(e){} return out; }
function wkDueList(c, key){ const trap = /^~trap-(\w+)$/.exec(key); if(trap){ const T = wkTrap(c, trap[1]), r = (window.SB_COACH_RULES || {})[trap[1]]; return T.length ? { label: (r && r.label) || 'Your pattern', ws: T, t: {} } : null; }
  const ks = key === '~due' ? homeDueWords(c) : key === '~check' ? wkReady(c) : []; if(!ks.length) return null;
  const own = {}; (c.missed || []).forEach((m) => { if(m && m.w) own[nkey(m.w)] = m.w; }); const ix = (() => { try{ return wordIndex(); }catch(e){ return {}; } })();
  return { label: key === '~due' ? 'Words to revise' : 'Quick check', ws: ks.map((k) => own[k] || (ix[k] && ix[k].w) || k), t: {} }; }
/* which of them next: never spelled, then slipped last time, then the one spelled longest ago; in the list's own order */
function wkMine(L){ const T = L.t || {}, of = (w) => (Object.prototype.hasOwnProperty.call(T, nkey(w)) ? T[nkey(w)] : null);
  const at = L.ws.map((w, i) => { const t = of(w); return [!t ? 0 : t[1] ? 2 : 1, t && t[1] ? t[2] || 0 : 0, t && t[1] ? t[0] : 0, i]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]).slice(0, WK_N).map((x) => x[3]).sort((a, b) => a - b);
  return at.map((i) => L.ws[i]); }
/* Bee's record of a word — in the served words, else its letter of the library — null when there is none, undefined while looking */
function wkFind(w){ const k = nkey(w), r = ownKnows(w) || ownKnows(spellKey(w)); if(r && r.d) return r; if(!wkFull()) return undefined; if(Array.isArray(window.SB_FULL) || !/^\p{L}{2}/u.test(k)) return r || null;
  let a = null; try{ a = fullFor(k.replace(/[^\p{L}].*$/u, '')); }catch(e){ return r || null; } return a ? a.find((x) => nkey(x.w) === k) || a.find((x) => nkey(x.w) === spellKey(k)) || r || null : undefined; }
/* a word of a list as the walk keeps it: what Bee holds of it that this child may read, and `n` when Bee has no card for it */
const wkOwnWord = (c, w, r) => { const ok = r && r.d && kidSafe(r, c), x = { w, d: ok ? r.d : '', s: ok ? r.s || '' : '', p: (r && r.p) || '', h: ok ? r.h || '' : '', y: (r && r.y) || 0 }; if(!r || r.own) x.n = 1; const g = wkPlain(x) && wkGap(w, ''); if(g) x.g = g; return x; };
function wkBuildList(c, key, give){ const L = wkList(c, key); if(!L) return null; const was = wkRec(c, 'due'), pick = wkMine(L), found = pick.map(wkFind); if(!give && found.includes(undefined)) return 'wait';
  const ws = pick.map((w, i) => wkOwnWord(c, w, found[i]));
  const same = was && was.done && was.list === key && was.ws.length === ws.length && ws.every((w) => was.ws.some((y) => y.w === w.w)), slipped = same ? new Set(was.res.filter((r) => !r.ok).map((r) => r.w)) : null;
  const steps = key === '~check' ? ws.map((w, i) => ['sp', i]) : (slipped && slipped.size ? wkPlanAgain(ws, slipped) : wkPlan(ws, 0)).map((s) => ((s[0] === 'bu' || s[0] === 'ga') && !wkPlain(ws[s[1]]) ? ['lo', s[1]] : s));
  return c.dwalk = { list: key, act: WK_ART[wkHash(key) % WK_ART.length], title: L.label, ws, steps, i: 0, ph: '', res: [], met: [], got: [], coins: 0, at: Date.now(), done: 0 }; }
/* A TEST OF THE CHILD'S OWN LIST: the ten in the order of their cards, a fifty in another order that is the same every time.
   One that is half way goes on. The one that was on the screen is put by on its own list, if it is what that list asks next. */
function wkBuildPart(c, key, id, give){ const R = ownPath(c, key); if(!R) return null; const half = ownHalf(c, key, id), was = c.lwalk, N = R.next, done = R.sets.concat(R.bigs).find((x) => x.id === id);
  if(half && id !== 'm'){ if(half !== was){ delete R.L.w; wkPutBy(c); c.lwalk = half; } ownOpen(c, key, id, 'test'); return half; }
  const pick = N.id === id && N.ws ? N.ws : done ? done.ws : id === 'm' ? (state.mlMiss || []).filter((w) => R.L.ws.includes(w)) : []; if(!pick.length) return null;
  const found = pick.map(wkFind); if(!give && found.includes(undefined)) return 'wait';
  const ws = (id[0] === 'f' ? wkMix(pick.map((w, i) => i), key + id) : pick.map((w, i) => i)).map((i) => wkOwnWord(c, pick[i], found[i])); wkPutBy(c); ownOpen(c, key, id, 'test');
  return c.lwalk = { list: key, part: id, act: WK_ART[wkHash(key) % WK_ART.length], title: R.L.label, ws, steps: ws.map((w, i) => ['sp', i]), i: 0, ph: '', res: [], met: [], got: [], coins: 0, at: Date.now(), done: 0 }; }
function wkPutBy(c){ const W = c.lwalk; if(!W || W.done || !W.part || !W.res || !W.res.length) return; const R = ownPath(c, W.list); if(R && R.next.id === W.part) R.L.w = W; }
/* the list's own record of a typed word: how often, and whether the last time was right */
function wkMark1(c, W, w, ok){ const L = wkList(c, W.list); if(!L) return false; const T = L.t && typeof L.t === 'object' ? L.t : (L.t = {}), k = nkey(w.w), was = Object.prototype.hasOwnProperty.call(T, k) ? T[k] : null;
  T[k] = [((was && was[0]) || 0) + (ok ? 1 : 0), ok ? 1 : 0, Math.floor(Date.now() / 864e5), ((was && was[3]) || 0) + (ok ? 0 : 1)]; return !was || !was[0]; }
const wkLeft = (W) => { const L = wkList(wkKid(), W.list); if(!L) return 0; const T = L.t || {}; return L.ws.filter((w) => !Object.prototype.hasOwnProperty.call(T, nkey(w))).length; };

/* ------------------------------------------------------------------ the scenes: the chapter's own explainer */
let _wkStop = null, _wkStopK = '';
function wkStop(W){ const k = W.uid + ':' + W.lap; if(_wkStopK !== k || !_wkStop){ _wkStop = window.SB_TRAIL_WALK ? SB_TRAIL_WALK.stop(W.uid) : null; _wkStopK = _wkStop ? k : ''; } return _wkStop; }
function wkScenes(P){ if(!P) return []; try{ loadConcepts(); }catch(e){}
  if(P.gi >= 0){ try{ const an = conceptAnim(P.ch); if(an && an.scenes && an.scenes.length) return an.scenes.map((s, i) => ({ an, i, cap: s.cap, mood: s.mood })); }catch(e){} }
  return ((P.ch && P.ch.cards) || []).map((x) => ({ head: x.title, cap: x.body })); }
let _wkTalk = false;
function wkHush(){ _wkTalk = false; try{ stopNarration(); }catch(e){} }
/* the narrator's own recording of the scene, or the device's voice where there is none; when it ends, the Next button wakes */
function wkNarrate(W, i){ wkHush(); if(state.sound === false) return; const P = wkStop(W), sc = wkScenes(P)[i]; if(!sc) return;
  const at = W.i, les = W.les, end = () => { _wkTalk = false; const c = wkRec(); if(state.nav !== 'walk' || !c || c.i !== at || c.les !== les) return;
    const b = document.querySelector('.wk-bee'); if(b) b.classList.remove('talk'); const n = document.querySelector('.wk .wk-next'); if(n) n.classList.add('wake'); };
  _wkTalk = true; const text = sc.an ? spokenScene(sc.an.scenes[i]) : sc.head + '. ' + sc.cap, clip = sc.an ? voiceClip(P.ch, i) : null;
  const tts = () => { if(canSpeak()) narrate(text, end); else end(); };
  if(!clip){ tts(); return; }
  try{ const a = new Audio(clip.url); _vAudio = a; if(window.SB_VOL){ a.volume = SB_VOL.voice(); SB_VOL.duck(clip.ms); }
    let once = 0; const no = () => { if(once || _vAudio !== a) return; once = 1; _vAudio = null; tts(); };
    a.onended = end; a.onerror = no; const p = a.play(); if(p && p.catch) p.catch(no); }catch(e){ tts(); } }

/* ------------------------------------------------------------------ moving */
const wkStep = (W) => (!W ? null : W.les != null ? ['sc', W.les] : W.done ? null : W.steps[W.i] || null);   /* the lesson played again stands over the step it was opened from */
const wkWord = (W) => { const s = wkStep(W); return s && s[0] !== 'sc' ? W.ws[s[1]] : null; };
const wkTyping = (W) => { const s = wkStep(W); return !!s && ((s[0] === 'sp' && W.ph === 'ask') || (s[0] === 're' && W.ph === 'ask')); };
function wkLive(){ return state.nav === 'walk' && state.screen === 'app' && wkTyping(wkRec()); }
/* how a step starts */
function wkEnter(W){ const s = wkStep(W); if(!s) return; W.err = 0; W.pick = null; W.typed = ''; W.last = '';
  W.ph = s[0] === 'bu' || s[0] === 'lo' || s[0] === 're' ? 'look' : 'ask'; if(s[0] === 'bu') W.put = 0; }
/* what a step says when it appears */
function wkArrive(){ const W = wkRec(), s = wkStep(W); if(!s || state.nav !== 'walk') return; const at = W.i, ph = W.ph; try{ voiceReady(W.ws); }catch(e){}
  setTimeout(() => { const X = wkRec(), now = wkStep(X); if(state.nav !== 'walk' || state.settingsOpen || !now || X.i !== at || X.ph !== ph || now[0] !== s[0] || now[1] !== s[1]) return;
    if(s[0] === 'sc') wkNarrate(X, s[1]); else if(ph !== 'right' && ph !== 'miss') wkSay(X.ws[s[1]].w, X); }, 380);
  wkFocus(); }
function wkFocus(){ setTimeout(() => { try{ const W = wkRec(); if(state.nav !== 'walk' || !W) return;
    const el = wkTyping(W) ? document.querySelector('[data-fkey="wkTyped"]') : W.ph === 'miss' || W.ph === 'got' ? document.querySelector('.wk .wk-next') : null; if(el && !el.disabled) el.focus({ preventScroll: el.tagName !== 'INPUT' }); }catch(e){} }, 60); }
const wkSave = () => { try{ save(); }catch(e){} };
function wkOn(){ const W = wkRec(); if(!W || W.done || W.les != null) return; wkHush();
  const s = wkStep(W); if(s && s[0] === 'sc' && !W.steps.slice(W.i + 1).some((x) => x[0] === 'sc')) try{ SB_TRAIL_WALK.read(W.uid); }catch(e){}
  if(s && (s[0] === 'bu' || s[0] === 'ga' || s[0] === 'lo') && !W.met.includes(s[1])) W.met.push(s[1]);
  W.i++;
  /* past the last step: every word that slipped comes round once more, then the walk is done */
  if(W.i >= W.steps.length){ const owe = W.res.filter((r) => !r.ok).map((r) => W.ws.findIndex((w) => w.w === r.w)).filter((i) => i >= 0 && !W.got.includes(i));
    if(owe.length && !W.re && !W.part){ W.re = 1; owe.forEach((i) => W.steps.push(['re', i])); } else { wkFinish(W); return; } }
  wkEnter(W); wkSave(); render(); wkTop(); wkArrive(); }
function wkTop(){ try{ window.scrollTo(0, 0); }catch(e){} }
/* THE LESSON AGAIN: its scenes from the first, over the screen the child is on; `n` past the last one, or the bar's "My words", goes back to it */
function wkLes(n){ const W = wkRec(); if(!W || !W.uid) return; const all = wkScenes(wkStop(W)).length; n = +n || 0; if(!all || (W.les == null && !W.done && !wkLesOk(W))) return;
  wkHush(); if(n < all) W.les = n; else { delete W.les; try{ SB_TRAIL_WALK.read(W.uid); }catch(e){} }
  wkSave(); render(); wkTop(); if(W.done && W.les == null) wkFinFocus(); else wkArrive(); }
/* never over a word being typed, a right answer that is moving on, or a scene; nor while the word asked is the one the button says */
const wkLesOk = (W) => { const s = wkStep(W), w = wkWord(W); return !!w && !wkTyping(W) && W.ph !== 'right' && !/^lessons?$/.test(w.w) && !!s; };
/* a child who has had this lesson may go straight to the words */
function wkSkip(){ const W = wkRec(), s = wkStep(W); if(!s || s[0] !== 'sc' || !W.read || W.les != null) return; W.steps = W.steps.filter((x, i) => i <= W.i || x[0] !== 'sc'); wkOn(); }
/* move on by itself after a right answer; a miss never does */
function wkSoon(W, ms){ const at = W.i, ph = W.ph; setTimeout(() => { const X = wkRec(); if(X && X.i === at && X.ph === ph && X.les == null && state.nav === 'walk' && !state.settingsOpen) wkOn(); }, ms); }

/* ------------------------------------------------------------------ the answers */
function wkHide(){ const W = wkRec(), s = wkStep(W); if(!s || W.ph !== 'look') return; if(s[0] === 'lo'){ wkOn(); return; } W.ph = s[0] === 'bu' ? 'do' : 'ask'; W.typed = ''; wkSave(); render(); wkArrive(); }
function wkPeek(){ const W = wkRec(), s = wkStep(W); if(!s || (W.ph !== 'do' && !(s[0] === 're' && W.ph === 'ask'))) return; W.ph = 'look'; wkSave(); render(); wkArrive(); }
/* a piece is tapped: it fits the next place or it hops back */
function wkPut(k){ const W = wkRec(), s = wkStep(W), w = wkWord(W); if(!s || s[0] !== 'bu' || W.ph !== 'do') return;
  const P = wkPieces(w), used = wkUsed(P, W.put), i = +k; if(!(i >= 0 && i < P.t.length) || used.includes(i)) return;
  if(P.t[i] === P.p[W.put]){ W.put++; W.err = 0;
    if(W.put >= P.p.length){ W.ph = 'right'; wkBuzz('correct'); wkSave(); render(); wkSay(w.w); wkSoon(W, 1500); return; }
    wkBuzz('tick'); render(); return; }
  W.err = (W.err || 0) + 1; wkBuzz('wrong'); if(W.err >= 2) render();
  const b = document.querySelector('.wk-tile[data-arg="' + i + '"]'); if(b){ b.classList.remove('back'); void b.offsetWidth; b.classList.add('back'); } }
/* which tiles are already in the word (two tiles can carry the same letters) */
function wkUsed(P, n){ const u = []; for(let j = 0; j < n; j++){ const i = P.t.findIndex((t, k) => t === P.p[j] && !u.includes(k)); if(i >= 0) u.push(i); } return u; }
function wkPick(k){ const W = wkRec(), s = wkStep(W), w = wkWord(W); if(!s || W.ph !== 'ask' || (s[0] !== 'ga' && s[0] !== 'he')) return;
  const o = s[0] === 'ga' ? w.g.o : s[2], i = +k; if(!(i >= 0 && i < o.length)) return;
  const ok = o[i] === (s[0] === 'ga' ? w.g.g : w.w); W.pick = i; W.ph = ok ? (s[0] === 'ga' ? 'got' : 'right') : 'miss'; wkBuzz(ok ? 'correct' : 'wrong'); wkSave(); render(); wkFocus();
  if(s[0] === 'ga' || !ok) setTimeout(() => { const X = wkRec(); if(X === W && X.pick === i && state.nav === 'walk') wkSay(w.w); }, 350);
  if(W.ph === 'right') wkSoon(W, 900); }
/* the typed word. The first try is the child's evidence, scored as Today's ten scores one; a second look is not */
function wkCheck(){ const c = wkKid(), W = wkRec(c), s = wkStep(W), w = wkWord(W); if(!s || !wkTyping(W)) return;
  const typed = String(W.typed || '').replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase(); if(!typed){ try{ flash(wkT('empty')); }catch(e){} wkFocus(); return; }
  const ok = wkSame(typed, w.w); W.last = typed;
  if(s[0] === 're'){ if(ok){ W.got.push(s[1]); W.ph = 'right'; wkBuzz('correct'); wkSave(); render(); wkSoon(W, 1000); } else { W.err = (W.err || 0) + 1; W.ph = 'miss'; wkBuzz('wrong'); wkSave(); render(); wkFocus(); } return; }
  if(W.list){ const first = wkMark1(c, W, w, ok);
    /* a word Bee does not know is the list's own: nothing of it goes into the child's word record, and it pays once */
    if(w.n){ if(ok && first && [...w.w].length > 2){ let n = 0; try{ n = addCoins('answer'); }catch(e){} W.coins = (W.coins || 0) + (n || 0); } wkBuzz(ok ? 'correct' : 'wrong'); wkTyped(W, s, w, ok, typed); return; } }
  try{ logBand(w, ok); }catch(e){}
  if(ok){ try{ markMastered(w.w); }catch(e){} try{ clearMiss(w.w); }catch(e){} try{ gainXp(); }catch(e){}
    let n = 0; try{ n = addCoins('answer'); }catch(e){} W.coins = (W.coins || 0) + (n || 0); wkBuzz('correct'); }
  else { try{ addMiss(w); }catch(e){} wkBuzz('wrong'); }
  wkTyped(W, s, w, ok, typed); }
function wkTyped(W, s, w, ok, typed){ W.res.push({ w: w.w, ok: ok ? 1 : 0, t: typed }); if(ok && !W.got.includes(s[1])) W.got.push(s[1]); W.ph = ok ? 'right' : 'miss'; W.typed = '';
  wkSave(); render(); if(ok) wkSoon(W, 1000); else wkFocus(); }
/* on from a held screen: a second look goes back to the word until it is right; everything else goes on */
function wkNext(){ const W = wkRec(), s = wkStep(W); if(!s) return; if(W.les != null){ wkLes(W.les + 1); return; }
  if(s[0] === 'sc'){ wkOn(); return; } if(W.ph === 'look'){ wkHide(); return; }
  if(s[0] === 're' && W.ph === 'miss'){ W.ph = 'look'; W.typed = ''; wkSave(); render(); wkArrive(); return; }
  if(W.ph === 'miss' || W.ph === 'got' || W.ph === 'right') wkOn(); }
function wkLater(){ const W = wkRec(), s = wkStep(W); if(s && s[0] === 're' && W.ph === 'miss') wkOn(); }
/* a list's own test is over: the path moves on whatever the score (ownDone), and the day's record says what was done */
function wkWrote(c, W){ const right = W.res.filter((r) => r.ok).length; if(W.part) ownDone(c, W.list, W.part, W.ws.map((w) => w.w), right);
  try{ logActivity('walk', (wkDue(W) ? '' : 'My list: ') + W.title, { done: W.res.length, right, coins: W.coins || 0 }, W.res.filter((r) => !r.ok).map((r) => r.w)); }catch(e){} }
function wkFinish(W){ const c = wkKid(), right = W.res.filter((r) => r.ok).length; W.done = 1; W.ph = 'done'; W.i = W.steps.length;
  if(W.list){ wkWrote(c, W); wkSave(); render(); wkTop(); wkBuzz('level'); if(right === W.res.length) try{ burstConfetti(90); }catch(e){} wkFinFocus(); return; }
  let out = null; try{ SB_TRAIL_WALK.begin(W.uid, W.set); out = SB_TRAIL_PRACTICED(W.uid, right, W.res.length, true); }catch(e){}
  W.out = out || { p: 0, open: false, first: false, coins: 0 };
  try{ logActivity('walk', 'Word Atlas: ' + W.title, { done: W.res.length, right, coins: (W.coins || 0) + (W.out.coins || 0) }, W.res.filter((r) => !r.ok).map((r) => r.w)); }catch(e){}
  if(c && c.name && W.out.first) try{ markActiveToday(); }catch(e){}
  wkSave(); render(); wkTop(); wkBuzz(W.out.open ? 'win' : 'level'); if(W.out.open) try{ burstConfetti(90); }catch(e){}
  wkFinFocus(); }
function wkFinFocus(){ setTimeout(() => { try{ const b = document.querySelector('.wk-fin .wk-next'); if(b && state.nav === 'walk') b.focus({ preventScroll: true }); }catch(e){} }, 60); }

/* ------------------------------------------------------------------ drawing */
/* the comb: a cell a word, pale once it is met, full once it is spelled */
function wkCell(k, cls){ return `<svg class="wk-cell${cls ? ' ' + cls : ''}" viewBox="0 0 28 32" aria-hidden="true"><path class="wk-ce" d="M14 2.6 25.2 9v14L14 29.4 2.8 23V9z"/><path class="wk-cf" d="M14 6 22.2 10.7v10.6L14 26 5.8 21.3V10.7z"/></svg>`; }
function wkComb(W){ return W.ws.map((w, i) => { const at = wkStep(W), here = at && at[0] !== 'sc' && at[1] === i;
    return wkCell(i, (W.got.includes(i) ? 'full' : W.met.includes(i) || W.res.some((r) => r.w === w.w) ? 'met' : '') + (here ? ' here' : '')); }).join(''); }
/* a test of fifty has a bar a ten, not fifty cells */
const wkLong = (W) => { const n = W.res.length; return Array.from({ length: Math.ceil(W.ws.length / WK_N) }, (_, i) => { const of = Math.min(WK_N, W.ws.length - i * WK_N); return `<i style="flex:${of}"><b style="width:${Math.round(100 * Math.max(0, Math.min(of, n - i * WK_N)) / of)}%"></b></i>`; }).join(''); };
function wkBar(){ if(state.wkCards) return window.SB_LISTS ? SB_LISTS.bar() : ''; const W = wkRec(); if(!W || state.wkAsk || (W.part && W.done)) return ''; const long = W.part && W.ws.length > 12;
  return `<div class="wk-comb${long ? ' long' : ''}" role="progressbar" aria-label="${escA(wkT('comb'))}" aria-valuemin="0" aria-valuemax="${W.ws.length}" aria-valuenow="${W.part ? W.res.length : W.got.length}">${long ? wkLong(W) : wkComb(W)}</div>${wkLesBtn(W)}`; }
/* the door back to the lesson, in the frame's bar */
function wkLesBtn(W){ if(!W.uid || (W.done && W.les == null)) return ''; const on = W.les != null; if(!on && !wkLesOk(W)) return '<span class="wk-les" aria-hidden="true"></span>';
  const t = on ? (W.done ? 'Done' : 'My words') : 'Lesson'; return `<button class="wk-les on" data-act="${on ? 'wkWords' : 'wkLes'}" aria-label="${escA(on ? (W.done ? 'Done with the lesson' : 'Back to my words') : 'The lesson again')}">${wkIc(on ? 'check' : 'book', 20, 2.2)}<span>${t}</span></button>`; }
const wkBtn = (label, act, arg, cls, ic) => `<button class="${cls || 'wk-soft'}" data-act="${act}"${arg != null ? ` data-arg="${escA(String(arg))}"` : ''}>${ic || ''}<span>${esc(label)}</span></button>`;
const wkGo = (label, act) => `<button class="sbs-go wk-next" data-act="${act || 'wkNext'}">${esc(label)}</button>`;
/* a word with its tricky letters in colour */
const wkMark = (w) => { const g = w.g; return g ? esc(w.w.slice(0, g.i)) + `<i>${esc(g.g)}</i>` + esc(w.w.slice(g.i + g.g.length)) : esc(w.w); };
const wkEar = (big) => `<button class="wk-ear${big ? ' big' : ''}" data-act="wkHear" aria-label="${escA(wkIn('Hear the word') ? 'Play' : 'Hear the word')}">${wkIc('volume', big ? 34 : 24, 2.2)}</button>`;
const wkMean = (w) => (w.d ? `<p class="wk-mean">${esc(wkCap(w.d))}</p>` : '');
const wkHook = (w) => (w.h ? `<p class="wk-hook">${wkIc('bulb', 20)}<span>${esc(w.h)}</span></p>` : '');

function wkSceneView(W, s){ const P = wkStop(W), all = wkScenes(P), sc = all[s[1]]; if(!sc) return { say: '', html: wkGo('Next') };
  const les = W.les != null, last = les && s[1] === all.length - 1;
  const pic = sc.an ? `<div class="wk-stage ca-fit">${conceptAnimStage(sc.an, sc.i)}</div>` : `<h2 class="wk-h">${esc(sc.head || '')}</h2>`;
  return { mood: sc.mood === 'oops' ? 'think' : sc.mood || 'happy', talk: true, say: sc.cap, html:
    `${s[1] === 0 ? `<h1 class="wk-h">${esc(stopName(W.title))}</h1>` : ''}${pic}<p class="wk-cap">${esc(sc.cap || '')}</p>
     <div class="wk-foot">${wkBtn('Again', 'wkHear', null, 'wk-soft', wkIc('volume', 20))}${wkGo(last ? (W.done ? 'Done' : 'Back to my words') : 'Next')}</div>
     ${W.read && !les && s[1] === 0 ? `<div class="wk-foot wk-quiet">${wkBtn('Skip to the words', 'wkSkip')}</div>` : ''}` }; }
function wkLookView(w, line, go){ return { mood: 'happy', say: line + ': ' + w.w, html:
    `<p class="wk-do">${esc(line)}</p><div class="wk-line"><b class="wk-word">${wkMark(w)}</b>${wkEar()}</div>${wkMean(w)}${wkHook(w)}
     <div class="wk-foot">${wkGo(go || 'Hide it')}</div>` }; }
function wkBuildView(W, w){ const P = wkPieces(w), used = wkUsed(P, W.put), full = W.ph === 'right';
  const slots = P.p.map((x, i) => `<span class="wk-slot${i < W.put ? ' in' : ''}${i === W.put && !full ? ' at' : ''}" style="flex:${Math.max(2, x.length)} 1 0">${i < W.put ? esc(x) : ''}</span>`).join('');
  const hint = W.err >= 2 && !full ? P.t.findIndex((t, k) => t === P.p[W.put] && !used.includes(k)) : -1;
  const tiles = full ? `<p class="wk-yes" role="status">${wkIc('check', 22, 2.6)}<b>You built it!</b></p>`
    : `<div class="wk-tiles">${P.t.map((t, i) => `<button class="wk-tile${used.includes(i) ? ' gone' : ''}${i === hint ? ' hint' : ''}" data-act="wkPut" data-arg="${i}"${used.includes(i) ? ' disabled aria-hidden="true"' : ''}>${esc(t)}</button>`).join('')}</div>`;
  return { mood: full ? 'excited' : 'happy', say: full ? 'You built it: ' + w.w : 'Build the word. ' + P.p.length + ' pieces', html:
    `<p class="wk-do">${full ? 'All in place' : 'Now build it'}</p><div class="wk-line"><div class="wk-slots${P.p.length === w.w.length ? ' one' : ''}">${slots}</div></div>${tiles}
     <div class="wk-foot">${full ? '' : wkEar() + wkBtn('Look again', 'wkPeek')}</div>` }; }
function wkGapView(W, w){ const g = w.g, done = W.ph !== 'ask', ok = W.ph === 'got';
  const word = done ? `<b class="wk-word">${wkMark(w)}</b>` : `<b class="wk-word" aria-label="A word with letters missing">${esc(w.w.slice(0, g.i))}<i class="wk-hole" style="width:${Math.max(1.3, g.g.length * .72)}em"></i>${esc(w.w.slice(g.i + g.g.length))}</b>`;
  const opts = `<div class="wk-opts">${g.o.map((o, i) => `<button class="wk-opt${done ? (o === g.g ? ' ok' : i === W.pick ? ' no' : ' dim') : ''}" data-act="wkPick" data-arg="${i}"${done ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>`;
  return { mood: done ? (ok ? 'excited' : 'think') : 'happy', say: done ? (ok ? 'Yes. ' : 'It is this one. ') + w.w : 'Which letters are missing?', html:
    `<p class="wk-do">${done ? (ok ? 'Yes, that is it' : 'It takes <b>' + esc(g.g) + '</b> here') : 'Which letters are missing?'}</p>
     <div class="wk-line">${word}${wkEar()}</div>${done ? '' : wkMean(w).replace(/>[^<]*</, () => '>' + esc(wkCap(maskTxt(w.d, w.w))) + '<')}${opts}${done ? wkHook(w) || wkMean(w) : ''}
     <div class="wk-foot">${done ? wkGo('Next') : ''}</div>` }; }
function wkHearView(W, s, w){ const done = W.ph !== 'ask', ok = W.ph === 'right';
  return { mood: done ? (ok ? 'excited' : 'think') : 'happy', say: done ? (ok ? 'Yes. ' : 'It was ') + w.w : 'Listen, then tap the word you hear: ' + s[2].join(', '), html:
    `<p class="wk-do">${done ? (ok ? 'Good ears!' : 'It was <b>' + esc(w.w) + '</b>') : 'Tap the word you hear'}</p><div class="wk-line">${wkEar(true)}</div>
     <div class="wk-opts wide">${s[2].map((o, i) => `<button class="wk-opt${done ? (o === w.w ? ' ok' : i === W.pick ? ' no' : ' dim') : ''}" data-act="wkPick" data-arg="${i}"${done ? ' disabled' : ''}>${esc(o)}</button>`).join('')}</div>
     <div class="wk-foot">${done && !ok ? wkGo('Next') : ''}</div>` }; }
/* "their" on a child's own list, with no meaning to tell it by: its sound is named, never its letters */
function wkTwin(W, w){ if(!W.list) return ''; const c = wkKid(), t = ownTwins(w.w).filter((x) => !ownNo(x, c)).slice(0, 2); if(!t.length || wkIn('Sounds like and but spelled another way ' + t.join(' '))) return '';
  return `<p class="wk-mean">Sounds like ${t.map((x) => '<b>' + esc(x) + '</b>').join(' and ')}, but spelled another way</p>`; }
function wkSpellView(W, s, w){ const re = s[0] === 're';
  if(W.ph === 'right') return { mood: 'excited', say: 'Right. ' + w.w, html: `<p class="wk-do">${re ? 'Now you have it' : 'Right first time'}</p><div class="wk-line"><b class="wk-word">${wkMark(w)}</b></div><p class="wk-yes" role="status">${wkIc('check', 22, 2.6)}<b>Spelled!</b></p>` };
  if(W.ph === 'miss') return { mood: 'think', say: '', html: `${missFeedbackHTML(w, W.last || '', { head: nearHead(W.last, w.w), foot: re || W.part ? '' : 'It comes back at the end of this walk.' })}
      <div class="wk-foot">${re && W.err >= 2 ? wkBtn(WK_T.later, 'wkLater') : ''}${wkGo(re ? 'Look at it again' : 'Next')}</div>` };
  return { mood: 'happy', say: wkT('prompt'), html: `<p class="wk-do">${re ? wkT('re') : wkT('sp')}</p>
     <div class="wk-tools">${wkEar(true)}<span class="wk-two"><button class="wk-soft" data-act="wkSlow">${tortoiseSVG(22)}<span>${wkT('slow')}</span></button>${w.s ? `<button class="wk-soft" data-act="wkSent">${wkIc('quote', 18)}<span>${wkT('sent')}</span></button>` : ''}</span></div>
     ${w.d ? `<p class="wk-mean">${esc(wkCap(maskTxt(w.d, w.w)))}</p>` : wkTwin(W, w)}
     <input class="td-in wk-in" data-inp="wkType" data-fkey="wkTyped" value="${escA(W.typed || '')}" placeholder="${wkT('ph')}" aria-label="${wkT('aIn')}" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" enterkeyhint="done">
     <div class="wk-foot">${re ? wkBtn(wkT('peek'), 'wkPeek') : ''}${wkGo(wkT('check'), 'wkCheck')}</div>` }; }
function wkNextStop(){ try{ const n = window.SB_NEXT_STEP ? SB_NEXT_STEP() : null; return n && n.ready && !n.allDone ? n : null; }catch(e){ return null; } }
const wkChip = (r) => `<button class="sbs-chip" data-act="say" data-arg="${escA(r.w)}" aria-label="${escA('Hear ' + r.w)}">${wkIc(r.ok ? 'check' : 'retry', 16, 2.4)}<span>${esc(r.w)}</span></button>`;
const wkDue = (W) => !!(W && W.list && W.list[0] === '~');
/* the end of ten words to revise: the next ones, or back to Review */
function wkFinList(W){ if(W.part) return wkFinPart(W); const ok = W.res.filter((r) => r.ok), no = W.res.filter((r) => !r.ok), left = /^~trap/.test(W.list) ? 0 : wkLeft(W);
  return `<div class="wk-card wk-fin" role="region" aria-label="The end of the walk" data-live-prompt="The comb is full.">
    <div class="wk-combbig" aria-hidden="true">${wkComb(W)}</div>
    <h1 class="wk-h">The comb is full!</h1>
    <p class="wk-cap">${ok.length ? `<b>${ok.length}</b> ${ok.length === 1 ? 'word' : 'words'} spelled first time` : 'Every word met and spelled'}${wkPaid(W)}</p>
    <div class="wk-foot">${left ? wkGo('Ten more', 'wkAgain') : wkGo('Back to Review', 'wkRoad')}</div>
    <div class="wk-foot wk-quiet">${left ? wkBtn('Done for now', 'wkRoad') : ''}</div>
    ${ok.length ? `<h2 class="wk-h3">Spelled first time</h2><div class="sbs-chips">${ok.map(wkChip).join('')}</div>` : ''}
    ${no.length ? `<h2 class="wk-h3">Back tomorrow</h2><div class="sbs-chips">${no.map(wkChip).join('')}</div>` : ''}
  </div>`; }
const wkPaid = (W) => (W.coins ? ` <span class="wk-coin">${wkIc('coin', 18)}<b>+${W.coins}</b></span>` : '');
/* THE RESULT OF A LIST'S TEST: how many were right, the missed ones spelled as they should be, and on to what comes next. No gate */
function wkFinPart(W){ const no = W.res.filter((r) => !r.ok), n = W.res.length, ok = n - no.length, R = ownPath(wkKid(), W.list), go = R && ownCall(R.next);
  return `<div class="wk-card wk-fin wk-res" role="region" aria-label="How it went" data-live-prompt="${ok} of ${n} right">
    <span class="wk-bee${ok === n ? ' jump' : ''}" aria-hidden="true">${mascotSVG(ok * 2 >= n ? 'excited' : 'happy')}</span>
    <h1 class="wk-score"><b>${ok}</b><span>of ${n} right</span></h1>${W.coins ? `<p class="wk-cap">${wkPaid(W)}</p>` : ''}
    ${no.length ? `<h2 class="wk-h3">${no.length === 1 ? 'It is spelled like this' : 'They are spelled like this'}</h2><div class="sbs-chips">${no.map((r) => `<button class="sbs-chip" data-act="say" data-arg="${escA(r.w)}" aria-label="${escA('Hear ' + r.w)}">${wkIc('volume', 18, 2.2)}<span>${esc(r.w)}</span></button>`).join('')}</div>${wkBtn(no.length === 1 ? 'Practise the one I missed' : 'Practise the ones I missed', 'mlMissed', W.list)}` : `<p class="wk-cap">Every one of them!</p>`}
    <div class="wk-foot">${go ? `<button class="sbs-go wk-next" data-act="mlNext" data-arg="${escA(W.list)}">${esc(go)}</button>` : wkGo('Back to my list', 'wkRoad')}</div>
  </div>`; }
function wkFinView(W){ if(W.list) return wkFinList(W); const kit = (wkStop(W) || {}).skin || {}, ok = W.res.filter((r) => r.ok), no = W.res.filter((r) => !r.ok), O = W.out || {}, nx = wkNextStop(), on = O.open && nx;
  const coins = (W.coins || 0) + (O.coins || 0), to = nx && (nx.kind === 'chk' ? 'Checkpoint' : stopName(nx.title));
  return `<div class="wk-card wk-fin" role="region" aria-label="The end of the walk" data-live-prompt="${escA(on ? 'The comb is full. Next stop: ' + to : 'The comb is full.')}">
    <div class="wk-combbig" aria-hidden="true">${wkComb(W)}</div>
    <h1 class="wk-h">${esc(O.open ? wkVerb((kit.comb || [])[1]) || 'The comb is full!' : 'The comb is full!')}</h1>
    <p class="wk-cap">${ok.length ? `<b>${ok.length}</b> ${ok.length === 1 ? 'word' : 'words'} spelled first time` : 'Every word met and spelled'}${coins ? ` <span class="wk-coin">${wkIc('coin', 18)}<b>+${coins}</b></span>` : ''}</p>
    ${on ? `<div class="wk-hop" aria-hidden="true">${wkCell(0, 'full')}<span class="wk-dots"></span>${wkCell(0, 'here')}<span class="wk-hbee">${mascotSVG('excited')}</span></div>` : ''}
    <div class="wk-foot">${on ? wkGo('Next: ' + to, 'wkNextStop') : O.open ? wkGo('Back to the road', 'wkRoad') : wkGo('Walk it once more', 'wkAgain')}</div>
    ${O.open ? '' : `<p class="wk-cap">Go again to open the next stop. The tricky words come first.</p>`}
    <div class="wk-foot wk-quiet">${wkBtn('The lesson again', 'wkLes', null, 'wk-soft', wkIc('retry', 20))}${on || !O.open ? wkBtn('Done for now', 'wkRoad') : ''}${wkBtn('More at this stop', 'wkMore', null, 'wk-soft', wkIc('book', 20))}</div>
    ${ok.length ? `<h2 class="wk-h3">Spelled first time</h2><div class="sbs-chips">${ok.map(wkChip).join('')}</div>` : ''}
    ${no.length ? `<h2 class="wk-h3">Back tomorrow</h2><div class="sbs-chips">${no.map(wkChip).join('')}</div>` : ''}
  </div>`; }

/* the stop the child tapped: its words, chapter and pictures are lazy, so the screen says so until they are in */
let _wkSeen = '', _wkNeed = 0, _wkWait = 0;
function viewWalk(){ const c = wkKid(); if(!c) return ''; wkCss(); const asked = state.wkAsk || null; if(asked){ state.wkOwn = /^list:~/.test(asked) ? 'due' : /^list:/.test(asked); state.wkCards = null; }
  if(state.wkCards){ if(state.wkOwn === true && window.SB_LISTS) return SB_LISTS.cards(); state.wkCards = null; } if(state.wkOwn === true) ownOld(c); let W = wkRec(c);
  if(state.wkOwn){ if(asked){ const [key, part] = asked.slice(5).split('|'), due = key[0] === '~', half = due && wkOpen(c), give = () => Date.now() - _wkWait > 4000;
      if(half && half.list === key) W = half;
      else { /* the words' meanings are on their way: four seconds at most, then the walk goes on with what is here (offline, a word nobody has) */
        if(!_wkWait){ _wkWait = Date.now(); setTimeout(() => { if(state.nav === 'walk') render(); }, 4100); } if(!wkFull()) lazyNeed('words2', render);
        W = due ? wkBuildList(c, key, give()) : wkBuildPart(c, key, part, give()); if(W === 'wait') return hiveLoader('getting your words ready…'); }
      _wkWait = 0; state.wkAsk = null; lazyNeed('sounds'); if(W && !W.ph) wkEnter(W); if(W) Promise.resolve().then(wkArrive); }
    if(!W) return wkEmpty(); if(W.part && !W.done && W.i >= W.steps.length){ W.done = 1; W.ph = 'done'; wkWrote(c, W); wkSave(); } }   /* what was left of a test is off the list now: it is over */
  else if(asked || !W){ const uid = asked || (wkNextStop() || {}).arg;
    if(!uid || !/^u\d+$/.test(String(uid))){ state.wkAsk = null; return wkEmpty(); }
    if(!window.SB_TRAIL_MAP || !window.SB_CONCEPTS || !window.SB_CSCRIPT){ if(!_wkNeed && window.SB_TRAIL_NEEDMAP){ _wkNeed = 1; SB_TRAIL_NEEDMAP(() => { _wkNeed = 0; if(state.nav === 'walk') render(); }); } return hiveLoader('getting the stop ready…'); }
    try{ loadConcepts(); }catch(e){}
    const half = wkOpen(c); state.wkAsk = null;
    if(half && half.uid === uid){ W = half; delete W.les; } else W = wkBuild(c, uid);
    if(W === 'words2'){ state.wkAsk = uid; lazyNeed('words2', render); return hiveLoader('getting the stop ready…'); }
    if(!W) return wkEmpty();
    if(!W.ph) wkEnter(W);
    Promise.resolve().then(wkArrive); }
  if(W.done && W.les == null) return `<div class="wk${W.list ? ' own' : ''}" data-wk="fin">${wkArt(W)}${wkFinView(W)}</div>`;
  const s = wkStep(W), w = wkWord(W); if(!W.ph) wkEnter(W);
  if(state.toast && wkHas(state.toast)) state.toast = '';   /* "Stage up in your Journey" is still up when "journey" is asked */
  const les = W.les != null, v = s[0] === 'sc' ? wkSceneView(W, s) : W.ph === 'look' ? wkLookView(w, s[0] === 're' ? 'One more look' : w.g ? 'Watch the purple letters' : 'Look at every letter', s[0] === 'lo' ? 'Got it' : '')
    : s[0] === 'bu' ? wkBuildView(W, w) : s[0] === 'ga' ? wkGapView(W, w) : s[0] === 'he' ? wkHearView(W, s, w) : wkSpellView(W, s, w);
  const key = (W.uid || W.list) + ':' + W.at + ':' + W.i + (les ? 's' + W.les : W.ph === 'look' ? 'l' : ''), fresh = _wkSeen !== key; _wkSeen = key;
  return `<div class="wk${W.list ? ' own' : ''}" data-wk="${s[0]}" data-ph="${les ? 'ask' : W.ph}">${wkArt(W)}<div class="wk-card${fresh ? ' wk-new' : ''}"${v.say ? ` data-live-prompt="${escA(v.say)}"` : ''}>
      <span class="wk-bee${v.talk && _wkTalk ? ' talk' : ''}${v.mood === 'excited' ? ' jump' : ''}" aria-hidden="true">${mascotSVG(v.mood)}</span>${v.html}</div></div>`; }
const wkArt = (W) => `<img class="wk-bg" src="app-art/map-${escA(W.act)}.webp" alt="" loading="lazy" decoding="async">`;
const wkEmpty = () => `<div class="wk"><div class="wk-card"><p class="wk-do">${state.wkOwn === 'due' ? 'Nothing to revise just now.' : state.wkOwn ? 'Pick a list to practise.' : 'Pick a stop on the road to walk.'}</p><div class="wk-foot">${wkGo(state.wkOwn === 'due' ? 'Back to Review' : state.wkOwn ? 'To my lists' : 'To the road', 'wkRoad')}</div></div></div>`;

/* ------------------------------------------------------------------ keys */
window.addEventListener('keydown', (e) => { try{
  if(state.nav !== 'walk' || state.screen !== 'app' || state.settingsOpen || state.drawerOpen || state.pinDlg || e.ctrlKey || e.metaKey || e.altKey) return;
  const W = wkRec(), s = wkStep(W); if(!s) return; const t = e.target, onBtn = t && t.tagName === 'BUTTON' && !t.classList.contains('wk-next');
  if(e.key === 'Enter'){ if(onBtn) return; if(wkTyping(W)){ e.preventDefault(); wkCheck(); return; } const n = document.querySelector('.wk .wk-next'); if(n){ e.preventDefault(); wkNext(); } return; }
  if(/^[1-9]$/.test(e.key)){ const k = +e.key - 1;
    if(wkTyping(W)){ if(k < 3){ e.preventDefault(); wkHear(k === 0 ? '' : k === 1 ? 'slow' : 'sent'); } return; }
    if((s[0] === 'ga' || s[0] === 'he') && W.ph === 'ask'){ e.preventDefault(); wkPick(k); return; }
    if(s[0] === 'bu' && W.ph === 'do'){ e.preventDefault(); wkPut(k); return; }
    if(k === 0){ e.preventDefault(); wkHear(''); } return; }
  /* building from letters: type them; from pieces: the first letter of a piece that starts with it alone */
  if(s[0] === 'bu' && W.ph === 'do' && /^[a-z]$/i.test(e.key)){ const w = wkWord(W), P = wkPieces(w), used = wkUsed(P, W.put), L = e.key.toLowerCase();
    const at = P.t.map((x, i) => i).filter((i) => !used.includes(i) && P.t[i][0] === L); if(!at.length) return; e.preventDefault();
    const right = at.find((i) => P.t[i] === P.p[W.put]); if(P.p.length === w.w.length) wkPut(right != null ? right : at[0]); else if(at.length === 1) wkPut(at[0]); }
}catch(_){} });
window.addEventListener('popstate', () => { setTimeout(() => { if(state.nav !== 'walk') wkHush(); }, 0); });
function wkHear(how){ const W = wkRec(), s = wkStep(W); if(!s) return; if(s[0] === 'sc'){ wkNarrate(W, s[1]); const b = document.querySelector('.wk-bee'); if(b) b.classList.add('talk'); return; }
  const w = wkWord(W); try{ if(how === 'slow') say(w.w, 0.6); else if(how === 'sent' && w.s) saySentence(w.s, w.w); else say(w.w); }catch(e){} if(wkTyping(W)) wkFocus(); }

/* ------------------------------------------------------------------ the look */
function wkCss(){ if(document.getElementById('wk-css')) return; const st = document.createElement('style'); st.id = 'wk-css'; st.textContent = `
.wk{--accent:var(--s-hi);--w-hi:var(--s-hi);position:relative;max-width:620px;margin:0 auto;padding-top:64px;container-type:inline-size}
.sbs[data-sbs-look="dusk"] .wk{--accent:#6B55DA}.sbs[data-world][data-sbs-look="dusk"] .wk{--accent:color-mix(in srgb,var(--s-hi) 55%,#14121A)}
.wk-bg{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;pointer-events:none}
.sbs[data-sbs-look="dusk"] .wk-bg{filter:brightness(.55) saturate(.9)}
.wk-card{position:relative;z-index:1;display:flex;flex-direction:column;gap:16px;min-height:min(430px,64dvh);padding:26px 22px 22px;border-radius:26px;background:var(--s-surf);color:var(--s-ink)}
.wk-bee{position:absolute;right:14px;top:-62px;width:76px;height:86px;pointer-events:none;filter:drop-shadow(0 5px 8px rgba(20,14,40,.35))}
.wk-h,.wk-do,.wk-mean{text-wrap:balance}.wk-h{margin:0;padding-right:70px;font-family:var(--s-display);font-weight:900;letter-spacing:-.03em;font-size:34px;line-height:1.05;color:var(--s-ink)}
.wk-fin .wk-h{padding:0;text-align:center}
.wk-h3{margin:6px 0 -6px;font-family:var(--s-display);font-weight:900;letter-spacing:-.02em;font-size:20px;line-height:1.1}
.wk-do{margin:0;padding-right:78px;font-size:21px;line-height:1.25;font-weight:800;color:var(--s-ink);min-height:1.25em}.wk-do b{color:var(--w-hi)}
.wk-stage{display:flex;align-items:center;justify-content:center;min-height:150px;margin:0 -12px;padding:18px 8px;border-radius:18px;background:var(--s-surf2);container-type:inline-size}
.wk-stage>*{min-width:0;max-width:100%}
.wk-cap{margin:0;font-size:18px;line-height:1.4;font-weight:600;color:var(--s-ink)}.wk-fin .wk-cap{text-align:center;color:var(--s-muted)}.wk-fin .wk-cap b{color:var(--s-ink)}
.wk-line{display:flex;align-items:center;justify-content:center;gap:12px;margin:auto 0;min-height:76px}
.wk-word{min-width:0;max-width:100%;overflow:visible;white-space:nowrap;font-family:var(--s-word);font-weight:700;font-size:min(56px,14cqw);line-height:1.2;letter-spacing:.03em;text-transform:lowercase}
.wk-word i{font-style:normal;color:var(--w-hi)}.wk.own .wk-word,.wk.own .wk-opt,.wk.own .sbs-chip{text-transform:none}
.wk-hole{display:inline-block;height:1.05em;vertical-align:-.18em;margin:0 .08em;border-radius:12px;background:var(--s-surf2);box-shadow:inset 0 -4px 0 var(--w-hi)}
.wk-mean{margin:0;text-align:center;font-size:18px;line-height:1.4;color:var(--s-ink)}
.wk-hook{display:flex;gap:10px;align-items:flex-start;margin:0;padding:12px 14px;border-radius:16px;background:var(--s-tint);font-size:17px;line-height:1.4;font-weight:600}.wk-hook svg{flex-shrink:0;margin-top:2px;color:var(--s-accd)}
.wk-foot{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;align-items:center}.wk-foot:empty{display:none}
.wk[data-ph="miss"] .wk-foot,.wk[data-ph="look"] .wk-foot{position:sticky;bottom:0;z-index:2;margin:auto -22px -22px;padding:10px 22px 18px;border-radius:0 0 26px 26px;background:var(--s-surf)}
.wk-foot .sbs-go{flex:1 1 130px;padding:0 14px;min-height:60px;font-size:19px}
.wk-quiet{margin-top:4px}.wk-quiet .wk-soft{flex:1 1 150px}
.wk-soft{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 18px;border:0;border-radius:14px;background:var(--s-surf2);color:var(--s-ink);font:700 16px/1.15 var(--s-text);cursor:pointer}
.wk-ear{display:grid;place-items:center;flex-shrink:0;width:52px;height:52px;border:0;border-radius:50%;background:var(--s-surf2);color:var(--s-ink);cursor:pointer}.wk-ear.big{width:76px;height:76px;background:var(--accent);color:#fff}
.wk-tools{display:flex;align-items:center;justify-content:center;gap:14px}.wk-tools .wk-ear.big{width:98px;height:98px}.wk-two{display:flex;flex-direction:column;gap:8px;min-width:0}.wk-two .wk-soft{min-height:46px;justify-content:flex-start}
@container (max-width:300px){.wk-tools{gap:10px}.wk-tools .wk-ear.big{width:76px;height:76px}.wk-two .wk-soft{padding:0 12px;gap:6px}}
.wk-tiles{display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
.wk-tile{min-width:58px;min-height:62px;padding:0 16px;border:0;border-radius:16px;background:var(--s-tint);color:var(--s-ink);box-shadow:inset 0 -5px 0 color-mix(in srgb,var(--s-acc) 60%,transparent);font:700 28px/1 var(--s-word);letter-spacing:.03em;text-transform:lowercase;cursor:pointer}
.wk-tile.gone{visibility:hidden}.wk-tile.hint{box-shadow:inset 0 0 0 4px var(--s-acc)}
.wk-slots{display:flex;gap:6px;width:100%;max-width:460px}.wk-slots.one{max-width:380px}
.wk-slot{display:grid;place-items:center;min-width:0;height:64px;border-radius:14px;background:var(--s-surf2);font:700 min(30px,8cqw)/1 var(--s-word);letter-spacing:.02em;text-transform:lowercase}
.wk-slot.at{box-shadow:inset 0 0 0 3px var(--w-hi)}.wk-slot.in{background:var(--s-acc);color:var(--s-acc-ink)}
.wk-opts{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:10px}.wk-opts.wide{grid-auto-flow:row;grid-template-columns:minmax(0,1fr)}
.wk-opt{min-height:68px;padding:0 8px;border:0;border-radius:18px;background:var(--s-tint);color:var(--s-ink);box-shadow:inset 0 -5px 0 color-mix(in srgb,var(--s-acc) 60%,transparent);font:700 28px/1.1 var(--s-word);letter-spacing:.03em;text-transform:lowercase;cursor:pointer}
.wk-opt.ok{background:var(--s-good);color:#fff;box-shadow:none}.sbs[data-sbs-look="dusk"] .wk-opt.ok{color:#0B0D10}.wk-opt.no{background:var(--s-surf2);box-shadow:inset 0 0 0 3px var(--s-muted);text-decoration:line-through}.wk-opt.dim{background:var(--s-surf2);box-shadow:none;color:var(--s-muted)}
.wk-yes{display:flex;align-items:center;justify-content:center;gap:9px;margin:0;font-size:22px;line-height:1.2;color:var(--s-good)}
.sbs .wk .wk-in{width:100%;min-height:72px;text-align:center;font-size:32px}
.sbs .wk .sb-miss{margin:0;padding-right:15px}.sbs .wk .sb-miss>div:first-child{padding-right:64px}
.wk-ear:focus-visible,.wk-soft:focus-visible,.wk-tile:focus-visible,.wk-opt:focus-visible{outline:3px solid var(--w-hi);outline-offset:2px}
.wk-comb{display:flex;flex:1;justify-content:center;gap:3px;min-width:0;padding:0 10px;max-width:420px;margin:0 auto}.wk-comb .wk-cell{flex:1 1 0;min-width:0;max-width:32px;height:auto}
.sbs-fbar:has(.wk-les){container-type:inline-size}
.wk-les{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;width:88px;height:44px;padding:0;border:0;background:none}
.wk-les.on{border-radius:22px;background:var(--s-surf2);color:var(--s-ink);font:800 15px/1 var(--s-text);cursor:pointer}.wk-les svg{display:none!important}.wk-les.on:focus-visible{outline:3px solid var(--s-hi);outline-offset:2px}
@container (max-width:290px){.wk-les{width:44px}.wk-les svg{display:block!important}.wk-les span{display:none}}
.wk-ce{fill:none;stroke:color-mix(in srgb,var(--s-muted) 60%,transparent);stroke-width:2.2;stroke-linejoin:round}.wk-cf{fill:transparent}
.wk-cell.met .wk-cf{fill:color-mix(in srgb,var(--s-acc) 34%,transparent)}.wk-cell.full .wk-cf{fill:var(--s-acc)}.wk-cell.full .wk-ce{stroke:#C98A00}.wk-cell.here .wk-ce{stroke:var(--s-ink);stroke-width:3}
.wk-combbig{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;max-width:250px;margin:0 auto}.wk-combbig .wk-cell{width:46px;height:53px;margin-bottom:-9px}
.wk-coin{display:inline-flex;align-items:center;gap:4px;margin-left:6px;vertical-align:-3px;color:var(--s-accd)}
.wk-fin{padding-top:24px;gap:14px}
.wk-comb.long{gap:5px;align-items:center}.wk-comb.long i{display:block;min-width:0;height:12px;border-radius:6px;background:color-mix(in srgb,var(--s-surf) 74%,transparent);overflow:hidden}.wk-comb.long b{display:block;height:100%;border-radius:6px;background:var(--s-acc)}
.wk-score{display:flex;flex-direction:column;align-items:center;gap:4px;margin:0;font-family:var(--s-display);font-weight:900;letter-spacing:-.03em;color:var(--s-ink)}.wk-score b{font-size:96px;line-height:.9}.wk-score span{font-size:26px;line-height:1.1;letter-spacing:-.02em}
.wk-res{padding-top:30px}.wk-res .wk-h3{margin:8px 0 -2px;text-align:center}.wk-res .sbs-chips{justify-content:center}.wk-res .sbs-chip{min-height:50px;font-family:var(--s-word);font-size:20px;letter-spacing:.02em}
.wk-res .wk-foot{position:sticky;bottom:0;z-index:2;margin:auto -22px -22px;padding:14px 22px 18px;border-radius:0 0 26px 26px;background:var(--s-surf)}.wk-res>.wk-soft{align-self:center;min-height:52px;padding:0 22px;font-size:17px}
.wk-hop{position:relative;display:flex;align-items:center;justify-content:center;gap:10px;height:104px;padding-top:44px}
.wk-hop .wk-cell{width:56px;height:64px}.wk-hop .here .wk-ce{stroke:var(--s-acc)}
.wk-fin .sbs-chips{gap:8px}.wk-fin .sbs-chip{background:var(--s-surf2)}
.wk-dots{width:96px;height:6px;background:radial-gradient(circle,var(--s-muted) 2.6px,transparent 3px) 0 50%/16px 6px}
.wk-hbee{position:absolute;left:50%;top:0;width:58px;height:66px;margin-left:54px}
@media (min-width:700px){.wk{padding-top:84px}.wk-card{padding:34px 36px 30px;gap:20px}.wk[data-ph="miss"] .wk-foot,.wk[data-ph="look"] .wk-foot,.wk-res .wk-foot{margin:auto -36px -30px;padding:10px 36px 28px}.wk-bee{top:-78px;width:96px;height:108px;right:24px}.wk-h{font-size:42px}.wk-do{font-size:24px}.wk-stage{min-height:190px}}
@media (max-height:700px){.wk-res{gap:12px}.wk-res .wk-score{flex-direction:row;align-items:baseline;justify-content:center;gap:10px}.wk-res .wk-score b{font-size:58px}}
@media (max-width:360px){.wk-card{padding:22px 16px 18px}.wk[data-ph="miss"] .wk-foot,.wk[data-ph="look"] .wk-foot,.wk-res .wk-foot{margin:auto -16px -18px;padding:10px 16px 16px}.wk-ear.big{width:64px;height:64px}}
@media (prefers-reduced-motion:no-preference){:root:not([data-motion="off"]) .wk-new{animation:wk-new .26s cubic-bezier(.2,.9,.3,1.15)}
:root:not([data-motion="off"]) .wk-tile.back{animation:wk-back .36s ease}:root:not([data-motion="off"]) .wk-tile.hint{animation:wk-glow 1s ease-in-out infinite}
:root:not([data-motion="off"]) .wk-slot.in,:root:not([data-motion="off"]) .wk-opt.ok{animation:wk-pop .22s ease}
:root:not([data-motion="off"]) .wk-bee{animation:wk-bob 2.8s ease-in-out infinite}:root:not([data-motion="off"]) .wk-bee.talk{animation-duration:.7s}:root:not([data-motion="off"]) .wk-bee.jump{animation:wk-jump .5s ease 2}
:root:not([data-motion="off"]) .wk-next.wake{animation:wk-glow 1.1s ease-in-out 3}:root:not([data-motion="off"]) .wk-hbee{animation:wk-fly 1.3s cubic-bezier(.45,.05,.35,1) .25s both}}
@keyframes wk-new{from{transform:translateY(18px) scale(.98);opacity:.2}}@keyframes wk-back{25%{transform:translateX(-9px)}55%{transform:translateX(8px)}80%{transform:translateX(-4px)}}
@keyframes wk-pop{40%{transform:scale(1.1)}}@keyframes wk-glow{50%{filter:brightness(1.14);transform:scale(1.025)}}@keyframes wk-bob{50%{transform:translateY(-6px)}}@keyframes wk-jump{45%{transform:translateY(-20px) rotate(-5deg)}}
@keyframes wk-fly{from{transform:translateX(-166px)}50%{transform:translate(-83px,-26px) rotate(8deg)}}`; document.head.appendChild(st); }

/* ------------------------------------------------------------------ actions */
Object.assign(app, {
  wkNext, wkPut, wkPick, wkPeek, wkCheck, wkLater, wkSkip,
  wkLes: () => wkLes(0), wkWords: () => { const W = wkRec(); if(!W || W.les == null) return; wkHush(); delete W.les; wkSave(); render(); wkTop(); if(W.done) wkFinFocus(); else wkArrive(); },
  wkHear: () => wkHear(''), wkSlow: () => wkHear('slow'), wkSent: () => wkHear('sent'),
  wkType: (v) => { const W = wkRec(); if(W && !W.done) W.typed = String(v || ''); },
  wkAgain: () => { const W = wkRec(); if(!W) return; wkHush(); state.wkAsk = W.list ? 'list:' + W.list : W.uid; set({ nav: 'walk', screen: 'app' }); wkTop(); },
  /* on to where Continue goes: the next stop's walk, or a checkpoint's quiz */
  wkNextStop: () => { const n = wkNextStop(); wkHush(); if(n && n.kind === 'unit' && n.crs === 'honey'){ state.wkAsk = n.arg; set({ nav: 'walk', screen: 'app' }); wkTop(); } else if(n){ try{ app[n.go](n.arg); }catch(e){} } else app.wkRoad(); },
  wkRoad: () => { wkHush(); if(state.wkOwn === 'due') app.simpleTab('review'); else if(state.wkOwn) app.openMyLists(); else if(state.simple) app.simpleTab('learn'); else app.openTrail(); },
  /* the stop's own page: its whole chapter, its cards, every set and the quiz */
  wkMore: () => { const W = wkRec(); wkHush(); if(W) app.trailUnit(W.uid); }
});
window.SB_WALK = { live: wkLive, bar: wkBar, open: (c) => wkOpen(c), clear: (t, alt) => (wkIn(t) ? alt : t), hush: wkHush, gap: wkGap, pieces: wkPieces, rec: wkRec, shown: wkShown, hash: wkHash, find: wkFind, art: (key) => WK_ART[wkHash(key) % WK_ART.length] };
