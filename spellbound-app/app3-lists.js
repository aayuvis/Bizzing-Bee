"use strict";
/* app3-lists.js — MY LISTS: a child's own word lists, made, kept and practised (Bee Simple, 23 Dec 2026).

   Owner: "If I want to go on my own journey to create and practice a word list where do I do that?", then "Add the my list
   button on learn tab". The answer was: nowhere a child would find it — and a pasted list lived in memory only, so it was
   gone the next time the app opened.

   ONE SCREEN off Learn (nav `mylists`, #/mylists), drawn full screen with the frame's one X, like every other screen there.
   A list is a NAME and WORDS: typed, pasted (a line each, commas, a numbered list, "word - meaning" pairs, a spreadsheet's
   columns) or picked from Bee's own words in the List Builder. It is kept on the child where the Builder has always kept its
   lists, c.builtLists[key] = { label, ws, own, at, t, p }, so the Word Gym shows the same lists. `t` is what a test writes
   (word → [times spelled, right last time]), `p` the list's path; app3-shared.js reads, saves and paths a list (ownRead, ownSave,
   ownPath) for this screen, the test screen and the Word Gym's paste box.

   ONLY TWO THINGS (owner, 24 Dec 2026: "In my list there should be only two things. 10 word cards at a time to practice in swipe
   fashion and a spelling test of the 10 word. Then at 50 words mark a test of 50 again and at the end of the list a full mock
   spelling bee style test"). A list's page says which words are next and shows CARDS and TEST for those ten; when a test of fifty
   or the bee comes next it stands there alone. One honey button: on what comes now. A test moves the path on whatever the score.
   What is done stands in a quiet row and opens again; changing, seeing and removing a list are behind Edit. One list: My lists IS
   its page. Several: a row a list.
     CARDS are the day's swipe pile in look and hand (SB_SWIPE.lend), a word a card: how it sounds, what it means, a sentence, where
       it comes from. They pay nothing and write nothing but where the child stopped. They stand on nav `walk` (state.wkCards).
     TEST is the typing screen of the walk (app3-walk.js wkBuildPart). THE BEE is the Mock Spelling Bee (mockbee.js, mode { list }).

   A LIST NEVER TEACHES A WRONG SPELLING BY ACCIDENT. A word Bee cannot find — in the served words, then in the whole
   library, one letter chunk at a time — is named under the box: "Check the spelling", with the word it is a known slip for
   one tap away. The child's word is kept either way: a name or a new word is theirs to practise.
   A word a game here may not ask a child (kid-safe.js) is left out, and the screen says which. The list
   stays on the device: c.builtLists is not in the cloud's PROGRESS_KEYS, and a walk writes nothing about a word Bee has no
   card for into the word record that is.
   Guard: tests/my-lists.cjs. */

const ML_SHOW = 60;                       /* the form shows a very long list's first words; all of it is kept */
const mlIc = (n, s, w) => { try{ return iconSVG(n, s || 18, w); }catch(e){ return ''; } };
const mlBtn = (label, act, arg, ic, aria) => `<button class="sbs-btn" data-act="${act}"${arg != null ? ` data-arg="${escA(String(arg))}"` : ''}${aria ? ` aria-label="${escA(aria)}"` : ''}>${ic ? mlIc(ic) : ''}<span>${esc(label)}</span></button>`;
const mlGo = (label, act) => `<button class="sbs-go" data-act="${act}">${esc(label)}</button>`;
const mlWords = (n) => fmtN(n) + (n === 1 ? ' word' : ' words');

/* one tap on the shelf, one list on the page: the open one, or the only one there is */
const mlAll = (c) => { const B = (c && c.builtLists) || {}; return Object.keys(B).filter((k) => B[k] && Array.isArray(B[k].ws) && B[k].ws.length); };
const mlKey = (c) => { const A = mlAll(c); return A.includes(state.mlOpen) ? state.mlOpen : A.length === 1 ? A[0] : null; };
const mlSpan = (x) => (x.from === x.to ? 'Word ' + x.from : 'Words ' + x.from + ' to ' + x.to);
const mlIsHalf = (c, R) => (R.next.ws ? !!ownHalf(c, R.key, R.next.id) || (R.P.c && R.P.c.id === R.next.id && R.next.ws.findIndex((w) => nkey(w) === R.P.c.k) > 0) : false);

/* ------------------------------------------------------------------ the shelf: a row a list, the one last used on top */
function mlShelf(c, A){ const rows = A.map((k, i) => { const R = ownPath(c, k); return { k, i, R, at: Math.max(+R.P.u || 0, +R.L.at || 0) }; }).sort((a, b) => b.at - a.at || b.i - a.i);
  const say = (R) => { const N = R.next, go = mlIsHalf(c, R) ? 'Carry on: ' : 'Next: '; return N.kind === 't' ? go + mlSpan(N).toLowerCase() : N.kind === 'f' ? go + 'a test of ' + N.ws.length : N.kind === 'b' ? 'Next: the bee' : 'All done'; };
  return `<h1 class="sbs-h">My lists</h1>
    ${rows.map(({ k, R }) => `<button class="sbs-block ml-one" data-act="mlOpen" data-arg="${escA(k)}" data-list="${escA(k)}"><span class="sbs-bt"><b>${esc(R.L.label)}</b><span>${say(R)}</span></span>${R.next.kind === 'end' ? mlIc('check', 26, 2.8) : mlIc('arrow', 26, 2.6)}</button>`).join('')}
    <section class="sbs-list">${mlBtn('Make a new list', 'mlNew', null, 'plus')}</section>`; }

