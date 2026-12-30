"use strict";
/* app3-swipe.js — SWIPE CARDS (Bee Simple's Today, 23 Dec 2026).

   Owner: "swipe cards are needed … I can add the word of the hour in the swipes"; and of Bizzing Path's Today: "so cool because
   it's dynamic … if you are scrolling cards it shows that along with your journey … it shows stats".

   A ROUND IS TWELVE CARDS, about four minutes, and then it ENDS: a pile, one card at a time, pushed away with a finger. The
   pile mixes what a child does (which spelling is right, which letters are missing, a word question) with what they only
   enjoy (the word of the hour, a memory hook, where a word comes from, an idiom, a bit of the avatars' story), so no two
   screens in a row feel the same. Four rounds a day at most; nothing loads more by itself.

   MY FEED IS PART OF IT (owner, 25 Dec 2026: "my feed and swipe must be merged"). Every kind of card My Feed showed is dealt here —
   a word in a sentence, two ways to say it, a bit of a lesson, a place on the road, a game — with what each could do there: the
   reason it was picked (swWhy), and the way to the thing itself ("Open"). Its page is gone; #/feed opens the pile.

   NOTHING WAS MADE FOR IT. The word cards are the feed's own, ranked by the family's rules for this child (bee-feed.js `hand`);
   the word of the hour is Home's (wordOfHour); the spelling cards are words the child already owes or is about to walk,
   with the walk's own tricky letters (SB_WALK.gap), so a wrong spelling is never another word and never a rude one; the
   pictures are the feed's painted plates; a voice is the word's own clip, on a tap.

   WHAT COUNTS. Picking the right spelling is not spelling it, so no card writes mastery or the revision pile. A right
   answer pays the standard `answer` coin, once a card. A card that was missed comes back in a later round, three days on.
   The record is the child's own, c.swipe: a round left half way carries on where it stopped.

   MOVING. A finger pushes the card up or left for the next one, down or right for the one before; on a two-word card left
   and right CHOOSE a word. Every push has a button that does the same, and a key: ← → choose or turn, ↑ ↓ turn, 1–4 pick,
   H hears, Enter goes on, Esc closes. A miss holds on its card, like every drill. No Math.random. No streak: the week's
   bars show what was done, and an empty day is just an empty day.

   THE HAND AND THE LOOK ARE LENT to the cards of a child's own list (app3-lists.js, `SB_SWIPE.lend`): the same push, buttons, keys and
   fit, over a pile that is not the day's. While the host's pile is up none of the round's own code runs, and c.swipe is not read or made.

   Guard: tests/swipe-cards.cjs; the lent pile: tests/my-lists.cjs. */

const SW_N = 12, SW_MAX = 4, SW_BACK = 3;
/* every line a spelling card prints: a word among them is never asked (today.js's rule) */
const SW_T = { two: 'Which spelling is right?', gap: 'Which letters are missing?', hear: 'Hear it', next: 'Next', skip: 'Skip', yes: 'Yes!', no: 'It is this one', close: 'Close back to Today card of cards done' };
const SW_KIND = { woh: 'Word of the hour', two: 'Two spellings', gap: 'Missing letters', quiz: 'Word question', play: 'Word question', hook: 'Remember it', origin: 'Where it comes from',
  sounds: 'Sound the same', fun: 'Idiom', story: 'From the stories', character: 'From the stories', word: 'A good word', spotlight: 'A good word',
  usage: 'In a sentence', saying: 'Two ways to say it', lesson: 'From a lesson', place: 'On your road', game: 'A game', analogy: 'Analogy', line: 'A famous line' };
const SW_ASK = ['quiz', 'play', 'analogy'], SW_WORD = ['hook', 'origin', 'word', 'spotlight', 'usage', 'saying'], SW_FUN = ['fun', 'story', 'character', 'sounds'], SW_GO = ['lesson', 'place', 'game'];
/* the order of a round: a thing to read, a thing to do; the first is the word of the hour, the last is one to do */
const SW_PLAN = 'RSQRSQRSQRSQ';

/* the pile on the screen that is not the day's: { on, can(d), turn(d), hear } (SB_SWIPE.lend) */
let _swLent = null;
const swLent = () => (state.nav !== 'swipe' && _swLent && _swLent.on() ? _swLent : null), swShown = () => state.nav === 'swipe' || !!swLent();
const swKid = () => { try{ return active(); }catch(e){ return null; } };
const swSave = () => { try{ save(); }catch(e){} };
const swDay = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
/* the child's record, kept whole: today's round, and what is remembered between days */
function swRec(c){ c = c || swKid(); if(!c) return null; const S = c.swipe && typeof c.swipe === 'object' ? c.swipe : (c.swipe = {});
  if(!Array.isArray(S.cards)) S.cards = []; if(!S.seen || typeof S.seen !== 'object') S.seen = {}; if(!S.miss || typeof S.miss !== 'object') S.miss = {};
  const d = todayKey(); if(S.d !== d){ S.d = d; S.r = 0; S.at = 0; S.n = 0; S.cards = []; } return S; }
const swOpen = (S) => !!S && S.cards.length > 0 && S.at < S.cards.length;
const swCard = (S) => (swOpen(S) ? S.cards[S.at] : null);
/* what a card is waiting for: a question nobody has answered yet */
const swAsks = (x) => !!x && x.a == null && !!(x.o);

/* ------------------------------------------------------------------ dealing a round */
/* it fits a phone: a question short enough to read at a glance, four answers that are not paragraphs; and it stands alone: "this chapter's family" asks about a page that is not here */
const swFitsQ = (x) => x.play && x.play.opts && x.play.opts.length > 1 && !/\bthis (chapter|stop|lesson|set|region)\b/i.test(x.play.q) && String(x.play.q).length <= 130 && x.play.opts.every((o) => String(o).length <= 58) && String(x.play.after || '').length <= 230;
const swFitsR = (x) => !x.play && x.body && String(x.body).length <= (x.kind === 'lesson' ? 320 : 240) && swTitle(x).length <= 70;
/* a card's own heading: "In a sentence · important" is "important" under the kind's label */
function swTitle(x){ const cut = String(x.title || '').split(' · '); return cut.length > 1 && !/^(story|character)$/.test(x.kind) ? cut.slice(1).join(' · ') : cut.join(' · '); }
/* why it is here, when that says something: a word that slipped, a stop just finished. "For the Meadow" and the kind's own reason say nothing the card does not */
const swWhy = (w) => (/^(A word that slipped|A word you have spelled|You are at|Because you finished|From “|Coming up on)/.test(w || '') ? w : '');
const swText = (x) => ' ' + [x.t, x.q, x.b, x.s, x.after, x.w, x.why].concat(x.o || []).join(' ').toLowerCase().replace(/[^\p{L}]+/gu, ' ') + ' ';
/* a feed card, as the round keeps it: whole, so it opens again with no file and no network */
function swFeed(x){ const key = x.key ? String(x.key).slice(5) : '';
  const y = { k: x.kind, id: x.id, art: x.art }, why = swWhy(x.why); if(why) y.why = why;
  if(x.play){ const ix = BZ_FEED.order(x.id, x.play.opts.length); y.q = x.play.q; y.o = ix.map((i) => x.play.opts[i]); y.ok = ix.indexOf(0); if(x.play.after) y.after = x.play.after; if(key) y.w = key; return y; }
  y.t = swTitle(x); y.b = x.body; if(x.route) y.go = x.route; if(x.source) y.s = x.source; if(x.roman) y.p = x.roman; if(key) y.w = key;
  return y; }
