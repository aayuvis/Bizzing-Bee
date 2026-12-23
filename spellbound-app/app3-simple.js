"use strict";
/* app3-simple.js — BEE SIMPLE: the same app, a simpler layout (23 Dec 2026).

   Owner: "create a sub app within bizzing bee that is more simplistic but uses all of bee's resources without creating
   new … it also simplifies the ui in terms of how kids learn spelling … then I can decide what to keep in current
   bizzing bee and what to change with the new layout learned from bizzingpath".

   WHAT IT IS. A second SHELL over the one app, not a second app: the same household, the same child, the same words,
   recordings, art, mastery, coins and Atlas. Anything a child does here counts in the full app, and the other way
   round. It is switched on by #/simple (store key `simple`, per device) and off from its Me tab; viewApp draws this
   shell instead of the family top bar while `state.simple` is on.

   HOW KIDS LEARN TO SPELL, AS FIVE TABS. Today (practise: Today's ten, the day's one session) · Learn (the Word Atlas's
   road as a numbered list: a stop's lesson, then its practice) · Review (the words that slipped, spelled again on a
   later day) · Explore (everything a child goes to because they want to) · Me (what is done, and what is theirs).

   EVERY PART OF THE FULL APP HAS A PLACE HERE (owner: "ensure there is a place to park assets that are critical, like the
   games and library … find where they fit"): the games, the Library, the books, My Feed, the Analogies and the word
   search on Explore; the painted map on Learn; the Word Gym on Review; homework on Today while some is set; avatars,
   medals and the Shop on Me. Explore is DRAWN FROM THE APP'S OWN LISTS (SB_PLAY_CARDS, LIB_DOORS), so a game or a Library
   tool added there is parked here the same day; the test walks the full app's tabs and fails on one with no door.

   SWIPE (touch) turns the tabs, and a lesson or a card deck, like pages; ← → do it from a keyboard; every swipe has a
   button that does the same.

   THE LOOK, FROM BIZZING PATH, MADE FOR CHILDREN. Solid blocks with no borders or shadows; ONE honey button per screen
   (the next step), everything else quiet; numbers lead their block; a screen never explains itself; a drill or a
   lesson fills the screen with one close button and no tabs (Path's lesson frame). Kept from Bee and NOT taken from
   Path: light and dusk looks (the family standard), Bizzy, painted art instead of photographs, and words always in
   lower case — a child learns a word's shape, and capitals hide it.

   NOTHING NEW UNDERNEATH. Every action here is an existing opener: app.openToday (today.js, scored exactly as Home's
   Today's ten), the Atlas's own trailUnit / trailChk (their locks hold), app.resumeDrill / goStep (family-shell's next
   step), app.openRevisions. The road is read through trail-home.js's SB_TRAIL_FRONT (the one copy of the frontier);
   the numbers are app3's own (weekProgress, homeDueWords, oneLevel, masteredCount). No word, clip or picture was made
   for it. Guard: tests/simple-layout.cjs. */

const SBS_LOOK = { light: 'light', white: 'light', dusk: 'dusk' };

/* ------------------------------------------------------------------ the road, read the Atlas's way */
function sbsRoad(c){
  const F = window.SB_TRAIL_FRONT && SB_TRAIL_FRONT(() => window.SB_TRAIL || window.SB_TRAIL_HOME);
  if(!F || !c) return null;
  const prev = state.trailCourse; state.trailCourse = 'honey';   /* the main course; the Advanced Rounds stay in the full app */
  try{
    const s = F.seq(c), rc = F.reachIn(c, s), fr = F.frontier(c), acts = F.actsOf('honey') || [];
    const nodes = s.map((n, k) => { const raw = n.kind === 'unit' ? String(n.u.title || '') : 'Checkpoint', cut = raw.indexOf(' — ');
      return { k, act: n.act, kind: n.kind, id: n.kind === 'unit' ? n.u.id : n.id,
        title: cut > 0 ? raw.slice(0, cut) : raw, sub: n.kind === 'chk' ? 'a mixed quiz' : (cut > 0 ? raw.slice(cut + 3) : ''),
        walked: F.passedNode(c, n), open: k <= rc, now: k === fr }; });
    return { nodes, acts, fr, rc };
  } catch(e){ return null; } finally { state.trailCourse = prev; } }
const sbsActName = (a) => String((a && a.title) || '').replace(/^Act [IVX]+ · /, '');

/* ------------------------------------------------------------------ the pieces */
const sbsIc = (n, s, w) => { try{ return iconSVG(n, s || 20, w); }catch(e){ return ''; } };
function sbsGo(label, act, arg, aria){
  return `<button class="sbs-go" data-act="${act}"${arg != null ? ` data-arg="${escA(String(arg))}"` : ''}${aria ? ` aria-label="${escA(aria)}"` : ''}>${esc(label)}</button>`; }
function sbsBtn(label, act, arg, ic){
  return `<button class="sbs-btn" data-act="${act}"${arg != null ? ` data-arg="${escA(String(arg))}"` : ''}>${ic ? sbsIc(ic, 18) : ''}<span>${esc(label)}</span></button>`; }
const sbsStat = (n, label) => `<div class="sbs-stat"><b>${esc(String(n))}</b><span>${esc(label)}</span></div>`;
const sbsArt = (act, dim) => `<img class="sbs-art${dim ? ' dim' : ''}" src="app-art/map-${escA(act)}.webp" alt="" loading="lazy">`;

/* ------------------------------------------------------------------ Today */
function sbsToday(c){
  const T = c.today && c.today.d === todayKey() ? c.today : null;
  const n = T ? (T.res || []).length : 0, ok = T ? (T.res || []).filter((x) => x.ok).length : 0, done = !!(T && T.done);
  const first = (() => { try{ return firstDay(c); }catch(e){ return false; } })();
  const nx = (() => { try{ return window.SB_NEXT_STEP ? SB_NEXT_STEP() : null; }catch(e){ return null; } })();
  const lv = oneLevel(c), due = homeDueWords(c).length, week = weekProgress(c).words;
  const walk = sbsHalf(c), half = !!walk || (() => { try{ return !!(window.SB_RESUME && SB_RESUME()); }catch(e){ return false; } })(), go = half ? 'Carry on' : 'Start';
  /* THE ONE NEXT STEP: Today's ten until it is done (not on day one — Home's rule: day one starts on the Atlas), then
     the next stop on the road. Whichever it is wears the honey button; the other is a quiet one. */
  const tenFirst = !first && !done;
  const ten = first
    ? `<section class="sbs-block"><div class="sbs-num">10</div><div class="sbs-bt"><b>Today's ten</b><span>Starts tomorrow</span></div></section>`
    : `<section class="sbs-block${tenFirst ? ' sbs-now' : ''}">
        <div class="sbs-num">${done ? ok : n ? n : 10}</div>
        <div class="sbs-bt"><b>Today's ten</b><span>${done ? 'spelled right today' : n ? 'words done' : 'words · about 5 min'}</span></div>
        ${done ? sbsBtn('See it', 'openToday') : tenFirst ? sbsGo(n ? 'Carry on' : 'Start', 'openToday', null, "Today's ten: " + (n ? 'carry on' : 'start')) : ''}</section>`;
  const nextStop = nx && nx.ready && !nx.allDone ? `<section class="sbs-block sbs-learn${tenFirst ? '' : ' sbs-now'}">
      ${sbsArt(nx.actId)}
      <div class="sbs-learn-t"><span class="sbs-tag">${walk ? 'You are half way through' : 'Up next to learn'}</span><b>${esc(walk ? walk.title : nx.title)}</b><span>${esc(sbsActName({ title: nx.act }))}</span></div>
      ${tenFirst ? sbsBtn(go, 'simpleGo') : sbsGo(go, 'simpleGo', null, go + ': ' + (walk ? walk.title : nx.title))}</section>` : '';
  return `<div class="sbs-page">
    <p class="sbs-tag">Hi, ${esc(c.name || 'speller')}</p>
    <h1 class="sbs-h">Today</h1>
    ${ten}${sbsHomework(c)}${nextStop}
    <section class="sbs-stats">${sbsStat(week, 'mastered this week')}${sbsStat(due, due === 1 ? 'word to revise' : 'words to revise')}${sbsStat(lv.level, 'your level')}</section>
  </div>`; }

