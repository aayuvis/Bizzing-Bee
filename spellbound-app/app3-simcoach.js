"use strict";
/* app3-simcoach.js — THE COACH, in Bee Simple (23 Dec 2026).

   Owner: "an advanced coach but that is a separate pill in revise". Review has two pills: Revise (the words that slipped, straight
   into spelling them) and Coach, which looks ACROSS them: which pattern keeps catching this child, what it looks like in a
   word they missed, the trick that beats it, ten words to try it on, and the lesson that teaches it.

   Nothing here is new: the patterns are missTraps(), the rules, faces and tips the full app's Coach reads (coach-rules.js — a
   hard-coded rulebook, no network), the picture of a miss is the child's own word beside its recorded misspelling
   (app3-gym.js coachExample, spellSplit), the practice is the walk over trapWords (`list:~trap-<pattern>`), the lesson the chapter the Library
   opens. The full page of the same coach stays where it was (#/coachdesk). Guard: tests/simple-review.cjs. */

const scRules = () => window.SB_COACH_RULES || {};
/* a word drawn twice, the letters that part company in colour */
function scSplit(w){ const s = SB_COACH_KIT.split(w.w, w.m); if(!s) return '';
  const row = (mid, ok) => `<p class="sc-word ${ok ? 'ok' : 'no'}">${SB_SIMPLE.ic(ok ? 'check' : 'close', 20, 2.8)}<span>${esc(s.pre)}<i>${mid ? esc(mid) : '&nbsp;'}</i>${esc(s.post)}</span></p>`;
  return `<div class="sc-words">${row(s.mid, 1)}${row(s.wmid, 0)}</div>`; }
function sbsCoach(c){ scCss(); try{ loadConcepts(); }catch(e){} const R = scRules(), T = missTraps().filter((t) => R[t.k] && t.n > 0), sel = T.find((t) => t.k === state.scTrap) || T[0];
  const tips = window.SB_COACH_TIPS || [], ti = tips.length ? ((state.scTipN == null ? dayNum() : state.scTipN) % tips.length + tips.length) % tips.length : 0, tip = tips[ti];
  const tipCard = tip ? `<h2 class="sbs-h2">Bizzy says</h2><section class="sbs-block sc-tip"><span class="sc-bee" aria-hidden="true">${mascotSVG('excited')}</span><div class="sbs-bt"><b>${esc(tip.t)}</b><span>${esc(tip.b)}</span></div></section>
    <section class="sbs-list">${SB_SIMPLE.btn('Another tip', 'scTip', null, 'bulb')}</section>` : '';
  if(!sel) return `<section class="sbs-block"><span class="sc-bee" aria-hidden="true">${mascotSVG('happy')}</span><div class="sbs-bt"><b>Nothing keeps catching you</b><span>Miss a word or two and the coach shows you why.</span></div></section>${tipCard}`;
  const r = R[sel.k], eg = SB_COACH_KIT.example(sel.k), art = eg ? scSplit(eg) : '', L = SB_COACH_KIT.lessons([sel.k]).slice(0, 3), idx = wordIndex();
  const others = T.map((t) => { const o = R[t.k]; return `<button class="sc-pat${t.k === sel.k ? ' on' : ''}" data-act="scTrap" data-arg="${t.k}" aria-pressed="${t.k === sel.k}">${SB_COACH_KIT.face(o.face, 44, '')}<span><b>${esc(o.label)}</b><span>${t.n === 1 ? 'once' : t.n + ' times'}</span></span></button>`; }).join('');
  const worst = (c.missed || []).filter((m) => m && m.w && (m.n || 1) > 1).sort((a, b) => (b.n || 1) - (a.n || 1)).slice(0, 8);
  return `<section class="sbs-block sbs-now sc-top">
      <div class="sc-who">${SB_COACH_KIT.face(r.face, 76, '')}<div class="sbs-bt"><span>${sel === T[0] ? 'Catches you most' : 'Catches you too'}</span><b class="sc-name">${esc(r.label)}</b></div></div>
      <p class="sc-p">${esc(r.mistake)}</p>${art}
      <div class="sc-trick"><b>The trick</b><p class="sc-p">${esc(r.rule)}</p></div>
      ${SB_SIMPLE.go('Beat it', 'simpleRevise', '~trap-' + sel.k, 'Beat it: words with ' + r.label.toLowerCase())}</section>
    <section class="sbs-block sc-check"><div class="sbs-bt"><b>Before you spell</b><span>${esc(r.check)}</span></div></section>
    ${T.length > 1 ? `<h2 class="sbs-h2">Your patterns</h2><section class="sc-pats">${others}</section>` : ''}
    ${L.length ? `<h2 class="sbs-h2">The lesson</h2><section class="sbs-list">${L.map((x) => SB_SIMPLE.btn(conceptShort(x.ch.title), 'openConcept', x.i, 'book')).join('')}</section>` : ''}
    ${worst.length ? `<h2 class="sbs-h2">Missed more than once</h2><section class="sbs-chips">${worst.map((m) => { const w = (idx[nkey(m.w)] || m).w; return `<button class="sbs-chip" data-act="say" data-arg="${escA(w)}" aria-label="${escA('Hear ' + w)}">${SB_SIMPLE.ic('volume', 16)}<span>${esc(w)}</span></button>`; }).join('')}</section>` : ''}
    ${tipCard}`; }