/* ------------------------------------------------------------------ a list's page: cards and a test */
const ML_PIC = {
  cards: '<svg class="ml-pic" viewBox="0 0 96 72" aria-hidden="true"><rect x="13" y="13" width="42" height="52" rx="9" fill="color-mix(in srgb,var(--s-ink) 16%,var(--s-surf))" transform="rotate(-13 34 39)"/><rect x="26" y="9" width="42" height="52" rx="9" fill="color-mix(in srgb,var(--s-ink) 34%,var(--s-surf))" transform="rotate(-3 47 35)"/><g transform="rotate(8 62 36)"><rect x="41" y="8" width="42" height="54" rx="9" fill="var(--s-acc)"/><path d="M50 27h24M50 37h24M50 47h14" stroke="var(--s-acc-ink)" stroke-width="4.6" stroke-linecap="round" fill="none"/></g></svg>',
  test: '<svg class="ml-pic" viewBox="0 0 96 72" aria-hidden="true"><path d="M13 15h8l10-8v26l-10-8h-8z" fill="var(--s-ink)" stroke="var(--s-ink)" stroke-width="3" stroke-linejoin="round"/><path d="M38 13.5a9 9 0 0 1 0 13M44 8.5a16 16 0 0 1 0 23" fill="none" stroke="var(--s-ink)" stroke-width="3.6" stroke-linecap="round"/><rect x="8" y="41" width="80" height="26" rx="9" fill="var(--s-surf2)" stroke="var(--s-ink)" stroke-width="3.4"/><path d="M18 58.5h9M32 58.5h9M46 58.5h9" stroke="var(--s-ink)" stroke-width="4" stroke-linecap="round"/><path d="M63 47.5v13" stroke="var(--s-accd)" stroke-width="4.4" stroke-linecap="round"/></svg>' };
/* one block: a picture, two lines, one button that fills it */
function mlDo(x){ return `<section class="sbs-block ml-do${x.on ? ' sbs-now' : ''}" data-do="${x.k}">${x.pic}<div class="sbs-bt"><b>${esc(x.t)}</b><span>${esc(x.s)}</span></div>
    <button class="${x.on ? 'sbs-go' : 'sbs-btn'}" data-act="${x.act}"${x.arg ? ` data-arg="${escA(x.arg)}"` : ''} aria-label="${escA(x.t + ': ' + x.go)}">${esc(x.go)}</button></section>`; }