/* homework a grown-up set, while any of it is open: the top bar carries this door in the full app, and there is no top bar here */
function sbsHomework(c){
  const open = ((c.hw && c.hw.items) || []).filter((x) => x && !x.done).length; if(!open) return '';
  return `<section class="sbs-list">${sbsBtn('My homework', 'openHomework', null, 'pencil')}</section>`; }

/* the quiz's region and its progress: a bar in the frame's own row, in place of the quiz's second Quit and its counter */
const sbsQuizAct = () => { const R = sbsRoad(active()), id = state.trailChk || state.trailUnit, n = R && R.nodes.find((x) => x.id === id); return (n && n.act) || 'meadow'; };
const sbsQuizBar = () => { const q = state.tq, n = (q.items || []).length || 1, i = q.over ? n : q.i; return `<div class="sbs-qbar" role="progressbar" aria-label="How far you are" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${i}"><i style="width:${Math.round(i / n * 100)}%"></i></div>`; };

/* ------------------------------------------------------------------ Learn: the road itself */
/* THE ROAD IS A ROAD (owner, 23 Dec 2026: "very intuitive for kids and easy to interact with"; "rewire"). It was a numbered
   list. Now the region's painting stands behind a path of honeycomb cells: gold and ticked where the child has walked, their
   own avatar on the cell they stand at, locked ahead. ONE tap on a cell walks that stop (app3-walk.js) — no page of
   choices between. Same nodes, same locks (sbsRoad). Names stand on solid cards, never on the painting. */
const SBS_STEP = 124;
const sbsHex = (cls, inner) => `<span class="sbs-hex ${cls}"><svg viewBox="0 0 76 86" aria-hidden="true"><path d="M38 6 70 24.5v37L38 80 6 61.5v-37z"/></svg><span class="sbs-hi">${inner}</span></span>`;
/* on the road a long name gives its first words ("Medical Suffixes", "neuro- / cardio- / osteo- …"); its walk opens with all of it */
const sbsRoadName = (t) => { let s = String(t || ''); const k = s.indexOf(': '); if(s.length > 30 && k > 13) s = s.slice(0, k); const L = s.split(' / '); return stopName(L.length > 3 ? L.slice(0, 3).join(' / ') + ' …' : s); };
/* a child's own words have their door beside the title, and it stays while the road scrolls (Learn opens at the stop they stand on) */
const sbsLearnHead = () => `<div class="sbs-hrow"><h1 class="sbs-h">Learn</h1>${sbsBtn('My lists', 'openMyLists', null, 'cards')}</div>`;
function sbsLearn(c){
  const R = sbsRoad(c);
  if(!R) return `<div class="sbs-page">${sbsLearnHead()}<section class="sbs-block"><div class="sbs-bt"><b>The road is still arriving</b></div></section></div>`;
  const here = (R.nodes[Math.min(R.fr, R.nodes.length - 1)] || {}).act;
  const sel = R.acts.some((a) => a.id === state.sRegion) ? state.sRegion : here;
  const act = R.acts.find((a) => a.id === sel) || R.acts[0] || {};
  const ns = R.nodes.filter((n) => n.act === act.id), half = sbsHalf(c);
  /* the path: from cell to cell, one on each side of the road, in the road's own 0–100 width */
  const X = (i) => (i % 2 ? 80 : 20), Y = (i) => SBS_STEP * (i + .5), H = SBS_STEP * ns.length;
  const line = (to) => ns.slice(0, to + 1).map((n, i) => i ? `C${X(i - 1)} ${Y(i - 1) + SBS_STEP * .62} ${X(i)} ${Y(i) - SBS_STEP * .62} ${X(i)} ${Y(i)}` : `M${X(0)} ${Y(0)}`).join(' ');
  let done = -1; ns.forEach((n, i) => { if((n.walked || n.now) && done === i - 1) done = i; });
  const rows = ns.map((n, i) => { const chk = n.kind === 'chk', name = sbsRoadName(n.title), side = i % 2 ? ' r' : '';
    const hex = n.now ? sbsHex('now', `<span class="sbs-hav">${(() => { try{ return avatarSVG(c.avatar, 46); }catch(e){ return ''; } })()}</span>`)
      : sbsHex(n.walked ? 'walked' : !n.open ? 'locked' : chk ? 'chk' : 'open', n.walked ? sbsIc('check', 30, 3) : !n.open ? sbsIc('lock', 24, 2.2) : chk ? sbsIc('flag', 26, 2.2) : `<b>${i + 1}</b>`);
    if(n.now){ const on = half && half.uid === n.id; return `<div class="sbs-row sbs-now${side}" data-k="${n.k}">
      <button class="sbs-cell" data-act="simpleStop" data-arg="${n.k}" tabindex="-1" aria-hidden="true">${hex}</button>
      <div class="sbs-name"><b>${esc(name)}</b>${sbsGo(on ? 'Carry on' : 'Start', 'simpleStop', n.k, (on ? 'Carry on: ' : 'Start: ') + name)}</div></div>`; }
    const say = name + (n.walked ? ' — walked. Walk it again' : !n.open ? ' — opens when the stop before it is walked' : '');
    return `<button class="sbs-row${side}${n.open ? '' : ' locked'}" data-act="simpleStop" data-arg="${n.k}" data-k="${n.k}"${n.open ? '' : ' aria-disabled="true"'} aria-label="${escA(say)}"><span class="sbs-cell">${hex}</span><span class="sbs-name"><b>${esc(name)}</b></span></button>`; }).join('');
  const regions = R.acts.map((a, i) => {
    const an = R.nodes.filter((n) => n.act === a.id), w = an.filter((n) => n.walked).length;
    const isHere = a.id === here, open = an.some((n) => n.open);
    const st = an.length && w === an.length ? 'Walked' : isHere ? 'You are here' : w ? w + (w === 1 ? ' stop walked' : ' stops walked') : open ? 'Open' : 'Ahead';
    return `<button class="sbs-region${a.id === sel ? ' on' : ''}" data-act="simpleRegion" data-arg="${escA(a.id)}" aria-pressed="${a.id === sel}">
      ${sbsArt(a.id, !open)}<span class="sbs-rt"><span class="sbs-rk">Region ${i + 1}</span><b>${esc(sbsActName(a))}</b><span>${esc(st)}</span></span></button>`; }).join('');
  if(state.sSpot !== false){ state.sSpot = false; Promise.resolve().then(sbsSpot); }
  return `<div class="sbs-page">
    ${sbsLearnHead()}
    <section class="sbs-road" aria-label="${escA('The road through ' + sbsActName(act))}" data-region="${escA(act.id || '')}">
      <div class="sbs-paint"><img src="app-art/map-${escA(act.id || 'meadow')}.webp" alt="" loading="lazy"></div>
      <p class="sbs-place"><b>${esc(sbsActName(act))}</b></p>
      <div class="sbs-path" style="height:${H}px"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path class="bed" d="${line(ns.length - 1)}"/>${done > 0 ? `<path class="gold" d="${line(done)}"/>` : ''}</svg>${rows}</div>
    </section>
    <h2 class="sbs-h2">Every region</h2>
    <section class="sbs-regions">${regions}</section>
    <section class="sbs-list">${sbsBtn('See the painted map', 'openTrail', null, 'flag')}</section>
  </div>`; }