/* THE SPELLING CARDS' WORDS: what slipped and is due, a card missed three days ago or more, the words of the walk just done,
   then the last two stops' and the next one's, then words of the child's band. Plain words only (the walk's rule), kid-safe for this child, none seen on a card these three days. */
function swWords(c, S, n, busy){ const out = [], have = new Set(), day = swDay(), ix = (() => { try{ return wordIndex(); }catch(e){ return {}; } })();
  const own = new Set((Object.values(SW_T).concat(Object.values(SW_KIND), c.name || '').join(' ').toLowerCase().match(/[a-z]+/g)) || []);
  const add = (k, again) => { k = nkey(k); if(out.length >= n || !k || have.has(k) || own.has(k) || busy.some((t) => t.includes(' ' + k + ' ')) || !/^[a-z]{4,12}$/.test(k)) return;
    if(!again && S.seen[k] != null && day - S.seen[k] < SW_BACK) return;
    const w = ix[k]; if(!w || !w.d || w.w !== k || !kidSafe(w, c)) return; const g = SB_WALK.gap(k, ''); if(!g || g.o.length < 2) return;
    have.add(k); out.push({ w: k, d: w.d, h: w.h || '', p: w.p || '', g }); };
  Object.keys(S.miss).filter((k) => day - S.miss[k] >= SW_BACK).slice(0, 2).forEach((k) => add(k, 1));
  homeDueWords(c).slice(0, 12).forEach((k) => { if(out.length < Math.ceil(n * .75)) add(k); });
  ((c.walk && c.walk.done && c.walk.ws) || []).forEach((w) => add(w.w));
  const stop = (id) => { const P = window.SB_TRAIL_WALK ? SB_TRAIL_WALK.stop(id) : null; if(P) P.words.map((w) => w.w).concat(P.pool, P.all).forEach((k) => add(k)); };
  try{ Object.keys((c.trail && c.trail.done) || {}).filter((u) => /^u\d+$/.test(u)).slice(-2).reverse().forEach(stop); const nx = SB_NEXT_STEP(); if(nx && nx.kind === 'unit') stop(nx.arg); }catch(e){}
  /* and when their own have all been on a card this week: the words the word of the hour is drawn from, at the child's band */
  try{ if(out.length < n){ const P = wohPool(wohBandNow()), L = P.length, h = SB_WALK.hash(c.name + '|' + S.d + '|' + S.r); for(let i = 0; i < Math.min(L, 400) && out.length < n; i++) add(P[(h + i * 37) % L].w); } }catch(e){}
  return out; }
/* turn a word into a card: two spellings side by side, or the word with its tricky letters gone; one, then the other */
function swSpell(x, i, seed){ const g = x.g, wrong = g.o.filter((o) => o !== g.g), base = { w: x.w, d: x.d, h: x.h, p: x.p, i: g.i, g: g.g };
  if(i % 2){ return Object.assign({ k: 'gap', art: 'app-art/feed/quiz.webp', o: g.o.slice(), ok: g.o.indexOf(g.g) }, base); }
  const bad = x.w.slice(0, g.i) + wrong[0] + x.w.slice(g.i + g.g.length), first = SB_WALK.hash(seed + '|' + x.w) % 2;
  return Object.assign({ k: 'two', art: 'app-art/feed/usage.webp', o: first ? [x.w, bad] : [bad, x.w], ok: first ? 0 : 1 }, base); }
function swWoh(){ let w = null; try{ w = wordOfHour(); }catch(e){} if(!w || !w.w || !w.d) return null; return { k: 'woh', art: 'app-art/feed/word.webp', w: w.w, t: w.w, b: w.d, p: w.p || '' }; }
/* A FAMOUS LINE (famous.js, 26 Dec 2026): a word in the mouth of somebody famous, and what it means. Every other round holds one, in the word's place: of a
   word this child has spelled before any, then one near their own step; none again until sixty others have been shown */
function swLine(c, S){ const F = window.SB_FAM; if(!F || !window.SB_BAND) return null; const db = wordDB(), b = wohBandNow() || 2, had = new Set(S.fam || []);
  const all = F.words().filter((w) => { const r = db.get(w); return r && r.d && String(r.d).length <= 110 && kidSafe(r, c) && !had.has(F.of(w).i) && SB_BAND.of(r) <= b + 1; }); if(!all.length) return null;
  const mine = all.filter((w) => (state.luMastered || {})[w]), P = mine.length ? mine : all.filter((w) => SB_BAND.of(db.get(w)) >= b - 1), L = P.length ? P : all;
  const w = L[SB_WALK.hash(c.name + '|' + S.d + '|' + S.r + '|line') % L.length]; return swLineOf(w, mine.length ? 'A word you have spelled' : ''); }