/* its name, as big as its longest word lets it be */
const mlLen = (L) => Math.max(6, ...L.label.split(' ').map((x) => x.length));
const mlName = (L) => `<h1 class="sbs-h ml-name" style="--n:${mlLen(L)};--m:${L.label.length > 22 ? 32 : 44}px">${esc(L.label)}</h1>`;
function mlPage(c, k, many){ const R = ownPath(c, k), N = R.next, old = R.sets.concat(R.bigs).find((x) => x.id === state.mlSet) || null, X = old || N, n = X.ws ? X.ws.length : 0; let do_ = '', head = '';
  const half = X.ws && !!ownHalf(c, k, X.id);
  if(X.kind === 't'){ const at = !old && R.P.c && R.P.c.id === X.id ? X.ws.findIndex((w) => nkey(w) === R.P.c.k) : 0, seen = old ? state.mlSeen === X.id : X.seen, now = half || seen ? 'test' : 'cards';
    head = mlSpan(X); do_ = `<div class="ml-two">${mlDo({ k: 'cards', on: now === 'cards', pic: ML_PIC.cards, t: 'Cards', s: seen ? 'Seen. Look again any time' : 'Swipe, hear and learn ' + (n === 1 ? 'the word' : 'the words'), go: at > 0 ? 'Carry on' : seen ? 'Look again' : 'Start', act: 'mlCards', arg: X.id })}
      ${mlDo({ k: 'test', on: now === 'test', pic: ML_PIC.test, t: 'Test', s: n === 1 ? 'Hear it, then type it' : 'Hear each word and type it', go: half ? 'Carry on' : 'Start', act: 'mlTest', arg: X.id })}</div>`; }
  else if(X.kind === 'f'){ head = mlSpan(X); do_ = `<div class="ml-two one">${mlDo({ k: 'fifty', on: 1, pic: ML_PIC.test, t: 'Test of ' + n, s: half ? 'Go on from the word you stopped at' : 'All mixed up. Stop any time and carry on later', go: half ? 'Carry on' : 'Start', act: 'mlTest', arg: X.id })}</div>`; }
  else { const end = X.kind === 'end', won = end && R.bee && R.bee.won; head = end ? 'All done!' : 'The last one';
    do_ = `<div class="ml-two one">${mlDo({ k: 'bee', on: 1, pic: `<span class="ml-pic ml-mic" aria-hidden="true">${(() => { try{ return avatarSVG(won ? 'trophybee' : 'mic', 96); }catch(e){ return ''; } })()}</span>`, t: end ? (won ? 'You won the bee' : 'The bee is done') : 'The bee', s: end ? 'Go on stage again whenever you like' : 'A full Mock Spelling Bee, and your words come from this list', go: end ? 'Another bee' : 'Go on stage', act: 'mlBee', arg: k })}</div>`; }
  /* what is done, in the order it was done: a set or a fifty opens again */
  const pos = (x) => x.to + (x.kind === 'f' ? .5 : 0), done = R.sets.concat(R.bigs).sort((a, b) => pos(a) - pos(b));
  const chip = (x) => `<button class="sbs-chip ml-set" data-act="mlSet" data-arg="${x.id}" aria-pressed="${!!old && old.id === x.id}" aria-label="${escA((x.kind === 'f' ? 'Test of ' + x.n + ', w' : 'W') + mlSpan(x).slice(1) + ', ' + x.r + ' of ' + x.n + ' right. Open it again')}">${mlIc('check', 17, 2.8)}<span>${x.kind === 'f' ? 'Test of ' + x.ws.length : x.from === x.to ? x.from : x.from + ' to ' + x.to}</span></button>`;
  return `${many ? `<div class="ml-top">${mlBtn('All my lists', 'openMyLists', 'shelf', 'arrowLeft')}</div>` : ''}
    <div class="ml-head${mlLen(R.L) > 12 ? ' far' : ''}">${mlName(R.L)}<button class="sbs-btn ml-edit" data-act="mlSee" aria-label="${escA('Edit ' + R.L.label)}">${mlIc('pencil')}<span>Edit</span></button></div>
    <p class="ml-where"><b>${esc(head)}</b>${old ? `<span>${old.r} of ${old.n} right</span>` : ''}</p>
    ${do_}
    ${old ? `<section class="sbs-list">${mlBtn('Back to ' + (N.kind === 't' ? mlSpan(N).toLowerCase() : N.kind === 'f' ? 'the test of ' + N.ws.length : 'the bee'), 'mlSet', '', 'arrowLeft')}</section>` : ''}
    ${done.length ? `<section class="ml-done"><p class="sbs-tag">${mlWords(R.n)} tested</p><div class="sbs-chips">${done.map(chip).join('')}</div></section>` : ''}
    ${many ? '' : `<div class="ml-more">${mlBtn('Make a new list', 'mlNew', null, 'plus')}</div>`}`; }
/* behind Edit: its words to hear, changing it, removing it */
function mlTools(c, k){ const L = ownList(c, k), n = L.ws.length, chip = (w) => `<button class="sbs-chip" data-act="say" data-arg="${escA(w)}" aria-label="${escA('Hear ' + w)}">${mlIc('volume', 16)}<span>${esc(w)}</span></button>`;
  return `<div class="ml-top">${mlBtn('Back', 'mlSee', null, 'arrowLeft', 'Back to ' + L.label)}</div>
    ${mlName(L)}
    <section class="sbs-block ml-tools">${state.mlAsk === k
      ? `<p class="ml-ask">Remove “${esc(L.label)}”? The words you know stay known.</p><div class="ml-row">${mlBtn('Remove it', 'mlDrop', k)}${mlBtn('Keep it', 'mlKeep')}</div>`
      : `<div class="ml-row">${mlBtn('Change the name or words', 'mlEdit', k, 'pencil')}${mlBtn('Remove this list', 'mlAsk', k, 'close')}</div>`}</section>
    <section class="sbs-block ml-tools"><b>${mlWords(n)}</b><div class="sbs-chips">${L.ws.map(chip).join('')}</div></section>`; }

/* THE BEE takes its words from here (mockbee.js, mode { list }): Bee's record where there is one, the ones that slipped marked (2 last time, 1 before),
   a word that only its sound could tell from another told by that. What was spelled on the stage goes on the list's own record */
function mlStage(c, key){ const L = ownList(c, key), T = () => (L.t && typeof L.t === 'object' ? L.t : (L.t = {}));
  return { key, label: L.label, words: () => ownList(c, key) ? L.ws.map((w) => { const r = mlFind(c, w), k = nkey(w), t = own1(T(), k) ? T()[k] : null, twin = r ? [] : ownTwins(w).filter((x) => !ownNo(x, c)).slice(0, 2);
      return Object.assign({}, r || {}, { w, slip: t && !t[1] ? 2 : t && t[3] ? 1 : 0 }, r && !r.own ? {} : { n: 1 }, twin.length ? { d: 'It sounds like ' + twin.join(' and ') + ', and is spelled another way' } : {}); }) : [],
    done: (x) => { const R = ownPath(c, key); if(!R) return; const d = Math.floor(Date.now() / 864e5); R.P.bee = { d, won: x.won ? 1 : 0, place: x.place, right: x.right, of: x.of }; R.P.u = Date.now();
      x.mine.forEach((m) => { const k = nkey(m.w), was = own1(T(), k) ? T()[k] : [0, 0, 0, 0]; T()[k] = [(was[0] || 0) + (m.ok ? 1 : 0), m.ok ? 1 : 0, d, (was[3] || 0) + (m.ok ? 0 : 1)]; }); try{ save(); }catch(e){} } }; }