/* a child who opens Learn sees the cell they stand on, wherever it is on the road */
function sbsSpot(){ try{ const e = document.querySelector('.sbs-row.sbs-now'); if(!e || state.nav !== 'simple' || state.sTab !== 'learn') return;
  const r = e.getBoundingClientRect(), h = window.innerHeight; if(r.top >= 80 && r.bottom <= h - 90) return; window.scrollTo(0, Math.max(0, window.scrollY + r.top - h * .38)); }catch(e){} }
/* a walk left half way */
const sbsHalf = (c) => { const w = c && c.walk; return w && !w.done && Array.isArray(w.steps) && w.i > 0 && Date.now() - (w.at || 0) < 14 * 864e5 ? w : null; };

/* ------------------------------------------------------------------ Review */
function sbsReview(c){
  const due = homeDueWords(c), DAY = 864e5, now = Date.now(), dueSet = new Set(due);
  const soon = (c.missed || []).filter((m) => m && m.w && m.ts && now - m.ts < DAY && !dueSet.has(nkey(m.w))).map((m) => nkey(m.w));
  const chip = (w) => `<button class="sbs-chip" data-act="say" data-arg="${escA(w)}" aria-label="${escA('Hear ' + w)}">${sbsIc('volume', 16)}<span>${esc(w)}</span></button>`;
  return `<div class="sbs-page">
    <h1 class="sbs-h">Review</h1>
    <section class="sbs-block${due.length ? ' sbs-now' : ''}">
      <div class="sbs-num">${due.length}</div>
      <div class="sbs-bt"><b>${due.length === 1 ? 'Word to revise' : 'Words to revise'}</b><span>${due.length ? 'missed on an earlier day' : 'nothing due today'}</span></div>
      ${due.length ? sbsGo('Revise', 'openRevisions', null, 'Revise ' + due.length + (due.length === 1 ? ' word' : ' words')) : ''}</section>
    ${due.length ? `<section class="sbs-chips">${due.slice(0, 30).map(chip).join('')}</section>` : ''}
    ${soon.length ? `<h2 class="sbs-h2">Back tomorrow</h2><section class="sbs-chips">${[...new Set(soon)].slice(0, 30).map(chip).join('')}</section>` : ''}
    <section class="sbs-list">${sbsBtn('More practice in the Word Gym', 'openCoach', null, 'pencil')}</section>
  </div>`; }

/* ------------------------------------------------------------------ Explore: the games, the Library and the rest, parked */
/* A tile is a door: the picture its full-app card wears, its name, one quiet word. A door that comes with the plan says
   so quietly (never a price); the tap is the full app's own, so its lock, gate or PIN stands. */
function sbsTile(o){
  const lock = !!o.lock, V = window.SB_ASSET_V ? '?v=' + window.SB_ASSET_V : '';
  const top = o.pic ? `<img src="${escA(o.pic.indexOf('?') < 0 ? o.pic + V : o.pic)}" alt="" loading="lazy">` : `<span class="sbs-face" style="background:${escA(o.grad || 'var(--s-surf2)')}">${o.face || ''}</span>`;
  const sub = lock ? 'Family plan' : o.sub || '';
  return `<button class="sbs-tile${lock ? ' locked' : ''}" data-act="${o.act}"${o.arg ? ` data-arg="${escA(o.arg)}"` : ''} data-door="${escA(o.k)}"${lock ? ` aria-label="${escA(o.name + ' — comes with the family plan')}"` : ''}>
    <span class="sbs-tp" aria-hidden="true">${top}</span><span class="sbs-tt"><b>${esc(o.name)}</b>${sub ? `<span>${lock ? sbsIc('lock', 14) : ''}${esc(sub)}</span>` : ''}</span></button>`; }
function sbsExplore(){
  const has = (f) => { try{ return !window.SB_ENT || SB_ENT.has(f); }catch(e){ return true; } };
  const games = playCardsShown().map((o) => { const pic = playCardPicture(o, false), live = playCardLive(o);
    return sbsTile({ k: o.k, name: playCardName(o.k), act: 'playCard', arg: o.k, sub: live ? o.tag : 'Coming', pic, grad: (PLAY_ART[o.k] || {}).grad, face: pic ? '' : playCardFace(o, 76, 64) }); }).join('');
  const lib = LIB_DOORS.map(([name, act, arg, art, plan]) => sbsTile({ k: 'lib-' + art, name, act, arg, pic: 'app-art/lib-' + art + '.webp', lock: !!plan && !has('trainTools') }));
  lib.push(sbsTile({ k: 'books', name: 'The Book Series', act: 'openBooks', pic: 'app-art/lib-books.webp', lock: !has('books') }));
  if(anlOpen()) lib.push(sbsTile({ k: 'analogy', name: 'Analogies', act: 'setNav', arg: 'analogy', pic: 'app-art/anl-ponds.webp' }));
  return `<div class="sbs-page">
    <h1 class="sbs-h">Explore</h1>
    <section class="sbs-list">${sbsBtn('Look up any word', 'openFinder', null, 'search')}${state.feedOff ? '' : sbsBtn('My Feed', 'setNav', 'feed', 'feed')}</section>
    <h2 class="sbs-h2">Games</h2>
    <section class="sbs-tiles" data-shelf="games">${games}</section>
    <h2 class="sbs-h2">Library</h2>
    <section class="sbs-tiles" data-shelf="library">${lib.join('')}</section>
  </div>`; }

/* ------------------------------------------------------------------ Me */
function sbsMe(c){
  const lv = oneLevel(c), kids = state.children || [];
  let stops = 0; try{ stops = window.SB_TRAIL_STOPS ? SB_TRAIL_STOPS(c) : 0; }catch(e){}
  const others = kids.map((k, i) => i === state.activeIdx ? '' : `<button class="sbs-btn" data-act="famSwitch" data-arg="${i}">${sbsIc('user', 18)}<span>${esc(k.name || 'Speller')}</span></button>`).join('');
  return `<div class="sbs-page">
    <h1 class="sbs-h">Me</h1>
    <section class="sbs-block sbs-me">
      <div class="sbs-av">${(() => { try{ return avatarSVG(c.avatar, 72); }catch(e){ return ''; } })()}</div>
      <div class="sbs-bt"><b>${esc(c.name || 'Speller')}</b><span>${esc(lv.label)}</span></div></section>
    <section class="sbs-stats">${sbsStat(masteredCount(), 'words mastered')}${sbsStat(stops, stops === 1 ? 'stop walked' : 'stops walked')}${sbsStat(c.coins || 0, 'coins')}</section>
    ${others ? `<h2 class="sbs-h2">Switch speller</h2><section class="sbs-list">${others}</section>` : ''}
    <h2 class="sbs-h2">My things</h2>
    <section class="sbs-list">
      ${sbsBtn('Avatars', 'drawer', 'collection', 'user')}
      ${sbsBtn('Medals', 'drawer', 'medals', 'medal')}
      ${sbsBtn('Shop', 'setNav', 'shop', 'shop')}
    </section>
    <h2 class="sbs-h2">Settings</h2>
    <section class="sbs-list">
      ${sbsBtn('Sound, look and comfort', 'openSettings', null, 'gear')}
      ${sbsBtn('Grown-ups', 'setNav', 'parent', 'lock')}
      ${sbsBtn('Use the full Bizzing Bee', 'simpleOff', null, 'home')}
    </section>
  </div>`; }