/* its Open is the word's own page in the Word Finder, where the line stands again and "Read more" opens the whole piece */
const swLineOf = (w, why) => { const F = window.SB_FAM, x = F.of(w); return { k: 'line', art: F.art(x), w, t: F.says(x), b: wordDB().get(w).d, why: why || '', go: '#/word/' + encodeURIComponent(w) }; };
let _swWait = 0;
/* 'wait' while the cards are on their way (five seconds at most, then the round is dealt from what is here); null when there is nothing to deal */
function swDeal(c){ const S = swRec(c); if(S.r >= SW_MAX) return null; const late = _swWait && Date.now() - _swWait > 5000;
  if(!_swWait){ _swWait = Date.now(); setTimeout(() => { if(state.nav === 'swipe') render(); }, 5100); }
  const F = window.SB_FEED, asks = F ? F.hand({ kinds: SW_ASK, n: 18, each: 7 }) : null, reads = F ? F.hand({ kinds: SW_WORD, n: 12, each: 5 }) : null, funs = F ? F.hand({ kinds: SW_FUN, n: 16, each: 6 }) : null, doors = F ? F.hand({ kinds: SW_GO, n: 6, each: 4 }) : null;
  if((!asks || !reads || !funs || !doors) && !late) return 'wait'; _swWait = 0;
  const seed = c.name + '|' + S.d + '|' + S.r, used = new Set(), uniq = (x) => { const k = x.w || x.id; if(used.has(k)) return false; used.add(k); return true; };
  const woh = S.r === 0 ? swWoh() : null; if(woh) uniq(woh);
  /* ONE KIND NEVER TAKES THE ROUND: of the kinds a list holds, the next in turn (another start each round), a word that slipped before any; one analogy at most */
  const spin = SB_WALK.hash(seed + '|kinds'), kindsOf = (a) => [...new Set(a.map((x) => x.k))].sort(), slip = (x) => /^A word that slipped/.test(x.why || '');
  const asked = (asks || []).filter(swFitsQ).map(swFeed).filter(uniq), Q = []; while(Q.length < 4){ const s = asked.findIndex(slip), K = kindsOf(asked).filter((k) => k !== 'analogy' || !Q.some((x) => x.k === k)); if(!K.length) break; const k = K[(spin + Q.length) % K.length]; Q.push(asked.splice(s >= 0 && !Q.length ? s : asked.findIndex((x) => x.k === k), 1)[0]); }
  const nice = (a) => (a || []).filter(swFitsR).map(swFeed).filter(uniq), treat = nice(funs), wordy = nice(reads), go = nice(doors);
  /* the reading cards take turns: one for fun, one that leads somewhere (a lesson, a place, a game), one for the word, each of another kind than the ones before it while there are some */
  const R = woh ? [woh] : [], kinds = new Set(R.map((x) => SW_KIND[x.k])), from = (a) => { const s = a.findIndex(slip), K = kindsOf(a.filter((x) => !kinds.has(SW_KIND[x.k]))), i = s >= 0 ? s : Math.max(0, a.findIndex((x) => x.k === K[spin % (K.length || 1)])), x = a.splice(i, 1)[0]; if(x){ kinds.add(SW_KIND[x.k]); R.push(x); } };
  const line = (swDay() + S.r) % 2 ? swLine(c, S) : null; if(line && uniq(line)){ R.push(line); kinds.add(SW_KIND.line); S.fam = (S.fam || []).concat(SB_FAM.of(line.w).i).slice(-60); }
  for(let i = 0; i < 4 && R.length < 4; i++){ from(treat); if(!i && go.length && R.length < 4) from(go); if(R.length < 4) from(wordy); }
  const busy = Q.concat(R).map(swText), sp = swWords(c, S, SW_N - Q.length - R.length, busy).map((x, i) => swSpell(x, i, seed));
  const bag = { R, S: sp, Q }, cards = []; for(const k of SW_PLAN){ const t = [k, 'S', 'Q', 'R'].find((j) => bag[j].length); if(t) cards.push(bag[t].shift()); }
  if(cards.length < 4) return null;
  S.cards = cards; S.at = 0; S.r++; S.coins = 0; S.end = 0; const day = swDay(); cards.forEach((x) => { if(x.g) S.seen[x.w] = day; });
  Object.keys(S.seen).forEach((k) => { if(day - S.seen[k] > 30) delete S.seen[k]; }); Object.keys(S.miss).forEach((k) => { if(day - S.miss[k] > 60) delete S.miss[k]; });
  if(F) F.shown(cards.map((x) => x.id).filter(Boolean)); try{ voiceReady(cards.filter((x) => x.g)); }catch(e){} swSave(); return S; }

/* ------------------------------------------------------------------ answering and moving */
const swBuzz = (k) => { try{ sfx(k); }catch(e){} };
function swPick(i){ const S = swRec(), x = swCard(S); i = +i; if(!swAsks(x) || !(i >= 0 && i < x.o.length)) return; const ok = i === x.ok; x.a = i; x.r = ok ? 1 : 0;
  if(ok){ let n = 0; try{ n = x.id ? SB_FEED.pay(x.id) : addCoins('answer'); }catch(e){} S.coins = (S.coins || 0) + (n || 0); if(x.g) delete S.miss[x.w]; swBuzz('correct'); }
  else { if(x.g) S.miss[x.w] = swDay(); swBuzz('wrong'); }
  swSave(); render(); if(x.g) setTimeout(() => { if(state.nav === 'swipe' && swCard(swRec()) === x) try{ say(x.w); }catch(e){} }, 350); swFocus(); }
let _swFly = 0;
/* the card leaves the pile the way it was pushed, then the next one is on top */
function swTurn(d, way){ const H = swLent(); if(H){ if(_swFly) return; if(!H.can(d)){ swRest(); return; } swLeave(d, way, () => { if(swLent() === H) H.turn(d); }); return; }
  const S = swRec(); if(!swOpen(S) || _swFly) return; if(d < 0 && S.at === 0) { swRest(); return; }
  const go = () => { const x = swCard(S); if(!x || state.nav !== 'swipe') return;
    if(d > 0){ if(!x.done){ x.done = 1; S.n = (S.n || 0) + 1; } S.at++; if(S.at >= S.cards.length) swEnd(S); } else S.at--;
    _swNew = d > 0 ? 'up' : 'back'; swSave(); render(); swFocus(); };
  swLeave(d, way, go); }
function swLeave(d, way, then){ const go = () => { _swFly = 0; then(); }, el = document.querySelector('.sw-top'), still = !el || state.a11yMotion || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  if(still){ go(); return; } _swFly = 1; el.style.transform = ''; el.classList.remove('sw-in', 'sw-back'); el.classList.add('sw-out-' + (way || (d > 0 ? 'u' : 'd'))); setTimeout(go, 190); }
function swEnd(S){ if(S.end) return; S.end = 1; const q = S.cards.filter((x) => x.o && x.a != null), right = q.filter((x) => x.r).length; swBuzz('level');
  if(q.length) try{ logActivity('swipe', 'Swipe cards', { done: q.length, right, coins: S.coins || 0 }, []); }catch(e){} }
