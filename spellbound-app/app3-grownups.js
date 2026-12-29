"use strict";
/* app3-grownups.js — the grown-ups' screens: the report card (progress / parent), the plan, cloud and account sheets.
   Split out of app3.js (road to 4.5, P1.13 step 2 — first-load JS ≤ 400 KB gzip): none of this is on a first screen.
   boot-lazy fetches it (REG `scrGrown`, its group carries app3-shared.js and the boot word tier) at the door of a screen it
   draws — viewApp's SCR_NAV guard, an overlay's scrDraw, an action's stub (app3.js SCR_ACTS) — and on the idle queue,
   so it is offline after the first tap. It runs after app3.js, in the same global scope: it reads app3's names by
   bare name and app3 never reads its names except through those three doors. The code is app3's, moved verbatim.
   The rules for adding to it are in CLAUDE.md, "Road to 4.5, P1 — the app3 split". */

function dayDiff(a,b){ if(!a||!b) return 99; const pa=a.split('-').map(Number), pb=b.split('-').map(Number); return Math.round((Date.UTC(pb[0],pb[1]-1,pb[2])-Date.UTC(pa[0],pa[1]-1,pa[2]))/86400000); }
/* "Worlds 1–2 are free; worlds 3–8 come with the family plan, or one at a time for 240 coins your child earns." */
function worldRuleTxt(lead) { const r = sbRule(); if (!r) return '';
  const rest = r.n ? `worlds ${r.free + 1}–${r.n}` : 'the rest';
  return `${lead || 'Worlds'} 1–${r.free} are free; ${rest} come with the family plan, or one at a time for ${r.world} coins your child earns by learning.`; }
/* Good days THIS week — the whole of what is left of the streak card. Seven squares, Monday
   to Sunday, lit where a session finished. No count of days in a row, no "next reward", no
   best, no fire: a day off costs nothing (FAMILY-STANDARD §8). */
function goodDaysCard(){ const c=active(); ensureLists(c); const t=todayKey(); const played=new Set(c.daysPlayed||[]);
  const days=weekDayKeys().map((k,i)=>({on:played.has(k), today:k===t, dn:['M','T','W','T','F','S','S'][i]}));
  const n=days.filter(d=>d.on).length;
  return `<section class="sb-card sb-gooddays"><h3 class="pg-h3">${n} good ${n===1?'day':'days'} this week</h3><p class="pg-s">A day off costs nothing.</p>
    <div class="mp-days">${days.map(d=>`<i class="${d.on?'on':''}${d.today?' now':''}">${d.dn}</i>`).join('')}</div></section>`; }
function tipLibraryCount(){ const T=window.SB_TIPS||{}; let n=0; Object.keys(T).forEach(k=>n+=T[k].length);
  const chs=(state.conceptData||(window.SB_CONCEPTS&&SB_CONCEPTS.chapters)||[]).length; const ths=themeDefs().length;
  let champ=0; try{ champ=journeySorted().filter(w=>w.h&&SB_BAND.of(w)>3&&SB_BAND.kind(w)===2).length; }catch(e){}
  return n+chs+ths+champ; }