/* ------------------------------------------------------------------ the screen and the shell */
function viewSimple(){ const c = active(); if(!c) return '';
  const t = state.sTab;
  return t === 'learn' ? sbsLearn(c) : t === 'review' ? sbsReview(c) : t === 'explore' ? sbsExplore() : t === 'me' ? sbsMe(c) : sbsToday(c); }
/* viewApp hands every screen to this while Bee Simple is on. The five tabs' own screen (nav `simple`) gets the rail
   (desktop) and the bar (phone); ANY other screen — a drill, a lesson, the Atlas, revisions — fills the frame with
   one close button, as a Bizzing Path lesson does: no tab can be tapped by accident mid-word, and no tab label is on
   the page while a word is asked. */
/* the walk of a child's own list, and the List Builder opened from My lists: their X goes back to My lists */
const sbsOwn = () => (state.nav === 'walk' && (state.wkAsk ? /^list:/.test(state.wkAsk) : !!state.wkOwn)) || (state.nav === 'builder' && !!state.mlBld);
function viewSimpleShell(content, extra){
  sbsCss(); Promise.resolve().then(sbsFit);   /* after this render's HTML is in, before it is painted */
  clearTimeout(_sbsWarm); if(state.nav === 'simple') _sbsWarm = setTimeout(sbsWarm, 400);
  const S = state, tab = S.sTab || 'today', look = SBS_LOOK[S.mode] || 'light';
  const brand = `<span class="sbs-brand"><span class="sbs-logo">${(() => { try{ return mascotSVG('happy'); }catch(e){ return ''; } })()}</span><span><i>Bizzing</i> Bee</span></span>`;
  if(S.nav !== 'simple'){
    const back = sbsOwn() ? 'My lists' : (SIMPLE_TABS.find((x) => x[0] === tab) || SIMPLE_TABS[0])[1], close = 'Close — back to ' + back;
    const first = S.nav === 'firstword';   /* the first word owns the screen: no X (its own "Go straight to the lesson" is the way past) */
    const quiz = S.nav === 'trail' && S.trailView === 'quiz' && !!S.tq;   /* a stop's or a checkpoint's quiz wears the walk's clothes (.tq, trail.js viewQuiz) */
    return `<div class="sbs sbs-focus" data-sbs-look="${look}">${extra || ''}${SB_SHELL.demoBar()}
      ${first ? '' : `<div class="sbs-fbar"><button class="sbs-x" data-act="simpleBack" aria-label="${escA(S.nav === 'walk' && window.SB_WALK ? SB_WALK.clear(close, 'Exit') : close)}">${sbsIc('close', 22, 2.4)}</button>${S.nav === 'walk' && window.SB_WALK ? SB_WALK.bar() : quiz ? sbsQuizBar() : ''}</div>`}${quiz ? `<img class="sbs-bg" src="app-art/map-${escA(sbsQuizAct())}.webp" alt="" loading="lazy">` : ''}
      <div class="sb-content sbs-main sbs-mainf">${content}</div></div>`;
  }
  const tabs = SIMPLE_TABS.map(([k, l, ic]) => `<button class="sbs-tab" data-act="simpleTab" data-arg="${k}" aria-current="${k === tab ? 'page' : 'false'}">${sbsIc(ic, 22, k === tab ? 2.4 : 2)}<span>${l}</span></button>`).join('');
  return `<div class="sbs" data-sbs-look="${look}">${extra || ''}${SB_SHELL.demoBar()}
    <aside class="sbs-rail">${brand}<nav class="sbs-tabs" aria-label="Primary">${tabs}</nav></aside>
    <div class="sbs-top">${brand}</div>
    <div class="sb-content sbs-main" data-swipe="simple">${content}</div>
    <nav class="sbs-bar" aria-label="Primary">${tabs}</nav></div>`; }