/* ------------------------------------------------------------------ the cards */
/* what Bee holds of a word, for this child: null = no card for it (the word and its sound stand alone), undefined = still looking */
const mlFind = (c, w) => { try{ const r = window.SB_WALK ? SB_WALK.find(w) : ownKnows(w); return r === undefined ? undefined : r && r.d && kidSafe(r, c) ? r : null; }catch(e){ return null; } };
const mlCan = () => state.nav === 'walk' && state.screen === 'app' && !!state.wkCards;
const mlCard = () => { const K = state.wkCards; return K && K.i < K.ws.length ? K.ws[K.i] : null; };
const mlHear = () => { const w = mlCard(); if(w) try{ say(w); }catch(e){} };
/* said when it arrives, once the last card has gone */
function mlSay(n){ const K = state.wkCards, at = K && K.i; setTimeout(() => { if(!mlCan() || state.wkCards !== K || K.i !== at || state.settingsOpen) return; if(document.querySelector('.sw-own .sw-top')) mlHear(); else if((n || 0) < 30) mlSay((n || 0) + 1); }, 340); }
/* the hand: SB_SWIPE does the pushing, this says what a push means */
const ML_HAND = { on: mlCan, can: (d) => { const K = state.wkCards; return d > 0 ? K.i < K.ws.length : K.i > 0; }, hear: mlHear, turn: (d) => { const K = state.wkCards; K.i += d > 0 ? 1 : -1; K.back = d < 0; mlKeepAt(K); render(); SB_SWIPE.focus(); if(K.i < K.ws.length) mlSay(); else try{ sfx('level'); }catch(e){} } };
/* where the child stopped, and that these ten were seen: the only things cards write */
function mlKeepAt(K){ const c = active(), R = ownPath(c, K.key); if(!R) return; const done = K.i >= K.ws.length; if(done) state.mlSeen = K.id;
  if(R.next.id === K.id){ if(done) ownOpen(c, K.key, K.id, 'seen'); R.P.c = done ? null : { id: K.id, k: nkey(K.ws[K.i]) }; try{ save(); }catch(e){} } }
function mlDeal(key, id, ws){ const c = active(), R = ownPath(c, key); if(!R || !ws.length) return; ownOpen(c, key, id); const at = R.P.c && R.P.c.id === id && R.next.id === id ? ws.findIndex((w) => nkey(w) === R.P.c.k) : 0;
  state.mlOpen = key; state.mlSeen = null; state.wkCards = { key, id, ws: ws.slice(), i: Math.max(0, at), back: false }; state.wkAsk = null; state.wkOwn = true; try{ voiceReady(ws); }catch(e){} set({ nav: 'walk', screen: 'app' }); mlTop(); mlSay(); if(window.SB_SWIPE) SB_SWIPE.focus(); }
let _mlFresh = '';
const ML_ART = ['word', 'story', 'sounds', 'usage', 'origin', 'hook'];
function mlDeck(){ const c = active(), K = state.wkCards; mlCss(); if(!window.SB_SWIPE || !scrReady('scrSwipe')){ lazyNeed('scrSwipe', render); return hiveLoader('shuffling the cards…'); }
  SB_SWIPE.css(); SB_SWIPE.lend(ML_HAND); Promise.resolve().then(SB_SWIPE.fit); if(!scrReady('words2')) lazyNeed('words2', render);
  const bg = `<img class="sbs-bg" src="app-art/map-${escA(SB_WALK.art(K.key))}.webp" alt="" loading="lazy">`, n = K.ws.length, w = mlCard(), left = n - K.i;
  if(!w) return `<div class="sw sw-own">${bg}<div class="sw-card sw-top sw-fin sw-in" role="region" aria-label="The end of the cards" data-live-prompt="That is all of them. Ready for the test?"><div class="sw-in-c"><span class="sw-bee" aria-hidden="true">${mascotSVG('excited')}</span>
      <h1 class="sw-h">${n === 1 ? 'That’s the word' : n === OWN_SET ? 'That’s all ten' : 'That’s all ' + n}</h1>${n <= OWN_SET ? `<div class="sbs-chips ml-all">${K.ws.map((x) => `<button class="sbs-chip" data-act="say" data-arg="${escA(x)}" aria-label="${escA('Hear ' + x)}">${esc(x)}</button>`).join('')}</div>` : ''}<p class="sw-b">${n === 1 ? 'Now hear it and type it.' : 'Now hear each one and type it.'}</p></div>
      <div class="sw-foot"><button class="sbs-btn" data-act="mlAgain">See them again</button><button class="sbs-go sw-next" data-act="mlTest" data-arg="${escA(K.id)}">Take the test</button></div></div></div>`;
  const r = mlFind(c, w), key = K.key + K.id + ':' + K.i, fresh = key !== _mlFresh; _mlFresh = key; const o = r && r.o && !/^\s*english\s*$/i.test(r.o) ? r.o : '';
  const long = /\s/.test(w) ? ' ml-long' : '';
  return `<div class="sw sw-own" data-live-prompt="${escA(w + (r ? ': ' + r.d : ''))}">${bg}${left > 2 ? '<div class="sw-card sw-under2" aria-hidden="true"></div>' : ''}${left > 1 ? '<div class="sw-card sw-under" aria-hidden="true"></div>' : ''}
    <div class="sw-card sw-top${fresh ? (K.back ? ' sw-back' : ' sw-in') : ''}" data-k="mine"><img class="sw-art" src="app-art/feed/${ML_ART[K.i % ML_ART.length]}.webp" alt="">
      <div class="sw-in-c"><p class="sw-w${long}">${esc(w)}</p>${r && r.p ? `<p class="sw-p">${esc(r.p)}</p>` : ''}${r ? `<p class="sw-b">${esc(mlCap(r.d))}</p>${r.s ? `<p class="sw-s">${esc(r.s)}</p>` : ''}${o ? `<p class="sw-tag">From ${esc(o)}</p>` : ''}` : ''}</div>
      <div class="sw-foot">${K.i ? `<button class="sbs-btn ml-prev1" data-act="mlBack" aria-label="The card before">${mlIc('arrowLeft', 24, 2.6)}</button>` : ''}<button class="sw-ear" data-act="swHear" aria-label="${escA('Hear ' + w)}">${mlIc('volume', 24, 2.2)}</button><button class="sbs-go sw-next" data-act="swNext">Next</button></div></div></div>`; }
