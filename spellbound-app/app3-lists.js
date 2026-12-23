"use strict";
/* app3-lists.js — MY LISTS: a child's own word lists, made, kept and practised (Bee Simple, 23 Dec 2026).

   Owner: "If I want to go on my own journey to create and practice a word list where do I do that?", then "Add the my list
   button on learn tab". The answer was: nowhere a child would find it — and a pasted list lived in memory only, so it was
   gone the next time the app opened.

   ONE SCREEN off Learn (nav `mylists`, #/mylists), drawn full screen with the frame's one X, like every other screen there.
   A list is a NAME and WORDS: typed, pasted (a line each, commas, a numbered list, "word - meaning" pairs, a spreadsheet's
   columns) or picked from Bee's own words in the List Builder. It is kept on the child where the Builder has always kept its
   lists, c.builtLists[key] = { label, ws, own, at, t }, so the Word Gym shows the same lists. `t` is what the walk writes
   (word → [times spelled, right last time]); app3-shared.js reads and saves a list (ownRead, ownSave) for this screen and
   for the Word Gym's paste box.

   PRACTISING IS THE WALK (app3-walk.js) over the child's own words, ten at a time, new ones first.

   A LIST NEVER TEACHES A WRONG SPELLING BY ACCIDENT. A word Bee cannot find — in the served words, then in the whole
   library, one letter chunk at a time — is named under the box: "Check the spelling", with the word it is a known slip for
   one tap away. The child's word is kept either way: a name or a new word is theirs to practise.
   A word a game here may not ask a child (kid-safe.js) is left out, and the screen says which. The list
   stays on the device: c.builtLists is not in the cloud's PROGRESS_KEYS, and a walk writes nothing about a word Bee has no
   card for into the word record that is.
   Guard: tests/my-lists.cjs. */

const ML_SHOW = 60;                       /* a very long list shows its first words; all of it is practised */
const mlIc = (n, s, w) => { try{ return iconSVG(n, s || 18, w); }catch(e){ return ''; } };
const mlBtn = (label, act, arg, ic, aria) => `<button class="sbs-btn" data-act="${act}"${arg != null ? ` data-arg="${escA(String(arg))}"` : ''}${aria ? ` aria-label="${escA(aria)}"` : ''}>${ic ? mlIc(ic) : ''}<span>${esc(label)}</span></button>`;
const mlGo = (label, act, arg, aria) => `<button class="sbs-go" data-act="${act}"${arg != null ? ` data-arg="${escA(String(arg))}"` : ''}${aria ? ` aria-label="${escA(aria)}"` : ''}>${esc(label)}</button>`;
const mlWords = (n) => fmtN(n) + (n === 1 ? ' word' : ' words');

/* the child's walk of a list left half way (app3-walk.js writes c.lwalk; two weeks, as a stop's) */
const mlHalf = (c, key) => { const w = c && c.lwalk; return !!(w && !w.done && w.list === key && w.i > 0 && Date.now() - (w.at || 0) < 14 * 864e5); };
/* newest first, the one left half way before them all */
function mlLists(c){ const B = (c && c.builtLists) || {};
  return Object.keys(B).filter((k) => B[k] && Array.isArray(B[k].ws)).map((k, i) => ({ k, i, L: B[k], half: mlHalf(c, k) }))
    .sort((a, b) => (b.half - a.half) || ((b.L.at || 0) - (a.L.at || 0)) || (b.i - a.i)); }

/* ------------------------------------------------------------------ the shelf */
function mlCard(x, first){ const { k, L, half } = x, open = state.mlOpen === k, n = L.ws.length, go = half ? 'Carry on' : 'Practise';
  const chip = (w) => `<button class="sbs-chip" data-act="say" data-arg="${escA(w)}" aria-label="${escA('Hear ' + w)}">${mlIc('volume', 16)}<span>${esc(w)}</span></button>`;
  const rest = state.mlAsk === k
    ? `<p class="ml-ask">Remove “${esc(L.label)}”? Your practice stays.</p><div class="ml-row">${mlBtn('Remove it', 'mlDrop', k)}${mlBtn('Keep it', 'mlKeep')}</div>`
    : `<div class="ml-row">${mlBtn('Change it', 'mlEdit', k, 'pencil', 'Change ' + L.label)}${mlBtn('Remove', 'mlAsk', k, 'close', 'Remove ' + L.label)}</div>`;
  return `<section class="sbs-block ml-card${first ? ' sbs-now' : ''}" data-list="${escA(k)}">
    <div class="sbs-bt"><b>${esc(L.label)}</b><span>${mlWords(n)}</span>${open ? '' : `<span class="ml-few">${esc(L.ws.slice(0, 4).join(', '))}${n > 4 ? ' …' : ''}</span>`}</div>
    ${first ? mlGo(go, 'mlPractise', k, go + ': ' + L.label) : mlBtn(go, 'mlPractise', k, null, go + ': ' + L.label)}
    <button class="sbs-btn ml-see" data-act="mlSee" data-arg="${escA(k)}" aria-expanded="${open}"><span>${open ? 'Hide the words' : 'See the words'}</span></button>
    ${open ? `<div class="ml-open"><div class="sbs-chips">${L.ws.slice(0, ML_SHOW).map(chip).join('')}</div>${n > ML_SHOW ? '<p class="sbs-tag">and more</p>' : ''}${rest}</div>` : ''}</section>`; }