function sbsCss(){ if(document.getElementById('sbs-css')) return; const st = document.createElement('style'); st.id = 'sbs-css'; st.textContent = `
.sbs{--s-bg:#F4F5F7;--s-rail:#FFFFFF;--s-surf:#FFFFFF;--s-surf2:#E9ECF0;--s-ink:#15171B;--s-muted:#596170;--s-acc:#F5B01A;--s-acc-ink:#15171B;--s-tint:#FFF3D2;--s-good:#1F8A4C;
  --s-text:'Hanken Grotesk',system-ui,sans-serif;--s-display:var(--s-text);--s-word:var(--s-text);--display:var(--s-display);
  position:relative;z-index:1;min-height:100dvh;background:var(--s-bg);color:var(--s-ink);font-family:var(--s-text);font-size:17px;line-height:1.5}
.sbs[data-sbs-look="dusk"]{--s-bg:#0B0D10;--s-rail:#000000;--s-surf:#15181D;--s-surf2:#1F232A;--s-ink:#F4F5F6;--s-muted:#A6ADB8;--s-acc:#FFC233;--s-acc-ink:#0B0D10;--s-tint:#2A2310;--s-good:#5BD08A}
/* THE FONTS: one family in three roles, so a child sees one a, one g and one l everywhere — titles and numbers (Hanken 900,
   set tight), text (400–800), spelled words (700, open spacing). Sono stays for the miss panel's letter-by-letter compare,
   where equal widths line the letters up. The easy-to-read font (Settings) wins over all three, as in the full app. */
:root[data-font="easy"] .sbs{--s-text:var(--body)}
.sbs *{box-sizing:border-box}
.sbs .sbs-main{max-width:1000px;margin:0 auto;padding:20px 20px 110px}
.sbs-page{display:flex;flex-direction:column;gap:14px}
.sbs-h{margin:2px 0 6px;font-family:var(--s-display);font-weight:900;letter-spacing:-.03em;font-size:clamp(40px,10vw,60px);line-height:1;color:var(--s-ink)}
.sbs-hrow{position:sticky;top:0;z-index:6;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:-8px 0;padding:8px 0;background:var(--s-bg)}.sbs-hrow .sbs-h{margin:0}.sbs-hrow .sbs-btn{flex:0 1 auto;min-width:0;background:var(--s-surf)}@media (max-width:380px){.sbs-hrow{gap:8px}.sbs-hrow .sbs-btn{padding:0 12px;gap:7px}}
.sbs-h2{margin:18px 0 0;font-family:var(--s-display);font-weight:900;letter-spacing:-.03em;font-size:26px;line-height:1.05;color:var(--s-ink)}
.sbs-tag{margin:0;font-size:15px;line-height:1.3;font-weight:700;color:var(--s-muted)}
.sbs-block{display:flex;align-items:center;gap:16px;padding:18px 20px;border-radius:18px;background:var(--s-surf);min-height:96px}
.sbs-block.sbs-now{background:var(--s-tint)}
.sbs-num{font-family:var(--s-display);font-weight:900;letter-spacing:-.03em;font-size:56px;line-height:.9;min-width:1.2em;color:var(--s-ink)}
.sbs-now .sbs-num{color:var(--s-ink)}
.sbs-bt{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}.sbs-bt b{font-size:20px;line-height:1.2}.sbs-bt span{color:var(--s-muted);font-size:15px}
.sbs-go{flex-shrink:0;min-height:52px;padding:0 26px;border:0;border-radius:14px;background:var(--s-acc);color:var(--s-acc-ink);font:800 17px/1 var(--s-text);cursor:pointer}
.sbs-go:focus-visible,.sbs-btn:focus-visible,.sbs-tab:focus-visible,.sbs-region:focus-visible,.sbs-chip:focus-visible,.sbs-tile:focus-visible,.sbs-x:focus-visible,.sbs .td-tool:focus-visible,.sbs .td-check:focus-visible,.sbs .td-next:focus-visible{outline:3px solid var(--s-acc);outline-offset:2px}
.sbs-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex-shrink:0;min-height:48px;padding:0 18px;border:0;border-radius:14px;background:var(--s-surf2);color:var(--s-ink);font:700 16px/1.1 var(--s-text);cursor:pointer}
.sbs-learn{padding:0;overflow:hidden;align-items:stretch;min-height:132px}
.sbs-learn .sbs-art{width:38%;max-width:260px;object-fit:cover;flex-shrink:0}
.sbs-learn-t{display:flex;flex-direction:column;justify-content:center;gap:3px;flex:1;min-width:0;padding:16px 0}.sbs-learn-t b{font-size:21px;line-height:1.2}.sbs-learn-t>span:last-child{color:var(--s-muted);font-size:15px}
.sbs-learn>.sbs-go,.sbs-learn>.sbs-btn{align-self:center;margin-right:18px}
.sbs-stats{display:flex;flex-wrap:wrap;gap:10px}.sbs-stats>*{flex:1 1 86px}
.sbs-stat{display:flex;flex-direction:column;gap:2px;padding:16px;border-radius:18px;background:var(--s-surf)}
.sbs-stat b{font-family:var(--s-display);font-weight:900;letter-spacing:-.03em;font-size:44px;line-height:1}.sbs-stat span{color:var(--s-muted);font-size:15px;line-height:1.3}
.sbs-road{position:relative;border-radius:26px;background:var(--s-surf2);overflow:clip}
.sbs-paint{position:absolute;inset:0}.sbs-paint img{position:sticky;top:0;display:block;width:100%;height:min(100%,100vh);height:min(100%,100lvh);object-fit:cover}
.sbs[data-sbs-look="dusk"] .sbs-paint img{filter:brightness(.55) saturate(.9)}
.sbs-place{position:relative;display:flex;justify-content:center;margin:0;padding:18px 16px 4px}.sbs-place b{max-width:100%;padding:9px 18px;border-radius:14px;background:var(--s-surf);font-family:var(--s-display);font-weight:900;letter-spacing:-.02em;font-size:21px;line-height:1.15;text-align:center}
.sbs-path{container-type:inline-size;position:relative;max-width:560px;margin:0 auto 14px}.sbs-path>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.sbs-path path{fill:none;stroke-linecap:round;vector-effect:non-scaling-stroke}.sbs-path .bed{stroke:#fff;stroke-opacity:.82;stroke-width:15}.sbs[data-sbs-look="dusk"] .sbs-path .bed{stroke:#2A2E37;stroke-opacity:.9}.sbs-path .gold{stroke:var(--s-acc);stroke-width:9}
.sbs-row{position:relative;display:flex;align-items:center;gap:8px;width:100%;height:124px;padding:0 10px 0 calc(20% - 42px);border:0;background:none;color:var(--s-ink);font:inherit;text-align:left;cursor:pointer}
.sbs-row.r{flex-direction:row-reverse;padding:0 calc(20% - 42px) 0 10px;text-align:right}
.sbs-cell{flex-shrink:0;display:block;padding:0;border:0;background:none;color:inherit;cursor:pointer}
.sbs-hex{position:relative;display:block;width:84px;height:95px}.sbs-hex svg{display:block;width:100%;height:100%}.sbs-hex>svg path{fill:var(--s-surf);stroke:var(--s-surf);stroke-width:9;stroke-linejoin:round;vector-effect:none}
.sbs-hi{position:absolute;inset:0;display:grid;place-items:center;color:var(--s-ink)}.sbs-hi svg{width:auto;height:auto}.sbs-hi b{font-family:var(--s-display);font-weight:900;letter-spacing:-.03em;font-size:30px;line-height:1}
.sbs-hex.walked>svg path{fill:#F5B01A;stroke:#F5B01A}.sbs-hex.walked .sbs-hi{color:#3A2100}
.sbs-hex.chk>svg path{fill:#4A35B8;stroke:#4A35B8}.sbs-hex.chk .sbs-hi{color:#fff}
.sbs-hex.locked>svg path{fill:#D9DDE4;stroke:#D9DDE4}.sbs-hex.locked .sbs-hi{color:#5A6270}.sbs[data-sbs-look="dusk"] .sbs-hex.locked>svg path{fill:#2A2E37;stroke:#2A2E37}.sbs[data-sbs-look="dusk"] .sbs-hex.locked .sbs-hi{color:#A6ADB8}
.sbs-hex.now{width:94px;height:106px}.sbs-now .sbs-cell{margin:0 -5px}.sbs-hex.now>svg path{fill:var(--s-surf);stroke:var(--s-acc)}.sbs-hav{display:grid;place-items:center;width:54px;height:54px;border-radius:50%;overflow:hidden}.sbs-hav svg,.sbs-hav img{width:100%;height:100%}
.sbs-name{display:block;min-width:0;padding:9px 14px;border-radius:14px;background:var(--s-surf)}.sbs-name b{display:block;text-wrap:balance;font-size:17px;line-height:1.2;font-weight:800}
@container (max-width:290px){.sbs-row:not(.sbs-now) .sbs-name{padding:8px 9px}}
.sbs-row.locked{cursor:default}.sbs-row.locked .sbs-name{background:color-mix(in srgb,var(--s-surf) 88%,var(--s-surf2))}.sbs-row.locked .sbs-name b{color:var(--s-muted);font-weight:700}
.sbs-row.sbs-now{cursor:default;z-index:2}.sbs-row.sbs-now .sbs-name{display:flex;flex-direction:column;gap:9px;padding:12px 12px 12px;border-radius:18px;text-align:left;box-shadow:0 6px 20px rgba(20,14,40,.18)}.sbs-row.sbs-now .sbs-name b{font-size:19px}
.sbs-row.sbs-now .sbs-go{min-height:50px;padding:0 24px}
.sbs-row:focus-visible{outline:none}.sbs-row:focus-visible .sbs-name{outline:3px solid var(--s-acc);outline-offset:3px}
@media (min-width:700px){.sbs-name b{font-size:19px}.sbs-row.sbs-now .sbs-name b{font-size:22px}}
@media (prefers-reduced-motion:no-preference){:root:not([data-motion="off"]) .sbs-hex.now{animation:sbs-hop 2.4s ease-in-out infinite}}@keyframes sbs-hop{50%{transform:translateY(-6px)}}
.sbs-regions{display:grid;grid-template-columns:1fr;gap:10px}
.sbs-region{position:relative;display:flex;align-items:center;gap:14px;min-height:92px;padding:0 16px 0 0;border:0;border-radius:18px;overflow:hidden;background:var(--s-surf);color:var(--s-ink);text-align:left;font:inherit;cursor:pointer}
.sbs-region.on{box-shadow:inset 0 0 0 3px var(--s-acc)}
.sbs-region .sbs-art{width:34%;min-width:84px;max-width:150px;align-self:stretch;height:auto;object-fit:cover;flex-shrink:0}
.sbs-art.dim{filter:saturate(.45) brightness(.86)}
.sbs-rt{display:flex;flex-direction:column;gap:1px;min-width:0;padding:12px 0}.sbs-rt b{font-size:18px;line-height:1.2}.sbs-rt span{font-size:15px;color:var(--s-muted)}.sbs-rt .sbs-rk{font-weight:700}
.sbs-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media (min-width:600px){.sbs-tiles{grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}}
.sbs-tile{display:flex;flex-direction:column;padding:0;border:0;border-radius:18px;overflow:hidden;background:var(--s-surf);color:var(--s-ink);text-align:left;font:inherit;cursor:pointer}
.sbs-tp{display:block;width:100%;aspect-ratio:16/9;background:var(--s-surf2);overflow:hidden}.sbs-tp img{display:block;width:100%;height:100%;object-fit:cover}
.sbs-tp{position:relative}.sbs-face{position:absolute;inset:0;display:grid;place-items:center}.sbs-tp .sbs-face img{position:absolute;inset:6px 0;height:calc(100% - 12px);object-fit:contain}.sbs-tile.locked .sbs-tp{filter:saturate(.45) brightness(.86)}
.sbs-tt{display:flex;flex-direction:column;gap:2px;padding:11px 12px 13px}.sbs-tt b{font-size:16px;line-height:1.2;font-weight:800}
.sbs-tt span{display:flex;align-items:center;gap:5px;color:var(--s-muted);font-size:14px;line-height:1.3}
.sbs-chips{display:flex;flex-wrap:wrap;gap:8px}
.sbs-chip{display:inline-flex;align-items:center;gap:7px;min-height:46px;padding:0 16px;border:0;border-radius:999px;background:var(--s-surf);color:var(--s-ink);font:700 17px/1 var(--s-text);text-transform:lowercase;cursor:pointer}
.sbs-list{display:flex;flex-direction:column;gap:8px}.sbs-list .sbs-btn{justify-content:flex-start;min-height:56px;background:var(--s-surf)}
.sbs-me .sbs-av{width:72px;height:72px;flex-shrink:0;border-radius:50%;overflow:hidden;background:var(--s-surf2);display:grid;place-items:center}
.sbs-me .sbs-av svg,.sbs-me .sbs-av img{width:100%;height:100%}
.sbs-brand{display:flex;align-items:center;gap:10px;font-family:var(--s-display);font-weight:900;letter-spacing:-.03em;font-size:22px;line-height:1;color:var(--s-ink)}
.sbs-brand i{font-style:normal;color:var(--s-ink)}.sbs-brand>span:last-child{white-space:nowrap}
.sbs-logo{display:block;width:32px;height:36px;flex-shrink:0}.sbs-logo svg{width:100%;height:100%}
.sbs-top{display:none}
.sbs-rail{display:none}
.sbs-bar{position:fixed;left:0;right:0;bottom:0;z-index:30;display:flex;padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:var(--s-rail);box-shadow:0 -1px 0 var(--s-surf2)}
.sbs-tab{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px;border:0;border-radius:12px;background:transparent;color:var(--s-muted);font:700 13px/1.1 var(--s-text);cursor:pointer}
.sbs-tab[aria-current="page"]{color:var(--s-ink)}
.sbs-tab[aria-current="page"] svg{color:var(--s-acc)}
.sbs[data-sbs-look="light"] .sbs-tab[aria-current="page"] svg{color:#B57900}
.sbs-bg{position:fixed;inset:0;width:100%;height:100%;object-fit:cover;z-index:0;pointer-events:none}.sbs[data-sbs-look="dusk"] .sbs-bg{filter:brightness(.55) saturate(.9)}
.sbs-qbar{flex:1;height:14px;max-width:420px;margin:0 auto;border-radius:999px;background:color-mix(in srgb,var(--s-muted) 30%,transparent);overflow:hidden}.sbs-qbar i{display:block;height:100%;border-radius:999px;background:var(--s-acc);transition:width .3s}
.sbs .tq{--bg2:var(--s-surf);--surface:var(--s-surf2);--surface2:var(--s-surf2);--text:var(--s-ink);--muted:var(--s-muted);--good:var(--s-good);--accent:#4A35B8;--chip:var(--s-surf);--line:transparent;--display:var(--s-display);position:relative;z-index:1;max-width:620px!important;padding-top:20px;color:var(--s-ink);font-family:var(--s-text)}
.sbs[data-sbs-look="dusk"] .tq{--accent:#6B55DA}
.sbs .tq .tq-top,.sbs .tq .tq-keys{display:none!important}
.sbs .tq .tq-card{border-radius:26px!important;padding:26px 22px!important;box-shadow:none!important}
.sbs .tq .tq-kind{font-family:var(--s-text)!important;font-size:21px!important;letter-spacing:0!important;text-transform:none!important;font-weight:800!important;color:var(--s-ink)!important;margin-bottom:16px!important}
.sbs .tq .tq-say{min-height:64px;padding:0 28px!important;font-size:19px!important;box-shadow:none!important}.sbs .tq .tq-d{font-size:18px!important;line-height:1.4;font-weight:500!important;color:var(--s-ink)!important;margin:18px 0 6px!important}
.sbs .tq .tq-in{max-width:none!important;min-height:72px;font-family:var(--s-word);font-size:30px!important;font-weight:700!important;border-radius:16px!important;border-color:transparent!important}.sbs .tq .tq-in:focus{box-shadow:0 0 0 3px var(--s-acc)}
.sbs .tq .tq-in::placeholder{font-size:19px;letter-spacing:.02em}
.sbs .tq .tq-q{font-size:20px!important;line-height:1.35!important;font-weight:700!important}.sbs .tq .tq-opt{min-height:60px;padding:14px 16px!important;border-radius:16px!important;align-items:center!important;font-size:17px!important}
.sbs .tq .tq-go{width:100%;min-height:60px;border-radius:16px!important;background:var(--s-acc)!important;color:var(--s-acc-ink)!important;border:0!important;font-size:19px!important;font-weight:800!important;box-shadow:none!important}
.sbs .tq-over button{min-height:56px;font-size:17px!important}.sbs .tq-over h2{font-size:28px!important}.sbs .tq-over p{font-size:17px!important;line-height:1.4}
.sbs .fw-card{margin:max(24px,9dvh) auto 0!important;padding:28px 22px!important;border-radius:26px!important;box-shadow:none!important;background:var(--s-surf)!important}
.sbs .fw-card h1{font-family:var(--s-display)!important;font-weight:900;letter-spacing:-.03em;font-size:34px!important;line-height:1.05}
.sbs .fw-say{background:var(--s-surf2)!important;color:var(--s-ink)!important}.sbs .fw-row{flex-direction:column;gap:12px!important}
.sbs .fw-in{width:100%!important;min-height:72px;border:0!important;border-radius:16px!important;background:var(--s-surf2)!important;color:var(--s-ink)!important;font-family:var(--s-word);font-size:30px!important;font-weight:700;letter-spacing:.06em}
.sbs .fw-in:focus,.sbs .fw-in:focus-visible{outline:3px solid var(--s-acc)!important;outline-offset:2px}
.sbs .fw-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:60px!important;border-radius:16px!important;background:var(--s-acc)!important;color:var(--s-acc-ink)!important;font-size:19px!important;box-shadow:none!important}.sbs .fw-skip{font-size:16px!important;color:var(--s-muted)!important}
.sbs-focus .sbs-fbar{position:sticky;top:0;z-index:30;display:flex;align-items:center;padding:10px 14px;background:color-mix(in srgb,var(--s-bg) 88%,transparent);backdrop-filter:blur(8px)}
.sbs-x{width:48px;height:48px;display:grid;place-items:center;border:0;border-radius:50%;background:var(--s-surf2);color:var(--s-ink);cursor:pointer}
.sbs .sbs-mainf{padding-top:4px;padding-bottom:40px}
.sbs .fw-in::placeholder{font-size:19px;letter-spacing:.02em}
/* ?demo's label (family-shell demoBar): one short line above everything. In the desktop grid it spans both columns — left to
   itself it took the rail's column and squeezed the page into a strip */
.sbs>.sb-demo-bar{position:relative;z-index:31;grid-column:1/-1;min-height:44px;padding:0 14px;gap:0 10px;background:var(--s-tint);color:var(--s-ink);font-size:13px}
.sbs>.sb-demo-bar .sb-demo-x{display:none}.sbs>.sb-demo-bar b{letter-spacing:0;text-transform:none}.sbs>.sb-demo-bar a{display:inline-flex;align-items:center;justify-content:center;min-width:52px;min-height:44px}
/* the X already closes to the tab: a pill back to a full-app front page (Home, Play, the Library) would be a second way to the same place */
.sbs-mainf [data-act="goHome"][aria-label^="Back to"],.sbs-mainf [data-act="openGames"][aria-label^="Back to"],.sbs-mainf [data-act="setNav"][data-arg="explore"][aria-label^="Back to"]{display:none!important}
.sbs-main[data-swipe]{touch-action:pan-y pinch-zoom;overflow-x:clip}
/* a finger sliding right on a page that cannot scroll sideways is the browser's Back on a touch-screen laptop: it threw a child out of a word */
html:has(.sbs-focus){overscroll-behavior-x:none}
@media (prefers-reduced-motion:no-preference){:root:not([data-motion="off"]) .sbs-in-r{animation:sbs-r .18s ease-out}:root:not([data-motion="off"]) .sbs-in-l{animation:sbs-l .18s ease-out}}
@keyframes sbs-r{from{transform:translateX(32px);opacity:.3}}@keyframes sbs-l{from{transform:translateX(-32px);opacity:.3}}
@media (max-width:560px){.sbs-block{flex-wrap:wrap}.sbs-block>.sbs-go,.sbs-block>.sbs-btn{width:100%}
  .sbs-learn{flex-direction:column;gap:0}.sbs-learn .sbs-art{width:100%;max-width:none;height:112px}.sbs-learn-t{padding:14px 18px 12px}
  .sbs-block.sbs-learn>.sbs-go,.sbs-block.sbs-learn>.sbs-btn{width:auto;align-self:stretch;margin:0 18px 18px}.sbs-stat{padding:12px}.sbs-stat b{font-size:36px}.sbs-stat span{font-size:14px}}
/* Today's ten inside the frame: today.js draws it, unchanged; only its look is the simple one. The X is its way out, so its own
   back pill and head step aside; the pips are the progress bar; the check is the one honey button. */
.sbs .td-page .sb-phead,.sbs .td-page .sb-phead+p{display:none!important}
.sbs .td-pips{gap:6px;margin:6px 0 16px}.sbs .td-pips i{height:10px;border:0;background:var(--s-surf2)}.sbs .td-pips i.now{background:var(--s-acc)}.sbs .td-pips i.ok{background:var(--s-good)}
.sbs .td-card,.sbs .td-fin{border:0;box-shadow:none;border-radius:20px;background:var(--s-surf);padding:22px 20px}.sbs .td-card::before,.sbs .td-card::after,.sbs .td-fin::before,.sbs .td-fin::after{display:none}
.sbs .td-meta{color:var(--s-muted);font-size:15px}.sbs .td-due{background:var(--s-tint);color:var(--s-ink)}
.sbs .td-tool{border:0;border-radius:14px;background:var(--s-surf2);color:var(--s-ink);min-height:48px}
.sbs .td-mean{font-size:17px;color:var(--s-ink);margin:4px 0 16px}
.sbs .td-in{min-height:64px;border:0;border-radius:16px;background:var(--s-surf2);color:var(--s-ink);font-family:var(--s-word);font-weight:700;font-size:30px;letter-spacing:.06em}
.sbs .td-check kbd,.sbs .td-next kbd,.sbs .td-tool kbd{font-family:var(--s-text)}@media (hover:none),(max-width:560px){.sbs .td-page kbd{display:none}}
.sbs .td-in:focus,.sbs .td-in:focus-visible{outline:3px solid var(--s-acc)!important;outline-offset:2px;box-shadow:none!important}
.sbs .td-check,.sbs .td-next{min-height:60px;border:0;border-radius:16px;background:var(--s-acc);color:var(--s-acc-ink);font-size:17px}
.sbs .td-yes{min-height:60px;border-radius:16px;font-size:18px}
.sbs .sb-miss{border:0!important;border-radius:16px!important;background:var(--s-surf2)!important}.sbs .sb-mdl{font-size:13px!important;letter-spacing:0!important;text-transform:none!important}
.sbs .sb-mwhy>span+span{font-size:16px!important}.sbs .sb-miss>div:first-child{font-size:17px!important}.sbs .sb-mwhy+div{font-size:14px!important}
.sbs .td-fh{font-family:var(--s-display);font-weight:900;letter-spacing:-.03em;font-size:32px;line-height:1.05;color:var(--s-ink)}
.sbs-chip,.sbs .td-chip{max-width:100%;white-space:nowrap}.sbs .td-chip{border:0;background:var(--s-surf2);color:var(--s-ink);font-family:var(--s-text);font-size:16px}.sbs .td-chip.ok{box-shadow:inset 0 0 0 2px var(--s-good)}.sbs .td-chip.no{box-shadow:inset 0 0 0 2px var(--s-muted)}
@media (min-width:900px){
  .sbs{display:grid;grid-template-columns:240px 1fr}
  .sbs.sbs-focus{display:block}
  .sbs-rail{display:flex;flex-direction:column;gap:22px;position:sticky;top:0;height:100dvh;padding:24px 16px;background:var(--s-rail)}
  .sbs-tabs{display:flex;flex-direction:column;gap:4px}
  .sbs-rail .sbs-tab{flex:none;flex-direction:row;justify-content:flex-start;gap:12px;min-height:48px;padding:0 14px;font-size:16px}
  .sbs-rail .sbs-tab[aria-current="page"]{background:var(--s-surf2)}
  .sbs-bar{display:none}
  .sbs .sbs-main{width:100%;padding:36px 44px 60px}
  .sbs-regions{grid-template-columns:1fr 1fr}
}`; document.head.appendChild(st); }