const TIP_CAT_LABEL={trap:'Their pattern',atlas:'The Atlas',vocab:'Vocabulary',themes:'Theme Journeys',arcade:'The games',advanced:'Advanced Pack',placement:'Finding their level',reengage:'Re-engage',consistency:'Consistency',difficult:'Hard words',memory:'Memory science',accuracy:'Accuracy',oral:'Oral rounds',written:'Written rounds',beeday:'Bee day',nerves:'Nerves',motivation:'Motivation',parenting:'Parenting',young:'Young spellers',plateau:'Plateau',review:'Review',coverage:'Coverage',origin:'Origins',pattern:'Patterns',champword:'Champion words',theme:'Themes',miss:'Their words'};
function reportCardHTML(c){ c=c||active(); let R; try{ R=reportCard(c); }catch(e){ return ''; } const m=R.mastery, T=R.time, P=R.progress||{};
  const box=(label,big,sub,body)=>`<div class="sb-card sb-rc-box"><span class="pg-tag">${label}</span><b class="pg-big">${big}</b><p class="pg-s">${sub}</p>${body||''}</div>`;
  const chips=(ws)=>ws.map(w=>`<span class="pg-w">${esc(w)}</span>`).join('');
  const time=T.feed?box('Time',`${T.minutes} active minute${T.minutes===1?'':'s'}`,`over the last 7 days, on ${T.days} day${T.days===1?'':'s'}. Time is effort, not learning — it is here so you can see the habit.`)
    :box('Time','Not recorded yet','Active minutes appear once the Bizzing family activity feed is on for this device.');
  const at=P.atlas; if(!at) lazyNeed('atlas');   // the map's data rides the idle queue; it re-renders when it lands
  const pl=P.placed;
  const prog=box('Progress', at?`${at.cleared} Atlas stop${at.cleared===1?'':'s'} cleared`:`Stage ${P.stage||1}`,
    (at?`Now at <b>${esc(at.at)}</b>${at.region?' · '+esc(at.region):''} (tier ${at.tier}). `:'')+(P.list?`Spelling: Stage ${P.stage||1} of ${esc(P.list)}.`:'')+
    (pl?` <span class="sb-rc-placed">Started at <b>${esc(pl.chose)}</b> after placement (${pl.ok} of ${pl.n} words right${pl.suggested&&pl.suggested!==pl.chose?'; it suggested '+esc(pl.suggested):''}) — the stops before it are open and not counted as walked.</span>`:''));
  /* P1.9 / P1.10: the "I can…" objectives with their evidence, and the sourced grade map — objectives.js and
     grade-map-data.js are lazy (boot-lazy `curriculum`); the trail map's word pools come through trail.js */
  let cur='';
  try{ if(window.SB_OBJ && window.SB_GRADE_MAP) cur=SB_OBJ.reportSection(c, at&&at.act); else { lazyNeed('curriculum'); cur='<div class="sb-card sb-rc-curriculum pg-s" role="status">Loading what they can do, region by region…</div>'; } }catch(e){}
  /* HOMEWORK (TEACHER-HOMEWORK.md): what the Teacher's Corner set this child and what is done, read from the homework
     record — and "done" there is the main app's own record (a stop walked, a chapter read, every word of a list spelled
     right once) — through My Homework's reading (window.SB_HW, app3-homework.js, lazy: asked for here, drawn when in) */
  let hwSec='';
  try{ const hasHw=!!(c.hw&&Array.isArray(c.hw.items)&&c.hw.items.length);
    if(window.SB_HW){ const H=SB_HW.report(c);
      const cell=(l,v,sub)=>`<div class="pg-num sb-rc-hwc"><b>${v}</b><span>${l}${sub?', '+sub:''}</span></div>`;
      hwSec=`<div class="sb-card sb-rc-hw" data-rc-hw data-hw-assigned="${H.assigned}" data-hw-done="${H.done}" data-hw-ontime="${H.onTime}" data-hw-words="${H.wordsRight}/${H.wordsOf}" data-hw-stops="${H.stopsWalked}/${H.stops}" data-hw-chs="${H.chaptersRead}/${H.chapters}">
        <h3 class="pg-h3">Homework</h3>
        ${H.assigned?`<p class="pg-s">Set in the Teacher's Corner. Done means done in the app itself — a stop walked, a chapter read to its last card (or its words mastered), every word of a list spelled right once.</p>
        <div class="pg-nums">${cell('Set',H.assigned,'')}${cell('Done',H.done,H.onTime+' on time')}${cell('Words right',H.wordsRight+' of '+H.wordsOf,'')}${cell('Stops walked',H.stopsWalked+' of '+H.stops,'')}${cell('Chapters read',H.chaptersRead+' of '+H.chapters,'')}</div>
        ${H.open.length?`<h4 class="pg-h4">Still open</h4><ul class="pg-ul">${H.open.map(o=>`<li data-rc-hw-open="${o.id}">${esc(o.title)} — ${esc(o.result)} · ${o.late&&o.due?'was due '+esc(SB_HW.dateTxt(o.due)):esc(o.dueTxt.toLowerCase())}</li>`).join('')}</ul>`:''}`
        :`<p class="pg-s">None set yet. The Teacher's Corner sets word lists, Atlas stops and chapters.</p>`}</div>`; }
    else if(hasHw){ lazyNeed('scrHw',()=>{ try{ render(); }catch(e){} }); hwSec='<div class="sb-card sb-rc-hw pg-s" role="status">Loading homework…</div>'; } }catch(e){}
  const famLine=m.families.length?`<p class="pg-s">${m.families.slice(0,4).map(f=>`<b>${f.n}</b> ${esc(f.label.toLowerCase())}`).join(' · ')}</p>`:'';
  const mast=box('Mastery', `${m.retained} word${m.retained===1?'':'s'} mastered`,
    `Spelled right on two different days, a day or more apart — so it stuck.${m.newThisWeek?` <b>${m.newThisWeek}</b> new this week.`:''}`+
    (m.carried?` <br>${m.carried} more ${m.carried===1?'was':'were'} marked before mastery needed a second day; ${m.carried===1?'it counts':'they count'} once re-checked.`:''), famLine);
  const lines=[];
  if(m.due) lines.push(`<div><b>${m.due} due for a re-check</b> — mastered words come back now and then. ${chips(m.dueWords.slice(0,8))}</div>`);
  if(m.slipped.length) lines.push(`<div><b>${m.slipped.length} slipped since mastered</b> — spelled right before, missed since. ${chips(m.slipped.slice(0,8).map(x=>x.w))}</div>`);
  if(m.traps.length) lines.push(`<div><b>Traps to help with:</b> ${m.traps.map(t=>`${esc(t.label)} (${t.words.map(esc).join(', ')})`).join(' · ')}</div>`);
  if(m.learning) lines.push(`<div><b>${m.learning}</b> spelled right once and waiting for another day.</div>`);
  return `<div class="pg sb-report-card"><h2 class="sbs-h2">Report card</h2><p class="pg-s">What ${esc(R.name||'your speller')} can now do, from evidence.</p>
    <div class="pg-3">${time}${prog}${mast}</div>
    ${lines.length?`<div class="sb-card pg-lines">${lines.join('')}</div>`:''}
    ${hwSec}
    ${cur}
    ${/* standard §13: the grown-ups page links to the Hive's family-wide view (a link, not a request) */''}
    <a class="sbs-btn sb-hive-grown" href="https://aayuvis.github.io/Bizzing_Schedule/#grown" target="_blank" rel="noopener">${iconSVG('users',18,2.2)} The whole family in the Bizzing Hive</a>
  </div>`; }
function parentAnalytics(){ const s=parentSignals();
  if(!everPractised(s.c)) return `<section class="sbs-block"><span class="pg-bee" aria-hidden="true">${mascotSVG('think')}</span>
    <div class="sbs-bt"><b>${esc(s.c.name||'Your speller')} hasn\u2019t practised yet</b>
      <span>Signals appear after the first session \u2014 Consistency, Accuracy, Coverage and Review health, all computed on this device. The best first step: one 5-word session together today.</span></div></section>`;
  const meters=[['Consistency',s.consistency,'practised '+s.active14+'/14 days'],['Accuracy',s.acc,'across recent sessions'],['Coverage',s.coverage,'of the bee words met so far'],['Review health',s.reviewHealth,s.missedN+' words waiting for revenge']];
  const bars=meters.map(([l,v,sub])=>{ v=Math.max(0,Math.min(100,Math.round(v||0)));
    return `<div class="pg-meter"><span><b>${l}</b><b>${v}%</b></span><i class="pg-bar"><i style="width:${v}%"></i></i><span class="pg-s">${sub}</span></div>`; }).join('');
  const tips=parentTips().map(t=>`<li><b>${TIP_CAT_LABEL[t.cat]||t.cat}</b><p>${esc(t.text)}</p><p class="pg-s">Why now: ${esc(t.why)}</p></li>`).join('');
  return `<h2 class="sbs-h2">Practice habits</h2>
    <section class="sb-card"><div class="pg-meters">${bars}</div><p class="pg-s">How the practice is going — the report card says what has been learned. All computed on this device from the practice log: no internet, no AI.</p></section>
    <div class="pg-h2row"><h2 class="sbs-h2">Coach's corner</h2><button class="sbs-btn" data-act="moreTips">${iconSVG('retry',17,2.4)} More tips</button></div>
    <section class="sb-card"><ul class="pg-tips">${tips}</ul><p class="pg-s">Picked for this week by the practice data, from ${tipLibraryCount().toLocaleString()} coaching tips.</p></section>`; }
/* the lists the heat map draws: the bee words met so far, each list the child has, the words that got away, the themes picked */
function activatedListKeys(){ const c=active(); ensureLists(c); const P=c.pinnedLists||{};
  return ['journey', ...Object.keys(c.builtLists||{}), 'missed', ...Object.keys(P).filter(k=>P[k]&&isThemeKey(k))]; }
/* Progress + Parent live under one nav: two pills pick the view. */
function viewProgressShell(){ const t=state.progTab==='parent'?'parent':'me';
  const seg2=(k,l)=>`<button class="sbs-pill" data-act="progTab" data-arg="${k}" aria-pressed="${t===k}">${l}</button>`;
  return `<div class="pg">${tabHead(t==='parent'?'Parent zone':'My page')}
    <div class="pg-pills" role="group" aria-label="My page or Parent zone">${seg2('me','My page')}${seg2('parent','Parent zone')}</div>
    ${t==='parent'?viewParent():viewProgress()}</div>`; }
// A snapshot of everything a speller explores beyond core spelling — used by both the
// kid Progress screen and the Parent dashboard so the surfaces (Journeys,
// Typing, Idioms) are actually reflected in progress.
function explorerTiles(c){
  const tiles=[];
  try{ const lDone=lessonsDoneCount(); const lU=lessonUnits(); const lChap=lU.filter(u=>{ const ls=lessonsAll().filter(L=>L.unit===u.n); return ls.length&&ls.every(L=>lessonComplete(L)); }).length;
    if(lU.length) tiles.push({act:'openJourneys',ic:'book',label:'Word Journeys',v:lChap+'/'+(lU.length),sub:lDone+' lessons studied'}); }catch(e){}
  try{ const cAll=(state.conceptData||(window.SB_CONCEPTS&&SB_CONCEPTS.chapters)||[]); const cDone=cAll.filter(ch=>conceptStat(ch).done).length;
    if(cAll.length) tiles.push({act:'setNav',arg:'concepts',ic:'grid',label:'Concepts',v:fmtN(cDone),sub:'patterns & rules learned'}); }catch(e){}
  const ty=c.typing||{}; if(ty.tests) tiles.push({act:'openTyping',ic:'pencil',label:'Typing',v:(ty.bestWpm||0)+' WPM',sub:'best · '+(ty.bestAcc||0)+'% accuracy'});
  const figN=Object.keys(c.figDone||{}).length; if(figN) tiles.push({act:'setNav',arg:'figurative',ic:'spark',label:'Idioms & similes',v:figN+'',sub:'decks completed'});
  return tiles; }
function explorerCard(c,opts){ opts=opts||{}; const tiles=explorerTiles(c); if(!tiles.length) return '';
  return `<h2 class="sbs-h2">${opts.title||'Beyond spelling'}</h2>
    <div class="pg-tiles">${tiles.map(t=>`<button class="pg-tile" data-act="${t.act}"${t.arg?` data-arg="${escA(t.arg)}"`:''}><span class="pg-tile-l">${iconSVG(t.ic,18,2.2)}${esc(t.label)}</span><b>${esc(t.v)}</b><span class="pg-s">${esc(t.sub)}</span></button>`).join('')}</div>`; }
/* ---- Daily-target history: one metric at a time, 30 days of bars against the target line ---- */
const METRICS=[['app','App time'],['prac','Practice'],['words','Words']];
function metricDays(c,n){ n=n||30; const out=[]; const d=new Date();
  for(let i=n-1;i>=0;i--){ const x=new Date(d.getFullYear(),d.getMonth(),d.getDate()-i);
    const k=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
    const rec=(c.dayLog||{})[k]||{}; const isToday=(k===todayKey());
    out.push({k, day:x.getDate(), dow:x.getDay(), app:rec.app||0, prac:rec.prac||0,
      words: isToday?goalToday():(rec.words||0) }); }
  return out; }
function metricsCard(c){
  const sel=(['app','prac','words'].indexOf(state.metricSel)>=0)?state.metricSel:'app';
  const t=targets(c); const tgt=(sel==='words')?t.words:(sel==='app'?t.app*60:t.prac*60);
  const days=metricDays(c,30);
  const vals=days.map(d=>d[sel]);
  // headroom above the target so an over-target day is visibly over
  const top=Math.max(tgt*1.25, ...vals, 1);
  const fmt=(v)=>sel==='words'?String(v):fmtMins(v);
  const hit=vals.filter(v=>v>=tgt).length;
  const avg=Math.round(vals.reduce((a,b)=>a+b,0)/days.length);
  const H=132, tgtY=(1-tgt/top)*H;
  const bars=days.map(d=>{ const v=d[sel]; const h=Math.max(v>0?3:0, Math.round(v/top*H));
    return `<span title="${d.k} · ${fmt(v)}"><i class="${v>=tgt?'on':''}" style="height:${h}px"></i></span>`; }).join('');
  const ticks=days.map((d,i)=>`<span>${(i%7===1)?d.day:''}</span>`).join('');
  return `<h2 class="sbs-h2">Daily targets</h2>
  <section class="sb-card" id="sb-metrics">
    <div class="pg-pills" role="group" aria-label="Choose a metric">${METRICS.map(([k,lab])=>`<button class="sbs-pill" data-act="metricPick" data-arg="${k}" aria-pressed="${sel===k}">${lab}</button>`).join('')}</div>
    <div class="pg-nums">${[['target',fmt(tgt)],['today',fmt(vals[vals.length-1]||0)],['daily average',fmt(avg)],['days on target',hit+'/'+days.length]]
        .map(([l,v])=>`<div class="pg-num"><b>${esc(String(v))}</b><span>${l}</span></div>`).join('')}</div>
    <div class="mp-chart" role="img" aria-label="The last 30 days, one bar a day; ${hit} on target"><span class="mp-tgt" style="top:${tgtY.toFixed(1)}px"></span><div class="mp-bars" style="height:${H}px">${bars}</div><div class="mp-ticks">${ticks}</div></div>
    <p class="pg-s">The last 30 days. The line is the target, and a bright bar is a day you reached it. ${sel==='prac'?'Practice time counts word practice only — Today’s ten, the swipe cards, lessons, lists and revisions. The clock stops in the games and everywhere else.':(sel==='app'?'Every minute spent anywhere in Bizzing Bee, counted only while the app is on screen.':'Every word you spell right, wherever you spell it.')}</p>
  </section>`; }
/* a child's page never says how long the road is ("0 of 102 stops" — tests/no-big-totals.cjs): what is walked, or that the
   walk has just begun (review, 19 Dec 2026). The report card behind the PIN keeps the totals. */
function stopsWalked(n){ return n ? (n===1 ? '1 stop walked' : fmtN(n)+' stops walked') : 'just setting off'; }
function viewProgress(){
  const c=active();
  const bb=beeBand(c);
  /* what she has done with words: mastered, waiting to be revised, and how the last ones went (they stood on the "Your level" page) */
  const stats=[[fmtN(masteredCount()),'words mastered'],[fmtN((c.missed||[]).length),(c.missed||[]).length===1?'word to revise':'words to revise'],[bb.acc?bb.acc+'%':'','right lately']].filter(([v])=>v)
    .map(([v,l])=>`<div class="sbs-stat"><b>${v}</b><span>${l}</span></div>`).join('');
  // ---- real per-list heatmap: dropdown over activated lists, plus All ----
  const S=state; const hKeys=activatedListKeys(); const hSel=(S.progHeatKey&&(S.progHeatKey==='all'||hKeys.includes(S.progHeatKey)))?S.progHeatKey:'all';
  const hLabel=(k)=> k==='journey'?'Bizzing Bee Journey':listLabel(k).split(' · ')[0];
  const hOpts=[`<option value="all"${hSel==='all'?' selected':''}>All lists</option>`,...hKeys.map(k=>`<option value="${escA(k)}"${hSel===k?' selected':''}>${esc(hLabel(k))}</option>`)].join('');
  const has=k=>(state.missedWords||[]).some(x=>nkey(x.w)===k), kind=w=>{ const k=nkey(w.w); return state.luMastered[k]?'ok':has(k)?'no':''; };
  let hBody='';
  if(hSel==='all'){
    hBody=hKeys.map(k=>{ const ws=encounteredWords(k); const m=ws.filter(w=>kind(w)==='ok').length, miss=ws.filter(w=>kind(w)==='no').length;
      const pct=ws.length?Math.round(m/ws.length*100):0;
      return `<button class="mp-heat" data-act="progHeatPick" data-arg="${escA(k)}"><span class="mp-heat-t"><b>${esc(hLabel(k))}</b><b>${pct}%</b></span>
        <span class="pg-s">${m?fmtN(m)+' mastered':'none mastered yet'}${miss?(' · '+miss+' to review'):''}</span>
        <span class="mp-cells">${ws.slice(0,96).map(w=>`<i class="${kind(w)}" title="${escA(w.w)}"></i>`).join('')}${ws.length>96?`<span class="pg-s">+${ws.length-96} more</span>`:''}</span></button>`; }).join('');
    hBody=hBody||beeEmpty('think','Nothing to map yet — start practising and this lights up like a hive.');
  } else {
    const ws=encounteredWords(hSel); const cap=400;
    hBody=ws.length?(()=>{ const m=ws.filter(w=>kind(w)==='ok').length;
      return `<p class="pg-s">${m?fmtN(m):'None'} mastered so far on this list</p><div class="mp-hw">${ws.slice(0,cap).map(w=>`<button class="${kind(w)}" data-act="say" data-arg="${escA(w.w)}" title="tap to hear">${esc(w.w)}</button>`).join('')}</div>${ws.length>cap?`<p class="pg-s">Showing the first ${cap} of ${ws.length}.</p>`:''}`; })()
      :beeEmpty('happy','A fresh list! First practice fills this grid — clipboard ready.');
  }
  return `${meCardHTML(c,1)}
    ${SB_ME.bee(c)}
    <section class="mp-words"><div class="sbs-stats">${stats}</div><button class="sbs-go" data-act="openCoachDesk">What to fix next</button></section>
    ${SB_ME.medals()}
    ${(()=>{ /* The Word Atlas, in its own words */
      const nx=(typeof window.SB_TRAIL_NEXT==='function')?SB_TRAIL_NEXT():null;
      if(!nx) return '';
      return `<h2 class="sbs-h2">My road</h2><section class="sbs-block mp-road"><img src="app-art/w-${nx.world}-r2.webp" alt="" loading="lazy" decoding="async">
        <div class="sbs-bt"><span>${esc(nx.act)} · Tier ${nx.lap} of 3</span><b>${esc(nx.allDone?('Tier '+nx.lap+' complete'):nx.title)}</b><span>${stopsWalked(nx.done)}${nx.done?' this tier':''}</span></div>
        <button class="sbs-btn" data-act="openTrail">Open the map</button></section>`; })()}
    ${(()=>{ /* the list she used last: what is tested, never how long it is */
      const L=Object.keys(c.builtLists||{}).map(k=>[k,ownPath(c,k)]).filter(x=>x[1]&&x[1].n).sort((a,b)=>(b[1].P.u||0)-(a[1].P.u||0))[0]; if(!L) return '';
      return `<section class="sbs-block"><div class="sbs-bt"><span>My lists</span><b style="overflow-wrap:anywhere">${esc(L[1].L.label)}</b><span>${L[1].n===1?'1 word':fmtN(L[1].n)+' words'} tested</span></div>
        <button class="sbs-btn" data-act="openMyLists" data-arg="${escA(L[0])}">Open the list</button></section>`; })()}
    <section class="sb-card"><h3 class="pg-h3">Your word difficulty</h3><p class="pg-s">${bb.calibrating?'Still finding yours.':('Step '+bb.band+' of 6 · '+bb.tier+(bb.n>=2?(' · '+bb.acc+'% right on these words'):''))} It is the dial that picks your words, not a level: up when you spell most of a harder step right, easier when they get too hard.</p>
      <ol class="mp-steps">${SB_BAND.NAME.slice(1).map((label,i)=>`<li${bb.band===i+1&&!bb.calibrating?' class="on" aria-current="step"':''}><b>${i+1}</b><span>${label}</span></li>`).join('')}</ol>
      ${bb.calibrating?'<button class="sbs-btn" data-act="startLevelTest">Find yours in 3 minutes</button>':''}</section>
    ${goodDaysCard()}
    ${metricsCard(c)}
    ${explorerCard(c,{title:'My Bizzing Bee world'})}
    <div class="pg-h2row"><h2 class="sbs-h2">My words</h2><span class="pg-sel"><select data-chg="progHeat" aria-label="Which list">${hOpts}</select>${iconSVG('chevronDown',18,2.6)}</span></div>
    <section class="mp-map">${hBody}
      <div class="mp-legend">${[['ok','Mastered'],['no','Needs work'],['','Not yet mastered']].map(([k,l])=>`<span><i class="${k}"></i>${l}</span>`).join('')}</div></section>`;
}
function parentReviseCard(){ const c=active(); const misses=(c.missed||[]); const top=misses.slice(0,14);
  return `<div class="pg-h2row"><h2 class="sbs-h2">Words to revise</h2>${misses.length?`<button class="sbs-btn" data-act="reviseMisses">Revise these ${misses.length>14?'first 20':''}</button>`:''}</div>
    <section class="sb-card">${misses.length?`<div class="pg-ws">${top.map(m=>`<span class="pg-w">${esc(m.w)}${(m.n>1)?` <em>×${m.n}</em>`:''}</span>`).join('')}${misses.length>14?`<span class="pg-s">+${misses.length-14} more</span>`:''}</div>`:beeEmpty('sleepy','No misses to chase — the bee ate every tricky word. Nap time earned!')}</section>`; }
function parentActivityCard(){ const S=state; const c=active(); const acts=(c.activity||[]).slice(0,12);
  const rows=acts.map((a,i)=>{ const open=S.parentLogOpen===i; const label=ACT_LABEL[a.kind]||a.label||'Activity'; const acc=a.done?Math.round(a.right/a.done*100):0; const hasDetail=a.misses&&a.misses.length;
    return `<li><button data-act="parentLogToggle" data-arg="${i}" aria-expanded="${!!(open&&hasDetail)}">
        ${iconSVG(actIcon(a.kind),20,2.2)}<span class="sbs-bt"><b>${esc(label)}</b><span>${fmtAgo(a.ts)}${a.coins?(' · '+coinAmt(a.coins,13)):''}</span></span>
        <span class="pg-s">${a.right}/${a.done}${a.done?(' · '+acc+'%'):''}</span>${hasDetail?iconSVG('chevronDown',18,2.6):'<span class="pg-gap"></span>'}</button>
      ${(open&&hasDetail)?`<p class="pg-s"><b>Missed:</b> ${a.misses.map(esc).join(', ')}</p>`:''}</li>`; }).join('');
  return `<h2 class="sbs-h2">Activity log</h2>
    <section class="sb-card">${acts.length?`<p class="pg-s">Everything ${esc(c.name||'your speller')} has done — tap a row to see the missed words.</p><ul class="pg-log">${rows}</ul>`:`<p class="pg-s">No activity yet. Play a game or a practice round and it’ll show up here.</p>`}</section>`; }
function actIcon(kind){ return ({practice:'pencil',buzz:'flame',beat:'target',boss:'crown',meaning:'book',spell:'spark',origin:'grid',written:'pencil',oral:'volume',concept:'grid'})[kind]||'spark'; }
/* CERTIFICATES (FIX-BEE v2 T9, FAMILY-STANDARD §13). One for every region of the Atlas walked end to
   end, and one for every Stage mastered on evidence (c.mastPaid). It shows the first name, the child's
   avatar, Bizzy, and what was mastered; it is made on the device as a PNG and saved from the
   grown-ups' area only — never shared from a child's screen. */
function certList(c){ c=c||active(); const out=[];
  try{ const T=window.SB_TRAIL; const pd=((c.trail||{}).paid)||{}; const when={};
    for(const k in pd){ const u=k.split(':')[0]; when[u]=Math.max(when[u]||0,+pd[k]||0); }
    ((T&&T.honey&&T.honey.acts)||[]).forEach(a=>{ const us=a.units||[]; if(us.length&&us.every(u=>when[u]!==undefined))
      out.push({ id:'r:'+a.id, kind:'Region', title:String(a.title).replace(/^Act [IVX]+ · /,''), what:`walked all ${us.length} stops of the Word Atlas region`, t:Math.max(...us.map(u=>when[u]||0)) }); }); }catch(e){}
  try{ const mp=c.mastPaid||{}; for(const id in mp){ const i=id.lastIndexOf(':'); const lk=id.slice(0,i), st=+id.slice(i+1);
      let lab=lk; try{ const cat=coachCatalog().find(x=>x.key===lk); if(cat) lab=cat.label||cat.title||lk; }catch(e){}
      out.push({ id:'s:'+id, kind:'Stage', title:`${lab==='default'||lab==='journey'?'The Bizzing Bee Journey':lab} · Stage ${st+1}`, what:'mastered every word of the Stage — right on two different days', t:+mp[id]||0 }); } }catch(e){}
  return out.sort((a,b)=>b.t-a.t); }
function certCard(){ const c=active(); if(!c) return ''; const L=certList(c);
  return `<h2 class="sbs-h2">Certificates</h2>
    <section class="sb-card"><p class="pg-s">One for each region walked end to end and each Stage mastered. Made on this device as a picture — save it, print it or send it to family.</p>
    ${L.length?`<ul class="pg-rows">${L.map(x=>`<li><span class="sbs-bt"><b>${esc(x.title)}</b><span>${x.kind}${x.t?' · '+new Date(x.t).toLocaleDateString():''}</span></span>
      <button class="sbs-btn" data-act="certPng" data-arg="${escA(x.id)}">Save as picture</button></li>`).join('')}</ul>`
      :`<p>${esc(c.name)}'s first certificate arrives when a region of the Atlas is walked end to end, or a Stage is mastered.</p>`}
  </section>`; }
function certDraw(x, c, withAv){ return new Promise(res=>{ const W=1600,H=1130; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d');
  const gr=g.createLinearGradient(0,0,W,H); gr.addColorStop(0,'#FFF8E6'); gr.addColorStop(1,'#FCE7B2'); g.fillStyle=gr; g.fillRect(0,0,W,H);
  g.strokeStyle='#E8A81C'; g.lineWidth=18; g.strokeRect(40,40,W-80,H-80); g.strokeStyle='#241E33'; g.lineWidth=3; g.strokeRect(72,72,W-144,H-144);
  g.fillStyle='#241E33'; g.textAlign='center';
  const F=(w,sz,f)=>`${w} ${sz}px ${f||"'Fredoka','Trebuchet MS',sans-serif"}`;
  g.font=F(700,34); g.fillText('BIZZING BEE · CERTIFICATE', W/2, 170);
  g.font=F(800,96); g.fillText(String(c.name||'').slice(0,24), W/2, 600);
  g.font=F(600,40,"'Nunito','Segoe UI',sans-serif"); g.fillText(x.what, W/2, 680);
  g.font=F(800,58); g.fillText(x.title.slice(0,46), W/2, 770);
  g.font=F(600,30,"'Nunito','Segoe UI',sans-serif"); g.fillStyle='#5b5470'; g.fillText((x.t?new Date(x.t):new Date()).toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}), W/2, 860);
  g.fillText('Earned on evidence: right answers, on more than one day.', W/2, 910);
  const imgs=[]; const add=(src,x0,y0,s)=>imgs.push(new Promise(r=>{ const im=new Image(); im.onload=()=>{ try{ g.drawImage(im,x0,y0,s,s); }catch(e){} r(); }; im.onerror=()=>r(); im.src=src; }));
  try{ const m=mascotSVG('happy'); add('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(m.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"')), W-430, 230, 260); }catch(e){}
  if(withAv){ try{ const h=String(avatarSVG(c.avatar||'bizzy',384)||''); const m=h.match(/<img[^>]*src="([^"]+)"/);
      const src=m?m[1]:(/^\s*<svg/.test(h)?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(/xmlns=/.test(h)?h:h.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"')):''); if(src) add(src,170,230,260); }catch(e){} }
  Promise.all(imgs).then(()=>res(cv)); }); }
function viewParent(){
  const S=state;
  /* THE PLAN CARD SAYS TODAY'S RULE (road to 4.5, P0.23), read from the family engine (sbRule, BZ_AVATARS):
     worlds 1–2 free; the rest with the family plan or one at a time for coins the child EARNED. It said
     two worlds and "Level-Up to Level 5 … or go Premium" — a ladder that no longer opens anything — while the
     Shop sold worlds 3–8 for coins, and its button opened the old Premium page with prices the plans do
     not charge. It opens the plan sheet (SB_TIERS) now. Guard: tests/trust-v2.cjs §7. */
  const fam=familyPlan(), R=sbRule()||{}; let tierName=''; try{ tierName=SB_ENT.isPaid()?SB_ENT.tier().name:''; }catch(e){}
  const avLine=R.rare?` Avatars: Commons are free; Rares ${R.rare} coins, Epics ${R.epic}, a Legendary ${R.legendary} after its learning milestone — always coins earned by learning, never money.`:'';
  const sub=fam
    ? {title:(tierName?tierName+' · ':'')+'family plan',body:`Every world is open${R.n?' — all '+R.n:''}, with its avatar packs.`+avLine,btn:'Manage plan'}
    : {title:'Free plan',body:worldRuleTxt()+avLine,btn:'See the plans'};
  const num=(v,l)=>`<div class="pg-num"><b>${v}</b><span>${l}</span></div>`;
  const kids=(S.children.length?S.children:[demo()]).map((k,i)=>`<section class="sb-card pz-kid">
      <div class="pz-kid-h"><span class="pz-av" aria-hidden="true">${avatarSVG(k.avatar,60)}</span>
        <span class="sbs-bt"><b>${esc(k.name)}</b><span>Ages ${ageBandOf(k).n} · ${THEME_LABEL[k.theme]||'Bizzing Bee'}</span></span>
        ${i===S.activeIdx?`<span class="pg-on">${iconSVG('check',16,3)} Active</span>`:`<button class="sbs-btn" data-act="selectChild" data-arg="${i}">Switch</button>`}</div>
      <div class="pg-nums">
        ${(()=>{ /* A band nobody has measured yet says so in words (audit v4 §4): this tile printed '…'
             for every child still calibrating, which read as a value that had not loaded. */
          const kb=beeBand(k), ev=Math.round(bandEvidence(k));
          return kb.calibrating
            ? `<div class="pg-num sb-pz-band" data-band="none" title="Word difficulty is measured from graded words — about ${BAND_MIN_EV} of them, or the placement test"><b>Not yet</b><span>after ~${BAND_MIN_EV} graded words · ${Math.min(ev,BAND_MIN_EV)} so far</span><span>word difficulty</span></div>`
            : `<div class="pg-num sb-pz-band" data-band="${kb.band}" title="${kb.tier} — the step proven across all activities"><b>${kb.band} of 6</b><span>word difficulty</span></div>`; })()}
        ${num((k.acc||0)+'%','accuracy')}${num(goodDaysThisWeek(k),'good days this week')}</div>
      ${S.children.length?(S.delSpeller===i
        ? `<div class="pg-ask"><p>Delete ${esc(k.name)} and everything they have earned? Progress, words, coins and levels go permanently — here and in any backup.</p>
            <div class="pg-btns"><button class="sbs-btn pg-bad" data-act="delSpeller" data-arg="${i}">Delete permanently</button><button class="sbs-btn" data-act="askDelSpeller" data-arg="${i}">Cancel</button></div></div>`
        : `<button class="pg-link" data-act="askDelSpeller" data-arg="${i}">Remove speller</button>`):''}
      </section>`).join('');
  const oneThing=(()=>{ try{ const t=parentTips()[0]; if(!t) return '';
    return `<section class="sbs-block sbs-now pz-one"><div class="sbs-bt"><span>Tonight's one thing</span><b>${t.text}</b></div></section>`; }catch(e){ return ''; } })();
  const door=(t,s,btn,attr)=>`<section class="sbs-block"${attr||''}><div class="sbs-bt"><b>${t}</b><span>${s}</span></div>${btn}</section>`;
  return `<div class="pg-btns"><button class="sbs-go" data-act="printReport">${iconSVG('print',18,2.2)} Weekly report</button><button class="sbs-btn" data-act="addChild">${iconSVG('plus',18,2.4)} Add child</button></div>
    ${oneThing}
    <h2 class="sbs-h2">Spellers</h2>
    <div class="pz-kids">${kids}</div>
    ${door("Teacher's Corner",'Set homework for the spellers on this device — practice word lists, Atlas stops and chapters — and print the answer keys.','<button class="sbs-btn" data-act="openTeacher">Open</button>',' data-pz-teach')}
    ${door(sub.title,sub.body,`<button class="sbs-btn" data-act="openTiers">${sub.btn}</button>`)}
    ${advParentLine()}
    ${reportCardHTML(active())}${parentAnalytics()}
    ${explorerCard(active(),{title:'Beyond spelling'})}
    ${parentReviseCard()}
    ${parentActivityCard()}
    ${(()=>{ const rs=state.wordReports||[]; if(!rs.length) return '';
      return `<h2 class="sbs-h2">Reported word fixes</h2>
      <section class="sb-card"><p class="pg-s">${rs.length} flagged by your speller. The app is fully offline — copy these and share them with us to get the dictionary corrected.</p>
        <ul class="pg-rows pz-rep">${rs.slice().reverse().map(r=>`<li><span class="sbs-bt"><b>${esc(r.w)}</b><span>${esc(r.issue)} · ${esc(r.when)}</span>${r.d?`<span>meaning: ${esc(trunc(r.d,110))}</span>`:''}</span></li>`).join('')}</ul>
        <div class="pg-btns"><button class="sbs-btn" data-act="copyReports">Copy all</button><button class="sbs-btn" data-act="clearReports">Clear</button></div></section>`; })()}
    ${certCard()}
    <h2 class="sbs-h2">Bee day</h2>
    <section class="sb-card">
      ${(()=>{ const ms=milestone(), m=active().milestone||{};
        return `<p class="pg-s">${ms?`<b>${ms.days} ${ms.days===1?'day':'days'}</b> to ${esc(ms.label)}.`:'The day of the next bee, for the weekly report and the coaching tips.'} It is shown here only, never on a child’s screen.</p>
        <div class="pg-btns"><input class="pg-in" type="text" data-inp="profMsLabel" data-fkey="profMsLabel" value="${escA(m.label||'')}" maxlength="30" placeholder="Which bee" aria-label="Which bee"><input class="pg-in" type="date" data-chg="profMsDate" value="${escA(m.date||'')}" aria-label="The day of the bee"></div>`; })()}
    </section>
    ${cloudCard()}
    ${backupCard()}`;
}
// ===== Subscription tier sheet (pricing) =====
function tierEntRows(t){ const e=t.ent;
  const wc=(e.words>=SB_COUNT.graded()?'All ':'')+fmtN(e.words)+' words';
  /* worlds and their avatar packs are the family engine's rule (sbWorldsFor), not the old plan shape */
  const W=sbWorldsFor(t.id), R=sbRule();
  const worlds=W.all?('Every world'+(W.n?' — all '+W.n:'')):('Worlds 1–'+W.open+(R?' (more for '+R.world+' earned coins each)':''));
  const packs=W.all?'Every avatar pack':'The avatar packs of open worlds';
  const rows=[[1,wc],[e.lists,'Word lists'],[e.concepts,'Concepts'],[e.trainTools,'Train tools (idioms, typing, vocab)'],[1,e.games==='all'?'All games':'Basic games'],[1,worlds],[1,packs],e.startCoins?[1,fmtN(e.startCoins)+' start coins']:null];
  return rows.filter(Boolean).map(([on,r])=>`<li${on?'':' class="no"'}>${iconSVG(on?'check':'close',16,2.8)}<span>${on?'':'<span class="sb-sr">Not included: </span>'}${esc(r)}</span></li>`).join(''); }
/* the sheets of these pages: the page's own look on a flat panel (index.html .pg-ov, .pg-sheet), in the world's palette */
const pgSheet=(close,z,label,inner,wide)=>`<div class="sbs pg-ov"${skinAttrs(';z-index:'+z)} data-act="${close}"><div class="mep pg-sheet${wide?' wide':''}" data-act="noop" role="dialog" aria-modal="true" aria-label="${escA(label)}">
  <div class="pg-sheet-h"><h2>${label}</h2><button class="sbs-x" data-act="${close}" aria-label="Close">${iconSVG('close',22,2.4)}</button></div>${inner}</div></div>`;
function viewTiersSheet(){ const S=state; const cur=(window.SB_ENT?SB_ENT.tierId():'free'); const up=S.tierUpsell;
  /* Testing unlock overrides every entitlement, so a plan change here looks like it did
     nothing. Say it plainly rather than letting the sheet lie. */
  const devNote=S.devUnlock?`<p class="pg-ask"><b>Testing unlock is on.</b> Every plan's features are open regardless of what you pick here — switch it off in Settings → Testing tools to see a plan as a family sees it.</p>`:'';
  const col=(id)=>{ const t=SB_TIERS[id]; const isCur=id===cur;
    const price=t.priceMo?('$'+t.priceMo.toFixed(2)+'/mo · $'+t.priceYr+'/yr'):'Free';
    return `<section class="sb-card pz-plan${isCur?' on':''}"><h3 class="pg-h3">${esc(t.name)}</h3><b class="pz-price">${price}</b><p class="pg-s">${esc(tierBlurb(t))}</p><ul>${tierEntRows(t)}</ul>
      ${isCur?`<span class="pg-on">${iconSVG('check',16,3)} Your plan</span>`:`<button class="sbs-btn" data-act="chooseTier" data-arg="${id}">${id==='free'?'Switch to Free':'Choose '+esc(t.name)}</button>`}</section>`; };
  const addon=SB_ADDONS.advanced, owned=(()=>{ try{ return !!SB_ENT.hasAddon('advanced'); }catch(e){ return false; } })();
  return pgSheet('closeTiers',135,'Choose your plan',`${devNote}<p class="pg-s">${up?`${esc(up.label)} is part of the ${esc((SB_TIERS[up.need]||{}).name||'a higher')} plan — upgrade to unlock it.`:'Prices in USD. Regional pricing applies at checkout (Phase 2). Change or cancel anytime.'}</p>
      <div class="pg-3">${['free','beginner','regional'].map(col).join('')}</div>
      <section class="sbs-block"><div class="sbs-bt"><b>${esc(addon.name)} · +$${addon.priceYr}/yr</b><span>${esc(factFill(addon.blurb))}</span></div>
        ${owned?`<span class="pg-on">${iconSVG('check',16,3)} Active</span>`:`<button class="sbs-btn" data-act="buyAddon" data-arg="advanced">${addon.built?`Unlock &middot; $${addon.priceYr}/yr`:'Notify me'}</button>`}</section>
      <p class="pg-s">Local preview — real billing (Stripe / Razorpay) connects in Phase 2. Plans are managed by a parent.</p>`,1); }
// ===== Parent / admin auth sheet =====
function viewAuthSheet(){ const S=state; const signup=S.authSheet==='signup';
  return pgSheet('closeAuth',136,signup?'Create parent account':'Parent sign in',`<p class="pg-s">${'Accounts are for grown-ups — kids just play. '+((window.SB_AUTH&&SB_AUTH.isCloud)?'Your email is the account; your child never signs in to anything.':'(Local preview — this account stays on this device.)')}</p>
      ${signup?`<input class="pg-in" data-inp="authName" placeholder="Your name" aria-label="Your name" autocomplete="off">`:''}
      <input class="pg-in" data-inp="authEmail" placeholder="you@email.com" aria-label="Email" autocomplete="off" autocapitalize="off">
      <input class="pg-in" data-inp="authPw" type="password" placeholder="Password" aria-label="Password" autocomplete="off">
      ${S.authErr?`<p class="pg-err" role="alert">${esc(S.authErr)}</p>`:''}
      <button class="sbs-go" data-act="${signup?'doSignUp':'doSignIn'}">${signup?'Create account':'Sign in'}</button>
      <button class="sbs-btn" data-act="openAuth" data-arg="${signup?'signin':'signup'}">${signup?'Have an account? Sign in':'No account yet? Create one'}</button>`); }
/* ===== Cloud backup: the consent screen, the off switch, and restore =====
   The consent screen is deliberately wordy. It is the one place a parent decides that
   something about their child leaves the device, and a switch labelled "sync" would
   not be consent to anything. What it promises is enforced in supabase-sync.js
   (an allow-list of fields) and in the schema (no column for a name or an age). */
function viewCloudSheet(){ const S=state; const m=S.cloudSheet;
  const err=S.cloudErr?`<p class="pg-err" role="alert">${esc(S.cloudErr)}</p>`:'';
  if(m==='off') return pgSheet('closeCloud',137,'Turn cloud backup off?',`
    <p>This withdraws your consent and <b>deletes everything already uploaded</b> — every speller record and every progress record on your account. Nothing on this device is touched; your child keeps playing exactly as they are.</p>
    <div class="pg-btns"><button class="sbs-btn pg-bad" data-act="cloudOff">${S.cloudBusy?'Deleting…':'Turn off &amp; delete'}</button><button class="sbs-btn" data-act="closeCloud">Keep it on</button></div>${err}`);
  if(m==='restore'){
    const list=S.cloudList;
    const body = list===null ? `<p class="pg-s" role="status">Looking for backed-up spellers…</p>`
      : (!list.length ? `<p class="pg-s">No backed-up spellers on this account yet.</p>`
        : list.map((r,i)=>{
            const here=(S.children||[]).some(c=>c.cid===r.row.id);
            const when=r.updated_at?new Date(r.updated_at).toLocaleDateString():'';
            return `<section class="sb-card"><div class="pz-kid-h"><span class="pz-av" aria-hidden="true">${avatarSVG(r.row.avatar||'bizzy',60)}</span>
                <span class="sbs-bt"><b>${esc(r.row.display_name||'Speller')} · Level ${+r.row.spell_level||1}</b><span>${when?'Last saved '+esc(when):'Backed up'}</span></span>
                ${here?'<span class="pg-s">On this device</span>':''}</div>
              ${here?'':`<div class="pg-btns">
                <input class="pg-in" id="cldn-${i}" placeholder="First name or nickname" aria-label="First name or nickname">
                <select class="pg-in" id="clda-${i}" aria-label="Age range">${AGE_BANDS.map(b=>`<option value="${b.k}"${b.k===bandForAge(9).k?' selected':''}>Ages ${b.n}</option>`).join('')}</select>
                <button class="sbs-btn" data-act="cloudAdd" data-arg="${i}">Restore</button></div>`}
            </section>`; }).join(''));
    return pgSheet('closeCloud',137,'Restore a speller',`
      <p class="pg-s">Their progress is on your account. Their <b>name and age range were never uploaded</b>, so add those here — they stay on this device.</p>
      ${body}${err}<button class="sbs-btn" data-act="closeCloud">Done</button>`);
  }
  const signed=(window.SB_AUTH&&SB_AUTH.current())||null;
  const ul=(...a)=>`<ul class="pg-ul">${a.map(t=>`<li>${t}</li>`).join('')}</ul>`;
  return pgSheet('closeCloud',137,"Back up your spellers' progress",`
    <p class="pg-s">So a lost, wiped or replaced tablet does not cost months of practice — and so the same progress opens on a second device.</p>
    <section class="sb-card"><h3 class="pg-h4">What gets uploaded</h3>
        ${ul('A label taken from their avatar — “Fox”, “Panda”','Their spelling level, avatar and world','Practice progress: words, scores, coins, days practised')}
      <h3 class="pg-h4">What never leaves this device</h3>
        ${ul('<b>The name you typed for them</b> — real name or nickname, neither is uploaded','<b>Their age</b>','Anything else that could identify them — the database has no column for it')}</section>
    <p class="pg-s">Records are stored against a random id on our database host, Supabase, and are readable only by your account. You can turn this off and delete everything in one tap, any time. <a href="privacy.html">Read the full notice</a></p>
    ${signed
      ? `<button class="sbs-go" data-act="cloudAgree">${S.cloudBusy?'Turning on…':'I’m the parent — turn backup on'}</button>`
      : `<button class="sbs-go" data-act="openAuth" data-arg="signup">Create a parent account first</button>`}
    ${err}<button class="sbs-btn" data-act="closeCloud">Not now</button>`);
}
function bkNames(children){ return (children||[]).map(c=>String((c&&c.name)||'').trim().toLowerCase()).filter(Boolean); }
function backupBlob(){ try{ save(); }catch(e){}
  const keys={}; bkKeys(false).forEach(k=>{ keys[k]=SB_STORE.getKey(k); });
  const names=bkNames(state.children); const family={};
  try{ const w=SB_STORE.getJSON('wallet',null); if(w&&w.kids){ const kids={}; names.forEach(n=>{ if(w.kids[n]) kids[n]=w.kids[n]; }); if(Object.keys(kids).length) family['bizzing.wallet']={v:w.v||1,kids}; } }catch(e){}
  try{ const a=SB_STORE.getJSON('activity',null); if(a&&Array.isArray(a.s)){ const s=a.s.filter(x=>x&&x.a==='bee'&&names.indexOf(String(x.who||'').trim().toLowerCase())>=0); if(s.length) family['bizzing.activity']={v:a.v||1,s}; } }catch(e){}
  return { app:'bizzing-bee', kind:'household-backup', v:1, at:Date.now(), keys, family }; }
function backupFileName(){ const n=(state.children||[]).map(c=>String((c&&c.name)||'').replace(/[^A-Za-z0-9]/g,'')).filter(Boolean).join('-');
  return 'bizzing-bee-'+(n||'household')+'-'+todayKey()+'.json'; }
function bkFamilyDrop(names){ try{ const a=SB_STORE.getJSON('activity',null);
    if(a&&Array.isArray(a.s)){ a.s=a.s.filter(x=>!(x&&x.a==='bee'&&names.indexOf(String(x.who||'').trim().toLowerCase())>=0)); SB_STORE.setJSON('activity',a); } }catch(e){} }
function eraseHousehold(){ const names=bkNames(state.children); bkKeys(true).forEach(k=>{ try{ SB_STORE.delKey(k); }catch(e){} }); bkFamilyDrop(names); }
function backupCard(){ const S=state;
  const eraseConfirm=S.bkAsk==='erase'?`<div class="pg-ask sb-bk-confirm"><p>Erase everything Bizzing Bee keeps on this device — every speller, their words, progress and settings — and start again? This cannot be undone unless you have a backup file. Bizzing coins are shared with your family's other Bizzing apps and stay in the family wallet.</p>
      <div class="pg-btns"><button class="sbs-btn pg-bad" data-act="bkEraseGo">Erase everything</button><button class="sbs-btn" data-act="bkCancel">Cancel</button></div></div>`:'';
  return `<h2 class="sbs-h2">Backup, restore and erase</h2>
  <section class="sb-card sb-backup"><p class="pg-s">The whole household in one file on your own device — nothing is sent anywhere. Each of these asks for the grown-up PIN again. The PIN is a deterrent, not a lock.</p>
    <div class="pg-btns"><button class="sbs-btn" data-act="bkDownload">Download a backup</button>
      <label class="sbs-btn">Restore from a file<input type="file" accept=".json,application/json" data-file="bkPick" aria-label="Restore from a backup file" class="sb-sr"></label>
      <button class="sbs-btn pg-red" data-act="bkAskErase">Erase everything…</button></div>
    ${S.bkMsg?`<p class="sb-bk-msg pg-s" role="status" style="font-weight:700;color:${S.bkMsg.bad?'var(--bad)':'var(--good)'}">${esc(S.bkMsg.t)}</p>`:''}
    ${bkRestoreConfirm()}${eraseConfirm}
  </section>`; }
function cloudCard(){
  const st=(window.SB_SYNC&&SB_SYNC.status())||{configured:false};
  const signed=(window.SB_AUTH&&SB_AUTH.current())||null;
  const when=(t)=>t?new Date(t).toLocaleString():'never', btn=(act,arg,l,x)=>`<button class="sbs-btn${x||''}" data-act="${act}"${arg?` data-arg="${arg}"`:''}>${l}</button>`;
  let body, ctrl='';
  if(!st.configured){
    body='Everything in this app — names, ages, progress, scores — lives in this browser on this device. Nothing leaves it unless a grown-up switches on the optional cloud backup, and a child’s name and age never leave it at all. No analytics, no ads, no third parties. Deleting a profile (or clearing this site’s browser data) erases it permanently.';
  } else if(!st.consented){
    body='Right now this app is <b>offline only</b> — your child’s names, ages and progress live in this browser and nothing is sent anywhere. You can optionally back up progress to your parent account so a wiped tablet does not cost months of work. Names and ages are never uploaded.';
    ctrl=btn('openCloud','consent','Set up cloud backup')+btn('cloudRestore','','Restore a speller');
  } else {
    body=`Cloud backup is <b>on</b> for ${esc((signed&&signed.email)||'your account')}. Spelling levels, avatars and progress are backed up under an avatar label; <b>names and ages are not, and cannot be</b>. Last backup: ${esc(when(st.lastPush))}.${st.error?' <span style="color:var(--bad,#D6453A)">Last attempt failed: '+esc(st.error)+'</span>':''}`;
    ctrl=btn('cloudPush','','Back up now')+btn('cloudRestore','','Restore a speller')+btn('openCloud','off','Turn off &amp; delete',' pg-red');
  }
  return `<h2 class="sbs-h2">Privacy — your child's data</h2>
    <section class="sb-card"><p class="pg-s">${body}</p><div class="pg-btns">${ctrl}<a class="sbs-btn" href="privacy.html">Read the full Privacy &amp; Parents' Notice</a></div></section>`;
}
/* the actions of these screens: they replace app3's stubs (SCR_ACTS.scrGrown) */
Object.assign(app, {
  progTab:(k)=>{ if(k==='parent'){ pinGate(()=>set({progTab:'parent'}),'Parent zone'); return; } set({progTab:'me'}); },
  closeTiers:()=>set({showTiers:false, showPaywall:false, tierUpsell:null}),
  chooseTier:(id)=>{ const c=active(); if(!window.SB_TIERS||!SB_TIERS[id]) return; SB_ENT.setTier(c,id); try{ state.premium=SB_ENT.isPaid(); }catch(e){} save(); try{ sfx(id==='free'?'tick':'win'); }catch(e){} if(id!=='free') burstConfetti(80); flash(id==='free'?'Switched to Free':('You’re on '+SB_TIERS[id].name+' 🎉')); render(); },
  buyAddon:(k)=>{ const c=active(); if(!window.SB_ADDONS||!SB_ADDONS[k]) return;
    if(!SB_ADDONS[k].built){ flash(SB_ADDONS[k].name+' is coming soon — you’ll be first to know'); return; }
    c.addons=c.addons||{}; c.addons[k]=1; save();
    // the advanced pack IS Advanced Mode; owning it switches the mode on, and the reveal
    // card then fires from render() off c.advOn
    if(k==='advanced'){ try{ if(window.ADV&&ADV.activate) ADV.activate(); }catch(e){} set({showTiers:false, tierUpsell:null}); return; }
    flash(SB_ADDONS[k].name+' added'); render(); },
  closeAuth:()=>set({authSheet:null, authErr:null}),
  authEmail:(v)=>{ state.auth_email=v; },
authPw:(v)=>{ state.auth_pw=v; },
authName:(v)=>{ state.auth_name=v; },
  /* signIn/signUp return a value in local mode and a promise once a backend is
     configured. Promise.resolve() flattens both, so neither path needs its own
     branch and a build with no backend behaves exactly as it always did. */
  doSignIn:()=>{ set({authErr:null, authBusy:true});
    Promise.resolve(SB_AUTH.signIn(state.auth_email||'', state.auth_pw||'')).then(r=>{
      state.authBusy=false;
      if(!r || r.error){ set({authErr:(r&&r.error)||'Could not sign in'}); return; }
      state.auth_pw='';
      set({authSheet:null}); flash('Signed in as '+esc((r.user&&(r.user.name||r.user.email))||'you'));
    }); },
  doSignUp:()=>{ set({authErr:null, authBusy:true});
    Promise.resolve(SB_AUTH.signUp(state.auth_email||'', state.auth_pw||'', state.auth_name||'')).then(r=>{
      state.authBusy=false;
      if(!r || r.error){ set({authErr:(r&&r.error)||'Could not create the account'}); return; }
      state.auth_pw='';
      /* Confirm-by-email is on by default in Supabase, so sign-up can succeed with
         no session yet. Saying that plainly beats a spinner that never resolves. */
      if(r.pending){ set({authErr:null}); flash(r.message||'Check your email to confirm the account'); return; }
      set({authSheet:null}); flash('Account created — welcome!');
    }); },
  /* ===== Cloud backup =====
     Every one of these routes through SB_LAZY.need('cloud'), because supabase-sync.js
     arrives on the idle queue and a parent can reach this card before it lands. */
  cloudNeed:(cb)=>{ if(window.SB_SYNC) return cb(); if(window.SB_LAZY) SB_LAZY.need('cloud',()=>cb()); },
  openCloud:(m)=>app.cloudNeed(()=>set({cloudSheet:m||'consent', cloudErr:null, cloudList:null})),
  closeCloud:()=>set({cloudSheet:null, cloudErr:null, cloudList:null}),
  /* The consent event itself. It cannot be reached without a signed-in parent, and the
     sheet that calls it has already spelled out what will and will not be sent — which
     is the whole point of making this a screen rather than a switch. */
  cloudAgree:()=>{ app.cloudNeed(()=>{
      if(!SB_AUTH.current()){ set({cloudErr:'Sign in first — the backup belongs to your account.'}); return; }
      set({cloudBusy:true});
      Promise.resolve(SB_SYNC.giveConsent()).then(()=>SB_SYNC.push()).then(r=>{
        state.cloudBusy=false;
        if(r&&r.error){ set({cloudErr:r.error}); return; }
        set({cloudSheet:null}); flash('Cloud backup is on'); }); }); },
  cloudOff:()=>{ app.cloudNeed(()=>{ set({cloudBusy:true});
      Promise.resolve(SB_SYNC.withdrawConsent()).then(r=>{
        state.cloudBusy=false;
        if(r&&r.error){ set({cloudErr:r.error}); return; }
        set({cloudSheet:null}); flash('Backup off — everything uploaded has been deleted'); }); }); },
  cloudPush:()=>{ app.cloudNeed(()=>{ flash('Backing up…');
      Promise.resolve(SB_SYNC.push()).then(r=>{ render();
        flash(r&&r.error ? 'Could not back up — '+r.error : 'Backed up'); }); }); },
  cloudRestore:()=>{ app.cloudNeed(()=>{ set({cloudSheet:'restore', cloudList:null, cloudErr:null});
      Promise.resolve(SB_SYNC.fetchAll()).then(r=>{
        if(r&&r.error){ set({cloudErr:r.error, cloudList:[]}); return; }
        set({cloudList:(r&&r.kids)||[]}); }); }); },
  /* Restoring asks for the name and the age HERE, on the device, because the server
     was never told them. That is the design working, not a missing field. */
  cloudAdd:(i)=>{ const row=(state.cloudList||[])[+i]; if(!row) return;
    const nEl=document.getElementById('cldn-'+i), aEl=document.getElementById('clda-'+i);
    const nm=((nEl&&nEl.value)||'').trim()||'Speller';
    /* an age RANGE, as onboarding and Settings ask (AGE_BANDS): c.ageBand is the value of record
       and c.age its midpoint (setAgeBand) — this sheet used to take an exact age in a number box */
    const band=(AGE_BANDS.find(b=>b.k===((aEl&&aEl.value)||''))||bandForAge(9)).k;
    if((state.children||[]).some(c=>c.cid===row.row.id)){ flash('That speller is already on this device'); return; }
    const kid=Object.assign({}, row.child, {name:nm}); setAgeBand(kid, band);
    state.children=(state.children||[]).concat([kid]); save();
    flash(esc(nm)+' restored'); set({cloudSheet:null, cloudList:null}); },
  /* Deleting a speller. COPPA gives a parent the right to delete their child's
     information, and the privacy notice says it can be done in the app — so it has to
     actually exist. Two taps, because the second tap destroys months of practice. */
  askDelSpeller:(i)=>set({delSpeller:(state.delSpeller===+i?null:+i)}),
  /* backup · restore · erase (FIX-BEE M3) — each re-asks the PIN at the moment it acts */
  bkDownload:()=>pinGate(()=>{ try{ const txt=JSON.stringify(backupBlob()); const blob=new Blob([txt],{type:'application/json'}); const u=URL.createObjectURL(blob);
      const a=document.createElement('a'); a.href=u; a.download=backupFileName(); document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000);
      state.bkMsg={t:'Saved '+backupFileName()+' — keep it somewhere safe.'}; render(); }catch(e){ state.bkMsg={t:'Could not save the file.',bad:1}; render(); } },'Backup — grown-ups only'),
  bkAskErase:()=>set({bkAsk:(state.bkAsk==='erase'?null:'erase'), bkPending:null, bkMsg:null}),
  bkEraseGo:()=>pinGate(()=>{ bkHalt(); eraseHousehold(); state.bkAsk=null; flash('Erased — Bizzing Bee is starting fresh'); bkHaltAndReload(); },'Erase everything — grown-ups only'),
  delSpeller:(i)=>{ const ch=state.children||[]; const k=ch[+i]; if(!k) return;
    const nm=k.name||'That speller';
    if(k.cid&&window.SB_SYNC) { try{ SB_SYNC.delChild(k.cid); }catch(e){} }
    /* keep the SAME child active (the index shifts when an earlier one goes), and if the
       active child is the one removed, the next one brings their own word book back */
    const wasActive=(+i===(state.activeIdx||0)); const keep=(+i<(state.activeIdx||0))?(state.activeIdx-1):(state.activeIdx||0);
    ch.splice(+i,1);
    state.children=ch;
    state.activeIdx=Math.max(0,Math.min(keep, ch.length-1));
    if(wasActive && ch.length){ try{ SB_SHELL.bookIn(ch[state.activeIdx]); }catch(e){} }
    state.delSpeller=null;
    save();
    if(!ch.length){ flash(esc(nm)+' removed'); set({screen:'onboarding', onbStep:0, addingMore:false, draft:{name:'',age:9,avatar:'bizzy',goal:10}}); return; }
    flash(esc(nm)+' removed — everything of theirs is deleted'); render(); },
  copyReports:()=>{ const rs=state.wordReports||[]; if(!rs.length) return;
    const txt=rs.map(r=>`${r.when} · ${r.w} · ${r.issue}${r.d?' · meaning: '+r.d:''}${r.s?' · sentence: '+r.s:''}`).join('\n');
    try{ navigator.clipboard.writeText(txt).then(()=>flash('Copied '+rs.length+' report'+(rs.length>1?'s':'')+' 📋')); }
    catch(e){ try{ const t=document.createElement('textarea'); t.value=txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); flash('Copied 📋'); }catch(e2){ flash('Couldn’t copy'); } } },
  clearReports:()=>{ state.wordReports=[]; save(); render(); flash('Reports cleared'); },
  progHeat:(v)=>set({progHeatKey:v}),
  progHeatPick:(k)=>set({progHeatKey:k}),
  moreTips:()=>set({tipPage:(state.tipPage||0)+1}),
  certPng:(id)=>{ const c=active(); const x=certList(c).find(y=>y.id===id); if(!x) return;
    const out=(cv)=>{ const url=cv.toDataURL('image/png'); const a=document.createElement('a'); a.href=url; a.download=('bizzing-bee-'+(c.name||'certificate')+'-'+x.title).toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,70)+'.png'; document.body.appendChild(a); a.click(); a.remove(); state._certMade=a.download; flash('Certificate saved as a picture'); };
    certDraw(x,c,true).then(cv=>{ try{ out(cv); }catch(e){ certDraw(x,c,false).then(cv2=>{ try{ out(cv2); }catch(e2){ flash('Could not make the picture on this device'); } }); } }); },
  reviseMisses:()=>{ const c=active(); const list=(c.missed||[]).slice(0,20); if(!list.length){ flash('No missed words yet — nice work!'); return; } state.sessionWords=list.map(m=>({w:m.w,d:m.d||'',s:m.s||'',p:m.p||'',o:m.o||'',r:m.r||'',y:m.y||3})); state.sessionLabel='Revise misses'; state.gi=0; app.startTrain(); },
  parentLogToggle:(i)=>{ i=+i; set({parentLogOpen: state.parentLogOpen===i?null:i}); },
  printReport:()=>{ try{ const c=active(); ensureLists(c); const t=todayKey();
    const w=window.open('','_blank'); if(!w){ flash('Allow pop-ups to print the report'); return; }
    const played=new Set(c.daysPlayed||[]); const dn=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const last7=[]; for(let i=6;i>=0;i--){ const d=new Date(); d.setDate(d.getDate()-i); const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); last7.push({on:played.has(k), label:dn[d.getDay()]}); }
    const daysThisWeek=last7.filter(x=>x.on).length;
    const RC=reportCard(c); const mastered=RC.mastery.retained;   // one number everywhere: mastered on evidence (FIX-BEE M2)
    const tsKey=(ts)=>{ const d=new Date(ts); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
    const recent=(c.activity||[]).filter(a=>a.ts && dayDiff(tsKey(a.ts), t)<=7);
    const sessions=recent.length; const totDone=recent.reduce((s,a)=>s+(a.done||0),0); const totRight=recent.reduce((s,a)=>s+(a.right||0),0);
    const acc=totDone?Math.round(totRight/totDone*100):0;
    const misses=(c.missed||[]).slice(0,24);
    const bnd=beeBand(c); const rk=rankOf(c);
    const E=(s)=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    const stat=(n,l)=>'<div class="stat"><b>'+n+'</b><span>'+l+'</span></div>';
    const dots='<ul class="days">'+last7.map(d=>'<li'+(d.on?' class="on"':'')+'>'+d.label+(d.on?'<span class="sr"> practised</span>':'')+'</li>').join('')+'</ul>';
    const missChips=misses.length?'<ul class="ws">'+misses.map(m=>'<li>'+E(m.w)+(m.n>1?' <span>×'+m.n+'</span>':'')+'</li>').join('')+'</ul>':'<p>No misses — great week!</p>';
    /* one printed page in the app's own look: black on white, flat grey cards, nothing outlined, nothing under 14px */
    const css="*{box-sizing:border-box}body{font:16px/1.45 'Hanken Grotesk',system-ui,-apple-system,'Segoe UI',Arial,sans-serif;color:#15171B;max-width:760px;margin:0 auto;padding:32px 28px;-webkit-print-color-adjust:exact;print-color-adjust:exact}h1{font-size:40px;font-weight:900;line-height:1.05;letter-spacing:-.03em;margin:0}h2{font-size:22px;font-weight:900;letter-spacing:-.02em;margin:30px 0 12px;break-after:avoid}p{margin:0 0 8px}header p,.foot{color:#596170}.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px}.stat{border-radius:16px;background:#F1F3F5;padding:16px;break-inside:avoid}.stat b{display:block;font-size:28px;font-weight:900;line-height:1.1}.stat span{font-size:14px;color:#596170}ul{list-style:none;margin:0;padding:0}.days{display:flex;gap:8px;margin-top:12px}.days li{flex:1;padding:10px 0;border-radius:12px;background:#F1F3F5;color:#596170;text-align:center;font-weight:700;font-size:15px}.days .on{background:#F5B01A;color:#15171B}.ws{display:flex;flex-wrap:wrap;gap:8px}.ws li{padding:6px 14px;border-radius:99px;background:#F1F3F5;font-weight:700}.ws span{font-weight:500;color:#596170}ol{margin:0;padding-left:22px}ol li{margin:0 0 8px}.go{margin-top:30px;min-height:52px;padding:0 26px;border:0;border-radius:14px;background:#F5B01A;color:#15171B;font:inherit;font-weight:800;font-size:17px;cursor:pointer}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}@media print{body{padding:0}button{display:none}}";
    const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Bizzing Bee — '+E(c.name)+'</title><style>'+css+'</style></head><body>'+
      '<header><h1>'+E(c.name)+'</h1><p>Bizzing Bee weekly report · '+new Date().toLocaleDateString()+' · Ages '+E(ageBandOf(c).n)+'</p></header>'+
      '<h2>This week at a glance</h2><div class="row">'+stat(daysThisWeek+'/7','Days practised')+stat(sessions,'Sessions')+stat(acc+'%','Accuracy')+'</div>'+dots+
      '<h2>Report card</h2><div class="row">'+stat(RC.time.feed?RC.time.minutes:'—','Active minutes · 7 days')+stat(RC.progress&&RC.progress.atlas?RC.progress.atlas.cleared:'—','Atlas stops cleared')+stat(RC.mastery.retained,'Mastered on two days')+stat(RC.mastery.due,'Due for a re-check')+stat(RC.mastery.slipped.length,'Slipped since mastered')+'</div>'+
      (RC.mastery.traps.length?'<p style="margin-top:12px"><b>Traps to help with:</b> '+RC.mastery.traps.map(t=>E(t.label)+' ('+t.words.map(E).join(', ')+')').join(' · ')+'</p>':'')+
      '<h2>Progress</h2><div class="row">'+stat(rk.level,'Rank · '+E(rk.name))+stat(mastered,'Words mastered')+stat(totRight,'Correct this week')+stat(bnd.band,'Word difficulty · '+E(bnd.tier))+'</div>'+
      '<h2>Words to revise ('+(c.missed||[]).length+')</h2>'+missChips+
      (milestone()?('<h2>Countdown</h2><p>'+esc(milestone().label)+' — <b>'+milestone().days+' days</b> to go.</p>'):'')+
      (function(){ try{ const sg=parentSignals();
        return '<h2>Practice habits</h2><div class="row">'+[['Consistency',sg.consistency],['Accuracy',sg.acc],['Coverage',sg.coverage],['Review health',sg.reviewHealth]].map(x=>stat(Math.max(0,Math.min(100,Math.round(x[1]||0)))+'%',x[0])).join('')+'</div>'+
               '<h2>Coach&#39;s corner — this week&#39;s tips</h2><ol>'+parentTips().slice(0,3).map(t=>'<li>'+t.text+'</li>').join('')+'</ol>'; }catch(e){ return ''; } })()+
      '<button class="go" onclick="window.print()">Print or save as PDF</button><p class="foot" style="margin-top:22px">Generated by Bizzing Bee · keep practising a little every day</p></body></html>';
    w.document.write(html); w.document.close(); setTimeout(()=>{ try{ w.focus(); }catch(e){} }, 300);
  }catch(e){ flash('Could not open the report'); } },
  metricPick:(k)=>set({metricSel:k})
});