function swFocus(){ setTimeout(() => { try{ if(!swShown() || state.settingsOpen) return; const b = document.querySelector('.sw .sw-next'); if(b) b.focus({ preventScroll: true }); }catch(e){} }, 30); }

/* ------------------------------------------------------------------ drawing */
let _swNew = 'up', _swSeen = '';
const swIc = (n, s, w) => { try{ return iconSVG(n, s || 20, w); }catch(e){ return ''; } };
const swHear = (x) => (x.w ? `<button class="sw-ear" data-act="swHear" aria-label="${escA(x.g && x.a == null ? SW_T.hear : 'Hear ' + x.w)}">${swIc('volume', 24, 2.2)}</button>` : '');
const swMark = (x) => esc(x.w.slice(0, x.i)) + `<i>${esc(x.g)}</i>` + esc(x.w.slice(x.i + x.g.length));
const swCap = (s) => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
function swInner(x){ const done = x.a != null;
  if(x.k === 'two') return `<p class="sw-q">${done ? (x.r ? SW_T.yes : SW_T.no) : SW_T.two}</p>
    <div class="sw-two">${x.o.map((o, i) => `<button class="sw-o sw-side${done ? (i === x.ok ? ' ok' : ' no') : ''}" data-act="swPick" data-arg="${i}"${done ? ' disabled' : ''}>${done && i === x.ok ? `<span>${swMark(x)}</span>${swIc('check', 22, 2.8)}` : `<span>${esc(o)}</span>`}</button>`).join('')}</div>
    <p class="sw-b">${esc(done && x.h ? x.h : swCap(maskTxt(x.d, x.w)))}</p>`;
  if(x.k === 'gap') return `<p class="sw-q">${done ? (x.r ? SW_T.yes : SW_T.no) : SW_T.gap}</p>
    <p class="sw-w">${done ? swMark(x) : `<span aria-label="A word with letters missing">${esc(x.w.slice(0, x.i))}<i class="sw-hole" style="width:${Math.max(1.2, x.g.length * .7)}em"></i>${esc(x.w.slice(x.i + x.g.length))}</span>`}</p>
    <div class="sw-row">${x.o.map((o, i) => `<button class="sw-o${done ? (i === x.ok ? ' ok' : i === x.a ? ' no' : ' dim') : ''}" data-act="swPick" data-arg="${i}"${done ? ' disabled' : ''}><span>${esc(o)}</span></button>`).join('')}</div>
    <p class="sw-b">${esc(done && x.h ? x.h : swCap(maskTxt(x.d, x.w)))}</p>`;
  /* "boy/servant/military follower" is one word to a line: a space each side of the slash lets it turn */
  if(x.o) return `<p class="sw-q">${esc(String(x.q).replace(/([a-z]{3})\/(?=[a-z]{3})/gi, '$1 / '))}</p>
    <div class="sw-list">${x.o.map((o, i) => `<button class="sw-o sw-line${done ? (i === x.ok ? ' ok' : i === x.a ? ' no' : ' dim') : ''}" data-act="swPick" data-arg="${i}"${done ? ' disabled' : ''}><span>${esc(o)}</span>${done && i === x.ok ? swIc('check', 20, 2.8) : ''}</button>`).join('')}</div>
    ${done && x.after ? `<p class="sw-b">${esc(x.after)}</p>` : ''}`;
  if(x.k === 'sounds'){ const P = String(x.b).split(/\s+·\s+/).map((t) => { const m = /^([^:]{1,24}):\s*([\s\S]+)$/.exec(t); return m ? { w: m[1], d: m[2] } : null; });
    if(P.length > 1 && P.every(Boolean)) return `<div class="sw-pairs">${P.slice(0, 3).map((p) => `<button class="sw-say" data-act="say" data-arg="${escA(p.w)}" aria-label="${escA('Hear ' + p.w)}">${swIc('volume', 20, 2.2)}<span><b>${esc(p.w)}</b><span>${esc(swCap(p.d))}</span></span></button>`).join('')}</div>`; }
  if(x.k === 'line'){ const F = window.SB_FAM, l = F && F.of(x.w); return `<p class="sw-l">${l ? F.line(l) : esc(x.t)}</p>${l ? `<p class="sw-c">${F.credit(l)}</p>` : ''}<p class="sw-b sw-m"><b>${esc(x.w)}</b> ${esc(x.b)}</p>`; }
  const word = !!x.w && !/^(story|character)$/.test(x.k), src = x.k === 'origin' && x.w ? etymSrcHTML(x.w) : '';
  return `<p class="${word ? 'sw-w' : 'sw-h'}">${esc(x.t)}</p>${x.p ? `<p class="sw-p">${esc(x.p)}</p>` : ''}<p class="sw-b">${esc(swCap(x.b))}</p>${x.s ? `<p class="sw-s">${esc(x.s)}</p>` : ''}${src}`; }
function swFace(x, cls, foot){ return `<div class="sw-card ${cls}${x.a != null ? (x.r ? ' yes' : ' oops') : ''}" data-k="${x.k}"><img class="sw-art" src="${escA(x.art || 'app-art/feed/word.webp')}" alt="">
    <div class="sw-in-c"><p class="sw-tag">${esc((x.k === 'line' && window.SB_FAM && SB_FAM.of(x.w) && SB_FAM.KIND[SB_FAM.of(x.w).kind]) || SW_KIND[x.k] || 'A card')}</p>${swInner(x)}${x.why && x.a == null ? `<p class="sw-y">${esc(x.why)}</p>` : ''}</div>${foot || ''}</div>`; }