function mlShelf(A){ return `<h1 class="sbs-h">My lists</h1>
    <section class="sbs-list">${mlBtn('Make a new list', 'mlNew', null, 'plus')}</section>
    ${A.map((x, i) => mlCard(x, !i)).join('')}`; }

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

function viewMyLists(){ const c = active(); if(!c) return ''; mlCss(); state.mlBld = 0;
  const A = mlLists(c); if(!A.length && !state.ml) state.ml = { key: null, name: '', text: '', calm: 0 };
  if(state.ml) lazyNeed('words2');   /* the second half of Bee's words: a word there is not a misspelling */
  return `<div class="sbs-page ml" data-ml="${state.ml ? 'form' : 'shelf'}">${state.ml ? mlForm(c, state.ml, A.length > 0) : mlShelf(A)}</div>`; }

function mlCss(){ if(document.getElementById('ml-css')) return; const st = document.createElement('style'); st.id = 'ml-css'; st.textContent = `
.ml{max-width:720px;margin:0 auto}
.ml-card{flex-wrap:wrap}.ml-card .sbs-bt b{font-size:21px}.ml-card .sbs-bt{flex:1 1 200px}
.ml-card .sbs-btn{background:var(--s-surf2)}.sbs-now.ml-card .sbs-btn{background:var(--s-surf)}
.ml-card>.ml-see{flex:1 1 100%;min-height:46px}
.ml-open{display:flex;flex-direction:column;gap:14px;flex:1 1 100%;min-width:0}.ml-open .sbs-chip{background:var(--s-surf2);text-transform:none}.sbs-now .ml-open .sbs-chip{background:var(--s-surf)}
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
Object.assign(app, {
  /* `form` opens the empty form; anything else the shelf (a form half written is still there) */
  openMyLists: (how) => { state.mlAsk = null; if(how === 'shelf') state.ml = null; set({ nav: 'mylists', screen: 'app' }); mlTop(); },
  mlNew: () => { set({ ml: { key: null, name: '', text: '', calm: 0 }, mlAsk: null }); mlTop(); },
  mlEdit: (k) => { const L = (active().builtLists || {})[k]; if(!L) return; set({ ml: { key: k, name: L.label || '', text: L.ws.join('\n'), calm: 1 }, mlAsk: null }); mlTop(); },
  mlCancel: () => { set({ ml: null }); mlTop(); },
  mlName: (v) => { if(state.ml) state.ml.name = String(v || '').slice(0, OWN_NAME); },
  /* a word is looked up once the typing stops: half a word is not a misspelling */
  mlText: (v) => { const F = state.ml; if(!F) return; F.text = String(v || ''); F.calm = 0; render(); clearTimeout(_mlTimer);
    _mlTimer = setTimeout(() => { if(state.ml === F && state.nav === 'mylists'){ F.calm = 1; render(); } }, 900); },
  mlFix: (a) => { const F = state.ml, [w, to] = String(a || '').split('|'), from = nkey(w); if(!F || !to) return;
    F.text = F.text.split(/([^\p{L}'’-]+)/u).map((x) => (nkey(x) === from ? to : x)).join(''); render(); mlFocus('mlText'); },
  mlSave: () => { const c = active(), F = state.ml; if(!F) return; const r = ownRead(F.text, c);
    if(!r.ws.length){ flash(r.no.length ? 'Bee does not practise those words' : 'Type or paste some words first'); mlFocus('mlText'); return; }
    const key = ownSave(c, F.key, F.name, r.ws); state.ml = null; state.mlOpen = null; _mlR = null;
    try{ sfx('win'); }catch(e){} set({ nav: 'mylists', screen: 'app' }); mlTop(); flash('“' + c.builtLists[key].label + '” is saved'); },
  mlSee: (k) => set({ mlOpen: state.mlOpen === k ? null : k, mlAsk: null }),
  mlAsk: (k) => set({ mlAsk: k }),
  mlKeep: () => set({ mlAsk: null }),
  /* the list goes; what the child learned with it (their mastery, their misses, the level it earned in c.lists) stays */
  mlDrop: (k) => { const c = active(), L = (c.builtLists || {})[k]; if(!L || state.mlAsk !== k) return; delete c.builtLists[k]; if(c.pinnedLists) delete c.pinnedLists[k];
    if(c.activeList === k){ c.activeList = 'journey'; state.sessionListKey = null; } if(c.lwalk && c.lwalk.list === k) delete c.lwalk;
    save(); set({ mlAsk: null, mlOpen: null }); mlTop(); flash('“' + L.label + '” is removed'); },
  mlPractise: (k) => { if(!(active().builtLists || {})[k]) return; state.wkAsk = 'list:' + k; set({ nav: 'walk', screen: 'app' }); mlTop(); },
  /* the List Builder; the frame's X and the list it makes both come back here */
  mlPick: () => { app.openBuilder(); set({ mlBld: 1 }); mlTop(); }
});