const mlCap = (s) => { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
/* the pile's edge, in the frame's own row: a stroke a card */
function mlEdge(){ const K = state.wkCards; if(!K) return ''; const n = K.ws.length; return `<div class="sw-edge" role="progressbar" aria-label="Cards seen" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${Math.min(K.i, n)}">${K.ws.map((x, i) => `<i class="${i === K.i ? 'at' : i < K.i ? 'seen' : ''}"></i>`).join('')}</div>`; }

/* ------------------------------------------------------------------ making one */
/* the words of the box, read once a change; and the ones Bee cannot find, once the child has stopped typing them */
let _mlR = null, _mlK = '', _mlTimer = 0, _mlSlip = null;
function mlRead(c, text){ const k = childAge(c) + '|' + (scrReady('words2') ? 1 : 0) + '|' + text; if(_mlK !== k || !_mlR){ _mlR = ownRead(text, c); _mlK = k; } return _mlR; }
/* known slips → the word (the corpus's own recorded misspellings) */
function mlSlip(w){ if(!_mlSlip){ const m = _mlSlip = new Map(); wordDB().forEach((r, k) => { String(r.m || '').split(/[,;/]\s*/).forEach((x) => { x = nkey(x); if(x && !m.has(x)) m.set(x, k); }); }); } const k = nkey(w), n = /^(do|does|did|is|are|was|were|has|have|had|would|could|should)nt$/.exec(k);
  if(n) return n[1] + "n't"; return own1(OWN_FIX, k) ? OWN_FIX[k] : _mlSlip.get(k) || null; }
/* 1 found · 0 not in any of Bee's words · null still looking */
function mlKnown(w){ const k = nkey(w); if(ownKnows(w) || ownKnows(spellKey(w))) return 1;
  /* mum's, they're, didn't: the word before the ending is what can be wrong */
  if(/^(?:i|you|he|she|it|we|they|that|this|there|here|what|who|where|when|how|why|let|o)'(?:m|re|s|ve|d|ll|clock)$|n't$/.test(k)) return 1; const own = /^(.{2,})'s?$/.exec(k); if(own && own[1] !== k && ownKnows(own[1])) return 1; if(!scrReady('words2')) return null;
  if(Array.isArray(window.SB_FULL)) return 0; const a = fullFor(k.replace(/[^\p{L}].*$/u, '')) || null; return a ? (a.some((r) => nkey(r.w) === k || nkey(r.w) === spellKey(k)) ? 1 : 0) : (k.length < 2 ? 0 : null); }
function mlUnsure(c, ws){ const F = state.ml; if(!F || !F.calm) return [];
  /* a word with a capital is a name, unless it is a known slip or the whole list has them */
  const names = ws.some((w) => !/^\p{Lu}/u.test(w));
  return ws.filter((w) => !/[ -]/.test(w)).filter((w) => mlKnown(w) === 0 && (!names || !/^\p{Lu}/u.test(w) || mlSlip(w))).slice(0, 12); }
function mlForm(c, F, any){ const r = mlRead(c, F.text), un = mlUnsure(c, r.ws);
  const slip = (w) => { const to = mlSlip(w); return to ? mlBtn(w + ' → ' + to, 'mlFix', w + '|' + to, null, 'Change ' + w + ' to ' + to) : `<span class="ml-w">${esc(w)}</span>`; };
  return `<h1 class="sbs-h">${F.key ? 'Change it' : 'Make a list'}</h1>
    <section class="sbs-block ml-form">
      <label class="ml-l"><b>Name</b><input class="ml-in" data-inp="mlName" data-fkey="mlName" value="${escA(F.name)}" maxlength="${OWN_NAME}" placeholder="This week's words" autocomplete="off"></label>
      <label class="ml-l"><b>Words</b><textarea class="ml-in ml-ta" data-inp="mlText" data-fkey="mlText" rows="6" placeholder="silhouette&#10;bouquet&#10;rhythm" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false">${esc(F.text)}</textarea></label>
      <p class="sbs-tag">Type or paste them: a new line or a comma after each.</p>
      ${un.length ? `<div class="ml-note" data-ml-note="spell"><b>Check the spelling</b><div class="ml-row">${un.map(slip).join('')}</div></div>` : ''}
      ${r.no.length ? `<div class="ml-note" data-ml-note="out"><b>Left out</b><p class="sbs-tag">Bee does not practise ${esc(r.no.slice(0, 6).map((w) => '“' + (w.length > 16 ? w.slice(0, 14) + '…' : w) + '”').join(', '))}${r.no.length > 6 ? ' …' : ''}</p></div>` : ''}
      ${r.cut ? `<div class="ml-note" data-ml-note="cut"><b>A list holds ${OWN_MAX} words</b><p class="sbs-tag">Put the rest in another one.</p></div>` : ''}
      ${r.ws.length ? `<div class="ml-prev"><b>${mlWords(r.ws.length)}</b><p>${r.ws.slice(0, ML_SHOW).map((w) => `<span class="ml-w">${esc(w)}</span>`).join(' ')}${r.ws.length > ML_SHOW ? ' <span class="ml-w">…</span>' : ''}</p></div>` : ''}
      ${mlGo('Save my list', 'mlSave')}
    </section>
    <section class="sbs-list">${F.key ? '' : mlBtn('Pick from Bee’s words', 'mlPick', null, 'search')}${any ? mlBtn('Back to my lists', 'mlCancel', null, 'cards') : ''}</section>`; }

function viewMyLists(){ const c = active(); if(!c) return ''; mlCss(); state.mlBld = 0; ownOld(c);
  const A = mlAll(c), k = mlKey(c); if(!A.length && !state.ml) state.ml = { key: null, name: '', text: '', calm: 0 };
  if(state.ml) lazyNeed('words2');   /* the second half of Bee's words: a word there is not a misspelling */
  const face = state.ml ? 'form' : !k ? 'shelf' : state.mlSee ? 'edit' : 'page';
  return `<div class="sbs-page ml" data-ml="${face}">${face === 'form' ? mlForm(c, state.ml, A.length > 0) : face === 'shelf' ? mlShelf(c, A) : face === 'edit' ? mlTools(c, k) : mlPage(c, k, A.length > 1)}</div>`; }

function mlCss(){ if(document.getElementById('ml-css')) return; const st = document.createElement('style'); st.id = 'ml-css'; st.textContent = `
.ml{max-width:720px;width:100%;margin:0 auto;container-type:inline-size}
.ml-one{width:100%;min-height:84px;border:0;color:var(--s-ink);font:inherit;text-align:left;cursor:pointer}.ml-one b{font-size:21px}.ml-one svg{color:var(--s-muted)}
.ml-one:focus-visible,.ml-set:focus-visible{outline:3px solid var(--s-acc);outline-offset:2px}
.ml-top{display:flex;gap:10px;align-items:center}.ml-top .sbs-btn{min-height:46px;padding:0 15px;background:var(--s-surf)}
.ml-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.ml-head .ml-name{flex:1 1 auto;min-width:0}.ml-head .ml-edit{min-height:46px;padding:0 14px;background:var(--s-surf)}
.ml .ml-name{margin:0;font-size:clamp(19px,calc((100cqw - 100px) * 1.6 / var(--n)),var(--m));line-height:1.06;overflow-wrap:anywhere}
/* a very long word in the name has the whole row, and Edit the next one */
.ml-head.far{flex-wrap:wrap}.ml-head.far .ml-name{flex:1 1 100%}.ml .far .ml-name{font-size:clamp(16px,calc(100cqw * 1.5 / var(--n)),var(--m))}
@container (max-width:300px){.ml-tools{padding:16px 13px}.ml-tools .sbs-chip{padding:6px 12px;gap:6px}}.ml-tools .sbs-chip{white-space:normal}
@container (min-width:560px){.ml-head.far{flex-wrap:nowrap}.ml-head.far .ml-name{flex:1 1 auto}}
.ml-more{display:flex;margin-top:4px}.ml-more .sbs-btn{background:none;padding:0 10px 0 2px;color:var(--s-muted)}
.ml-where{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:-4px 0 0;font-size:24px;line-height:1.2;color:var(--s-ink)}.ml-where b{font-weight:800}.ml-where span{font-size:18px;color:var(--s-muted);font-weight:700}
.ml-two{display:grid;gap:14px;grid-template-columns:minmax(0,1fr)}
.ml-do{position:relative;flex-flow:column nowrap;align-items:stretch;gap:14px;padding:20px;border-radius:24px}.ml-do .sbs-bt{flex:1 1 auto;gap:4px}.ml-do .sbs-bt b{font-family:var(--s-display);font-weight:900;letter-spacing:-.02em;font-size:30px;line-height:1.05}.ml-do .sbs-bt span{font-size:17px;line-height:1.35;color:var(--s-ink)}
.ml-do .sbs-go,.ml-do .sbs-btn{min-height:60px;font-size:19px;font-weight:800}.ml-do .sbs-go::after,.ml-do .sbs-btn::after{content:'';position:absolute;inset:0;border-radius:24px}
.ml-pic{display:block;width:112px;height:84px;flex-shrink:0}.ml-mic{width:104px;height:104px}.ml-mic svg,.ml-mic img{width:100%;height:100%;border-radius:22px}
.ml-done{display:flex;flex-direction:column;gap:9px;margin-top:6px}.ml-set{min-height:46px;padding:0 14px;text-transform:none;font-variant-numeric:tabular-nums}.ml-set svg{color:var(--s-good)}.ml-set[aria-pressed="true"]{box-shadow:inset 0 0 0 3px var(--s-ink)}
.ml-tools{flex-flow:column nowrap;align-items:stretch;gap:14px;min-height:0}.ml-tools .ml-row .sbs-btn{flex:1 1 220px;min-height:52px}.ml-tools .sbs-chip{background:var(--s-surf2);text-transform:none;max-width:100%}.ml-tools .sbs-chip span{min-width:0;overflow-wrap:anywhere}
@container (max-width:520px){.ml-do{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:12px 16px;padding:18px}.ml-do .ml-pic{width:88px;height:66px}.ml-do .ml-mic{width:84px;height:84px}.ml-do>button{grid-column:1/-1}.ml-do .sbs-bt b{font-size:27px}}
@container (min-width:560px){.ml-two:not(.one){grid-template-columns:repeat(2,minmax(0,1fr))}.ml-two.one .ml-do{flex-flow:row wrap;align-items:center}.ml-two.one .ml-do .sbs-bt{flex:1 1 240px}.ml-two.one .ml-do>button{flex:1 1 100%}}
.sw-own .sw-w{text-transform:none}.sw-own .sw-w.ml-long{white-space:normal;text-wrap:balance}.sw-own .ml-prev1{padding:0 17px}.sw-own .sw-s{font-size:1em}.sw-own .sw-fin .sw-foot .sbs-btn{flex:1}.sw-own .ml-all{gap:7px}.sw-own .ml-all .sbs-chip{padding:0 14px;text-transform:none}.sw-snug .ml-all{display:none}
.ml-row{display:flex;flex-wrap:wrap;gap:8px}.ml-row .sbs-btn{flex:1 1 120px;max-width:100%}
.ml-ask{margin:0;font-size:17px;line-height:1.35;font-weight:700}
.ml-form{flex-flow:column nowrap;align-items:stretch;gap:14px}.ml-form>*{min-width:0;max-width:100%}
.ml-l{display:flex;flex-direction:column;gap:7px}.ml-l b{font-size:17px;line-height:1.2;font-weight:800}
.ml-in{width:100%;min-height:56px;padding:12px 16px;border:0;border-radius:14px;background:var(--s-surf2);color:var(--s-ink);font:600 18px/1.4 var(--s-text)}
.ml-ta{display:block;min-height:172px;resize:vertical;font:700 20px/1.5 var(--s-word);letter-spacing:.02em}
.ml-in::placeholder{color:var(--s-muted);opacity:1;font-weight:500}
.ml-in:focus,.ml-in:focus-visible{outline:3px solid var(--s-acc);outline-offset:2px}
.ml-note{display:flex;flex-direction:column;gap:8px;padding:13px 15px;border-radius:14px;background:var(--s-tint)}.ml-note b{font-size:16px;line-height:1.2}.ml-note .sbs-btn{flex:0 1 auto;background:var(--s-surf)}.ml-note .sbs-tag{color:var(--s-ink)}.ml-note .ml-w{align-self:center;font-weight:700}
.ml-prev b{font-size:17px}.ml-prev p{margin:5px 0 0;font-size:17px;line-height:1.55;color:var(--s-muted)}.ml-prev .ml-w{display:inline-block;margin-right:10px;color:var(--s-ink)}.ml-w{max-width:100%}
.ml-form .sbs-go{min-height:60px;font-size:19px}
`; document.head.appendChild(st); }

/* ------------------------------------------------------------------ actions */
const mlTop = () => { try{ window.scrollTo(0, 0); }catch(e){} };
const mlFocus = (k) => setTimeout(() => { try{ const e = document.querySelector('[data-fkey="' + k + '"]'); if(e && state.nav === 'mylists') e.focus(); }catch(e){} }, 0);
/* what comes next on a list's path, begun: its cards (or its test, when the cards were seen), the fifty, the bee; the page when it is all done */
function mlOn(k){ const c = active(), R = ownPath(c, k); if(!R) return; state.mlOpen = k; state.mlSet = null; const N = R.next;
  if(N.kind === 't' && !N.seen && !ownHalf(c, k, N.id)) mlDeal(k, N.id, N.ws); else if(N.ws) app.mlTest(N.id); else if(N.kind === 'b') app.mlBee(k); else app.openMyLists(); }
Object.assign(app, {
  /* 'shelf' is the shelf, a list's key is its page; with nothing said: back from a list's cards, test or bee to its page, from anywhere else the shelf (or
     the only list's page). A form half written is still there */
  openMyLists: (how) => { const c = active(), was = c && c.lwalk, back = state.nav === 'walk' || state.nav === 'mockbee' || state.nav === 'mylists'; state.mlAsk = null; state.mlSee = 0;
    if(how === 'shelf'){ state.ml = null; state.mlOpen = null; } else if(how && ownList(c, how)){ state.ml = null; state.mlOpen = how; } else if(!back) state.mlOpen = null; else if(!state.mlOpen && state.nav === 'walk' && was && was.part) state.mlOpen = was.list;
    if(how || !back) state.mlSet = null; state.wkCards = null; set({ nav: 'mylists', screen: 'app' }); mlTop(); },
  mlOpen: (k) => app.openMyLists(k),
  /* a set that is done, opened again; the same one or nothing: back to what is next */
  mlSet: (id) => { state.mlSeen = null; set({ mlSet: id && state.mlSet !== id ? id : null }); mlTop(); },
  mlCards: (id) => { const c = active(), k = mlKey(c), R = k && ownPath(c, k); if(!R) return; const X = R.next.id === id ? R.next : R.sets.concat(R.bigs).find((x) => x.id === id); if(X && X.ws) mlDeal(k, id, X.ws); },
  mlTest: (id) => { const c = active(), k = mlKey(c); if(!k) return; state.mlOpen = k; state.wkCards = null; state.wkAsk = 'list:' + k + '|' + id; set({ nav: 'walk', screen: 'app' }); mlTop(); },
  mlNext: (k) => mlOn(k),
  /* the words just missed: their cards, then a test of only those */
  mlMissed: (k) => { const W = SB_WALK.rec(active(), true); if(!W || W.list !== k) return; state.mlMiss = W.res.filter((r) => !r.ok).map((r) => r.w); mlDeal(k, 'm', state.mlMiss); },
  mlBack: () => SB_SWIPE.turn(-1),
  mlAgain: () => { const K = state.wkCards; if(!K) return; K.i = 0; K.back = false; render(); SB_SWIPE.focus(); mlSay(); },
  mlBee: (k) => { const c = active(), key = k || mlKey(c); if(!ownList(c, key)) return; state.mlOpen = key; state.mlSet = null; state.wkCards = null; lazyNeed('words2'); if(!window.SB_WALK) lazyNeed('scrWalk'); app.mbOpen({ list: mlStage(c, key) }); },
  mlNew: () => { set({ ml: { key: null, name: '', text: '', calm: 0 }, mlAsk: null }); mlTop(); },
  mlEdit: (k) => { const L = ownList(active(), k); if(!L) return; set({ ml: { key: k, name: L.label || '', text: L.ws.join('\n'), calm: 1 }, mlAsk: null }); mlTop(); },
  mlCancel: () => { set({ ml: null }); mlTop(); },
  mlName: (v) => { if(state.ml) state.ml.name = String(v || '').slice(0, OWN_NAME); },
  /* a word is looked up once the typing stops: half a word is not a misspelling */
  mlText: (v) => { const F = state.ml; if(!F) return; F.text = String(v || ''); F.calm = 0; render(); clearTimeout(_mlTimer);
    _mlTimer = setTimeout(() => { if(state.ml === F && state.nav === 'mylists'){ F.calm = 1; render(); } }, 900); },
  mlFix: (a) => { const F = state.ml, [w, to] = String(a || '').split('|'), from = nkey(w); if(!F || !to) return;
    F.text = F.text.split(/([^\p{L}'’-]+)/u).map((x) => (nkey(x) === from ? to : x)).join(''); render(); mlFocus('mlText'); },
  mlSave: () => { const c = active(), F = state.ml; if(!F) return; const r = ownRead(F.text, c);
    if(!r.ws.length){ flash(r.no.length ? 'Bee does not practise those words' : 'Type or paste some words first'); mlFocus('mlText'); return; }
    const key = ownSave(c, F.key, F.name, r.ws); state.ml = null; state.mlOpen = key; state.mlSet = null; state.mlSee = 0; _mlR = null;
    try{ sfx('win'); }catch(e){} set({ nav: 'mylists', screen: 'app' }); mlTop(); flash('“' + c.builtLists[key].label + '” is saved'); },
  mlSee: () => { set({ mlSee: state.mlSee ? 0 : 1, mlAsk: null }); mlTop(); },
  mlAsk: (k) => set({ mlAsk: k }),
  mlKeep: () => set({ mlAsk: null }),
  /* the list goes; what the child learned with it (their mastery, their misses, the level it earned in c.lists) stays */
  mlDrop: (k) => { const c = active(), L = (c.builtLists || {})[k]; if(!L || state.mlAsk !== k) return; delete c.builtLists[k]; if(c.pinnedLists) delete c.pinnedLists[k];
    if(c.activeList === k){ c.activeList = 'journey'; state.sessionListKey = null; } if(c.lwalk && c.lwalk.list === k) delete c.lwalk;
    save(); set({ mlAsk: null, mlOpen: null, mlSet: null, mlSee: 0 }); mlTop(); flash('“' + L.label + '” is removed'); },
  /* the List Builder; the frame's X and the list it makes both come back here */
  mlPick: () => { app.openBuilder(); set({ mlBld: 1 }); mlTop(); }
});
window.SB_LISTS = { cards: mlDeck, bar: mlEdge };