function viewSwipe(){ const c = swKid(); if(!c) return ''; swCss(); if(state.feedOff){ state.nav = 'simple'; state.sTab = 'today'; return SB_SIMPLE.home(); }
  let S = swRec(c); if(!S.cards.length){ const D = swDeal(c); if(D === 'wait') return hiveLoader('shuffling the cards…');
    if(!D) return `<div class="sw"><div class="sw-card sw-top sw-fin"><div class="sw-in-c"><h1 class="sw-h">No cards just now</h1><p class="sw-b">They come back tomorrow.</p></div><div class="sw-foot"><button class="sbs-go sw-next" data-act="simpleBack">Back to Today</button></div></div></div>`; S = D; }
  Promise.resolve().then(swFit); const act = swAct(c), bg = `<img class="sbs-bg" src="app-art/map-${escA(act)}.webp" alt="" loading="lazy">`;
  if(!swOpen(S)) return `<div class="sw">${bg}${swFin(c, S)}</div>`;
  const x = swCard(S), nx = S.cards[S.at + 1], asks = swAsks(x), key = S.d + S.r + ':' + S.at, fresh = key !== _swSeen; _swSeen = key;
  const foot = `<div class="sw-foot">${swHear(x)}${!x.o && x.go ? `<a class="sbs-btn sw-open" href="${escA(x.go)}" aria-label="${escA('Open: ' + (x.t || SW_KIND[x.k]))}">Open</a>` : ''}${asks ? `<button class="sbs-btn sw-next" data-act="swNext">${SW_T.skip}</button>` : `<button class="sbs-go sw-next" data-act="swNext">${SW_T.next}</button>`}</div>`;
  const prompt = asks ? (x.k === 'two' ? SW_T.two : x.k === 'gap' ? SW_T.gap : x.q) : x.a != null ? (x.r ? 'Yes. ' : 'It was ') + (x.g ? x.w : x.o[x.ok]) : (SW_KIND[x.k] || '') + ': ' + (x.t || '');
  return `<div class="sw" data-live-prompt="${escA(prompt)}">${bg}${S.at + 2 < S.cards.length ? '<div class="sw-card sw-under2" aria-hidden="true"></div>' : ''}${nx ? '<div class="sw-card sw-under" aria-hidden="true"></div>' : ''}
    ${swFace(x, 'sw-top' + (fresh ? (_swNew === 'back' ? ' sw-back' : ' sw-in') : ''), foot)}</div>`; }
const swAct = (c) => { try{ const R = SB_SIMPLE.road(c), n = R && R.nodes[Math.min(R.fr, R.nodes.length - 1)]; return (n && n.act) || 'meadow'; }catch(e){ return 'meadow'; } };
/* the end of a round: what was done, what comes back, the week — and a way to stop that is the big button */
function swFin(c, S){ const q = S.cards.filter((x) => x.o && x.a != null), right = q.filter((x) => x.r).length, back = S.cards.filter((x) => x.g && x.r === 0), more = S.r < SW_MAX;
  return `<div class="sw-card sw-top sw-fin sw-in" role="region" aria-label="The end of the cards" data-live-prompt="${S.cards.length} cards done"><div class="sw-in-c">
      <span class="sw-bee" aria-hidden="true">${mascotSVG('excited')}</span>
      <p class="sw-big">${S.n || S.cards.length}</p><h1 class="sw-h">cards done today</h1>
      <p class="sw-b">${q.length ? `<b>${right}</b> of ${q.length} right in this round` : 'A round just for reading'}${S.coins ? ` <span class="sw-coin">${swIc('coin', 18)}<b>+${S.coins}</b></span>` : ''}</p>
      ${back.length ? `<p class="sw-tag">Coming back in a few days</p><div class="sbs-chips">${back.map((x) => `<button class="sbs-chip" data-act="say" data-arg="${escA(x.w)}" aria-label="${escA('Hear ' + x.w)}">${swIc('volume', 16)}<span>${esc(x.w)}</span></button>`).join('')}</div>` : ''}
      ${SB_SIMPLE.week(c)}</div>
    <div class="sw-foot">${more ? '<button class="sbs-btn" data-act="swMore">12 more</button>' : ''}<button class="sbs-go sw-next" data-act="simpleBack">That’s enough</button></div></div>`; }
/* the round's edge, in the frame's own row: a stroke a card */
function swBar(){ const S = swRec(); if(!S || !S.cards.length) return ''; const n = S.cards.length;
  return `<div class="sw-edge" role="progressbar" aria-label="How far you are" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${Math.min(S.at, n)}">${swEdge(S)}</div>`; }
const swEdge = (S) => S.cards.map((x, i) => `<i class="${i === S.at ? 'at ' : ''}${x.a != null ? (x.r ? 'ok' : 'no') : x.done ? 'seen' : ''}"></i>`).join('');
/* WHATEVER THE CARD SAYS, IT FITS: the picture gives way first, then the air between things, then the letters (never under 14px); nothing on a card scrolls */
function swFit(){ try{ document.querySelectorAll('.sw-top').forEach((el) => { const b = el.querySelector('.sw-in-c'); if(!b) return; el.classList.remove('sw-tight', 'sw-noart', 'sw-snug', 'sw-last'); b.style.fontSize = '';
    const over = () => b.scrollHeight > b.clientHeight + 1; if(over()) el.classList.add('sw-tight'); if(over()) el.classList.add('sw-noart'); if(over()) el.classList.add('sw-snug');
    const small = () => { let f = parseFloat(getComputedStyle(b).fontSize) || 18; while(over() && f > 14){ f -= .5; b.style.fontSize = f + 'px'; } }; small();
    /* letters at their smallest and still no room (a small phone, Large text, the easy font: 575 of the feed's 21,213 faces): the last gaps close, the kind's label
       steps out, and the letters are sized again in the room that gives */
    if(over()){ b.style.fontSize = ''; el.classList.add('sw-last'); small(); }
    el.querySelectorAll('.sw-w,.sw-h,.sw-q,.sw-o span,.sw-pairs b').forEach((e) => { e.style.fontSize = ''; e.classList.remove('sw-thin'); let g = parseFloat(getComputedStyle(e).fontSize); const wide = () => e.scrollWidth > e.clientWidth + 1, less = (min) => { while(g > min && wide()){ g -= .5; e.style.fontSize = g + 'px'; } };
      less(15); if(wide()){ e.classList.add('sw-thin'); less(13); } });
    /* two spellings side by side are the same size: the longer one sets it */
    const two = [...el.querySelectorAll('.sw-side>span')], g = Math.min(...two.map((e) => parseFloat(getComputedStyle(e).fontSize))); if(two.length > 1) two.forEach((e) => { e.style.fontSize = g + 'px'; }); }); }catch(e){} }

/* ------------------------------------------------------------------ the finger */
/* heard on the window and read from the page each time: a render under the finger replaces the card, and the drag goes on.
   THE WHOLE PILE LISTENS, not only the card on top: while a new card slides in, a quick finger lands on the one behind it, and the push was lost
   (the browser took it for a scroll). A push begun while the last card is still leaving counts too: it is judged when the finger lifts. */
