/* No screen tells a speller how long the road is.
   The Word Atlas said "0/102 stops" on Home, in the drawer and above the map. 102 is a
   mountain, not a map, and the bar beside it already carried the same information. This
   sweeps every child-facing screen for an "X / BIG" counter.
   COLLECTIONS ARE EXEMPT: "20/142 avatars", "3/80 badges" and "2/8 worlds" are the pleasure of a
   sticker album, not a workload — the count is the point, and hiding it would make the
   Hive worse. Only progress-through-work counters are barred.
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/no-big-totals.cjs */
const { chromium } = require('playwright');
const root=process.env.SB_ROOT||require('path').resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p))});
  const pg=await b.newPage({viewport:{width:1180,height:2400}});
  pg.on('pageerror',e=>console.log('ERR',e.message));
  await pg.goto('file://'+root+'/index.html'); await pg.waitForTimeout(3200);
  await pg.evaluate(()=>{ state.children=[{name:'T',avatar:'bee',coins:900,pow:{},lists:{default:{xp:30},journey:{xp:20}},
    activeList:'default',missed:[{w:'rhythm',n:2,ts:Date.now()}],unlockedThemes:['spellbound'],
    unlockedConcepts:{},unlockedLists:{},questPath:'journey',trail:{lap:1,done:{},chk:{},seen:{},elap:1,edone:{},echk:{}}}];
    state.activeIdx=0; state.screen='app'; try{loadConcepts();}catch(e){} });
  await pg.waitForTimeout(2500);
  const screens=[['tab:today','today'],['tab:learn','learn'],['tab:review','review'],['tab:explore','explore'],['tab:me','me'],
    ['openTrail','atlas'],['openCollection','hive'],['openMyLists','my lists'],['openGym','gym'],['openLore','lore'],['openBuilder','builder']];
  const hits={};
  for(const [act,name] of screens){
    try{ await pg.evaluate(a=>a.startsWith('tab:')?app.simpleTab(a.slice(4)):app[a]&&app[a](), act); }catch(e){}
    await pg.waitForTimeout(900);
    const t=await pg.evaluate(()=>document.body.innerText);
    // X/Y or "X of Y" where Y is 40 or more
    const m=[...t.matchAll(/(\d[\d,]*)\s*(?:\/|of)\s*(\d[\d,]*)/g)]
      .filter(x=>parseInt(x[2].replace(/,/g,''),10)>=40).map(x=>x[0]);
    if(m.length) hits[name]=[...new Set(m)];
  }
  // concepts library separately
  await pg.evaluate(()=>app.setNav('concepts')); await pg.waitForTimeout(1500);
  const t=await pg.evaluate(()=>document.body.innerText);
  const m=[...t.matchAll(/(\d[\d,]*)\s*(?:\/|of)\s*(\d[\d,]*)/g)].filter(x=>parseInt(x[2].replace(/,/g,''),10)>=40).map(x=>x[0]);
  if(m.length) hits['concepts']=[...new Set(m)];
  /* 19 Dec 2026 (the review): the Theme Journeys' tiles said "0/1,347", a theme's banner "0/1,347 mastered" and the
     Progress page "0 of 102 stops" — they say what is done now (app3-library.js, app3-grownups.js stopsWalked). Each
     screen waits for its own lazy file, then for its text to settle. */
  const big=(t)=>[...t.matchAll(/(\d[\d,]*)\s*(?:\/|of)\s*(\d[\d,]*)/g)].filter(x=>parseInt(x[2].replace(/,/g,''),10)>=40).map(x=>x[0]);
  for(const [name,go,grp,sel] of [['themes',"app.setNav('themes')",'scrLib','[data-act="openTheme"]'],
                                  ['theme',"app.openTheme('body')",'scrLib','.sb-content h1, .sb-content h2'],
                                  ['progress',"app.setNav('progress')",'scrGrown','.sb-content']]){
    await pg.evaluate(g=>new Promise(r=>{ setTimeout(()=>r(0),20000); try{ SB_LAZY.need(g,()=>r(1)); }catch(e){ r(0); } }), grp);
    await pg.evaluate(go); await pg.waitForSelector(sel,{timeout:20000}).catch(()=>{});
    let t='', n=0; for(;n<20;n++){ await pg.waitForTimeout(300); const u=await pg.evaluate(()=>document.body.innerText); if(u===t) break; t=u; }
    const shown=await pg.evaluate(()=>state.nav);
    if(!/themes|progress/.test(shown)) hits[name+' (never opened: nav '+shown+')']=['—'];
    const mm=big(t); if(mm.length) hits[name]=[...new Set(mm)];
    /* the sweep must SEE the line it guards: the fixture's child once had no trail.chk, SB_TRAIL_NEXT threw inside its
       try and returned null, and Progress drew no Word Atlas line at all — "0 of 102 stops" put back passed */
    if(name==='progress' && !/just setting off|stops? walked/.test(t)) hits['progress (no Word Atlas line drawn)']=['—'];
  }
  // collections keep their counts; everything else must not show a big total
  /* the collection totals are read from the app, not typed: the medal shelf changed size when
     streak medals retired and evidence medals arrived (FIX-BEE I4) */
  const tot=await pg.evaluate(()=>[SB_AVATARS.list.length, badgeDefs().length, THEMES.length]).catch(()=>[142,80,8]);
  const COLLECTION=new RegExp('^(\\d+)\\s*\\/\\s*('+tot.join('|')+')$');
  const bad={}; for(const k of Object.keys(hits)){
    const left=hits[k].filter(x=>!COLLECTION.test(x.replace(/\s+/g,''))); if(left.length) bad[k]=left; }
  await b.close();
  if(Object.keys(bad).length){ console.log('FAIL — a big total is shown to the speller:\n'+JSON.stringify(bad,null,1)); process.exit(1); }
  console.log('PASS — no screen shows a big work total (collection counts exempt)');
})();