function scCss(){ if(document.getElementById('sc-css')) return; const st = document.createElement('style'); st.id = 'sc-css'; st.textContent = `
.sc-top{flex-direction:column;flex-wrap:nowrap;align-items:stretch;gap:14px;padding:20px}.sc-top>.sbs-go{min-height:60px;font-size:19px}
.sc-who{display:flex;align-items:center;gap:14px;min-width:0}.sc-name.sc-name{font-family:var(--s-display);font-weight:900;letter-spacing:-.02em;font-size:28px;line-height:1.08}
.sc-p{margin:0;font-size:17px;line-height:1.45;color:var(--s-ink);text-wrap:pretty}
.sc-words{display:flex;flex-direction:column;gap:8px}.sc-word{display:flex;align-items:center;gap:10px;min-width:0;margin:0;padding:10px 14px;border-radius:14px;background:var(--s-surf);font:700 26px/1.2 var(--s-word);letter-spacing:.03em;text-transform:lowercase}
.sc-word svg{flex-shrink:0;color:var(--s-good)}.sc-word.no{color:var(--s-muted)}.sc-word.no svg{color:var(--s-muted)}.sc-word>span{min-width:0;white-space:nowrap}
.sc-word i{font-style:normal;border-radius:6px;padding:0 2px;background:color-mix(in srgb,var(--s-good) 24%,transparent)}.sc-word.no i{background:color-mix(in srgb,var(--s-muted) 26%,transparent);text-decoration:line-through}
.sc-trick{display:flex;flex-direction:column;gap:5px;padding:14px 16px;border-radius:16px;background:var(--s-surf)}.sc-trick b{font-size:17px}
.sc-pats{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr));gap:10px}
.sc-pat{display:flex;align-items:center;gap:12px;min-height:72px;min-width:0;padding:10px 14px;border:0;border-radius:18px;background:var(--s-surf);color:var(--s-ink);font:inherit;text-align:left;cursor:pointer}.sc-pat.on{box-shadow:inset 0 0 0 3px var(--s-acc)}
.sc-pat>span:last-child{display:flex;flex-direction:column;min-width:0}.sc-pat b{font-size:17px;line-height:1.2}.sc-pat span span{font-size:15px;color:var(--s-muted)}
.sc-pat:focus-visible{outline:3px solid var(--s-acc);outline-offset:2px}.sc-bee{flex-shrink:0;width:56px;height:62px}.sc-tip{align-items:flex-start}`; document.head.appendChild(st); }
Object.assign(app, {
  scTrap: (k) => { set({ scTrap: k }); try{ window.scrollTo(0, 0); }catch(e){} },
  scTip: () => { const n = (window.SB_COACH_TIPS || []).length || 1; set({ scTipN: ((state.scTipN == null ? dayNum() : state.scTipN) + 1) % n }); }
});
/* Review's Coach pill draws through this (app3-simple.js sbsReview) */
window.SB_SIMCOACH = sbsCoach;