let _swD = null, _swAte = 0;
const swTopEl = () => document.querySelector('.sw-top:not(.sw-fin)');
function swRest(){ const el = swTopEl(); if(el){ el.classList.add('sw-rest'); el.style.transform = ''; el.classList.remove('lean-0', 'lean-1'); setTimeout(() => { try{ el.classList.remove('sw-rest'); }catch(e){} }, 220); } }
window.addEventListener('pointerdown', (e) => { _swD = null; if(!swShown() || state.settingsOpen || (e.button && e.button > 0) || !e.isPrimary) return; const el = swTopEl(), pile = el && el.closest('.sw'); if(!pile || !pile.contains(e.target)) return; _swD = { x: e.clientX, y: e.clientY, t: Date.now(), on: 0, id: e.pointerId }; }, true);
window.addEventListener('pointermove', (e) => { const D = _swD; if(!D || e.pointerId !== D.id) return; const dx = e.clientX - D.x, dy = e.clientY - D.y; if(!D.on && Math.hypot(dx, dy) < 9) return; D.on = 1;
  const el = swTopEl(); if(!el || _swFly) return; const two = !swLent() && swAsks(swCard(swRec())) && el.dataset.k === 'two', z = parseFloat(getComputedStyle(document.getElementById('root')).zoom) || 1; el.classList.remove('sw-in', 'sw-back');
  el.style.transform = `translate(${dx / z}px,${dy / z}px) rotate(${Math.max(-9, Math.min(9, dx / 22))}deg)`;
  el.classList.toggle('lean-0', two && dx < -40 && Math.abs(dx) > Math.abs(dy)); el.classList.toggle('lean-1', two && dx > 40 && Math.abs(dx) > Math.abs(dy)); }, true);
function swUp(e){ const D = _swD; _swD = null; if(!D || !D.on || e.pointerId !== D.id) return; _swAte = Date.now(); const dx = e.clientX - D.x, dy = e.clientY - D.y, fast = Date.now() - D.t < 300, far = (v) => Math.abs(v) > (fast ? 45 : 85), side = Math.abs(dx) > Math.abs(dy);
  if(e.type === 'pointercancel' || !far(side ? dx : dy)){ swRest(); return; }
  const x = swLent() ? null : swCard(swRec()); if(side && x && x.k === 'two' && swAsks(x)){ swRest(); swPick(dx < 0 ? 0 : 1); return; }
  const on = side ? dx < 0 : dy < 0; swTurn(on ? 1 : -1, side ? (on ? 'l' : 'r') : (on ? 'u' : 'd')); }
window.addEventListener('pointerup', swUp, true); window.addEventListener('pointercancel', swUp, true);
/* the end of a drag that began on a button is not a tap on it */
window.addEventListener('click', (e) => { if(_swAte && Date.now() - _swAte < 350 && swShown()){ _swAte = 0; e.preventDefault(); e.stopPropagation(); } }, true);
/* a wheel or a trackpad turns one card a push */
let _swWheel = 0;
window.addEventListener('wheel', (e) => { if(!swShown() || !swTopEl() || Math.abs(e.deltaY) < 24 || Date.now() - _swWheel < 520) return; _swWheel = Date.now(); swTurn(e.deltaY > 0 ? 1 : -1); }, { passive: true });
window.addEventListener('keydown', (e) => { try{ if(!swShown() || state.screen !== 'app' || state.settingsOpen || state.pinDlg || document.querySelector('[data-trap]') || e.ctrlKey || e.metaKey || e.altKey) return;
  const H = swLent(), k = e.key, own = () => e.preventDefault(); if(k === 'Escape'){ own(); app.simpleBack(); return; }
  /* the end of a list's cards: Enter is its button, wherever the keyboard stands, as on every card before it (held down, it stops here) */
  if(H && !swTopEl()){ const b = document.querySelector('.sw-fin .sw-next'); if(b && (k === 'Enter' || k === ' ') && !e.repeat && !(e.target && e.target.tagName === 'BUTTON')){ own(); b.click(); } return; }
  const x = H ? null : swCard(swRec()); if(!H && !x) return; const ask = swAsks(x);
  if(ask && x.k === 'two' && (k === 'ArrowLeft' || k === 'ArrowRight')){ own(); swPick(k === 'ArrowLeft' ? 0 : 1); return; }
  if(/^[1-4]$/.test(k)){ own(); swPick(+k - 1); return; }
  if(k === 'h' || k === 'H'){ own(); app.swHear(); return; }
  if(k === 'ArrowDown' || k === 'PageDown' || k === 'ArrowRight' || k === 'j'){ own(); swTurn(1); return; }
  if(k === 'ArrowUp' || k === 'PageUp' || k === 'ArrowLeft' || k === 'k'){ own(); swTurn(-1); return; }
  if((k === 'Enter' || k === ' ') && !(e.target && e.target.tagName === 'BUTTON')){ own(); swTurn(1); } }catch(_){} });