/* A LONG WORD FITS THE BOX: 30px until the typed word is wider than the box, then as large as fits (never under 16 on the
   glass: with Large text the page is drawn 1.28 times its size, so the floor is 16 / 1.28). Read from
   the box itself, so the easy font and Large text are measured too; after every key and every render. */
let _sbsCx = null;
/* PICTURES ARE IN BEFORE THE CHILD SCROLLS TO THEM (owner, 23 Dec 2026: "When I scroll the photos glitch"): a tab's pictures are asked
   for lazily while it opens, then all of them, so none pops into a grey tile under the finger. Not on a data-saver connection.
   They carry no decoding="async" (that lets a browser paint the page without them), and the road's painting is sized in lvh:
   in dvh it swelled 16% as the phone's address bar slid away. Guard: tests/scroll-steady.cjs. */
let _sbsWarm = 0;
function sbsWarm(){ try{ if(navigator.connection && navigator.connection.saveData) return;
  document.querySelectorAll('.sbs-page img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }); }catch(e){} }
/* TEXT THAT WOULD OVERFLOW GETS SMALLER (owner, 23 Dec 2026: "if it overflows reduce font size") — the layout never gives way to
   a long word: any label whose longest word is wider than its box steps down until it fits, never under 13px (the smallest
   size anything here is set in). It runs on every draw, when the font lands and when the window turns. */
const SBS_FIT = '.sbs-place b,.sbs-name b,.wk-word,.wk-h,.wk-h3,.wk-do,.wk-opt,.wk-tile,.wk-slot,.wk-soft span,.wk-soft,.wk-yes b,.wk-cap,.wk-mean,.tq-opt span,.tq-q,.tq-go,.sbs-h,.sbs-h2,.sbs-go,.sbs-btn,.sbs-page b,.sbs-page .sbs-num,.sbs-tag,.ml-w,.ml-ask,.sbs-bt span,.sbs-learn-t span,.sbs-stat span,.sbs-st span,.sbs-rt span,.sbs-tt span,.sbs-chip,.sbs-tab span,.sbs .td-chip';
function sbsFit(){ try{
  const over = [...document.querySelectorAll('.sbs')].flatMap((r) => [...r.querySelectorAll(SBS_FIT)]).filter((e) => { e.style.fontSize = ''; return true; })
    .filter((e) => e.clientWidth > 0 && e.scrollWidth > e.clientWidth);
  over.forEach((e) => { let f = parseFloat(getComputedStyle(e).fontSize); while(f > 13 && e.scrollWidth > e.clientWidth){ f = Math.max(13, f - .5); e.style.fontSize = f + 'px'; } });
  sbsFitWord(document.querySelector('.sbs .td-in')); }catch(e){} }
try{ document.fonts.ready.then(sbsFit); document.fonts.addEventListener('loadingdone', sbsFit); }catch(e){}
window.addEventListener('resize', () => { if(state.simple) sbsFit(); });
function sbsFitWord(el){ if(!el) return;
  el.style.fontSize = el.style.letterSpacing = ''; if(!el.value) return;
  const cs = getComputedStyle(el), max = parseFloat(cs.fontSize) || 30, ls = (parseFloat(cs.letterSpacing) || 0) / max, n = el.value.length;
  const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
  _sbsCx = _sbsCx || document.createElement('canvas').getContext('2d'); _sbsCx.font = `${cs.fontWeight} ${max}px ${cs.fontFamily}`;
  const w = _sbsCx.measureText(el.value).width, at = (gap) => Math.floor(max * room / (w + gap * max * n) * 10) / 10;
  if(room <= 0 || w + ls * max * n <= room) return;
  const zoom = parseFloat(getComputedStyle(document.getElementById('root')).zoom) || 1, least = Math.max(13, 16 / zoom);
  let f = at(ls); if(f < 20){ el.style.letterSpacing = '.01em'; f = Math.min(20, at(.01)); }   /* a small word needs its letters more than the gaps between them */
  el.style.fontSize = Math.max(least, f) + 'px'; }
document.addEventListener('input', (e) => { if(e.target && e.target.matches && e.target.matches('.sbs .td-in')) sbsFitWord(e.target); });

/* ------------------------------------------------------------------ actions */
window.addEventListener('keydown', (e) => { try{
  if((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.metaKey || e.ctrlKey || e.altKey) return;
  if(!state.simple || state.nav !== 'simple' || state.screen !== 'app' || document.querySelector('[data-trap],.arc-play,.arc-menu')) return;
  if(e.target && e.target.closest && e.target.closest('input,textarea,select')) return;
  e.preventDefault(); app.simpleSwipe(e.key === 'ArrowRight' ? 1 : -1); }catch(_){} });

Object.assign(app, {
  simpleTab: (t) => { state.sTab = SIMPLE_TABS.some((x) => x[0] === t) ? t : 'today'; if(t !== 'learn') state.sRegion = null; state.sSpot = true;
    set({ nav: 'simple', screen: 'app' }); try{ window.scrollTo(0, 0); }catch(e){} },
  /* a swipe on the tabs' screen, or ← → from the keyboard: the tab beside this one, none past either end */
  simpleSwipe: (d) => { const i = SIMPLE_TABS.findIndex((x) => x[0] === (state.sTab || 'today')), to = SIMPLE_TABS[i + (+d)]; if(!to) return;
    app.simpleTab(to[0]); const p = document.querySelector('.sbs-page'); if(p) p.classList.add(+d > 0 ? 'sbs-in-r' : 'sbs-in-l'); },
  simpleBack: () => { try{ SB_SHELL.leaveDrill(); }catch(e){} try{ if(window.SB_WALK) SB_WALK.hush(); }catch(e){} if(sbsOwn()){ state.mlBld = 0; app.openMyLists(); return; } state.mlBld = 0; state.sSpot = true; set({ nav: 'simple', screen: 'app', game: null }); },
  simpleRegion: (id) => { state.sRegion = String(id || ''); render(); },
  /* a stop on the list: re-read the road at the tap, so a stale list can never open a locked stop */
  simpleStop: (k) => { const R = sbsRoad(active()), n = R && R.nodes[+k];
    if(!n || !n.open){ try{ flash('That stop opens when the one before it is walked.'); }catch(e){} return; }
    state.trailCourse = 'honey';
    if(n.kind === 'unit'){ state.wkAsk = n.id; set({ nav: 'walk', screen: 'app' }); try{ window.scrollTo(0, 0); }catch(e){} } else app.trailChk('honey|' + n.id); },
  /* the next step straight in: a walk left half way, then an Atlas drill left half way (as Continue does), else the next stop's walk */
  simpleGo: () => { const W = sbsHalf(active()), nx = (() => { try{ return SB_NEXT_STEP(); }catch(e){ return null; } })();
    const walk = (id) => { state.wkAsk = id; set({ nav: 'walk', screen: 'app' }); try{ window.scrollTo(0, 0); }catch(e){} };
    if(W){ walk(W.uid); return; }
    try{ if(window.SB_RESUME && SB_RESUME() && app.resumeDrill){ app.resumeDrill(); return; } }catch(e){}
    if(nx && nx.ready && !nx.allDone && nx.kind === 'unit' && nx.crs === 'honey') walk(nx.arg); else app.goStep(); },
  simpleOff: () => { state.simple = false; try{ SB_STORE.set('simple', '0'); }catch(e){} state.sTab = null; app.setNav('home'); },
});