/* ------------------------------------------------------------------ the look */
function swCss(){ if(document.getElementById('sw-css')) return; const st = document.createElement('style'); st.id = 'sw-css'; st.textContent = `
.sbs.sbs-deck,.sbs:has(.sw-own){position:fixed;inset:0;display:flex!important;flex-direction:column;min-height:0;overflow:hidden}
html:has(.sbs-deck,.sw-own){overflow:hidden}html:has(.sbs-deck,.sw-own) body,html:has(.sbs-deck,.sw-own) #root{min-height:0!important}/* no overflow:hidden on body or #root: an iPhone cuts the fixed frame to their box, which is 0px tall here (saga2.css, .sb-stage-on) */
.sbs.sbs-deck .sbs-mainf,.sbs:has(.sw-own) .sbs-mainf{flex:1;min-height:0;display:flex;width:100%;max-width:none;padding:4px 14px calc(14px + env(safe-area-inset-bottom))!important}
.sbs.sbs-deck .sbs-fbar,.sbs:has(.sw-own) .sbs-fbar{position:relative;background:none;backdrop-filter:none}.sbs-deck .sbs-x,.sbs:has(.sw-own) .sbs-x{background:var(--s-surf)}
.sw{touch-action:none;position:relative;flex:1;min-height:0;height:100%;width:100%;max-width:520px;max-height:760px;margin:auto;--accent:var(--s-hi);--w-hi:var(--s-hi)}
.sw-card{position:absolute;inset:0 0 18px;z-index:3;display:flex;flex-direction:column;border-radius:28px;overflow:hidden;background:var(--s-surf);color:var(--s-ink)}
.sw-top{touch-action:none;-webkit-user-select:none;user-select:none;will-change:transform;cursor:grab;box-shadow:0 12px 34px rgba(20,14,40,.22)}
.sw-under{z-index:2;transform:translateY(10px) scale(.95);background:color-mix(in srgb,var(--s-surf) 86%,var(--s-ink))}
.sw-under2{z-index:1;transform:translateY(20px) scale(.9);background:color-mix(in srgb,var(--s-surf) 72%,var(--s-ink))}
.sw-art{display:block;flex:0 1 34%;min-height:0;width:100%;object-fit:cover;pointer-events:none}.sbs[data-sbs-look="dusk"] .sw-art{filter:brightness(.8)}
.sw-tight .sw-art{flex-basis:18%}.sw-noart .sw-art{display:none}.sw-snug .sw-in-c{gap:7px;padding:10px 16px 4px}.sw-snug .sw-list{gap:6px}.sw-snug .sw-line{min-height:41px;padding:5px 14px}.sw-snug .sw-q{line-height:1.2}.sw-snug .sw-foot{padding:6px 16px 12px}.sw-snug .sw-foot .sbs-go,.sw-snug .sw-foot .sbs-btn{min-height:50px}.sw-snug .sw-ear{width:50px;height:50px}.sw-snug .sw-pairs{gap:6px}.sw-snug .sw-say{min-height:50px;padding:6px 12px;gap:10px}.sw-snug .sw-say b{font-size:20px}
/* no room left on an answered card: the answers nobody chose step out, the right one and the child's stay */
.sw-snug .sw-line.dim{display:none}
.sw-thin{letter-spacing:-.01em}.sw-two:has(.sw-thin){gap:6px;max-width:none;margin-inline:-10px}.sw-side:has(.sw-thin){padding-inline:3px}
.sw-last .sw-in-c{gap:5px;padding:8px 14px 2px;line-height:1.3}.sw-last .sw-tag{display:none}.sw-last .sw-list{gap:5px}.sw-last .sw-line{min-height:calc(44.5px / var(--rz,1));padding:3px 12px;line-height:1.2}.sw-last .sw-foot{padding:4px 14px 9px}
.sw-last .sw-foot .sw-next,.sw-last .sw-foot .sbs-btn{min-height:calc(45px / var(--rz,1))}.sw-last .sw-ear{width:calc(45px / var(--rz,1));height:calc(45px / var(--rz,1))}.sw-last .sw-h{font-size:22px}.sw-last .sw-say{min-height:calc(44.5px / var(--rz,1));padding:3px 12px}
.sw-in-c{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:18px 20px 8px;overflow:hidden;font-size:18px;line-height:1.4;text-align:center}
.sw-in-c>*{margin:0;min-width:0;max-width:100%}
.sw-tag{font-size:15px;line-height:1.2;font-weight:800;color:var(--s-muted)}
.sw-w,.sw-h{font-family:var(--s-word);font-weight:800;font-size:clamp(34px,11vw,50px);line-height:1.12;letter-spacing:.02em}.sw-w{text-transform:lowercase;white-space:nowrap}
.sw-h{font-family:var(--s-display);font-weight:900;font-size:30px;letter-spacing:-.02em;text-wrap:balance}
.sw-w i,.sw-side i{font-style:normal;color:var(--w-hi)}.sw-hole{display:inline-block;height:1em;vertical-align:-.16em;margin:0 .08em;border-radius:10px;background:var(--s-surf2);box-shadow:inset 0 -4px 0 var(--w-hi)}
.sw-l{font-family:Georgia,'Times New Roman',serif;font-size:1.3em;line-height:1.36;text-wrap:balance}.sw-l b{color:var(--w-hi)}.sw-c{font-size:max(13px,.86em);line-height:1.35;color:var(--s-muted)}.sw-c b{color:var(--s-ink)}.sw-m b{margin-right:.35em;font-family:var(--s-word)}.sw-snug .sw-l{font-size:1.16em;line-height:1.28}
.sw-p{font-size:17px;color:var(--s-muted);font-weight:600}.sw-b{font-size:1em;text-wrap:pretty}.sw-s{font-size:.94em;color:var(--s-muted);font-style:italic}
.sw-q{font-size:1.16em;line-height:1.28;font-weight:800;text-wrap:balance}
.sw-two,.sw-row{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:10px}.sw-list{display:flex;flex-direction:column;gap:8px}
.sw-o{display:flex;align-items:center;justify-content:center;gap:8px;min-width:0;min-height:62px;padding:8px 10px;border:0;border-radius:18px;background:var(--s-tint);color:var(--s-ink);font:700 26px/1.1 var(--s-word);letter-spacing:.02em;text-transform:lowercase;cursor:pointer}
.sw-o>span{min-width:0;max-width:100%}.sw-o svg{flex-shrink:0}.sw-side{min-height:92px;position:relative}.sw-side svg{position:absolute;right:9px;top:9px}.sw-side>span{white-space:nowrap}
.sw-line{justify-content:space-between;min-height:52px;padding:10px 16px;border-radius:16px;font:700 .95em/1.25 var(--s-text);letter-spacing:0;text-transform:none;text-align:left}
.sw-o.ok{background:var(--s-surf);color:#15171B;background:#fff;box-shadow:inset 0 0 0 3px currentColor}.sw-o.ok i{color:inherit;text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:5px}.sw-o.no{opacity:.62;text-decoration:line-through}.sw-o.dim{opacity:.5}
.sw-top.lean-0 .sw-side:first-child,.sw-top.lean-1 .sw-side:last-child{background:var(--s-acc);color:var(--s-acc-ink)}
.sw-top.yes{background:var(--s-acc);color:var(--s-acc-ink)}.sw-top.yes .sw-tag,.sw-top.yes .sw-p{color:inherit}.sw-top.yes .sw-w i{color:inherit;text-decoration:underline;text-decoration-thickness:4px;text-underline-offset:6px}
.sw-top.yes .sw-o{background:color-mix(in srgb,var(--s-acc) 82%,#fff);color:var(--s-acc-ink)}.sw-top.yes .sw-o.ok{background:#fff;color:#15171B}
.sw-top.yes .sw-next{background:var(--s-acc-ink);color:var(--s-acc)}.sw-top.yes .sw-ear{background:color-mix(in srgb,var(--s-acc) 78%,#fff);color:#15171B}
.sw-pairs{display:flex;flex-direction:column;gap:10px}.sw-say{display:flex;align-items:center;gap:14px;min-height:64px;padding:12px 16px;border:0;border-radius:18px;background:var(--s-surf2);color:var(--s-ink);font:500 .95em/1.35 var(--s-text);text-align:left;cursor:pointer}
.sw-say svg{flex-shrink:0}.sw-say>span{display:flex;flex-direction:column;min-width:0}.sw-say b{font:800 24px/1.15 var(--s-word);letter-spacing:.02em}
.sw-foot{display:flex;gap:10px;align-items:center;padding:10px 20px 20px;flex-shrink:0}.sw-foot>*{min-width:0}.sw-foot .sw-next{flex:1;min-height:60px;font-size:19px}.sw-snug .sw-foot .sw-next,.sw-snug .sw-foot .sbs-btn{padding-inline:12px;font-size:16px}.sw-foot .sbs-btn{min-height:60px;font-size:17px}
.sw-foot>.sw-open{flex:0 0 auto;text-decoration:none;padding-inline:16px}.sw-foot:has(.sw-open){gap:8px}.sw-foot:has(.sw-open) .sw-next{padding-inline:12px}.sw-y{font-size:15px;line-height:1.25;color:var(--s-muted)}.sw-snug .sw-y{display:none}.sw .sb-etym-src{font-size:14px;line-height:1.3;color:var(--s-muted);background:none;border:0;padding:0;margin:0}.sw-snug .sb-etym-src span{display:none}
.sw-ear{display:grid;place-items:center;flex-shrink:0;width:60px;height:60px;border:0;border-radius:50%;background:var(--s-surf2);color:var(--s-ink);cursor:pointer}
.sw-o:focus-visible,.sw-ear:focus-visible,.sw-say:focus-visible{outline:3px solid var(--w-hi);outline-offset:2px}.sw-top.yes .sw-next:focus-visible{outline-color:var(--s-acc-ink)}
.sw-fin{cursor:default}.sw:has(.sw-fin),.sw-fin{touch-action:auto}.sw-fin .sbs-chips{justify-content:center}.sw-fin .sbs-chip{background:var(--s-surf2)}.sw-fin .sw-in-c{padding-top:22px}
.sw-big{font-family:var(--s-display);font-weight:900;font-size:76px;line-height:.9;letter-spacing:-.04em}.sw-bee{align-self:center;width:72px;height:80px}.sw-tight .sw-bee{display:none}.sw-fin .sw-in-c>*{flex-shrink:0}
.sw-snug.sw-fin .sw-in-c{padding-top:10px}.sw-snug .sw-big{font-size:54px}.sw-snug .sbs-week{min-height:0;padding:8.5px 12.5px 8.5px calc(14px - var(--bx-l))}.sw-snug .sbs-week .sbs-wn.sbs-wn{font-size:32px}
.sw-coin{display:inline-flex;align-items:center;gap:4px;margin-left:6px;vertical-align:-3px;color:var(--s-accd)}
.sw-edge{display:flex;flex:1;gap:4px;min-width:0;max-width:440px;margin:0 auto;padding:0 12px}.sw-edge i{flex:1 1 0;min-width:0;height:8px;border-radius:4px;background:color-mix(in srgb,var(--s-surf) 70%,transparent)}
.sw-edge i.seen{background:var(--s-muted)}.sw-edge i.ok{background:var(--s-acc)}.sw-edge i.no{background:var(--s-ink)}.sw-edge i.at{box-shadow:0 0 0 2px var(--s-ink)}
.sw-rest{transition:transform .2s cubic-bezier(.2,.9,.3,1.2)}
@media (prefers-reduced-motion:no-preference){:root:not([data-motion="off"]) .sw-in{animation:sw-in .24s cubic-bezier(.2,.9,.3,1.1)}:root:not([data-motion="off"]) .sw-back{animation:sw-bk .22s ease-out}
.sw-out-u,.sw-out-d,.sw-out-l,.sw-out-r{transition:transform .19s ease-in,opacity .19s ease-in;opacity:.25}.sw-out-u{transform:translateY(-115%) rotate(-4deg)!important}.sw-out-d{transform:translateY(60%)!important;opacity:0}.sw-out-l{transform:translateX(-120%) rotate(-12deg)!important}.sw-out-r{transform:translateX(120%) rotate(12deg)!important}}
@keyframes sw-in{from{transform:translateY(10px) scale(.95)}}@keyframes sw-bk{from{transform:translateY(-40%) rotate(-4deg);opacity:.3}}
/* a phone on its side: the card is as wide as the glass, a list stands two by two, and the foot is one low row */
@media (max-height:480px) and (min-width:560px){.sw{max-width:none}.sw-top .sw-art{display:none}.sw-list{display:grid;grid-template-columns:1fr 1fr}.sw-pairs{flex-direction:row}.sw-pairs>*{flex:1 1 0;min-width:0}.sw-foot .sw-next,.sw-foot .sbs-btn{min-height:calc(48px / var(--rz,1))}.sw-ear{width:48px;height:48px}.sw-top .sw-in-c{gap:7px}.sw-top .sw-o{min-height:calc(46px / var(--rz,1));padding-block:4px}.sw-o:not(.sw-line){font-size:22px}.sw-side{min-height:56px}.sw-w{font-size:32px}.sw-h{font-size:24px}}
@media (max-height:560px){.sw-art{flex-basis:16%}.sw-in-c{padding-top:10px;gap:8px}.sw-foot{padding:6px 16px 12px}}`; document.head.appendChild(st); }
window.addEventListener('resize', () => { if(swShown()) swFit(); }); try{ document.fonts.addEventListener('loadingdone', swFit); }catch(e){}

/* ------------------------------------------------------------------ actions */
Object.assign(app, {
  openSwipe: () => { if(state.feedOff) return; _swNew = 'up'; set({ sTab: 'today', nav: 'swipe', screen: 'app' }); try{ window.scrollTo(0, 0); }catch(e){} },
  swNext: () => swTurn(1), swPick,
  swHear: () => { const H = swLent(); if(H){ H.hear(); return; } const x = swCard(swRec()); if(x && x.w) try{ say(x.w); }catch(e){} },
  swMore: () => { const S = swRec(); if(swOpen(S) || S.r >= SW_MAX) return; S.cards = []; S.at = 0; _swNew = 'up'; set({ nav: 'swipe', screen: 'app' }); }
});
window.SB_SWIPE = { bar: swBar, rec: swRec, card: () => swCard(swRec()), fits: swFitsQ, lend: (h) => { _swLent = h; }, css: swCss, fit: swFit, turn: swTurn, focus: swFocus };
