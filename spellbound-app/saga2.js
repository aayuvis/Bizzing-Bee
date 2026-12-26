/* Bizzing Bee — SAGA v2 · "Bizzy and the Great Unspelling" · Act I engines.
   Placeholder vector art (swaps for Claude Design drops). Words via nextWords (app3); audio via voice/d + say(). */
(function(){
  const W=()=>window;
  /* every engine's words come through the one door (app3 nextWords, games spec §1.1): kid-safe for
     this child, inside the level window, none of the last 150 again — and it logs what it serves */
  function pool(n,o){ try{ return window.nextWords(null,n,Object.assign({purpose:'drill'},o||{}))||[]; }catch(e){ return []; } }
  /* Every word an arcade game asked for, and whether it was spelled right.
     A game used to swallow its words: miss one mid-flight and the correct spelling went by
     in the same breath as the crash, so the one word you most needed to see was the one you
     never got. Engines record here as they go; the arcade result card reads it back and
     shows the round's words with their spellings (app3.js, arcadeResult).
     Keyed by lower-cased word so a word met twice in a round is one row — and a word missed
     at any point stays missed, because that is the row worth reading. */
  const WORDLOG={
    list:[],
    reset(){ this.list=[]; },
    add(w,ok){ try{
      if(!w||!w.w) return;
      const k=String(w.w).toLowerCase();
      const hit=this.list.find(x=>x.k===k);
      if(hit){ hit.ok=hit.ok&&!!ok; return; }
      this.list.push({k,w:w.w,d:w.d||'',ok:!!ok});
    }catch(e){} },
  };
  W().SB_WORDLOG=WORDLOG;
  const wlog=(w,ok)=>WORDLOG.add(w,ok);
  /* refilling word source: never cycles the same small batch - when a game runs long
     it draws a FRESH batch (still respecting the global 150-word no-repeat window). */
  function wordFeed(n,filter){ const f=filter||(w=>w&&w.w); let q=pool(n).filter(f);
    return { next(){ if(!q.length) q=pool(Math.max(14,n)).filter(f);
      return q.shift()||{w:'honey',d:'the sweet golden food that bees make'}; } }; }
  /* Robust n-word draw for the letter-typing engines. A single pool(n+k) draw can come
     back with ZERO words inside a length band once the difficulty range shifts to a rarer,
     longer slice (e.g. Band 6 'medium' pulls corpus y-bands 5-7, where few words are 3-9
     letters) — and the engines then instant-"win" on an empty host. This keeps drawing
     fresh batches until it has n words in [minLen,maxLen], deduped, so the field is never
     hollow. pickFresh backfills from used words when fresh runs low, so it always terminates. */
  function fillWords(n,minLen,maxLen){
    const ok=w=>w&&/^[a-z]+$/i.test(w.w||'')&&(w.w||'').length>=minLen&&(w.w||'').length<=maxLen;
    const out=[], seen=new Set();
    for(let tries=0; tries<8 && out.length<n; tries++){
      const batch=pool(Math.max(18,(n-out.length)*4)).filter(ok);
      for(const w of batch){ const k=nkey(w.w); if(!seen.has(k)){ seen.add(k); out.push(w); if(out.length>=n) break; } }
    }
    return out.slice(0,n); }

  /* Calm mode (Settings → Accessibility): gentler pacing, more time, no rush.
     Scales the shared CFG knobs in a direction that always eases pressure. */
  function calmCFG(cfg){ if(!window.SB_CALM||!cfg||typeof cfg!=='object') return cfg; const c={...cfg};
    if(c.speed) c.speed=+(c.speed*0.66).toFixed(2);
    if(c.fall) c.fall=+(c.fall*0.66).toFixed(2);
    if(c.time) c.time=Math.round(c.time*1.5);
    if(c.tick) c.tick=Math.round(c.tick*1.35);
    if(c.up) c.up=Math.round(c.up*1.45);
    if(c.gap) c.gap=Math.round(c.gap*1.25);
    if(c.rate) c.rate=+(c.rate*1.4).toFixed(2);
    if(c.haz) c.haz=+(c.haz*0.6).toFixed(4);
    if(c.pull) c.pull=+(c.pull*0.7).toFixed(2);   // Grand Prix: calm bends push out less
    return c; }

  /* ===== Evolution ladders — every saga game shows the hero evolving as the speller
     progresses, and the "champion" form is the ACHIEVABLE endpoint that unlocks the
     next chapter. The round keeps going afterwards so kids can chase the top form. ===== */
  const SG_EVO={
    snake:{unlock:5,max:8,forms:[[0,'🌱','Grass Snake'],[1,'🐍','Cobra'],[2,'🐲','Python'],[3,'🌊','Sea Serpent'],[4,'✨','Naga'],[5,'🌌','VASUKI']]},
    fly:{unlock:'pots',forms:[[0,'🐛','Grub'],[1,'🐝','Bee'],[2,'🦋','Flutter'],[3,'🦅','Sky Rider'],[4,'🌟','Sky King']]},
    maze:{unlock:'target',forms:[[0,'🐝','Forager'],[1,'🍯','Gatherer'],[2,'👑','Nectar Lord']]},
    race:{unlock:'place',forms:[[0,'🛵','Rookie'],[1,'🏍️','Racer'],[2,'🏎️','Ace'],[3,'🏆','Champion']]},
    hive:{unlock:'target',forms:[[0,'🐝','Speller'],[1,'📖','Wordsmith'],[2,'👑','Riddle Queen']]},
    moth:{unlock:'words',forms:[[0,'🔨','Tapper'],[1,'⚡','Quick Hands'],[2,'🌟','Moth Master']]},
    shield:{unlock:'phase2',forms:[[0,'🛡️','Squire'],[1,'⚔️','Knight'],[2,'👑','Shield Champion']]},
    catcher:{unlock:'words',forms:[[0,'🧺','Catcher'],[1,'🍯','Nimble'],[2,'🌟','Nectar Ace']]},
    simon:{unlock:'seqs',forms:[[0,'🎵','Chorus'],[1,'🎤','Soloist'],[2,'⭐','Headliner']]},
    stars:{unlock:'n',forms:[[0,'⭐','Stargazer'],[1,'🌟','Navigator'],[2,'🌌','Skyweaver']]},
    rhythm:{unlock:'words',forms:[[0,'🎵','Tapper'],[1,'🥁','Drummer'],[2,'🎼','Maestro']]},
    connect:{unlock:'n',forms:[[0,'✨','Stargazer'],[1,'🌟','Linker'],[2,'🌌','Constellation Master']]},
    blaster:{unlock:'n',forms:[[0,'👾','Gunner'],[1,'🔫','Sharpshooter'],[2,'🌟','Firewall Ace']]}
  };
  function sgEvo(host, key){
    const cfg=SG_EVO[key]||{forms:[[0,'⭐','Hero']]}; let cur=-1;
    const hud=host.querySelector('.sg-hud')||host.querySelector('.sg-racehud .sg-rh-row');
    let chip=null;
    if(hud){ chip=document.createElement('span'); chip.className='sg-evochip'; hud.insertBefore(chip, hud.firstChild); }
    function toast(f){ const t=document.createElement('div'); t.className='sg-evotoast';
      t.innerHTML='<span class="sg-evotoast-ic">'+f[1]+'</span><b>Evolved!</b><i>'+f[2]+'</i>';
      host.appendChild(t); setTimeout(()=>t.remove(),1700);
      try{ if(typeof sfx==='function') sfx('correct'); }catch(e){} }
    return { set(stage, onUnlock, unlockStage){
      let idx=0; for(let i=0;i<cfg.forms.length;i++) if(stage>=cfg.forms[i][0]) idx=i;
      if(idx!==cur){ const up=idx>cur; cur=idx; const f=cfg.forms[idx];
        if(chip){ chip.innerHTML=f[1]+' <b>'+f[2]+'</b>'; chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop'); }
        if(up&&idx>0) toast(f); }
      const uAt=(unlockStage!=null)?unlockStage:(cfg.forms.length-1);
      if(stage>=uAt && onUnlock){ onUnlock(3); }
    }, forms:cfg.forms };
  }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  // A speller-safe "meaning" line: the definition with the target word blanked out so
  // showing the clue never leaks its spelling. Returns '' if no usable definition.
  function meaningText(wobj){
    try{ const d=(wobj&&(wobj.d||wobj.def))||''; const w=(wobj&&wobj.w)||'';
      if(!d || d.length<6) return '';
      let m=d; if(w){ const re=new RegExp('\\b'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es|ing|ed)?\\b','ig'); m=m.replace(re,'•••'); }
      return m;
    }catch(e){ return ''; }
  }
  /* The clue marker is drawn, not a 💡. This one helper feeds the meaning line in
     every engine, so the emoji was on screen in all of them at once — and a bulb
     glyph is one of the widest platform variations there is. */
  function meaningHTML(wobj){ const m=meaningText(wobj); if(!m) return '';
    return '<div class="sg-cardmean"><svg class="sg-clue" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">'+
      '<path d="M8 1.6a4.4 4.4 0 0 0-2.6 7.95c.4.3.6.75.6 1.25h4c0-.5.2-.95.6-1.25A4.4 4.4 0 0 0 8 1.6z" '+
      'fill="currentColor" opacity=".9"/><path d="M6.4 12.6h3.2M6.9 14.2h2.2" stroke="currentColor" '+
      'stroke-width="1.5" stroke-linecap="round"/></svg>'+esc(m)+'</div>'; }
  function dlg(key){ // play a dialogue clip if present, else nothing (text always shows)
    try{ const a=new Audio('voice/d/'+key+'.mp3'); a.play().catch(()=>{}); return a; }catch(e){ return null; } }

  /* Rasterise a SAGA_ART sprite into a canvas-drawable <img> (cached). Returns the
     loaded image, or null while it loads / if the sprite is missing. Lets the
     canvas engines draw the real Claude Design art instead of primitive shapes. */
  const _imgCache={};
  function sgImg(name){
    if(name in _imgCache) return _imgCache[name];
    _imgCache[name]=null;
    const a=(window.SAGA_ART||{})[name]; if(!a) return null;
    const f=(a.frames&&a.frames[0])||a.svg||'';
    const vb=(a.vb||'0 0 120 120'), p=String(vb).split(/\s+/), w=(+p[2])||120, h=(+p[3])||120;
    // width/height are REQUIRED — without them the SVG <img> has 0 intrinsic size
    // and canvas drawImage() throws, which would kill the game loop.
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+(w*3)+'" height="'+(h*3)+'" viewBox="'+vb+'">'+f+'</svg>';
    const img=new Image(w*3,h*3);   // 3x raster: crisp when games draw sprites large on DPR canvases
    img.onload=()=>{ _imgCache[name]=img; };
    img.onerror=()=>{ _imgCache[name]=false; };  // never retry a broken sprite
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    return null;
  }
  function sgPreload(names){ (names||[]).forEach(sgImg); }

  /* Raster game-element sprites — Gemini-generated, transparent WebP in app-art/gart/.
     Loaded by URL and DECODED ONCE into a cached <img>, so drawing one per frame is a
     cheap cx.drawImage (no data-URI encode, no per-frame decode). Each engine keeps its
     primitive drawing as the fallback until the sprite is present, so a missing/loading
     texture never breaks the frame loop. Regenerate with voice/pipeline/game-sprites.py. */
  const _texCache={};
  function sgTex(name){ if(!name) return null; if(name in _texCache) return _texCache[name]||null;
    _texCache[name]=null; const img=new Image();
    /* a picture that did not come is asked for again (twice, a little later): one lost request used to leave a game without it for good */
    let miss=0; const src='app-art/gart/'+name+'.webp';
    img.onload=()=>{ _texCache[name]=img; }; img.onerror=()=>{ if(++miss<3) setTimeout(()=>{ img.src=src; },miss*1500); else _texCache[name]=false; };
    img.src=src; return null; }
  function sgTexPreload(names){ (names||[]).forEach(sgTex); }
  /* Build a 4-tone snake/skin palette [base, light, pale, dark] from one colour. */
  function tintPalette(col){ try{ const n=parseInt(col.slice(1),16); let r=(n>>16)&255,g=(n>>8)&255,b=n&255;
    const mix=(v,t,to)=>Math.round(v+(to-v)*t);
    const lt=t=>'#'+[mix(r,t,255),mix(g,t,255),mix(b,t,255)].map(x=>x.toString(16).padStart(2,'0')).join('');
    const dk=t=>'#'+[mix(r,t,0),mix(g,t,0),mix(b,t,0)].map(x=>x.toString(16).padStart(2,'0')).join('');
    return [col, lt(0.28), lt(0.6), dk(0.42)]; }catch(e){ return null; } }

  /* Rasterise a collectible AVATAR (window.SB_AVATAR) into a canvas-drawable <img>
     (cached by id). This is how the games show the REAL characters — Bizzy, the
     bee racers, the villains — instead of primitive blobs. */
  const _avCache={};
  function avImg(id){
    if(!id) return null;
    if(id in _avCache) return _avCache[id];
    _avCache[id]=null;
    try{
      // Avatars are RASTER art (avatars/<id>.webp / avatars/s/<id>.png thumb), not SVG.
      // SB_AVATAR returns an <img> tag — read its resolved src and load that straight for
      // canvas use. (The old code rasterised an SVG data-URI, which silently failed for
      // every photo avatar, so the chosen hero never appeared in any game.)
      let src='avatars/s/'+id+'.png';
      try{ if(typeof window.SB_AVATAR==='function'){ const s=window.SB_AVATAR(id,192,{outline:false});
        const m=s&&s.match(/src=["']([^"']+)["']/); if(m) src=m[1]; } }catch(e){}
      const img=new Image();
      img.onload=()=>{ _avCache[id]=img; };
      img.onerror=()=>{ _avCache[id]=false; };
      img.src=src;
    }catch(e){ _avCache[id]=false; }
    return null;
  }
  // The player's equipped avatar — but only if it actually has art; else Bizzy.
  function heroAv(){ try{ const id=(typeof active==='function' && active() && active().avatar);
    if(id && typeof window.SB_AVATAR==='function' && window.SB_AVATAR(id,40)) return id; }catch(e){}
    return 'bizzy'; }

  /* Rasterise a full WORLD_ART background plate (rich Claude Design illustration)
     into a canvas-drawable <img>, cached by id. This is how a game gets a real
     illustrated backdrop instead of a flat colour fill. */
  const _wCache={};
  function worldImg(id){
    if(!id) return null;
    if(id in _wCache) return _wCache[id];
    _wCache[id]=null;
    const a=(window.WORLD_ART||{})[id]; if(!a){ _wCache[id]=false; return null; }
    const vb=a.vb||'0 0 320 180', p=String(vb).split(/\s+/), w=(+p[2])||320, h=(+p[3])||180;
    const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(w*2.5)+'" height="'+Math.round(h*2.5)+'" viewBox="'+vb+'">'+(a.svg||'')+'</svg>';
    const img=new Image(Math.round(w*2.5),Math.round(h*2.5));   // 2.5x raster - crisp full-screen backdrops
    img.onload=()=>{ _wCache[id]=img; };
    img.onerror=()=>{ _wCache[id]=false; };
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
    return null;
  }
  /* The PAINTED play field. The vector plate above is a few dozen filled paths,
     and next to the painted act board the child has just walked across it reads
     as a diagram. Each world has a painting now (app-art/sgw-<world>.webp, built
     by voice/pipeline/saga-worlds.py), composed to be played over: open and
     low-contrast through the middle, detail pushed to the top and bottom edges,
     and a stop darker than daylight so a gold bee reads against it.
     The vector plate stays as the fallback while the JPEG is still loading and
     for any world that has no painting. */
  const _pCache={};
  function fieldImg(id){
    if(!id) return null;
    if(id in _pCache) return _pCache[id]||null;
    _pCache[id]=null;
    const img=new Image();
    img.onload=()=>{ _pCache[id]=img; };
    img.onerror=()=>{ _pCache[id]=false; };
    img.src='app-art/sgw-'+id+'.webp';
    return null;
  }
  /* cover-fit without distortion, whichever source we have */
  function coverDraw(cx,im,x,y,w,h){
    const ir=im.width/im.height, rr=w/h; let sw,sh,sx,sy;
    if(ir>rr){ sh=im.height; sw=sh*rr; sx=(im.width-sw)/2; sy=0; }
    else { sw=im.width; sh=sw/rr; sx=0; sy=(im.height-sh)/2; }
    cx.drawImage(im,sx,sy,sw,sh,x,y,w,h);
  }
  // Draw a world plate to fill a rect, cover-fit (crop, no distortion). Returns true if drawn.
  function drawWorld(cx,id,x,y,w,h){
    const pf=fieldImg(id);
    if(pf){ try{ coverDraw(cx,pf,x,y,w,h); return true; }catch(e){} }
    const im=worldImg(id); if(!im) return false;
    try{ const ir=im.width/im.height, rr=w/h; let sw,sh,sx,sy;
      if(ir>rr){ sh=im.height; sw=sh*rr; sx=(im.width-sw)/2; sy=0; }
      else { sw=im.width; sh=sw/rr; sx=0; sy=(im.height-sh)/2; }
      cx.drawImage(im,sx,sy,sw,sh,x,y,w,h); return true;
    }catch(e){ return false; }
  }

  /* =================== SGFX · the shared canvas render kit ===================
     Every canvas engine was drawing flat: solid fills, hard edges, four-pixel
     dots for pickups, no light and nothing left behind anything that moved. The
     engines are fine — what they lacked was a vocabulary. This is it, in one
     place, so a fix to how a pickup glows fixes it in five games at once.

     Everything here is cheap enough to run per frame at 60fps on a tablet: no
     shadowBlur in the hot path except on the small stuff, no per-pixel work. */
  const SGFX={
    /* a rounded rect on any browser */
    rr(cx,x,y,w,h,r){ if(cx.roundRect){ cx.beginPath(); cx.roundRect(x,y,w,h,r); return; }
      cx.beginPath(); cx.moveTo(x+r,y); cx.arcTo(x+w,y,x+w,y+h,r); cx.arcTo(x+w,y+h,x,y+h,r);
      cx.arcTo(x,y+h,x,y,r); cx.arcTo(x,y,x+w,y,r); cx.closePath(); },

    /* a pointy-top hexagon, because a honeycomb maze drawn out of rounded
       squares is not a honeycomb maze */
    hex(cx,cxp,cyp,r){ cx.beginPath();
      for(let i=0;i<6;i++){ const a=Math.PI/180*(60*i-90), x=cxp+r*Math.cos(a), y=cyp+r*Math.sin(a);
        i?cx.lineTo(x,y):cx.moveTo(x,y); } cx.closePath(); },

    /* a lit collectible: outer bloom, body gradient, specular highlight. The
       phase makes a field of them breathe slightly out of step with each other. */
    orb(cx,x,y,r,c1,c2,ph){
      const p=0.86+0.14*Math.sin((ph||0));
      const g=cx.createRadialGradient(x-r*0.35,y-r*0.4,r*0.1,x,y,r*2.6);
      g.addColorStop(0,c1); g.addColorStop(0.34,c2); g.addColorStop(1,'rgba(0,0,0,0)');
      cx.fillStyle=g; cx.beginPath(); cx.arc(x,y,r*2.6*p,0,7); cx.fill();
      const b=cx.createRadialGradient(x-r*0.4,y-r*0.45,r*0.05,x,y,r);
      b.addColorStop(0,'#FFFFFF'); b.addColorStop(0.35,c1); b.addColorStop(1,c2);
      cx.fillStyle=b; cx.beginPath(); cx.arc(x,y,r*p,0,7); cx.fill(); },

    /* a tile with a light source: top face brighter, a hairline rim, a shadow
       under it. Used for maze walls and for letter tiles. */
    tile(cx,x,y,w,h,r,top,bot,rim){
      cx.save(); cx.shadowColor='rgba(10,6,26,.45)'; cx.shadowBlur=Math.max(4,h*0.18); cx.shadowOffsetY=Math.max(2,h*0.08);
      const g=cx.createLinearGradient(0,y,0,y+h); g.addColorStop(0,top); g.addColorStop(1,bot);
      cx.fillStyle=g; SGFX.rr(cx,x,y,w,h,r); cx.fill(); cx.restore();
      if(rim){ cx.strokeStyle=rim; cx.lineWidth=Math.max(1,h*0.045); SGFX.rr(cx,x,y,w,h,r); cx.stroke(); }
      cx.fillStyle='rgba(255,255,255,.22)'; SGFX.rr(cx,x+w*0.12,y+h*0.09,w*0.76,h*0.20,h*0.10); cx.fill(); },

    /* --- particles ------------------------------------------------------
       One list per engine, spawned by the events worth noticing and drained by
       run(). Four kinds: spark, ring, text and mote (ambient drift). */
    spark(fx,x,y,n,cols,opt){ opt=opt||{};
      const sp=opt.speed||3.4, up=opt.up||0, g=opt.g==null?0.16:opt.g;
      for(let i=0;i<n;i++){ const a=opt.dir!=null?opt.dir+(Math.random()-0.5)*(opt.spread||1.4)
          :(i/n)*Math.PI*2+Math.random()*0.5;
        const v=sp*(0.5+Math.random());
        fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,g,rot:Math.random()*7,
          vr:(Math.random()-0.5)*0.5,life:1,decay:opt.decay||0.028,
          col:cols[i%cols.length],rx:opt.rx||3.6,ry:opt.ry||6.4}); } },
    ring(fx,x,y,col,opt){ opt=opt||{};
      fx.push({ring:1,x,y,r:opt.r0||6,gr:opt.grow||7,life:1,decay:opt.decay||0.045,
        col:col||'255,209,63',lw:opt.lw||5}); },
    say(fx,x,y,text,col){ fx.push({text,x,y,life:1.4,decay:0.02,col:col||'#E5533D',size:opt_size(text)}); },
    /* ambient motes: the slow drifting dust that makes a still background feel
       like air rather than a picture */
    motes(n,w,h){ const out=[]; for(let i=0;i<n;i++) out.push({x:Math.random()*w,y:Math.random()*h,
      r:0.7+Math.random()*1.8,vx:(Math.random()-0.5)*0.18,vy:-0.06-Math.random()*0.22,
      a:0.10+Math.random()*0.26,ph:Math.random()*7}); return out; },
    drawMotes(cx,list,w,h,t){ cx.save();
      for(const m of list){ m.x+=m.vx; m.y+=m.vy; if(m.y<-4){ m.y=h+4; m.x=Math.random()*w; }
        if(m.x<-4) m.x=w+4; if(m.x>w+4) m.x=-4;
        cx.globalAlpha=m.a*(0.55+0.45*Math.sin(t*0.002+m.ph));
        cx.fillStyle='#FFF6E0'; cx.beginPath(); cx.arc(m.x,m.y,m.r,0,7); cx.fill(); }
      cx.restore(); },

    run(cx,fx,scale){ if(!fx||!fx.length) return; scale=scale||1;
      for(let i=fx.length-1;i>=0;i--){ const f=fx[i]; f.life-=f.decay;
        if(f.life<=0){ fx.splice(i,1); continue; }
        const a=Math.max(0,Math.min(1,f.life));
        if(f.ring){ f.r+=f.gr; cx.strokeStyle='rgba('+f.col+','+a*0.9+')'; cx.lineWidth=f.lw*a;
          cx.beginPath(); cx.arc(f.x,f.y,f.r,0,7); cx.stroke(); }
        else if(f.text){ f.y-=1.3; cx.save(); cx.globalAlpha=a; cx.textAlign='center'; cx.textBaseline='middle';
          cx.font='800 '+(f.size||26)+'px Sono, ui-monospace, monospace';
          cx.lineWidth=6; cx.strokeStyle='rgba(255,255,255,.95)'; cx.strokeText(f.text,f.x,f.y);
          cx.fillStyle=f.col; cx.fillText(f.text,f.x,f.y); cx.restore(); }
        else { f.x+=f.vx; f.y+=f.vy; f.vy+=f.g; f.vx*=0.99; f.rot+=f.vr;
          cx.save(); cx.globalAlpha=a; cx.translate(f.x,f.y); cx.rotate(f.rot);
          cx.fillStyle=f.col; cx.beginPath(); cx.ellipse(0,0,f.rx*scale,f.ry*scale,0,0,7); cx.fill();
          cx.fillStyle='rgba(255,255,255,.5)'; cx.beginPath(); cx.ellipse(-1,-2,f.rx*0.4,f.ry*0.4,0,0,7); cx.fill();
          cx.restore(); } } },

    /* a motion trail: the last N positions of something, fading and narrowing.
       push() each frame, draw() once. */
    trail(){ return { pts:[], push(x,y,max){ this.pts.push({x,y});
        if(this.pts.length>(max||14)) this.pts.shift(); },
      draw(cx,col,w){ const p=this.pts; if(p.length<2) return; cx.save(); cx.lineCap='round';
        for(let i=1;i<p.length;i++){ const f=i/p.length;
          cx.strokeStyle='rgba('+col+','+(f*0.45)+')'; cx.lineWidth=(w||6)*f;
          cx.beginPath(); cx.moveTo(p[i-1].x,p[i-1].y); cx.lineTo(p[i].x,p[i].y); cx.stroke(); }
        cx.restore(); },
      clear(){ this.pts.length=0; } }; },

    /* the scrim that makes gameplay legible over a painting, plus the vignette
       that stops the play field looking like a flat rectangle of picture */
    scrim(cx,w,h,amt){ const g=cx.createLinearGradient(0,0,0,h);
      const a=amt==null?0.30:amt;
      g.addColorStop(0,'rgba(16,10,34,'+(a*1.15)+')'); g.addColorStop(0.45,'rgba(16,10,34,'+(a*0.62)+')');
      g.addColorStop(1,'rgba(16,10,34,'+(a*1.3)+')'); cx.fillStyle=g; cx.fillRect(0,0,w,h); },
    vignette(cx,w,h,amt){ const r=Math.max(w,h)*0.75;
      const g=cx.createRadialGradient(w/2,h/2,r*0.42,w/2,h/2,r);
      g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(10,6,24,'+(amt==null?0.42:amt)+')');
      cx.fillStyle=g; cx.fillRect(0,0,w,h); },

    /* screen shake: call hit() on impact, then wrap the frame in begin()/end() */
    shake(){ return { t:0, m:0, hit(m){ this.m=Math.max(this.m,m||6); this.t=1; },
      begin(cx){ if(this.t<=0) return; this.t-=0.07; const k=this.m*this.t*this.t;
        cx.save(); cx.translate((Math.random()-0.5)*k,(Math.random()-0.5)*k); this._on=1; },
      end(cx){ if(this._on){ cx.restore(); this._on=0; } } }; }
  };
  /* ==========================================================================
     SGUI — the screens AROUND the game, which is where these felt cheapest.

     Every engine had grown its own start card and its own end card, or gone
     without: keepFlying had a how-to, honeycombRun had an end card, spellShield
     and typeBlaster had neither and dropped the child straight in and straight
     out. Four dialects of the same two screens, and stars drawn as the text
     glyphs ★☆.

     THE THING NONE OF THEM DID: show the words. The result screen of a SPELLING
     game listed a score and a honey count and never once told a child which words
     they had just learned or which one beat them. That is the whole point of the
     round, and it was the one thing missing — so `result` takes the round's word
     log and prints it, right and wrong marked, each one tappable to hear again.
     A child who lost gets the thing they actually needed from losing.
     ========================================================================== */
  const SGUI = {
    /* Stars as drawn geometry rather than ★☆ glyphs, which render as a different
       shape on every platform and cannot animate. Each pops in on a delay so the
       third star lands last — the beat a child waits for. */
    stars(n, size){ size=size||34;
      /* NOT `.sg-stars` — unscrambleStars already owns that class for its tray of
         letter buttons, and its `min-height:64px` turned a 0-star result into a 64px
         band of nothing. Two components, one class name, and the older one wins on
         the properties the newer one does not set. */
      return '<div class="sg-rstars" role="img" aria-label="'+n+' of 3 stars">'+[0,1,2].map(i=>
        '<svg class="sg-rstar'+(i<n?' won':'')+'" style="animation-delay:'+(i*0.14+0.1).toFixed(2)+'s" '+
        'width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true">'+
        '<path d="M12 2.6l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.7 6.1 20.8l1.2-6.6L2.5 9.6l6.6-.9z" '+
        'fill="'+(i<n?'#F0B429':'#F4EFE4')+'" stroke="'+(i<n?'#C98A08':'#C3B7A1')+'" stroke-width="1.6" '+
        'stroke-linejoin="round"/></svg>').join('')+'</div>'; },

    /* A draining ring beats a bare number: the shape reads at a glance, and the
       last three seconds go red and pulse, so urgency is felt rather than read. */
    ring(pct, secs){ const R=26, C=2*Math.PI*R, hot=secs<=3;
      return '<svg class="sg-ring'+(hot?' hot':'')+'" viewBox="0 0 64 64" width="62" height="62" aria-hidden="true">'+
        '<circle cx="32" cy="32" r="'+R+'" fill="none" stroke="currentColor" stroke-width="5" opacity=".16"/>'+
        '<circle cx="32" cy="32" r="'+R+'" fill="none" stroke="'+(hot?'#E8458C':'#F0B429')+'" stroke-width="5" '+
        'stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+(C*(1-Math.max(0,Math.min(1,pct)))).toFixed(1)+'" '+
        'transform="rotate(-90 32 32)"/></svg><b class="sg-ring-n'+(hot?' hot':'')+'">'+secs+'</b>'; },

    howto(o){
      return '<div class="sg-howto"><div class="sg-howto-card">'+
        (o.art?'<div class="sg-howto-art">'+o.art+'</div>':'')+
        '<div class="sg-howto-h">'+o.title+'</div>'+
        '<div class="sg-howto-sub">'+o.sub+'</div>'+
        '<div class="sg-howto-steps">'+(o.steps||[]).map(t=>'<div class="sg-pw-legend">'+t+'</div>').join('')+'</div>'+
        '<button class="sg-rbtn go sg-howto-go" id="sg-howgo">'+(o.go||'Start')+'</button></div></div>'; },

    /* words: [{w, ok}] — the round, in order. Capped at 12 so a long round does
       not push the buttons off a phone; the count in the header stays honest. */
    result(o){ const ws=(o.words||[]), got=ws.filter(w=>w.ok).length;
      /* the app's own half of the card (app3 arcadePlay): this round's coins, the best score, the words missed */
      let rd=null; try{ rd=W().SB_ARC_ROUND?W().SB_ARC_ROUND.end(o):null; }catch(e){} SGUI._missed=(rd&&rd.missed)||[];
      const extra=!rd?'':'<div class="sg-end-row">'+(rd.isBest?'<span class="sg-end-best new">New best!</span>':rd.best?'<span class="sg-end-best">Best '+rd.best.toLocaleString()+'</span>':'')+
        (rd.coins&&o.pay!==false?'<span class="sg-pay">+'+rd.coins+' coin'+(rd.coins===1?'':'s')+'</span>':'')+'</div>';
      const nm=SGUI._missed.length, keep=(nm&&o.keep!==false)?'<button class="sg-rbtn sg-end-keep" data-keep>Keep '+(nm===1?'the missed word':'the '+nm+' missed words')+' to practise</button>':'';
      const list = ws.length ? '<div class="sg-wordsum">'+
        '<div class="sg-wordsum-h">'+got+' of '+ws.length+' spelled</div>'+
        '<div class="sg-wordrow">'+ws.slice(0,12).map(w=>
          '<button class="sg-wchip'+(w.ok?' ok':' no')+'" data-say="'+esc2(w.w)+'" title="Hear it again">'+
          esc2(w.w)+'</button>').join('')+'</div></div>' : '';
      return '<div class="sg-cardbox sg-endcard">'+
        '<div class="sg-end-h">'+(o.title||(o.win?'Round clear':'Out of time'))+'</div>'+
        (o.sub?'<div class="sg-end-sub">'+o.sub+'</div>':'')+
        SGUI.stars(o.stars||0)+
        '<div class="sg-end-score">'+((o.score|0).toLocaleString())+'<span>'+(o.scoreLabel||'points')+'</span></div>'+
        extra+list+keep+
        '<div class="sg-inrow sg-end-btns"><button class="sg-rbtn" id="sg-again">Play again</button>'+
        /* The old not-a-win label promised a map the arcade does not have (FIX-BEE v2 C5): the button
           returns to wherever the game was opened from, so it says so plainly. */
        '<button class="sg-rbtn go" id="sg-cont">'+(o.contLabel||(o.win?'Continue':'Done'))+'</button></div></div>'; },

    /* ◀ ▶ are typographic triangles, and they sit inside the one control a child
       HOLDS DOWN for a whole race: different weight in every font, flat monochrome
       boxes on some Androids, and no way to match the stroke of anything else drawn
       here. Geometry instead, inheriting currentColor so the pressed state works. */
    chev(d){ return '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">'+
      '<path d="M'+(d<0?'15 5l-7 7 7 7':'9 5l7 7-7 7')+'" fill="none" stroke="currentColor" '+
      'stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'; },

    /* wire the word chips so tapping one says it — the reason to show them */
    bind(el){ if(!el) return;
      el.querySelectorAll('[data-say]').forEach(b=>{ b.onclick=()=>{ try{ say(b.dataset.say); }catch(e){} }; });
      const k=el.querySelector('[data-keep]'); if(k) k.onclick=()=>{ (SGUI._missed||[]).forEach(x=>{ try{ addMiss({w:x.w,d:x.d||''},'mark'); }catch(e){} }); k.disabled=true; k.textContent='Kept in Review'; }; },
  };
  const esc2=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  W().SGUI = SGUI;

  /* ==========================================================================
     THE ENGINE KIT (games spec §1.4, §1.5, §1.6, §4.0, §5.0) — one clock, one miss
     card, one on-screen keyboard, one stage and one hub screen, shared by every game.
     Everything here is exported on window and reads nothing from the engines below,
     so a game, a hub or a test can use one piece without the others.
     ========================================================================== */

  /* ---- 1. ONE CLOCK (§1.4). Physics at a fixed 1/120 s, as many steps as real time needs,
     render once per animation frame. It pauses while the page is hidden, while the caller
     holds it, and while a miss card is up (SGUI.held): a clock that runs under the card a
     child is reading takes the time it was meant to give. Every timed thing in the games —
     a moving kart, a draining ring, a Sprint's seconds — runs on real time through this,
     never on `dt = Math.min(0.05, …)` (which slows the game on a slow phone) or on a
     setInterval that counts its own ticks (which slows the clock).
     ONE DEPARTURE FROM THE SPEC'S BODY (10 Oct 2026, P0.18 "gp-play (clock)"): the spec ran
     "at most 12 a frame" and carried what it could not run into the next frame. 12 steps is
     0.1 s, so a frame slower than 100ms — a busy phone, or the suite's 4× throttle on a loaded
     machine — ran behind the wall clock (the race at 93% under 8×, 73% under 16×, and GP7 red),
     and the carried backlog was then paid back up to 6× fast the moment frames recovered: the
     kart lurched forward. Now a frame runs every step its own time needs, up to the same 0.25 s
     clip (30 steps, ~1.5ms of physics even throttled), and nothing is carried past one step: a
     stall over 0.25 s is not play, and it is never fast-forwarded later either. A step is still
     1/120 s, so no physics changes. Guards: tests/engine-kit.cjs (frames of 50–240ms in full, no
     catch-up burst), tests/gp-play.cjs GP7. */
  const SG_MAX_STEPS=30;   // 30 × 1/120 s = the 0.25 s a single frame may count
  function sgLoop(update, render){ let acc=0, last=performance.now(), raf, held=false;
    function tick(now){ raf=requestAnimationFrame(tick); if(document.hidden||held||SGUI.held){ last=now; return; }
      acc+=Math.min(0.25,(now-last)/1000); last=now; let n=0;
      while(acc>=1/120 && n<SG_MAX_STEPS){ update(1/120); acc-=1/120; n++; }
      if(acc>=1/120) acc%=1/120;   // never a backlog to pay back later
      render(acc*120); }
    raf=requestAnimationFrame(tick);
    return { hold(v){ held=!!v; }, stop(){ cancelAnimationFrame(raf); } }; }
  W().sgLoop=sgLoop;

  /* A countdown for the timed text modes (Sprint, Level Challenge, timed trivia), on sgLoop.
     It writes the seconds into `el.textContent` IN PLACE and calls onTick only when the
     whole second changes — never a re-render of the view each second, which is what drops
     a phone's keyboard focus mid-word (gTick → render). onEnd fires once. */
  /* A countdown is not physics: it reads the real clock every frame rather than counting
     sgLoop's capped steps, so a phone that can only draw eight frames a second still ends a
     60-second Sprint after 60 seconds. It stops counting while hidden, held, or under a miss
     card, exactly like sgLoop. */
  function sgClock(secs, o){ o=o||{}; let left=+secs||0, shown=null, over=false, held=false, raf=0, last=performance.now();
    const vis=()=>{ last=performance.now(); }; document.addEventListener('visibilitychange',vis);   // time spent hidden is not play
    const fmt=o.fmt||(s=>String(s));
    function paint(){ const s=Math.max(0,Math.ceil(left-1e-9));
      if(s!==shown){ shown=s; try{ if(o.el) o.el.textContent=fmt(s); }catch(e){} try{ if(o.onTick) o.onTick(s,left); }catch(e){} } }
    function tick(now){ if(over) return; raf=requestAnimationFrame(tick);
      if(document.hidden||held||SGUI.held){ last=now; return; }
      left-=Math.min(1,Math.max(0,(now-last)/1000)); last=now;   // a slow frame still counts in full; only a stall over 1s is clipped
      if(left<=0){ left=0; over=true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange',vis); paint(); try{ if(o.onEnd) o.onEnd(); }catch(e){} return; }
      paint(); }
    paint(); raf=requestAnimationFrame(tick);
    return { left:()=>left, hold(v){ held=!!v; }, add(s){ left+=s; }, stop(){ over=true; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange',vis); } }; }

  /* ---- 2. ONE MISS CARD (§1.5). From the Warm-Up's miss screen: the child's letters over
     the word's, the letters that differ marked by SHAPE as well as colour (a wrong letter is
     struck through, a missing one is a dashed empty box, the right letter is underlined with
     a bar and a caret), the word spoken again, a note about THIS error — never the word's
     family in general — and Continue by Enter or a tap. Clocks hold while it is up.
     "aerial" typed "arial" used to get the Greek f→ph tip because the word is Greek; the
     note now comes from where the letters actually part company. */
  const SG_SOUNDS=[ /* one sound, several spellings — both halves of a miss must sit in ONE row */
    ['f',['f','ff','ph','gh']], ['k',['c','k','ck','ch','cc','q','qu','que']], ['s',['s','ss','c','sc','ce','se']],
    ['j',['j','g','dg','dge','ge','gi']], ['sh',['sh','ti','ci','ch','ssi','si','s','sci']], ['z',['z','zz','s','se','x']],
    ['air',['air','are','ar','ear','ere','eir','aer','ai','ae','a']], ['er',['er','ir','ur','or','ear','our','ar','yr','re']],
    ['ay',['a','ai','ay','ei','eigh','ey','ae']], ['ee',['e','ee','ea','ie','ei','y','ey','i','ae','oe']],
    ['oh',['o','oa','ow','oe','ou','ough','eau']], ['oo',['oo','u','ew','ue','ou','ui','o','eu']],
    ['eye',['i','y','igh','ie','ye','ei','ai']], ['ow',['ow','ou']], ['oy',['oi','oy']], ['aw',['aw','au','a','augh','ough','or','our','oa']],
    ['shun',['tion','sion','cian','ssion','tian','cion']], ['w',['w','wh']], ['n',['n','kn','gn','pn','nn']],
    ['m',['m','mb','mn','mm']], ['r',['r','wr','rh','rr']], ['g',['g','gh','gu','gg']], ['uh',['a','e','i','o','u','ou']],
  ];
  const SG_SUFFIX=/(able|ible|ance|ence|ancy|ency|ant|ent|ary|ery|ory|tion|sion|cian|eous|ious|uous|ous|cede|ceed|sede|ise|ize|ful|less|ness|ment|ly|er|or|ar)$/;
  function sgAlign(typed, word){ const a=String(typed||'').toLowerCase().slice(0,60), b=String(word||'').toLowerCase();
    const m=a.length, n=b.length, D=[]; for(let i=0;i<=m;i++){ D.push(new Array(n+1).fill(0)); D[i][0]=i; } for(let j=0;j<=n;j++) D[0][j]=j;
    for(let i=1;i<=m;i++) for(let j=1;j<=n;j++) D[i][j]=Math.min(D[i-1][j]+1, D[i][j-1]+1, D[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
    const cols=[]; let i=m, j=n;
    while(i>0||j>0){
      if(i>0&&j>0&&a[i-1]===b[j-1]&&D[i][j]===D[i-1][j-1]){ cols.push({t:a[i-1],w:b[j-1],op:'ok'}); i--; j--; }
      else if(i>0&&j>0&&D[i][j]===D[i-1][j-1]+1){ cols.push({t:a[i-1],w:b[j-1],op:'sub'}); i--; j--; }
      else if(j>0&&D[i][j]===D[i][j-1]+1){ cols.push({t:'',w:b[j-1],op:'del'}); j--; }
      else { cols.push({t:a[i-1],w:'',op:'ins'}); i--; } }
    return cols.reverse(); }
  /* Classify ONE miss by where the letters differ. Returns {k, label, line, rule}:
     k ∈ double | single | silent | sound | ie | suffix | vowel | letters | none. */
  function sgMissKind(word, typed){
    const w=String((word&&word.w)||word||'').toLowerCase(), t=String(typed||'').toLowerCase().trim();
    const rec=(word&&typeof word==='object')?word:{w:w};
    const R=(W().SB_COACH_RULES||{});
    const rule=k=>(R[k]&&R[k].check)||'';
    if(!w) return {k:'none',label:'',line:'',rule:''};
    if(!t) return {k:'letters',label:'Letter by letter',line:'Here it is, one letter at a time. Say each beat as you read it.',rule:''};
    if(t===w) return {k:'none',label:'',line:'',rule:''};
    const cols=sgAlign(t,w);
    /* word-index span of the differing zone, and the typed letters across it */
    let wi=0, ws=-1, we=-1, ts='', dbl=null, sgl=null, vow=0, nonVow=0;
    cols.forEach(c=>{
      if(c.op==='ok'){ wi++; return; }
      const at=wi; if(ws<0) ws=at; we=Math.max(we, c.op==='ins'?at:at+1);
      if(c.op==='del'){ if(w[at-1]===c.w||w[at+1]===c.w) dbl=c.w; }
      if(c.op==='ins'){ if(c.t===w[at-1]||c.t===w[at]) sgl=c.t; }
      const lt=c.t||'', lw=c.w||'';
      if((lt===''||/[aeiouy]/.test(lt))&&(lw===''||/[aeiouy]/.test(lw))) vow++; else nonVow++;
      if(c.op!=='ok') ts+=lt;
      if(c.op!=='ins') wi++; });
    if(ws<0) return {k:'none',label:'',line:'',rule:''};
    const seg=w.slice(ws,Math.max(we,ws));
    /* doubled or single letter */
    if(dbl && nonVow<=1) return {k:'double',label:'Double letters',line:'This word doubles the '+dbl+': '+dbl+dbl+'.',rule:rule('double')};
    if(sgl && nonVow<=1 && !(w.indexOf(sgl+sgl)>=0)) return {k:'single',label:'Double letters',line:'Only one '+sgl+' here, not '+sgl+sgl+'.',rule:rule('double')};
    /* a silent letter the child left out */
    const dropped=cols.filter(c=>c.op==='del'); const onlyDrop=dropped.length===1 && cols.every(c=>c.op==='ok'||c.op==='del');
    if(onlyDrop){ const L=dropped[0].w; const at=ws;
      const SIL=[[/^(k)n/,0],[/^(w)r/,0],[/^(g)n/,0],[/^(p)[sn]/,0],[/^(m)n/,0],[/^r(h)/,1],[/^(h)o(nest|nou|ur|ei)/,0],[/^g(h)/,1],[/^w(h)/,1],
        [/m(b)$/,1],[/m(n)$/,1],[/(g)n$/,0],[/s(t)(le|en)$/,1],[/f(t)en$/,1],[/(b)t/,0],[/s(c)[eiy]/,1],[/g(u)[eiy]/,1],[/(l)[km]/,0],[/ou(l)d/,2],
        [/i(g)h/,1],[/(w)ord|ans(w)er|(w)o$/,0],[/is(l)/,2],[/p(s)/,1],[/(c)h(t)/,0]];
      for(const [re] of SIL){ const m=w.match(re); if(!m) continue; const off=m.index+m[0].indexOf(m.slice(1).find(Boolean)||'');
        const g=m.slice(1).find(Boolean); if(g&&g.length===1&&g===L&&Math.abs(off-at)<=1)
          return {k:'silent',label:'Silent letters',line:'The '+L+' in '+w+' is silent: you cannot hear it, but it is written.',rule:rule('silent')}; } }
    /* a suffix at the end of the word */
    const sm=w.match(SG_SUFFIX);
    if(sm && w.length-sm[0].length>=3 && ws>=w.length-sm[0].length){
      const tm=t.slice(Math.max(0,t.length-sm[0].length-1)).match(/(able|ible|ance|ence|ancy|ency|ant|ent|ary|ery|ory|tion|sion|cian|eous|ious|uous|ous|cede|ceed|sede|ise|ize|ful|less|ness|ment|ly|er|or|ar|al|el|le)$/);
      const R2=/^(able|ible)$/.test(sm[0])?rule('endings'):/^(ance|ence|ancy|ency|ant|ent)$/.test(sm[0])?'An -ance word has an -ant partner and an -ence word an -ent one (importance, important; confidence, confident). If you know one, you know the other.':'';
      return {k:'suffix',label:'Suffix endings',line:'The ending is -'+sm[0]+(tm&&tm[0]!==sm[0]?' (you wrote -'+tm[0]+')':'')+'.',rule:R2}; }
    /* ie / ei */
    if(/ie|ei/.test(w.slice(Math.max(0,ws-1),we+1)) && /ie|ei/.test(t)) return {k:'ie',label:'ie or ei',line:'This word is spelled with '+(w.match(/ie|ei/)[0])+'.',rule:rule('ieei')};
    /* one vowel written for another, same length: the vowel (the schwa), never an "er" reading */
    if(vow>0 && nonVow===0 && cols.every(c=>c.op==='ok'||c.op==='sub'))
      return {k:'vowel',label:'The vowel',line:'The vowel here is spelled '+seg+'. In a quiet syllable every vowel sounds like "uh", so the sound cannot tell you which one.',rule:rule('schwa')};
    /* one sound, several spellings: widen the window round the zone until both halves are
       spellings of the same sound */
    for(let pad=0; pad<=2; pad++){ for(let l=0; l<=pad; l++){ const r=pad-l;
      const a=Math.max(0,ws-l), b=Math.min(w.length, Math.max(we,ws)+r);
      const wseg=w.slice(a,b); const tPre=w.slice(0,a), tPost=w.slice(b);
      if(!t.startsWith(tPre)||!t.endsWith(tPost)||t.length<tPre.length+tPost.length) continue;
      const tseg=t.slice(tPre.length, t.length-tPost.length); if(!wseg||wseg===tseg) continue;
      const hit=SG_SOUNDS.find(([,sp])=>sp.indexOf(wseg)>=0&&sp.indexOf(tseg)>=0);
      if(hit && !(hit[0]==='uh')){ let o='';
        const og=String(rec.o||'');
        if(/^(f|k|eye)$/.test(hit[0]) && /greek/i.test(og) && /ph|ch|y/.test(wseg)) o=' That is a Greek spelling, like phone, chorus and myth.';
        else if(/french/i.test(og) && /eau|que|ch|et/.test(wseg)) o=' That is a French spelling, kept from the language it came from.';
        return {k:'sound',label:'One sound, several spellings',line:'The "'+hit[0]+'" sound here is spelled '+wseg+(tseg?', not '+tseg:'')+'.'+o,rule:''}; } } }
    /* a vowel: the quiet "uh" sound (the schwa) and its cousins */
    if(vow>0 && nonVow===0) return {k:'vowel',label:'The vowel',line:seg?('The vowel here is spelled '+seg+'. In a quiet syllable every vowel sounds like "uh", so the sound cannot tell you which one.'):'A vowel is missing here.',rule:rule('schwa')};
    return {k:'letters',label:'Letter by letter',line:'Look at the marked letters, then say the word slowly, one beat at a time, and spell each beat.',rule:''};
  }

  /* SGUI.held is "a miss card is UP" — counted from the cards still on the page. It was a bare counter, so a card
     taken away with its game (Back, or arcadeClose, while the card was up) never counted down: every SGUI.clock in
     the app stayed still from then on — Word Lore's sixty seconds never ended — and the card's key trap went on
     swallowing keys app-wide. A card no longer on the page holds nothing and lets its keys go (road to 4.5, P1.20:
     the bot harness found it, a Honeycomb round left open before Word Lore's clock). Guard: tests/engine-kit.cjs. */
  const _missOpen=new Set();
  /* …but a card whose HOST is still on the page is not gone: a game that redraws its own stage (Word Forge does, while
     the card is up) only knocked it off, so it is put back and keeps holding (10 Oct 2026: Forge sat on its miss with
     no Continue — forge-game "Enter continues" red in the full suite). Only a host that left the page lets go. */
  /* ONLY a game that asks for it (`stays:true` — Word Forge, which redraws its own stage around a live card) gets its
     card put back. Every other card that leaves the page lets go, as P1.20 made it: a Spelling Gym round replaced while
     its card was up re-attached that STALE card to the next round's stage (same plate key), held its clock for good and
     hung the round (13 Oct 2026: spelling-gym T13 past 600s in a full run). */
  const _missAlive=m=>{ if(m.wrap.isConnected) return true;
    if(!m.stays){ m.gone(); return false; }
    /* the host redrew in place, or the game drew a NEW stage of its own (same data-sb-stage key): the card goes back on */
    let h=(m.host&&m.host.isConnected)?m.host:null;
    if(!h&&m.key){ try{ h=[...document.querySelectorAll('.sb-stage')].find(x=>x.getAttribute('data-sb-stage')===m.key)||null; }catch(e){} }
    if(h){ try{ if(getComputedStyle(h).position==='static') h.style.position='relative'; h.appendChild(m.wrap); m.host=h; return true; }catch(e){} }
    m.gone(); return false; };
  Object.defineProperty(SGUI,'held',{get(){ _missOpen.forEach(_missAlive); return _missOpen.size>0; }, configurable:true});
  const SPK='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none"/><path d="M15.6 9a4.2 4.2 0 0 1 0 6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/></svg>';
  const BULB='<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M8 1.6a4.4 4.4 0 0 0-2.6 7.95c.4.3.6.75.6 1.25h4c0-.5.2-.95.6-1.25A4.4 4.4 0 0 0 8 1.6z" fill="currentColor" opacity=".9"/><path d="M6.4 12.6h3.2M6.9 14.2h2.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  const TICK='<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3 8.6l3.2 3L13 4.6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const CROSS='<svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  /* the shared shell of both miss cards: a scrim over the host, the card, Continue by Enter
     or a tap, every other key swallowed so nothing types into the game underneath */
  function missShell(host, inner, o){
    host=host||document.body;
    /* on a stage the card covers the whole stage, keyboard and all (the keys are dead while it is
       up): a phone's play region above the keys is too short to hold the letters, the note and
       Continue */
    try{ const st=host.closest&&host.closest('.sb-stage'); if(st) host=st; }catch(e){}
    const fixed=(host===document.body);
    try{ if(!fixed && getComputedStyle(host).position==='static') host.style.position='relative'; }catch(e){}
    const wrap=document.createElement('div'); wrap.className='sg-misswrap'+(fixed?' fixed':'');
    /* P3.14: the card arrives with one calm shake (off under Reduce motion) — once: the class goes when it has played, so
       a game that puts the card back after a redraw does not shake it again */
    wrap.innerHTML='<div class="sg-misscard sb-miss sg-fx-shake" role="dialog" aria-modal="true" aria-labelledby="sg-miss-h">'+inner+
      '<button class="sg-rbtn go sg-miss-go" type="button">Continue <span class="sg-kbd" aria-hidden="true">Enter</span></button></div>';
    try{ const mc=wrap.firstChild; mc.addEventListener('animationend',()=>mc.classList.remove('sg-fx-shake'),{once:true}); setTimeout(()=>mc.classList.remove('sg-fx-shake'),700); }catch(e){}
    host.appendChild(wrap);
    const t0=performance.now(); let closed=false;
    const stays=!!(o&&o.stays), key=(stays&&!fixed&&host.getAttribute)?host.getAttribute('data-sb-stage'):null;
    const ent={ wrap, host, key, stays, mo:null, gone(){ if(closed) return; closed=true; _missOpen.delete(ent); removeEventListener('keydown',onKey,true); try{ ent.mo&&ent.mo.disconnect(); }catch(e){} } };
    _missOpen.add(ent);
    /* put it back BEFORE the next paint when the game redraws around it (a game that redraws keeps its card on screen) */
    if(stays){ try{ ent.mo=new MutationObserver(()=>{ if(!closed&&!wrap.isConnected) _missAlive(ent); }); ent.mo.observe(document.body,{childList:true,subtree:true}); }catch(e){} }
    function close(){ if(closed) return; closed=true; _missOpen.delete(ent); try{ ent.mo&&ent.mo.disconnect(); }catch(e){}
      removeEventListener('keydown',onKey,true); try{ wrap.remove(); }catch(e){}
      try{ if(o.onContinue) o.onContinue(); }catch(e){} }
    function onKey(e){ if(closed) return; if(!_missAlive(ent)) return;   // taken away with its game: not a card any more (a redrawn host gets it back)
      if(e.key==='Tab') return;                                   // focus may still move inside the card
      e.stopPropagation();
      if(e.key==='Enter'||e.key===' '&&e.target&&e.target.closest&&e.target.closest('.sg-misscard')){
        e.preventDefault(); if(e.repeat||performance.now()-t0<250) return;   // the Enter that submitted the answer is not a Continue
        close(); return; }
      if(e.key&&e.key.length===1) e.preventDefault(); }
    addEventListener('keydown',onKey,true);
    wrap.querySelector('.sg-miss-go').onclick=close;
    wrap.querySelectorAll('[data-sg-say]').forEach(b=>{ b.onclick=()=>{ try{ say(b.getAttribute('data-sg-say')); }catch(e){} }; });
    try{ setTimeout(()=>{ if(!closed){ const b=wrap.querySelector('.sg-miss-go'); if(b) b.focus({preventScroll:true}); } },30); }catch(e){}
    return { el:wrap, close, get held(){ return !closed; } };
  }
  /* word: a word record {w,d,o,h…} or a string; typed: what the child wrote ('' = nothing). */
  SGUI.miss=function(host, word, typed, o){ o=o||{};
    const w=String((word&&word.w)||word||''), t=String(typed||'').trim();
    const cols=sgAlign(t,w), why=sgMissKind(word,t), rec=(word&&typeof word==='object')?word:{};
    const cell=(ch,op,row)=>{ const diff=op!=='ok', gap=(row==='t'&&op==='del')||(row==='w'&&op==='ins');
      const cls=gap?'gap':!diff?'':row==='t'?(op==='ins'?'bad extra':'bad'):'good';
      return '<span class="sg-mc '+cls+'">'+(gap?'':esc2(ch))+'</span>'; };
    const rowT=t?cols.map(c=>cell(c.t,c.op,'t')).join(''):'';
    const rowW=cols.map(c=>c.w?cell(c.w,t?c.op:'ok','w'):(t?cell('','ins','w'):'')).join('');
    const nDiff=cols.filter(c=>c.op!=='ok').length;
    const summary=(t?'You wrote '+t+'. ':'')+'The word is spelled '+w.split('').join(' ')+'.'+(t?' '+nDiff+' letter'+(nDiff===1?'':'s')+' differ.':'');
    const note=o.note||why.line;
    const inner='<div class="sg-miss-h" id="sg-miss-h" data-live-prompt>'+(o.head||(t?'Not this time. Here is the word.':'Here is the word.'))+'</div>'+
      '<div class="sg-mdiff" role="img" aria-label="'+esc2(summary)+'">'+
        (t?'<div class="sg-mrow t"><span class="sg-mlbl">You</span><span class="sg-mlet">'+rowT+'</span></div>':'')+
        '<div class="sg-mrow w"><span class="sg-mlbl">Word</span><span class="sg-mlet">'+rowW+'</span></div></div>'+
      '<div class="sg-mtools"><button type="button" class="sg-msay" data-sg-say="'+esc2(w)+'">'+SPK+' Hear it again</button></div>'+
      (note?'<div class="sg-mwhy" data-why="'+esc2(why.k)+'"><span class="sg-mwhy-ic">'+BULB+'</span><span><b>'+esc2(why.label||'How to get it next time')+'</b> — '+esc2(note)+
        (why.rule&&!o.note?'<span class="sg-mrule">'+esc2(why.rule)+'</span>':'')+
        (rec.h?'<span class="sg-mrule">Memory hook: '+esc2(rec.h)+'</span>':'')+'</span></div>':'');
    const h=missShell(host, inner, o);
    try{ setTimeout(()=>{ if(h.held) say(w); },220); }catch(e){}
    return h; };
  /* q: a bank question {q, c:[right, …], f} (c[0] is the right answer, as in the trivia bank)
     or {q, a, f}; picked: the option text the child chose (or its index into q.c). */
  SGUI.missQ=function(host, q, picked, o){ o=o||{}; q=q||{};
    const right=String(q.a!=null?q.a:(q.c&&q.c[0])||''); let pk=picked;
    if(typeof pk==='number'&&q.c) pk=q.c[pk]; pk=String(pk==null?'':pk);
    const inner='<div class="sg-miss-h" id="sg-miss-h" data-live-prompt>'+(o.head||'Not this one. Here is the answer.')+'</div>'+
      (q.q?'<div class="sg-mq">'+esc2(q.q)+'</div>':'')+
      '<div class="sg-mans">'+(pk?'<div class="sg-mopt bad"><span class="sg-mopt-ic">'+CROSS+'</span><span class="sg-mlbl">You chose</span><s>'+esc2(pk)+'</s></div>':'')+
      '<div class="sg-mopt good"><span class="sg-mopt-ic">'+TICK+'</span><span class="sg-mlbl">Answer</span><b>'+esc2(right)+'</b></div></div>'+
      (q.f?'<div class="sg-mwhy"><span class="sg-mwhy-ic">'+BULB+'</span><span><b>Did you know?</b> '+esc2(q.f)+'</span></div>':'');
    return missShell(host, inner, o); };
  SGUI.missKind=sgMissKind; SGUI.align=sgAlign; SGUI.clock=sgClock;

  /* ---- 3. ONE ON-SCREEN KEYBOARD (§1.6). For touch only: a coarse pointer gets keys, a
     desktop gets nothing drawn and uses the real keyboard (which works on both — a tablet
     with a keyboard case types either way). Keys are at least 40px at 390px: QWERTY needs
     ten across, which a 390px phone cannot give at 40px under #root's 1.09 zoom, so a narrow
     screen gets the alphabet in four rows of seven (a–g · h–n · o–u · v–z ⌫ ⏎) and a wide one
     gets QWERTY. Mount it in the stage's controls row, which sits above the tab bar. */
  const KB_QWERTY=[['q','w','e','r','t','y','u','i','o','p'],['a','s','d','f','g','h','j','k','l'],['z','x','c','v','b','n','m','⌫','⏎']];
  const KB_ABC=[['a','b','c','d','e','f','g'],['h','i','j','k','l','m','n'],['o','p','q','r','s','t','u'],['v','w','x','y','z','⌫','⏎']];
  SGUI.keys=function(host, o){ o=o||{};
    const touch=o.touch!=null?!!o.touch:(()=>{ try{ return matchMedia('(pointer:coarse)').matches; }catch(e){ return false; } })();
    const fire=k=>{ if(SGUI.held) return; try{ if(k==='⌫'){ o.onBack&&o.onBack(); } else if(k==='⏎'){ o.onEnter&&o.onEnter(); } else { o.onKey&&o.onKey(k); } }catch(e){} };
    let el=null;
    if(touch && host){
      const wpx=host.getBoundingClientRect().width||innerWidth;
      const rows=(o.layout==='qwerty'||(o.layout!=='abc'&&wpx>=480))?KB_QWERTY:KB_ABC;
      el=document.createElement('div'); el.className='sg-keys'+(rows===KB_ABC?' abc':' qwerty'); el.setAttribute('role','group'); el.setAttribute('aria-label','Letter keys');
      el.innerHTML=rows.map(r=>'<div class="sg-krow">'+r.map(k=>'<button type="button" class="sg-key'+(k==='⌫'?' back':k==='⏎'?' enter':'')+'" data-k="'+k+'" aria-label="'+(k==='⌫'?'Delete':k==='⏎'?'Enter':k)+'">'+
        (k==='⌫'?'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        :k==='⏎'?'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M19 5v6.5a2 2 0 0 1-2 2H6M9.5 9.5L5.5 13.5l4 4" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>':k)+'</button>').join('')+'</div>').join('');
      el.addEventListener('pointerdown',e=>{ const b=e.target.closest('.sg-key'); if(!b) return; e.preventDefault(); b.classList.add('down'); setTimeout(()=>b.classList.remove('down'),120); fire(b.dataset.k); });
      el.addEventListener('click',e=>{ const b=e.target.closest('.sg-key'); if(b&&e.detail===0) fire(b.dataset.k); });   // a key reached by Tab and pressed with Enter
      host.appendChild(el); }
    const onDoc=e=>{ if(o.physical===false||SGUI.held||e.defaultPrevented) return; const tg=e.target;
      if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.isContentEditable)) return;   // a game with its own input handles its own typing
      if(e.ctrlKey||e.metaKey||e.altKey) return;
      if(/^[a-z]$/i.test(e.key)){ e.preventDefault(); fire(e.key.toLowerCase()); }
      else if(e.key==='Backspace'){ e.preventDefault(); fire('⌫'); }
      else if(e.key==='Enter'){ if(tg&&tg.closest&&tg.closest('button,a')&&!tg.closest('.sg-keys')) return; e.preventDefault(); fire('⏎'); } };
    addEventListener('keydown',onDoc);
    return { el, touch, destroy(){ removeEventListener('keydown',onDoc); try{ if(el) el.remove(); }catch(e){} } }; };

  /* ---- 4. ONE STAGE (§5.0). Grid rows auto 1fr auto between the shell bar and the tab bar
     (or the window's bottom): a mirrored HUD with equal-width stats round a centred title,
     the play area on a painted plate edge to edge (a centred 4:3 play region on a desktop,
     full width on a phone, the plate continuing behind), and the controls centred — on a
     phone in the bottom 38%. Panels are translucent tokens, never solid white. The plate is
     a CSS variable pair, so a Light ↔ Dusk switch swaps the painting without a re-render.
     The stage is position:fixed and FITTED to the shell: #root is zoomed, so a 100dvh box
     inside it runs 9% past the window; stageFit() measures the header and the tab bar on
     screen and writes the insets back in #root's own pixels, after every render and resize. */
  const AV=()=>(W().SB_ASSET_V||'');
  function plateUrl(name, half){ return 'app-art/stage/'+name+'-'+half+'.webp'+AV(); }
  W().SB_PLATE=function(name){ const dark=(document.documentElement.getAttribute('data-mode')==='dusk');
    return 'app-art/stage/'+name+'-'+(dark?'night':'day')+'.webp'; };
  function plateVars(plate){ if(!plate) return '';
    if(/[\/.]/.test(plate)) return "--sg-plate-d:url('"+esc2(plate)+"');--sg-plate-n:url('"+esc2(plate)+"')";
    return "--sg-plate-d:url('"+plateUrl(plate,'day')+"');--sg-plate-n:url('"+plateUrl(plate,'night')+"')"; }
  /* ---- 4a. THE LOOK (23 Dec 2026). Owner: "Make the design modern but kid friendly. I love the work of the uprooters club app."
     Every game is ONE solid colour and ONE character: big type on the colour, solid blocks, one button, a big score. The colours are
     in saga2.css (`[data-look]`, light and dusk); the character is a painting the app already has (avatars/<id>.webp). A stage's
     name picks its look; a new game gets a row here and a colour there, and nothing else. */
  const LOOKS={ lore:'wordowl', hive:'brainiac', gym:'panda', daily:'bizzy', buzz:'waggle', forge:'ember', mockbee:'mic', anl:'kitsune', case:'scopey', blaster:'ufo', honeycomb:'honeypot', race:'rally', trophy:'trophybee' };
  function lookOf(name){ const n=String(name||''); if(LOOKS[n]&&n!=='trophy') return n; if(/^anl/.test(n)) return 'anl'; if(/^case/.test(n)) return 'case'; if(/^gym|clinic/.test(n)) return 'gym'; return ''; }
  SGUI.look=lookOf;
  SGUI.hero=function(look, cls){ const id=LOOKS[look]; return id?'<img class="sg-hero'+(cls?' '+cls:'')+'" src="avatars/'+id+'.webp'+AV()+'" alt="" width="384" height="384" decoding="async">':''; };
  /* the ONE way out, on the stage itself: the left end of the HUD. In a mode it goes to the game's own menu, on a menu to where the
     games are. The frame's close button steps aside while it is there (app3-simple.js), so a child never sees two. */
  const XI='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  SGUI.exit=function(label, attrs){ return '<button type="button" class="sg-exit" '+(attrs||'data-act="gameOut"')+' aria-label="'+esc2(label||'Close')+'">'+XI+'</button>'; };
  /* where the child is in a round: one block a question, filled as they go. Drawn, not written: the count is in its label. */
  SGUI.prog=function(i, n, label){ i=Math.max(0,i|0); n=Math.max(1,n|0); if(n>20) return '<div class="sg-prog bar" role="img" aria-label="'+esc2(label||(i+' of '+n))+'"><i style="width:'+Math.round(100*Math.min(1,i/n))+'%"></i></div>';
    return '<div class="sg-prog" role="img" aria-label="'+esc2(label||(Math.min(n,i+1)+' of '+n))+'">'+Array.from({length:n},(_,k)=>'<i class="'+(k<i?'d':k===i?'n':'')+'"></i>').join('')+'</div>'; };
  if(typeof app!=='undefined' && app && typeof app.gameOut!=='function') app.gameOut=function(){ try{ if(state.simple && app.simpleBack) return app.simpleBack(); }catch(e){} app.openGames(); };
  SGUI.stage=function(o){ o=o||{}; const hud=o.hud||{};
    const side=(x,cls)=>'<div class="sg-st-side '+cls+'">'+(x==null||x===''?'':'<div class="sg-st-stat sg-panel">'+x+'</div>')+'</div>';
    const look=o.look||lookOf(o.name||o.plate);
    return '<section class="sb-stage'+(o.cls?' '+o.cls:'')+(o.region===false?' free':'')+'" data-sb-stage="'+esc2(o.name||o.plate||'')+'"'+(look?' data-look="'+look+'"':'')+' style="'+(look?'':plateVars(o.plate))+'"'+(o.label?' aria-label="'+esc2(o.label)+'"':'')+'>'+
      '<div class="sg-st-hud">'+side(hud.left,'l')+'<div class="sg-st-c">'+(hud.center||'')+'</div>'+side(hud.right,'r')+'</div>'+
      '<div class="sg-st-play"><div class="sg-st-region">'+(o.play||'')+'</div></div>'+
      '<div class="sg-st-ctl">'+(o.controls||'')+'</div></section>'; };
  function stageFit(){ try{
    const st=document.querySelectorAll('.sb-stage'); if(!st.length) return;
    const root=document.getElementById('root'); const z=root?(parseFloat(getComputedStyle(root).zoom)||1):1;
    const top=Math.max(0,...[...document.querySelectorAll('.sb-header-sticky,.sbs-fbar,.sb-demo-bar')].map(e=>e.getClientRects().length?e.getBoundingClientRect().bottom:0));   /* the sample's own line too: with the frame's bar gone (.sg-exit) it is all that is above */
    const tb=document.querySelector('.sb-tabbar'); let bot=0;
    if(tb&&getComputedStyle(tb).display!=='none'){ const r=tb.getBoundingClientRect(); if(r.height) bot=Math.max(0,innerHeight-r.top); }
    st.forEach(s=>{ s.style.top=(top/z).toFixed(2)+'px'; s.style.bottom=(bot/z).toFixed(2)+'px'; });
    document.documentElement.classList.add('sb-stage-on');
  }catch(e){} }
  SGUI.stageFit=stageFit;
  (function watch(){ try{
    const root=document.getElementById('root'); if(!root) return;
    const fitNow=()=>{ if(!document.querySelector('.sb-stage')) document.documentElement.classList.remove('sb-stage-on'); else stageFit(); };
    let raf=0; const kick=()=>{ if(raf) return; raf=requestAnimationFrame(()=>{ raf=0; fitNow(); }); };
    /* A render replaces #root's children, and the new stage is drawn at its CSS default (top 64px, bottom 0 — under
       the phone's tab bar) until it is fitted. Fit it in the observer's own callback, the microtask right after the
       render, not a frame later: anything that measures the stage between the render and the next frame (a test, a
       game's own layout) saw it over the tab bar. Chrome 158 put mockbee-stage's pixel check in that gap every time
       ("pure white 7.3%" was the tab bar). Resizes still wait for a frame. */
    new MutationObserver(fitNow).observe(root,{childList:true});
    addEventListener('resize',kick); kick();
  }catch(e){} })();

  /* ---- 4b. STINGS (road to 4.5, P3.15). A short phrase on a right answer and a longer one when a round is done,
     composed in code (WebAudio, like music.js and sfx()) — one per game, in its own key, timbre and figure, so Word
     Lore's right answer is not Hive Mind's. The rules it keeps:
       · ONE volume: SB_VOL.fx(), the scale every effect plays at — 0 or muted is silence;
       · DUCKED: the music dips under it (SB_VOL.duck), as it does under every word;
       · OFF in Calm mode and when sound effects are off (state.sound===false) — it returns false and the caller plays
         the plain tone (sfx 'correct'/'win'), which Calm keeps soft;
       · NEVER FOR A RUN: the same notes for the first right answer and the tenth. It reads no history at all — no
         climbing pitch, no "on fire" (FIX-BEE removed streaks; lore-hubs fails on "in a row").
     SGUI.sting(game, kind) → true when it played; SGUI.stingNotes(game, kind) → [[Hz, at s, dur s]…] without playing.
     Guard: tests/game-juice.cjs. */
  const STING={
    lore:   {root:523.25, wave:'triangle', right:[[0,0,.1],[4,.07,.1],[7,.14,.2]],          done:[[0,0,.14],[4,.1,.14],[7,.2,.14],[12,.3,.42],[7,.3,.42]]},
    hive:   {root:587.33, wave:'sine',     right:[[0,0,.1],[7,.08,.1],[12,.16,.22]],         done:[[12,0,.14],[7,.1,.14],[9,.2,.14],[12,.3,.18],[16,.42,.46],[12,.42,.46]]},
    analogy:{root:659.25, wave:'triangle', right:[[0,0,.09],[7,.07,.09],[2,.17,.09],[9,.24,.2]], done:[[0,0,.12],[7,.09,.12],[2,.2,.12],[9,.29,.12],[12,.4,.46],[7,.4,.46]]},
    anlbee: {root:440,    wave:'square',   right:[[0,0,.08],[12,.08,.2]],                     done:[[0,0,.14],[5,.12,.14],[9,.24,.14],[12,.36,.5],[5,.36,.5]]},
    gym:    {root:698.46, wave:'triangle', right:[[0,0,.07],[4,.06,.07],[7,.12,.07],[12,.18,.18]], done:[[0,0,.12],[7,.1,.12],[12,.2,.12],[16,.3,.44],[12,.3,.44]]},
    daily:  {root:392,    wave:'sine',     right:[[0,0,.12],[2,.09,.12],[4,.18,.24]],         done:[[0,0,.16],[4,.14,.16],[7,.28,.16],[11,.42,.16],[12,.56,.5]]},
    forge:  {root:349.23, wave:'sawtooth', right:[[0,0,.06],[0,.09,.06],[7,.18,.24]],         done:[[0,0,.14],[7,.14,.14],[12,.28,.5],[7,.28,.5]]},
    build:  {root:493.88, wave:'triangle', right:[[0,0,.09],[5,.08,.09],[9,.16,.22]],         done:[[0,0,.12],[5,.1,.12],[9,.2,.12],[12,.32,.46],[9,.32,.46]]} };
  function stingOn(){ try{ const S=(typeof state!=='undefined')?state:null; if(S&&(S.sound===false||S.calmMode)) return false;
      if(W().SB_CALM) return false; if(W().SB_VOL&&SB_VOL.fx()<=0) return false; return true; }catch(e){ return false; } }
  SGUI.stingNotes=function(game,kind){ const S=STING[game], fig=S&&S[kind]; if(!fig) return null;
    return fig.map(([st,at,dur])=>[+(S.root*Math.pow(2,st/12)).toFixed(2),at,dur]); };
  SGUI.sting=function(game,kind){ try{
    if(!stingOn()) return false; const notes=SGUI.stingNotes(game,kind); if(!notes) return false;
    const ac=(typeof audioCtx==='function')?audioCtx():null; if(!ac) return false;
    const v=W().SB_VOL?SB_VOL.fx():1; if(v<=0) return false;
    try{ if(W().SB_VOL) SB_VOL.duck(kind==='done'?1100:450); }catch(e){}
    const wave=STING[game].wave, t0=ac.currentTime+0.01, bus=ac.createGain();
    bus.gain.value=(wave==='square'||wave==='sawtooth'?0.07:0.15)*v; bus.connect(ac.destination);
    notes.forEach(([f,at,dur])=>{ const o=ac.createOscillator(), e=ac.createGain(); o.type=wave; o.frequency.value=f;
      e.gain.setValueAtTime(0.0001,t0+at); e.gain.exponentialRampToValueAtTime(1,t0+at+0.012); e.gain.exponentialRampToValueAtTime(0.0001,t0+at+dur);
      o.connect(e); e.connect(bus); o.start(t0+at); o.stop(t0+at+dur+0.03); });
    SGUI._stung=(SGUI._stung||[]).concat([{game,kind,notes,t:Date.now()}]).slice(-24);
    return true; }catch(e){ return false; } };
  /* the two calls a game makes (P3.14/P3.15): ding on an answer — the game's sting when right (the plain tone when stings
     are off), the plain miss tone when wrong; fanfare when a round ends — the sting for a good round, the plain level
     tone otherwise. SGUI.fresh(at, ms) is the one rule for the juice CLASSES: a card flips in, a right answer pops and a
     miss shakes only while its moment is fresh, so a later render draws the control still (never a replay). */
  SGUI.ding=function(game,ok){ try{ if(ok){ if(!SGUI.sting(game,'right')) sfx('correct'); } else sfx('wrong'); }catch(e){} };
  SGUI.fanfare=function(game,good){ try{ if(good){ if(!SGUI.sting(game,'done')) sfx('win'); } else sfx('level'); }catch(e){} };
  SGUI.fresh=function(at,ms){ return !!at&&(Date.now()-at)<(ms||650); };

  /* ---- 5. ONE HUB SCREEN (§4.0). A painted plate; the HUD mirrored — good days this week on
     the left (never a streak), the hub's name in the centre, coins earned today on the right;
     and a symmetric grid of mode tiles (three across on a desktop, two on a phone, a short
     last row centred), each with its art, a one-line promise, its level chip, its best and a
     "new" dot until first played. The order is the hub's own, simplest first, and never
     changes with play; the mode played last carries a mark instead. A tile is a div holding
     ONE stretched button (data-act="hubMode", data-arg="<hub>/<mode>") so the level chip — a
     button of its own — never nests inside it. */
  W().SB_HUB_OPEN=W().SB_HUB_OPEN||{};
  function coinsToday(){ try{ const c=active(), Wl=W().BZ_WALLET; const who=String((c&&c.name)||'').trim(); if(!Wl||!who) return 0;
    const d=new Date().toDateString();
    return (Wl.ledger(who)||[]).filter(x=>x.a==='bee'&&x.n>0&&x.why!=='migrated'&&new Date(x.t).toDateString()===d).reduce((a,x)=>a+x.n,0); }catch(e){ return 0; } }
  function goodDays(){ try{ return goodDaysThisWeek(active()); }catch(e){ return 0; } }
  function hubLast(key){ try{ const c=active(); return (c.hubLast&&c.hubLast[key])||''; }catch(e){ return ''; } }
  function levelChip(k){ try{ if(W().SB_LEVEL&&SB_LEVEL.chip) return SB_LEVEL.chip(k); }catch(e){}
    return '<span class="sg-hub-lvl">Auto</span>'; }
  const COINI='<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="8.2" fill="#F0B429" stroke="#B57F06" stroke-width="1.6"/><path d="M10 5.6l3.8 2.2v4.4L10 14.4l-3.8-2.2V7.8z" fill="none" stroke="#8A5B00" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  const SUNI='<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="3.6" fill="currentColor"/><path d="M10 2.4v2.2M10 15.4v2.2M2.4 10h2.2M15.4 10h2.2M4.6 4.6l1.5 1.5M13.9 13.9l1.5 1.5M15.4 4.6l-1.5 1.5M6.1 13.9l-1.5 1.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  W().SB_HUB=function(def){ def=def||{}; const key=def.key||'hub', modes=def.modes||[], last=def.last!=null?def.last:hubLast(key);
    const gd=goodDays(), ct=coinsToday();
    const left=(def.hud&&def.hud.left!=null)?def.hud.left:lookOf(key)?SGUI.exit('Close '+(def.title||'the game')):('<span class="sg-st-ic">'+SUNI+'</span><span class="sg-st-n">'+gd+'</span><span class="sg-st-t">good day'+(gd===1?'':'s')+' this week</span>');
    const right=(def.hud&&def.hud.right!=null)?def.hud.right:('<span class="sg-st-ic">'+COINI+'</span><span class="sg-st-n">'+ct+'</span><span class="sg-st-t">coin'+(ct===1?'':'s')+' today</span>');
    const art=a=>!a?'<span class="sg-hub-art none" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M24 7l14.7 8.5v17L24 41 9.3 32.5v-17z" fill="color-mix(in srgb,var(--treasure,#F0B429) 55%,transparent)" stroke="var(--treasure-deep,#8A5B00)" stroke-width="2.2" stroke-linejoin="round"/><path d="M24 15.5l7.4 4.25v8.5L24 32.5l-7.4-4.25v-8.5z" fill="none" stroke="var(--treasure-deep,#8A5B00)" stroke-width="1.8" stroke-linejoin="round" opacity=".6"/></svg></span>':/^</.test(String(a).trim())?'<span class="sg-hub-art" aria-hidden="true">'+a+'</span>'
      :'<span class="sg-hub-art" aria-hidden="true"><img src="'+esc2(a)+'" alt="" loading="lazy"></span>';
    const tiles=modes.map(m=>{ const k=key+'/'+m.id, isLast=(m.id===last);
      return '<div class="sg-hub-tile sg-panel'+(isLast?' last':'')+'" data-mode="'+esc2(m.id)+'">'+
        (isLast?'<span class="sg-hub-lastmark">Last played</span>':'')+
        '<button type="button" class="sg-hub-go" data-act="hubMode" data-arg="'+esc2(k)+'" aria-label="'+esc2(m.title+(m.isNew?', new':'')+(m.promise?'. '+m.promise:'')+(isLast?'. Played last':''))+'">'+art(m.art)+
          '<span class="sg-hub-name">'+esc2(m.title)+(m.isNew?'<i class="sg-hub-new" title="Not played yet"><span class="sg-sr">new</span></i>':'')+'</span>'+
          '<span class="sg-hub-promise">'+esc2(m.promise||'')+'</span></button>'+
        '<div class="sg-hub-meta">'+levelChip(k)+'<span class="sg-hub-best">'+(m.best?esc2(m.best):'')+'</span></div></div>'; }).join('');
    /* the X took the left of the bar, so the good days stand under the hub's name */
    const center='<h1 class="sg-st-title">'+esc2(def.title||'')+'</h1>'+(lookOf(key)&&!(def.hud&&def.hud.left!=null)?'<span class="sg-under">'+gd+' good day'+(gd===1?'':'s')+' this week</span>':'');
    const n=modes.length, rd=Math.max(1,Math.ceil(n/(n===4||n<=2?2:3)));
    return SGUI.stage({plate:def.plate||key, name:key, cls:'sg-hub', region:false, label:def.title||'',
      hud:{left, center, right}, play:(lookOf(key)?'<div class="sg-hub-hero n'+n+'" aria-hidden="true">'+SGUI.hero(lookOf(key))+'</div>':'')+'<div class="sg-hub-grid n'+n+'" style="--rd:'+rd+';--rp:'+Math.ceil(n/2)+'">'+tiles+'</div>', controls:def.controls||''}); };
  /* a tile → the hub's own opener for that mode, and the mode remembered as played last */
  if(typeof app!=='undefined' && app){ app.hubMode=function(arg){ const s=String(arg||''); const i=s.indexOf('/'); if(i<1) return;
    const key=s.slice(0,i), id=s.slice(i+1);
    try{ const c=active(); c.hubLast=c.hubLast||{}; c.hubLast[key]=id; }catch(e){}
    const fn=W().SB_HUB_OPEN[key]; if(typeof fn==='function') fn(id); }; }

  function opt_size(t){ return String(t||'').length>10?20:26; }

  /* A polished vector moth drawn straight onto the canvas — dusty scalloped wings,
     a fuzzy body, feathered antennae, and a soft blue glow when it's edible.
     Far cleaner than an emoji or a flat triangle. */
  function drawMoth(cx,x,y,size,edible,ph){
    // Gemini moth sprite for the normal (dangerous) state; the frightened/edible state
    // keeps the procedural blue moth so a fled enemy still reads distinctly.
    const mtex=(!edible)&&sgTex('moth');
    if(mtex){ const cxp0=x+size/2, cyp0=y+size/2, fl=1+0.05*Math.sin((ph||0)); const hh0=size*(mtex.height/mtex.width);
      cx.save(); cx.translate(cxp0,cyp0); cx.scale(fl,1);
      try{ cx.drawImage(mtex,-size/2,-hh0/2,size,hh0); }catch(e){}
      cx.restore(); return; }
    const cxp=x+size/2, cyp=y+size/2, s=size*0.5, flap=0.82+0.18*Math.sin((ph||0));
    cx.save(); cx.translate(cxp,cyp);
    if(edible){ const g=cx.createRadialGradient(0,0,2,0,0,s*1.15); g.addColorStop(0,'rgba(120,150,255,.55)'); g.addColorStop(1,'rgba(120,150,255,0)');
      cx.fillStyle=g; cx.beginPath(); cx.arc(0,0,s*1.15,0,7); cx.fill(); }
    const wing=edible?'#9DB0FF':'#B7ADA0', wing2=edible?'#7C93F5':'#948A7C', spot=edible?'#5B6FD8':'#6E655A';
    // four wings (upper big, lower small), mirrored
    for(const sgn of [-1,1]){ cx.save(); cx.scale(sgn*flap,1);
      cx.fillStyle=wing; cx.beginPath();
      cx.moveTo(0,-s*0.1); cx.bezierCurveTo(s*0.5,-s*0.95, s*1.05,-s*0.55, s*0.95,-s*0.02);
      cx.bezierCurveTo(s*1.02,s*0.15, s*0.7,s*0.28, 0,s*0.12); cx.closePath(); cx.fill();
      cx.fillStyle=wing2; cx.beginPath();
      cx.moveTo(0,s*0.06); cx.bezierCurveTo(s*0.42,s*0.2, s*0.66,s*0.6, s*0.5,s*0.86);
      cx.bezierCurveTo(s*0.34,s*0.98, s*0.12,s*0.6, 0,s*0.28); cx.closePath(); cx.fill();
      cx.fillStyle=spot; cx.beginPath(); cx.arc(s*0.6,-s*0.42,s*0.13,0,7); cx.fill();
      cx.restore(); }
    // body
    cx.fillStyle=edible?'#3D4EA8':'#4A423A';
    cx.beginPath(); cx.ellipse(0,0,s*0.16,s*0.5,0,0,7); cx.fill();
    // head + antennae
    cx.beginPath(); cx.arc(0,-s*0.5,s*0.15,0,7); cx.fill();
    cx.strokeStyle=edible?'#3D4EA8':'#4A423A'; cx.lineWidth=Math.max(1.4,s*0.05); cx.lineCap='round';
    cx.beginPath(); cx.moveTo(-s*0.05,-s*0.58); cx.quadraticCurveTo(-s*0.34,-s*0.9,-s*0.42,-s*0.72);
    cx.moveTo(s*0.05,-s*0.58); cx.quadraticCurveTo(s*0.34,-s*0.9,s*0.42,-s*0.72); cx.stroke();
    // eyes
    cx.fillStyle='#FFFFFF'; cx.beginPath(); cx.arc(-s*0.06,-s*0.52,s*0.045,0,7); cx.arc(s*0.06,-s*0.52,s*0.045,0,7); cx.fill();
    cx.restore();
  }

  /* ---------- ENGINE A · HONEYCOMB RUN (spec §4.6) ----------
     THE MAZE IS FOUR ZONES behind four HONEY GATES, and the hive sits behind the last.
     A gate opens only when the flower word beside it is spelt, so the only way home is
     four words. Clearing the dots used to win the round without a single one; the dots
     are honey now (score), nothing more. Zones run as a pinwheel round the centre:
     start top-left → gate 1 → top-right → gate 2 → bottom-right → gate 3 → bottom-left →
     gate 4 → the hive, tucked in the corner of the last zone by the centre.
     The clock is fixed per level (Easy 3:00 → Champ 2:00) and a word adds SCORE, never
     time — a good speller's round used to run for ever. Three lives on every level;
     moths chase faster as the level goes up. A spell card never closes on its own, and a
     miss holds with the word shown until Continue. Pay: one coin per flower word. */
  function honeycombRun(host, opts, done){
    const diff=opts.diff||'medium';
    const HERO=opts.hero||heroAv();     // the chosen runner is the hero, not always Bizzy
    const LAYOUT=opts.layout||'classic';// 3 maze layouts
    const KEY='honeycombRun';
    /* 3 world styles: a backdrop painting and the comb's three solid colours — its face, its thick lower edge, its middle.
       No gradient, no blur: a wall is a block, like every block of the games' look. */
    const COMB={hive:{top:'#FFC233',side:'#B9770A',lite:'#FFDB80'}, meadow:{top:'#58C364',side:'#24763A',lite:'#8FE29A'}, cosmos:{top:'#A07CFF',side:'#5538BE',lite:'#C6B1FF'}};
    const world={hive:'hive',meadow:'meadow',cavern:'cosmos'}[opts.style]||opts.world||'meadow', STY=COMB[opts.style?world:'hive']||COMB.hive;
    const DUSK=document.documentElement.getAttribute('data-mode')==='dusk'||world==='cosmos';
    /* Odd sizes whose half-way lines are EVEN, so the two walls that cut the maze into four
       zones sit on pillar lines and every zone stays fully connected inside. A portrait
       play area (a phone held upright) gets the same maze turned on its side. */
    const DIM={easy:[13,9,false],medium:[17,9,false],hard:[17,13,false],champ:[21,13,true]}[diff]||[17,9,false];
    const HEX=DIM[2];
    sgTexPreload(['bee-fly','moth']);   // canonical bee + moth, decoded before first frame
    /* SPEED IS IN CELLS PER SECOND; the bee runs at speed x 1.25. `moth` is the chasers' own
       speed, and it climbs with the level faster than the bee's does. `time` is the round's
       fixed clock in seconds: 3:00 on Easy down to 2:00 on Champ. */
    const CFG=calmCFG({easy:{moths:2,speed:2.05,moth:1.45,time:180},medium:{moths:3,speed:2.35,moth:1.9,time:160},
               hard:{moths:4,speed:2.6,moth:2.3,time:140},champ:{moths:5,speed:2.8,moth:2.65,time:120}}[diff]||{moths:3,speed:2.35,moth:1.9,time:160});
    if(window.SB_CALM) CFG.moth=+(CFG.moth*0.66).toFixed(2);
    /* how often a moth at a junction turns toward the bee instead of wandering — and
       only within CHASE_R cells, so pressure means "that moth noticed you", never the
       whole pack converging from across the board. */
    const CHASE={easy:0.22,medium:0.32,hard:0.4,champ:0.45}[diff]||0.32;
    const CHASE_R=8;
    /* at most this many moths HUNT at once (the nearest ones) */
    const HUNTERS={easy:1,medium:2,hard:2,champ:2}[diff]||2;
    const LIVES=3, GATES=4;
    const touch=AK.touch();
    const heart=on=>'<svg viewBox="0 0 24 22" width="18" height="17" aria-hidden="true" class="hc-heart'+(on?' up':'')+'"><path d="M12 20.5s-8.5-5.2-8.5-11A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.9c0 5.8-8.5 11-8.5 11z" fill="'+(on?'#E8458C':'none')+'" stroke="'+(on?'#B42F6B':'currentColor')+'" stroke-width="1.8" opacity="'+(on?1:.35)+'"/></svg>';
    const dpad='<div class="sg-dpad hc-dpad" id="sg-dpad">'+
        '<button type="button" class="sg-dbtn" data-d="up" aria-label="Up">'+SGUI.chev(0).replace('M9 5l7 7-7 7','M5 15l7-7 7 7')+'</button>'+
        '<div class="sg-dmid"><button type="button" class="sg-dbtn" data-d="left" aria-label="Left">'+SGUI.chev(-1)+'</button>'+
        '<button type="button" class="sg-dbtn" data-d="down" aria-label="Down">'+SGUI.chev(0).replace('M9 5l7 7-7 7','M5 9l7 7 7-7')+'</button>'+
        '<button type="button" class="sg-dbtn" data-d="right" aria-label="Right">'+SGUI.chev(1)+'</button></div></div>';
    host.innerHTML=AK.stage({ plate:'app-art/sgw-'+(world==='cosmos'?'cosmos':world==='hive'?'hive':'meadow')+'.webp', name:'honeycomb', cls:'hc-stage', region:false, label:'Honeycomb Run',
      hud:{ left:'<span class="hc-lives" id="hc-lives" aria-label="Lives"></span>',
            center:'<div class="sg-mid"><div class="hc-gates" id="hc-gates">'+SGUI.prog(0,GATES,'No gate open yet')+'</div><span class="sg-under" id="hc-time"></span></div>',
            right:'<span class="sg-st-n" id="hc-score">0</span>' },
      play:'<div class="hc-wrap" id="hc-wrap"><canvas id="sg-cv" role="img" aria-label="The maze: your bee in the honeycomb, moths on patrol and a flower to reach. Move with the arrow keys or the arrow buttons. Reach the flower and a word opens to spell; four words open the gates to the hive."></canvas><div class="hc-cardhost" id="hc-cardhost"></div></div>',
      controls:'<div class="hc-ctl" id="hc-ctl">'+dpad+'</div><div class="hc-keys" id="hc-keys"></div>' })+'<div id="sg-card"></div>';
    const wrap=host.querySelector('#hc-wrap');
    let COLS=DIM[0], ROWS=DIM[1];
    const PW=Math.max(200, wrap.clientWidth||Math.min(innerWidth,1200)), PH=Math.max(160, wrap.clientHeight||(innerHeight-260));
    if(PH>PW*1.15){ const t=COLS; COLS=ROWS; ROWS=t; }            // upright phone: the same maze on its side
    const CELL=Math.max(12, Math.min(104, Math.floor(Math.min(PW/COLS, PH/ROWS))));
    const MC=(COLS-1)/2, MR=(ROWS-1)/2;
    // Every layout keeps odd rows / odd columns open, so the maze is always fully connected.
    function makeMaze(cols,rows,hex){ const M=[]; // 0 wall · 1 dot · 2 empty · 3 gate (shut)
      for(let r=0;r<rows;r++){ const row=[];
        for(let c=0;c<cols;c++){
          if(r===0||r===rows-1||c===0||c===cols-1){ row.push(0); continue; }  // border wall
          let wall=false;
          if(LAYOUT==='spiral'){        // vertical corridors: pillar COLUMNS
            if(c%2===0){ const off=hex?((c/2)%2):0; wall=((r+off)%2===0); }
          } else if(LAYOUT==='chambers'){ // sparse pillars → big open rooms
            wall=(r%2===0 && c%2===0);
          } else {                       // classic: pillar ROWS
            if(r%2===0){ const off=hex?((r/2)%2):0; wall=((c+off)%2===0); }
          }
          row.push(wall?0:1);
        } M.push(row); } return M; }
    const MAZE=makeMaze(COLS,ROWS,HEX);
    for(let r=0;r<ROWS;r++) MAZE[r][MC]=0;                  // the two walls that make the zones
    for(let c=0;c<COLS;c++) MAZE[MR][c]=0;
    /* the four gates, each with its flower on the side the bee arrives from */
    const G=[ {c:MC,     r:1,      fc:MC-1,   fr:1},          // 1: top-left → top-right
              {c:COLS-2, r:MR,     fc:COLS-2, fr:MR-1},       // 2: top-right → bottom-right
              {c:MC,     r:ROWS-2, fc:MC+1,   fr:ROWS-2},     // 3: bottom-right → bottom-left
              {c:1,      r:MR+2,   fc:1,      fr:MR+3} ];     // 4: the hive's own door
    const HIVE={c:1, r:MR+1};                                 // the hive: the far corner of the last zone, just under the start
    MAZE[HIVE.r][HIVE.c+1]=0;                                 // shut in on every side but its door
    G.forEach(g=>{ g.open=false; g.w=null; g.arm=true; MAZE[g.r][g.c]=3; MAZE[g.fr][g.fc]=2; });
    MAZE[HIVE.r][HIVE.c]=2;
    const ZC=[[1,1,MC-1,MR-1],[MC+1,1,COLS-2,MR-1],[MC+1,MR+1,COLS-2,ROWS-2],[1,MR+1,MC-1,ROWS-2]];   // zone boxes
    const zoneOf=(c,r)=>ZC.findIndex(z=>c>=z[0]&&c<=z[2]&&r>=z[1]&&r<=z[3]);
    const words=AK.words(GATES+10, 3, 12); let wi=0;
    const nextWord=()=>words[wi++]||fillWords(1,3,12)[0]||{w:'honey',d:'the sweet golden food that bees make'};
    G.forEach(g=>{ g.w=nextWord(); });
    let scr=MR-1, scc=1;                                      // the bee starts in the top-left zone
    MAZE[scr][scc]=2;
    let bee={c:scc,r:scr,px:scc,py:scr,dir:[0,0],want:[0,0]};
    let moths=[], score=0, lives=LIVES, t=CFG.time, flee=0, grace=0, flower=null, flowerT=2, flowers=0, card=null, over=false, fx=[];
    let lateMoth=false, spelled=0, met=0, right=0, started=false, bz=0;
    const hcRound=[];                      // the round's words, for the result screen
    // moths start in the zones AHEAD of the bee, never in hers (outer corners first)
    const MSTART=[[COLS-2,1],[COLS-2,ROWS-2],[1,ROWS-2],[MC+1,MR-1],[MC+1,MR+1],[MC-1,ROWS-2]];
    for(let i=0;i<CFG.moths;i++){ const p=MSTART[i%MSTART.length]; moths.push({c:p[0],r:p[1],px:p[0],py:p[1],dir:[1,0]}); }
    /* one royal jelly, in the second zone, on a corridor no moth or flower starts on */
    const jc=[]; for(let r=ZC[1][1];r<=ZC[1][3];r+=2) for(let c=ZC[1][0];c<=ZC[1][2];c+=2)
      if(open(c,r) && !MSTART.some(p=>p[0]===c&&p[1]===r) && !G.some(g=>g.fc===c&&g.fr===r) && !(c===MC+1&&r===1)) jc.push({c,r});
    let J=Object.assign({got:false}, jc[Math.floor(jc.length/2)]||{c:ZC[1][0],r:ZC[1][3]});
    /* A bonus flower keeps words coming between the gates: 2 to 6 cells from the bee, inside
       the zones she can reach, never on a moth. Picked by a fixed stride, not a dice roll. */
    function reach(){ const seen=new Set(), q=[[Math.round(bee.px),Math.round(bee.py)]]; seen.add(q[0][0]+','+q[0][1]);
      while(q.length){ const [c,r]=q.shift(); for(const d of [[1,0],[-1,0],[0,1],[0,-1]]){ const nc=c+d[0], nr=r+d[1], k=nc+','+nr;
        if(!seen.has(k) && open(nc,nr)){ seen.add(k); q.push([nc,nr]); } } } return seen; }
    function placeFlower(){
      const bc=Math.round(bee.px), br=Math.round(bee.py), ok=reach();
      const near=[], far=[];
      for(let r=1;r<ROWS-1;r++) for(let c=1;c<COLS-1;c++){
        if(!open(c,r) || !ok.has(c+','+r) || MAZE[r][c]===3) continue;
        if(G.some(g=>g.fc===c&&g.fr===r) || (c===HIVE.c&&r===HIVE.r)) continue;
        const d=Math.abs(c-bc)+Math.abs(r-br); if(d<2) continue;
        if(moths.some(m=>Math.abs(Math.round(m.px)-c)+Math.abs(Math.round(m.py)-r)<2)) continue;
        (d<=6?near:far).push({c,r}); }
      const pool=near.length?near:(far.length?far:null);
      if(pool){ flowers++; flower=pool[(flowers*7)%pool.length]; } }
    /* THE WAY. A child should be looking for a spelling, not for the next gate: its flower wears a ring, and arrows show the
       way there — always on Easy, after a few seconds without a gate on Medium and Hard, never on Champ. */
    const GUIDE={easy:0,medium:6,hard:12,champ:1e9}[diff]||0; let lost=0, wayK='', way=[];
    const goal=()=>{ const g=G.find(x=>!x.open); return g?{c:g.fc,r:g.fr}:HIVE; };
    function findWay(){ const go=goal(), bc=Math.round(bee.px), br=Math.round(bee.py), id=(c,r)=>c+','+r, k=id(bc,br)+'>'+id(go.c,go.r); if(k===wayK) return way; wayK=k; way=[];
      const prev=new Map([[id(bc,br),null]]), q=[[bc,br]];
      while(q.length){ const [c,r]=q.shift(); if(c===go.c&&r===go.r) break;
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const nc=c+dx, nr=r+dy; if(!prev.has(id(nc,nr))&&open(nc,nr)){ prev.set(id(nc,nr),[c,r]); q.push([nc,nr]); } } }
      let cur=prev.has(id(go.c,go.r))?[go.c,go.r]:null; while(cur&&!(cur[0]===bc&&cur[1]===br)){ way.unshift(cur); cur=prev.get(id(cur[0],cur[1])); }
      return way; }
    const trail=SGFX.trail(), shake=SGFX.shake();
    let cv=host.querySelector('#sg-cv'); const BW=COLS*CELL, BH=ROWS*CELL;
    const motes=SGFX.motes(26,BW,BH);
    function spawnSplash(txt){ SGFX.spark(fx,bee.px*CELL+CELL/2,bee.py*CELL+CELL/2,28,['#F0B429','#FF7FB0','#8FA0F5','#4FC98A','#FFD13F'],{speed:4.4,up:1.4});
      SGFX.ring(fx,bee.px*CELL+CELL/2,bee.py*CELL+CELL/2,'255,209,63',{grow:8});
      SGFX.say(fx,bee.px*CELL+CELL/2,bee.py*CELL+CELL/2-4,txt||'+1'); if(!AK.calm()) shake.hit(7); }
    let dots=0; MAZE.forEach(r=>r.forEach(v=>{ if(v===1) dots++; }));
    const dpr=Math.min(2.5,window.devicePixelRatio||1);
    cv.width=Math.round(BW*dpr); cv.height=Math.round(BH*dpr);
    cv.style.width=BW+'px'; cv.style.height=BH+'px';
    const cx=cv.getContext('2d'); cx.setTransform(dpr,0,0,dpr,0,0);
    const DIR={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
    const key=e=>{ if(card||over||!started) return;          // a spell card owns the keyboard while it is up
      const tg=e.target; if(tg&&(tg.tagName==='INPUT'||tg.tagName==='TEXTAREA'||tg.isContentEditable)) return;
      const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],
      w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],W:[0,-1],S:[0,1],A:[-1,0],D:[1,0]}[e.key]; if(m){ bee.want=m; e.preventDefault(); } };
    addEventListener('keydown',key);
    // on-screen D-pad — tablet controls (press-and-hold friendly)
    const pad=host.querySelector('#sg-dpad');
    const setDir=b=>{ if(card) return; const m=DIR[b&&b.dataset&&b.dataset.d]; if(m){ bee.want=m.slice(); } };
    pad.addEventListener('click',e=>setDir(e.target.closest('.sg-dbtn')));
    pad.addEventListener('pointerdown',e=>{ const b=e.target.closest('.sg-dbtn'); if(b){ setDir(b); e.preventDefault(); } },{passive:false});
    let tx=0,ty=0; cv.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY;},{passive:true});
    cv.addEventListener('touchend',e=>{ const dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty;
      if(Math.abs(dx)+Math.abs(dy)<12) return; bee.want=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)]; },{passive:true});
    function open(c,r){ const v=MAZE[r]&&MAZE[r][c]; return v!==undefined && v!==0 && v!==3; }
    /* Which cell this thing will arrive at next along one axis. Handles being exactly on a
       centre, where floor and ceil both name the cell you are already standing in. */
    function nextCell(v,d){ return d>0?Math.floor(v)+1 : d<0?Math.ceil(v)-1 : Math.round(v); }
    const TURNWIN=0.4;      // cells: how early a turn may be entered before the junction
    /* Grid mover with desired-turn buffering. `sp` is CELLS PER SECOND and `dt` the step's
       real seconds (the shared fixed step, 1/120 s). `thr` scales with the step, which keeps
       the snap window smaller than it — the invariant that stops the bee vibrating in place
       at a cell centre. */
    function step(ent,sp,dt){
      const spd=sp*Math.max(0.001,Math.min(0.034,dt||1/60)), thr=spd*0.6;
      /* 1. a REVERSE takes effect at once; 2. a turn entered while approaching a junction is
         accepted early, and the bee GLIDES onto the new corridor (the cornering rule). */
      if(ent===bee && (bee.want[0]||bee.want[1]) && (ent.dir[0]||ent.dir[1])){
        const rev = bee.want[0]===-ent.dir[0] && bee.want[1]===-ent.dir[1];
        if(rev){
          if(open(nextCell(ent.px,bee.want[0]), nextCell(ent.py,bee.want[1]))) ent.dir=bee.want.slice();
        } else {
          const jc=nextCell(ent.px,ent.dir[0]), jr=nextCell(ent.py,ent.dir[1]);
          if(Math.abs(jc-ent.px)<=TURNWIN && Math.abs(jr-ent.py)<=TURNWIN
             && open(jc+bee.want[0], jr+bee.want[1])){
            ent.dir=bee.want.slice();          // turn NOW; the cornering glide below closes the offset
          }
        }
      }
      const atC=Math.abs(ent.px-Math.round(ent.px))<thr && Math.abs(ent.py-Math.round(ent.py))<thr;
      if(atC){ ent.px=Math.round(ent.px); ent.py=Math.round(ent.py);
        if(ent===bee && open(ent.px+bee.want[0], ent.py+bee.want[1])) ent.dir=bee.want.slice();
        if(!open(ent.px+ent.dir[0], ent.py+ent.dir[1])){ if(ent===bee) ent.dir=[0,0]; else {
          const ops=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>open(ent.px+d[0],ent.py+d[1])&&!(d[0]===-ent.dir[0]&&d[1]===-ent.dir[1]));
          ent.dir=ops[Math.floor(Math.random()*ops.length)]||[-ent.dir[0],-ent.dir[1]]; } }
        /* MOTHS HUNT, THEY DO NOT WANDER: at a junction a moth turns TOWARD the bee (away
           from her while she has royal jelly) with a per-level probability, and wanders the
           rest of the time so it never becomes a perfect shadow. */
        if(ent!==bee){ const ops=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>open(ent.px+d[0],ent.py+d[1])&&!(d[0]===-ent.dir[0]&&d[1]===-ent.dir[1]));
          if(ops.length){
            const near=ent._hunt && Math.abs(ent.px-bee.px)+Math.abs(ent.py-bee.py)<=CHASE_R;
            if(near && Math.random()<CHASE){
              const dHome=d=>Math.abs(ent.px+d[0]-bee.px)+Math.abs(ent.py+d[1]-bee.py);
              ops.sort((a,b)=>flee>0 ? dHome(b)-dHome(a) : dHome(a)-dHome(b));
              ent.dir=ops[0].slice();
            } else if(Math.random()<0.25) ent.dir=ops[Math.floor(Math.random()*ops.length)];
          } } }
      ent.px+=ent.dir[0]*spd; ent.py+=ent.dir[1]*spd;
      /* cornering glide: slide onto the new corridor's centreline at running speed */
      if(ent.dir[0]!==0 && ent.py!==Math.round(ent.py)){ const ty=Math.round(ent.py);
        ent.py+=Math.sign(ty-ent.py)*Math.min(spd,Math.abs(ty-ent.py)); }
      else if(ent.dir[1]!==0 && ent.px!==Math.round(ent.px)){ const tx=Math.round(ent.px);
        ent.px+=Math.sign(tx-ent.px)*Math.min(spd,Math.abs(tx-ent.px)); }
    }
    /* THE SPELL CARD. It holds the clock and the moths, and it never closes on its own
       (a 12-second fuse used to shut it on a child still thinking). A miss holds the word
       on screen until Continue; that gate then asks for a NEW word, because the old one has
       just been read out letter by letter. */
    const cardHost=host.querySelector('#hc-cardhost'), keysHost=host.querySelector('#hc-keys'), ctl=host.querySelector('#hc-ctl');
    let keys=null;
    function spellCard(kind, g){
      const w=kind==='gate'?g.w:nextWord(); card={kind,g,w,typed:''}; loop.hold(true); wall=null;
      const head=kind==='gate'?('Gate '+(G.indexOf(g)+1)+' of '+GATES+' — spell it to open the gate'):'A flower! Spell it to bloom';
      cardHost.innerHTML='<div class="hc-card sg-cardbox" role="dialog" aria-modal="true" aria-label="Spell the word">'+
        '<b>'+esc(head)+'</b><button type="button" class="sg-cardw" id="sg-cw" aria-label="Hear the word">'+iconSVG('volume',18)+'</button>'+meaningHTML(w)+
        '<div class="sg-inrow"><input id="sg-ci" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Spell the word you hear"'+(touch?' inputmode="none" readonly':'')+'>'+
        '<button type="button" class="sg-rbtn go" id="sg-cgo">'+(kind==='gate'?'Open':'Bloom')+'</button></div>'+
        '<button type="button" class="hc-later" id="hc-later">Not now</button></div>';
      cardHost.style.display='grid'; try{ say(w.w); }catch(e){}
      const inp=cardHost.querySelector('#sg-ci'); if(!touch) try{ inp.focus(); }catch(e){}
      if(touch){ ctl.style.display='none'; keys=AK.keys(keysHost,{ onKey:ch=>{ inp.value+=ch; }, onBack:()=>{ inp.value=inp.value.slice(0,-1); }, onEnter:()=>submit() }); }
      const close=()=>{ cardHost.style.display='none'; cardHost.innerHTML=''; if(keys){ try{ keys.destroy(); }catch(e){} keys=null; } keysHost.innerHTML=''; ctl.style.display=''; };
      function submit(){ if(!card) return; const typed=inp.value.trim(); if(!typed){ try{ say(w.w); }catch(e){} return; }
        const ok=sameSpelling(typed,w.w); met++; wlog(w,ok); hcRound.push({w:w.w,ok});
        if(ok){ right++; spelled++; AK.pay(); try{ if(typeof sfx==='function') sfx('correct'); }catch(e){}
          if(kind==='gate'){ g.open=true; lost=0; MAZE[g.r][g.c]=2; stillDirty=true; score+=200; spawnSplash('Gate '+(G.indexOf(g)+1)+' open');
            try{ flash('The honey gate swings open · +1 🪙'); }catch(e){} }
          else { score+=150; if(lives<LIVES) lives++; spawnSplash('+1');
            try{ flash('The flower blooms · +150 honey · +1 🪙'); }catch(e){} }
          close(); card=null; if(!over) loop.hold(false); return; }
        try{ if(typeof sfx==='function') sfx('wrong'); }catch(e){}
        close();
        AK.miss(wrap, w, typed, { note: kind==='gate'?'The gate stays shut. It will ask for a new word.':'', onContinue(){
          if(kind==='gate'){ g.w=nextWord(); g.arm=false; }
          card=null; if(!over) loop.hold(false); } }); }
      inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); submit(); } else if(e.key==='Escape'){ e.preventDefault(); later(); } };
      const later=()=>{ close(); if(kind==='gate') g.arm=false; else { flower=null; flowerT=2; } card=null; if(!over) loop.hold(false); };
      cardHost.querySelector('#sg-cgo').onclick=submit;
      cardHost.querySelector('#hc-later').onclick=later;
      cardHost.querySelector('#sg-cw').onclick=()=>{ try{ say(w.w); }catch(e){} };
      if(touch){ const kd=e=>{ if(!card){ removeEventListener('keydown',kd,true); return; } if(e.ctrlKey||e.metaKey||e.altKey) return;
          if(/^[a-zA-Z]$/.test(e.key)) inp.value+=e.key.toLowerCase(); else if(e.key==='Backspace') inp.value=inp.value.slice(0,-1);
          else if(e.key==='Enter') submit(); else return; e.preventDefault(); e.stopPropagation(); };
        addEventListener('keydown',kd,true); }
    }
    function update(dt){ if(over||!started||card) return;
      moths.map(m=>({m,d:Math.abs(m.px-bee.px)+Math.abs(m.py-bee.py)})).sort((a,b)=>a.d-b.d)
        .forEach((x,i)=>{ x.m._hunt = i<HUNTERS; });
      step(bee,CFG.speed*1.25,dt); moths.forEach(m=>step(m, flee>0?CFG.moth*0.6:CFG.moth, dt));
      flee=Math.max(0,flee-dt); grace=Math.max(0,grace-dt); lost+=dt;
      const bc=Math.round(bee.px), br=Math.round(bee.py);
      { const zz=zoneOf(bc,br); if(zz>=0) bz=zz; }
      if(MAZE[br]&&MAZE[br][bc]===1){ MAZE[br][bc]=2; score+=10; dots--;
        SGFX.spark(fx,bc*CELL+CELL/2,br*CELL+CELL/2,4,['#FFE9A8','#F0B429'],{speed:1.9,decay:0.06,rx:2,ry:2.6}); }   // honey is score — the hive is the only way to win
      if(J.c===bc&&J.r===br&&!J.got){ J.got=true; flee=6; try{ if(typeof sfx==='function') sfx('level'); }catch(e){}   // and it says what it did
        SGFX.ring(fx,bee.px*CELL+CELL/2,bee.py*CELL+CELL/2,'150,180,255',{grow:12}); SGFX.say(fx,BW/2,Math.max(CELL,bee.py*CELL-4),'Royal jelly! The moths run away','#3557D6'); }
      /* the gates: standing on a shut gate's flower asks for its word; stepping off re-arms it */
      for(const g of G){ if(g.open) continue; const on=(g.fc===bc&&g.fr===br);
        if(on && g.arm){ g.arm=false; spellCard('gate',g); return; } if(!on) g.arm=true; }
      if(bc===HIVE.c && br===HIVE.r && G.every(g=>g.open)){ over=true; finish(true,'home'); return; }   // home, through all four gates
      if(flower && flower.c===bc && flower.r===br){ flower=null; flowerT=3; spellCard('flower'); return; }
      moths.forEach(m=>{ if(over) return; if(Math.abs(m.px-bee.px)<0.5&&Math.abs(m.py-bee.py)<0.5){
        if(flee>0){ score+=50; const z=ZC[1]; m.px=z[2]; m.py=z[1]; SGFX.ring(fx,m.px*CELL+CELL/2,m.py*CELL+CELL/2,'150,180,255',{grow:9}); }
        // two seconds of grace after a hit — a moth camped near the respawn point used to chain deaths
        else if(grace<=0){ grace=2; lives--; if(!AK.calm()) shake.hit(11); trail.clear();
          SGFX.spark(fx,bee.px*CELL+CELL/2,bee.py*CELL+CELL/2,14,['#E0553C','#FF9C7A'],{speed:4});
          const z=ZC[bz]; bee.px=z[0]; bee.py=z[1]; bee.dir=[0,0];   // back to the top corner of the zone she was in
          if(lives<=0){ over=true; finish(false,'lives'); } } } });
      if(over) return;
      flowerT-=dt;
      if(flowerT<=0&&!flower){ flowerT=3; placeFlower(); }
      /* one late moth, once, at the halfway mark — in the zone corner furthest from the bee */
      if(!lateMoth && t<=CFG.time/2){ lateMoth=true;
        const cs=[[1,1],[COLS-2,1],[COLS-2,ROWS-2],[1,ROWS-2]].filter(p=>open(p[0],p[1]));
        const far=cs.sort((a,b)=>(Math.abs(b[0]-bc)+Math.abs(b[1]-br))-(Math.abs(a[0]-bc)+Math.abs(a[1]-br)))[0]||[COLS-2,1];
        moths.push({c:far[0],r:far[1],px:far[0],py:far[1],dir:[0,0]}); } }
    /* The ROUND CLOCK reads the frame's real time (capped at 0.25 s a frame, the shared clock's
       own cap), not the sum of physics steps: on a phone slowed enough that the steps fall
       behind, the bee may move a shade slow, but 3:00 is still three minutes (spec §8, T4). */
    let wall=null;
    function tickClock(){ const now=(document.timeline&&document.timeline.currentTime)||performance.now();   // the frame's own timestamp
      if(wall!=null && started && !over && !card){ t-=Math.min(0.25,(now-wall)/1000);
        if(t<=0){ t=0; over=true; finish(false,'time'); } }
      wall=now; }
    const loop=AK.loop(update, ()=>{ if(!started) return; tickClock(); if(!over) draw(); });
    /* THE STILL PART OF THE MAZE IS PAINTED ONCE. The painting, its scrim and every wall and
       gate used to be redrawn each frame — a hundred-odd shadowed hexes — and on a slowed phone
       that made frames long enough for the round to fall behind real time. They go into one
       layer, repainted only when it changes (a gate opens, the painting arrives). */
    let still=null, stillDirty=true;
    function paintStill(){ if(!still) still=document.createElement('canvas');
      still.width=cv.width; still.height=cv.height; const sx=still.getContext('2d'); sx.setTransform(dpr,0,0,dpr,0,0);
      const painted=drawWorld(sx,world,0,0,BW,BH); if(!painted){ sx.fillStyle='#4C7A54'; sx.fillRect(0,0,BW,BH); }
      if(DUSK) SGFX.scrim(sx,BW,BH,0.34); else { sx.fillStyle='rgba(255,250,236,.5)'; sx.fillRect(0,0,BW,BH); }   // a light floor by day, so the comb, the honey and the bee stand off it
      for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){ const v=MAZE[r][c]; if(v===0||v===3) wallAt(sx,c,r,v); }
      stillDirty=!painted; }                               // keep trying until the painting has loaded
    /* a nectar dot is one small sprite, drawn once and stamped */
    let dotSpr=null;
    function dotSprite(){ if(dotSpr) return dotSpr; const R=Math.max(2,CELL*0.10), S=Math.ceil(R*2.6*2+4);
      dotSpr=document.createElement('canvas'); dotSpr.width=Math.round(S*dpr); dotSpr.height=Math.round(S*dpr);
      const d=dotSpr.getContext('2d'); d.setTransform(dpr,0,0,dpr,0,0); if(DUSK) SGFX.orb(d,S/2,S/2,R,'#FFF3C4','#F0B429',Math.PI/2); else { d.fillStyle='#E08A00'; d.beginPath(); d.arc(S/2,S/2,R*1.15,0,7); d.fill(); d.fillStyle='#FFD976'; d.beginPath(); d.arc(S/2-R*.25,S/2-R*.3,R*.45,0,7); d.fill(); } dotSpr._s=S; return dotSpr; }
    function wallAt(g,c,r,v){ const px=c*CELL+CELL/2, py=r*CELL+CELL/2; const cx=g;
        if(v===0){
          const R=CELL*0.53, d=Math.max(2,CELL*0.13);
          cx.fillStyle=STY.side; SGFX.hex(cx,px,py+d*0.5,R); cx.fill();
          cx.fillStyle=STY.top; SGFX.hex(cx,px,py-d*0.5,R); cx.fill();
          cx.fillStyle=STY.lite; SGFX.hex(cx,px,py-d*0.5,R*0.5); cx.fill();
        }
        else if(v===3){             // a shut honey gate: a dark door with its number in honey
          const n=G.findIndex(x=>x.c===c&&x.r===r)+1, w=CELL*0.9;
          cx.fillStyle='rgba(20,22,26,.35)'; SGFX.rr(cx,px-w/2,py-w/2+CELL*0.07,w,w,CELL*0.24); cx.fill();
          cx.fillStyle='#14161A'; SGFX.rr(cx,px-w/2,py-w/2,w,w,CELL*0.24); cx.fill();
          cx.fillStyle='#FFC233'; cx.font="900 "+Math.round(CELL*0.58)+"px 'Hanken Grotesk',system-ui,sans-serif"; cx.textAlign='center'; cx.textBaseline='middle'; cx.fillText(String(n),px,py+CELL*0.04); } }
    function draw(){
      shake.begin(cx);
      cx.clearRect(-40,-40,BW+80,BH+80);
      const T=performance.now();
      if(stillDirty) paintStill();
      cx.drawImage(still,0,0,BW,BH);
      SGFX.drawMotes(cx,motes,BW,BH,T);
      { const sp=dotSprite(), S=sp._s;
        for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){ if(MAZE[r][c]!==1) continue;
          const k=0.86+0.14*Math.sin(T/420+(c+r)*0.7), w=S*k; cx.drawImage(sp,c*CELL+CELL/2-w/2,r*CELL+CELL/2-w/2,w,w); } }
      // the hive, home: drawn as a dome of comb, lit once every gate is open
      { const hx=HIVE.c*CELL+CELL/2, hy=HIVE.r*CELL+CELL/2, lit=G.every(g=>g.open);
        cx.save(); if(lit){ cx.shadowColor='rgba(255,210,90,.9)'; cx.shadowBlur=CELL*0.6; }
        cx.fillStyle=lit?'#FFC23D':'#C98A08'; cx.beginPath(); cx.ellipse(hx,hy+CELL*0.05,CELL*0.4,CELL*0.42,0,0,7); cx.fill(); cx.restore();
        cx.strokeStyle='rgba(90,46,0,.75)'; cx.lineWidth=Math.max(1.4,CELL*0.05);
        for(let k=-2;k<=2;k++){ cx.beginPath(); cx.ellipse(hx,hy+CELL*0.05+k*CELL*0.13,CELL*0.4*Math.sqrt(1-(k*0.3)*(k*0.3)),CELL*0.02,0,0,7); cx.stroke(); }
        cx.fillStyle='#4A2A06'; cx.beginPath(); cx.arc(hx,hy+CELL*0.24,CELL*0.09,0,7); cx.fill(); }
      if(!J.got) SGFX.orb(cx,J.c*CELL+CELL/2,J.r*CELL+CELL/2,CELL*0.24,'#FFFFFF','#FFC93F',T/260);
      // the gate flowers, and the bonus flower: drawn petals, not an emoji
      const bloom=(c,r,col,big)=>{ const x=c*CELL+CELL/2, y=r*CELL+CELL/2, s=CELL*(big?0.34:0.28), ph=T/500;
        cx.save(); cx.translate(x,y); cx.rotate(Math.sin(ph+c)*0.15);
        for(let k=0;k<6;k++){ cx.fillStyle=col; cx.beginPath(); cx.ellipse(Math.cos(k*Math.PI/3)*s*0.62,Math.sin(k*Math.PI/3)*s*0.62,s*0.42,s*0.26,k*Math.PI/3,0,7); cx.fill(); }
        cx.fillStyle='#F0B429'; cx.beginPath(); cx.arc(0,0,s*0.34,0,7); cx.fill(); cx.restore(); };
      if(lost>=GUIDE){ const W=findWay(), n=Math.min(5,W.length-1);                 // arrows on the road ahead, the nearest strongest
        for(let i=0;i<n;i++){ const a=W[i], b=W[i+1], s=CELL*0.17, lift=0.5+0.5*Math.sin(T/170-i*0.9);
          cx.save(); cx.translate(a[0]*CELL+CELL/2,a[1]*CELL+CELL/2); cx.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])); cx.globalAlpha=(1-i*0.15)*(AK.calm()?0.9:0.55+0.45*lift);
          cx.lineCap='round'; cx.lineJoin='round'; for(const [col,lw] of [['#14161A',CELL*0.2],['#FFFDF8',CELL*0.1]]){ cx.strokeStyle=col; cx.lineWidth=lw; cx.beginPath(); cx.moveTo(-s*0.6,-s); cx.lineTo(s*0.6,0); cx.lineTo(-s*0.6,s); cx.stroke(); }
          cx.restore(); } }
      { const go=goal(), k=AK.calm()?0:Math.sin(T/260), x=go.c*CELL+CELL/2, y=go.r*CELL+CELL/2;      // the ring on where to go next
        for(const [col,lw] of [['#14161A',CELL*0.13],['#FFFDF8',CELL*0.07]]){ cx.strokeStyle=col; cx.lineWidth=lw; cx.beginPath(); cx.arc(x,y,CELL*(0.5+0.05*k),0,7); cx.stroke(); } }
      G.forEach(g=>{ if(!g.open) bloom(g.fc,g.fr,'#FFFFFF',true); });
      if(flower) bloom(flower.c,flower.r,'#FF9CC6',false);
      // moths — the Gemini purple moth sprite (blue glow when edible); SGART grey-moth then vector fallback
      const mtex=sgTex('moth'), mi=sgImg('grey-moth'), _ph=T/90;
      moths.forEach((m,i)=>{ const mx=m.px*CELL, my=m.py*CELL;
        if(flee>0){ cx.fillStyle='rgba(120,150,255,.45)'; cx.beginPath(); cx.arc(mx+CELL/2,my+CELL/2,CELL*0.44,0,7); cx.fill(); }
        let md=false; const bob=Math.sin(_ph+i)*CELL*0.03;
        if(mtex){ try{ const s=CELL*1.0, hh=s*(mtex.height/mtex.width); cx.drawImage(mtex,mx+(CELL-s)/2,my+(CELL-hh)/2+bob,s,hh); md=true; }catch(e){} }
        else if(mi){ try{ const s=CELL*0.96; cx.drawImage(mi,mx+(CELL-s)/2,my+(CELL-s)/2+bob,s,s); md=true; }catch(e){} }
        if(!md) drawMoth(cx,mx+CELL*0.04,my+CELL*0.04,CELL*0.92,flee>0,_ph+i); });
      // the bee leaves honey behind her, so motion has a direction you can see
      trail.push(bee.px*CELL+CELL/2, bee.py*CELL+CELL/2, 16);
      trail.draw(cx,'255,205,80',CELL*0.30);
      // the RUNNER is the chosen hero avatar (falls back to the bee-fly sprite / Bizzy)
      const bi=avImg(HERO)||sgTex('bee-fly')||sgImg('bizzy-side-fly')||avImg('bizzy'), bx=bee.px*CELL, by=bee.py*CELL; let beeDrew=false;
      if(bi){ try{ const bob=1+0.05*Math.sin(T/110), s=CELL*1.12*bob, hh=bi.height&&bi.width?s*(bi.height/bi.width):s;
        cx.save(); cx.translate(bx+CELL/2,by+CELL/2);
        if(bee.dir[0]<0) cx.scale(-1,1);              // flip when flying left
        cx.drawImage(bi,-s/2,-hh/2,s,hh); cx.restore(); beeDrew=true; }catch(e){ try{cx.restore();}catch(_){} } }
      if(!beeDrew){ cx.fillStyle='#F0B429'; cx.beginPath(); cx.arc(bx+CELL/2,by+CELL/2,CELL*0.34,0,7); cx.fill();
        cx.fillStyle='#2B2117'; cx.fillRect(bx+CELL*0.3,by+CELL*0.34,CELL*0.4,CELL*0.09); }
      SGFX.run(cx,fx);
      if(DUSK) SGFX.vignette(cx,BW,BH,0.40);
      shake.end(cx);
      hud();
    }
    let _hud='', _open=0;
    function hud(){ const tt=Math.max(0,Math.ceil(t)), open=G.filter(g=>g.open).length;
      const k=score+'|'+tt+'|'+lives+'|'+open; if(k===_hud) return; _hud=k;
      host.querySelector('#hc-score').textContent=score.toLocaleString();
      host.querySelector('#hc-time').textContent=Math.floor(tt/60)+':'+String(tt%60).padStart(2,'0');
      if(open!==_open){ _open=open; host.querySelector('#hc-gates').innerHTML=SGUI.prog(open,GATES,open+' of '+GATES+' gates open'); }
      host.querySelector('#hc-lives').innerHTML=Array.from({length:LIVES},(_,i)=>heart(i<lives)).join(''); }
    function finish(win,why){ over=true; try{ loop.stop(); }catch(e){} removeEventListener('keydown',key);
      if(win) score+=Math.ceil(t)*5;                      // time left becomes honey, not more time
      const stars=win?(lives>=3&&met===right?3:lives>=2?2:1):0;
      endCard(win,stars,why); }
    function endCard(win,stars,why){
      const line=AK.level(KEY, right, met);
      const el=host.querySelector('#sg-card'); if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'honey', words:hcRound,
        title: win?'Home to the hive':why==='lives'?'Out of lives':'Out of time',
        sub: [win?'All four gates, spelled open':(G.filter(g=>g.open).length+' of '+GATES+' gates open'), line].filter(Boolean).join(' · ') });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; honeycombRun(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); };
    }
    function begin(){ started=true; draw(); }
    function howto(){ const el=host.querySelector('#sg-card');
      el.innerHTML=SGUI.howto({ title:'Honeycomb Run', art:SGUI.hero('honeycomb'),
        sub:'Four honey gates stand between you and the hive.',
        steps:[ touch?'Swipe or tap the arrows to fly':'Fly with the arrow keys',
                'Find the white flower by a gate and spell its word',
                'Open all four gates, then fly home to the hive',
                'A moth costs a life. A pink flower is a bonus word' ],
        go:'Into the maze' });
      el.style.display='grid';
      el.querySelector('#sg-howgo').onclick=()=>{ el.style.display='none'; el.innerHTML=''; begin(); }; }
    draw(); howto();
    if(window.SB_DEBUG) window._maze={ state:()=>({px:bee.px,py:bee.py,dir:bee.dir.slice(),lives,cell:CELL,cols:COLS,rows:ROWS,t,started,over,card:card?card.kind:null,
        gates:G.map(g=>({c:g.c,r:g.r,fc:g.fc,fr:g.fr,open:g.open})),hive:HIVE,dots,score,met,right,moths:moths.map(m=>({px:m.px,py:m.py}))}),
      want:d=>{bee.want=d.slice();}, openAt:(c,r)=>open(c,r), word:()=>card?card.w.w:'',
      warp:(c,r)=>{ bee.px=bee.c=c; bee.py=bee.r=r; bee.dir=[0,0]; bee.want=[0,0]; },
      setTime:s=>{ t=s; }, clearDots:(keep)=>{ keep=keep||[]; dots=0; for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) if(MAZE[r][c]===1){ if(keep.some(k=>k[0]===c&&k[1]===r)) dots++; else MAZE[r][c]=2; } },
      noMoths:()=>{ moths=[]; lateMoth=true; }, rearm:()=>{ G.forEach(g=>{ g.arm=true; }); }, reachHive:()=>reach().has(HIVE.c+','+HIVE.r), way:()=>lost>=GUIDE?findWay().slice():[], begin:()=>{ if(!started){ const el=host.querySelector('#sg-card'); el.style.display='none'; el.innerHTML=''; begin(); } } };
    return { destroy(){ over=true; try{ loop.stop(); }catch(e){} removeEventListener('keydown',key); if(keys){ try{ keys.destroy(); }catch(e){} } } };
  }


  /* ---------- ENGINE B · KEEP FLYING (flappy) ---------- */
  function keepFlying(host, opts, done){
    const Wd=Math.min(innerWidth-8,1600), Ht=Math.max(360,innerHeight-104);
    const diff=opts.diff||'medium', world=opts.world||'opensky';
    const HERO=opts.hero||heroAv();     // the chosen hero rides the bee
    // Real flappy feel: a world that actually moves, honest gravity, and towers spaced
    // ~500px apart (every = seconds between spawns, tuned to each speed) so you get time
    // to read the next gap instead of meeting a wall the moment the last one clears.
    const CFG={easy:{gap:276,speed:2.7,pots:8,every:3.02},medium:{gap:232,speed:3.4,pots:10,every:2.47},
               hard:{gap:204,speed:3.9,pots:10,every:2.15},champ:{gap:185,speed:4.4,pots:12,every:1.86}}[diff];
    const MAXLIVES=5;
    host.innerHTML='<div class="sg-hud"><span id="sg-pots">🍯 0/'+CFG.pots+'</span><span class="sg-flyprog"><i id="sg-fill"></i><b>⛩️</b></span><span id="sg-coins">🪙 0</span><span id="sg-lives"></span></div><canvas id="sg-cv"></canvas><div id="sg-card"></div>';
    const cv=host.querySelector('#sg-cv');
    // render at the device's real pixel density — crisp on tablets, no pixelation
    const dpr=Math.min(2.5,window.devicePixelRatio||1);
    cv.width=Math.round(Wd*dpr); cv.height=Math.round(Ht*dpr);
    cv.style.width=Wd+'px'; cv.style.height=Ht+'px';
    const cx=cv.getContext('2d'); cx.setTransform(dpr,0,0,dpr,0,0);
    let bee={y:Ht/2,vy:0}, obs=[], pot=null, banked=0, lives=3, t=0, over=false, card=null, graceUntil=0, inv=0;
    let moths=[], coins=[], hearts=[], coinsGot=0, gate=null, started=false;
    const kfRound=[];                      // the flight's words, for the result screen
    const feed=wordFeed(CFG.pots+6);
    sgTexPreload(['bee-fly','moth','fly-sky','honeypot','coin','pillar']);   // decode game art before first frame
    /* per-world premium palettes; anything unlisted uses its illustrated plate */
    const PAL={
      opensky:{top:'#3D8BD4',mid:'#7FC0EC',bot:'#E9F6FF',sun:['rgba(255,251,225,.95)','rgba(255,240,180,.42)'],sunCore:'rgba(255,252,235,.96)',hill:'#9CCB7A',hill2:'#7FB662',pill:['#F0B429','#D89614'],stars:0,birds:1},
      sky:null, // alias, set below
      flyway:{top:'#7A4FB0',mid:'#E88A5D',bot:'#FFD9A0',sun:['rgba(255,214,170,.98)','rgba(255,170,110,.5)'],sunCore:'rgba(255,236,200,.98)',hill:'#8A6AA8',hill2:'#6E4E8E',pill:['#E8A03C','#C67F1E'],stars:8,birds:1},
      cosmos:{top:'#0B0B2E',mid:'#232366',bot:'#3A2E7A',sun:['rgba(190,170,255,.5)','rgba(140,120,255,.22)'],sunCore:'rgba(235,230,255,.95)',hill:'#1C1846',hill2:'#141034',pill:['#7B68D8','#5646AC'],stars:70,birds:0}};
    PAL.sky=PAL.opensky;
    const pal=PAL[world]||null;
    const clouds=[]; for(let i=0;i<7;i++) clouds.push({x:Math.random()*Wd, y:12+Math.random()*(Ht*0.55), s:0.4+Math.random()*1.1, sp:0.1+Math.random()*0.3});
    const stars=[]; if(pal&&pal.stars) for(let i=0;i<pal.stars;i++) stars.push({x:Math.random()*Wd,y:Math.random()*Ht*0.8,r:0.6+Math.random()*1.5,tw:Math.random()*7});
    const birds=[]; 
    let holding=false;
    const flap=e=>{ if(e.key!==' ')return; bee.vy=-7.0; e.preventDefault&&e.preventDefault(); };
    const pdown=e=>{ if(e.target.closest&&e.target.closest('#sg-card,.sg-howto'))return; holding=true; if(bee.vy>-3.4) bee.vy=-5.0; e.preventDefault&&e.preventDefault(); };
    const pup=()=>{ holding=false; };
    addEventListener('keydown',flap);
    host.addEventListener('pointerdown',pdown); addEventListener('pointerup',pup); addEventListener('pointercancel',pup);
    /* COLLECTIBLES SIT ON THE FLIGHT PATH — this is the second attempt and the first was
       wrong in an instructive way.
       Originally each pickup chose its own random height, blind to the pillars, so a honey
       pot could arrive flat against a wall: spell it or crash, pick one. The first fix put
       it 170px past a tower at THAT tower's gap height, which sounded right and plays
       badly, because a flappy bee cannot hold a height. To take the pot it had to thread
       gap N, then HOLD that line for a second, then immediately climb or dive to gap N+1 at
       a different random height. Three precise manoeuvres for one word.
       The bee's actual path is the line from gap N to gap N+1. So a pickup goes at the
       MIDPOINT of that line: half way between the two towers, at the mean of their two gap
       centres. It is exactly where the bee already is at exactly the moment it is there,
       and everything drifts left at one speed so the geometry never moves.
       That is why a pickup is placed when tower N+1 spawns, not tower N: only then are both
       ends of the line known. */
    /* prevTower is the LIVE tower object, never a snapshot. It was {x:o.x,mid} taken at
       spawn time — but towers drift left every frame, so by the next spawn that stored x
       was still Wd+30 and the "midpoint" (Wd+30 + Wd+30)/2 sat EXACTLY on the new
       tower's pillar: the honey pot in the wall, again ("do or die" — Amrita 8.26).
       Holding the object means prevTower.x has drifted with the world when it is read. */
    let pending=[], prevTower=null;
    function spawn(){ const g=CFG.gap, y=60+Math.random()*(Ht-120-g); const o={x:Wd+30,y,g,mid:y+g/2}; obs.push(o);
      const mid=o.mid, k=pending.shift();
      if(k && prevTower){
        const px=(prevTower.x+o.x)/2, py=(prevTower.mid+mid)/2;
        if(k==='pot'&&!pot) pot={x:px,y:py-18};                 // pickup tests pot.y+18
        else if(k==='coins') spawnCoins(px,py,prevTower.mid,mid,g);
        else if(k==='heart') hearts.push({x:px,y:py-16,ph:0});
      } else if(k) pending.unshift(k);        // no previous tower yet — wait one spawn
      prevTower=o; }
    function spawnMoth(){ const big=Math.random()<0.14;
      moths.push({x:Wd+40,y:60+Math.random()*(Ht-140),ph:Math.random()*7,amp:14+Math.random()*26,sp:CFG.speed*(0.9+Math.random()*0.5),s:big?54:38,big}); }
    /* A coin run is laid ALONG the path between the two gaps, five coins strung on that
       line, rather than arced across the corridor. Following it IS flying the route. */
    function spawnCoins(px,py,mA,mB,g){ const span=4*34;
      for(let i=0;i<5;i++){ const f=(i-2)/4;                 // -0.5 .. +0.5 around the midpoint
        coins.push({x:px+f*span, y:py+(mB-mA)*f, ph:i*0.7}); } }
    function spellStop(){
      const w=feed.next(); card={w};
      const el=host.querySelector('#sg-card');
      el.innerHTML='<div class="sg-cardbox"><b>🍯 Honey pot! Spell to bank it</b><button class="sg-cardw" id="sg-cspk">'+iconSVG('volume',18)+'</button>'+meaningHTML(w)+'<div class="sg-inrow"><input id="sg-ci" autocomplete="off" autocapitalize="off"><button class="sg-rbtn go" id="sg-cgo">Bank</button></div></div>';
      el.style.display='grid'; try{ say(w.w); }catch(e){}
      const inp=el.querySelector('#sg-ci'); inp.focus();
      function submit(){ const ok=sameSpelling(inp.value,w.w); wlog(w,ok); kfRound.push({w:w.w,ok:ok});
        if(ok){ banked++;
          if(lives<MAXLIVES){ lives++; try{flash('🍯 Pot banked — ❤ Extra life! '+banked+'/'+CFG.pots);}catch(_){} }
          else { try{flash('🍯 Pot banked! '+banked+'/'+CFG.pots+' (lives full)');}catch(_){} }
          try{if(typeof sfx==='function')sfx('correct');}catch(_){}
        } else { bee.y=Math.min(Ht-40,bee.y+40); try{flash('Almost! The pot floats ahead…');}catch(_){} }
        el.style.display='none'; card=null; bee.vy=0; graceUntil=t+2.6;
        if(banked>=CFG.pots&&!gate){ gate={x:Wd+80}; try{flash('⛩️ The Hive Gates appear — fly to them!');}catch(_){} } }
      inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); submit(); } };
      el.querySelector('#sg-cgo').onclick=submit;
      el.querySelector('#sg-cspk').onclick=()=>{ try{ say(w.w); }catch(e){} };
    }
    let last=0, spawnT=0, potT=4, mothT=6, coinT=3, heartT=16;
    function frame(ts){ if(over) return;
      if(card||!started){ last=ts; requestAnimationFrame(frame); return; }
      const dt=Math.min(50,ts-last); last=ts; t+=dt/1000; potT-=dt/1000; mothT-=dt/1000; coinT-=dt/1000; heartT-=dt/1000;
      const GRACE=(t<3)||(t<graceUntil);
      if(holding) bee.vy-=0.65;                                 // hold to climb (beats gravity)
      if(GRACE){ bee.vy*=0.9; bee.y+=bee.vy; bee.y=Math.max(30,Math.min(Ht-40,bee.y)); }
      else { spawnT+=dt/1000; bee.vy+=0.243; bee.vy=Math.min(bee.vy,9.0); bee.y+=bee.vy; }   // gravity and lift scaled together: same feel, quicker answer
      if(!gate){
        if(spawnT>CFG.every){ spawnT=0; spawn(); }              // towers spaced to the world speed
        // Collectibles are QUEUED here and positioned by the next tower (see spawn()).
        // Coins and hearts wait while a pot is pending or in play: the pot is the one that
        // stops the game to ask for a spelling, so nothing is allowed to compete with it.
        const potBusy = pot || pending.indexOf('pot')>=0;
        if(potT<=0&&!potBusy){ potT=8; pending.push('pot'); }
        if(mothT<=0){ mothT=4.8+Math.random()*3.2; spawnMoth(); } // fewer moths
        if(coinT<=0&&!potBusy&&pending.indexOf('coins')<0){ coinT=6+Math.random()*5; pending.push('coins'); }
        if(heartT<=0){ heartT=13+Math.random()*8; if(lives<MAXLIVES&&!potBusy&&pending.indexOf('heart')<0) pending.push('heart'); }
      } else gate.x-=CFG.speed;
      obs.forEach(o=>o.x-=CFG.speed); if(pot) pot.x-=CFG.speed;
      moths.forEach(m=>{ m.x-=m.sp; m.ph+=dt/130; m.y+=Math.sin(m.ph)*0.8*(m.amp/22); });
      coins.forEach(c=>{ c.x-=CFG.speed; c.ph+=dt/240; });
      hearts.forEach(h=>{ h.x-=CFG.speed; h.ph+=dt/300; });   // MUST match the towers, or a placed heart drifts off its lane
      obs=obs.filter(o=>o.x>-40); moths=moths.filter(m=>m.x>-70); coins=coins.filter(c=>c.x>-30); hearts=hearts.filter(h=>h.x>-30);
      // collisions — the CEILING is soft (just don't fly off-screen), but the GROUND is deadly
      if(bee.y<24){ bee.y=24; if(bee.vy<0) bee.vy=0; }
      if(bee.y>=Ht-26){ bee.y=Ht-26; if(!GRACE&&t>inv){ try{flash('💥 Crash landing!');}catch(_){} hit(); } }
      if(!GRACE&&t>inv){ obs.forEach(o=>{ if(o.x<70&&o.x>10){ if(bee.y<o.y||bee.y>o.y+o.g){ hit(); o.x=-99; } } });
        moths.forEach(m=>{ if(Math.abs(m.x-60)<m.s*0.45&&Math.abs(m.y-bee.y)<m.s*0.45){ hit(); m.x=-99; } }); }
      coins=coins.filter(c=>{ if(Math.abs(c.x-60)<26&&Math.abs(c.y-bee.y)<30){ coinsGot++; try{if(typeof sfx==='function')sfx('coin');}catch(e){} return false; } return true; });
      hearts=hearts.filter(h=>{ if(Math.abs(h.x-60)<28&&Math.abs(h.y-bee.y)<32){ if(lives<MAXLIVES){lives++; try{flash('❤ Extra life!');}catch(_){}} return false; } return true; });
      if(pot&&pot.x<74&&pot.x>6&&Math.abs(bee.y-(pot.y+18))<46){ pot=null; spellStop(); }
      if(pot&&pot.x<=-30) pot=null;
      if(gate&&gate.x<86){ over=true; finish(true); return; }
      draw(); requestAnimationFrame(frame);
    }
    function hit(){ lives--; inv=t+1.6; bee.vy=-2;
      try{if(typeof sfx==='function')sfx('wrong');}catch(e){}
      if(lives<=0){ over=true; finish(false); } }
    function puff(x,y,s){ cx.save(); cx.fillStyle='rgba(255,255,255,.92)';
      cx.shadowColor='rgba(120,155,195,.28)'; cx.shadowBlur=10*s; cx.shadowOffsetY=5;
      const e=(dx,dy,r)=>{ cx.beginPath(); cx.ellipse(x+dx*s,y+dy*s,r*s,r*s*0.72,0,0,7); cx.fill(); };
      e(0,0,27); e(25,5,20); e(-25,6,19); e(11,-11,18); e(-11,-8,16); cx.restore(); }
    function drawBackdrop(){
      // painted Ghibli sky for the daytime world; night/sunset worlds keep the procedural sky
      const sky=(world==='opensky'||world==='sky')&&sgTex('fly-sky');
      if(sky){
        const ar=sky.width/sky.height, car=Wd/Ht; let dw,dh;
        if(ar>car){ dh=Ht; dw=Ht*ar; } else { dw=Wd; dh=Wd/ar; }
        try{ cx.drawImage(sky,(Wd-dw)/2,(Ht-dh)/2,dw,dh); }catch(e){}
        return;   // the painted sky already carries clouds, sun and hills — no procedural overlay
      }
      const g=cx.createLinearGradient(0,0,0,Ht);
      g.addColorStop(0,pal.top); g.addColorStop(0.52,pal.mid); g.addColorStop(1,pal.bot);
      cx.fillStyle=g; cx.fillRect(0,0,Wd,Ht);
      stars.forEach(s=>{ s.tw+=0.03; cx.globalAlpha=0.45+0.55*Math.abs(Math.sin(s.tw));
        cx.fillStyle='#FFF'; cx.beginPath(); cx.arc(s.x,s.y,s.r,0,7); cx.fill(); });
      cx.globalAlpha=1;
      const sx=Wd*0.83, sy=Ht*0.19;
      const sg=cx.createRadialGradient(sx,sy,4,sx,sy,130);
      sg.addColorStop(0,pal.sun[0]); sg.addColorStop(0.4,pal.sun[1]); sg.addColorStop(1,'rgba(255,240,180,0)');
      cx.fillStyle=sg; cx.fillRect(0,0,Wd,Ht);
      cx.beginPath(); cx.arc(sx,sy,25,0,7); cx.fillStyle=pal.sunCore; cx.fill();
      // far parallax cloud band + rolling hills silhouette
      const cloudDim=pal===PAL.cosmos?0.45:1;
      clouds.forEach(c=>{ if(!card){ c.x-=c.sp*(0.5+c.s*0.55); if(c.x<-90*c.s){ c.x=Wd+80*c.s; c.y=12+Math.random()*(Ht*0.55); } }
        cx.globalAlpha=(0.35+0.6*Math.min(1,c.s))*cloudDim; puff(c.x,c.y,c.s); cx.globalAlpha=1; });
      const hill=(col,h0,amp,ph)=>{ cx.fillStyle=col; cx.beginPath(); cx.moveTo(0,Ht);
        for(let x=0;x<=Wd;x+=16) cx.lineTo(x,Ht-h0-Math.sin(x/95+ph+t*0.12)*amp);
        cx.lineTo(Wd,Ht); cx.closePath(); cx.fill(); };
      hill(pal.hill,26,9,1.7); hill(pal.hill2,13,6,4.2);
      if(pal.birds&&Math.random()<0.002&&birds.length<3) birds.push({x:Wd+20,y:26+Math.random()*Ht*0.3,ph:0});
      for(const b of birds){ b.x-=1.1; b.ph+=0.14;
        cx.strokeStyle='rgba(40,60,90,.55)'; cx.lineWidth=1.6; cx.lineCap='round'; const f=Math.sin(b.ph)*3;
        cx.beginPath(); cx.moveTo(b.x-6,b.y-f); cx.quadraticCurveTo(b.x-2,b.y+2,b.x,b.y);
        cx.quadraticCurveTo(b.x+2,b.y+2,b.x+6,b.y-f); cx.stroke(); }
      for(let i=birds.length-1;i>=0;i--) if(birds[i].x<-12) birds.splice(i,1);
    }
    /* hand-drawn shaded bee with animated wings; the child's avatar rides on its back */
    function drawFlyer(x,y,tilt){
      const wf=Math.sin(t*26), s=1, btex=sgTex('bee-fly');
      cx.save(); cx.translate(x,y); cx.rotate(tilt);
      if(btex){
        const bw=66, bh=bw*(btex.height/btex.width);
        try{ cx.drawImage(btex,-bw*0.5,-bh*0.46,bw,bh); }catch(e){}
        // rider: the child's avatar in a little bubble on the bee's back
        const av=avImg(HERO);
        if(av){ try{ const bob=Math.sin(t*7)*1.2, rx=-bw*0.06, ry=-bh*0.24+bob, rr=9;
          cx.save(); cx.beginPath(); cx.arc(rx,ry,rr,0,7); cx.clip();
          cx.drawImage(av,rx-rr,ry-rr,rr*2,rr*2); cx.restore();
          cx.strokeStyle='rgba(60,40,10,.5)'; cx.lineWidth=1.2;
          cx.beginPath(); cx.arc(rx,ry,rr,0,7); cx.stroke(); }catch(e){ try{cx.restore();}catch(_){} } }
        cx.restore();
      } else {
      // wings behind body
      for(const [dx,dy,rot,len] of [[-2,-14,-0.5-wf*0.35,20],[4,-13,-0.15-wf*0.3,15]]){
        cx.save(); cx.translate(dx,dy); cx.rotate(rot);
        const wg=cx.createLinearGradient(0,-len,0,0);
        wg.addColorStop(0,'rgba(210,235,255,.9)'); wg.addColorStop(1,'rgba(160,200,255,.35)');
        cx.fillStyle=wg; cx.beginPath(); cx.ellipse(0,-len/2,7,len/2,0,0,7); cx.fill();
        cx.strokeStyle='rgba(120,170,230,.5)'; cx.lineWidth=1; cx.stroke(); cx.restore(); }
      // body: fuzzy gradient capsule with stripes and a stinger
      const bg=cx.createLinearGradient(0,-14,0,14);
      bg.addColorStop(0,'#FFD95E'); bg.addColorStop(0.55,'#F5B32B'); bg.addColorStop(1,'#C98A12');
      cx.fillStyle=bg; cx.beginPath(); cx.ellipse(-2,0,20,14,0,0,7); cx.fill();
      cx.save(); cx.beginPath(); cx.ellipse(-2,0,20,14,0,0,7); cx.clip();   // stripes stay inside the body
      cx.fillStyle='#3A2B10';
      for(const bx of [-9,-1,7]){ cx.beginPath(); cx.ellipse(bx,0,3.4,13.4,0,0,7); cx.fill(); }
      cx.restore();
      cx.fillStyle='#3A2B10'; cx.beginPath(); cx.moveTo(-24,0); cx.lineTo(-19,-4); cx.lineTo(-19,4); cx.closePath(); cx.fill();
      // head
      cx.fillStyle='#F7BD37'; cx.beginPath(); cx.arc(15,-2,9.5,0,7); cx.fill();
      cx.fillStyle='rgba(255,255,255,.35)'; cx.beginPath(); cx.ellipse(13,-6,4,2.4,-0.5,0,7); cx.fill();
      cx.fillStyle='#FFF'; cx.beginPath(); cx.arc(18,-4,3.6,0,7); cx.fill();
      cx.fillStyle='#241A0C'; cx.beginPath(); cx.arc(19,-4,1.9,0,7); cx.fill();
      cx.fillStyle='#FFF'; cx.beginPath(); cx.arc(19.7,-4.8,0.7,0,7); cx.fill();
      cx.strokeStyle='#241A0C'; cx.lineWidth=1.3; cx.lineCap='round';
      cx.beginPath(); cx.arc(16,2,3,0.25,2.6); cx.stroke();
      cx.beginPath(); cx.moveTo(13,-10); cx.quadraticCurveTo(11,-17,7,-18); cx.moveTo(17,-10); cx.quadraticCurveTo(17,-17,21,-18); cx.stroke();
      cx.fillStyle='#241A0C'; cx.beginPath(); cx.arc(7,-18,1.6,0,7); cx.arc(21,-18,1.6,0,7); cx.fill();
      // rider: the child's avatar, bobbing on the bee's back
      const av=avImg(HERO);
      if(av){ try{ const bob=Math.sin(t*7)*1.3;
        cx.save(); cx.beginPath(); cx.arc(-4,-16+bob,10,0,7); cx.clip();
        cx.drawImage(av,-14,-26+bob,20,20); cx.restore();
        cx.strokeStyle='rgba(60,40,10,.5)'; cx.lineWidth=1.2;
        cx.beginPath(); cx.arc(-4,-16+bob,10,0,7); cx.stroke(); }catch(e){ try{cx.restore();}catch(_){}} }
      cx.restore();
      }
      // grace sparkle trail
      if(t<graceUntil||t<3){ for(let i=0;i<2;i++){ const a=Math.random();
        cx.globalAlpha=0.5*a; cx.fillStyle='#FFE28A';
        cx.beginPath(); cx.arc(x-24-a*22,y+(Math.random()-0.5)*16,1.5+a*2,0,7); cx.fill(); }
        cx.globalAlpha=1; }
    }
    function drawCoin(c){ const sc=Math.abs(Math.cos(c.ph));
      cx.save(); cx.translate(c.x,c.y); cx.scale(Math.max(0.15,sc),1);
      const tex=sgTex('coin');
      if(tex){ const s=26; try{ cx.drawImage(tex,-s/2,-s/2,s,s); }catch(e){} }
      else {
        const g=cx.createRadialGradient(-3,-3,1,0,0,11);
        g.addColorStop(0,'#FFEFA8'); g.addColorStop(0.7,'#F5C33B'); g.addColorStop(1,'#C98F15');
        cx.fillStyle=g; cx.beginPath(); cx.arc(0,0,11,0,7); cx.fill();
        cx.strokeStyle='#8F6407'; cx.lineWidth=2; cx.stroke();
        cx.fillStyle='#8F6407'; cx.font='800 11px "Hanken Grotesk",sans-serif'; cx.textAlign='center'; cx.fillText('★',0,4); }
      cx.restore(); }
    function drawHeart(h){ const p=1+0.1*Math.sin(h.ph*4);
      cx.save(); cx.translate(h.x,h.y); cx.scale(p,p);
      const g=cx.createRadialGradient(-3,-4,1,0,0,14);
      g.addColorStop(0,'#FF9DB0'); g.addColorStop(0.6,'#F04A6D'); g.addColorStop(1,'#C22B4C');
      cx.fillStyle=g; cx.beginPath();
      cx.moveTo(0,4); cx.bezierCurveTo(-14,-6,-8,-16,0,-8); cx.bezierCurveTo(8,-16,14,-6,0,4); cx.closePath(); cx.fill();
      cx.fillStyle='rgba(255,255,255,.6)'; cx.beginPath(); cx.ellipse(-4,-8,2.6,1.6,-0.6,0,7); cx.fill();
      cx.restore(); }
    function drawGate(){ if(!gate) return; const gx=gate.x;
      cx.save();
      const glow=cx.createRadialGradient(gx+30,Ht/2,10,gx+30,Ht/2,180);
      glow.addColorStop(0,'rgba(255,215,120,.35)'); glow.addColorStop(1,'rgba(255,215,120,0)');
      cx.fillStyle=glow; cx.fillRect(gx-140,0,300,Ht);
      const pillar=(px)=>{ const g=cx.createLinearGradient(px,0,px+26,0);
        g.addColorStop(0,'#FFD86B'); g.addColorStop(1,'#C9911B');
        cx.fillStyle=g; cx.fillRect(px,40,26,Ht-40);
        cx.fillStyle='rgba(120,80,10,.5)'; cx.fillRect(px,40,26,6); };
      pillar(gx); pillar(gx+66);
      cx.fillStyle='#E8A93C'; cx.beginPath();
      cx.moveTo(gx-12,52); cx.quadraticCurveTo(gx+46,8,gx+104,52); cx.lineTo(gx+104,40); cx.quadraticCurveTo(gx+46,-6,gx-12,40); cx.closePath(); cx.fill();
      cx.fillStyle='#7A4A08'; cx.font='800 15px Fraunces,serif'; cx.textAlign='center';
      cx.fillText('🐝 HIVE',gx+46,34);
      cx.restore(); }
    function draw(){
      if(pal){ drawBackdrop(); }
      else if(!drawWorld(cx,world,0,0,Wd,Ht)){ const g=cx.createLinearGradient(0,0,0,Ht);
        g.addColorStop(0,'#3D8BD4'); g.addColorStop(1,'#E9F6FF'); cx.fillStyle=g; cx.fillRect(0,0,Wd,Ht); }
      const pc=(pal||PAL.opensky).pill, ptex=sgTex('pillar');
      obs.forEach(o=>{
        const PW=44;
        const body=(yy,hh)=>{ const g=cx.createLinearGradient(o.x,0,o.x+PW,0); g.addColorStop(0,pc[0]); g.addColorStop(1,pc[1]);
          cx.fillStyle=g; cx.fillRect(o.x,yy,PW,hh); cx.fillStyle='rgba(255,255,255,.18)'; cx.fillRect(o.x,yy,7,hh);
          cx.fillStyle='rgba(0,0,0,.12)';
          for(let hy=yy+10;hy<yy+hh-8;hy+=22) for(let hx=o.x+8;hx<o.x+40;hx+=13){ cx.beginPath();
            for(let k=0;k<6;k++){ const a=Math.PI/3*k+Math.PI/6; const px=hx+Math.cos(a)*5, py=hy+Math.sin(a)*5; k?cx.lineTo(px,py):cx.moveTo(px,py); }
            cx.closePath(); cx.fill(); }
          cx.strokeStyle='rgba(60,40,10,.45)'; cx.lineWidth=2; cx.strokeRect(o.x,yy,PW,hh); };
        // rounded, shaded cap sculpted from the pillar sprite's rounded end, at each pipe mouth
        const cap=(mouthY,down)=>{ if(!ptex) return; const cw=PW+12, ch=cw*0.6;
          cx.save(); cx.translate(o.x+PW/2, mouthY); if(down) cx.scale(1,-1);
          try{ cx.drawImage(ptex, 0,0,ptex.width,Math.round(ptex.height*0.42), -cw/2, -ch*0.72, cw, ch); }catch(e){}
          cx.restore(); };
        body(0,o.y); cap(o.y,true);
        body(o.y+o.g,Ht-o.y-o.g); cap(o.y+o.g,false); });
      coins.forEach(drawCoin); hearts.forEach(drawHeart);
      moths.forEach(m=>drawMoth(cx,m.x-m.s/2,m.y-m.s/2,m.s,false,m.ph*3));
      if(pot){ const px=pot.x+16, py=pot.y+22, bobp=Math.sin(t*3)*3;
        cx.save(); cx.translate(px,py+bobp);
        const hg=cx.createRadialGradient(px*0,0,2,0,0,30);
        hg.addColorStop(0,'rgba(255,220,120,.5)'); hg.addColorStop(1,'rgba(255,220,120,0)');
        cx.fillStyle=hg; cx.beginPath(); cx.arc(0,0,30,0,7); cx.fill();
        const tex=sgTex('honeypot');
        if(tex){ const s=44, hh=s*(tex.height/tex.width); try{ cx.drawImage(tex,-s/2,-hh*0.5,s,hh); }catch(e){} }
        else {
          const jg=cx.createLinearGradient(-14,0,14,0);
          jg.addColorStop(0,'#E8A93C'); jg.addColorStop(0.5,'#FFD073'); jg.addColorStop(1,'#C9861B');
          cx.fillStyle=jg; cx.beginPath();
          cx.moveTo(-11,-8); cx.bezierCurveTo(-16,-2,-16,10,-10,15); cx.lineTo(10,15);
          cx.bezierCurveTo(16,10,16,-2,11,-8); cx.closePath(); cx.fill();
          cx.strokeStyle='rgba(110,70,10,.55)'; cx.lineWidth=1.6; cx.stroke();
          cx.fillStyle='#8A5A10'; cx.beginPath(); cx.ellipse(0,-9,12,4,0,0,7); cx.fill();
          cx.fillStyle='#FFCF5C'; cx.beginPath(); cx.ellipse(0,-10.5,12,4,0,0,7); cx.fill();
          cx.fillStyle='#F5B32B'; cx.beginPath();
          cx.moveTo(-6,-8); cx.quadraticCurveTo(-4,0,-7,3); cx.quadraticCurveTo(-9,-1,-6,-8); cx.fill();
          cx.fillStyle='rgba(255,255,255,.45)'; cx.beginPath(); cx.ellipse(-6,2,2.4,6,0.25,0,7); cx.fill();
          cx.fillStyle='#7A4A08'; cx.font='800 8px "Hanken Grotesk",sans-serif'; cx.textAlign='center'; cx.fillText('HONEY',0,8); }
        cx.restore(); }
      drawGate();
      const blink=(t<inv)&&(Math.floor(t*10)%2===0);
      if(!blink) drawFlyer(60,bee.y,Math.max(-0.5,Math.min(0.5,bee.vy/14)));
      let cueN=0, cueTxt='';
      if(t<3){ cueN=Math.ceil(3-t); cueTxt='Free flight — gravity in '+cueN; }
      else if(t<graceUntil){ cueN=Math.ceil(graceUntil-t); cueTxt='Nice! Fly on — '+cueN; }
      else if(gate){ cueTxt='⛩️ The Hive Gates! Fly through!'; cueN=1; }
      if(cueN){ cx.save(); cx.textAlign='center'; cx.globalAlpha=0.92;
        cx.font='800 22px Fraunces, serif'; cx.fillStyle='#fff'; cx.strokeStyle='rgba(20,20,50,.55)'; cx.lineWidth=4;
        cx.strokeText(cueTxt, Wd/2, 42); cx.fillText(cueTxt, Wd/2, 42);
        cx.restore(); }
      host.querySelector('#sg-pots').textContent='🍯 '+banked+'/'+CFG.pots;
      host.querySelector('#sg-coins').textContent='🪙 '+coinsGot;
      host.querySelector('#sg-fill').style.width=Math.round(100*banked/CFG.pots)+'%';
      host.querySelector('#sg-lives').textContent='❤'.repeat(Math.max(0,lives));
    }
    function howto(){
      const el=host.querySelector('#sg-card');
      el.innerHTML='<div class="sg-howto"><div class="sg-howto-card"><div class="sg-howto-h">☁️ The Long Sky</div>'+
        '<div class="sg-howto-sub">Bank every honey pot to open the Hive Gates — then fly through them home!</div>'+
        '<div class="sg-howto-steps">'+
        '<div class="sg-pw-legend">👆 Hold the sky (or press Space) to fly up — let go to glide down</div>'+
        '<div class="sg-pw-legend">🍯 Touch a honey pot, then spell the word to bank it ('+CFG.pots+' to win)</div>'+
        '<div class="sg-pw-legend">❤ Every pot you spell right earns an extra life (up to '+MAXLIVES+')</div>'+
        '<div class="sg-pw-legend">🦋 Dodge the grey moths and honeycomb towers — the gaps are roomy now</div>'+
        '<div class="sg-pw-legend">🪙 Grab coin trails · ❤ hearts patch you up</div>'+
        '</div><button class="sg-rbtn go sg-howto-go" id="sg-howgo">Take off! →</button></div></div>';
      el.style.display='grid';
      el.querySelector('#sg-howgo').onclick=()=>{ el.style.display='none'; el.innerHTML=''; started=true; };
    }
    function cleanup(){ removeEventListener('keydown',flap); removeEventListener('pointerup',pup); removeEventListener('pointercancel',pup); }
    /* This engine had NO result screen at all — a child flew, was eaten, and was
       handed straight back to the app's generic text card. No stars, no score, and
       above all no list of the words the flight had been about. */
    function finish(win){ cleanup();
      /* coins flown through are a dexterity pickup, not a word — they score, they do not pay */
      const score=banked*100+coinsGot*5, stars=win?(lives>=3?3:lives===2?2:1):0;
      const el=host.querySelector('#sg-card'); if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words:kfRound,
        title: win?'Home through the Hive Gates':'Out of lives' });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; keepFlying(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); }; }
    howto();
    if(window.SB_DEBUG) window._fly={ state:()=>({beeY:bee.y,pot:pot&&{x:pot.x,y:pot.y},banked,lives,coins:coinsGot,gate:!!gate,moths:moths.length,over,started}), steer:(y)=>{bee.y=y;bee.vy=0;} };
    requestAnimationFrame(frame);
    return { destroy(){ over=true; cleanup(); } };
  }

  function wordHive(host, opts, done){
    const BIG=(opts.big||'THUNDERSTORM').toUpperCase();
    const diff=opts.diff||'medium';
    const CFG=calmCFG({easy:{target:12,time:360},medium:{target:20,time:300},hard:{target:24,time:300},champ:{target:28,time:270}}[diff]);
    const counts={}; BIG.split('').forEach(ch=>counts[ch]=(counts[ch]||0)+1);
    const found=[]; let cells=0, t=CFG.time, over=false;
    const dict=(()=>{ try{ const s=new Set(); (window.SB_FULL||[]).forEach(w=>{ if(typeof w==='string') s.add(w.toUpperCase()); else if(w&&w.w) s.add(w.w.toUpperCase()); }); return s; }catch(e){ return new Set(); } })();
    const art=(window.SGART&&SGART.ready());
    const plate=art?SGART.plateForWorld(opts.world||'Hive'):'';
    host.innerHTML='<div class="sg-hud"><span id="sg-cells">🐝 0/'+CFG.target+' comb</span><span id="sg-time"></span></div>'+
      '<div class="sg-hivestage"><div class="sg-hive-bg">'+plate+'</div>'+
      '<div class="sg-bigword">'+BIG.split('').map(c=>'<span class="sg-tile">'+c+'</span>').join('')+'</div></div>'+
      '<div class="sg-inrow"><input id="sg-hi" placeholder="type a word" autocomplete="off" autocapitalize="off">'+
      '<button class="sg-rbtn go" id="sg-hgo">Add</button></div>'+
      '<div id="sg-found" class="sg-found"></div>';
    const inp=host.querySelector('#sg-hi'); inp.focus();
    function canMake(w){ const c={...counts}; for(const ch of w){ if(!c[ch]) return false; c[ch]--; } return true; }
    function submit(){ const w=inp.value.trim().toUpperCase(); inp.value=''; try{inp.focus();}catch(e){}
      if(w.length<3) return note(w+' — too short (3+)');
      if(w===BIG) return note('The big word itself doesn\u2019t count!');
      if(found.includes(w)) return note(w+' — already found');
      if(!canMake(w)) return note(w+' — letters aren\u2019t in '+BIG);
      if(dict.size&&!dict.has(w)) return note(w+' — not in the dictionary');
      found.push(w); const v=w.length>=5?3:w.length===4?2:1; cells+=v;
      host.querySelector('#sg-found').innerHTML=found.map(f=>'<span class="sg-fw">'+f+'</span>').join('');
      host.querySelector('#sg-cells').textContent='🐝 '+Math.min(cells,CFG.target)+'/'+CFG.target+' comb';
      try{flash('+'+v+' comb — '+w);}catch(_){}
      if(cells>=CFG.target){ over=true; finish(true); } }
    inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); submit(); } };
    host.querySelector('#sg-hgo').onclick=submit;
    function note(m){ try{flash(m);}catch(_){} }
    const tick=setInterval(()=>{ if(over){ clearInterval(tick); return; } t--;
      host.querySelector('#sg-time').textContent='⏳ '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
      if(t<=0){ over=true; clearInterval(tick); finish(cells>=CFG.target); } },1000);
    function finish(win){ done({win,score:cells*20,stars:win?(t>CFG.time*0.4?3:t>CFG.time*0.15?2:1):0}); }
    return { destroy(){ over=true; clearInterval(tick); } };
  }


  /* 🏁 is a different picture in every font and lands as a flat monochrome box on
     some Androids — on the one HUD element that tells a child where the finish is. */
  /* The brake. There wasn't one: the kart pinned itself to top speed and the only
     input was left/right, so a bend could only ever be a steering-hold test — there
     was no way to ANSWER a corner, and so no way to make one bite without making it
     unfair. Keyboard AND thumb, like every control in this app. */
  /* the brake says its name: the old mark, a cross in a ring, read as CLOSE */
  const GP_BRAKE=()=>'<b class="gp-brk">Brake</b>';
  const GP_FLAG=()=>'<svg class="sg-pbflag-i" viewBox="0 0 20 22" width="17" height="19" aria-hidden="true">'+
    '<path d="M3 1v20" stroke="#4A4036" stroke-width="2" stroke-linecap="round"/>'+
    '<path d="M4.5 2h13v9h-13z" fill="#FDFBF5" stroke="#4A4036" stroke-width="1.1"/>'+
    '<path d="M4.5 2h4.3v3h-4.3zM13.2 2h4.3v3h-4.3zM8.8 5h4.4v3H8.8zM4.5 8h4.3v3H4.5zM13.2 8h4.3v3h-4.3z" fill="#2B2117"/>'+
    '</svg>';

  /* ---------- ENGINE C · BEE GRAND PRIX (pseudo-3D arcade racer) ----------
     Kids race a real perspective track. Spelling words correctly earns POWER-UPS,
     each doing something different (rocket, turbo, oil slick, gust, honey, shield).
     Steer to hug the racing line and dodge oil patches. First past the flag wins. */
  /* ===== KART ART — drawn, not pasted =====
     The Grand Prix karts used to be five painted sprites, 300px, drawn as flat cards.
     Three things made them read as cheap, and none was the painting: the Classic sprite
     had a helmeted driver PAINTED IN and the player's avatar was stuck on top of that
     helmet, so every kart had two drivers; steering ROTATED the whole card, which is a
     sticker tilting, not a kart turning; and nothing on it moved — no wheels, no
     suspension, no brake lights, no dust.
     This draws the kart from parts, in a 100-unit-wide space scaled to any size, so it
     can do what a sprite cannot: YAW (the nose and front wheels swing into the turn and
     the side of the kart comes into view), roll against the corner, bounce on its
     springs, spin its treads with the road speed, light its brake lamps, and seat the
     driver IN the cockpit — the avatar goes in before the seat back and the body, so
     its lower half is inside the kart instead of pasted over it. Light comes from the
     upper left, as in all three painted skies. */
  const KART_STYLES={
    'kart':        {name:'Classic', body:'#F0527E', acc:'#2EC4B6', tyre:'std',    wing:null,    hoop:true,  exh:2,     tub:'std'},
    'kart-red':    {name:'Racer',   body:'#D62839', acc:'#FFFFFF', tyre:'std',    wing:'flat',  hoop:false, exh:2,     tub:'std'},
    'kart-rocket': {name:'Rocket',  body:'#2F6BFF', acc:'#FFFFFF', tyre:'std',    wing:'swept', hoop:false, exh:'jet', tub:'sleek', bolt:true},
    'kart-buggy':  {name:'Buggy',   body:'#6DBE35', acc:'#23202B', tyre:'knobby', wing:null,    cage:true,  exh:2,     tub:'std', spare:true},
    'kart-cruiser':{name:'Cruiser', body:'#8B5CF6', acc:'#F7E7C1', tyre:'white',  wing:null,    hoop:false, exh:1,     tub:'bubble', chrome:true}
  };
  function kShade(hex,f){ const n=parseInt(hex.slice(1),16); let r=(n>>16)&255,g=(n>>8)&255,b=n&255;
    if(f>=0){ r+=(255-r)*f; g+=(255-g)*f; b+=(255-b)*f; } else { r*=1+f; g*=1+f; b*=1+f; }
    return '#'+((1<<24)+(Math.round(r)<<16)+(Math.round(g)<<8)+Math.round(b)).toString(16).slice(1); }
  function kRR(c,x,y,w,h,r){ r=Math.min(r,w/2,h/2); c.beginPath(); c.moveTo(x+r,y); c.lineTo(x+w-r,y); c.quadraticCurveTo(x+w,y,x+w,y+r);
    c.lineTo(x+w,y+h-r); c.quadraticCurveTo(x+w,y+h,x+w-r,y+h); c.lineTo(x+r,y+h); c.quadraticCurveTo(x,y+h,x,y+h-r);
    c.lineTo(x,y+r); c.quadraticCurveTo(x,y,x+r,y); c.closePath(); }
  /* Gradients are built in the 100-unit space, so one set per (context, style, colour)
     serves every size and every frame — a kart costs paths, not gradient construction. */
  const _kGrad=new WeakMap();
  function kGrads(c,K,body){ let m=_kGrad.get(c); if(!m){ m={}; _kGrad.set(c,m); }
    const key=K.name+body; if(m[key]) return m[key];
    const tub=c.createLinearGradient(0,-60,0,-12);
    tub.addColorStop(0,kShade(body,0.34)); tub.addColorStop(0.28,kShade(body,0.08)); tub.addColorStop(0.7,body); tub.addColorStop(1,kShade(body,-0.42));
    const side=c.createLinearGradient(0,-78,0,-30);
    side.addColorStop(0,kShade(body,-0.05)); side.addColorStop(1,kShade(body,-0.45));
    const tyre=c.createLinearGradient(-13,0,13,0);
    tyre.addColorStop(0,'#101014'); tyre.addColorStop(0.3,'#2B2A32'); tyre.addColorStop(0.55,'#35333D'); tyre.addColorStop(1,'#0E0D12');
    const seat=c.createLinearGradient(0,-78,0,-54);
    seat.addColorStop(0,'#4A4556'); seat.addColorStop(0.45,'#2C2835'); seat.addColorStop(1,'#1A1720');
    const wing=c.createLinearGradient(0,-74,0,-62);
    wing.addColorStop(0,'#5A5566'); wing.addColorStop(0.35,'#2C2935'); wing.addColorStop(1,'#141219');
    const chrome=c.createLinearGradient(0,-18,0,-6);
    chrome.addColorStop(0,'#FFFFFF'); chrome.addColorStop(0.35,'#C9CED6'); chrome.addColorStop(0.7,'#7E858F'); chrome.addColorStop(1,'#4B5059');
    const shadow=c.createRadialGradient(0,0,6,0,0,62);
    shadow.addColorStop(0,'rgba(10,8,20,.46)'); shadow.addColorStop(0.5,'rgba(10,8,20,.26)'); shadow.addColorStop(1,'rgba(10,8,20,0)');
    const helm=c.createRadialGradient(-6,-98,2,0,-88,20);
    helm.addColorStop(0,'#FFFFFF'); helm.addColorStop(0.25,kShade(K.acc==='#FFFFFF'?body:K.acc,0.25)); helm.addColorStop(1,kShade(K.acc==='#FFFFFF'?body:K.acc,-0.35));
    const _ts={};
    const tyreSh=(TW,TH,i)=>{ const k=TW+'|'+TH+'|'+i; if(_ts[k]) return _ts[k]; let g;
      if(i===0){ g=c.createLinearGradient(0,0,TW,0);
        g.addColorStop(0,'rgba(0,0,0,.45)'); g.addColorStop(0.28,'rgba(255,255,255,.10)'); g.addColorStop(0.42,'rgba(255,255,255,.05)'); g.addColorStop(0.8,'rgba(0,0,0,.15)'); g.addColorStop(1,'rgba(0,0,0,.55)'); }
      else { g=c.createLinearGradient(0,0,0,TH);
        g.addColorStop(0,'rgba(255,255,255,.14)'); g.addColorStop(0.25,'rgba(255,255,255,0)'); g.addColorStop(0.85,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.35)'); }
      return (_ts[k]=g); };
    return (m[key]={tub,side,tyre,seat,wing,chrome,shadow,helm,tyreSh}); }

  /* s: { style, body?, driver?:<img|canvas>, glyph?, yaw -1..1, roll rad, lift (units, -up),
          wheel 0..1 (tread phase), brake, boost, t (seconds, for flicker), lod } */
  function kartDraw(c,X,Y,w,s){
    s=s||{}; const K=KART_STYLES[s.style]||KART_STYLES.kart, body=s.body||K.body, acc=K.acc;
    const u=w/100, yaw=Math.max(-1,Math.min(1,s.yaw||0)), lod=(s.lod!=null)?s.lod:(w<40);
    const G=kGrads(c,K,body), lift=s.lift||0, roll=s.roll||0, t=s.t||0;
    const outline=kShade(body,-0.62), fx=yaw*15, sx=yaw*3.5;
    const TW=K.tyre==='knobby'?29:25, TH=K.tyre==='knobby'?38:34, TX=K.tyre==='knobby'?38:37;
    c.save(); c.translate(X,Y); c.scale(u,u);

    /* 1 — ground: a soft contact shadow and a darker pool under each rear tyre */
    c.save(); c.translate(fx*0.2,-1); c.scale(1,0.2); c.fillStyle=G.shadow; c.beginPath(); c.arc(0,0,62,0,7); c.fill(); c.restore();
    if(!lod){ c.fillStyle='rgba(8,6,14,.45)'; [-1,1].forEach(k=>{ c.beginPath(); c.ellipse(k*TX-yaw*2,-0.5,TW*0.6,3,0,0,7); c.fill(); }); }

    /* 2 — the far end of the kart: front tyres (steered), front axle, the nose */
    if(!lod){
      /* the nose, running away up the track; it swings with the yaw. (Front tyres were
         tried here and read as ears sticking out of the driver's head — the turn shows
         better in the flank and the hubs.) */
      c.fillStyle=G.side; c.beginPath();
      c.moveTo(-20,-56+lift); c.bezierCurveTo(-18,-70+lift,-10+fx,-80+lift,0+fx,-80+lift); c.bezierCurveTo(10+fx,-80+lift,18,-70+lift,20,-56+lift); c.closePath(); c.fill();
    }

    /* the sprung mass rolls about the axle line and rides the springs */
    c.save(); c.translate(sx,-18+lift); c.rotate(roll); c.translate(0,18);

    /* 3 — side pods: they join the tail to the (yawed) front, so turning shows the flank */
    if(!lod){ c.fillStyle=G.side;
      [-1,1].forEach(k=>{ const f=fx-sx; c.beginPath(); c.moveTo(k*35,-36);
        c.bezierCurveTo(k*38,-49,k*31+f*0.6,-57,k*23+f,-57); c.bezierCurveTo(k*21+f,-53,k*26,-45,k*27,-36); c.closePath(); c.fill();
        c.strokeStyle=outline; c.lineWidth=1.1; c.stroke(); }); }

    /* 4 — the driver, seated: drawn BEFORE the seat back and the body, so the kart holds them */
    const D=58, dy=-113+Math.sin(t*9.3)*0.6*(lod?0:1);
    if(s.driver){ try{ c.drawImage(s.driver,-D/2,dy,D,D); }catch(e){} }
    else if(s.glyph){ c.font='40px serif'; c.textAlign='center'; c.fillText(s.glyph,0,dy+38); c.textAlign='left'; }
    else { /* no driver given (the menu thumbnail): a glossy helmet, seen from behind */
      c.fillStyle=G.helm; c.beginPath(); c.arc(0,-84,17,0,7); c.fill();
      c.strokeStyle=outline; c.lineWidth=1.6; c.stroke();
      c.fillStyle=kShade(body,-0.1); c.fillRect(-3,-101,6,34);
      c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-7,-93,5,3,-0.6,0,7); c.fill(); }

    /* 5 — seat back, then the hoop or cage that frames the driver */
    c.fillStyle=G.seat; kRR(c,-19,-78,38,24,10); c.fill();
    c.strokeStyle='rgba(255,255,255,.14)'; c.lineWidth=1.2; kRR(c,-15,-75,30,18,7); c.stroke();
    if(K.hoop||K.cage){ c.lineCap='round'; c.strokeStyle='#2A2731'; c.lineWidth=K.cage?4.2:3.6;
      c.beginPath(); c.moveTo(-30,-57); c.bezierCurveTo(-33,-100,-27,-122,0,-122); c.bezierCurveTo(27,-122,33,-100,30,-57); c.stroke();
      if(K.cage){ c.beginPath(); c.moveTo(-30,-57); c.lineTo(-18,-121); c.moveTo(30,-57); c.lineTo(18,-121); c.stroke(); }
      c.strokeStyle='rgba(255,255,255,.35)'; c.lineWidth=1.1;
      c.beginPath(); c.moveTo(-29.5,-60); c.bezierCurveTo(-32,-98,-26,-120,0,-120.5); c.stroke(); c.lineCap='butt'; }

    /* 6 — the tail: the body tub, lit from the upper left, with its stripe and a hex badge */
    c.beginPath();
    if(K.tub==='bubble'){ c.moveTo(-31,-16); c.bezierCurveTo(-40,-22,-40,-52,-26,-59); c.quadraticCurveTo(0,-65,26,-59); c.bezierCurveTo(40,-52,40,-22,31,-16); c.quadraticCurveTo(0,-11,-31,-16); }
    else if(K.tub==='sleek'){ c.moveTo(-29,-16); c.bezierCurveTo(-35,-19,-37,-29,-36,-36); c.lineTo(-30,-54); c.quadraticCurveTo(-27,-60,-19,-60); c.lineTo(19,-60); c.quadraticCurveTo(27,-60,30,-54); c.lineTo(36,-36); c.bezierCurveTo(37,-29,35,-19,29,-16); c.quadraticCurveTo(0,-11,-29,-16); }
    else { c.moveTo(-30,-16); c.bezierCurveTo(-36,-19,-38,-29,-37,-37); c.lineTo(-33,-53); c.quadraticCurveTo(-31,-59,-24,-59); c.lineTo(24,-59); c.quadraticCurveTo(31,-59,33,-53); c.lineTo(37,-37); c.bezierCurveTo(38,-29,36,-19,30,-16); c.quadraticCurveTo(0,-11,-30,-16); }
    c.closePath(); c.fillStyle=G.tub; c.fill();
    c.save(); c.clip();
    if(K.bolt){ c.fillStyle=acc; c.beginPath(); c.moveTo(3,-62); c.lineTo(-7,-38); c.lineTo(0,-38); c.lineTo(-4,-14); c.lineTo(8,-42); c.lineTo(1,-42); c.lineTo(6,-62); c.closePath(); c.fill(); }
    else if(K.tub==='bubble'){ c.fillStyle=acc; c.fillRect(-45,-43,90,6); c.fillStyle='rgba(0,0,0,.12)'; c.fillRect(-45,-37,90,1.5); }
    else { c.fillStyle=acc; c.fillRect(-5.5,-66,11,60); c.fillStyle='rgba(0,0,0,.10)'; c.fillRect(3.5,-66,2,60); }
    /* specular: a soft sheen upper-left and a hard glint on the shoulder */
    c.fillStyle='rgba(255,255,255,.32)'; c.beginPath(); c.ellipse(-17,-52,13,3.6,-0.12,0,7); c.fill();
    c.fillStyle='rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-24,-53.5,3.4,1.2,-0.5,0,7); c.fill();
    c.fillStyle='rgba(0,0,0,.18)'; c.fillRect(-45,-24,90,12);   /* the underside turns away from the light */
    c.restore();
    c.strokeStyle=outline; c.lineWidth=1.8; c.stroke();
    if(!lod && !K.bolt && !K.spare){ /* the Bizzing hex, the one bit of branding a kart gets */
      c.save(); c.translate(0,K.tub==='bubble'?-28:-44); c.fillStyle='#F0B429'; c.strokeStyle='#6B4A00'; c.lineWidth=1.1; c.beginPath();
      for(let i=0;i<6;i++){ const a=Math.PI/6+i*Math.PI/3; c.lineTo(Math.cos(a)*5.2,Math.sin(a)*5.2); } c.closePath(); c.fill(); c.stroke();
      c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-1.5,-1.8,2,1,-0.5,0,7); c.fill(); c.restore(); }
    if(K.spare && !lod){ c.fillStyle='#1B1A21'; c.beginPath(); c.arc(0,-40,11,0,7); c.fill();
      c.strokeStyle='#3A3842'; c.lineWidth=2; for(let i=0;i<8;i++){ const a=i*Math.PI/4; c.beginPath(); c.moveTo(Math.cos(a)*8,-40+Math.sin(a)*8); c.lineTo(Math.cos(a)*11,-40+Math.sin(a)*11); c.stroke(); }
      c.fillStyle='#8C929B'; c.beginPath(); c.arc(0,-40,4.5,0,7); c.fill(); c.fillStyle='#C9CED6'; c.beginPath(); c.arc(-1,-41,1.6,0,7); c.fill(); }
    if(K.chrome){ c.fillStyle=G.chrome; kRR(c,-33,-21,66,4.5,2.2); c.fill(); }

    /* 7 — tail lamps: dark red at rest, blazing when the brake is on */
    /* inboard of the tyres — out at ±27 the nearer tyre covered all but a sliver of them */
    [-1,1].forEach(k=>{ const lx=k*18-5.5, ly=K.tub==='bubble'?-33:-35, cxl=lx+5.5, cyl=ly+3;
      if(s.brake){ const gl=c.createRadialGradient(cxl,cyl,0,cxl,cyl,20);
        gl.addColorStop(0,'rgba(255,80,60,.85)'); gl.addColorStop(0.4,'rgba(255,50,40,.35)'); gl.addColorStop(1,'rgba(255,40,40,0)'); c.fillStyle=gl; c.beginPath(); c.arc(cxl,cyl,20,0,7); c.fill(); }
      c.fillStyle='#2A0A0E'; kRR(c,lx-0.8,ly-0.8,12.6,7.6,3); c.fill();
      c.fillStyle=s.brake?'#FF4A3D':'#A3162A'; kRR(c,lx,ly,11,6,2.4); c.fill();
      c.fillStyle=s.brake?'#FFE6E0':'rgba(255,255,255,.38)'; kRR(c,lx+1.4,ly+1,4.6,1.6,0.8); c.fill(); });

    /* 8 — the wing, if the style has one: it is the nearest thing on the kart after the tail */
    if(K.wing){ const sw=K.wing==='swept'?4:0;
      c.fillStyle='#24212B'; c.fillRect(-15,-63,3.2,6); c.fillRect(11.8,-63,3.2,6);
      c.beginPath(); c.moveTo(-41,-68-sw); c.quadraticCurveTo(0,-65.5+sw*0.4,41,-68-sw); c.lineTo(41,-62-sw); c.quadraticCurveTo(0,-59.5+sw*0.4,-41,-62-sw); c.closePath();
      c.fillStyle=G.wing; c.fill(); c.strokeStyle='#0F0E13'; c.lineWidth=1.2; c.stroke();
      c.fillStyle='rgba(255,255,255,.30)'; c.fillRect(-37,-67.3-sw*0.7,32,1.1);
      c.fillStyle=body; [-1,1].forEach(k=>{ kRR(c,k>0?37:-41,-72-sw,4,13,1.5); c.fill(); c.strokeStyle=outline; c.lineWidth=0.9; c.stroke(); }); }
    c.restore();   // end sprung mass

    /* 9 — axle, engine and exhausts, below the tail */
    c.fillStyle='#1E1C24'; kRR(c,-31,-15,62,4.5,2); c.fill();
    c.fillStyle='#2B2833'; kRR(c,-16,-19,32,11,4); c.fill(); c.fillStyle='rgba(255,255,255,.09)'; c.fillRect(-13,-18,26,1.4);
    const pipes=K.exh===1?[0]:[-8,8], pr=K.exh===1?5.8:5;
    pipes.forEach(px=>{ const py=-11+lift*0.5;
      if(K.exh==='jet'){ const jg=c.createRadialGradient(px,py,0,px,py,pr*2.6); jg.addColorStop(0,'rgba(140,250,255,.95)'); jg.addColorStop(0.4,'rgba(60,200,255,.45)'); jg.addColorStop(1,'rgba(60,200,255,0)');
        c.fillStyle=jg; c.beginPath(); c.arc(px,py,pr*2.6,0,7); c.fill(); }
      c.fillStyle=G.chrome; c.beginPath(); c.arc(px,py,pr,0,7); c.fill();
      c.strokeStyle='#3B3F46'; c.lineWidth=0.9; c.stroke();
      c.fillStyle=K.exh==='jet'?'#DFFFFF':'#141218'; c.beginPath(); c.arc(px,py,pr*0.56,0,7); c.fill(); });

    /* 10 — boost: layered flame from each pipe, flickering, added light */
    if(s.boost){ c.save(); c.globalCompositeOperation='lighter';
      pipes.forEach((px,i)=>{ const py=-11+lift*0.5, L=26+Math.sin(t*47+i*2.1)*5+Math.sin(t*29+i)*4;
        [[1,'rgba(255,120,40,.55)'],[0.66,'rgba(255,210,80,.75)'],[0.34,'rgba(255,255,230,.95)']].forEach(([f,col])=>{
          c.fillStyle=col; c.beginPath(); c.moveTo(px-pr*f*1.6,py); c.quadraticCurveTo(px-pr*f*1.5,py+L*f*0.55,px,py+L*f); c.quadraticCurveTo(px+pr*f*1.5,py+L*f*0.55,px+pr*f*1.6,py); c.closePath(); c.fill(); }); });
      c.restore(); }

    /* 11 — rear tyres, the nearest thing on the kart: tread that rolls with the road,
       and the sidewall and hub come into view on the side the kart is turning away from */
    [-1,1].forEach(k=>{ const tx=k*TX-yaw*2, x0=tx-TW/2, y0=-TH;
      c.fillStyle=G.tyre; kRR(c,x0,y0,TW,TH,10.5); c.fill();
      if(!lod){ c.save(); kRR(c,x0,y0,TW,TH,10.5); c.clip();
        const ph=((s.wheel||0)%1+1)%1, gap=K.tyre==='knobby'?9.5:6.8, n=Math.ceil(TH/gap)+2;
        for(let i=0;i<n;i++){ const gy=y0+((i+ph)*gap)%(n*gap)-gap;
          if(K.tyre==='knobby'){ const off=(i%2)?1:0; c.fillStyle='#3A3843';
            c.fillRect(x0+2+off*5,gy,TW*0.36,4.4); c.fillRect(x0+TW*0.56+off*3,gy,TW*0.36,4.4);
            c.fillStyle='rgba(255,255,255,.12)'; c.fillRect(x0+2+off*5,gy,TW*0.36,1); c.fillRect(x0+TW*0.56+off*3,gy,TW*0.36,1); }
          else { /* chevron grooves either side of a centre rib */
            c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=1.8; c.beginPath();
            c.moveTo(x0+1,gy+2.2); c.lineTo(x0+TW*0.42,gy); c.moveTo(x0+TW*0.58,gy); c.lineTo(x0+TW-1,gy+2.2); c.stroke();
            c.strokeStyle='rgba(255,255,255,.08)'; c.lineWidth=0.9; c.beginPath();
            c.moveTo(x0+1,gy+3.6); c.lineTo(x0+TW*0.42,gy+1.4); c.moveTo(x0+TW*0.58,gy+1.4); c.lineTo(x0+TW-1,gy+3.6); c.stroke(); } }
        /* the tyre's roundness: a lit shoulder upper-left, shade falling away at the edges —
           built once per style in the tyre's own coordinates, then translated into place */
        c.translate(x0,y0); c.fillStyle=G.tyreSh(TW,TH,0); c.fillRect(0,0,TW,TH); c.fillStyle=G.tyreSh(TW,TH,1); c.fillRect(0,0,TW,TH);
        c.restore();
        /* sidewall: the kart turning right shows its LEFT flank, and so on */
        const sv=-k*yaw; if(sv>0.05){ const sw2=sv*9, ex=k<0?x0:x0+TW;
          c.fillStyle='#1F1D25'; c.beginPath(); c.ellipse(ex,y0+TH/2,sw2,TH/2-1,0,0,7); c.fill();
          c.fillStyle=K.tyre==='white'?'#F4EEDC':'#2E2C35'; c.beginPath(); c.ellipse(ex,y0+TH/2,sw2*0.72,TH/2-4,0,0,7); c.fill();
          c.fillStyle=K.chrome?G.chrome:kShade(body,0.1); c.beginPath(); c.ellipse(ex,y0+TH/2,sw2*0.42,TH/2-9,0,0,7); c.fill(); }
        if(K.tyre==='white'){ c.fillStyle='#F4EEDC'; kRR(c,x0+(k<0?0:TW-2.4),y0+5,2.4,TH-10,1.2); c.fill(); }
      }
      c.strokeStyle='#08070B'; c.lineWidth=1.5; kRR(c,x0,y0,TW,TH,10.5); c.stroke(); });

    c.restore(); }
  /* a menu thumbnail from the same drawing — so the kart you pick is the kart you race */
  const _kThumb={};
  function kartThumb(style,px){ px=px||168; const key=style+'|'+px; if(_kThumb[key]) return _kThumb[key];
    try{ const cv=document.createElement('canvas'); cv.width=px; cv.height=Math.round(px*0.9); const c=cv.getContext('2d');
      /* 0.64 of the width leaves the roll hoop (122 units up) inside the frame */
      kartDraw(c,px/2,cv.height-px*0.06,px*0.64,{style:style,yaw:0.28,roll:-0.02,wheel:0.3});
      return (_kThumb[key]=cv.toDataURL('image/png')); }catch(e){ return ''; } }
  W().SB_KART_ART={ draw:kartDraw, thumb:kartThumb, styles:KART_STYLES };

  /* ===== GRAND PRIX SCENERY — painted once, blitted forever =====
     Everything beside the road is painted ONCE into a canvas at RES pixels per road
     half-width, in the road's own unit (the kart is 0.38 wide, 0.44 tall), and blitted
     from then on. A far prop draws from a pre-shrunk copy (mipOf) already tinted to the
     world's fog (fogOf); a near one draws full size with its fog laid on as a silhouette.
     That is one or two drawImages per prop at any distance, against a dozen path fills
     and a gradient each — which is what let the props get big and varied without the
     frame budget going with them. Painters work with the origin at the prop's FOOT
     (bottom centre), y negative upward, light from the upper left. No lettering on
     anything: a billboard carries a bee, a star, a heart or a bolt. */
  const GPS=(function(){
    const RES=90;
    const rng=s=>()=>{ s|=0; s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
    const sh=(hex,f)=>kShade(hex,f);
    const dot=(g,x,y,r,col)=>{ g.fillStyle=col; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); };
    const foot=(g,w,a)=>{ g.fillStyle='rgba(0,0,0,'+(a||0.18)+')'; g.beginPath(); g.ellipse(0,-0.01,w,w*0.16,0,0,7); g.fill(); };
    function rock(g,cx0,w,h,R,col){ const pts=[]; for(let i=0;i<=10;i++){ const a=Math.PI+i/10*Math.PI, rr=0.84+R()*0.28; pts.push([cx0+Math.cos(a)*w/2*rr,Math.min(0,Math.sin(a)*h*rr)]); }
      g.beginPath(); g.moveTo(cx0-w/2,0); pts.forEach(p=>g.lineTo(p[0],p[1])); g.lineTo(cx0+w/2,0); g.closePath();
      const gr=g.createLinearGradient(cx0-w/2,-h,cx0+w/2,0); gr.addColorStop(0,sh(col,0.24)); gr.addColorStop(0.55,col); gr.addColorStop(1,sh(col,-0.36));
      g.fillStyle=gr; g.fill(); g.strokeStyle='rgba(50,20,10,.28)'; g.lineWidth=0.012; g.stroke();
      g.beginPath(); g.moveTo(cx0-w*0.1,-h*0.75); g.lineTo(cx0+w*0.02,-h*0.4); g.lineTo(cx0-w*0.04,-h*0.15); g.stroke(); }
    const ICON={
      bee:g=>{ g.fillStyle='rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-0.12,-0.2,0.14,0.09,-0.5,0,7); g.ellipse(0.12,-0.2,0.14,0.09,0.5,0,7); g.fill();
        g.fillStyle='#FFD34A'; g.beginPath(); g.ellipse(0,0,0.24,0.17,0,0,7); g.fill(); g.fillStyle='#2A2340';
        [-0.08,0.06].forEach(x=>g.fillRect(x,-0.16,0.06,0.32)); dot(g,0.2,-0.03,0.025,'#2A2340'); },
      star:g=>{ g.beginPath(); for(let i=0;i<10;i++){ const r=i%2?0.13:0.32, a=-Math.PI/2+i*Math.PI/5; g.lineTo(Math.cos(a)*r,Math.sin(a)*r); } g.closePath(); g.fill(); },
      heart:g=>{ g.beginPath(); g.moveTo(0,0.24); g.bezierCurveTo(-0.38,-0.02,-0.2,-0.34,0,-0.14); g.bezierCurveTo(0.2,-0.34,0.38,-0.02,0,0.24); g.fill(); },
      bolt:g=>{ g.beginPath(); g.moveTo(0.06,-0.32); g.lineTo(-0.16,0.03); g.lineTo(0,0.03); g.lineTo(-0.06,0.32); g.lineTo(0.17,-0.05); g.lineTo(0.01,-0.05); g.closePath(); g.fill(); } };
    /* kind -> (variant, world) -> { bw, bh (box, half-widths), foot (footprint half-width), paint(g) } */
    const P={
      /* ===== THE BAZAAR (the Cup's fourth track, owner 4 Oct): a market street. Awning stalls,
         spice sacks, lantern posts, sandstone gateways, date palms, rug racks. No signs at all,
         so nothing on this street can spell anything. Sizes held by tests/gp-world.cjs. ===== */
      stall:(v)=>{ const cols=[['#E8A33A','#FFF3DC'],['#2FA39A','#FFF3DC'],['#C94F6D','#FFF3DC'],['#5B5FC7','#F6E7C8']][v%4], R=rng(v*41+9);
        return {bw:1.6,bh:1.4,foot:0.64,paint:g=>{ foot(g,0.68,0.2);
          g.fillStyle='#7A5536'; g.fillRect(-0.62,-1.0,1.24,1.0); g.fillStyle='rgba(0,0,0,.28)'; g.fillRect(-0.62,-1.0,1.24,0.14);
          g.fillStyle='#5E3F27'; g.fillRect(-0.55,-0.8,1.1,0.03);
          for(let i=0;i<4;i++) dot(g,-0.4+i*0.27,-0.87,0.065,['#D9783A','#3E8E8A','#C9A227','#B94D63'][(i+v)%4]);
          g.fillStyle='#5A3B24'; g.fillRect(-0.68,-1.18,0.05,1.18); g.fillRect(0.63,-1.18,0.05,1.18);
          const cg=g.createLinearGradient(0,-0.5,0,0); cg.addColorStop(0,'#C08A55'); cg.addColorStop(1,'#8C5E36'); g.fillStyle=cg; g.fillRect(-0.62,-0.5,1.24,0.5);
          g.strokeStyle='rgba(60,30,10,.35)'; g.lineWidth=0.015; for(let x=-0.42;x<0.62;x+=0.21){ g.beginPath(); g.moveTo(x,-0.5); g.lineTo(x,0); g.stroke(); }
          for(let i=0;i<5;i++){ const x=-0.5+i*0.25, c=['#E2522F','#F2B630','#7A9A3A','#B5462E','#E8C547'][(i+v)%5];
            g.fillStyle='#6B4426'; g.beginPath(); g.ellipse(x,-0.52,0.1,0.035,0,0,7); g.fill();
            g.fillStyle=c; g.beginPath(); g.moveTo(x-0.09,-0.52); g.quadraticCurveTo(x,-0.68-R()*0.05,x+0.09,-0.52); g.closePath(); g.fill(); }
          const top=-1.4, bot=-1.12;
          for(let i=0;i<8;i++){ const x0=-0.78+i*0.195; g.fillStyle=i%2?cols[1]:cols[0]; g.beginPath(); g.moveTo(x0+0.05,top); g.lineTo(x0+0.245,top); g.lineTo(x0+0.195,bot); g.lineTo(x0,bot); g.closePath(); g.fill();
            g.beginPath(); g.arc(x0+0.0975,bot,0.0975,0,Math.PI); g.fill(); }
          g.fillStyle='rgba(0,0,0,.14)'; g.fillRect(-0.73,top,1.5,0.035); }}; },
      sacks:(v)=>{ const R=rng(v*23+5), sp=[['#D9481F','#F2A33A','#E8C547'],['#B5462E','#7A9A3A','#F2B630'],['#C9762E','#8B3A2E','#E8C547']][v%3];
        return {bw:0.95,bh:0.42,foot:0.42,paint:g=>{ foot(g,0.44,0.2);
          [[-0.28,0.17],[0.02,0.2],[0.3,0.16]].forEach((q,i)=>{ const x=q[0], r=q[1], h=0.26+R()*0.05;
            const sg=g.createLinearGradient(x-r,0,x+r,0); sg.addColorStop(0,'#E6D3A8'); sg.addColorStop(1,'#B89B66');
            g.fillStyle=sg; g.beginPath(); g.moveTo(x-r,0); g.quadraticCurveTo(x-r*1.12,-h*0.6,x-r*0.85,-h); g.lineTo(x+r*0.85,-h); g.quadraticCurveTo(x+r*1.12,-h*0.6,x+r,0); g.closePath(); g.fill();
            g.fillStyle='#D8C292'; g.beginPath(); g.ellipse(x,-h,r*0.88,r*0.22,0,0,7); g.fill();
            g.fillStyle=sp[i]; g.beginPath(); g.moveTo(x-r*0.75,-h); g.quadraticCurveTo(x,-h-0.12,x+r*0.75,-h); g.closePath(); g.fill();
            g.fillStyle='rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(x-r*0.25,-h-0.04,r*0.2,0.018,0,0,7); g.fill(); }); }}; },
      lantern:(v)=>{ const lc=[['#F2A33A','#E2522F','#F2C94C'],['#E85D75','#F2A33A','#7FC8C0'],['#F2C94C','#C94F6D','#E8823A']][(v>>1)%3], d=v%2?-1:1;
        return {bw:1.0,bh:1.66,foot:0.08,paint:g=>{ g.scale(d,1); foot(g,0.12,0.22);
          g.fillStyle='#4A3424'; g.fillRect(-0.03,-1.58,0.06,1.58); g.fillRect(-0.07,-0.08,0.14,0.08);
          g.strokeStyle='#4A3424'; g.lineWidth=0.035; g.beginPath(); g.moveTo(0,-1.52); g.quadraticCurveTo(0.25,-1.64,0.46,-1.52); g.stroke();
          g.strokeStyle='rgba(60,40,20,.8)'; g.lineWidth=0.012; g.beginPath(); g.moveTo(0,-1.44); g.quadraticCurveTo(0.23,-1.22,0.46,-1.44); g.stroke();
          [0.09,0.23,0.37].forEach((x,i)=>{ const t=x/0.46, y=-1.44+0.22*2*t*(1-t);
            g.beginPath(); g.moveTo(x,y); g.lineTo(x,y+0.04); g.stroke();
            const gl=g.createRadialGradient(x,y+0.11,0.01,x,y+0.11,0.14); gl.addColorStop(0,'rgba(255,230,150,.55)'); gl.addColorStop(1,'rgba(255,230,150,0)');
            g.fillStyle=gl; g.beginPath(); g.arc(x,y+0.11,0.14,0,7); g.fill();
            g.fillStyle=lc[i]; g.beginPath(); g.ellipse(x,y+0.11,0.055,0.075,0,0,7); g.fill();
            g.fillStyle='rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x-0.018,y+0.09,0.015,0.04,0,0,7); g.fill();
            g.fillStyle='#4A3424'; g.fillRect(x-0.03,y+0.03,0.06,0.012); g.fillRect(x-0.03,y+0.18,0.06,0.012); }); }}; },
      arch:(v)=>{ const st=['#E2B77E','#D9A86C','#EBC48E'][v%3], tile=['#2E7F86','#B5462E','#3E5FA0'][v%3];
        return {bw:2.3,bh:2.66,foot:1.08,paint:g=>{ foot(g,1.12,0.22);
          const sg=g.createLinearGradient(-1.1,0,1.1,0); sg.addColorStop(0,sh(st,0.14)); sg.addColorStop(1,sh(st,-0.22));
          g.fillStyle=sg; g.beginPath(); g.moveTo(-1.05,0); g.lineTo(-1.05,-2.35); g.lineTo(1.05,-2.35); g.lineTo(1.05,0); g.lineTo(0.55,0); g.lineTo(0.55,-1.25);
          g.quadraticCurveTo(0.55,-1.85,0,-1.98); g.quadraticCurveTo(-0.55,-1.85,-0.55,-1.25); g.lineTo(-0.55,0); g.closePath(); g.fill();
          g.fillStyle=sh(st,0.05); for(let x=-1.05;x<1.0;x+=0.3) g.fillRect(x,-2.62,0.18,0.3);
          g.fillStyle=sh(st,-0.12); g.fillRect(-1.12,-2.38,2.24,0.08);
          g.strokeStyle=tile; g.lineWidth=0.07; g.beginPath(); g.moveTo(-0.62,0); g.lineTo(-0.62,-1.25); g.quadraticCurveTo(-0.62,-1.92,0,-2.06); g.quadraticCurveTo(0.62,-1.92,0.62,-1.25); g.lineTo(0.62,0); g.stroke();
          [[-0.82,-1.75],[0.82,-1.75]].forEach(p=>{ g.fillStyle=tile; for(let i=0;i<4;i++){ const a=i*Math.PI/2; g.beginPath(); g.ellipse(p[0]+Math.cos(a)*0.06,p[1]+Math.sin(a)*0.06,0.06,0.035,a,0,7); g.fill(); } dot(g,p[0],p[1],0.03,'#F2E3C0'); });
          g.strokeStyle='rgba(80,40,10,.22)'; g.lineWidth=0.012; for(let y=-0.3;y>-2.3;y-=0.3){ g.beginPath(); g.moveTo(-1.05,y); g.lineTo(-0.56,y); g.moveTo(0.56,y); g.lineTo(1.05,y); g.stroke(); } }}; },
      palm:(v)=>{ const R=rng(v*67+3), lean=(v%2?-1:1)*(0.08+R()*0.06), H=1.62+(v%3)*0.12;
        return {bw:1.5,bh:H+0.32,foot:0.1,paint:g=>{ foot(g,0.16,0.22);
          const tx=lean*H; g.strokeStyle='#8A6A44'; g.lineWidth=0.1; g.lineCap='round'; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(tx*0.2,-H*0.55,tx,-H); g.stroke();
          g.strokeStyle='rgba(60,40,20,.45)'; g.lineWidth=0.012; for(let i=1;i<12;i++){ const t=i/12, x=tx*t*t, y=-H*t; g.beginPath(); g.moveTo(x-0.05,y); g.lineTo(x+0.05,y+0.02); g.stroke(); }
          for(let i=0;i<7;i++){ const a=-Math.PI/2+(i-3)*0.48+(R()-0.5)*0.1, L=0.62+R()*0.15, ex=tx+Math.cos(a)*L, ey=-H+Math.sin(a)*L*0.55+0.12;
            g.strokeStyle=i%2?'#3E7F3A':'#4E9A44'; g.lineWidth=0.05; g.beginPath(); g.moveTo(tx,-H); g.quadraticCurveTo(tx+Math.cos(a)*L*0.5,-H+Math.sin(a)*L*0.5-0.12,ex,ey); g.stroke();
            g.strokeStyle='rgba(60,120,50,.8)'; g.lineWidth=0.012;
            for(let k=1;k<7;k++){ const t=k/7, bx=tx+(ex-tx)*t, by=-H+(ey+H)*t-0.08*Math.sin(Math.PI*t); g.beginPath(); g.moveTo(bx,by); g.lineTo(bx+0.06,by+0.08); g.moveTo(bx,by); g.lineTo(bx-0.06,by+0.08); g.stroke(); } }
          for(let i=0;i<5;i++) dot(g,tx+(i-2)*0.04,-H+0.08+(i%2)*0.03,0.03,'#B5652A'); }}; },
      rugs:(v)=>{ const pal=[['#B5462E','#F2C94C','#2E5E8C'],['#2E7F86','#F2E3C0','#C94F6D'],['#7A3B6E','#E8A33A','#F2E3C0']][v%3];
        return {bw:1.2,bh:0.98,foot:0.52,paint:g=>{ foot(g,0.55,0.2);
          g.fillStyle='#5A3B24'; g.fillRect(-0.56,-0.95,0.04,0.95); g.fillRect(0.52,-0.95,0.04,0.95); g.fillRect(-0.58,-0.96,1.16,0.04);
          [-0.5,-0.16,0.18].forEach((x,i)=>{ const w=0.32, top=-0.92, h=0.62+(i%2)*0.08;
            g.fillStyle=pal[i%3]; g.fillRect(x,top,w,h);
            g.strokeStyle=pal[(i+1)%3]; g.lineWidth=0.025; g.strokeRect(x+0.03,top+0.03,w-0.06,h-0.06);
            g.fillStyle=pal[(i+2)%3]; const c0=x+w/2, c1=top+h/2; g.beginPath(); g.moveTo(c0,c1-0.14); g.lineTo(c0+0.09,c1); g.lineTo(c0,c1+0.14); g.lineTo(c0-0.09,c1); g.closePath(); g.fill();
            g.strokeStyle='rgba(255,255,255,.5)'; g.lineWidth=0.008; for(let k=1;k<6;k++){ g.beginPath(); g.moveTo(x+w*k/6,top+h); g.lineTo(x+w*k/6,top+h+0.04); g.stroke(); } }); }}; },
      bush:(v,world)=>{ const pal=world==='cactus'?['#6F6E38','#8F8C4A','#B3AF66']:world==='building'?['#1E4632','#2B6142','#3D7F55']:['#2E763C','#45A04E','#6CC768'];
        const R=rng(v*97+3), fl=world==='tree'&&v%2===1, fc=['#FF8FB8','#FFD54A','#FFFFFF'][v%3];
        const pts=[[-0.19,-0.11,0.12],[0.19,-0.11,0.12],[-0.06,-0.19,0.15],[0.1,-0.21,0.13],[0,-0.1,0.14]];
        return {bw:0.72,bh:0.42,foot:0.3,paint:g=>{ foot(g,0.33);
          pts.forEach(p=>dot(g,p[0]+(R()-0.5)*0.04,p[1],p[2]*(0.9+R()*0.2),pal[0]));
          pts.forEach(p=>dot(g,p[0]-0.03,p[1]-0.03,p[2]*0.72,pal[1]));
          pts.forEach(p=>dot(g,p[0]-0.06,p[1]-0.06,p[2]*0.34,pal[2]));
          if(fl) for(let i=0;i<10;i++){ const p=pts[i%5]; dot(g,p[0]+(R()-0.5)*p[2]*1.4,p[1]+(R()-0.5)*p[2]*1.2,0.022,fc); } }}; },
      hedge:()=>({bw:0.8,bh:0.46,foot:0.36,paint:g=>{ foot(g,0.38,0.25);
        const pg=g.createLinearGradient(-0.36,0,0.36,0); pg.addColorStop(0,'#8E93A8'); pg.addColorStop(1,'#5A5F74');
        g.fillStyle=pg; g.fillRect(-0.36,-0.18,0.72,0.18);
        g.fillStyle='#244A36'; kRR(g,-0.33,-0.44,0.66,0.3,0.14); g.fill(); g.fillStyle='#356A4A'; kRR(g,-0.3,-0.43,0.5,0.16,0.08); g.fill(); }}),
      flowers:(v)=>{ const R=rng(v*31+7), fc=['#FF7FAF','#FFD34A','#B48CFF'][v%3];
        return {bw:0.9,bh:0.2,foot:0.42,paint:g=>{ for(let i=0;i<26;i++){ const x=(R()-0.5)*0.8, h=0.05+R()*0.1;
          g.strokeStyle='#3E8B3E'; g.lineWidth=0.012; g.beginPath(); g.moveTo(x,0); g.lineTo(x+(R()-0.5)*0.03,-h); g.stroke();
          dot(g,x,-h,0.022+R()*0.012,fc); dot(g,x-0.006,-h-0.006,0.009,'rgba(255,255,255,.7)'); } }}; },
      haybale:(v)=>{ const n=v%3, r=0.19, bw=n===0?0.5:0.92, bh=n===2?0.74:0.42;
        return {bw,bh,foot:bw/2-0.05,paint:g=>{ foot(g,bw*0.45);
          const one=(x,y)=>{ g.fillStyle='#B6872D'; g.beginPath(); g.ellipse(x+0.05,y-r,r*0.92,r,0,0,7); g.fill();
            const gr=g.createRadialGradient(x-0.06,y-r-0.06,0.02,x,y-r,r); gr.addColorStop(0,'#F6D774'); gr.addColorStop(1,'#C4952F');
            g.fillStyle=gr; g.beginPath(); g.arc(x,y-r,r,0,7); g.fill();
            g.strokeStyle='rgba(120,80,20,.45)'; g.lineWidth=0.012; g.beginPath();
            for(let a=0.3;a<14;a+=0.25){ const rr=r*(a/14); g.lineTo(x+Math.cos(a)*rr,y-r+Math.sin(a)*rr); } g.stroke(); };
          if(n===0) one(0,0); else { one(-0.22,0); one(0.22,0); if(n===2) one(0,-r*1.78); } }}; },
      barn:(v)=>{ const red=v%2?'#B83A32':'#C9563B';
        return {bw:2.5,bh:2.15,foot:1.1,paint:g=>{ foot(g,1.2,0.2);
          const bg=g.createLinearGradient(-1,0,1,0); bg.addColorStop(0,sh(red,0.12)); bg.addColorStop(1,sh(red,-0.2));
          g.fillStyle=bg; g.fillRect(-1,-1.25,2,1.25);
          g.strokeStyle='rgba(60,10,10,.25)'; g.lineWidth=0.02; for(let x=-0.9;x<1;x+=0.18){ g.beginPath(); g.moveTo(x,-1.25); g.lineTo(x,0); g.stroke(); }
          g.fillStyle='#55505E'; g.beginPath(); g.moveTo(-1.12,-1.22); g.lineTo(-0.86,-1.78); g.lineTo(0,-2.1); g.lineTo(0.86,-1.78); g.lineTo(1.12,-1.22); g.closePath(); g.fill();
          g.fillStyle='rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(-1.12,-1.22); g.lineTo(-0.86,-1.78); g.lineTo(0,-2.1); g.lineTo(-0.04,-1.96); g.lineTo(-0.8,-1.68); g.lineTo(-1.0,-1.25); g.closePath(); g.fill();
          g.strokeStyle='#F2EEE6'; g.lineWidth=0.05; g.beginPath(); g.moveTo(-1,-1.25); g.lineTo(-0.78,-1.74); g.lineTo(0,-2.02); g.lineTo(0.78,-1.74); g.lineTo(1,-1.25); g.stroke();
          g.strokeRect(-1,-1.25,2,1.25);
          g.fillStyle=sh(red,-0.28); g.fillRect(-0.4,-0.82,0.8,0.82); g.lineWidth=0.045; g.strokeRect(-0.4,-0.82,0.8,0.82);
          g.beginPath(); g.moveTo(-0.4,-0.82); g.lineTo(0.4,0); g.moveTo(0.4,-0.82); g.lineTo(-0.4,0); g.moveTo(0,-0.82); g.lineTo(0,0); g.stroke();
          g.fillStyle='#3A2A22'; g.fillRect(-0.2,-1.62,0.4,0.3); g.strokeRect(-0.2,-1.62,0.4,0.3); }}; },
      windmill:()=>({bw:2.4,bh:3.5,foot:0.38,paint:g=>{ foot(g,0.5);
        const tg=g.createLinearGradient(-0.36,0,0.36,0); tg.addColorStop(0,'#FFFDF6'); tg.addColorStop(1,'#CFC7B8');
        g.fillStyle=tg; g.beginPath(); g.moveTo(-0.36,0); g.lineTo(-0.2,-2.3); g.lineTo(0.2,-2.3); g.lineTo(0.36,0); g.closePath(); g.fill();
        g.fillStyle='#6A4A3A'; g.fillRect(-0.09,-0.32,0.18,0.32); g.fillStyle='#7FA8C8'; g.fillRect(-0.07,-1.2,0.14,0.16); g.fillRect(-0.06,-1.75,0.12,0.14);
        g.fillStyle='#A8433A'; g.beginPath(); g.moveTo(-0.27,-2.28); g.quadraticCurveTo(0,-2.62,0.27,-2.28); g.closePath(); g.fill();
        g.save(); g.translate(0,-2.38); g.rotate(0.35);
        for(let i=0;i<4;i++){ g.rotate(Math.PI/2); g.fillStyle='#5A4636'; g.fillRect(-0.025,0,0.05,1.0);
          g.fillStyle='rgba(250,245,232,.94)'; g.fillRect(0.03,0.18,0.18,0.8); g.strokeStyle='#5A4636'; g.lineWidth=0.015;
          for(let y=0.28;y<0.98;y+=0.12){ g.beginPath(); g.moveTo(0.03,y); g.lineTo(0.21,y); g.stroke(); } }
        dot(g,0,0,0.07,'#3A2E28'); g.restore(); }}),
      reeds:(v)=>{ const R=rng(v*13+5); return {bw:0.55,bh:0.56,foot:0.2,paint:g=>{
        for(let i=0;i<9;i++){ const x=(R()-0.5)*0.4, h=0.25+R()*0.25, b=(R()-0.5)*0.12; g.strokeStyle=i%2?'#4E8F3C':'#6BAA4A'; g.lineWidth=0.02;
          g.beginPath(); g.moveTo(x,0); g.quadraticCurveTo(x,-h*0.6,x+b,-h); g.stroke(); }
        for(let i=0;i<3;i++){ const x=(i-1)*0.12+(R()-0.5)*0.05, h=0.4+R()*0.12; g.strokeStyle='#5C7A3A'; g.lineWidth=0.014; g.beginPath(); g.moveTo(x,0); g.lineTo(x,-h); g.stroke();
          g.fillStyle='#6B4226'; g.beginPath(); g.ellipse(x,-h+0.05,0.026,0.075,0,0,7); g.fill(); } }}; },
      cactus:(v)=>{ const kk=(v+0.5)/6, U=0.6, H=U*(1.6+kk*0.9), bwid=U*0.36, aw=bwid*0.66, flip=kk>0.5?-1:1;
        return {bw:U*0.95,bh:H+U*0.15,foot:0.12,paint:g=>{ foot(g,0.22,0.2); const top=-H;
          /* arms in the cactus's own mirrored frame, rising from an elbow at their foot, drawn
             before the trunk so the joint is seamless — the old mirror flipped the offsets but
             not the shapes, and half the cacti had an arm floating in the air beside them */
          g.save(); g.scale(flip,1); g.fillStyle='#3E8848';
          const aY=-H*(0.52+kk*0.16), aH=H*0.40, bY=-H*(0.40+kk*0.1), bH=H*0.30;
          kRR(g,bwid*0.42,aY,aw,aH,aw*0.5); g.fill(); kRR(g,bwid*0.1,aY+aH-aw,bwid*0.32+aw,aw,aw*0.5); g.fill();
          kRR(g,-bwid*0.42-aw,bY,aw,bH,aw*0.5); g.fill(); kRR(g,-bwid*0.42-aw,bY+bH-aw,bwid*0.32+aw,aw,aw*0.5); g.fill();
          g.fillStyle='rgba(190,255,190,.28)'; kRR(g,bwid*0.42+aw*0.18,aY+aw*0.3,aw*0.22,aH-aw*1.2,aw*0.11); g.fill(); g.restore();
          const cg=g.createLinearGradient(-bwid/2,0,bwid/2,0); cg.addColorStop(0,'#2F6B3A'); cg.addColorStop(.42,'#63BC70'); cg.addColorStop(.62,'#4E9B57'); cg.addColorStop(1,'#2A5E33');
          g.fillStyle=cg; kRR(g,-bwid/2,top,bwid,H,bwid*0.5); g.fill();
          g.strokeStyle='rgba(20,60,26,.35)'; g.lineWidth=U*0.014;
          for(const f of [-0.22,0,0.22]){ g.beginPath(); g.moveTo(bwid*f,top+bwid*0.4); g.lineTo(bwid*f,-bwid*0.2); g.stroke(); }
          if(kk>0.6) dot(g,0,top+bwid*0.1,U*0.075,'#FF9EC4'); }}; },
      rock:(v,world)=>{ const R=rng(v*41+9), col=world==='cactus'?['#B4643E','#A65A3A','#C27548','#9A5434'][v%4]:['#8E8A86','#7C7874','#9A958E','#868079'][v%4];
        return {bw:0.7,bh:0.42,foot:0.32,paint:g=>{ foot(g,0.32,0.22); rock(g,0,0.62,0.32+R()*0.06,R,col); }}; },
      boulders:(v)=>{ const R=rng(v*59+17), c=['#B4643E','#A65A3A','#C27548'];
        return {bw:1.5,bh:0.85,foot:0.7,paint:g=>{ foot(g,0.72,0.22); rock(g,0.05,0.75,0.78,R,c[(v+1)%3]); rock(g,-0.4,0.62,0.45,R,c[v%3]); rock(g,0.42,0.6,0.38,R,c[(v+2)%3]); }}; },
      deadtree:(v)=>{ const R=rng(v*53+11); return {bw:1.3,bh:1.55,foot:0.08,paint:g=>{ foot(g,0.16);
        const br=(x,y,a,len,w,d)=>{ const x2=x+Math.cos(a)*len, y2=y+Math.sin(a)*len; g.strokeStyle=d>2?'#6B5442':'#7E6650'; g.lineWidth=w;
          g.beginPath(); g.moveTo(x,y); g.lineTo(x2,y2); g.stroke();
          if(d>0){ br(x2,y2,a-0.35-R()*0.3,len*(0.62+R()*0.15),w*0.66,d-1); br(x2,y2,a+0.3+R()*0.3,len*(0.6+R()*0.15),w*0.66,d-1); } };
        br(0,0,-Math.PI/2+(R()-0.5)*0.15,0.55,0.07,4); }}; },
      butte:()=>({bw:5.2,bh:2.5,foot:2.4,paint:g=>{
        g.beginPath(); g.moveTo(-2.6,0); g.lineTo(-2.0,-0.8); g.lineTo(-1.7,-0.9); g.lineTo(-1.45,-2.25); g.lineTo(1.25,-2.4); g.lineTo(1.55,-1.0); g.lineTo(1.95,-0.85); g.lineTo(2.6,0); g.closePath();
        const gr=g.createLinearGradient(-2.6,-2.4,2.6,0); gr.addColorStop(0,'#D98A55'); gr.addColorStop(0.5,'#B5603C'); gr.addColorStop(1,'#7E3E2A'); g.fillStyle=gr; g.fill();
        g.save(); g.clip(); for(let y=-2.2;y<0;y+=0.32){ g.fillStyle='rgba(90,30,20,.18)'; g.fillRect(-2.6,y,5.2,0.08); g.fillStyle='rgba(255,210,170,.12)'; g.fillRect(-2.6,y-0.06,5.2,0.04); }
        g.fillStyle='rgba(60,20,15,.25)'; g.beginPath(); g.moveTo(0.4,-2.37); g.lineTo(1.25,-2.4); g.lineTo(1.55,-1.0); g.lineTo(1.95,-0.85); g.lineTo(2.6,0); g.lineTo(0.9,0); g.closePath(); g.fill(); g.restore(); }}),
      watertower:()=>({bw:1.5,bh:3.32,foot:0.62,paint:g=>{ foot(g,0.6);
        g.strokeStyle='#5B4030'; g.lineWidth=0.06;
        [[-0.55,-0.42],[0.55,0.42],[-0.2,-0.16],[0.2,0.16]].forEach(l=>{ g.beginPath(); g.moveTo(l[0],0); g.lineTo(l[1],-1.95); g.stroke(); });
        g.lineWidth=0.025; for(let y=-0.2;y>-1.8;y-=0.6){ g.beginPath(); g.moveTo(-0.53,y); g.lineTo(0.5,y-0.55); g.moveTo(0.53,y); g.lineTo(-0.5,y-0.55); g.stroke(); }
        const tg=g.createLinearGradient(-0.62,0,0.62,0); tg.addColorStop(0,'#B07A4E'); tg.addColorStop(0.4,'#9A6640'); tg.addColorStop(1,'#6E4428');
        g.fillStyle=tg; g.fillRect(-0.62,-2.95,1.24,1.0);
        g.strokeStyle='rgba(50,25,10,.35)'; g.lineWidth=0.015; for(let x=-0.5;x<0.62;x+=0.12){ g.beginPath(); g.moveTo(x,-2.95); g.lineTo(x,-1.95); g.stroke(); }
        g.strokeStyle='#3E2C22'; g.lineWidth=0.035; [-2.75,-2.15].forEach(y=>{ g.beginPath(); g.moveTo(-0.62,y); g.lineTo(0.62,y); g.stroke(); });
        g.fillStyle='#5E3A26'; g.beginPath(); g.moveTo(-0.7,-2.95); g.lineTo(0,-3.28); g.lineTo(0.7,-2.95); g.closePath(); g.fill(); }}),
      signpost:(v)=>({bw:0.95,bh:1.0,foot:0.05,paint:g=>{ foot(g,0.08);
        g.fillStyle='#6E4A30'; g.fillRect(-0.03,-0.95,0.06,0.95);
        const board=(y,d,col)=>{ g.fillStyle=col; g.beginPath(); g.moveTo(-d*0.06,y-0.055); g.lineTo(d*0.36,y-0.055); g.lineTo(d*0.44,y); g.lineTo(d*0.36,y+0.055); g.lineTo(-d*0.06,y+0.055); g.closePath(); g.fill();
          g.strokeStyle='rgba(60,30,15,.5)'; g.lineWidth=0.012; g.stroke(); };
        board(-0.84,1,'#C99060'); board(-0.64,-1,'#B27A4C'); if(v%2) board(-0.46,1,'#D4A06C'); }}),
      tower:(v)=>{ const k=(v+0.5)/6, bw=2.1*(0.72+((k*7)%1)*0.5), bh=2.1*(1.5+k*1.9), setback=k>0.55?0.63:0, neon=['#5BE9FF','#FF6BD6','#8B7BFF','#57FFC2'][(k*13|0)%4];
        return {bw:bw+0.12,bh:bh+setback+0.12,foot:bw/2,res:56,paint:g=>{ const x0=-bw/2, top=-bh;
          const gr=g.createLinearGradient(0,top,0,0); gr.addColorStop(0,'#4A5080'); gr.addColorStop(0.55,'#2E3355'); gr.addColorStop(1,'#1A1C30'); g.fillStyle=gr; g.fillRect(x0,top,bw,bh);
          g.fillStyle='rgba(255,255,255,.06)'; g.fillRect(x0,top,bw*0.16,bh);
          if(setback){ const tw=bw*0.6; g.fillStyle='#3A4068'; g.fillRect(-tw/2,top-setback,tw,setback); g.fillStyle=neon; g.fillRect(-tw/2,top-setback,tw,0.05); }
          const bay=0.36, cols=Math.floor((bw-0.2)/bay), rows=Math.floor((bh-0.3)/bay), ox=(bw-cols*bay)/2;
          for(let r=0;r<rows;r++) for(let q=0;q<cols;q++){ const lit=((r*7+q*3+v*5)%5)!==0 && ((r+q*2+v)%7)!==3;
            g.fillStyle=lit?'rgba(255,214,130,.95)':'rgba(70,80,120,.55)'; g.fillRect(x0+ox+q*bay+0.07,top+0.2+r*bay+0.07,bay*0.58,bay*0.54); }
          g.fillStyle=neon; g.globalAlpha=0.3; g.fillRect(x0-0.05,top-0.08,bw+0.1,0.2); g.globalAlpha=1; g.fillRect(x0,top,bw,0.05);
          g.globalAlpha=0.5; g.fillRect(x0,top,0.04,bh); g.fillRect(-x0-0.04,top,0.04,bh); g.globalAlpha=1;
          if(k>0.34){ const sw=0.12, sy2=top+bh*0.16, sh2=bh*0.42, sx2=x0+bw*0.8; g.globalAlpha=0.3; g.fillRect(sx2-sw,sy2-sw,sw*3,sh2+sw*2); g.globalAlpha=1; g.fillRect(sx2,sy2,sw,sh2); } }}; },
      lamp:(v,world)=>{ const d=v%2?-1:1, glow=world==='building'?'190,240,255':'255,236,190';
        return {bw:0.64,bh:1.56,foot:0.05,paint:g=>{ g.scale(d,1); g.fillStyle='rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(-0.18,-0.01,0.08,0.025,0,0,7); g.fill();
          g.fillStyle='#2A2F45'; g.fillRect(-0.21,-1.36,0.05,1.36); g.fillRect(-0.245,-0.08,0.12,0.08);
          g.strokeStyle='#2A2F45'; g.lineWidth=0.04; g.beginPath(); g.moveTo(-0.185,-1.34); g.quadraticCurveTo(-0.15,-1.45,0.12,-1.41); g.stroke();
          const gl=g.createRadialGradient(0.15,-1.36,0,0.15,-1.36,0.15); gl.addColorStop(0,'rgba('+glow+',.8)'); gl.addColorStop(1,'rgba('+glow+',0)');
          g.fillStyle=gl; g.beginPath(); g.arc(0.15,-1.36,0.15,0,7); g.fill();
          g.fillStyle='#3A4060'; g.fillRect(0.06,-1.44,0.17,0.05); g.fillStyle='rgb('+glow+')'; g.fillRect(0.08,-1.39,0.13,0.025); }}; },
      /* SANDSTONE FORMATIONS — the canyon pass. Four shapes (hoodoo with a cap rock, mesa
         block, twin spires, an arch), each built as stacked ledges and then dressed the way
         the backdrop painting dresses its rocks: lit left face, shadowed right, strata,
         ledge highlights, cracks, desert-varnish streaks, rubble at the foot. */
      formation:(v)=>{ const R=rng(v*71+23), t=v%4, W=[1.5,2.7,2.4,2.7][t], H=[3.05,1.95,2.75,2.35][t];
        const pal=[['#E39A5E','#C46C40','#8A4029'],['#D98552','#B85E38','#7E3824'],['#E8A468','#C9773F','#91482B'],['#DB8E5A','#BE653D','#843E27']][v%4];
        const stack=(cx0,wb,h,steps,top)=>{ const L=[],Rr=[]; let prev=null;
          for(let i=0;i<steps;i++){ const y0=top-h*i/steps, y1=top-h*(i+1)/steps, ww=wb*(1-0.28*i/steps)*(0.9+R()*0.18)/2;
            if(prev!==null){ L.push([cx0-ww,y0]); Rr.push([cx0+ww+(R()-0.5)*0.04,y0]); } else { L.push([cx0-ww,y0]); Rr.push([cx0+ww,y0]); }
            L.push([cx0-ww*(0.97+R()*0.05),y1]); Rr.push([cx0+ww*(0.97+R()*0.05),y1]); prev=ww; }
          return {pts:L.concat(Rr.reverse()), ledges:L.map(p=>p[1])}; };
        const shapes=[]; const ledgeYs=[];
        if(t===0){ const c=stack(0,1.0,2.55,6,0); shapes.push(c.pts); ledgeYs.push(...c.ledges);
          shapes.push([[-0.62,-2.5],[-0.66,-2.78],[-0.5,-3.0],[0.48,-3.02],[0.66,-2.8],[0.6,-2.5]]); }
        else if(t===1){ const c=stack(0,2.6,1.9,4,0); shapes.push(c.pts); ledgeYs.push(...c.ledges); }
        else if(t===2){ const a=stack(-0.55,0.95,2.7,6,0), b=stack(0.6,0.85,2.05,5,0); shapes.push(a.pts,b.pts,[[-1.15,0],[-1.1,-0.7],[1.1,-0.62],[1.15,0]]); ledgeYs.push(...a.ledges,...b.ledges); }
        else { const a=stack(-0.95,0.75,2.3,5,0), b=stack(0.95,0.75,2.3,5,0); shapes.push(a.pts,b.pts); ledgeYs.push(...a.ledges); }
        const path=new Path2D(); shapes.forEach(sp=>{ path.moveTo(sp[0][0],sp[0][1]); sp.forEach(p=>path.lineTo(p[0],p[1])); path.closePath(); });
        if(t===3){ path.moveTo(-1.3,-1.85); path.bezierCurveTo(-1.25,-2.55,1.25,-2.55,1.3,-1.85); path.lineTo(1.3,-2.05); path.lineTo(-1.3,-2.05); path.closePath();
          path.moveTo(-1.32,-1.72); path.lineTo(-1.32,-2.0); path.bezierCurveTo(-0.9,-2.5,0.9,-2.5,1.32,-2.0); path.lineTo(1.32,-1.72);
          path.bezierCurveTo(0.9,-2.2,-0.9,-2.2,-1.32,-1.72); path.closePath(); }
        return {bw:W+0.5,bh:H+0.25,foot:W/2,paint:g=>{ foot(g,W*0.58,0.26);
          const base=g.createLinearGradient(-W/2,0,W/2,0); base.addColorStop(0,pal[0]); base.addColorStop(0.5,pal[1]); base.addColorStop(1,pal[2]);
          g.fillStyle=base; g.fill(path);
          g.save(); g.clip(path);
          for(let y=0,i=0;y>-H-0.3;y-=0.14+R()*0.14,i++){ const th=0.05+R()*0.06;
            g.fillStyle=i%2?'rgba(255,214,170,.16)':'rgba(110,40,25,.2)'; g.beginPath(); g.moveTo(-W,y);
            for(let x=-W;x<=W;x+=0.25) g.lineTo(x,y+Math.sin(x*3+i)*0.025); g.lineTo(W,y-th); g.lineTo(-W,y-th); g.closePath(); g.fill(); }
          const sh2=g.createLinearGradient(0,0,W/2,0); sh2.addColorStop(0,'rgba(60,20,10,0)'); sh2.addColorStop(1,'rgba(60,20,10,.32)'); g.fillStyle=sh2; g.fillRect(0,-H-0.3,W,H+0.3);
          for(let i=0;i<7;i++){ const x=(R()-0.5)*W*0.9, y=-R()*H*0.9, l=0.25+R()*0.5, vg=g.createLinearGradient(0,y,0,y+l);
            vg.addColorStop(0,'rgba(70,30,20,.30)'); vg.addColorStop(1,'rgba(70,30,20,0)'); g.fillStyle=vg; g.fillRect(x,y,0.06+R()*0.08,l); }
          g.strokeStyle='rgba(60,22,12,.45)'; g.lineWidth=0.018;
          for(let i=0;i<6;i++){ const x=(R()-0.5)*W*0.8, y=-R()*H*0.8; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(R()-0.5)*0.06,y+0.18+R()*0.25); g.lineTo(x+(R()-0.5)*0.08,y+0.4+R()*0.3); g.stroke(); }
          g.strokeStyle='rgba(255,226,190,.55)'; g.lineWidth=0.026;
          ledgeYs.forEach(y=>{ if(y>-0.05) return; g.beginPath(); g.moveTo(-W/2,y+0.012); g.lineTo(-W*0.05,y+0.012); g.stroke(); });
          g.restore();
          g.strokeStyle='rgba(70,26,14,.55)'; g.lineWidth=0.028; g.stroke(path);
          for(let i=0;i<4;i++) rock(g,(R()-0.5)*W*0.9,0.22+R()*0.2,0.12+R()*0.1,R,pal[1+(i%2)]); }}; },
      /* a two-storey shop for the neon avenue: lit window, striped awning, door, upper floor */
      shop:(v)=>{ const body=['#8E3B46','#2F6F78','#5B3F86','#9A7340'][v%4], neon=['#FF6BD6','#5BE9FF','#FFD34A','#57FFC2'][v%4], R=rng(v*19+3);
        return {bw:1.62,bh:1.32,foot:0.76,paint:g=>{ foot(g,0.8,0.25);
          const bg=g.createLinearGradient(-0.75,0,0.75,0); bg.addColorStop(0,sh(body,0.12)); bg.addColorStop(1,sh(body,-0.25));
          g.fillStyle=bg; g.fillRect(-0.75,-1.15,1.5,1.15);
          g.fillStyle=sh(body,-0.35); g.fillRect(-0.8,-1.24,1.6,0.1);            // cornice
          for(let q=0;q<3;q++){ const lit=R()<0.7; g.fillStyle='#1E2034'; g.fillRect(-0.6+q*0.44,-1.05,0.32,0.3);
            g.fillStyle=lit?'rgba(255,214,140,.92)':'rgba(90,110,160,.6)'; g.fillRect(-0.58+q*0.44,-1.03,0.28,0.26);
            g.fillStyle='rgba(255,255,255,.18)'; g.fillRect(-0.58+q*0.44,-1.03,0.28,0.05); }
          g.fillStyle='#14162A'; g.fillRect(-0.68,-0.62,1.0,0.56);                // shop window
          const wg=g.createLinearGradient(0,-0.62,0,-0.06); wg.addColorStop(0,'rgba(255,226,170,.95)'); wg.addColorStop(1,'rgba(255,170,90,.85)');
          g.fillStyle=wg; g.fillRect(-0.65,-0.59,0.94,0.5);
          g.fillStyle='rgba(60,40,30,.35)'; for(let i=0;i<4;i++) g.fillRect(-0.6+i*0.24,-0.3,0.12,0.2);   // shelves of goods
          g.fillStyle='#24263A'; g.fillRect(0.38,-0.6,0.3,0.6); g.fillStyle='rgba(255,220,160,.8)'; g.fillRect(0.42,-0.56,0.22,0.26);   // door
          g.save(); g.beginPath(); g.moveTo(-0.78,-0.72); g.lineTo(0.78,-0.72); g.lineTo(0.7,-0.6); g.lineTo(-0.7,-0.6); g.closePath(); g.clip();
          for(let i=0;i<9;i++){ g.fillStyle=i%2?'#F4EFE6':neon; g.fillRect(-0.78+i*0.174,-0.74,0.174,0.16); } g.restore();
          g.strokeStyle=neon; g.lineWidth=0.03; g.beginPath(); g.moveTo(-0.7,-0.6); g.lineTo(0.7,-0.6); g.stroke();
          /* a blade sign sticking out from the corner, carrying the shop's neon icon */
          g.fillStyle='#30354C'; g.fillRect(-0.8,-0.98,0.06,0.03);
          g.fillStyle='#161A2E'; kRR(g,-0.98,-1.08,0.22,0.26,0.03); g.fill(); g.strokeStyle=neon; g.lineWidth=0.02; kRR(g,-0.98,-1.08,0.22,0.26,0.03); g.stroke();
          g.save(); g.translate(-0.87,-0.95); g.scale(0.27,0.27); g.fillStyle=neon; ICON[['star','heart','bolt','bee'][v%4]](g); g.restore(); }}; },
      billboard:(v)=>{ const neon=['#FF6BD6','#5BE9FF','#FFD34A','#57FFC2'][v%4], ic=['bee','star','heart','bolt'][v%4], deep=['#3A1450','#0E2E52','#4A2A0E','#0E3E36'][v%4];
        return {bw:2.8,bh:2.55,foot:0.95,paint:g=>{ foot(g,1.0,0.22);
          g.strokeStyle='#30354C';
          for(const x of [-0.82,0.82]){ g.lineWidth=0.06; g.beginPath(); g.moveTo(x-0.08,0); g.lineTo(x-0.05,-1.12); g.moveTo(x+0.08,0); g.lineTo(x+0.05,-1.12); g.stroke();
            g.lineWidth=0.022; for(let y=0;y>-1.05;y-=0.22){ g.beginPath(); g.moveTo(x-0.075,y); g.lineTo(x+0.07,y-0.22); g.moveTo(x+0.075,y); g.lineTo(x-0.07,y-0.22); g.stroke(); } }
          g.fillStyle='#1A1D2E'; g.fillRect(-1.32,-2.47,2.64,1.32);
          const sc=g.createLinearGradient(0,-2.38,0,-1.24); sc.addColorStop(0,deep); sc.addColorStop(1,sh(neon,-0.55));
          g.fillStyle=sc; g.fillRect(-1.22,-2.38,2.44,1.14);
          g.save(); g.beginPath(); g.rect(-1.22,-2.38,2.44,1.14); g.clip(); g.translate(0,-1.81);
          g.fillStyle='rgba(255,255,255,.07)'; for(let i=0;i<12;i++){ g.beginPath(); g.moveTo(0,0); g.arc(0,0,2,i*Math.PI/6,i*Math.PI/6+Math.PI/12); g.closePath(); g.fill(); }
          g.globalAlpha=0.28; g.save(); g.scale(1.75,1.75); g.fillStyle=neon; ICON[ic](g); g.restore(); g.globalAlpha=1;
          g.save(); g.scale(1.3,1.3); g.fillStyle=neon; ICON[ic](g); g.restore();
          for(let i=0;i<14;i++){ const a=i*2.4, r=0.55+((i*37)%10)/14; dot(g,Math.cos(a)*r,Math.sin(a)*r*0.5,0.018,'rgba(255,255,255,.75)'); }
          g.restore();
          for(let i=0;i<=16;i++){ const x=-1.27+i*0.159; dot(g,x,-2.43,0.026,i%2?'#FFF6D8':neon); dot(g,x,-1.19,0.026,i%2?neon:'#FFF6D8'); }
          g.fillStyle='#2A2E44'; g.fillRect(-1.22,-1.15,2.44,0.05); g.strokeStyle='#3A4060'; g.lineWidth=0.014; g.beginPath(); g.moveTo(-1.22,-1.27); g.lineTo(1.22,-1.27); g.stroke();
          g.save(); g.globalCompositeOperation='lighter';
          for(const x of [-0.75,0,0.75]){ const cone=g.createLinearGradient(0,-1.16,0,-2.4); cone.addColorStop(0,'rgba(255,250,220,.22)'); cone.addColorStop(1,'rgba(255,250,220,0)');
            g.fillStyle=cone; g.beginPath(); g.moveTo(x-0.04,-1.16); g.lineTo(x-0.34,-2.38); g.lineTo(x+0.34,-2.38); g.lineTo(x+0.04,-1.16); g.closePath(); g.fill(); }
          g.restore();
          for(const x of [-0.75,0,0.75]){ g.fillStyle='#3A4060'; g.fillRect(x-0.05,-1.2,0.1,0.06); g.fillStyle='#FFF6D8'; g.fillRect(x-0.04,-1.21,0.08,0.015); } }}; },
      /* ===== OVER AND BESIDE THE ROAD (23 Dec 2026) — the landmarks a lap is remembered by =====
         `gate` is the start and finish: two towers and a chequered beam (the race draws its
         lamps itself, where every screen can see them). `span` crosses the road once a zone or so:
         a flower arch, a rock arch, a neon arch, a market gate. The camera rides 1.45 half-widths up,
         so nothing over the road may hang lower than 2.1. `stand` is the crowd at the line; `turn` is
         a chevron board on the outside of a big bend; `tuft` is the small ground detail that makes
         speed visible; `floater` lives in the sky. None carries a letter. */
      gate:()=>({bw:4.4,bh:3.4,foot:0.2,res:150,paint:g=>{
          for(const k of [-1,1]){ const x=k*1.74; g.fillStyle='rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(x,-0.01,0.34,0.05,0,0,7); g.fill();
            const tg=g.createLinearGradient(x-0.15,0,x+0.15,0); tg.addColorStop(0,'#FFFFFF'); tg.addColorStop(0.55,'#E4E6EF'); tg.addColorStop(1,'#A4ABC0');
            g.fillStyle=tg; g.fillRect(x-0.15,-2.7,0.3,2.7);
            g.fillStyle='#E2452F'; for(let i=0;i<4;i++) g.fillRect(x-0.15,-0.62-i*0.62,0.3,0.31);
            g.fillStyle='rgba(20,10,40,.18)'; g.fillRect(x+0.05,-2.7,0.1,2.7);
            g.fillStyle='#3A3358'; kRR(g,x-0.22,-0.18,0.44,0.18,0.03); g.fill();
            g.fillStyle='#5A5078'; g.fillRect(x-0.02,-3.38,0.04,0.42);
            g.fillStyle=k<0?'#F0B429':'#36B7A8'; g.beginPath(); g.moveTo(x+0.02,-3.38); g.quadraticCurveTo(x+0.2,-3.42,x+0.36,-3.3); g.quadraticCurveTo(x+0.2,-3.24,x+0.02,-3.2); g.closePath(); g.fill(); }
          const bt=-3.0; g.fillStyle='#2A2340'; kRR(g,-1.98,bt,3.96,0.62,0.07); g.fill();
          for(let r=0;r<2;r++) for(let c=0;c<30;c++){ g.fillStyle=(r+c)%2?'#FFFFFF':'#17131F'; g.fillRect(-1.95+c*0.13,bt+0.02+r*0.075,0.13,0.075); g.fillRect(-1.95+c*0.13,bt+0.45+r*0.075,0.13,0.075); }
          for(const x of [-1.5,-1.0,-0.5,0.5,1.0,1.5]){ g.fillStyle='#F0B429'; g.strokeStyle='#8A5B00'; g.lineWidth=0.02; g.beginPath(); for(let i=0;i<6;i++){ const a=Math.PI/6+i*Math.PI/3; g.lineTo(x+Math.cos(a)*0.115,bt+0.31+Math.sin(a)*0.115); } g.closePath(); g.fill(); g.stroke(); }
          g.save(); g.translate(0,bt+0.34); g.scale(0.62,0.62); ICON.bee(g); g.restore();
          for(const s of [-1,1]) for(let i=0;i<6;i++){ const t=(i+0.5)/6, x=s*(1.56-t*0.86), y=-2.38+Math.sin(t*Math.PI)*0.12; g.fillStyle=['#E2452F','#F0B429','#36B7A8','#6C8CFF'][i%4]; g.beginPath(); g.moveTo(x-0.065,y); g.lineTo(x+0.065,y); g.lineTo(x,y+0.15); g.closePath(); g.fill(); } }}),
      stand:(v)=>{ const R=rng(v*91+17); return {bw:3.7,bh:2.0,foot:1.75,res:110,paint:g=>{ foot(g,1.8,0.2);
          const skin=['#F2C9A0','#D9A066','#A86F42','#7A4B2C','#F6D7B8'], shirt=['#E2452F','#F0B429','#36B7A8','#6C8CFF','#C25BD0','#FFFFFF','#7BC169'];
          g.fillStyle='#4A4270'; g.fillRect(-1.7,-1.5,3.4,1.5);
          for(let r=4;r>=0;r--){ const y=-0.36-r*0.24; g.fillStyle=r%2?'#6A60A0':'#5C5290'; g.fillRect(-1.68,y,3.36,0.24);
            for(let i=0;i<15;i++){ if(R()<0.1) continue; const x=-1.56+i*0.223+(r%2)*0.1+(R()-0.5)*0.05, up=R()<0.3;
              g.fillStyle=shirt[Math.floor(R()*7)]; kRR(g,x-0.07,y-0.13,0.14,0.17,0.05); g.fill();
              if(up){ g.fillRect(x-0.1,y-0.3,0.035,0.2); g.fillRect(x+0.065,y-0.3,0.035,0.2); }
              dot(g,x,y-0.19,0.062,skin[Math.floor(R()*5)]); g.fillStyle=['#2B1D14','#4A2F1B','#151018','#8A5A2B'][Math.floor(R()*4)]; g.beginPath(); g.arc(x,y-0.2,0.064,Math.PI,0); g.fill(); } }
          g.fillStyle='#2A2340'; g.fillRect(-1.74,-0.36,3.48,0.36); for(let i=0;i<12;i++){ g.fillStyle=i%2?'#F0B429':'#FFF3D6'; g.beginPath(); for(let q=0;q<6;q++){ const a=Math.PI/6+q*Math.PI/3; g.lineTo(-1.58+i*0.288+Math.cos(a)*0.1,-0.18+Math.sin(a)*0.1); } g.closePath(); g.fill(); }
          g.fillStyle='#8C86A8'; for(const x of [-1.7,-0.57,0.53,1.64]) g.fillRect(x,-1.8,0.06,1.4);
          for(let i=0;i<14;i++){ g.fillStyle=i%2?'#FFFFFF':'#E2452F'; g.beginPath(); g.moveTo(-1.75+i*0.25,-1.98); g.lineTo(-1.5+i*0.25,-1.98); g.lineTo(-1.5+i*0.25,-1.74); g.arc(-1.625+i*0.25,-1.74,0.125,0,Math.PI); g.closePath(); g.fill(); } }}; },
      span:(v,world)=>({bw:4.7,bh:3.6,foot:0.35,res:130,paint:g=>{ const R=rng(v*57+23);
          const arch=(lw)=>{ g.lineWidth=lw; g.beginPath(); g.moveTo(-1.88,0); g.lineTo(-1.88,-1.75); g.bezierCurveTo(-1.88,-3.35,1.88,-3.35,1.88,-1.75); g.lineTo(1.88,0); g.stroke(); };
          const at=t=>{ if(t<0.25) return [-1.88,-1.75*t/0.25]; if(t>0.75) return [1.88,-1.75*(1-t)/0.25]; const q=(t-0.25)/0.5, m=1-q; return [m*m*m*-1.88+3*m*m*q*-1.88+3*m*q*q*1.88+q*q*q*1.88, m*m*m*-1.75+3*m*m*q*-3.35+3*m*q*q*-3.35+q*q*q*-1.75]; };
          for(const k of [-1,1]){ g.fillStyle='rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(k*1.88,-0.01,0.42,0.06,0,0,7); g.fill(); }
          if(world==='tree'){ g.strokeStyle='#6E4526'; arch(0.2); g.strokeStyle='#8E5E36'; arch(0.12);
            for(let i=0;i<150;i++){ const t=R(), p=at(t), r=0.09+R()*0.13; dot(g,p[0]+(R()-0.5)*0.28,p[1]+(R()-0.5)*0.28,r,['#3E8E46','#57A94F','#74C05E','#2F7A3E'][Math.floor(R()*4)]); }
            for(let i=0;i<90;i++){ const p=at(R()), x=p[0]+(R()-0.5)*0.42, y=p[1]+(R()-0.5)*0.42, c=['#FF8FB3','#FFD34A','#FFFFFF','#C08BFF'][Math.floor(R()*4)]; for(let q=0;q<5;q++){ const a=q*1.2566; dot(g,x+Math.cos(a)*0.032,y+Math.sin(a)*0.032,0.026,c); } dot(g,x,y,0.02,'#F0A020'); } }
          else if(world==='cactus'){ const o=[], N=26; for(let i=0;i<=N;i++){ const t=i/N, p=at(t), nx=p[0]*1.0, out=0.34+R()*0.16; const a=t<0.25?Math.PI:t>0.75?0:Math.atan2(p[1]+1.2,p[0]); o.push([nx+Math.cos(a)*out,p[1]+Math.sin(a)*out]); }
            g.beginPath(); g.moveTo(-2.32,0); o.forEach(p=>g.lineTo(p[0],Math.min(0,p[1]))); g.lineTo(2.32,0); g.lineTo(1.62,0); g.lineTo(1.6,-1.5); g.bezierCurveTo(1.5,-2.62,-1.5,-2.7,-1.6,-1.5); g.lineTo(-1.64,0); g.closePath();
            const gr=g.createLinearGradient(-2.2,-3.3,2.2,0); gr.addColorStop(0,'#E08A57'); gr.addColorStop(0.5,'#BE5F3C'); gr.addColorStop(1,'#7E3826'); g.fillStyle=gr; g.fill();
            g.save(); g.clip(); for(let y=-0.2;y>-3.5;y-=0.24){ g.strokeStyle='rgba(90,30,20,.28)'; g.lineWidth=0.05; g.beginPath(); g.moveTo(-2.4,y+R()*0.08); g.quadraticCurveTo(0,y-0.12+R()*0.1,2.4,y+R()*0.08); g.stroke(); g.strokeStyle='rgba(255,214,160,.22)'; g.lineWidth=0.025; g.beginPath(); g.moveTo(-2.4,y-0.05); g.quadraticCurveTo(0,y-0.18,2.4,y-0.05); g.stroke(); } g.restore();
            g.strokeStyle='rgba(70,24,16,.5)'; g.lineWidth=0.03; g.stroke(); }
          else if(world==='building'){ g.strokeStyle='#20253C'; arch(0.34); g.strokeStyle='#39415F'; arch(0.24);
            g.save(); g.shadowColor='#FF5BD0'; g.shadowBlur=22; g.strokeStyle='#FF7ADB'; arch(0.055); g.restore();
            g.save(); g.shadowColor='#49E6FF'; g.shadowBlur=16; for(let i=0;i<=30;i++){ const p=at(i/30); dot(g,p[0]*0.955,p[1]*0.965+0.02,0.035,i%2?'#BDF6FF':'#49E6FF'); } g.restore();
            g.save(); g.translate(0,-3.05); g.shadowColor='#FFD34A'; g.shadowBlur=24; g.fillStyle='#FFE27A'; g.scale(1.1,1.1); ICON.star(g); g.restore(); }
          else { const sg=g.createLinearGradient(0,-3.3,0,0); sg.addColorStop(0,'#F0CF9A'); sg.addColorStop(1,'#C08F55');
            g.beginPath(); g.moveTo(-2.24,0); g.lineTo(-2.24,-2.98); g.lineTo(2.24,-2.98); g.lineTo(2.24,0); g.lineTo(1.6,0); g.lineTo(1.6,-1.45); g.quadraticCurveTo(1.5,-2.35,0,-2.72); g.quadraticCurveTo(-1.5,-2.35,-1.6,-1.45); g.lineTo(-1.6,0); g.closePath(); g.fillStyle=sg; g.fill();
            g.strokeStyle='#A8743C'; g.lineWidth=0.03; g.stroke();
            for(let i=0;i<22;i++){ g.fillStyle=i%2?'#2E8E8A':'#E8B23A'; g.beginPath(); g.moveTo(-2.2+i*0.2,-2.92); g.lineTo(-2.0+i*0.2,-2.92); g.lineTo(-2.1+i*0.2,-2.78); g.closePath(); g.fill(); }
            for(const x of [-1.92,1.92]){ g.fillStyle='#2E8E8A'; g.beginPath(); g.moveTo(x-0.26,-2.98); g.quadraticCurveTo(x-0.34,-3.3,x,-3.52); g.quadraticCurveTo(x+0.34,-3.3,x+0.26,-2.98); g.closePath(); g.fill(); g.fillStyle='rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(x-0.1,-3.2,0.05,0.12,0.4,0,7); g.fill(); dot(g,x,-3.54,0.035,'#E8B23A');
              for(let y=-0.35;y>-2.6;y-=0.55){ g.fillStyle='rgba(120,74,30,.55)'; kRR(g,x-0.1,y-0.3,0.2,0.3,0.1); g.fill(); } }
            for(let i=0;i<7;i++){ const x=-1.2+i*0.4, y=-2.3+Math.abs(x)*0.42-0.1, c=['#E2522F','#F2B630','#2FA39A','#C94F6D'][i%4]; g.strokeStyle='#6B4426'; g.lineWidth=0.012; g.beginPath(); g.moveTo(x,y-0.12); g.lineTo(x,y); g.stroke();
              const gl=g.createRadialGradient(x,y+0.09,0.01,x,y+0.09,0.17); gl.addColorStop(0,'rgba(255,226,140,.6)'); gl.addColorStop(1,'rgba(255,226,140,0)'); g.fillStyle=gl; g.beginPath(); g.arc(x,y+0.09,0.17,0,7); g.fill(); g.fillStyle=c; g.beginPath(); g.ellipse(x,y+0.09,0.07,0.095,0,0,7); g.fill(); } } }}),
      turn:(v)=>({bw:1.0,bh:0.86,foot:0.3,res:110,paint:g=>{ foot(g,0.34,0.2); g.scale(v?1:-1,1);
          g.fillStyle='#6A6478'; g.fillRect(-0.32,-0.5,0.05,0.5); g.fillRect(0.27,-0.5,0.05,0.5);
          g.fillStyle='#FFFFFF'; kRR(g,-0.48,-0.84,0.96,0.46,0.05); g.fill(); g.fillStyle='#D93A2B'; kRR(g,-0.45,-0.81,0.9,0.4,0.035); g.fill();
          g.fillStyle='#FFFFFF'; for(const x of [-0.3,0,0.3]){ g.beginPath(); g.moveTo(x-0.12,-0.77); g.lineTo(x-0.02,-0.77); g.lineTo(x+0.12,-0.61); g.lineTo(x-0.02,-0.45); g.lineTo(x-0.12,-0.45); g.lineTo(x+0.02,-0.61); g.closePath(); g.fill(); }
          g.fillStyle='rgba(255,255,255,.16)'; g.fillRect(-0.45,-0.81,0.9,0.1); }}),
      tuft:(v,world)=>{ const R=rng(v*13+3); return {bw:0.42,bh:0.2,foot:0.1,res:110,paint:g=>{
          if(world==='tree'){ for(let i=0;i<9;i++){ const x=-0.14+i*0.035, h=0.08+R()*0.09, b=(R()-0.5)*0.08; g.strokeStyle=['#4E9A45','#5FAE50','#8CCB6E'][i%3]; g.lineWidth=0.016; g.beginPath(); g.moveTo(x,0); g.quadraticCurveTo(x+b*0.3,-h*0.6,x+b,-h); g.stroke(); } if(v%2) for(let i=0;i<3;i++) dot(g,-0.1+i*0.1,-0.1-R()*0.05,0.022,['#FFFFFF','#FFD34A','#FF9DBB'][i]); }
          else if(world==='building'){ g.fillStyle='rgba(120,150,230,.35)'; g.beginPath(); g.ellipse(0,-0.03,0.18,0.03,0,0,7); g.fill(); dot(g,0,-0.045,0.03,v%2?'#7FE7FF':'#FF9BE2'); }
          else { for(let i=0;i<4;i++){ const x=-0.13+i*0.085, r=0.022+R()*0.03; g.fillStyle=world==='bazaar'?['#B08A58','#C9A470'][i%2]:['#8E4F31','#A9623C'][i%2]; g.beginPath(); g.ellipse(x,-r*0.6,r,r*0.7,0,0,7); g.fill(); g.fillStyle='rgba(255,235,200,.35)'; g.beginPath(); g.ellipse(x-r*0.3,-r,r*0.4,r*0.2,0,0,7); g.fill(); } if(v%2){ g.strokeStyle='#B7954A'; g.lineWidth=0.014; for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(0.1+i*0.012,0); g.lineTo(0.06+i*0.03,-0.1-R()*0.05); g.stroke(); } } } }}; },
      floater:(v,world)=>({bw:1.1,bh:1.5,foot:0,res:110,paint:g=>{
          if(world==='building'){ g.fillStyle='#39406A'; g.beginPath(); g.ellipse(0,-0.75,0.5,0.2,0,0,7); g.fill(); g.fillStyle='#FF7ADB'; g.fillRect(-0.4,-0.78,0.8,0.05); g.fillStyle='#2A3052'; kRR(g,-0.14,-0.57,0.28,0.1,0.04); g.fill(); g.beginPath(); g.moveTo(0.4,-0.8); g.lineTo(0.55,-0.98); g.lineTo(0.55,-0.54); g.lineTo(0.4,-0.7); g.closePath(); g.fill(); for(let i=0;i<4;i++) dot(g,-0.09+i*0.06,-0.52,0.016,'#FFE9A8'); }
          else if(world==='bazaar'){ const c=v%2?['#E2522F','#F2B630']:['#2FA39A','#FFF3DC']; g.fillStyle=c[0]; g.beginPath(); g.moveTo(0,-1.4); g.lineTo(0.3,-1.02); g.lineTo(0,-0.55); g.lineTo(-0.3,-1.02); g.closePath(); g.fill(); g.fillStyle=c[1]; g.beginPath(); g.moveTo(0,-1.4); g.lineTo(0.3,-1.02); g.lineTo(0,-1.02); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0,-0.55); g.lineTo(-0.3,-1.02); g.lineTo(0,-1.02); g.closePath(); g.fill(); g.strokeStyle=c[0]; g.lineWidth=0.02; g.beginPath(); g.moveTo(0,-0.55); g.bezierCurveTo(0.16,-0.4,-0.16,-0.25,0.04,-0.05); g.stroke(); }
          else if(world==='cactus'){ g.strokeStyle='rgba(70,30,40,.75)'; g.lineWidth=0.05; g.beginPath(); g.moveTo(-0.45,-0.9); g.quadraticCurveTo(-0.2,-1.12,0,-0.86); g.quadraticCurveTo(0.2,-1.12,0.45,-0.9); g.stroke(); }
          else { const c=v%2?['#FF8A5C','#FFE08A']:['#6C8CFF','#FFFFFF']; g.save(); g.beginPath(); g.moveTo(-0.1,-0.42); g.bezierCurveTo(-0.62,-0.85,-0.5,-1.46,0,-1.46); g.bezierCurveTo(0.5,-1.46,0.62,-0.85,0.1,-0.42); g.closePath(); g.clip(); for(let i=0;i<7;i++){ g.fillStyle=c[i%2]; g.fillRect(-0.56+i*0.16,-1.5,0.16,1.2); } const hl=g.createRadialGradient(-0.18,-1.15,0.05,0,-0.95,0.6); hl.addColorStop(0,'rgba(255,255,255,.55)'); hl.addColorStop(0.5,'rgba(255,255,255,0)'); hl.addColorStop(1,'rgba(40,20,60,.25)'); g.fillStyle=hl; g.fillRect(-0.7,-1.5,1.4,1.2); g.restore();
            g.strokeStyle='#7A5536'; g.lineWidth=0.014; g.beginPath(); g.moveTo(-0.09,-0.42); g.lineTo(-0.07,-0.2); g.moveTo(0.09,-0.42); g.lineTo(0.07,-0.2); g.stroke(); g.fillStyle='#A06A3C'; kRR(g,-0.09,-0.2,0.18,0.15,0.03); g.fill(); } }}),
      };
    const _tex=new Map();
    function tex(kind,v,world){ const key=kind+'|'+v+'|'+world; let t=_tex.get(key); if(t) return t;
      const d=P[kind](v,world), res=d.res||RES, c=document.createElement('canvas');
      c.width=Math.max(2,Math.ceil(d.bw*res)); c.height=Math.max(2,Math.ceil(d.bh*res));
      const g=c.getContext('2d'); g.setTransform(res,0,0,res,c.width/2,c.height); g.lineCap='round'; g.lineJoin='round'; d.paint(g);
      t={cv:c,bw:d.bw,bh:d.bh,foot:d.foot}; _tex.set(key,t); return t; }
    const box=(kind,v,world)=>{ const d=P[kind](v,world); return {bw:d.bw,bh:d.bh,foot:d.foot}; };
    const _mip=new WeakMap(), _fog=new WeakMap();
    function mipOf(src,level){ let m=_mip.get(src); if(!m){ m=[src]; _mip.set(src,m); }
      for(let l=m.length;l<=level;l++){ const p=m[l-1], c=document.createElement('canvas'); c.width=Math.max(1,p.width>>1); c.height=Math.max(1,p.height>>1);
        const g=c.getContext('2d'); g.imageSmoothingQuality='high'; g.drawImage(p,0,0,c.width,c.height); m.push(c); }
      return m[level]; }
    function tinted(src,rgb,a){ let m=_fog.get(src); if(!m){ m=new Map(); _fog.set(src,m); } const key=rgb+'|'+a; let c=m.get(key); if(c) return c;
      c=document.createElement('canvas'); c.width=src.width; c.height=src.height; const g=c.getContext('2d'); g.drawImage(src,0,0);
      g.globalCompositeOperation='source-atop'; g.fillStyle='rgba('+rgb+','+a+')'; g.fillRect(0,0,c.width,c.height); m.set(key,c); return c; }
    /* ONE drawImage per prop at any distance: the copy pre-shrunk to about its drawn size,
       already tinted to the nearest of 16 fog steps. Near props used to lay their fog on as a
       second full-size silhouette — on the biggest images on screen that doubled the fill, and
       measured, it was ~6ms a frame in the city. The very nearest (fog < 0.05) take none. */
    function blit(c,src,x,y,w,h,fog,rgb){ if(!src||w<0.5) return;
      const ratio=src.width/Math.max(1,w), lv=ratio<2?0:ratio<4?1:ratio<8?2:3, m=lv?mipOf(src,lv):src;
      const b=fog<0.05?0:Math.max(1,Math.round(fog*16));
      try{ c.drawImage(b?tinted(m,rgb,(b/16).toFixed(4)):m,x,y,w,h); }catch(e){} }
    return { tex, box, blit, kinds:Object.keys(P) };
  })();

  /* ===== THE ZONES OF EACH WORLD =====
     A lap is a run of zones, one per track sector (~150-190 bands), in a shuffled cycle
     so the same zone never follows itself. A zone sets the ground tint, the props and
     their spacing (`gap` in bands, alternating sides at random), an optional landmark
     (`once`, at that fraction of the zone), a strip that runs along the road (fence,
     railing) and water (one side: a lakeshore; both: a bridge). `dense` marks the zones that
     are crowded ON PURPOSE — a canyon pass is walled with rock, a street with buildings —
     and only those may exceed the audit's density cap. `off` is
     the distance from the road's centre line in half-widths; every prop's footprint
     stands clear of the verge, which ends at 1.42. tests/gp-world.cjs audits all of it. */
  const GP_ZONES={
    tree:{ list:['orchard','farm','flowers','lake'], water:['#5AAEE0','#52A4D6'], z:{
      orchard:{grass:['#7AC46A','#71B862'], props:[{k:'tree',gap:[28,48],off:[2.0,3.3],group:[1,3]},{k:'bush',gap:[24,40],off:[1.8,2.9]}]},
      farm:{grass:['#A9C35C','#9FB954'], verge:'#B9A06A', strip:'fence', props:[{k:'haybale',gap:[20,34],off:[2.2,3.6],group:[1,2]},{k:'barn',once:0.5,off:[3.7,4.3]},{k:'tree',gap:[55,85],off:[2.6,3.8]}]},
      flowers:{grass:['#76CA6E','#6CBE66'], props:[{k:'flowers',gap:[10,16],off:[1.9,3.6]},{k:'bush',gap:[26,42],off:[1.8,2.8]},{k:'windmill',once:0.55,off:[4.6,5.4]}]},
      lake:{grass:['#7AC46A','#71B862'], verge:'#D8C996', water:'one', props:[{k:'reeds',gap:[8,14],off:[1.75,2.1],side:'water'},{k:'tree',gap:[30,50],off:[2.1,3.2],side:'dry'},{k:'bush',gap:[24,38],off:[1.8,2.6],side:'dry'}]} }},
    cactus:{ list:['cacti','boulders','canyon','ranch'], z:{
      cacti:{props:[{k:'cactus',gap:[32,54],off:[1.95,3.4],group:[1,2]},{k:'rock',gap:[22,36],off:[1.8,2.8]},{k:'bush',gap:[20,32],off:[1.8,3.0]}]},
      boulders:{grass:['#C27845','#B87040'], props:[{k:'boulders',gap:[32,52],off:[2.3,3.4]},{k:'rock',gap:[14,24],off:[1.8,3.0]},{k:'deadtree',gap:[46,74],off:[2.2,3.2]}]},
      canyon:{dense:1, grass:['#A65C3E','#9C543A'], verge:'#A0603F', props:[{k:'formation',gap:[7,12],off:[2.2,3.0]},{k:'rock',gap:[12,20],off:[1.8,2.4]}]},
      ranch:{grass:['#D79B5C','#CC9154'], props:[{k:'watertower',once:0.35,off:[3.4,4.0]},{k:'signpost',once:0.7,off:[1.75,1.8]},{k:'butte',once:0.5,off:[8,10]},{k:'bush',gap:[24,38],off:[1.8,3.2]},{k:'cactus',gap:[54,84],off:[2.2,3.4]}]} }},
    building:{ list:['downtown','avenue','park','bridge'], water:['#1F3D6B','#1C3863'], z:{
      downtown:{dense:1, lamps:1, props:[{k:'tower',gap:[8,13],off:[3.0,4.4]}]},
      avenue:{dense:1, lamps:1, props:[{k:'shop',gap:[7,11],off:[2.4,2.9]},{k:'billboard',gap:[40,62],off:[3.5,3.9]},{k:'tower',gap:[18,28],off:[4.4,5.4]}]},
      park:{grass:['#2F5A3E','#2A5238'], lamps:1, props:[{k:'parktree',gap:[18,28],off:[2.0,3.0],group:[1,2]},{k:'hedge',gap:[24,36],off:[1.8,2.4]}]},
      bridge:{water:'both', verge:'#4A5068', strip:'rail', lamps:1, props:[]} }},
    /* the market street: a souk of stalls (dense on purpose, like the city's avenue), a lantern
       walk, the sandstone gates, and an open square of palms */
    bazaar:{ list:['souk','lanterns','gates','square'], z:{
      souk:{dense:1, grass:['#D9B07A','#CFA670'], verge:'#E2C79A', props:[{k:'stall',gap:[9,14],off:[2.3,2.8]},{k:'sacks',gap:[16,26],off:[1.9,2.1]}]},
      lanterns:{grass:['#D6AA72','#CCA068'], lanterns:1, props:[{k:'rugs',gap:[40,60],off:[2.1,2.6]},{k:'palm',gap:[50,80],off:[2.4,3.4]}]},
      gates:{grass:['#DDB47C','#D3AA72'], props:[{k:'arch',gap:[36,54],off:[2.6,3.0]},{k:'palm',gap:[32,50],off:[1.9,2.8],group:[1,2]},{k:'sacks',gap:[26,40],off:[1.9,2.4]}]},
      square:{grass:['#E0BC86','#D6B27C'], verge:'#EBD3A8', props:[{k:'palm',gap:[28,46],off:[1.9,3.2],group:[1,2]},{k:'stall',gap:[44,70],off:[2.3,3.0]},{k:'arch',once:0.5,off:[3.0,3.4]}]} }} };
  /* how far up the road each kind is still drawn (bands); small things stop sooner */
  const GP_FAR={stall:600,sacks:350,lantern:400,arch:1300,palm:800,rugs:450,formation:1300,shop:600,bush:350,flowers:300,reeds:300,haybale:420,rock:380,hedge:350,signpost:420,lamp:320,tree:800,parktree:700,cactus:800,boulders:700,deadtree:700,billboard:900,tower:1100,barn:1500,windmill:1600,watertower:1500,butte:1800};
  const GP_VAR={stall:4,sacks:3,lantern:6,arch:3,palm:6,rugs:3,formation:4,shop:4,bush:4,flowers:3,haybale:3,barn:2,windmill:1,reeds:3,cactus:6,rock:4,boulders:3,deadtree:3,butte:1,watertower:1,signpost:2,tower:6,lamp:2,billboard:4,hedge:1,tree:2,parktree:2};

  /* ===== PHONES RACE EITHER WAY UP (4 Oct, owner: the race must play upright) =====
     1 Oct made a phone race SIDEWAYS only: held upright it showed "Turn your phone sideways"
     and would not start. The owner reversed that — a child holding the phone the way they
     always hold it gets a race. So a phone (a touch screen whose short side is under 560px;
     tablets and desktops are untouched) has TWO layouts and switches between them live:
       sideways  the 2:1 canvas, full height, a thumb gutter either side (unchanged);
       upright   the road takes the top ~60% at the full width, the HUD floats over its
                 sky, and every control lives in the thumb zone BELOW it — Steer Left,
                 Brake, Steer Right, the power-up slot over the brake. Nothing is on the road.
     Turning the phone mid-race re-lays the same race out (canvas, horizon, controls) and
     lets go of every input; nothing restarts and nothing pauses. */
  const gpPhone=()=>{ try{ return matchMedia('(pointer:coarse)').matches && Math.min(innerWidth,innerHeight)<560; }catch(e){ return false; } };
  const gpUpright=()=>innerHeight>innerWidth;

  /* ===== BEE GRAND PRIX — THE RULES THAT ARE NOT THE ROAD (games spec §2, 4 Oct 2026) =====
     "A great kart race first. Spelling is the fuel." Everything here is a TABLE, and nothing in
     it rolls a die (FAMILY-STANDARD: nothing random in a reward): the grade is a clock, the
     power-up is your place in the race, the combo is a count. tests/gp-rules.cjs reads these
     through window.SB_GP and greps them for Math.random (GP4, GP5). */
  const GP_SEED=s=>{ let h=2166136261; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };
  /* one seeded stream per track: the same track, hazards and boxes every time you race it, which
     is what makes a ghost of your best lap mean anything */
  const gpRng=seed=>{ let s=seed>>>0; return ()=>{ s=s+0x6D2B79F5|0; let t=Math.imul(s^s>>>15,1|s); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
  /* SPELLING QUALITY. Clean = right inside par (1.2s + 0.45s a letter; Calm mode gives half as
     long again), Right = right but slower, Miss = wrong. There is one try at a box. */
  const GP_PAR=(letters,calm)=>(1.2+0.45*letters)*(calm?1.5:1);
  function gpGrade(ok,secs,letters,calm){ return !ok?'miss':(secs<=GP_PAR(letters,calm)?'clean':'right'); }
  /* WHICH POWER-UP: your place when you hit the box. The leader gets a Shield, the back of the
     field gets speed, and a racer more than a quarter of a lap behind the leader in last gets the
     honey that slows everyone ahead. Clean is full strength, Right is standard (§2.4). */
  const GP_TABLE=['shield','oil','gust','turbo','rocket'];
  const GP_STR={ shield:{full:{t:10},std:{t:6}}, oil:{full:{t:2.8},std:{t:1.8}}, gust:{full:{t:2.0},std:{t:1.3}},
    turbo:{full:{mul:1.45,t:4},std:{mul:1.3,t:3}}, rocket:{full:{mul:1.75,t:2.6},std:{mul:1.5,t:2}}, honey:{full:{t:2.8},std:{t:1.8}} };
  function gpPowerFor(place,field,behindLap){ if(place>=field && behindLap>0.25) return 'honey';
    return GP_TABLE[Math.min(GP_TABLE.length,Math.max(1,place|0))-1]; }
  const GP_COMBO=3;                  // three Clean in a row: a free Turbo (standard strength)
  /* THE STARS ARE WON BY WORDS AS WELL AS PLACE (road to 4.5, P1.21, rubric G4 — "learning IS the mechanic").
     A race used to give stars by place alone, so a child who spelled 0 of 6 box words and drove well took the
     flag with three. Now a race's stars are the LOWER of what the place earns (1st 3 · 2nd 2 · 3rd 1) and what
     the words earn: every box word right (90%+) 3, 60%+ 2, 30%+ 1, below that — or no box met — none. So 0/6
     (and 1/6) can never earn a star, at any place; 6/6 in 2nd is two. tests/gp-rules.cjs runs it from here. */
  function gpStars(place,right,met){ const ps=place===1?3:place===2?2:place===3?1:0;
    const p=met>0?right/met:0, ws=p>=0.9?3:p>=0.6?2:p>=0.3?1:0; return Math.min(ps,ws); }
  /* THE CAST IS THE MOCK BEE'S (mockbee.js BOTS) — one hall of rivals across both flagships.
     A rival never wears the child's own face: `alt` stands in, exactly as faceOf() does there.
     pw is how often they turn a box into a power-up (deterministic: every 1/pw boxes, never a
     dice roll); their pace is their place on the grid (GP_GRID order, the engine's spread). */
  const GP_CAST={
    pixel:{name:'Pip',alt:'germy',pw:0.60,kart:'kart-rocket',col:'#E5484D'},  koi:{name:'Nova',alt:'luna',pw:0.75,kart:'kart',col:'#3B93D6'},
    beaker:{name:'Rafi',alt:'atom',pw:0.75,kart:'kart-buggy',col:'#2FB98A'},   snowfox:{name:'Suki',alt:'wisp',pw:0.83,kart:'kart-cruiser',col:'#8B63D6'},
    comet:{name:'Dax',alt:'rocket',pw:0.68,kart:'kart-red',col:'#F0803C'},       astro:{name:'Mira',alt:'saturn',pw:0.90,kart:'kart-rocket',col:'#EC6BB0'},
    scopey:{name:'Theo',alt:'robo',pw:0.95,kart:'kart',col:'#5A6B8C'},        melody:{name:'Ines',alt:'fae',pw:0.90,kart:'kart-cruiser',col:'#C9A227'},
    samurai:{name:'Kwame',alt:'ninja',pw:0.90,kart:'kart-red',col:'#2E86D1'},    goldlegend:{name:'Vesper',alt:'crystal',pw:0.95,kart:'kart-buggy',col:'#B8860B'} };
  const GP_GRID={easy:['pixel','koi','beaker'], medium:['comet','astro','snowfox','scopey'], hard:['samurai','melody','astro','comet'], champ:['goldlegend','samurai','melody','astro']};
  /* THE CUP: four races in one sitting, each track's box words from one origin family (they are
     the families Word Forge builds on). The fourth track is ONE entry here — the owner chose the
     Bazaar (4 Oct). */
  const GP_CUP=[
    {scene:'meadow', origin:'english', label:'English words', re:/english|germanic|norse/i},
    {scene:'sunset', origin:'greek',   label:'Greek roots',   re:/greek/i},
    {scene:'city',   origin:'latin',   label:'Latin roots',   re:/latin/i},
    {scene:'bazaar', origin:'french',  label:'French words',  re:/french|anglo-norman/i} ];
  const GP_CUP_PTS=[10,8,6,4,2];
  const GP_TRACK_NAME={meadow:'Sunny Meadow',sunset:'Sunset Canyon',city:'Neon City',bazaar:'Spice Bazaar'};
  /* THE GARAGE: what the child races in. The paints and trails are rows of the Shop's ONE price table (app3.js
     SHOP_ITEMS, read here through window.SB_SHOP; road to 4.5, P3.19/P3.20): they are BOUGHT in the Shop's Grand Prix
     tab, through the family wallet, and WORN here. The garage prints no price (T3: no price on a child's screen outside
     the Shop) — a paint not yet owned says where it is, and one button opens the Shop. Three trails still open with a
     named learning milestone. A paint and a trail are looks: the race reads them only to draw (PAINT, TRAILC — never
     the physics). Nothing random. */
  const gpShop=k=>{ try{ return window.SB_SHOP.items.filter(x=>x.k===k).map(x=>({id:x.id,n:x.name,col:x.col,price:x.price,ms:x.ms})); }catch(e){ return []; } };
  const GP_PAINTS=gpShop('kart'), GP_TRAILS=gpShop('trail');
  const gpKid=()=>{ try{ return (typeof active==='function'&&active())||null; }catch(e){ return null; } };
  const gpGar=c=>{ c=c||gpKid()||{}; const g=c.gpGar||(c.gpGar={own:{paint:['factory'],trail:['dust']},paint:'factory',trail:'dust'}); return g; };
  const gpStat=c=>{ c=c||gpKid()||{}; return c.gpStat||(c.gpStat={right:0,clean:0,cups:0,races:0}); };
  const gpMsMet=(ms,c)=>!!ms && (gpStat(c)[ms.k]||0)>=ms.n;
  /* one rule for "is it yours": the Shop's (shopOwns) — a free row is everyone's, a milestone row opens with its milestone */
  function gpOwns(kind,id,c){ try{ const S=window.SB_SHOP, it=S.by[(kind==='paint'?'kart':'trail')+':'+id]; return !!it&&S.owns(c||gpKid()||{},it); }catch(e){ return false; } }
  /* the garage, drawn into `host` (the arcade start menu): buttons, so Tab/Enter work as well as a tap */
  function gpGarage(host,onClose){
    const c=gpKid(); if(!c||!host) return; const G=gpGar(c);
    const el=document.createElement('div'); el.className='gp-gar'; el.setAttribute('role','dialog'); el.setAttribute('aria-label','Garage');
    const row=(kind,it)=>{ const own=gpOwns(kind,it.id,c), on=G[kind]===it.id;
      const sw=kind==='paint'?'<i class="gp-sw" style="background:'+(it.col||'linear-gradient(135deg,#ddd,#999)')+'"></i>'
        :'<i class="gp-sw gp-sw-t" style="background:'+(it.col==='rainbow'?'linear-gradient(90deg,#f66,#fd5,#6d6,#6cf,#c8f)':'rgb('+it.col+')')+'"></i>';
      const act=on?'<span class="gp-gar-on">In use</span>'
        :own?'<button class="gp-gar-b" data-gp-use="'+kind+'|'+it.id+'">Use</button>'
        :it.ms?'<span class="gp-gar-ms">'+esc2(it.ms.txt)+'</span>'
        :'<span class="gp-gar-ms gp-gar-shop">In the Shop</span>';
      return '<div class="gp-gar-row'+(on?' on':'')+'">'+sw+'<b>'+esc2(it.n)+'</b>'+act+'</div>'; };
    const draw=()=>{ el.innerHTML='<div class="gp-gar-card"><div class="gp-gar-h"><b>Garage</b>'+
      '<button class="gp-gar-x" data-gp-x="1" aria-label="Close the garage">'+SGUI.chev(-1)+'</button></div>'+
      '<div class="gp-gar-sec">Paint</div>'+GP_PAINTS.map(p=>row('paint',p)).join('')+
      '<div class="gp-gar-sec">Trail</div>'+GP_TRAILS.map(t=>row('trail',t)).join('')+
      '<button class="gp-gar-b gp-gar-go" data-gp-shop="1">More paint and trails in the Shop</button></div>'; };
    const close=()=>{ removeEventListener('keydown',kd,true); el.remove(); if(onClose) onClose(); };
    const kd=e=>{ if(e.key==='Escape'){ e.stopPropagation(); e.preventDefault(); close(); } };
    el.onclick=e=>{ const x=e.target.closest('[data-gp-x]'); if(x){ close(); return; }
      const u=e.target.closest('[data-gp-use]'); if(u){ const [k,id]=u.dataset.gpUse.split('|'); if(gpOwns(k,id,c)){ G[k]=id; try{ save(); }catch(_){} draw(); } return; }
      /* the Shop is the one place coins are spent: leave the race's menu for its Grand Prix tab */
      const sh=e.target.closest('[data-gp-shop]'); if(sh){ close(); try{ arcadeClose(); }catch(_){} try{ app.openShop('race'); }catch(_){} } };
    addEventListener('keydown',kd,true); draw(); host.appendChild(el);
    try{ const f=el.querySelector('button'); if(f) f.focus(); }catch(e){}
    return { close }; }
  W().SB_GP={ grade:gpGrade, par:GP_PAR, powerFor:gpPowerFor, STR:GP_STR, TABLE:GP_TABLE, COMBO:GP_COMBO, CAST:GP_CAST, GRID:GP_GRID,
    CUP:GP_CUP, CUP_PTS:GP_CUP_PTS, PAINTS:GP_PAINTS, TRAILS:GP_TRAILS, owns:gpOwns, garage:gpGarage, trackName:GP_TRACK_NAME };

  /* THE BOX WORDS: one door — nextWords(child, n, {purpose:'gate'}), kid-safe, inside the level
     window of the Grand Prix's word level (key 'beeGrandPrix'), no repeat in the 150-word window.
     The Cup asks for its track's origin family, one tier up if the level is short of it (§1.1:
     an eight-year-old's band holds few Greek words, and a Greek track of English words is not
     one). `avoid` keeps a Cup from repeating a word across its four races. */
  function gpDrawWords(n,org,avoid){ const out=[], seen=new Set(avoid||[]), c=gpKid();
    const ks=w=>{ try{ return typeof window.kidSafe==='function'?!!window.kidSafe(w):(typeof safeWord==='function'?safeWord(w):true); }catch(e){ return true; } };
    const take=w=>{ if(!w||!w.w||!/^[a-z]+$/i.test(w.w)||w.w.length<3||!ks(w)) return; const k=String(w.w).toLowerCase(); if(seen.has(k)) return; seen.add(k); out.push(w); };
    const ask=(o)=>{ try{ (window.nextWords(c,n+seen.size+4,Object.assign({purpose:'gate',key:'beeGrandPrix'},o))||[]).forEach(w=>{ if(out.length<n) take(w); }); }catch(e){} };
    if(typeof window.nextWords==='function'){ if(org){ ask({origin:org.re}); if(out.length<n) ask({origin:org.re,tier:1}); } ask({}); }
    else pool(n*2).forEach(w=>{ if(out.length<n) take(w); });   /* only before the foundations load */
    try{ voiceReady(out); }catch(e){} return out; }
  W().SB_GP.drawWords=gpDrawWords;
  let gpKill=null;                     // stops the race that is running now (see the engine's return)
  /* A MISS HOLDS (§2.4, GP8): the engine kit's miss card — the child's letters against the word,
     the differing ones marked, the word said again, a note that matches the error — over the
     race until Continue (Enter or a tap). sgLoop holds while it is up. */
  function gpMiss(el,w,typed,cont){ if(!el) return cont(); el.style.display='grid';
    SGUI.miss(el,w,typed,{head:'No power-up this time. Here is the word.',onContinue:()=>{ el.style.display='none'; el.innerHTML=''; cont(); }}); }

  function beeGrandPrix(host, opts, done){
    /* THE LAYOUT IS MEASURED, AND MEASURED AGAIN WHEN THE PHONE TURNS (gpLayout).
       Desktop and tablet: the canvas fills the play area and the steer/hold controls are
       overlaid on it, as they always were. A phone sideways: the HUD floats over the sky,
       the arcade bar is a thin strip, and the canvas takes the full height with a GUT-wide
       gutter each side for the thumbs. A phone upright: the canvas is the full width and
       PORT_FR of the play area's height, and the rest (CTL) is the thumb zone the controls
       sit in. Either way no control ever sits on the road. */
    let LAND=false, PORT=false, GUT=0, Wd=0, Ht=0, CTL=0, horizonY=0;
    const PORT_FR=0.62, CTL_MIN=210;
    function gpMeasure(){
      const ph=gpPhone(); LAND=ph&&!gpUpright(); PORT=ph&&gpUpright(); GUT=LAND?96:0;
      host.classList.toggle('sg-land',LAND); host.classList.toggle('sg-port',PORT);   // the arcade bar's height depends on it
      const top0=(()=>{ try{ return Math.max(0,host.getBoundingClientRect().top); }catch(e){ return 0; } })();
      if(LAND){ Ht=Math.max(200,Math.round(innerHeight-top0-4)); Wd=Math.max(320,Math.min(innerWidth-2*GUT,Math.round(Ht*2.05))); CTL=0; }
      else if(PORT){ const avail=Math.max(CTL_MIN+260,Math.round(innerHeight-top0)); Wd=Math.min(innerWidth,host.clientWidth||innerWidth);
        Ht=Math.max(260,Math.min(avail-CTL_MIN,Math.round(avail*PORT_FR))); CTL=avail-Ht; }
      /* a desktop or a tablet: whatever is left UNDER the arcade bar. It was innerHeight-96, a guess that
         put the road's last 10px and the bottoms of the steer and brake buttons off a 1280×800 window. */
      else { const room=Math.max(340,Math.round(innerHeight-top0-6)); Wd=Math.min(innerWidth-8,1600); Ht=Math.max(340,Math.min(room,Math.round(Wd*0.92))); CTL=0; }
      /* The horizon stays at 0.30 upright too. 0.36 and 0.42 were tried at 390x844: more
         painted sky, but the near road narrows and the kart shrinks to ~50px, and the bend
         ahead arrives later on screen. At 0.30 the road fills the width at the bumper and
         the kart is ~62px — the projection (and hwAt) is unchanged, only the canvas is taller. */
      horizonY=Math.round(Ht*0.30);
      host.style.setProperty('--sg-gut',(LAND?Math.floor((innerWidth-Wd)/2):0)+'px');
      host.style.setProperty('--sg-ctl',CTL+'px'); }
    /* DRIVING difficulty and WORD level are two choices (§2.6): opts.drive is how hard the road
       is, opts.diff is the word level the arcade resolved (c.gameDiff, read by the word picker). */
    const DIFFS=['easy','medium','hard','champ'];
    const diff=DIFFS.indexOf(opts.drive)>=0?opts.drive:(DIFFS.indexOf(opts.diff)>=0?opts.diff:'medium');
    /* THE CUP: opts.scene 'cup' starts it; each next race carries the standings in opts.cup */
    const opts0=opts;
    const CUP=opts.cup||(opts.scene==='cup'?{i:0,pts:null,races:[]}:null);
    if(CUP) opts={...opts, scene:GP_CUP[CUP.i].scene};
    let loop=null, boxesOff=false, noRivalPw=false, noHaz=false;
    const HERO=(opts.hero)||heroAv();            // the chosen racer shows as the driver + the position marker
    const KART=(opts.kart)||'kart';              // chosen kart sprite (5 options in the start menu)
    // three scenarios: each is its own painted sky + road/grass palette
    const SCENES={
      meadow:{sky:'gp-sky',  prop:'tree',    light:{road:'#6C6C74',roadWear:'#65656E',verge:'#93A86B',grass:'#7BC169',rumble:'#EDEDED',lane:'#FFFFFF'}, dark:{road:'#64646C',roadWear:'#5E5E66',verge:'#8B9E64',grass:'#72B461',rumble:'#C7413F',lane:''}},
      sunset:{sky:'gp-sunset',prop:'cactus',  light:{road:'#6B5A63',roadWear:'#64545C',verge:'#D8A96E',grass:'#C98A4A',rumble:'#FFE7BE',lane:'#FFF3D8'}, dark:{road:'#63535B',roadWear:'#5D4D55',verge:'#CB9C63',grass:'#BC7E42',rumble:'#B5503A',lane:''}},
      city:  {sky:'gp-city',  prop:'building',light:{road:'#50505E',roadWear:'#4B4B58',verge:'#3E4870',grass:'#333B5E',rumble:'#8AE0FF',lane:'#EAF6FF'}, dark:{road:'#484852',roadWear:'#43434D',verge:'#374063',grass:'#2C3452',rumble:'#C452C4',lane:''}},
      /* the Cup's fourth track (owner, 4 Oct): a market street — sandstone flags, a saffron-and-white kerb */
      bazaar:{sky:'gp-bazaar',prop:'bazaar',  light:{road:'#7A6A5C',roadWear:'#726355',verge:'#D9B98A',grass:'#D2A86E',rumble:'#FFF4DE',lane:'#FFF4DE'}, dark:{road:'#726254',roadWear:'#6A5B4E',verge:'#CDAD7E',grass:'#C79C62',rumble:'#E0A030',lane:''}}
    };
    const SCN=SCENES[opts.scene]||SCENES.meadow;
    const SKY=SCN.sky, NIGHT=(opts.scene==='city');
    /* DISTANCE FOG — the colour the world dissolves INTO at the horizon. One value per
       scene, used by both the per-segment fog and the haze band, so the road and the sky
       agree about how far away "far" looks. */
    const FOG_RGB={meadow:'214,232,242', sunset:'255,214,160', city:'150,190,235', bazaar:'255,222,178'}[opts.scene]||'214,232,242';
    // one epic point-to-point run - length ~= minutes of driving; boxes pace the spelling
    /* `pull` is how hard a bend pushes you out, in road half-widths a second per unit of
       curve, FLAT OUT. It is the difficulty dial that changes the driving: rivals and
       hazards change who you are racing, this changes whether a corner is a decision.
       On the tightest bend (curve 5) at top speed it asks for 75% of full lock on easy,
       105% on medium, 118% on hard and 130% on champ — so easy holds flat out, medium only
       just, hard wants a lift and champ wants the brake. Hands-off, medium is on the grass
       at the first bend (4.7s); easy gives a small child about thirteen seconds. */
    /* §2.6: two laps, a lap of len bands with `zones` box zones, `card` seconds on the spelling
       clock. The lengths are §2.6's ×1.2 (1600/2000/2300/2600 → 1900/2400/2750/3100): at §2.6's
       own numbers a Medium race took 2.7 minutes for a child-like driver, and GP12 asks 3–4. `rival` is the field's pace as a share of top speed (calibrated by the bots in
       tests/gp-race.cjs — GP1/GP2). Set again on 23 Dec 2026, when the rivals started from a standstill
       and lap 2 began to push: the child-like driver at Medium now comes 3.9 on average with every word
       missed, 2.9 at level and 2.3 with every word Clean (it was 4.6, 4.1, 4.0: spelling barely moved
       a child's place). `pull` stays LAST on each line (arcade-geometry reads it). */
    const CFG=calmCFG({easy:{len:1900,laps:2,zones:4,rivals:3,rival:0.91,haz:0.014,card:14,pull:0.33},
               medium:{len:2400,laps:2,zones:5,rivals:4,rival:0.963,haz:0.026,card:12,pull:0.46},
               hard:{len:2750,laps:2,zones:5,rivals:4,rival:0.92,haz:0.04,card:10,pull:0.52},
               champ:{len:3100,laps:2,zones:6,rivals:4,rival:0.90,haz:0.055,card:9,pull:0.57}}[diff]);
    /* the whole track — zones, props, hazards, boxes — comes from ONE seeded stream: the same
       track every time you race it (a ghost lap needs that), and a test can race twenty */
    const SEED=opts.seed!=null?(opts.seed>>>0):GP_SEED(opts.scene+'|'+diff);
    const R=gpRng(SEED);
    host.innerHTML=
      '<div class="sg-racehud"><div class="sg-rh-row">'+
        '<span class="sg-rh-place" id="sg-pos"><b>1st</b> <i>/ '+(CFG.rivals+1)+'</i></span>'+
        '<span class="sg-rh-lap" id="sg-lap">Lap 1/'+CFG.laps+'</span>'+
        '<div class="sg-posbar" id="sg-pb"><i class="sg-pb-road"></i><b class="sg-pb-flag">'+GP_FLAG()+'</b></div>'+
        '<span class="sg-rh-spd" id="sg-spd"></span></div></div>'+
      /* the race's own voice: one line under the HUD (a pass, the last lap, a drift). It never takes a tap,
         and it replaced the app's toast, which sat on the brake button on a phone */
      '<div class="gp-ban" id="gp-ban"></div>'+
      /* P3.12: the race is drawn on a canvas, so the canvas says what is on it and how to play it */
      '<div class="sg-race3d"><canvas id="sg-cv" role="img" aria-label="The race: your kart on the road with '+CFG.rivals+' rivals, '+CFG.laps+' laps. Steer with the left and right arrow keys or the Steer buttons, brake with the down arrow or the Brake button. Drive through an item box and a word opens to spell."></canvas>'+
      '<button class="sg-hold" id="sg-hold" aria-label="Use power-up"><span class="sg-hold-empty">?</span></button>'+
      '<div class="sg-steer"><button class="sg-sbtn" data-s="-1" aria-label="Steer left">'+SGUI.chev(-1)+'</button>'+
      '<div class="sg-steer-r"><button class="sg-sbtn sg-brake" id="sg-brk" aria-label="Brake">'+GP_BRAKE()+'</button>'+
      '<button class="sg-sbtn" data-s="1" aria-label="Steer right">'+SGUI.chev(1)+'</button></div></div></div>'+
      '<div id="sg-card"></div>';
    host.classList.add('gp-host');
    const cv=host.querySelector('#sg-cv');
    const cx=cv.getContext('2d',{alpha:false});
    let dpr=1, resK=1, slowFor=0, SCN_G=null;               // SCN_G: every gradient and backdrop this layout needs, built once (gpPaint)
    function gpLayout(){ gpMeasure();
      dpr=Math.min(gpPhone()?1.5:2,window.devicePixelRatio||1);   // §2.9: 1.5 on a phone
      if(!gpPhone()) dpr=Math.min(dpr,Math.max(1,Math.sqrt(2.9e6/(Wd*Ht))));   // a big retina window: never more than ~2.9 megapixels a frame
      dpr=Math.max(1,dpr*resK);          // a device that cannot keep up gets fewer pixels, not fewer frames (resume)
      cv.width=Math.round(Wd*dpr); cv.height=Math.round(Ht*dpr);   // a new size clears the canvas and its transform
      cv.style.width=Wd+'px'; cv.style.height=Ht+'px';
      camH=Wd>Ht*1.25?3300:3000;         // a wide road sits a little lower on screen: the kart must not fill it
      SCN_G=null; cx.setTransform(dpr,0,0,dpr,0,0); }

    /* ---- pseudo-3D track ----
       THE CAMERA RIDES BEHIND THE KART, AND EVERYTHING IS MEASURED FROM THE KART (23 Dec 2026).
       The projection used to start AT the kart's place in the race while the kart was drawn at the
       bottom of the screen — 21 bands further back. So a rival you were level with on screen was 21
       bands ahead in the race: boxes, oil and overtakes all landed about half a second after you had
       driven through them. The camera now sits CAMZ behind the kart (the depth of the line the kart
       is drawn on), so what touches on screen touches in the race. tests/gp-smooth.cjs measures it. */
    const segLen=200, roadW=2200, rumbleLen=3, fov=62; let camH=3000, drawDist=100;   // drawDist: how far the fine detail reaches; it follows the frame rate (render)
    const camDepth=1/Math.tan((fov/2)*Math.PI/180);
    const KART_LINE=0.93;                // where the kart's wheels meet the picture, as a share of its height
    gpLayout();
    sgTexPreload(['oil','cop','item-box',SKY].concat(SCN.prop!=='cactus'?['tree']:[]));   // every other prop is painted (GPS), never fetched   // hazard/scene art, decoded before first frame (karts are drawn: SB_KART_ART)
    const LIGHT=SCN.light;
    const DARK =SCN.dark;
    const segs=[];
    const lastY=()=>segs.length?segs[segs.length-1].p2.world.y:0;
    function addSeg(curve,y){ const n=segs.length;
      segs.push({index:n, curve:curve,
        p1:{world:{y:lastY(),z:n*segLen},camera:{x:0,y:0,z:0},screen:{}},
        p2:{world:{y:y,z:(n+1)*segLen},camera:{x:0,y:0,z:0},screen:{}},
        color:(Math.floor(n/rumbleLen)%2)?DARK:LIGHT, sprites:[], haz:null, box:null, grid:null}); }
    const eI=(a,b,p)=>a+(b-a)*Math.pow(p,2), eIO=(a,b,p)=>a+(b-a)*(-Math.cos(p*Math.PI)/2+0.5);
    /* CURVED AND ROLLING. The authored curves at full strength: the kart holds a WORLD-straight line,
       so on a bend the road slides away from under it and the player must steer into it. The authored
       HILLS were switched off for a year ("crest culling made rivals flicker/slice"); the picture is
       painted far to near now, so a crest covers what is behind it and nothing is culled. Hills are
       for the eye only: they never change a speed, so no race got harder or easier for them. */
    const HILL=segLen*({meadow:3.4,sunset:3.8,city:1.9,bazaar:2.3}[opts.scene]||3);
    function road(enter,hold,leave,curve,hill){ const sY=lastY(), eY=sY+hill*HILL, tot=enter+hold+leave; let i;
      for(i=0;i<enter;i++) addSeg(eI(0,curve,i/enter), eIO(sY,eY,i/tot));
      for(i=0;i<hold;i++)  addSeg(curve,              eIO(sY,eY,(enter+i)/tot));
      for(i=0;i<leave;i++) addSeg(eIO(curve,0,i/leave),eIO(sY,eY,(enter+hold+i)/tot)); }
    // long varied grand tour: repeated themed sectors until CFG.len is reached
    const SECTORS=[
      ()=>{ road(20,24,20,0,0); road(16,22,16,-3,0); road(16,26,16,0,2.2); },
      ()=>{ road(16,22,16,4,0); road(14,18,14,2,-2.4); road(18,28,18,-4,0); },
      ()=>{ road(16,22,16,0,1.8); road(22,28,22,0,0); road(14,20,14,-2,1.2); },
      ()=>{ road(16,20,16,3,-1.6); road(18,24,18,-5,0); road(20,26,20,0,0); },
      ()=>{ road(14,18,14,5,1.4); road(16,22,16,0,-2); road(18,24,18,2,0); }
    ];
    let si=0; const sectors=[]; while(segs.length<CFG.len){ const a=segs.length; SECTORS[si%SECTORS.length](); sectors.push([a,segs.length]); si++; }
    while(segs.length%rumbleLen!==0) addSeg(0,lastY());
    sectors[sectors.length-1][1]=segs.length;
    const N=segs.length, trackLen=N*segLen;
    /* THE LINE IS AHEAD OF THE GRID. The karts line up behind the gantry and every lap is counted as
       they pass under it, so the start, the lap and the finish happen where a child can see them. */
    const LINE_AT=36, OFF=LINE_AT*segLen, TOTAL=trackLen*CFG.laps+OFF;
    const lapStart=l=>l<=1?0:OFF+(l-1)*trackLen;      // where lap l begins; the first begins on the grid
    /* the road's shape as flat arrays, read every frame: heights (closed into a loop, with a long swell
       under the authored hills), slopes, bends, and what the view leans on */
    const YH=new Float32Array(N+1), SL=new Float32Array(N+1), HD=new Float32Array(N+1), LA=new Float32Array(N+1), CV=new Float32Array(N);
    { const raw=segs.map(s=>s.p1.world.y), drift=segs[N-1].p2.world.y, sw=HILL*0.32;
      const y=n=>raw[n]-drift*n/N+sw*(Math.sin(n/N*Math.PI*2*Math.round(N/190))*0.6+Math.sin(n/N*Math.PI*2*Math.round(N/330)+1.3));
      for(let n=0;n<N;n++){ YH[n]=y(n); CV[n]=segs[n].curve||0; } YH[N]=YH[0];
      for(let n=0;n<N;n++){ segs[n].p1.world.y=YH[n]; segs[n].p2.world.y=YH[n+1]; }
      for(let n=0;n<=N;n++){ let s=0; for(let k=-4;k<4;k++) s+=YH[(n+k+1+N)%N]-YH[(n+k+N)%N]; SL[n]=s/(8*segLen); }
      /* HD: which way the road points, a lap's own turning taken out so it closes — the backdrop pans by it.
         LA: how far to the side the road has gone thirty bands on — the view turns part of the way there. */
      let h=0; const T=CV.reduce((a,b)=>a+b,0); for(let n=0;n<N;n++){ HD[n]=h-T*n/N; h+=CV[n]; } HD[N]=HD[0];
      for(let n=0;n<N;n++){ let x=0; for(let k=0;k<30;k++) x+=(29.5-k)*CV[(n+k)%N]; LA[n]=0.42*x/30; } LA[N]=LA[0]; }
    let HDlo=1e9, HDhi=-1e9; for(let n=0;n<N;n++){ const v0=HD[n]+LA[n]; if(v0<HDlo) HDlo=v0; if(v0>HDhi) HDhi=v0; }
    /* THE WORLD IS TO THE KART'S SCALE, AND IT CHANGES AS YOU DRIVE.
       Everything beside the road is in road half-widths, the unit the kart is drawn in
       (KART_W = 0.38). When the kart grew to that size the world did not: trees were 0.19
       wide, a tower was shorter than the kart, a police car half a kart. And it was one
       prop on a fixed beat for the whole race — "too many trees and cacti… repetitive and
       boring". A lap is now a run of zones (GP_ZONES) with their own ground, props,
       spacing, landmarks, strips and water. */
    const COP_W=0.46, OIL_W=0.34, BOX_W=0.27, POST_H=0.24;   // on the road: a car a touch wider than a kart; oil and the box sized to CATCH; a post half a kart high
    const WORLD=SCN.prop, ZONES=GP_ZONES[WORLD]||GP_ZONES.tree;
    const zoneCycle=ZONES.list.slice(); for(let i=zoneCycle.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [zoneCycle[i],zoneCycle[j]]=[zoneCycle[j],zoneCycle[i]]; }
    sectors.forEach((r,i)=>{ for(let n=r[0];n<r[1];n++) segs[n].zone=zoneCycle[i%zoneCycle.length]; });
    const lerpHex=(a,b,t)=>{ const p=parseInt(a.slice(1),16), q=parseInt(b.slice(1),16), m=k=>Math.round(((p>>k)&255)*(1-t)+((q>>k)&255)*t);
      return '#'+((1<<24)+(m(16)<<16)+(m(8)<<8)+m(0)).toString(16).slice(1); };
    const ZP={}; ZONES.list.forEach(nm=>{ const z=ZONES.z[nm];
      ZP[nm]=[LIGHT,DARK].map((B,d)=>({...B, grass:z.grass?z.grass[d]:B.grass, verge:z.verge?(d?kShade(z.verge,-0.06):z.verge):B.verge, water:z.water?ZONES.water[d]:null})); });
    { let runStart=0; const BLEND=14;            // the ground tint eases into a new zone over 14 bands
      for(let n=0;n<segs.length;n++){ const sg=segs[n]; if(n>0&&sg.zone!==segs[n-1].zone) runStart=n;
        const d=(Math.floor(n/rumbleLen)%2), here=ZP[sg.zone][d], i=n-runStart;
        if(runStart>0&&i<BLEND){ const pz=ZP[segs[runStart-1].zone][d], t=(i+1)/(BLEND+1);
          sg.color={...here, grass:lerpHex(pz.grass,here.grass,t), verge:lerpHex(pz.verge,here.verge,t)}; }
        else sg.color=here; } }
    const runs=[]; segs.forEach((sg,n)=>{ if(!n||sg.zone!==segs[n-1].zone) runs.push({name:sg.zone,a:n,b:n+1}); else runs[runs.length-1].b=n+1; });
    const rnd=(a,b)=>a+R()*(b-a);
    /* every prop's footprint clears the verge (1.42) by construction — a wide variant is
       pushed out rather than trusted to the zone's offset range */
    const put=(n,kind,off,far,v)=>{ if(n<4||n>=segs.length-2) return; const vv=v!=null?v:Math.floor(R()*GP_VAR[kind]);
      if(kind!=='tree'&&kind!=='parktree'&&kind!=='lamp'){ const ft=GPS.box(kind,vv,WORLD).foot; if(Math.abs(off)<1.46+ft) off=Math.sign(off||1)*(1.46+ft); }
      segs[n].sprites.push({kind:'prop',p:kind,v:vv,off,k:R(),far:far||GP_FAR[kind]}); };
    runs.forEach(run=>{ const z=ZONES.z[run.name], len=run.b-run.a;
      run.water=z.water==='one'?(R()<0.5?-1:1):z.water==='both'?2:0;
      for(let n=run.a;n<run.b;n++){ const sg=segs[n]; sg.water=run.water; { const e=Math.min(1,Math.min(n-run.a,run.b-1-n)/22); sg.wk=5*(1-e)*(1-e); } sg.strip=z.strip||null;
        }
      (z.props||[]).forEach(rule=>{
        const side=()=>{ if(rule.side==='water') return run.water===2?(R()<0.5?-1:1):(run.water||1);
          if(rule.side==='dry') return run.water&&run.water!==2?-run.water:(R()<0.5?-1:1);
          return R()<0.5?-1:1; };
        if(rule.once!=null){ put(run.a+Math.round(len*rule.once),rule.k,side()*rnd(rule.off[0],rule.off[1])); return; }
        for(let n=run.a+Math.round(rnd(0,rule.gap[0])); n<run.b-2; n+=Math.round(rnd(rule.gap[0],rule.gap[1]))){
          const sd=side(), g=rule.group?Math.round(rnd(rule.group[0],rule.group[1]+0.49)):1;
          for(let q=0;q<g;q++) put(Math.min(run.b-1,n+q*Math.round(rnd(2,5))),rule.k,sd*(rnd(rule.off[0],rule.off[1])+q*0.55)); } });
      if(z.lamps) for(let n=run.a+3;n<run.b-1;n+=14){ put(n,'lamp',-1.62,0,0); put(n,'lamp',1.62,0,1); }
      if(z.lanterns) for(let n=run.a+5,i=0;n<run.b-1;n+=26,i++){ put(n,'lantern',-1.75,0,2*(i%3)); put(n,'lantern',1.75,0,2*(i%3)+1); } });   // each arm reaches toward the road   // each lamp's arm reaches over the road
    /* MARKER POSTS, BOTH VERGES, EVERY 6 SEGMENTS. This is the oldest trick in pseudo-3D
       racing and the one thing this track had nothing of: at 46 segments a second a post
       every six is eight a second flicking past your shoulder, and THAT is what speed
       looks like. Trees at random offsets cannot do it — they are too sparse and too
       irregular to read as a rate. Regular spacing is the whole point: the eye counts
       them without being asked, so lifting off is visible before the speedo confirms it. */
    for(let n=0;n<segs.length;n+=6){ if(segs[n].strip==='rail') continue;   // a bridge has its railing instead
                                     segs[n].sprites.push({kind:'post',off:-1.06,k:n});
                                     segs[n].sprites.push({kind:'post',off:1.06,k:n}); }
    /* WHAT A LAP IS REMEMBERED BY: the gantry with its crowd at the line, an arch of this world over the
       road where one zone gives way to the next, and arrow boards on the outside of every big bend. Small
       ground detail (tufts, stones) goes by underneath, and that is what speed looks like on the grass.
       Their own seeded stream, so the props, boxes and oil are where they always were. */
    { const R2=gpRng(SEED^0x51ED270B), add=(n,o)=>segs[((n%N)+N)%N].sprites.push(o);
      add(LINE_AT+1,{kind:'land',p:'gate',v:0,off:0,far:900});
      for(const [d,sd] of [[4,-1],[4,1],[13,-1],[13,1]]) add(LINE_AT+d,{kind:'land',p:'stand',v:(sd>0?1:0)+(d>8?2:0),off:sd*3.45,far:700});
      const near=(n,list,d)=>list.some(m=>{ const q=Math.abs(m-n); return Math.min(q,N-q)<d; });
      let last=-999; runs.forEach((r,i)=>{ if(i&&r.a-last>230&&!near(r.a,[LINE_AT],110)){ last=r.a; add(r.a,{kind:'land',p:'span',v:i%3,off:0,far:900}); } });
      let inB=0; for(let n=0;n<N;n++){ const c=CV[n]; if(Math.abs(c)>=2.9){ if(inB%9===0&&inB<40&&segs[n].strip!=='rail') add(n,{kind:'land',p:'turn',v:c>0?1:0,off:-Math.sign(c)*1.78,far:260}); inB++; } else if(Math.abs(c)<1) inB=0; }
      for(let n=0;n<N;n++) for(const sd of [-1,1]){ if(R2()<0.35||segs[n].water===2||segs[n].water===sd) continue; add(n,{kind:'tuft',p:'tuft',v:Math.floor(R2()*4),off:sd*(1.52+Math.pow(R2(),1.5)*3.4),k:R2()}); } }
    /* oil slicks and patrol cars: three to one, DEALT IN TURN. Rolled one at a time, the first track a child opens (Easy, Sunny
       Meadow) came out with no police at all; the places on the road are the seed's, as they always were. */
    const HKINDS=['oil','cop','oil','oil'];
    /* THE RACING LINE: lean into the bend coming up — the average curve over the next thirty
       bands, weighted to the nearest, as an offset toward the inside. The Easy overlay draws it,
       the box zones put their middle box on it, and the racing-line bot drives it. */
    const LINE=new Float32Array(segs.length);
    for(let n=0;n<segs.length;n++){ let c=0,w=0; for(let k=0;k<30;k++){ const q=1-k/30; c+=(segs[(n+k)%segs.length].curve||0)*q; w+=q; } LINE[n]=Math.max(-0.6,Math.min(0.6,0.11*c/w)); }
    const idealX=n=>LINE[((n%segs.length)+segs.length)%segs.length];
    /* BOX ZONES, PLACED BY DESIGN (§2.2): `zones` a lap, evenly spread and nudged onto the
       calmest band nearby, each THREE boxes across the road — left, the racing line, right.
       The racing-line box is on the fastest path, the outer two cost a line change, and
       missing the zone is a driving miss. 0.62 apart against a CATCH of 0.34: one box a zone. */
    const ZGAP=0.62, zoneSegs=[];
    for(let z=0;z<CFG.zones;z++){ const at=Math.round(70+(z+0.5)*(segs.length-130)/CFG.zones); let best=at, bc=1e9;
      for(let d=-40;d<=40;d++){ const n=at+d, c=Math.abs(segs[n].curve||0)*3+Math.abs(d)*0.02; if(c<bc){ bc=c; best=n; } }
      zoneSegs.push(best); }
    const items=[]; zoneSegs.forEach((n,z)=>{ const mid=Math.max(-0.2,Math.min(0.2,idealX(n)));
      [-1,0,1].forEach(k=>items.push({seg:n,off:+(mid+k*ZGAP).toFixed(3),gone:false,k:z*1.7+k,zone:z,line:k===0})); });
    /* hazards keep clear of the box zones: a box is a choice, not an ambush */
    const hazards=[]; for(let n=60;n<segs.length-40;n+=Math.floor(20+R()*16)){ if(R()<CFG.haz*8){
      if(zoneSegs.some(zn=>Math.abs(zn-n)<14)) continue;
      R(); const kind=HKINDS[hazards.length%4];   // R(): the seed's stream is unchanged, so every track keeps its places
      hazards.push({seg:n,off:(R()*1.4-0.7),kind:kind}); } }
    /* WHAT THE RACE KNOWS, THE ROAD SHOWS. drawBand reads a band's own `haz` and `box`; the road rebuilt on 23 Dec 2026 never set
       them, so oil, police and boxes caught the kart unseen (owner: "i cannot see oil police or power ups on the road").
       tests/gp-items.cjs finds each of them in the picture. */
    items.forEach(it=>{ const g=segs[it.seg]; (g.box||(g.box=[])).push(it); }); hazards.forEach(h=>{ segs[h.seg].haz=h; });

    /* ---- racers: the villains ---- */
    const maxV=segLen*46, accel=maxV/4.6, offDecel=-maxV/1.6, offLimit=maxV/3.2;
    const PULL=CFG.pull;
    /* THE CAMERA FOLLOWS — MOST OF THE WAY, ALMOST AT ONCE.
       Welded to the kart (camX=playerX*roadW, kart at Wd/2) a kart on the grass was
       re-centred onto a road it had left. The fix for that went too far: FOLLOW 0.55 with a
       0.30s half-life made the kart SWIM — let go of the wheel and it kept gliding across the
       screen for most of a second while the camera caught up, which on a phone is motion
       nobody asked for and reads as the car steering itself. 0.85 / 0.08s keeps what the lag
       was for (the kart visibly moves before the world does, and a kart on the grass is
       drawn on the grass) without the glide. */
    const CAM_FOLLOW=0.85, CAM_HALF=0.08;
    /* less movement: the device's own setting, the app's switch, or Calm. The race itself never changes;
       the camera swoop, the shake, the streaks and the confetti step aside. */
    const STILL=(()=>{ try{ return !!window.SB_CALM||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.getAttribute('data-motion')==='off'; }catch(e){ return false; } })();
    let pos=0, playerX=0, push=0, v=0, over=false, mode='howto', lap=1, hudT=1; // howto -> count -> race -> spell -> finish -> done
    let camLag=0;                     // where the camera actually is, in road half-widths
    let _kartPx=0;                    // the kart's drawn screen x, read by the feel probe
    let _hzNow=0;                    // the horizon of the last frame drawn, read by the items probe
    let _join=null;                   // where the fine detail hands over to the far road, read by the seam probe
    /* what the kart LOOKS like it is doing — never read by the physics */
    let yawS=0, wheelPh=0, bumpT=0, surge=0, hopY=0, hopV=0, shakeT=0, introT=0, flashT=0, bendYaw=0;
    const KART_W=0.38;                // a kart is 38% of the road's half-width: ~19% of the road, as a kart game's are
    const DUST={meadow:'150,128,88', sunset:'214,168,108', city:'150,160,190', bazaar:'206,170,120'}[opts.scene]||'150,128,88';
    let boostT=0, boostMul=1, shieldT=0, spinFlashT=0, countT=0, gpCombo=0, offGrass=false;
    /* a rival's power-up on YOU: a spin (oil) or a slow (gust, honey); your Shield stops both */
    let pSpinT=0, pSlowT=0;
    /* §2.3 driving: the drift mini-turbo (hold the brake into a bend, let go after 0.8s / 1.6s),
       and the clean-line bonus (a bend finished inside the edge at >85% of top speed charges the
       next drift half as fast again). Both score driving points. */
    let driftT=0, drifting=false, cleanBoost=0, drivePts=0, cleanBends=0, drifts=0, bendIn=null;
    let raceT=0, lapT=0, lapTimes=[], countFrom=0;
    let slowT=0;                      // the race comes back from a box in slow motion, never through a second countdown
    const heroKart=HERO;
    /* the garage: your paint and your exhaust trail (bought or earned, never random) */
    const GAR=(()=>{ try{ return gpGar(); }catch(e){ return {}; } })();
    const PAINT=(()=>{ const p=GP_PAINTS.find(x=>x.id===GAR.paint); return (p&&gpOwns('paint',p.id)&&p.col)||opts.tint||null; })();
    const TRAILC=(()=>{ const t=GP_TRAILS.find(x=>x.id===GAR.trail); return (t&&gpOwns('trail',t.id))?t.col:'225,225,232'; })();
    const RAINBOW=['255,120,120','255,200,90','150,220,120','120,200,255','190,150,255'];
    const trailCol=()=>TRAILC==='rainbow'?RAINBOW[Math.floor(bumpT*6)%RAINBOW.length]:TRAILC;
    const GP_NAME={shield:'Shield',oil:'Oil slick',gust:'Gust',turbo:'Turbo',rocket:'Rocket',honey:'Sticky honey'};
    const ORD1=['','1st','2nd','3rd','4th','5th','6th'];
    /* THE FIELD: the Mock Bee's spellers (GP_GRID by difficulty), each in the face the hall gives
       them — never the child's own (alt stands in) */
    const myAv=(()=>{ try{ return (gpKid()||{}).avatar||'bizzy'; }catch(e){ return 'bizzy'; } })();
    const facesMB=(()=>{ try{ return window.MOCKBEE&&MOCKBEE.faces?MOCKBEE.faces():null; }catch(e){ return null; } })();
    const faceFor=id=>{ const f=facesMB&&facesMB.find(x=>x.id===id); if(f&&f.face) return f.face; return id===myAv?GP_CAST[id].alt:id; };
    /* THE GRID: two columns, six bands a row, everyone in sight ahead of you when the lamps come on */
    const LANES=[-0.32,0.34,-0.12,0.18], GRID_X=0.46;
    const rivals=[];
    (GP_GRID[diff]||GP_GRID.medium).slice(0,CFG.rivals).forEach((id,i)=>{ const P=GP_CAST[id];
      /* the field is SPREAD (1, .975, .95, .925 of the difficulty's pace, in grid order): bunched
         within 3.5% the draft welded them into one pack, and a race was either won or lost to it */
      const r={id, z:segLen*6*(i+1), x:i%2?GRID_X:-GRID_X, spd:maxV*CFG.rival*(1-0.025*i)*(window.SB_CALM?0.92:1), pw:P.pw, name:P.name, col:P.col, face:faceFor(id), kart:P.kart,
        spin:0, slow:0, shield:0, boostT:0, boostMul:1, fin:false, finT:0, ph:(i*0.37)%1, zk:0, lastPm:0, v:0,
        i, lane:LANES[i%4], vx:0, yaw:0, side:0, passT:0, shove:0, pz:0, px:0, pyaw:0, _sx:0, _sy:null, _w:0, _a:0, _n:0, _ahead:true};
      r.pz=r.z; r.px=r.x; segs[6*(i+1)].grid=r.x; rivals.push(r); });
    segs[0].grid=0;

    /* ---- power-ups: spell a box to EARN one, tap the slot (or Space) to FIRE it ---- */
    const PWSVG={
      rocket:'<svg viewBox="0 0 40 40"><path d="M20 3c6 5 8 13 8 19l-4 5h-8l-4-5c0-6 2-14 8-19Z" fill="#E5484D"/><path d="M20 3c3 4 5 9 5 19h-5V3Z" fill="#FF8A8E" opacity=".7"/><circle cx="20" cy="15" r="3.4" fill="#BFE3FF" stroke="#2B3A67" stroke-width="1.2"/><path d="M12 24l-5 7 7-2M28 24l5 7-7-2" fill="#C43D5A"/><path d="M16 29h8l-1.6 6h-4.8Z" fill="#F5A623"/><path d="M17.5 35c.8 3 4.2 3 5 0l-2.5 4Z" fill="#FF6B35"/></svg>',
      turbo:'<svg viewBox="0 0 40 40"><path d="M8 22 22 5l-4 12h9L13 35l4-13H8Z" fill="#36D1FF" stroke="#0E7EA8" stroke-width="1.6" stroke-linejoin="round"/><path d="M25 9l6 2-4 4M27 22l6 2-4 4" stroke="#9BE7FF" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
      oil:'<svg viewBox="0 0 40 40"><g transform="rotate(-14 20 20)"><rect x="12" y="8" width="16" height="22" rx="3" fill="#2A2733"/><rect x="12" y="12" width="16" height="4" fill="#4A4657"/><rect x="12" y="22" width="16" height="4" fill="#4A4657"/><rect x="16" y="5" width="8" height="4" rx="1.4" fill="#17151D"/></g><path d="M28 30c3 2 5 4 4 6-1.4 2.4-5 1.4-5-1 0-1.6.4-3 1-5Z" fill="#171422"/><ellipse cx="14" cy="35" rx="7" ry="2.2" fill="#171422" opacity=".8"/></svg>',
      gust:'<svg viewBox="0 0 40 40"><path d="M33 12c0 7-8 8-17 8m19 2c-2 6-11 7-18 5m14-19c-4-3-12-3-16 2" fill="none" stroke="#39C6A5" stroke-width="3.4" stroke-linecap="round"/><circle cx="9" cy="11" r="2" fill="#39C6A5"/><circle cx="12" cy="29" r="2" fill="#8FE8D2"/><circle cx="30" cy="33" r="2" fill="#8FE8D2"/></svg>',
      honey:'<svg viewBox="0 0 40 40"><path d="M11 14c-3 3-3 12 1 16h16c4-4 4-13 1-16Z" fill="#F5B32B" stroke="#8A5A10" stroke-width="1.4"/><ellipse cx="20" cy="13" rx="10" ry="3.4" fill="#FFCF5C" stroke="#8A5A10" stroke-width="1.2"/><path d="M15 17c-1 3 0 7 1 9" stroke="#FFE49B" stroke-width="2.6" stroke-linecap="round"/><path d="M24 30c0 3 2 4 2 6 0 1.8-2.6 1.8-2.6 0 0-2 .6-3 .6-6Z" fill="#D89614"/></svg>',
      shield:'<svg viewBox="0 0 40 40"><path d="M20 4l12 5v9c0 8-5 14-12 18-7-4-12-10-12-18V9Z" fill="#5AB5F7" opacity=".35" stroke="#2E86D1" stroke-width="2"/><path d="M20 9l8 3.4v6c0 5.4-3.4 9.6-8 12.4-4.6-2.8-8-7-8-12.4v-6Z" fill="none" stroke="#BFE3FF" stroke-width="1.8"/><path d="M15 19l4 4 7-8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
    const placeOf=z=>{ let p=1; for(let i=0;i<rivals.length;i++) if(rivals[i].z>z) p++; return p; };
    const placeNow=()=>placeOf(pos);
    const leadZ=()=>{ let m=pos; for(let i=0;i<rivals.length;i++) if(rivals[i].z>m) m=rivals[i].z; return m; };
    const behindLap=z=>(leadZ()-z)/trackLen;
    /* the racers as one list, so a power-up (and a bump) treats you and a rival alike */
    const ME={me:true,fin:false}; Object.defineProperty(ME,'z',{get:()=>pos}); Object.defineProperty(ME,'x',{get:()=>playerX}); Object.defineProperty(ME,'v',{get:()=>v});
    const FIELD=[ME].concat(rivals), field=()=>FIELD;
    function nearest(z0,dir,who){ let best=null,bd=1e18; field().forEach(t=>{ if(t===who||t.fin) return; const d=(t.z-z0)*dir; if(d>0&&d<bd){ bd=d; best=t; } }); return best; }

    /* ---- the race's voice: one line under the HUD ----
       `pri` keeps a big moment (the last lap, the finish) from being talked over by a small one. */
    const banEl=host.querySelector('#gp-ban'); let banTill=0, banPri=0, banFlip=false, _fast=false;
    function ban(txt,kind,ms,pri){ if(_fast) return; const now=performance.now(); pri=pri||0; if(now<banTill&&pri<banPri) return;
      banPri=pri; banTill=now+(ms||1300); banFlip=!banFlip; banEl.textContent=txt; banEl.className='gp-ban on '+(banFlip?'a ':'b ')+(kind||''); }
    const banOff=()=>{ if(banTill&&performance.now()>banTill){ banTill=0; banPri=0; banEl.className='gp-ban'; } };

    /* ---- the race's sounds, made in code (no clips): an engine that follows the speed, tyres in a drift,
       the wind of a boost, a bump, the lamps. The app's one volume; silent when sound effects are off, in
       Calm, while a word is being spelled, while the page is hidden and when the race is over. */
    const SND=(()=>{ let ac=null, n=null, lastG=-1;
      const on=()=>{ try{ return !(typeof state!=='undefined'&&(state.sound===false||state.calmMode))&&!window.SB_CALM&&!!window.SB_VOL&&SB_VOL.fx()>0; }catch(e){ return false; } };
      const make=()=>{ if(n||!on()) return !!n; ac=typeof audioCtx==='function'?audioCtx():null; if(!ac) return false;
        try{ const out=ac.createGain(), lp=ac.createBiquadFilter(), a=ac.createOscillator(), b=ac.createOscillator(), bg=ac.createGain();
          out.gain.value=0; lp.type='lowpass'; lp.frequency.value=500; a.type='sawtooth'; b.type='square'; bg.gain.value=0.4; a.connect(lp); b.connect(bg); bg.connect(lp); lp.connect(out); out.connect(ac.destination); a.start(); b.start();
          const len=ac.sampleRate|0, buf=ac.createBuffer(1,len,ac.sampleRate), d=buf.getChannelData(0); let s=1; for(let i=0;i<len;i++){ s=(s*16807)%2147483647; d[i]=s/1073741823.5-1; }
          const ns=ac.createBufferSource(), nf=ac.createBiquadFilter(), ng=ac.createGain(); ns.buffer=buf; ns.loop=true; nf.type='bandpass'; nf.frequency.value=900; nf.Q.value=0.8; ng.gain.value=0; ns.connect(nf); nf.connect(ng); ng.connect(ac.destination); ns.start();
          n={out,lp,a,b,ns,nf,ng}; }catch(e){ n=null; } return !!n; };
      const quiet=()=>{ if(!n) return; const t=ac.currentTime; n.out.gain.setTargetAtTime(0,t,0.05); n.ng.gain.setTargetAtTime(0,t,0.05); lastG=-1; };
      return { quiet,
        /* vf: speed 0..1.7 · off: on the grass · dr: drifting · bo: boosting. Called ten times a second, never per frame */
        tick(vf,off,dr,bo){ if(_fast) return; if(!on()){ quiet(); return; } if(!make()) return; const fx=SB_VOL.fx(), t=ac.currentTime, g=Math.min(4,Math.floor(vf*4.2)), f=58+vf*62+(vf*4.2-g)*34;
          n.a.frequency.setTargetAtTime(f,t,g!==lastG?0.03:0.07); n.b.frequency.setTargetAtTime(f/2,t,0.07); lastG=g; n.lp.frequency.setTargetAtTime(320+vf*900,t,0.1);
          n.out.gain.setTargetAtTime((0.012+Math.min(1,vf)*0.016)*fx,t,0.08);
          n.nf.frequency.setTargetAtTime(dr?1500:off?380:700+vf*500,t,0.06); n.ng.gain.setTargetAtTime((dr?0.05:off&&vf>0.05?0.05:bo?0.045:0)*fx,t,0.06); },
        tone(f,at,d,type,g){ if(_fast||!on()) return; try{ _tone(f,at,d,type,g); }catch(e){} },
        beep(go){ this.tone(go?880:440,0,go?0.42:0.16,'square',go?0.09:0.07); if(go) this.tone(1320,0.02,0.36,'triangle',0.06); },
        thud(){ this.tone(92,0,0.16,'triangle',0.2); this.tone(150,0,0.07,'square',0.05); },
        up(){ this.tone(520,0,0.08,'triangle',0.1); this.tone(780,0.07,0.13,'triangle',0.1); }, down(){ this.tone(360,0,0.09,'triangle',0.06); this.tone(270,0.08,0.13,'triangle',0.06); },
        whoosh(){ [220,330,494,740].forEach((f,i)=>this.tone(f,i*0.045,0.16,'sawtooth',0.035)); }, lap(){ [659,880,1175].forEach((f,i)=>this.tone(f,i*0.1,0.2,'triangle',0.11)); },
        end(){ quiet(); if(n){ try{ n.a.stop(ac.currentTime+0.4); n.b.stop(ac.currentTime+0.4); n.ns.stop(ac.currentTime+0.4); }catch(e){} n=null; } } }; })();

    function hitWith(t,kind,secs,from){
      if(t===ME){ if(shieldT>0){ blocked++; ban('Your Shield held!','good',1300,1); return; }
        hitsOnMe.push(kind);
        if(kind==='spin'){ pSpinT=Math.max(pSpinT,secs); spinFlashT=0.35; } else pSlowT=Math.max(pSlowT,secs);
        shakeT=0.3; SND.thud(); ban(from&&from.name?(from.name+(kind==='spin'?' oiled the road':' slowed you down')):'Slowed!','bad',1400,1); return; }
      if(t.shield>0) return;
      if(kind==='spin') t.spin=Math.max(t.spin,secs); else { t.slow=Math.max(t.slow,secs); if(from===ME&&kind==='gust') t.shove+=(t.x>=0?1:-1)*0.6; }
      if(from===ME) ban(kind==='spin'?t.name+' spins!':kind==='gust'?t.name+' is blown aside!':'Everyone ahead is stuck!','good',1300,1); }
    /* one function fires every power-up, yours or a rival's, by the §2.4 strengths */
    function usePower(id,full,who){ const S=GP_STR[id][full?'full':'std'], z0=who.z;
      if(id==='shield'){ if(who===ME) shieldT=S.t; else who.shield=S.t; }
      else if(id==='turbo'||id==='rocket'){ if(who===ME){ boostT=S.t; boostMul=S.mul; SND.whoosh(); } else { who.boostT=S.t; who.boostMul=S.mul; } }
      else if(id==='oil'){ const t=nearest(z0,-1,who); if(t) hitWith(t,'spin',S.t,who); }
      else if(id==='gust'){ const t=nearest(z0,1,who); if(t) hitWith(t,'gust',S.t,who); }
      else if(id==='honey'){ field().forEach(t=>{ if(t!==who&&!t.fin&&t.z>z0) hitWith(t,'honey',S.t,who); }); } }
    let held=null, earned=[], used=[], hitsOnMe=[], blocked=0;
    const holdBtn=host.querySelector('#sg-hold');
    /* THE SLOT SHOWS WHAT THE NEXT BOX WOULD GIVE — a ghost of it — so a power-up is a plan, not
       a gamble. Holding one, it shows that one, with a ring when it is full strength. */
    let _ghostId='';
    const nextPower=()=>gpPowerFor(placeNow(),CFG.rivals+1,behindLap(pos));
    function renderHold(){
      if(held){ holdBtn.innerHTML=PWSVG[held.id]+(held.full?'<i class="gp-full" aria-hidden="true"></i>':''); holdBtn.classList.add('ready'); holdBtn.classList.remove('ghost');
        holdBtn.setAttribute('aria-label','Use '+GP_NAME[held.id]+(held.full?', full strength':'')); holdBtn.dataset.p=held.id; _ghostId=''; return; }
      const g=nextPower(); if(g===_ghostId) return; _ghostId=g;
      holdBtn.innerHTML='<span class="gp-ghost">'+PWSVG[g]+'</span>'; holdBtn.classList.remove('ready'); holdBtn.classList.add('ghost');
      holdBtn.setAttribute('aria-label','Next box gives: '+GP_NAME[g]); holdBtn.dataset.p='ghost:'+g; }
    function fireHeld(){ if(!held||mode!=='race') return; const p=held; held=null; used.push(p.id);
      ban(GP_NAME[p.id]+(p.full?' — full strength!':'!'),'good',1200,1); usePower(p.id,p.full,ME); renderHold(); }
    holdBtn.onclick=fireHeld;

    /* ---- the words: drawn up front, so none repeats inside a race (§2.6) ---- */
    const ORG=CUP?GP_CUP[CUP.i]:null;
    const WORDS=gpDrawWords(CFG.zones*CFG.laps+2, ORG, ORG?CUP.seen:null);
    function nextWord(){ if(!WORDS.length){ const more=gpDrawWords(4,ORG,new Set(gpRound.map(r=>String(r.w).toLowerCase()))); WORDS.push(...more); }
      const w=WORDS.shift()||{w:'honey',d:'the sweet golden food that bees make'};
      if(CUP){ (CUP.seen=CUP.seen||new Set()).add(String(w.w).toLowerCase()); }
      return w; }
    const gpRound=[];                      // the race's words, read by finish(): {w, ok, grade, power}
    let met=0, right=0, clean=0, payN=0, bot=null, curW=null;
    const gpPay={bonus:0};
    const CALM=!!window.SB_CALM, CARD_T=Math.round((CFG.card||12)*(CALM?1.5:1));
    /* phones type on SGUI.keys (no native keyboard over the road); desktop types for real */
    const softKeys=()=>gpPhone();
    let _cardKeys=null;
    function cardOff(el){ if(_cardKeys){ try{ _cardKeys.destroy(); }catch(e){} _cardKeys=null; } el.style.display='none'; el.innerHTML=''; host.classList.remove('gp-spelling'); }
    /* ---- the box: the race stops, the word is said, and the clock that grades it starts ---- */
    function spellGate(){
      mode='spell'; letGo(); SND.quiet();
      const w=nextWord(), L=String(w.w).length, field_n=CFG.rivals+1; curW=w;
      const power=gpPowerFor(placeNow(),field_n,behindLap(pos));
      const el=host.querySelector('#sg-card');
      const t0=performance.now(); let doneG=false, ringT=0;
      /* the bot driver (tests) answers here, synchronously, with the time it says it took */
      if(bot&&bot.spell){ const a=bot.spell(w,{par:GP_PAR(L,CALM),power}); return grade(a.typed,a.secs); }
      el.innerHTML='<div class="sg-cardbox gp-card"><div class="gp-card-top"><span class="gp-card-ring" id="gp-ring"></span>'+
        '<b>Spell it for a power-up</b><span class="gp-card-p" title="'+GP_NAME[power]+'">'+PWSVG[power]+'</span></div>'+
        '<button class="sg-cardw" id="sg-cspk" aria-label="Hear the word again">'+iconSVG('volume',18)+'</button>'+meaningHTML(w)+
        '<div class="sg-inrow"><input id="sg-ci" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type the word"'+(softKeys()?' inputmode="none" readonly':'')+'>'+
        '<button class="sg-rbtn go" id="sg-cgo">Go</button></div></div>';
      el.style.display='grid'; host.classList.add('gp-spelling'); try{ loop&&loop.hold(true); }catch(e){} try{ say(w.w); }catch(e){}
      const inp=el.querySelector('#sg-ci'), ring=el.querySelector('#gp-ring');
      const tick=()=>{ if(doneG) return; const left=Math.max(0,CARD_T-(performance.now()-t0)/1000);
        if(ring) ring.innerHTML=SGUI.ring(left/CARD_T,Math.ceil(left)); if(left<=0){ submit(); return; } ringT=setTimeout(tick,250); };
      tick();
      if(softKeys()){ const K=SGUI.keys(el.querySelector('.gp-card'),{ onKey:ch=>{ inp.value+=ch; }, onBack:()=>{ inp.value=inp.value.slice(0,-1); }, onEnter:()=>submit() }); _cardKeys=K; }
      else { try{ inp.focus(); }catch(e){} }
      function submit(){ if(doneG) return; doneG=true; clearTimeout(ringT); const secs=(performance.now()-t0)/1000; cardOff(el); grade(inp.value,secs); }
      inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); submit(); } };
      el.querySelector('#sg-cgo').onclick=submit;
      el.querySelector('#sg-cspk').onclick=()=>{ try{ say(w.w); }catch(e){} };
      function grade(typed,secs){
        const ok=sameSpelling(typed||'',w.w), g=gpGrade(ok,secs,L,CALM);
        met++; wlog(w,ok); gpRound.push({w:w.w,d:w.d||'',ok,grade:g,power:ok?power:null});
        const st=gpStat();
        if(ok){ right++; payN+=payG(gpPay)?1:0; st.right=(st.right||0)+1;
          if(g==='clean'){ clean++; st.clean=(st.clean||0)+1; gpCombo++; } else gpCombo=0;
          held={id:power,full:g==='clean'}; earned.push(power); renderHold();
          let combo=false; if(gpCombo>=GP_COMBO){ gpCombo=0; combo=true; usePower('turbo',false,ME); }
          if(bot&&bot.spell) return resume();
          /* A RIGHT WORD NEVER STOPS THE RACE TWICE. It used to cost 2.1 s: a card that named the power-up,
             then a second countdown. The power-up flies to its slot, the line under the HUD says what it is,
             and the race comes back at once, in slow motion for a breath (slowT). */
          flyToSlot(power); SND.up();
          ban(combo?'Three Clean words: a free Turbo!':GP_NAME[power]+(g==='clean'?' — Clean, full strength!':'!'),'good',1700,2);
          resume(true);
        } else { gpCombo=0;
          if(bot&&bot.spell) return resume();
          /* A MISS HOLDS (§2.4, GP8): no power-up, the word on screen with the letters marked,
             and the race stays stopped until Continue (Enter or a tap) */
          host.classList.add('gp-spelling');   // the miss card sits where the spell card was, over the thumb band
          gpMiss(host.querySelector('#sg-card'),w,typed||'',()=>{ host.classList.remove('gp-spelling'); resume(); }); } }
    }
    function resume(soft){ curW=null; try{ loop&&loop.hold(false); }catch(e){} if(soft){ mode='race'; slowT=1.1; } else { countT=1.0; countFrom=1.0; mode='count'; } if(_rotWait){ _rotWait=false; onRot(); }
      if(slowFor>5&&resK===1&&dpr>1){ resK=0.7; gpLayout(); } }   // five slow seconds so far: a sharper picture is given up for a smoother one, once, behind the closing card where nobody sees it change
    /* the power-up leaves the card and lands in the slot: one element, moved by transform, gone when it lands */
    function flyToSlot(id){ if(STILL) return; try{ const h=host.getBoundingClientRect(), s=holdBtn.getBoundingClientRect(), z=78, f=document.createElement('div'); f.className='gp-fly'; f.innerHTML=PWSVG[id];
        const x0=h.width/2-z/2, y0=(PORT?Ht*0.62:Ht*0.44), x1=s.left-h.left+s.width/2-z/2, y1=s.top-h.top+s.height/2-z/2; host.appendChild(f);
        const a=f.animate([{transform:'translate('+x0+'px,'+(y0+20)+'px) scale(.3)',opacity:0},{transform:'translate('+x0+'px,'+(y0-24)+'px) scale(1.25)',opacity:1,offset:0.32},{transform:'translate('+x1+'px,'+y1+'px) scale(.62)',opacity:1}],{duration:620,easing:'cubic-bezier(.4,.1,.3,1)'});
        a.onfinish=a.oncancel=()=>f.remove(); }catch(e){} }


    /* ---- steering ----
       WHAT IS HELD, NOT WHAT HAPPENED LAST. The old handlers set steer on a press and zeroed
       it on ANY release, so rolling from Left to Right (press Right, then let go of Left) left
       the kart going straight with Right still held down. And a touch the browser turns into
       a gesture ends in pointercancel, which nothing listened for — the wheel stayed full over
       until the next tap. Each input now registers in `wheel` (a Map: the last one pressed
       wins) and every way an input can end removes it. */
    let steer=0, braking=false;
    const wheel=new Map(), pedal=new Set();
    const reSteer=()=>{ let s=0; wheel.forEach(d=>{ s=d; }); steer=s; };
    const press=(id,d)=>{ wheel.delete(id); wheel.set(id,d); reSteer(); };
    const lift=id=>{ if(wheel.delete(id)) reSteer(); };
    const brakeOn=id=>{ pedal.add(id); braking=true; };
    const brakeOff=id=>{ pedal.delete(id); braking=pedal.size>0; };
    const letGo=()=>{ wheel.clear(); pedal.clear(); steer=0; braking=false; };
    /* A pointer is CAPTURED on press, so a thumb that wanders off a 60px button keeps
       steering; and it ends on up, cancel or lost capture — never silently. */
    const hold=(el,down,up)=>{
      el.addEventListener('pointerdown',e=>{ if(down(e)===false) return;
        try{ el.setPointerCapture(e.pointerId); }catch(_){}
        if(e.preventDefault) e.preventDefault(); });
      ['pointerup','pointercancel','lostpointercapture'].forEach(t=>el.addEventListener(t,up));
      el.addEventListener('pointerleave',e=>{ if(!(el.hasPointerCapture&&el.hasPointerCapture(e.pointerId))) up(e); }); };
    const brk=host.querySelector('#sg-brk');
    if(brk) hold(brk, e=>brakeOn('p'+e.pointerId), e=>brakeOff('p'+e.pointerId));
    host.querySelectorAll('.sg-sbtn[data-s]').forEach(b=>{ const s=+b.dataset.s;
      hold(b, e=>press('p'+e.pointerId,s), e=>lift('p'+e.pointerId)); });
    const kd=e=>{ if(e.target&&e.target.tagName==='INPUT') return; const k=e.key;
      if(k==='ArrowLeft'||k==='a'){ e.preventDefault(); if(!wheel.has('kL')) press('kL',-1); }
      else if(k==='ArrowRight'||k==='d'){ e.preventDefault(); if(!wheel.has('kR')) press('kR',1); }
      else if(k==='ArrowDown'||k==='s'){ e.preventDefault(); brakeOn('k'); }
      else if(k===' '){ e.preventDefault(); if(!e.repeat) fireHeld(); } };
    const ku=e=>{ const k=e.key;
      if(k==='ArrowLeft'||k==='a') lift('kL');
      if(k==='ArrowRight'||k==='d') lift('kR');
      if(k==='ArrowDown'||k==='s') brakeOff('k'); };
    /* a window that loses focus never hears the keyup — so let go of everything */
    const onVis=()=>{ if(document.visibilityState==='hidden'){ letGo(); SND.quiet(); } };
    addEventListener('keydown',kd); addEventListener('keyup',ku);
    addEventListener('blur',letGo); document.addEventListener('visibilitychange',onVis);
    hold(cv, e=>{ if(mode!=='race'&&mode!=='count') return false; const r=cv.getBoundingClientRect();
      press('p'+e.pointerId,(e.clientX-r.left)<Wd/2?-1:1); }, e=>lift('p'+e.pointerId));
    /* TURNED MID-RACE: the same race, laid out again. Nothing restarts and nothing pauses —
       but every held input is let go, because the button a thumb was on has moved out from
       under it. While a spell card is open the keyboard is up and resizing the screen, so the
       re-layout waits for the card to close (resume() runs it). */
    let _rotT=0, _rotWait=false;
    const onRot=()=>{ clearTimeout(_rotT); _rotT=setTimeout(()=>{ if(over) return;
      if(mode==='spell'){ _rotWait=true; return; }
      const wasLand=LAND, was=[LAND,PORT,Wd,Ht].join(); gpMeasure(); if([LAND,PORT,Wd,Ht].join()===was) return;
      if(LAND!==wasLand) letGo();   // a turn, not just the browser bar moving
      gpLayout(); },150); };
    /* a desktop window is resized too: the race kept the canvas it started with, half off a smaller window */
    addEventListener('resize',onRot); try{ screen.orientation.addEventListener('change',onRot); }catch(e){}
    const unbind=()=>{ removeEventListener('keydown',kd); removeEventListener('keyup',ku);
      removeEventListener('resize',onRot); try{ screen.orientation.removeEventListener('change',onRot); }catch(e){}
      removeEventListener('blur',letGo); document.removeEventListener('visibilitychange',onVis); };

    /* ---- the picture ----
       PAINTED FAR TO NEAR. Every frame the road is laid out once (positions into flat arrays, no
       objects made), then painted from the horizon toward the camera with whatever stands on each
       band, so a hill or a bend hides what is behind it and a kart in front covers a kart behind.
       Band edges land on whole screen pixels: neighbours share an edge exactly and no hairline of
       sky shows through. */
    const VERGE=0.24, FOGRGB=FOG_RGB.split(',').map(Number), FOG_MAX=0.78, FOG_K=180;
    /* AERIAL PERSPECTIVE, BY DISTANCE — ONE CURVE FOR THE WHOLE WORLD. 1-e^(-n/K) of the distance in
       bands, in 32 steps. A "tone" is one colour at all 32 of them, filled in as it is first needed. */
    const FOGB=new Uint8Array(6200); for(let n=0;n<6200;n++) FOGB[n]=Math.round((1-Math.exp(-n/FOG_K))*31);
    const _tones=new Map(), toneOf=hex=>{ let t=_tones.get(hex); if(!t){ t={c:parseInt(hex.slice(1),16),a:new Array(32).fill(null)}; _tones.set(hex,t); } return t; };
    function tn(t,b){ let s=t.a[b]; if(s) return s; const f=b/31*FOG_MAX, c=t.c, m=(ch,k)=>Math.round(ch*(1-f)+FOGRGB[k]*f);
      s='#'+((1<<24)+(m((c>>16)&255,0)<<16)+(m((c>>8)&255,1)<<8)+m(c&255,2)).toString(16).slice(1); t.a[b]=s; return s; }
    const fogAt=n=>(1-Math.exp(-Math.max(0,n)/FOG_K))*FOG_MAX;
    /* THE STRIPES CALM DOWN WITH DISTANCE. Light and dark bands are the speed cue near the kart; forty
       bands on, each is a sliver a pixel or two high and forty-six of them a second read as flicker. So a
       band's colours close on the average of the pair in five steps, and the far road is one colour. */
    const TIERS=5; { const K=['grass','verge','rumble','road','roadWear'], memo=new Map();
      const other=(n,k)=>{ const m=(Math.floor(n/rumbleLen)%2)?n-rumbleLen:n+rumbleLen; return segs[((m%N)+N)%N].color[k]; };
      segs.forEach((sg,n)=>{ const c=sg.color, key=K.map(k=>c[k]+other(n,k)).join()+(c.lane||'')+(c.water||''); let T=memo.get(key);
        if(!T){ T=[]; for(let q=0;q<TIERS;q++){ const f=q/(TIERS-1)/2, o={}; K.forEach(k=>{ o[k]=toneOf(lerpHex(c[k],other(n,k),f)); });
            o.lane=c.lane?toneOf(lerpHex(c.lane,c.road,Math.min(1,f*2))):null; o.water=c.water?toneOf(c.water):null; T.push(o); } memo.set(key,T); }
        sg.T=T; }); }
    const EDGE=toneOf('#F4F2EA'), SHORE=toneOf(NIGHT?'#5E74A8':'#EFE4BC'), POST_W=toneOf('#F7F5EE'), POST_R=toneOf('#D8452F'), RAILC=toneOf('#A9B2C6'), FENCEC=toneOf('#F2EFE8'), CHQ=[toneOf('#17131F'),toneOf('#F6F4EE')];
    function hx(c,f){ const n=parseInt(c.slice(1),16); let r=(n>>16)&255,g=(n>>8)&255,b=n&255;
      r=Math.max(0,Math.min(255,Math.round(r*f))); g=Math.max(0,Math.min(255,Math.round(g*f))); b=Math.max(0,Math.min(255,Math.round(b*f)));
      return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1); }
    let _treeFlip=null;
    const treeFlip=tr=>{ if(_treeFlip&&_treeFlip.w===tr.width) return _treeFlip.c;
      const c=document.createElement('canvas'); c.width=tr.width; c.height=tr.height; const g=c.getContext('2d');
      g.translate(c.width,0); g.scale(-1,1); g.drawImage(tr,0,0); _treeFlip={c,w:tr.width}; return c; };
    /* one drawing at every distance, in the road's own fog; nothing off the screen is asked for */
    function drawPropSp(sx,sy,hw,sp,n){ const fog=fogAt(n);
      if(sp.p==='tree'||sp.p==='parktree'){ const tr=sgTex('tree'); if(!tr) return;
        const dw=hw*(sp.p==='tree'?1.1:0.78)*(0.85+sp.k*0.35), dh=dw*(tr.height/tr.width); if(sx+dw/2<0||sx-dw/2>Wd) return;
        if(dw>8){ cx.fillStyle='rgba(0,0,0,.18)'; cx.beginPath(); cx.ellipse(sx,sy,dw*0.3,dw*0.08,0,0,7); cx.fill(); }
        GPS.blit(cx,sp.v?treeFlip(tr):tr,sx-dw/2,sy-dh,dw,dh,fog,FOG_RGB); return; }
      const t=sp.t||(sp.t=GPS.tex(sp.p,sp.v,WORLD)), dw=t.bw*hw, dh=t.bh*hw; if(sx+dw/2<0||sx-dw/2>Wd||sy-dh>Ht) return;
      GPS.blit(cx,t.cv,sx-dw/2,sy-dh,dw,dh,fog,FOG_RGB); }

    /* ---- the backdrop: a painting that TURNS with the road, hills that turn faster, something in the air ----
       The painting is cropped at its own painted horizon and is wider than the road, and the window on it
       slides as the road bends (HD), so a bend reads as a turn and not as the tarmac sliding sideways. */
    const SKY_HZ={'gp-sky':0.52,'gp-sunset':0.63,'gp-city':0.44,'gp-bazaar':0.685}[SKY]||0.55, HILL_UP=0.10;
    function gpPaint(){ const g={ kH:Math.round(horizonY+camDepth*Ht/2*HILL_UP+6), sky:null, skyW:Math.round(Wd*(Wd>Ht*1.25?1.4:1.75)) };
      const lg=(y0,y1,st)=>{ const q=cx.createLinearGradient(0,y0,0,y1); st.forEach(s=>q.addColorStop(s[0],s[1])); return q; };
      g.haze=lg(-Ht*0.05,Ht*0.075,[[0,'rgba('+FOG_RGB+',0)'],[0.42,'rgba('+FOG_RGB+','+(NIGHT?'.34':'.5')+')'],[1,'rgba('+FOG_RGB+',0)']]);
      g.near=lg(Ht*0.72,Ht,[[0,'rgba(24,26,16,0)'],[1,'rgba(24,26,16,.20)']]);
      const vg=cx.createRadialGradient(Wd/2,Ht*0.52,Wd*0.32,Wd/2,Ht*0.52,Wd*0.78); vg.addColorStop(0,'rgba(12,10,26,0)'); vg.addColorStop(1,'rgba(12,10,26,.34)'); g.vig=vg;
      const bg=cx.createRadialGradient(Wd/2,Ht*0.5,Wd*0.3,Wd/2,Ht*0.5,Wd*0.75); bg.addColorStop(0,'rgba(255,196,80,0)'); bg.addColorStop(1,'rgba(255,176,60,.30)'); g.hot=bg;
      g.plain=lg(0,g.kH,[[0,'#3E7FD6'],[0.6,'#7FB8EC'],[1,'rgb('+FOG_RGB+')']]);
      /* the middle distance: one strip as wide as it repeats, in this world's own shapes */
      const rw=Math.round(Math.max(700,Wd*1.3)), rh=Math.round(Ht*0.15), rs=Math.min(1.5,dpr), rc=document.createElement('canvas'); rc.width=Math.round((rw+4)*rs);   // four columns past the repeat: the next copy's soft edge falls on hills, not on a hairline of sky
       rc.height=Math.round(rh*rs); const q=rc.getContext('2d'); q.scale(rs,rs);
      const mixF=(hex,f)=>lerpHex(hex,'#'+FOGRGB.map(z=>z.toString(16).padStart(2,'0')).join(''),f), R3=gpRng(GP_SEED(opts.scene||'meadow')^77), TAU=Math.PI*2;
      const wave=(base,amps,col)=>{ q.fillStyle=col; q.beginPath(); q.moveTo(0,rh); for(let x=0;x<=rw+12;x+=6){ let y=base; amps.forEach(([a,k,p])=>{ y+=a*Math.sin(x/rw*TAU*k+p); }); q.lineTo(x,rh*(1-y)); } q.lineTo(rw+12,rh); q.closePath(); q.fill(); };
      const wrap=(x,w,fn)=>{ fn(x); if(x+w>rw) fn(x-rw); if(x-w<5) fn(x+rw); };
      if(WORLD==='tree'){ wave(0.52,[[0.2,2,0.4],[0.12,5,1.9],[0.05,9,0.2]],mixF('#5E9E62',0.45)); for(let i=0;i<34;i++){ const x=R3()*rw, s=rh*(0.05+R3()*0.06), y=rh*(0.62+R3()*0.2); wrap(x,s,z=>{ q.fillStyle=mixF('#3E7E48',0.3); q.beginPath(); q.arc(z,y,s,0,7); q.arc(z+s*0.9,y+s*0.25,s*0.8,0,7); q.fill(); }); }
        wave(0.26,[[0.12,3,2.2],[0.07,7,0.7]],mixF('#6FB465',0.2)); }
      else if(WORLD==='cactus'){ wave(0.2,[[0.06,3,0.3],[0.04,7,1.1]],mixF('#B4663F',0.35)); for(let i=0;i<9;i++){ const x=(i+R3()*0.7)*rw/9, w=rw*(0.03+R3()*0.05), h=rh*(0.35+R3()*0.5); wrap(x,w,z=>{ q.fillStyle=mixF('#A4552F',0.42); q.beginPath(); q.moveTo(z-w*1.25,rh); q.lineTo(z-w*0.86,rh-h*0.8); q.lineTo(z-w*0.8,rh-h); q.lineTo(z+w*0.72,rh-h); q.lineTo(z+w*0.82,rh-h*0.76); q.lineTo(z+w*1.3,rh); q.closePath(); q.fill(); q.fillStyle='rgba(255,214,160,.28)'; q.fillRect(z-w*0.78,rh-h,w*1.5,h*0.07); }); } }
      else if(WORLD==='building'){ for(let L0=0;L0<2;L0++) for(let i=0;i<30;i++){ const w=rw/30*(0.8+R3()*0.5), x=i*rw/30, h=rh*(L0?0.2+R3()*0.38:0.35+R3()*0.6); wrap(x,w,z=>{ q.fillStyle=L0?'#1C2140':mixF('#2A3060',0.2); q.fillRect(z,rh-h,w,h); }); if(L0) for(let k=0;k<9;k++){ if(R3()<0.45) continue; q.fillStyle=['#FFE29A','#8FE9FF','#FF9BE2'][Math.floor(R3()*3)]; q.globalAlpha=0.75; q.fillRect(x+w*(0.15+0.28*(k%3)),rh-h+h*(0.12+0.24*Math.floor(k/3)),w*0.12,h*0.09); q.globalAlpha=1; } } }
      else { for(let i=0;i<22;i++){ const w=rw/22*(0.7+R3()*0.6), x=i*rw/22, h=rh*(0.18+R3()*0.34), dome=R3()<0.34, col=mixF(['#D3A067','#C48E58','#DDB27A'][i%3],0.28); wrap(x,w,z=>{ q.fillStyle=col; q.fillRect(z,rh-h,w,h); if(dome){ q.fillStyle=mixF('#2E8E8A',0.25); q.beginPath(); q.ellipse(z+w/2,rh-h,w*0.4,h*0.55,0,Math.PI,0); q.fill(); q.fillRect(z+w/2-0.8,rh-h*1.75,1.6,h*0.25); } q.fillStyle='rgba(90,50,20,.35)'; q.fillRect(z+w*0.3,rh-h*0.6,w*0.13,h*0.3); q.fillRect(z+w*0.6,rh-h*0.6,w*0.13,h*0.3); }); } }
      g.ridge=rc; g.rw=rw; g.rh=rh; SCN_G=g; }
    /* one unscaled blit a frame: the painting is cut to this layout's size once, when it is in */
    function skyCut(sky,g){ try{ const c2=document.createElement('canvas'), s=Math.min(1.5,dpr); c2.width=Math.round(g.skyW*s); c2.height=Math.round(g.kH*s);
        const src=Math.min(sky.height*SKY_HZ, g.kH*1.3*sky.width/g.skyW), g2=c2.getContext('2d'); g2.imageSmoothingQuality='high';
        g2.drawImage(sky,0,sky.height*SKY_HZ-src,sky.width,src,0,0,c2.width,c2.height); g.sky=c2; }catch(e){ g.sky=null; } }
    function drawBG(HZ,head,ground){ const g=SCN_G, sky=sgTex(SKY); if(sky&&!g.sky) skyCut(sky,g);
      const fr=(head-HDlo)/Math.max(1,HDhi-HDlo), par=camLag*Wd*0.012;
      if(g.sky) cx.drawImage(g.sky,-(g.skyW-Wd)*(0.05+0.9*fr)-par,HZ-g.kH,g.skyW,g.kH+1);
      else { cx.fillStyle=g.plain; cx.fillRect(0,0,Wd,HZ+1); }
      const pan=head*camDepth*Wd/2/segLen*0.42+par*3;
      for(let i=0;i<3;i++){ const t=FLOAT[i]||(FLOAT[i]=GPS.tex('floater',i,WORLD)), W3=Wd+260, x=((i*W3*0.41+90+raceClock*(4+i*2.3)-pan*0.75)%W3+W3)%W3-130, h=Ht*(0.105-i*0.022), w=h*t.bw/t.bh;
        cx.drawImage(t.cv,x-w/2,HZ-Ht*(0.17+0.035*((i*2)%3))-h/2+Math.sin(raceClock*0.8+i*2)*2,w,h); }
      let x0=-((pan%g.rw)+g.rw)%g.rw; for(;x0<Wd;x0+=g.rw) cx.drawImage(g.ridge,x0,HZ-g.rh+2,g.rw+4,g.rh);
      cx.fillStyle=ground; cx.fillRect(0,HZ,Wd,Ht-HZ+1);
      cx.translate(0,HZ); cx.fillStyle=g.haze; cx.fillRect(0,-Ht*0.05,Wd,Ht*0.125); cx.translate(0,-HZ); }
    const FLOAT=[]; let raceClock=0;

    /* ---- the road, laid out ---- */
    const BK=52, NMAX=6100;              // BK: bands laid out behind the kart (the camera is ~20 back, ~40 in the opening swoop)
    const RX=new Float32Array(NMAX+BK+4);                                       // the road's centre, sideways of the kart's own heading, at each band's near edge
    const SI=new Int32Array(700), SX=new Float32Array(700), SY=new Float32Array(700), SW=new Float32Array(700);   // the slices painted this frame
    let _frameN=0, _ghostN=0, ddE=100, CAMZ=4000, _kpy=0, _kpw=0, _near=0;
    const LINE_ON=diff==='easy';
    /* the things that move, sorted far to near once a frame (a handful, so an insertion sort) */
    const DYN=rivals.map(r=>({t:'rival',r,n:0,sx:0,sy:0,sc:0,a:1})).concat([{t:'ghost',n:0,sx:0,sy:0,sc:0,a:1},{t:'me',n:0,sx:0,sy:0,sc:0,a:1}]), LIVE=new Array(DYN.length).fill(null);
    function quad(x1,w1,y1,x2,w2,y2,col){ cx.fillStyle=col; cx.beginPath(); cx.moveTo(x1-w1,y1); cx.lineTo(x2-w2,y2); cx.lineTo(x2+w2,y2); cx.lineTo(x1+w1,y1); cx.closePath(); cx.fill(); }
    function poly(x1,y1,x2,y2,x3,y3,x4,y4,col){ cx.fillStyle=col; cx.beginPath(); cx.moveTo(x1,y1); cx.lineTo(x2,y2); cx.lineTo(x3,y3); cx.lineTo(x4,y4); cx.closePath(); cx.fill(); }

    const DRAWN={pos:0,x:0};              // where the last frame put the kart: what tests/gp-smooth.cjs times
    function draw(){ _frameN++; DRAWN.pos=pos; DRAWN.x=playerX; if(!SCN_G) gpPaint();
      const posm=((pos%trackLen)+trackLen)%trackLen, kb=Math.min(N-1,Math.floor(posm/segLen)), fk=(posm-kb*segLen)/segLen;
      const K=camDepth*Ht/2, HX=camDepth*Wd/2, mix=(A)=>A[kb]+(A[kb+1]-A[kb])*fk;
      /* the camera: CAMZ behind the kart, drawn back a little by a boost and in a little by the brake
         (surge), and far back for the swoop that opens the race (introT) */
      const io=introT>0?introT*introT*(3-2*introT):0;
      CAMZ=K*camH/(Ht*KART_LINE-horizonY)*(1+0.13*surge+1.05*io);
      const q=0.45*Math.max(-0.22,Math.min(0.22,mix(SL))), HZ=horizonY+K*q, camHe=camH-q*CAMZ, Yk=mix(YH), look=mix(LA); _hzNow=HZ;
      /* lay the road out from the kart: forward, then the few bands behind it down to the camera */
      { let x=CV[kb]*fk*fk/2, d=-CV[kb]*fk, b=kb; const Lm=NMAX+BK;
        for(let i=BK;i<=Lm;i++){ RX[i]=x-look*(i-BK-fk); const c=CV[b]; x+=d+c/2; d+=c; if(++b===N) b=0; }
        x=CV[kb]*fk*fk/2; d=-CV[kb]*fk; b=kb; for(let i=BK-1;i>=0;i--){ if(--b<0) b=N-1; const c=CV[b]; d-=c; x-=d+c/2; RX[i]=x-look*(i-BK-fk); } }
      const camX=camLag*roadW, zOf=i=>CAMZ+(i-BK-fk)*segLen, zNear=K*camH/(Ht-horizonY)*0.6;
      const i0=Math.max(0,Math.ceil((zNear-CAMZ)/segLen+BK+fk)), b0=kb-BK;
      const at=i=>{ let b=(b0+i)%N; return b<0?b+N:b; }, snap=y=>Math.round(y*dpr)/dpr;
      let ns=0, i=i0;
      /* near: every band. seg.p1 / p2 keep its two ends in camera space, which is where a rival is placed */
      const nearEnd=i0+Math.max(100,Math.ceil((Math.sqrt(3*K*camH*segLen/dpr)-zNear)/segLen));
      for(;i<=nearEnd;i++){ const b=at(i), z=zOf(i), sg=segs[b], y=YH[b]-Yk;
        SI[ns]=i; SX[ns]=Wd/2+HX*(RX[i]-camX)/z; SY[ns]=snap(HZ+K*(camHe-y)/z); SW[ns]=HX*roadW/z; ns++;
        const p=sg.p1.camera, r=segs[b?b-1:N-1].p2.camera; p.x=r.x=RX[i]-camX; p.y=r.y=y-camHe; p.z=r.z=z; sg._vf=_frameN; }
      /* THE ROAD MEETS THE HORIZON AT A POINT — BY PROJECTION, NOT BY A WEDGE. Past the near bands the same
         layout carries on, in slices of a pixel or so, until the flat road would be one pixel from the line. */
      { let n=i-BK, pyD=horizonY+K*camH/zOf(i);
        while(pyD>horizonY+1 && n<6000){ const b=at(i), z=zOf(i);
          SI[ns]=i; SX[ns]=Wd/2+HX*(RX[i]-camX)/z; SY[ns]=snap(HZ+K*(camHe-YH[b]+Yk)/z); SW[ns]=HX*roadW/z; ns++;
          const st=Math.max(1,Math.floor(1.5/dpr*z*z/(K*camH*segLen))); i+=st; n+=st; if(ns>690) break; pyD=horizonY+K*camH/zOf(i); } }
      const far=SI[ns-1]-BK, head=mix(HD)+look;
      drawBG(HZ,head,tn(segs[at(Math.min(i-1,BK+240))].T[TIERS-1].grass,FOGB[Math.min(6100,400)]));

      /* the movers: where each one is, on the same road */
      let nd=0; for(let k=0;k<DYN.length;k++){ const o=DYN[k]; let z=0, x=0; o.a=1;
        if(o.t==='rival'){ const r=o.r, rel=r.z-pos; r._sy=null; r._ahead=rel>0; z=CAMZ+rel; const an=rel/segLen; if(an>98||z<zNear*0.8) continue; o.a=an>84?(98-an)/14:1;
          const zm=((r.z%trackLen)+trackLen)%trackLen, si=Math.floor(zm/segLen)%N, seg=segs[si]; if(seg._vf!==_frameN) continue;
          const f=(zm-si*segLen)/segLen, a=seg.p1.camera, b=seg.p2.camera; o.sc=camDepth/z;
          o.sx=Wd/2+HX*(a.x+(b.x-a.x)*f+r.x*roadW)/z; o.sy=HZ-K*(a.y+(b.y-a.y)*f)/z; r._sx=o.sx; r._sy=o.sy; r._w=HX*roadW/z*KART_W; r._a=o.a; }
        else if(o.t==='ghost'){ /* THE GHOST of your best lap on this track at this difficulty: where you were at this lap time */
          if(!ghost||!ghost.s||mode!=='race'||lap>CFG.laps) continue; const gi=lapT/0.1, g0=Math.floor(gi), A=ghost.s[g0], B=ghost.s[g0+1]||A; if(!A||B[0]<A[0]) continue;
          const f2=gi-g0, gz=lapStart(lap)+(A[0]+(B[0]-A[0])*f2)*segLen, gx=A[1]+(B[1]-A[1])*f2, rel=gz-pos; z=CAMZ+rel; if(rel>98*segLen||z<zNear*0.8) continue;
          const zm=gz%trackLen, si=Math.floor(zm/segLen)%N, seg=segs[si]; if(seg._vf!==_frameN) continue; const f=(zm-si*segLen)/segLen, a=seg.p1.camera, b=seg.p2.camera;
          o.sc=camDepth/z; o.sx=Wd/2+HX*(a.x+(b.x-a.x)*f+gx*roadW)/z; o.sy=HZ-K*(a.y+(b.y-a.y)*f)/z; o.a=0.42; _ghostN++; }
        else z=CAMZ;
        o.n=z/segLen; let j=nd++; while(j>0&&LIVE[j-1].n<o.n){ LIVE[j]=LIVE[j-1]; j--; } LIVE[j]=o; }

      /* far to near: a slice of ground, then what stands on the bands it covers. What stands is held back a
         few bands, so its foot and its shadow are not painted over by the ground just in front of it. */
      const camN=CAMZ/segLen, DD=ddE, kN=camN; let sp=Math.min(1800,far)+BK, di=0; _join=null;
      for(let s=ns-2;s>=0;s--){ const i1=SI[s], y1=SY[s], y2=SY[s+1], b=at(i1), n=i1-BK, sg=segs[b];
        if(y1>y2&&y2<Ht){ const x1=SX[s], x2=SX[s+1], w1=SW[s], w2=SW[s+1], fb=FOGB[n<0?0:n], one=SI[s+1]-i1===1;
          const tier=one?Math.max(0,Math.min(TIERS-1,Math.round((n-24)/12))):TIERS-1, T=sg.T[tier];
          cx.fillStyle=tn(T.grass,fb); cx.fillRect(0,y2,Wd,y1-y2);
          if(sg.water&&T.water){ const a=sg.water===2?1.42:1.62, sN=segs[(b+(SI[s+1]-i1))%N], a1=a+sg.wk, a2=a+(sN.water===sg.water?sN.wk:5), wc=tn(T.water,fb), sh=w1>16?tn(SHORE,fb):null;   // the shore curves in from the side: a lake that began at one band drew a ruled line across the whole field
            if(sg.water!==1){ poly(0,y1,0,y2,x2-a2*w2,y2,x1-a1*w1,y1,wc); if(sh) poly(x1-a1*w1,y1,x2-a2*w2,y2,x2-(a2-0.07)*w2,y2,x1-(a1-0.07)*w1,y1,sh); }
            if(sg.water!==-1){ poly(Wd,y1,Wd,y2,x2+a2*w2,y2,x1+a1*w1,y1,wc); if(sh) poly(x1+a1*w1,y1,x2+a2*w2,y2,x2+(a2-0.07)*w2,y2,x1+(a1-0.07)*w1,y1,sh); } }
          /* verge, kerb and road are one inside the other, so each is one shape and no seam can open between them */
          if(w1>3){ quad(x1,w1*(1.18+VERGE),y1,x2,w2*(1.18+VERGE),y2,tn(T.verge,fb)); quad(x1,w1*1.18,y1,x2,w2*1.18,y2,tn(T.rumble,fb)); }
          quad(x1,w1,y1,x2,w2,y2,tn(T.road,fb));
          if(n<DD&&w1>14){ const wl=tn(T.roadWear,fb), e=tn(EDGE,fb);   /* the worn line every kart takes, and a solid white edge inside each kerb: the road's width, readable at speed */
            quad(x1-w1*0.46,w1*0.115,y1,x2-w2*0.46,w2*0.115,y2,wl); quad(x1+w1*0.46,w1*0.115,y1,x2+w2*0.46,w2*0.115,y2,wl);
            quad(x1-w1*0.93,w1*0.022,y1,x2-w2*0.93,w2*0.022,y2,e); quad(x1+w1*0.93,w1*0.022,y1,x2+w2*0.93,w2*0.022,y2,e); }
          if(T.lane&&one&&w1>7) quad(x1,w1*0.03,y1,x2,w2*0.03,y2,tn(T.lane,fb));
          if(LINE_ON&&n<70&&n>-8&&w1>8){ cx.globalAlpha=0.5*Math.min(1,(70-n)/20); quad(x1+idealX(b)*w1,w1*0.045,y1,x2+idealX(b+1)*w2,w2*0.045,y2,'#FFD34A'); cx.globalAlpha=1; }   /* EASY ONLY: the racing line (§2.3) */
          if(b>=LINE_AT&&b<LINE_AT+2&&w1>5){ for(let k=0;k<12;k++){ const u0=-1+k/6, u1=u0+1/6; poly(x1+u0*w1,y1,x2+u0*w2,y2,x2+u1*w2,y2,x1+u1*w1,y1,tn(CHQ[(k+b)&1],fb)); } }
          if(sg.grid!=null&&one&&w1>12){ quad(x1+sg.grid*w1,w1*0.24,y1,x2+sg.grid*w2,w2*0.24,y2,'rgba(255,255,255,.85)'); }
          else if(one&&w1>12){ const g2=segs[(b+N-1)%N].grid; if(g2!=null&&b<30) for(const k of [-1,1]) quad(x1+(g2+k*0.225)*w1,w1*0.015,y1,x2+(g2+k*0.225)*w2,w2*0.015,y2,'rgba(255,255,255,.7)'); }
          if(!_join&&n<=DD) _join={x:x1,y:y1,w:w1}; }
        while(sp>=0){ const n2=sp-BK, lag=Math.max(1,Math.round((n2+kN)*0.06)); if(sp-lag<i1&&s>0) break;
          while(di<nd&&LIVE[di].n>=n2-fk+camN) drawMover(LIVE[di++],HX,K,HZ);
          if(sp>=i0) drawBand(sp,n2,at(sp),HX,K,HZ,camHe,Yk,camX,zOf(sp),DD); sp--; } }
      while(di<nd) drawMover(LIVE[di++],HX,K,HZ);
      drawAir(HZ);
    }
    /* what stands on one band: props, posts, landmarks, a railing, a hazard, the boxes */
    function drawBand(i,n,b,HX,K,HZ,camHe,Yk,camX,z,DD){ const sg=segs[b], L=sg.sprites; if(!L.length&&!sg.strip&&!sg.haz&&!sg.box) return;
      const x=Wd/2+HX*(RX[i]-camX)/z, y=HZ+K*(camHe-YH[b]+Yk)/z, hw=HX*roadW/z, nf=n<0?0:n;
      for(let q=0;q<L.length;q++){ const sp=L[q], sx=x+hw*sp.off;
        if(sp.kind==='post'){ if(n>66||sx<-9||sx>Wd+9) continue; cx.globalAlpha=Math.max(0,Math.min(1,(66-n)/22));
          /* a slim white post with a red reflector band, and a shadow thrown along the ground so it is planted */
          const ph=hw*POST_H, pw2=Math.max(1,ph*0.086), fb=FOGB[nf];
          cx.fillStyle='rgba(30,40,25,.20)'; cx.fillRect(sx-pw2*0.5,y-pw2*0.4,pw2*3,pw2*0.8);
          cx.fillStyle=tn(POST_W,fb); cx.fillRect(sx-pw2/2,y-ph,pw2,ph); cx.fillStyle=tn(POST_R,fb); cx.fillRect(sx-pw2/2,y-ph*0.86,pw2,Math.max(1,ph*0.17)); cx.globalAlpha=1; continue; }
        if(sp.kind==='tuft'){ if(n>DD*0.62) continue; const t=sp.t||(sp.t=GPS.tex('tuft',sp.v,WORLD)), dw=t.bw*hw*(0.8+sp.k*0.7), dh=dw*t.bh/t.bw; if(sx+dw<0||sx-dw>Wd) continue;
          cx.globalAlpha=Math.max(0,Math.min(1,(DD*0.62-n)/18)); GPS.blit(cx,t.cv,sx-dw/2,y-dh,dw,dh,fogAt(nf),FOG_RGB); cx.globalAlpha=1; continue; }
        if(n>=sp.far) continue; const a=(sp.far-n)/(sp.far*0.15); if(a<1) cx.globalAlpha=Math.max(0,a); drawPropSp(sx,y,hw,sp,nf); if(a<1) cx.globalAlpha=1; }
      /* STRIPS run along the road — a farm fence, a bridge railing — between a band's two edges, so they bend with it */
      if(sg.strip&&n<100){ const b2=(b+1)%N, z2=z+segLen, x2=Wd/2+HX*(RX[i+1]-camX)/z2, y2=HZ+K*(camHe-YH[b2]+Yk)/z2, w2=HX*roadW/z2, isF=sg.strip==='fence', o=isF?1.62:1.36, col=tn(isF?FENCEC:RAILC,FOGB[nf]);
        cx.globalAlpha=n>60?Math.max(0,(100-n)/40):1; for(const sd of [-1,1]){ const ax=x+sd*o*hw, bx=x2+sd*o*w2; if((ax<0&&bx<0)||(ax>Wd&&bx>Wd)) continue;
          for(let k=0;k<2;k++){ const h=isF?(k?0.25:0.13):(k?0.3:0.16); poly(ax,y-h*hw,bx,y2-h*w2,bx,y2-(h+0.028)*w2,ax,y-(h+0.028)*hw,col); }
          if(b%(isF?2:3)===0){ const pw=0.035*hw, ph=(isF?0.3:0.34)*hw; cx.fillStyle=col; cx.fillRect(ax-pw/2,y-ph,pw,ph); } } cx.globalAlpha=1; }
      if(n>98) return; const al=n>78?(98-n)/20:1;
      if(sg.haz){ const h=sg.haz, sx=x+hw*h.off, im=sgTex(h.kind); cx.globalAlpha=al;
        if(h.kind==='cop'){ const cw=hw*COP_W, ch=cw*(im?im.height/im.width:0.86); if(im) cx.drawImage(im,sx-cw/2,y-ch*0.9,cw,ch);
          else { cx.fillStyle='#1B1F2A'; cx.fillRect(sx-cw*0.42,y-ch*0.2,cw*0.2,ch*0.24); cx.fillRect(sx+cw*0.22,y-ch*0.2,cw*0.2,ch*0.24);   /* its picture did not come: a patrol car in five shapes, never nothing */
            cx.fillStyle='#2B3F8C'; kRR(cx,sx-cw*0.3,y-ch*0.84,cw*0.6,ch*0.5,cw*0.1); cx.fill(); cx.fillStyle='#CFE6FF'; kRR(cx,sx-cw*0.23,y-ch*0.75,cw*0.46,ch*0.24,cw*0.05); cx.fill(); cx.fillStyle='#F6F8FC'; kRR(cx,sx-cw*0.47,y-ch*0.5,cw*0.94,ch*0.4,cw*0.1); cx.fill(); }
          const on=Math.floor(raceClock*2.5)%2===0; cx.fillStyle=on?'#FF3B4D':'#3B7BFF'; cx.beginPath(); cx.ellipse(sx,y-ch*0.86,cw*0.105,cw*0.047,0,0,7); cx.fill(); }   /* the light turns on the clock, slowly: keyed to the road it strobed 16 times a second */
        else { const ow=hw*OIL_W, oh=ow*(im?im.height/im.width:0.8);
          cx.fillStyle='rgba(255,226,120,.5)'; cx.beginPath(); cx.ellipse(sx,y-oh*0.1,ow*0.62,oh*0.5,0,0,7); cx.fill();   /* a pale rim: a dark slick on dark tarmac was hard to see */
          if(im) cx.drawImage(im,sx-ow/2,y-oh*0.62,ow,oh); else { cx.fillStyle='#241A3A'; cx.beginPath(); cx.ellipse(sx,y-oh*0.1,ow*0.5,oh*0.38,0,0,7); cx.fill(); cx.fillStyle='#8E6BFF'; cx.beginPath(); cx.ellipse(sx-ow*0.14,y-oh*0.2,ow*0.15,oh*0.1,0,0,7); cx.fill(); } }
        cx.globalAlpha=1; }
      if(sg.box) for(let q=0;q<sg.box.length;q++){ const it=sg.box[q]; if(it.gone) continue;
        /* the box floats and turns on the clock. It was keyed to the road, so at speed it shook eight times a second */
        const w=hw*BOX_W, im=sgTex('item-box'), sx=x+hw*it.off, cy=y-w*0.86-Math.sin(raceClock*2.6+it.k)*w*0.09; cx.globalAlpha=al;
        cx.fillStyle='rgba(0,0,0,.2)'; cx.beginPath(); cx.ellipse(sx,y,w*0.42,w*0.1,0,0,7); cx.fill();
        cx.drawImage(HALO(),sx-w*1.15,cy-w*1.15,w*2.3,w*2.3);
        if(im){ const bh=w*im.height/im.width, tl=Math.sin(raceClock*1.7+it.k)*0.12; cx.translate(sx,cy); cx.rotate(tl); cx.drawImage(im,-w/2,-bh/2,w,bh); cx.rotate(-tl); cx.translate(-sx,-cy); }
        else { cx.fillStyle='#F5B01A'; kRR(cx,sx-w/2,cy-w/2,w,w,w*0.2); cx.fill(); cx.fillStyle='#3A2100'; cx.textAlign='center'; cx.textBaseline='middle'; cx.font='900 '+Math.max(6,w*0.7)+"px 'Hanken Grotesk',sans-serif"; cx.fillText('?',sx,cy+w*0.04); cx.textAlign='start'; cx.textBaseline='alphabetic'; }
        cx.globalAlpha=1; } }
    let _halo=null; const HALO=()=>{ if(_halo) return _halo; const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), r=g.createRadialGradient(64,64,8,64,64,64);
      r.addColorStop(0,'rgba(190,240,255,.75)'); r.addColorStop(0.45,'rgba(140,220,255,.35)'); r.addColorStop(1,'rgba(140,220,255,0)'); g.fillStyle=r; g.fillRect(0,0,128,128); return (_halo=c); };
    const bubble=(x,y,w,t)=>{ cx.strokeStyle='rgba(150,220,255,.9)'; cx.lineWidth=Math.max(1.5,w*0.02); cx.beginPath(); cx.ellipse(x,y-w*0.56,w*0.68,w*0.72,0,0,7); cx.fillStyle='rgba(150,215,255,.14)'; cx.fill(); cx.stroke();
      cx.strokeStyle='rgba(255,255,255,.7)'; cx.beginPath(); cx.ellipse(x,y-w*0.56,w*0.58,w*0.62,0,3.5+Math.sin(t)*0.2,4.4+Math.sin(t)*0.2); cx.stroke(); };
    const spinMark=(x,y,w)=>{ cx.strokeStyle='rgba(255,255,255,.9)'; cx.lineWidth=Math.max(1.5,w*0.05); const a0=bumpT*9; for(const k of [0,Math.PI]){ cx.beginPath(); cx.arc(x,y-w*1.2,w*0.28,a0+k,a0+k+1.9); cx.stroke(); } };   /* a spin is drawn (two arcs over the kart), never an emoji */
    const TAGS=new Map(); const tagOf=r=>{ let c=TAGS.get(r); if(c) return c; c=document.createElement('canvas'); const g=c.getContext('2d'); g.font="800 26px 'Hanken Grotesk',sans-serif"; const w=Math.ceil(g.measureText(r.name).width)+32; c.width=w; c.height=52; const q=c.getContext('2d');
      q.fillStyle='rgba(26,18,48,.82)'; kRR(q,0,0,w,40,20); q.fill(); q.beginPath(); q.moveTo(w/2-9,39); q.lineTo(w/2+9,39); q.lineTo(w/2,51); q.closePath(); q.fill(); q.fillStyle=r.col; q.beginPath(); q.arc(15,20,6,0,7); q.fill(); q.font="800 26px 'Hanken Grotesk',sans-serif"; q.fillStyle='#fff'; q.textBaseline='middle'; q.fillText(r.name,25,21.5); TAGS.set(r,c); return c; };
    function drawMover(o,HX,K,HZ){
      if(o.t==='me'){ drawMe(); return; }
      const hw=o.sc*roadW*Wd/2, w=hw*0.11, kw=w*(KART_W/0.11); if(o.sx+kw<0||o.sx-kw>Wd) return; cx.globalAlpha=o.a;
      if(o.t==='ghost'){ kartDraw(cx,o.sx,o.sy,kw,{style:KART,body:'#E8F4FF',driver:avImg(heroKart),yaw:0,wheel:wheelPh,t:bumpT,lift:0}); cx.globalAlpha=1; return; }
      const r=o.r, sp=r.spin>0;
      kartDraw(cx,o.sx,o.sy,kw,{style:r.kart,body:r.col,driver:avImg(r.face),yaw:sp?Math.sin(bumpT*14)*0.9:r.yaw, roll:-r.yaw*0.06, wheel:(wheelPh+r.ph)%1, t:bumpT+r.ph*9, boost:r.boostT>0, lift:-Math.sin(bumpT*8.5+r.ph*7)*0.25*Math.min(1,r.v/maxV)});
      if(sp) spinMark(o.sx,o.sy,kw); if(r.shield>0) bubble(o.sx,o.sy,kw,bumpT);
      /* the one you are chasing wears a name: who it is, and that there is someone to catch */
      if(r===_chase&&o.a===1&&kw>12){ const c=tagOf(r), h=PORT?24:28, tw=h*c.width/c.height, ty=o.sy-kw*1.42-h; if(ty>horizonY*0.36) cx.drawImage(c,Math.max(2,Math.min(Wd-tw-2,o.sx-tw/2)),ty,tw,h); }
      cx.globalAlpha=1; }
    let _chase=null;
    function drawMe(){
      /* THE KART IS DRAWN WHERE IT IS. Its offset from centre is measured in the same
         projection as the road — hwK is the road's half-width at the kart's line — so
         "half a road-width right of the middle" is half a road-width on screen, and a
         kart on the grass is drawn on the grass. It is KART_W of the road wide, the same
         scale the rivals are drawn at, so a rival alongside is the same size as you.
         It never ROTATES: a turn is the kart yawing (SB_KART_ART), not the picture tilting.
         Its size comes from the camera's distance alone, never from a road band (which changes 46
         times a second: the old "shaking"). */
      const hwAt=y=>((y-horizonY)*2/(camH*Ht))*roadW*Wd/2;
      const py=horizonY+camDepth*Ht/2*camH/CAMZ, hwK=hwAt(py), pw=hwK*KART_W;
      const px=Wd/2 + (playerX-camLag)*hwK;
      _kartPx=px; _kpy=py; _kpw=pw;       // for the feel probe, and where the puffs leave from
      const vfk=v/maxV, rough=offGrass&&v>1?(Math.sin(bumpT*23)*1.1+Math.sin(bumpT*37)*0.6):Math.abs(playerX)>0.84&&v>1?Math.sin(bumpT*41)*0.7:0;
      if(drifting&&_kpw){ const c=driftT>=1.6?'255,150,40':driftT>=0.8?'110,190,255':'255,255,255'; cx.globalAlpha=0.55+0.3*Math.sin(bumpT*31); for(const k of [-1,1]) cx.drawImage(puffTex(c),px+k*0.36*pw-pw*0.17,py-pw*0.2,pw*0.34,pw*0.3); cx.globalAlpha=1; }
      const lp=LP; lp.yaw=0; kartDraw(cx,px,py,pw,{style:KART,body:PAINT,driver:avImg(heroKart),
        yaw:yawS+bendYaw, roll:-yawS*0.075+Math.max(-1,Math.min(1,push/2.5))*0.035,
        lift:-(Math.sin(bumpT*9)*0.3+Math.sin(bumpT*5.7)*0.2)*vfk+rough-hopY,
        wheel:wheelPh, brake:braking&&v>maxV*0.3, boost:boostT>0, t:bumpT, lod:false});
      if(pSpinT>0) spinMark(px,py,pw);
      /* the puffs sit in front of the kart: they are leaving it toward the camera */
      for(let i=0;i<parts.length;i++){ const q=parts[i]; if(q.life<=0) continue; const a=q.a*(q.life/q.max); if(a<=0.01) continue;
        cx.globalAlpha=a; cx.drawImage(puffTex(q.col),q.x-q.r*1.6,q.y-q.r*1.6,q.r*3.2,q.r*3.2); }
      cx.globalAlpha=1;
      if(shieldT>0&&(shieldT>1.5||Math.floor(shieldT*6)%2===0)) bubble(px,py,pw,bumpT); }
    const LP={yaw:0};
    /* what is over the whole picture: the air going past, the edges closing in, a boost's glow, the lamps */
    function drawAir(HZ){ const g=SCN_G, vff=Math.max(0,(v/maxV-0.55)/0.45), hot=boostT>0?1:0, spd=hot?1:Math.min(1,vff);
      cx.fillStyle=g.near; cx.fillRect(0,Ht*0.72,Wd,Ht*0.28);
      if(spd>0.02&&!STILL){
        /* STREAKS on the ground plane only, out at the edges of the screen where speed is felt: nothing is
           drawn across the part of the road the player is reading, and nothing across the sky */
        cx.globalAlpha=(hot?0.5:0.26)*spd; cx.strokeStyle=hot?'#FFF3CC':'#FFFFFF'; cx.lineWidth=Math.max(1.4,Wd*0.0022); const M=hot?22:12;
        for(let i=0;i<M;i++){ const sd=i&1?1:-1, h=((i*0.6180339)%1), t=(raceClock*(1.7+h)+h*7)%1, r0=0.34+t*0.5, r1=r0+0.05+0.09*spd, ay=0.16+0.84*((i*0.381966)%1);
          cx.beginPath(); cx.moveTo(Wd/2+sd*Wd*r0,HZ+(Ht-HZ)*ay*r0*1.6); cx.lineTo(Wd/2+sd*Wd*r1,HZ+(Ht-HZ)*ay*r1*1.6); cx.stroke(); }
        cx.globalAlpha=spd; cx.fillStyle=g.vig; cx.fillRect(0,0,Wd,Ht); if(hot){ cx.globalAlpha=0.55+0.25*Math.sin(raceClock*18); cx.fillStyle=g.hot; cx.fillRect(0,0,Wd,Ht); } cx.globalAlpha=1; }
      if(spinFlashT>0){ cx.globalAlpha=Math.min(0.32,spinFlashT*0.8); cx.fillStyle='#2A1E14'; cx.fillRect(0,0,Wd,Ht); cx.globalAlpha=1; }
      if(offGrass&&mode==='race'){ /* the way back: arrows on the side the road is on */
        const dir=playerX>0?-1:1, s=Math.min(46,Wd*0.075), y=horizonY+(Ht-horizonY)*0.42; for(let k=0;k<3;k++){ cx.globalAlpha=0.35+0.65*Math.max(0,Math.sin(raceClock*7-k*0.9)); cx.strokeStyle='rgba(30,16,50,.55)'; cx.lineWidth=s*0.42; cx.lineCap='round'; cx.lineJoin='round'; const x=Wd/2+dir*(k-1)*s*1.05;
          for(let p=0;p<2;p++){ if(p){ cx.strokeStyle='#FFD34A'; cx.lineWidth=s*0.24; } cx.beginPath(); cx.moveTo(x-dir*s*0.25,y-s*0.5); cx.lineTo(x+dir*s*0.25,y); cx.lineTo(x-dir*s*0.25,y+s*0.5); cx.stroke(); } } cx.globalAlpha=1; cx.lineCap='butt'; cx.lineJoin='miter'; }
      if((mode==='count'||goT>0)&&countFrom>1.5) lamps(HZ);
      if(mode==='finish'&&!STILL) confetti(); }
    /* THREE LAMPS AND A GREEN: hung over the road where every screen can see them */
    let goT=0;
    function lamps(HZ){ const s=Math.max(15,Math.min(30,Wd*0.046)), y=horizonY+(Ht-horizonY)*0.16, go=goT>0, lit=go?3:Math.max(0,Math.min(3,Math.ceil((2.4-countT)/0.8))), up=go?(1-goT)*(1-goT)*Ht*0.5:0; cx.globalAlpha=go?Math.max(0,Math.min(1,goT*2)):1;
      cx.fillStyle='rgba(18,12,32,.88)'; kRR(cx,Wd/2-s*4.4,y-s*1.5-up,s*8.8,s*3,s*0.8); cx.fill(); cx.strokeStyle='rgba(255,255,255,.22)'; cx.lineWidth=2; cx.stroke();
      for(let k=0;k<3;k++){ const x=Wd/2+(k-1)*s*2.7, on=k<lit, c=go?'60,230,120':'255,64,48'; if(on) cx.drawImage(puffTex(c),x-s*2.1,y-s*2.1-up,s*4.2,s*4.2); cx.fillStyle=on?'rgb('+c+')':'#3A3048'; cx.beginPath(); cx.arc(x,y-up,s,0,7); cx.fill(); cx.fillStyle='rgba(255,255,255,'+(on?'.6':'.14')+')'; cx.beginPath(); cx.ellipse(x-s*0.3,y-s*0.38-up,s*0.32,s*0.2,-0.6,0,7); cx.fill(); }
      cx.globalAlpha=1; }
    const CONF=['#F0B429','#E2452F','#36B7A8','#6C8CFF','#FF8FB3','#FFFFFF'];
    function confetti(){ for(let i=0;i<90;i++){ const a=(i*0.6180339)%1, b=(i*0.754877)%1, c=(i*0.569840)%1, t=finT*(0.42+b*0.4)-c*0.35; if(t<0||t>1.15) continue; const x=(a+Math.sin(finT*2+i)*0.02)*Wd, y=t*Ht*1.05-20, w=Math.max(5,Wd*0.009)*(0.7+b*0.7);
        cx.fillStyle=CONF[i%6]; cx.fillRect(x-w/2,y,w*Math.abs(Math.cos(finT*6+i*1.7)),w*1.5); } }
    /* the position marker wears the chosen racer's face, not a generic bee */
    /* THE HUD IS WRITTEN, NEVER REBUILT. Six times a second the whole position bar (four avatars and a flag)
       was torn down and made again with innerHTML; now every node is made once and only what changed is touched. */
    const HUD=(()=>{ const $=q=>host.querySelector(q), pb=$('#sg-pb'), avOf=(id,z)=>{ try{ return (window.SB_AVATAR&&SB_AVATAR(id,z))||''; }catch(e){ return ''; } };
      const mk=(cls,html,col,title)=>{ const t=document.createElement('span'), d=document.createElement('span'); t.className='sg-pb-t'; d.className='sg-pb-dot'+cls; d.innerHTML=html; if(col) d.style.background=col; if(title) d.title=title; t.appendChild(d); pb.appendChild(t); return t; };
      const dots=rivals.map((r,i)=>mk(i%2?' lo':' hi',avOf(r.face,18),r.col,r.name)), me=mk(' me','<span class="sg-pb-av">'+avOf(HERO,24)+'</span>');
      return { place:$('#sg-pos b'), lap:$('#sg-lap'), spd:$('#sg-spd'), dots, me, last:{} }; })();
    const put1=(k,el,s)=>{ if(HUD.last[k]!==s){ HUD.last[k]=s; if(el.firstChild&&el.firstChild.nodeType===3) el.firstChild.data=s; else el.textContent=s; } };
    const slide=(k,el,z)=>{ const s=(Math.max(0,Math.min(99,z/TOTAL*100))).toFixed(1); if(HUD.last[k]!==s){ HUD.last[k]=s; el.style.transform='translateX('+s+'%)'; } };
    function updateHud(){
      put1('p',HUD.place,ORD1[result?result.place:placeNow()]); if(!held) renderHold();
      put1('l',HUD.lap,lap>=CFG.laps?'Last lap':'Lap '+Math.min(CFG.laps,lap)+'/'+CFG.laps);
      put1('s',HUD.spd,Math.round(v/maxV*180)+' km/h');
      for(let i=0;i<rivals.length;i++) slide(i,HUD.dots[i],rivals[i].z); slide('me',HUD.me,pos);
      let ch=null; for(let i=0;i<rivals.length;i++){ const r=rivals[i]; if(!r.fin&&r.z>pos+segLen*4&&(!ch||r.z<ch.z)) ch=r; } _chase=ch; }

    /* ---- loop: real time, fixed step (spec §1.4, sgLoop) ----
       Physics advances in 1/120 s steps, as many as real time needs, so a race takes the same
       time on a slow phone as on a fast laptop (GP7). The picture is drawn once a frame, BETWEEN the
       last two steps: everything that moves (you, the camera, every rival) is put at its place at that
       moment, so nothing judders. Only the kart's distance used to be carried forward. */
    const loopFn=window.sgLoop;   // the engine kit's one clock (it also holds while a miss card is up)
    let _pp=0, _px=0, _pc=0, _py=0, finT=0, hudAt=0, seenPlace=0, seenAt=0, closeSaid=false, bumpAt=-9, _lit=0;
    function keep(){ _pp=pos; _px=playerX; _pc=camLag; _py=yawS; for(let i=0;i<rivals.length;i++){ const r=rivals[i]; r.pz=r.z; r.px=r.x; r.pyaw=r.yaw; } }
    /* the race takes its place on the grid, and the lamps come on */
    function startGrid(){ countT=countFrom=3.2; introT=STILL?0:1; _lit=0; mode='count'; hudAt=0; }
    function step(dt){ if(over&&mode!=='finish') return;
      keep(); raceClock+=dt; if(shakeT>0) shakeT-=dt; if(goT>0) goT=Math.max(0,goT-dt*1.1);
      if(mode==='count'){ countT-=dt; bumpT+=dt; introT=Math.max(0,introT-dt/1.7);
        if(countFrom>1.5){ const lit=Math.ceil((2.4-countT)/0.8); if(lit>_lit&&lit<=3){ _lit=lit; SND.beep(false); } }
        if(countT<=0){ if(countFrom>1.5){ goT=1; SND.beep(true); ban('Go!','big',900,2); } mode='race'; } return; }
      if(mode==='race'){ let ts=1; if(introT>0) introT=Math.max(0,introT-dt/1.7);
        if(slowT>0){ slowT=_fast?0:Math.max(0,slowT-dt); const q=1-slowT/1.1; ts=0.3+0.7*q*q; }
        update(dt*ts); return; }
      if(mode==='finish') coast(dt); }
    /* PERFORMANCE (§2.9): drawDist 100 → 70 under 50fps and back above 58; puffs capped 120, halved while
       slow. Measured on the frame clock, not guessed from the device. It is how far the FINE detail reaches
       (tufts, the worn line), and that reach (ddE) moves a little a frame: rivals, boxes and landmarks used
       to blink out and back each time it flipped, 16 times in 40 s on a phone. */
    let _fps=60, _fT=0, _slow=false, _ddPin=0;   // _ddPin: a test measuring the world at a fixed range pins it (window._race.pinDraw)
    function render(alpha){ const now=performance.now(); if(_fT){ const f=1000/Math.max(1,now-_fT); _fps+=(Math.min(120,f)-_fps)*0.05; if(_fps<44) slowFor+=1/Math.max(4,f); } _fT=now;
      if(_ddPin) drawDist=ddE=_ddPin; else { if(!_slow&&_fps<50){ _slow=true; drawDist=70; } else if(_slow&&_fps>58){ _slow=false; drawDist=100; }
        ddE+=Math.max(-0.5,Math.min(0.5,drawDist-ddE)); }
      const a=Math.max(0,Math.min(1,alpha||0)), P0=pos, X0=playerX, C0=camLag, Y0=yawS;
      /* a hook (or a lap probe) that moved the race is a cut, not a motion: nothing is drawn between */
      if(Math.abs(P0-_pp)<segLen*3){ pos=_pp+(P0-_pp)*a; playerX=_px+(X0-_px)*a; camLag=_pc+(C0-_pc)*a; yawS=_py+(Y0-_py)*a; }
      for(let i=0;i<rivals.length;i++){ const r=rivals[i]; r.tz=r.z; r.tx=r.x; r.tyaw=r.yaw; if(Math.abs(r.z-r.pz)<segLen*3){ r.z=r.pz+(r.z-r.pz)*a; r.x=r.px+(r.x-r.px)*a; r.yaw=r.pyaw+(r.yaw-r.pyaw)*a; } }
      const sh=shakeT>0&&!STILL?shakeT/0.3:0;
      try{ if(sh) cx.setTransform(dpr,0,0,dpr,Math.round(Math.sin(raceClock*71)*2.4*sh*dpr),Math.round(Math.cos(raceClock*59)*2.4*sh*dpr)); draw(); }   // whole pixels: a part of one opens a hairline between every two bands
      finally { if(sh) cx.setTransform(dpr,0,0,dpr,0,0); pos=P0; playerX=X0; camLag=C0; yawS=Y0; for(let i=0;i<rivals.length;i++){ const r=rivals[i]; r.z=r.tz; r.x=r.tx; r.yaw=r.tyaw; } }
      if(now-hudAt>=100){ hudAt=now; updateHud(); banOff(); raceTalk(now);
        if(mode==='race'||mode==='finish') SND.tick(v/maxV,offGrass,drifting,boostT>0); else if(mode==='count') SND.tick(0.1+0.09*_lit,false,false,false); } }
    /* what the race says about itself, looked at ten times a second: a place won or lost (once it has held
       for a moment, so two karts level with each other do not chatter), and a finish that is close */
    function raceTalk(now){ if(mode!=='race') return; const p=placeNow();
      if(p!==seenPlace){ if(!seenPlace||raceT<2.5){ seenPlace=p; seenAt=now; } else if(!seenAt) seenAt=now; else if(now-seenAt>260){
          if(p<seenPlace){ ban(p===1?'You lead!':ORD1[p]+' place!','good',1100,1); SND.up(); } else ban('Down to '+ORD1[p],'bad',1000,0);
          seenPlace=p; seenAt=0; } } else seenAt=0;
      if(!closeSaid&&TOTAL-pos<segLen*150&&TOTAL-pos>segLen*30){ for(let i=0;i<rivals.length;i++) if(!rivals[i].fin&&Math.abs(rivals[i].z-pos)<segLen*9){ closeSaid=true; ban('Photo finish!','big',1500,3); break; } } }

    /* Puffs are spawned where the kart was DRAWN (last frame's px/py/pw), so they leave
       from the pipes and the tyres, then drift toward the camera and fade. One pool of 120, made once. */
    const parts=[]; for(let i=0;i<120;i++) parts.push({x:0,y:0,vx:0,vy:0,r:0,gr:0,life:0,max:1,col:'',a:0});
    const puffN=()=>{ let n=0; for(let i=0;i<parts.length;i++) if(parts[i].life>0) n++; return n; };
    /* a puff is a soft cloud, not a disc: one radial-gradient sprite per colour, built once */
    const _puffTex={};
    function puffTex(col){ if(_puffTex[col]) return _puffTex[col];
      const pc=document.createElement('canvas'); pc.width=pc.height=64; const g2=pc.getContext('2d');
      const rg=g2.createRadialGradient(32,32,0,32,32,32);
      rg.addColorStop(0,'rgba('+col+',1)'); rg.addColorStop(0.45,'rgba('+col+',.7)'); rg.addColorStop(1,'rgba('+col+',0)');
      g2.fillStyle=rg; g2.fillRect(0,0,64,64); return (_puffTex[col]=pc); }
    function puff(x,y,vx,vy,r,gr,life,col,a){ const cap=_slow?60:120; let q=null, n=0; for(let i=0;i<parts.length;i++){ if(parts[i].life>0) n++; else if(!q) q=parts[i]; } if(!q||n>=cap) return;
      q.x=x; q.y=y; q.vx=vx; q.vy=vy; q.r=r; q.gr=gr; q.life=q.max=life; q.col=col; q.a=a; }
    function kartFx(dt){ for(let i=0;i<parts.length;i++){ const q=parts[i]; if(q.life<=0) continue; q.life-=dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.r+=q.gr*dt; q.vx*=0.985; }
      if(!_kpw||_fast) return; const vf=v/maxV, P=_kpw, X=_kartPx, Y=_kpy, rn=Math.random;
      const hit=r=>rn()<r*dt;
      if(vf>0.05 && hit(boostT>0?34:9+vf*7)) for(let k=-1;k<2;k+=2) puff(X+k*0.08*P,Y-0.11*P,(rn()-0.5)*P*0.3,P*(0.5+rn()*0.4),P*0.04,P*0.16,0.45,boostT>0?'255,190,120':trailCol(),boostT>0?0.4:0.28);
      const onVerge=Math.abs(playerX)>0.9;
      if(vf>0.08 && onVerge && hit(34)) for(let k=-1;k<2;k+=2) puff(X+k*0.37*P,Y-0.03*P,k*P*(0.3+rn()*0.5),P*(0.7+rn()*0.6),P*0.06,P*0.34,0.6,DUST,0.5);
      if((braking||drifting) && vf>0.45 && hit(drifting?46:26)) for(let k=-1;k<2;k+=2) puff(X+k*0.37*P,Y-0.02*P,k*P*0.2,P*(0.6+rn()*0.4),P*0.05,P*0.28,0.5,'245,245,248',0.45);
    }
    /* the bot drivers the acceptance tests race with (window._race.bot): a racing-line driver
       that steers onto LINE and lifts for the tight bends, and a random one. Never in play. */
    function botDrive(dt){ const n=Math.floor(pos/segLen), vf=v/maxV, sg=segs[n%segs.length];
      if(bot.drive==='human'){ /* a child at the wheel: sees where the kart was 0.3s ago, steers full or not at all,
           lifts late for the tight bends (the 300ms-reaction driver of tools/game-bench) */
        (bot.hist=bot.hist||[]).push([playerX,idealX(n+4)]); const old=bot.hist.length>36?bot.hist.shift():bot.hist[0];
        const err=old[1]-old[0]; steer=Math.abs(err)>0.14?Math.sign(err):0;
        let c=0; for(let k=4;k<16;k++) c=Math.max(c,Math.abs(segs[(n+k)%segs.length].curve||0));
        braking=c>=4&&vf>0.8; }
      else if(bot.drive==='random'){ bot.t=(bot.t||0)-dt; if(bot.t<=0){ const r=bot.rng(); steer=r<0.36?-1:r<0.72?1:0; bot.t=0.25+bot.rng()*0.45; } braking=false; }
      else { let tgt=idealX(n+4); const pushNow=(sg.curve||0)*vf*vf*PULL;
        /* a racing driver steps round a hazard on its line and back */
        const pm=pos%trackLen; hazards.forEach(h=>{ let d=h.seg*segLen-pm; if(d<0) d+=trackLen; if(d>0&&d<segLen*14&&Math.abs(h.off-tgt)<0.5) tgt=h.off>tgt?h.off-0.55:h.off+0.55; });
        tgt=Math.max(-0.85,Math.min(0.85,tgt));
        const want=(tgt-playerX)/0.25+pushNow, cap=2.2*Math.max(0.42,vf);
        steer=Math.max(-1,Math.min(1,want/cap));
        let c=0; for(let k=0;k<22;k++) c=Math.max(c,Math.abs(segs[(n+k)%segs.length].curve||0));
        braking=c*vf*PULL>2.2*0.86; }
      if(held){ const id=held.id; let go=id!=='oil'&&id!=='gust';
        if(id==='oil') go=rivals.some(r=>!r.fin&&pos-r.z>0&&pos-r.z<segLen*6);
        if(id==='gust') go=rivals.some(r=>!r.fin&&r.z-pos>0&&r.z-pos<segLen*25);
        if(go) fireHeld(); } }
    let ghost=null, gSamp=[], gBest=null, gAcc=0;
    const GKEY=opts.scene+'|'+diff;
    try{ ghost=((window.SB_STORE&&SB_STORE.getJSON('gpGhost',{}))||{})[GKEY]||null; if(ghost&&ghost.v!==2) ghost=null; }catch(e){ ghost=null; }   // v 2: samples run from where the lap began (an older ghost would drive beside the road)
    let steerS=0;                     // the wheel, a breath behind the thumb: the kart leans into a turn instead of jumping sideways
    const CROSS=(z,a,b,wrap)=>wrap?(z>a||z<=b):(z>a&&z<=b);
    function update(dt){ raceT+=dt; lapT+=dt; if(!held) renderHold();   // the slot's ghost follows your place (a DOM write only when it changes)
      if(bot&&bot.drive) botDrive(dt);
      boostT=Math.max(0,boostT-dt); if(boostT===0) boostMul=1; shieldT=Math.max(0,shieldT-dt); spinFlashT=Math.max(0,spinFlashT-dt);
      pSpinT=Math.max(0,pSpinT-dt); pSlowT=Math.max(0,pSlowT-dt);
      /* THE BAND UNDER THE KART, ON EVERY LAP. This read the last band of the track from lap 2 on
         (pos was never wrapped), so for half the race no bend pushed, no drift charged and no bend
         could be clean: the kart drove itself. tests/gp-smooth.cjs drives the same bend on both laps. */
      const nb=Math.floor((pos%trackLen)/segLen)%N, seg=segs[nb];
      /* Steering was halved in an earlier tuning pass to stop a tap leaping across the
         road. It overshot: at 1.1 a full crossing took 1.8 SECONDS of holding, which is
         what "it's just self-driving, it's not gonna let me swerve" describes. Back to
         2.2 — the road crosses in 0.9s, a tap still nudges, and the kart answers. */
      const dxs=dt*2.2*Math.max(0.42,v/maxV);
      steerS+=(steer-steerS)*(1-Math.pow(0.5,dt/(steer?0.022:0.014)));
      playerX+=steerS*dxs;
      /* THE ROAD PUSHES YOU OUT — WHILE IT BENDS, AND ONLY THEN. No memory (see CLAUDE.md
         "THE PUSH HAS NO MEMORY"): the bend under the kart NOW, times speed squared, times PULL. */
      const vf=v/maxV;
      push=(seg.curve||0)*vf*vf*PULL;
      playerX-=push*dt;
      playerX=Math.max(-1.2,Math.min(1.2,playerX));
      /* the kart's LOOK: nose into the steer (not a card tilting), further in a drift, treads rolling with
         the road, springs working harder the faster you go and hard on the grass */
      yawS += ((steer*(drifting?1.15:0.85)+(pSpinT>0?Math.sin(raceT*16)*0.9:0)) - yawS)*(1-Math.pow(0.5,dt/0.09));
      wheelPh = (wheelPh + (v/maxV)*dt*5.5)%1; bumpT+=dt; look2(dt,nb);
      kartFx(dt);
      camLag += ((playerX*CAM_FOLLOW)-camLag)*(1-Math.pow(0.5, dt/CAM_HALF));
      /* ±2% RUBBER BAND and a symmetric DRAFT (§2.5, owner): more than 12 bands behind the
         leader, +2% of top speed; within 3 bands behind any racer, +2% more. That is all —
         a lead earned by driving stays a lead (GP3). */
      let lead=0, dr=false; for(let i=0;i<rivals.length;i++){ const r=rivals[i]; if(r.fin) continue; if(r.z>lead) lead=r.z; const d=r.z-pos; if(d>0&&d<segLen*3) dr=true; }
      const band=lead-pos>segLen*12?0.02:0, draft=dr?0.02:0;
      const cap=pSpinT>0?0.35:pSlowT>0?0.6:1;
      const topV=maxV*boostMul*(1+band+draft)*cap;
      const offRoad=(playerX<-0.95||playerX>0.95);
      const curveNow=Math.abs(seg.curve||0);
      const wasDrift=drifting;
      drifting=!offRoad&&braking&&curveNow>=2&&steer*(seg.curve||0)>0&&v>maxV*0.55;
      if(offRoad){
        // the grass rolls the kart to a FULL STOP — no throttle off the tarmac; steering
        // still works at a standstill, so you steer back on and pull away again
        v=Math.max(0, v-(maxV/0.9)*dt);
        if(!offGrass){ offGrass=true; shakeT=0.3; SND.thud(); ban('Steer back to the road','bad',1300,1); }
      } else if(drifting){
        /* A DRIFT: the brake held INTO a bend, steering with it. It scrubs speed gently (to 62%)
           instead of braking hard, and charges the mini-turbo; a clean previous bend charges it
           half as fast again. */
        offGrass=false; const d0=driftT; driftT+=dt*(cleanBoost?1.5:1); if((d0<0.8&&driftT>=0.8)||(d0<1.6&&driftT>=1.6)) SND.tone(driftT>=1.6?990:740,0,0.09,'triangle',0.09);
        v=Math.max(maxV*0.62, v-(maxV/2.4)*dt);
      } else if(braking){
        offGrass=false;
        /* a real lift, not a tap: down to ~46% in about a second, which is what a
           curve-5 bend wants. It never stops the kart — a brake that could park you
           on the racing line would be a way to hide from the race. */
        v=Math.max(maxV*0.34, v-(maxV/1.05)*dt);
      } else {
        offGrass=false;
        if(v>topV) v=Math.max(topV, v-maxV*1.6*dt);   // a spin or a slow bites; a boost ending eases off
        else v=Math.min(topV, v+accel*(boostT>0?2.4:1)*dt);             // tarmac: accelerate up to top speed (a boost gets there sooner)
      }
      /* let go of a drift after 0.8s or 1.6s: ×1.15 or ×1.3 for a second */
      if(wasDrift&&!drifting){ const m=driftT>=1.6?1.3:driftT>=0.8?1.15:0;
        if(m){ if(boostT<=0||boostMul<=m){ boostT=Math.max(boostT,1); boostMul=Math.max(boostMul,m); } drivePts+=m>1.2?20:10; drifts++; cleanBoost=0;
          SND.whoosh(); ban(m>1.2?'Big drift boost!':'Drift boost!','good',1000,1); }
        driftT=0; }
      /* CLEAN-LINE BONUS: a bend (curve 2+) taken without touching the edge, left at >85% */
      if(curveNow>=2){ if(!bendIn) bendIn={clean:true}; if(Math.abs(playerX)>0.9) bendIn.clean=false; }
      else if(bendIn){ if(bendIn.clean&&v>maxV*0.85){ cleanBends++; drivePts+=25; cleanBoost=1; } else cleanBoost=0; bendIn=null; }
      const pm=pos%trackLen;
      // tol ≈ half a kart-width in lane units — so a hit needs a real overlap, matching what you see
      const CATCH=0.34;
      /* hazards cost speed (×0.55, §2.3); the Shield rides through them */
      if(shieldT<=0&&!noHaz) for(let i=0;i<hazards.length;i++){ const h=hazards[i]; if(h.hitT>raceT) continue; let d=Math.abs(pm-h.seg*segLen); d=Math.min(d,trackLen-d);
        if(d<segLen*0.9 && Math.abs(playerX-h.off)<CATCH && v>maxV*0.25){ h.hitT=raceT+1.4;
          v*=0.55; spinFlashT=0.4; shakeT=0.3; SND.thud(); ban(h.kind==='cop'?'Pulled over by the police!':'You slipped on oil','bad',1300,1); } }
      /* THE BOX IS SWEPT, NOT SAMPLED. This used to ask "is the box inside a 1.6-segment
         window THIS frame?", which is a point test against a fixed window and therefore
         frame-rate dependent: at 60fps the kart covers 0.77 of a segment per frame and you
         get two chances, but a 100ms hitch — measured, they happen — carries it 4.6
         segments and straight past the window with no chance at all. That is the reported
         "the box didn't trigger", and it is the same bug as the reported lag.
         Now it asks "did we CROSS the box between the last frame and this one?", which is
         true however long the frame took. */
      const _prevPm=pm;
      pos+=v*dt;
      const _pm2=pos%trackLen;
      const _wrapped=_pm2<_prevPm;                    // crossed the start/finish this frame
      let gate=null;
      for(let i=0;i<items.length;i++){ const it=items[i]; if(it.gone) continue; const iz=it.seg*segLen;
        const crossed=_wrapped ? (iz>_prevPm || iz<=_pm2) : (iz>_prevPm && iz<=_pm2);
        if(crossed && Math.abs(playerX-it.off)<CATCH){ it.gone=true; gate=it; } }
      /* the ghost of this lap, ten samples a second: how far along it you were and how far across */
      gAcc+=dt; if(gAcc>=0.1){ gAcc-=0.1; gSamp.push([+((pos-lapStart(lap))/segLen).toFixed(1),+playerX.toFixed(2)]); }
      const nl=Math.max(1,1+Math.floor((pos-OFF)/trackLen));
      if(nl>lap){ lapTimes.push(+lapT.toFixed(2)); if(!gBest||lapT<gBest.t) gBest={t:+lapT.toFixed(2),s:gSamp}; gSamp=[]; lapT=0;
        if(nl<=CFG.laps){ lap=nl; for(let i=0;i<items.length;i++) items[i].gone=boxesOff; SND.lap(); ban(lap===CFG.laps?'Last lap!':'Lap '+lap,'big',1600,3); } }
      moveRivals(dt);
      if(pos>=TOTAL){ over=true; return finish(); }
      if(gate) spellGate(); }
    /* what only the picture reads: how far a boost throws the kart forward, the lean the bend gives it,
       and the hop as the road drops away over a crest */
    function look2(dt,nb){ const vf=v/maxV, tg=boostT>0?1:pSpinT>0||pSlowT>0?-0.35:braking?-0.3:0; surge+=(tg-surge)*(1-Math.pow(0.5,dt/0.16));
      bendYaw+=(Math.max(-0.3,Math.min(0.3,CV[nb]*0.05*vf))-bendYaw)*(1-Math.pow(0.5,dt/0.18));
      if(STILL) return; const drop=SL[(nb+N-4)%N]-SL[(nb+4)%N]; if(hopY<=0&&hopV<=0&&drop>0.055&&vf>0.8) hopV=34*Math.min(1.5,drop/0.08);
      if(hopY>0||hopV>0){ hopV-=130*dt; hopY+=hopV*dt; if(hopY<=0){ hopY=0; hopV=0; } } }

    /* ---- THE RIVALS RACE ---- They used to slide: no push off the line (full speed on the first frame), a
       sine wave for a line, straight through each other and through you. Now each one drives: it pulls away
       as you do, takes the racing line in its own lane, eases a little for a big bend, steps round oil and
       the police, moves out to pass whoever is slower in front, and rubs shoulders with anyone beside it.
       All of it from the track and the seed: no dice, so the same race runs the same twice. */
    const BODY_Z=segLen*4.2, BODY_X=0.37;    // how close two karts are when they touch: a kart is 4.2 bands long at the road's scale
    function moveRivals(dt){ const live=!over;
      for(let i=0;i<rivals.length;i++){ const r=rivals[i];
        r.spin=Math.max(0,r.spin-dt); r.slow=Math.max(0,r.slow-dt); r.shield=Math.max(0,r.shield-dt); r.boostT=Math.max(0,r.boostT-dt); if(!r.boostT) r.boostMul=1;
        const n=Math.floor((r.z%trackLen)/segLen)%N, cv=CV[n];
        let rs=r.spd*r.boostMul*(1+0.012*Math.sin(r.z/segLen/64+r.ph*6.283)-0.012*Math.min(1,Math.abs(cv)/5)); if(r.spin>0) rs*=0.28; else if(r.slow>0) rs*=0.55;
        const gap=pos-r.z; rs+= gap>segLen*12?maxV*0.01: gap<-segLen*12?-maxV*0.02:0;   // far ahead of you they ease off by 2%, far behind they press by 1% — a lead you earned holds (GP3)
        let tx=Math.max(-0.72,Math.min(0.72,idealX(n+5)*0.95+r.lane)), dr=false;
        for(let k=0;k<FIELD.length;k++){ const o=FIELD[k]; if(o===r||o.fin) continue; const d=o.z-r.z; if(d>0&&d<segLen*3) dr=true;
          /* someone slower in front, in this lane: go round, on the side with more road, and stay there till past */
          if(d>0&&d<segLen*9&&r.v>=o.v-maxV*0.02&&Math.abs(o.x-r.x)<0.44&&r.passT<=0){ r.side=o.x>0.05?-1:o.x<-0.05?1:(i%2?1:-1); r.passT=0.9; r.over=o; } }
        if(dr&&gap<=segLen*12) rs+=maxV*0.02;   // the tow is for the fight you are in, never a second push on top of the band
        if(r.passT>0){ r.passT-=dt; const o=r.over; if(o&&Math.abs(o.z-r.z)<segLen*12) tx=Math.max(-0.8,Math.min(0.8,o.x+r.side*0.52)); }
        const zm=r.z%trackLen; if(!noHaz) for(let k=0;k<hazards.length;k++){ let d=hazards[k].seg*segLen-zm; if(d<0) d+=trackLen; if(d<segLen*16){ const h=hazards[k].off; if(Math.abs(h-tx)<0.44) tx=h>tx?(h-0.5<-0.85?h+0.5:h-0.5):(h+0.5>0.85?h-0.5:h+0.5); } }
        if(r.fin){ rs=maxV*0.2; tx=r.lane*2; } else if(r.shove){ r.x+=r.shove*dt*3; r.shove*=Math.pow(0.5,dt/0.12); if(Math.abs(r.shove)<0.01) r.shove=0; }
        r.v=r.v<rs?Math.min(rs,r.v+accel*(r.boostT>0?2.4:1)*dt):Math.max(rs,r.v-(r.fin?maxV/2.8:maxV*1.4)*dt);   // over the line everyone rolls on as you do
        const go=Math.min(1,r.v/(maxV*0.3)), want=Math.max(-1,Math.min(1,(tx-r.x)*2.6))*go; r.vx+=(want-r.vx)*(1-Math.pow(0.5,dt/0.07)); r.x=Math.max(-0.9,Math.min(0.9,r.x+r.vx*dt));
        r.yaw+=(Math.max(-0.75,Math.min(0.75,r.vx*0.75+cv*0.05*go))-r.yaw)*(1-Math.pow(0.5,dt/0.09));
        const pz=zm; r.z+=r.v*dt; const nz=r.z%trackLen, wr=nz<pz;
        /* a rival's box: it turns one into a power-up every 1/pw boxes, chosen by the same
           table from ITS place — deterministic, never a dice roll */
        for(let k=0;k<zoneSegs.length;k++) if(CROSS(zoneSegs[k]*segLen,pz,nz,wr)){ r.zk++;
          if(live&&!r.fin&&!noRivalPw&&Math.floor(r.zk*r.pw)>Math.floor((r.zk-1)*r.pw)){ const id=gpPowerFor(placeOf(r.z),CFG.rivals+1,behindLap(r.z)); usePower(id,false,r); r.used=(r.used||0)+1; } }
        if(!r.fin&&r.z>=TOTAL){ r.fin=true; r.finT=raceT; } }
      /* side by side is side by side: two karts that touch push each other apart, you a little, them more */
      for(let i=0;i<rivals.length;i++){ const r=rivals[i];
        for(let k=i+1;k<rivals.length;k++){ const o=rivals[k], ov=rub(r.z-o.z,r.x-o.x); if(ov){ const s=(r.x>=o.x?1:-1)*ov*Math.min(1,dt*7)*0.5; r.x+=s; o.x-=s; } }
        if(live&&!(r.fin)){ const ov=rub(r.z-pos,r.x-playerX); if(ov){ const s=(r.x>=playerX?1:-1)*ov*Math.min(1,dt*9); r.x+=s*0.75; playerX-=s*0.25;
            if(ov>0.05&&raceT-bumpAt>0.9&&v>maxV*0.3){ bumpAt=raceT; shakeT=Math.max(shakeT,0.18); SND.thud(); } } } } }
    const rub=(dz,dx)=>{ dz=dz<0?-dz:dz; dx=dx<0?-dx:dx; return dz<BODY_Z&&dx<BODY_X?(BODY_X-dx)*(1-dz/BODY_Z*0.5):0; };
    /* over the line: the kart rolls on under the gantry, the camera falls back, the paper comes down */
    function coast(dt){ finT+=dt; const ts=finT<0.8?0.4+0.6*finT/0.8:1; dt*=ts; introT=Math.min(0.72,finT/1.8*0.72); bumpT+=dt;
      v=Math.max(maxV*0.2,v-(maxV/2.8)*dt); pos+=v*dt; playerX+=(0-playerX)*(1-Math.pow(0.5,dt/0.5)); yawS+=(Math.sin(finT*2.2)*0.22-yawS)*(1-Math.pow(0.5,dt/0.12)); wheelPh=(wheelPh+v/maxV*dt*5.5)%1;
      camLag+=((playerX*CAM_FOLLOW)-camLag)*(1-Math.pow(0.5,dt/CAM_HALF)); braking=false; boostT=0; boostMul=1; look2(dt,Math.floor((pos%trackLen)/segLen)%N); kartFx(dt); moveRivals(dt);
      if(finT>2.6) showCard(); }

    /* THE FINISH (§2.6). Stars by place AND words (gpStars: the lower of the two — 0/6 earns none). Score = place points + driving points (clean bends,
       drift mini-turbos) + 50 for each box word right. Coins only for words: one per box word
       right as it was spelled (payG), and the contest coin only for a podium with 70% or more
       of the box words right — never for finishing. The card prints the coins the LEDGER moved
       (GP11). The word level hears box words right ÷ box words met; the place never moves it. */
    const E0=(()=>{ try{ return typeof earnedSoFar==='function'?earnedSoFar():0; }catch(e){ return 0; } })();
    let result=null, showCard=()=>{};
    function finish(){ letGo(); unbind(); braking=false; steer=0;
      try{ updateHud(); }catch(e){}
      const place=1+rivals.filter(r=>r.fin).length;
      const win=place===1, stars=gpStars(place,right,met);   // place AND words: 0/6 earns no star at any place (P1.21)
      const placePts=Math.max(0,6-place)*250, wordPts=50*right, score=placePts+drivePts+wordPts;
      const pct=met?right/met:0;
      const podium=place<=3&&met>0&&pct>=0.7;   // the contest coin: a podium with 70% of the box words right — never for finishing
      let contest=0; try{ contest=podium?addCoins('contest'):0; }catch(e){ contest=0; }
      const coins=Math.max(0,((()=>{ try{ return earnedSoFar(); }catch(e){ return E0; } })())-E0);
      let lvl=null; if(met>0&&window.SB_LEVEL&&typeof SB_LEVEL.after==='function'){ try{ lvl=SB_LEVEL.after('beeGrandPrix',pct); }catch(e){ lvl=null; } }
      const st=gpStat(); st.races=(st.races||0)+1;
      /* the ghost: this race's best lap, kept if it beats the one on this device */
      const laps=lapTimes.filter(t=>t>5&&t<9999), best=laps.length?Math.min(...laps):null;
      let newBest=false; if(gBest&&best!=null&&gBest.t===best&&gBest.s.length>20&&(!ghost||best<ghost.t)){ newBest=true;
        try{ const all=SB_STORE.getJSON('gpGhost',{})||{}; all[GKEY]={t:best,s:gBest.s,v:2}; SB_STORE.setJSON('gpGhost',all); }catch(e){} }
      /* the Cup: points for the finishing order (rivals still racing are placed by how far they got) */
      let cupDone=false;
      if(CUP){ const order=rivals.filter(r=>r.fin).sort((a,b)=>a.finT-b.finT).map(r=>r.id);
        const rest=rivals.filter(r=>!r.fin).sort((a,b)=>b.z-a.z).map(r=>r.id);
        const all=order.concat(['me'],rest); CUP.pts=CUP.pts||{};
        all.forEach((id,i)=>{ CUP.pts[id]=(CUP.pts[id]||0)+(GP_CUP_PTS[i]||0); });
        CUP.races=(CUP.races||[]).concat([{scene:opts.scene,place}]); cupDone=CUP.i>=GP_CUP.length-1;
        if(cupDone){ st.cups=(st.cups||0)+1; } }
      try{ save(); }catch(e){}
      result={ place, win, stars, score, placePts, drivePts, wordPts, met, right, clean, pct, coins, contest, best, newBest, earned:earned.slice(), used:used.slice(), lvl, laps, raceT:+raceT.toFixed(1), cup:CUP?{i:CUP.i,pts:{...CUP.pts},done:cupDone}:null };
      /* THE FINISH IS A MOMENT. The card used to land on the very frame the line was crossed: the race's
         best second was never seen. Everything is counted here, at once (result, coins, the level, the
         ghost); then the kart rolls on under the gantry for a breath, and the card comes up. A bot, a
         test running fast and a child who asked for less movement get the card straight away. */
      ban(ORD1[place]+' place!','big',2400,5); SND.lap();
      showCard=()=>{ showCard=()=>{}; mode='done'; try{ loop&&loop.stop(); }catch(e){} SND.end(); banEl.className='gp-ban'; drawCard(); };
      if(_fast||(bot&&bot.drive)||STILL||document.hidden) showCard(); else { mode='finish'; finT=0; introT=0; }
    function drawCard(){
      const ORD=ORD1;
      const el=host.querySelector('#sg-card'); if(!el){ done({win,score,stars}); return; }
      /* words: missed first — they are the reason to look */
      const words=gpRound.slice().sort((a,b)=>(a.ok?1:0)-(b.ok?1:0));
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words,
        title:(ORD[place]||(place+'th'))+' across the line', sub:CUP?('The Cup · race '+(CUP.i+1)+' of '+GP_CUP.length+' · '+GP_CUP[CUP.i].label):'',
        pay:false, keep:false, contLabel:CUP&&!cupDone?('Next race: '+GP_TRACK_NAME[GP_CUP[CUP.i+1].scene]):(CUP?'See the Cup':'Done') });
      const fmt=t=>t==null?'—':(Math.floor(t/60)+':'+String((t%60).toFixed(1)).padStart(4,'0'));
      const miss=gpRound.filter(r=>!r.ok);
      const pw=a=>a.length?a.map(id=>'<span class="gp-pw-i" title="'+GP_NAME[id]+'">'+PWSVG[id]+'</span>').join(''):'<i>none</i>';
      const extra=document.createElement('div'); extra.className='gp-fin';
      extra.innerHTML=
        '<div class="gp-fin-row"><span>Best lap</span><b>'+fmt(best)+(newBest?' <em class="gp-fin-new">new ghost</em>':'')+'</b></div>'+
        '<div class="gp-fin-row"><span>Box words</span><b data-gp-words>'+right+' of '+met+' right'+(clean?' · '+clean+' Clean':'')+'</b></div>'+
        '<div class="gp-fin-row"><span>Power-ups</span><b>earned '+earned.length+' '+pw(earned)+' · used '+used.length+'</b></div>'+
        '<div class="gp-fin-row"><span>Driving</span><b>'+cleanBends+' clean bend'+(cleanBends===1?'':'s')+' · '+drifts+' drift'+(drifts===1?'':'s')+' · '+drivePts+' points</b></div>'+
        '<div class="gp-fin-row"><span>Coins</span><b data-gp-coins="'+coins+'">'+coins+' coin'+(coins===1?'':'s')+(contest?' (a podium with 70% of the words right)':'')+'</b></div>'+
        (lvl&&lvl.dropped?'<div class="gp-fin-kind">'+esc2(lvl.line||('Let’s warm up on '+lvl.level+'. You can move back up any time.'))+'</div>':'')+
        (lvl&&lvl.offerUp?'<button class="sg-rbtn" id="gp-up">Ready for '+esc2((SB_LEVEL.LABEL&&SB_LEVEL.LABEL[lvl.offerUp])||lvl.offerUp)+'?</button>':'')+
        (miss.length?'<button class="sg-rbtn" id="gp-revise">Add missed words to revision</button>':'');
      if(CUP&&cupDone){ const tab=Object.entries(CUP.pts).sort((a,b)=>b[1]-a[1]);
        extra.innerHTML+='<div class="gp-cup"><b>The Cup — final standings</b>'+tab.map(([id,p],i)=>'<div class="gp-cup-r'+(id==='me'?' me':'')+'"><span>'+(i+1)+'</span><span>'+(id==='me'?'You':esc2((GP_CAST[id]||{}).name||id))+'</span><b>'+p+'</b></div>').join('')+'</div>'; }
      const btns=el.querySelector('.sg-end-btns'); if(btns) btns.parentNode.insertBefore(extra,btns); else el.querySelector('.sg-endcard').appendChild(extra);
      el.style.display='grid'; SGUI.bind(el);
      const up=el.querySelector('#gp-up'); if(up) up.onclick=()=>{ try{ SB_LEVEL.set('beeGrandPrix',lvl.offerUp); }catch(e){} up.disabled=true; up.textContent='Next race: '+((SB_LEVEL.LABEL&&SB_LEVEL.LABEL[lvl.offerUp])||lvl.offerUp)+' words'; };
      const rv=el.querySelector('#gp-revise'); if(rv) rv.onclick=()=>{ miss.forEach(m=>{ try{ addMiss({w:m.w,d:m.d||''},'mark'); }catch(e){} }); rv.disabled=true; rv.textContent='On your revision list'; };
      const again=el.querySelector('#sg-again'); if(CUP&&!cupDone&&again) again.textContent='Race it again';
      again.onclick=()=>{ el.style.display='none'; el.innerHTML=''; beeGrandPrix(host,{...opts0,cup:CUP?{...CUP,pts:CUP.ptsBefore||{},races:(CUP.races||[]).slice(0,-1)}:undefined},done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML='';
        if(CUP&&!cupDone){ beeGrandPrix(host,{...opts0,autoGo:true,cup:{...CUP,i:CUP.i+1,ptsBefore:{...CUP.pts}}},done); return; }
        done({win,score,stars}); }; } }


    /* ---- how to play ---- */
    host.style.position='relative';
    const intro=document.createElement('div'); intro.className='sg-howto';
    /* THE CARD IS SHORT: four pictures and a button. It was five lines of prose that nobody aged nine reads
       with a race waiting behind it. */
    const TCH=(()=>{ try{ return matchMedia('(pointer:coarse)').matches; }catch(e){ return false; } })();
    const how=(pic,b,t)=>'<li><span class="gp-how-pic">'+pic+'</span><span><b>'+b+'</b> '+t+'</span></li>';
    intro.innerHTML='<div class="sg-howto-card gp-how">'+
      '<div class="sg-howto-h">Bee Grand Prix</div>'+
      '<div class="sg-howto-sub">'+(CUP?('The Cup, race '+(CUP.i+1)+' of '+GP_CUP.length+': '+GP_TRACK_NAME[opts.scene]+' · '+GP_CUP[CUP.i].label+'. '):'')+CFG.laps+' laps against '+rivals.map(r=>esc2(r.name)).join(', ').replace(/, ([^,]*)$/,' and $1')+'.</div>'+
      '<div class="gp-how-grid">'+rivals.map(r=>{ let s=''; try{ s=window.SB_AVATAR?SB_AVATAR(r.face,44):''; }catch(e){} return '<span class="gp-how-r" style="--c:'+r.col+'">'+s+'</span>'; }).join('')+'</div>'+
      '<ol class="sg-howto-steps gp-how-l">'+
      how(SGUI.chev(-1)+SGUI.chev(1),'Steer','with '+(TCH?'the arrow buttons.':'← and →, or the arrow buttons.')+(LINE_ON?' The gold line on the road is the quick way round.':''))+
      how(GP_BRAKE(),'Brake','for the big bends'+(TCH?'':' (↓)')+'. Hold it into the bend and let go for a drift boost.')+
      how('<img src="app-art/gart/item-box.webp" loading="lazy" alt="" width="34" height="31">','Drive into a box','and spell its word to win a power-up.')+
      how(PWSVG.turbo,'Use it','with a tap on the round slot'+(TCH?'.':', or Space.'))+
      '</ol>'+
      '<button class="sg-rbtn go sg-howto-go" id="sg-howgo">To the grid</button></div>';
    host.appendChild(intro);
    intro.querySelector('#sg-howgo').onclick=()=>{ intro.remove(); startGrid(); };
    /* launched from the start menu, which already explained the race — and a race that
       waited for the phone to turn has no click left to skip this with */
    if(opts.autoGo){ intro.remove(); startGrid(); }
    renderHold();
    if(window.SB_DEBUG) window._race={ state:()=>({pos,TOTAL,trackLen,lap,mode,held:held&&held.id,full:!!(held&&held.full),slot:holdBtn.dataset.p||'',met,right,clean,combo:gpCombo,earned:earned.slice(),used:used.slice(),
      drivePts,cleanBends,drifts,driftT,raceT,lapT,lapTimes:lapTimes.slice(),hitsOnMe:hitsOnMe.slice(),blocked,diff,scene:opts.scene,seed:SEED,word:curW&&curW.w,drawDist,fps:Math.round(_fps),boost:[boostT,boostMul],shieldT,pSpinT,pSlowT,ghost:!!ghost,ghostDrawn:_ghostN,paint:PAINT,trail:TRAILC,cup:CUP?{i:CUP.i,pts:CUP.pts}:null,origin:ORG?ORG.origin:null,place:placeNow(),v,over,frame:_frameN,drawn:[DRAWN.pos,DRAWN.x],ban:banEl.classList.contains('on')?banEl.textContent:'',camz:CAMZ,finT,slowT,shake:shakeT,still:STILL,lineAt:OFF,cam:camLag,
      riv:rivals.map(r=>[r.z,r.x,r.v]),land:LAND,port:PORT,size:[Wd,Ht],hz:horizonY,rivScr:rivals.map(r=>r._sy==null?null:[r._sx,r._sy,r.z]),x:playerX,push,drift:push,steer,camLag,yaw:yawS,puffs:puffN(),kart:{x:_kartPx,y:_kpy,w:_kpw},join:_join&&{x:_join.x,y:_join.y,w:_join.w},dpr,screenX:_kartPx,mid:Wd/2,braking,vf:v/maxV,
      curveAhead:(function(){ const i=Math.floor(pos/segLen); let c=0;
        for(let k=6;k<26;k++){ const g=segs[(i+k)%segs.length]; if(g) c+=g.curve||0; } return +(c/20).toFixed(2); })()}),
      /* the size of everything, in road half-widths — what tests/gp-scale.cjs audits */
      scale:()=>{ const tr=sgTex('tree'), kinds={};
        ZONES.list.forEach(nm=>{ const z=ZONES.z[nm]; (z.props||[]).concat(z.lamps?[{k:'lamp',off:[1.62,1.62]}]:[]).concat(z.lanterns?[{k:'lantern',off:[1.75,1.75]}]:[]).forEach(r=>{
          let w,h,f; if(r.k==='tree'||r.k==='parktree'){ const s0=r.k==='tree'?1.1:0.78; w=s0*1.2; h=tr?s0*(tr.height/tr.width):null; f=0.15; }
          else { let bw=0,bh=0,ft=0, hmin=1e9; for(let v=0;v<GP_VAR[r.k];v++){ const b=GPS.box(r.k,v,WORLD); bw=Math.max(bw,b.bw); bh=Math.max(bh,b.bh); hmin=Math.min(hmin,b.bh); ft=Math.max(ft,b.foot); } w=bw; h=[hmin,bh]; f=ft; }
          const k=kinds[r.k]||(kinds[r.k]={w,h,foot:f,offMin:9,zones:[]}); k.offMin=Math.min(k.offMin,r.off[0]); k.zones.push(nm); }); });
        const counts={}; ZONES.list.forEach(nm=>counts[nm]={bands:0,dense:!!ZONES.z[nm].dense,kinds:{}});
        segs.forEach(sg=>{ const c2=counts[sg.zone]; c2.bands++; sg.sprites.forEach(sp=>{ if(sp.kind==='prop') c2.kinds[sp.p]=(c2.kinds[sp.p]||0)+1; }); });
        /* the closest any PLACED prop's footprint comes to the road's centre line */
        let clear={d:9,kind:null}; segs.forEach(sg=>sg.sprites.forEach(sp=>{ if(sp.kind!=='prop') return;
          const ft=(sp.p==='tree'||sp.p==='parktree')?0.15:sp.p==='lamp'?0.2:GPS.box(sp.p,sp.v,WORLD).foot, d=Math.abs(sp.off)-ft;
          if(d<clear.d) clear={d,kind:sp.p}; }));
        return { world:WORLD, zones:ZONES.list.slice(), cycle:zoneCycle.slice(), runs:runs.map(r=>r.name), kinds, counts, clear,
                 kartW:KART_W, kartH:KART_W*1.15, rivalW:KART_W, copW:COP_W, oilW:OIL_W, boxW:BOX_W, postH:POST_H, catchR:0.34, verge:1.42 }; },
      pace:(i,dz,x)=>{ const r=rivals[i]; if(r){ r.z=pos+dz; r.v=r.spd; if(x!=null){ r.x=x; r.vx=0; } } },
      rivZ:()=>rivals.map(r=>Math.round(r.z)),
      toZone:(nm,into)=>{ const r=runs.find(q=>q.name===nm); if(!r) return false; pos=(r.a+(into==null?Math.min(30,(r.b-r.a)>>2):into))*segLen; return true; },
      steerTo:(x)=>{playerX=x; camLag=x*CAM_FOLLOW;}, jump:(z)=>{pos=z;}, grant:(i,full)=>{held={id:typeof i==='string'?i:GP_TABLE[i||0],full:full!==false};renderHold();},
      setV:(f)=>{v=maxV*f;}, curveHere:()=>(segs[Math.floor((pos%trackLen)/segLen)]||{}).curve||0,
      /* handling probes: park the kart at the start of a long straight, or just inside the
         held part of a tight bend — first-lap positions, measured from the track itself */
      toStraight:(minLen)=>{ minLen=minLen||90; let run=0; for(let i=0;i<segs.length;i++){ run=(segs[i].curve===0)?run+1:0;
          if(run>=minLen){ pos=(i-minLen+1)*segLen; return true; } } return false; },
      /* the end of a tight bend that runs out onto a long straight — where a slide with
         memory shows itself: the push you feel belongs to a bend you have already left */
      toBendExit:(minC,minRun)=>{ minC=minC||3; minRun=minRun||55;
        for(let k=41;k<segs.length;k++){ if(segs[k].curve!==0||segs[k-1].curve===0) continue;
          let run=0; while(k+run<segs.length&&segs[k+run].curve===0) run++;
          let peak=0; for(let q=k-40;q<k;q++) peak=Math.max(peak,Math.abs(segs[q].curve));
          if(run>=minRun&&peak>=minC){ pos=(k-14)*segLen; return Math.sign(segs[k-14].curve)||Math.sign(segs[k-20].curve); } } return 0; },
      toBend:(minC)=>{ minC=minC||3; for(let i=40;i<segs.length;i++){ if(Math.abs(segs[i].curve)>=minC && Math.abs(segs[i-1].curve)<minC){ pos=i*segLen; return segs[i].curve; } } return 0; },
      toBox:()=>{ const pm=pos%trackLen, it=items.find(x=>!x.gone&&x.seg*segLen>pm+segLen*10);   // capture tooling: line up the next ? box
        if(it){ pos+= (it.seg-8)*segLen - pm; playerX=it.off; } },
      toHaz:(kind)=>{ const pm=pos%trackLen, h=hazards.find(x=>!x.hit&&(!kind||x.kind===kind)&&x.seg*segLen>pm+segLen*12);   // capture tooling: line up the next hazard
        if(h){ pos+= (h.seg-9)*segLen - pm; playerX=h.off; } },
      clearBoxes:()=>{ boxesOff=true; items.forEach(i=>i.gone=true); },   // capture tooling: no unplanned spell gates
      gateNow:()=>{ const pm=pos%trackLen, it=items.find(x=>x.seg*segLen>pm+segLen*14);   // capture tooling: summon ONE gate ahead
        if(it){ it.gone=false; pos+= (it.seg-8)*segLen - pm; playerX=it.off; } },
      /* ---- the acceptance hooks (games spec §2.10) ---- */
      /* answer the open box: the right word when called with nothing (an oracle), else `typed` */
      spell:(typed)=>{ const i=host.querySelector('#sg-ci'); if(mode!=='spell'||!i||!curW) return false; i.value=typed==null?curW.w:typed;
        i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true})); return true; },
      /* steer the racing line from now on (on=false hands the wheel back) */
      steerLine:(on)=>{ if(on===false){ if(bot) bot.drive=null; steer=0; braking=false; return; } bot=bot||{}; bot.drive='line'; },
      line:n=>idealX(n==null?Math.floor(pos/segLen):n), zones:()=>zoneSegs.slice(), boxes:()=>items.map(it=>({seg:it.seg,off:it.off,line:it.line,zone:it.zone})), hazs:()=>hazards.map(h=>({seg:h.seg,off:h.off,kind:h.kind})),
      at:(seg,off)=>{ const c=segs[seg%segs.length].p1.camera, hw=camDepth*Wd/2*roadW/c.z; return { x:Wd/2+hw*(c.x/roadW+off), y:_hzNow-camDepth*Ht/2*c.y/c.z, hw }; },   // where a point of the road is in the last frame drawn
      /* a bot for the whole race: drive 'line'|'random', spell(word,{par,power}) → {typed,secs} */
      bot:(cfg)=>{ bot=cfg?{...cfg,rng:gpRng(cfg.seed||1)}:null; if(!cfg) letGo(); },
      /* run the race as fast as the machine allows: physics steps, no drawing, bots answer */
      fast:(secs)=>{ const lim=raceT+(secs||600); if(mode==='howto'){ intro.remove(); countT=countFrom=1.0; mode='count'; } introT=0; if(loop) loop.hold(true); _fast=true;
        let n=0; try{ while(!over&&raceT<lim&&n<2e6){ if(mode==='spell') break; step(1/120); n++; } } finally{ _fast=false; }
        if(loop&&!over&&mode!=='spell') loop.hold(false);   // hand the clock back: the race goes on drawing and running
        return over?result:null; },
      result:()=>result, rivalsAt:()=>rivals.map(r=>({id:r.id,name:r.name,face:r.face,z:r.z,fin:r.fin,spd:r.spd,shield:r.shield,spin:r.spin,slow:r.slow})),
      forcePlace:(p)=>{ /* line the field up so you are in place p: rivals ahead step in front by 2 bands */ rivals.forEach((r,i)=>{ r.z=i<p-1?pos+segLen*(2+i*2):pos-segLen*(3+i*2); r.v=r.spd; }); },
      usePower:(id,full,who)=>usePower(id,full!==false,who==null?ME:rivals[who]),
      rivalPowers:(on)=>{ noRivalPw=on===false; }, hazards:(on)=>{ noHaz=on===false; }, pinDraw:(n)=>{ _ddPin=n|0; if(n) drawDist=n|0; }, setRival:(i,z)=>{ if(rivals[i]){ rivals[i].z=z; rivals[i].v=rivals[i].spd; } } };
    loop=loopFn(step,render);
    /* ONE race lives at a time: a Cup's next race and Play again start a new engine in this
       host, and the arcade's handle (from the first) must stop whichever one is running */
    try{ if(gpKill) gpKill(); }catch(e){}
    gpKill=()=>{ over=true; mode='done'; try{ loop.stop(); }catch(e){} SND.end(); unbind(); };
    return { destroy(){ try{ if(gpKill) gpKill(); }catch(e){} gpKill=null; } };
  }

  function whackAMoth(host, opts, done){
    const diff=opts.diff||'medium';
    const CFG=calmCFG({easy:{words:6,up:1500,time:90},medium:{words:8,up:1200,time:90},hard:{words:9,up:950,time:85},champ:{words:10,up:800,time:80}}[diff]);
    const words=pool(CFG.words+2).filter(w=>w.w.length<=9); let wi=0, cur=null, li=0, t=CFG.time, doneWords=0, over=false;
    const wmRound=[]; let wmClean=true;    // the round's words, and whether this one was swatted clean
    const art=(window.SGART&&SGART.ready());
    const mothArt=art?SGART.sprite('grey-moth',{cls:'sg-mothimg'}):'🦋';
    const plate=art?SGART.plateForWorld(opts.world||'Hive'):'';
    host.innerHTML='<div class="sg-hud"><span id="sg-w">Word 1/'+CFG.words+'</span><span id="sg-time"></span></div>'+
      '<div class="sg-target" id="sg-target"></div><div id="sg-wmean" class="sg-cardmean"></div><div class="sg-mothstage"><div class="sg-moth-bg">'+plate+'</div><div class="sg-molegrid" id="sg-grid"></div></div>'+
      '<div id="sg-card"></div>';   // this engine had nowhere to draw a result screen
    const grid=host.querySelector('#sg-grid');
    for(let i=0;i<12;i++){ const c=document.createElement('button'); c.className='sg-cell'; c.dataset.i=i; grid.appendChild(c); }
    function newWord(){ if(wi>=words.length||doneWords>=CFG.words){ over=true; finish(true); return; }
      cur=words[wi++]; li=0; wmClean=true; renderTarget();
      const mn=host.querySelector('#sg-wmean'); if(mn){ const m=meaningText(cur); mn.textContent=m?('💡 '+m):''; }
      try{ say(cur.w); }catch(e){} }
    function renderTarget(){ host.querySelector('#sg-target').innerHTML=cur.w.split('').map((ch,i)=>
      '<span class="sg-tl'+(i<li?' done':i===li?' next':'')+'">'+(i<li?ch.toUpperCase():'•')+'</span>').join('');
      host.querySelector('#sg-w').textContent='Word '+(doneWords+1)+'/'+CFG.words; }
    let pops=[];
    function pop(){ if(over) return;
      const need=cur.w[li]; const cells=[...grid.children].filter(c=>!c.dataset.on);
      if(!cells.length) return;
      const c=cells[Math.floor(Math.random()*cells.length)];
      const golden=Math.random()<0.08;
      const showNeed=Math.random()<0.45;
      const ch=golden?'★':showNeed?need:String.fromCharCode(97+Math.floor(Math.random()*26));
      c.dataset.on='1'; c.dataset.ch=ch; c.dataset.g=golden?'1':'';
      c.innerHTML='<span class="sg-moth'+(golden?' gold':'')+'">'+(golden?'⭐':mothArt)+'<b>'+ch.toUpperCase()+'</b></span>';
      setTimeout(()=>{ if(c.dataset.on){ c.dataset.on=''; c.innerHTML=''; } }, CFG.up+(golden?400:0));
    }
    grid.onclick=e=>{ const c=e.target.closest('.sg-cell'); if(!c||!c.dataset.on||over) return;
      const ch=c.dataset.ch, golden=c.dataset.g==='1';
      c.dataset.on=''; c.innerHTML='💥';setTimeout(()=>{ if(c.innerHTML==='💥') c.innerHTML=''; },260);
      if(golden){ t+=5; try{flash('★ Golden moth! +5s');}catch(_){} return; }
      if(ch===cur.w[li]){ li++; if(li>=cur.w.length){ wmRound.push({w:cur.w,ok:wmClean}); doneWords++; try{flash('✓ '+cur.w.toUpperCase());}catch(_){} newWord(); } else renderTarget(); }
      else { wmClean=false; t-=3; try{flash('Wrong moth! −3s');}catch(_){} } };
    const popT=setInterval(pop, 520);
    const tick=setInterval(()=>{ if(over){ clearInterval(tick); clearInterval(popT); return; } t--;
      host.querySelector('#sg-time').textContent='⏱ '+t+'s';
      if(t<=0){ over=true; clearInterval(tick); clearInterval(popT); finish(doneWords>=CFG.words); } },1000);
    newWord();
    /* No result screen at all: the round ended and the child was handed back to the
       app's generic text card, with no list of what they had just spelled. */
    function finish(win){ const score=doneWords*100+t*2, stars=win?(t>25?3:t>10?2:1):0;
      const el=host.querySelector('#sg-card'); if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words:wmRound,
        title: win?'Every moth swatted':'Out of time' });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; whackAMoth(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); }; }
    return { destroy(){ over=true; clearInterval(popT); clearInterval(tick); } };
  }


  /* ---------- ENGINE F · SPELL-SHIELD (boss duel vs The Smudge) ---------- */
  function spellShield(host, opts, done){
    const diff=opts.diff||'medium';
    /* The per-word clock IS this game's word rate: a child who never answers gets
       one word every t seconds and no more. At t=12 that is 5 a minute, under the
       6/min floor — and the floor exists precisely for the child who is stuck.
       Shortened so the worst case still clears it with headroom. */
    const CFG=calmCFG({easy:{hexes:6,t:10},medium:{hexes:8,t:9},hard:{hexes:9,t:8},champ:{hexes:10,t:7}}[diff]);
    const words=pool(CFG.hexes+6).filter(w=>w.w.length>=4&&w.w.length<=10);
    let phase=1, hexes=0, broken=0, wi=0, over=false, cur=null, timer=null, started=false;
    let combo=0, best=0, tLeft=0;
    const round=[];                       // what the child actually spelled, for the result screen
    const art=(window.SGART&&SGART.ready());
    const foe=opts.foe||'smudge-swarm';
    const plate=art?SGART.plateForWorld(opts.world||'Hive Gates'):'';
    /* The boss used to fall back to the literal string '🦋🦋🦋<br>🦋🦋🦋🦋'. Seven
       butterfly emoji, rendered as a different picture on every platform, standing in
       for the antagonist of the game. A drawn swarm costs nothing and is the same
       swarm everywhere. */
    const bossArt=art?SGART.sprite(foe,{cls:'sg-bossimg'}):SS_SWARM();
    host.innerHTML='<div class="sg-boss"><div class="sg-boss-bg">'+plate+'</div>'+
      '<div class="sg-ss-hud"><span class="sg-ss-phase" id="sg-ssph">The wall</span>'+
      '<span class="sg-ss-combo" id="sg-sscb"></span></div>'+
      '<div class="sg-bossface" id="sg-bf">'+bossArt+'</div>'+
      '<div class="sg-shieldwall" id="sg-sw"></div>'+
      '<div class="sg-duel"><div class="sg-ss-timer" id="sg-dt"></div>'+
      '<div id="sg-scramble" class="sg-scramble"></div>'+
      '<div id="sg-dmean" class="sg-cardmean"></div>'+
      '<div class="sg-inrow"><input id="sg-di" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="type the word">'+
      '<button class="sg-rbtn go" id="sg-dgo">Cast</button></div>'+
      '</div></div><div id="sg-card"></div>';
    const sw=host.querySelector('#sg-sw');
    /* A shield is a drawn hexagon, not the ⬡ glyph. The glyph cannot hold a colour
       ramp, cannot crack, and lands at a different weight in every font. */
    function wall(){ sw.innerHTML=Array.from({length:CFG.hexes},(_,i)=>
      '<svg class="sg-hexs'+(i<hexes?' up':'')+'" viewBox="0 0 32 36" width="30" height="34" aria-hidden="true">'+
      '<path d="M16 1.5l12.6 7.3v14.4L16 34.5 3.4 27.2V8.8z" fill="'+(i<hexes?'#F0B429':'none')+'" '+
      'fill-opacity="'+(i<hexes?'.92':'0')+'" stroke="'+(i<hexes?'#8A5B00':'currentColor')+'" stroke-width="2" '+
      'stroke-linejoin="round" opacity="'+(i<hexes?1:.3)+'"/>'+
      (i<hexes?'<path d="M16 6l8 4.6v9.2L16 24.4 8 19.8v-9.2z" fill="#FFD874" fill-opacity=".55"/>':'')+
      '</svg>').join('');
      sw.setAttribute('aria-label', hexes+' of '+CFG.hexes+' shields forged'); }
    function scramble(w){ const a=w.split(''); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
      const s2=a.join(''); return s2===w?scramble(w):s2; }
    function paintTimer(){ const el=host.querySelector('#sg-dt');
      if(el) el.innerHTML=SGUI.ring(tLeft/CFG.t, tLeft); }
    function paintCombo(){ const el=host.querySelector('#sg-sscb');
      if(el) el.textContent = combo>=2 ? (combo+' in a row') : ''; }
    function shakeBoss(){ const bf=host.querySelector('#sg-bf'); if(!bf) return;
      bf.classList.remove('hurt'); void bf.offsetWidth; bf.classList.add('hurt'); }
    function next(){
      if(over) return;
      if(phase===1 && hexes>=CFG.hexes){ phase=2; host.querySelector('#sg-bf').classList.add('dive');
        const ph=host.querySelector('#sg-ssph'); if(ph) ph.textContent='By ear alone — 3 to win';
        try{flash('The Smudge dives! Three words by ear alone.');}catch(_){} }
      cur=words[wi++]; if(!cur){ finish(true); return; }
      tLeft=CFG.t;
      const sc=host.querySelector('#sg-scramble');
      if(phase===1){ sc.textContent=scramble(cur.w.toLowerCase()); sc.classList.remove('byear'); }
      else { sc.textContent='listen'; sc.classList.add('byear'); }
      const mn=host.querySelector('#sg-dmean'); if(mn){ const m=meaningText(cur); mn.textContent=m?m:''; }
      try{ say(cur.w); }catch(e){}
      paintTimer();
      clearInterval(timer);
      timer=setInterval(()=>{ if(over){ clearInterval(timer); return; } tLeft--; paintTimer();
        if(tLeft<=0){ clearInterval(timer); hit(); } },1000);
    }
    /* `logIt` false when cast() has already recorded the miss — otherwise every wrong
       answer lands in the round twice and the result screen reads "3 of 11 spelled"
       over a list with each miss printed side by side with itself. */
    function hit(logIt){ if(logIt!==false && cur) round.push({w:cur.w,ok:false});
      combo=0; paintCombo(); shakeBoss();
      if(phase===1&&hexes>0){ hexes--; wall(); } broken++;
      try{flash('A shield hex shatters.');}catch(_){}
      if(broken>=4){ finish(false); return; }
      next(); }
    function finish(win){ if(over) return; over=true; clearInterval(timer);
      const stars = win ? (broken===0?3:broken<=2?2:1) : 0;
      const score = hexes*100 + (phase===2?300:0) + best*25;
      const el=host.querySelector('#sg-card'); if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words:round,
        title: win ? (phase===2?'The Smudge is driven off':'The wall holds') : 'The wall is breached' });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; spellShield(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); }; }
    const inp=host.querySelector('#sg-di');
    let p2right=0;
    function cast(){ if(over||!started) return;
      const ok=sameSpelling(inp.value,cur.w); wlog(cur,ok); round.push({w:cur.w,ok});
      inp.value=''; try{inp.focus();}catch(e){}
      clearInterval(timer);
      if(ok){ combo++; best=Math.max(best,combo); paintCombo();
        if(phase===1){ hexes++; wall(); try{flash('Shield hex forged'+(combo>=3?(' — '+combo+' in a row!'):''));}catch(_){} }
        else { p2right++; try{flash('The Quill fires! '+p2right+'/3');}catch(_){}
          if(p2right>=3){ finish(true); return; } } }
      else { hit(false); return; }
      if(!over) next(); }
    inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); cast(); } };
    host.querySelector('#sg-dgo').onclick=cast;
    /* A start card, which this game never had — it used to drop a child straight into
       a boss fight with no idea what the hexagons were for. */
    function howto(){ const el=host.querySelector('#sg-card');
      el.innerHTML=SGUI.howto({ title:'Spell Shield', art:SS_SWARM(74),
        sub:'The Smudge is at the Hive Gates. Spell to raise the wall before it breaks through.',
        steps:[ 'Unscramble the word and type it — every correct spelling forges one shield hex',
                'Forge all '+CFG.hexes+' and the Smudge dives: three more words, by ear alone',
                'Four misses and the wall is breached — the clock is '+CFG.t+' seconds a word' ],
        go:'Raise the wall' });
      el.style.display='grid';
      el.querySelector('#sg-howgo').onclick=()=>{ el.style.display='none'; el.innerHTML='';
        started=true; try{inp.focus();}catch(e){} wall(); next(); }; }
    wall(); paintCombo(); howto();
    return { destroy(){ over=true; clearInterval(timer); } };
  }
  /* The swarm, drawn: three ranks of moths closing on the gate. Used as the boss
     fallback and as the start card's art, so both say the same thing. */
  function SS_SWARM(size){ size=size||96;
    const m=(x,y,sc,o)=>'<g transform="translate('+x+','+y+') scale('+sc+')" opacity="'+o+'">'+
      '<ellipse cx="0" cy="0" rx="3.1" ry="5.2" fill="#4A4270"/>'+
      '<path d="M-1.6-2.4C-9-8-13 0-7.4 3.4-3.6 5.6-1.6 2.6-1.6-.6z" fill="#8A83A8"/>'+
      '<path d="M1.6-2.4C9-8 13 0 7.4 3.4 3.6 5.6 1.6 2.6 1.6-.6z" fill="#8A83A8"/>'+
      '<path d="M-1-5.4l-2.4-3M1-5.4l2.4-3" stroke="#4A4270" stroke-width="1" stroke-linecap="round"/></g>';
    return '<svg viewBox="0 0 120 80" width="'+size+'" height="'+(size*0.67)+'" aria-label="the Smudge swarm">'+
      m(24,22,1.5,.55)+m(58,16,1.7,.7)+m(94,24,1.4,.5)+
      m(16,50,1.8,.85)+m(46,44,2.2,1)+m(78,50,1.9,.9)+m(106,46,1.5,.6)+
      '</svg>'; }

  /* ---------- ENGINE I · WORD SNAKE (steer Bizzy to spell in order) ---------- */
  function wordSnake(host, opts, done){
    const COLS=15, ROWS=11, CELL=Math.max(28,Math.min(58, Math.floor(Math.min(innerWidth-20,1120)/COLS), Math.floor((innerHeight-310)/ROWS)));
    const world=opts.world||'meadow', diff=opts.diff||'medium';
    const CFG=calmCFG({easy:{words:3,tick:210},medium:{words:4,tick:185},hard:{words:5,tick:160},champ:{words:6,tick:140}}[diff]);
    const feed=wordFeed(CFG.words+8,w=>w&&w.w&&/^[a-z]+$/i.test(w.w)&&w.w.length>=3&&w.w.length<=8);
    host.innerHTML='<div class="sg-hud"><span id="sg-score">0</span><span id="sg-word"></span><span id="sg-lives"></span></div>'+
      '<canvas id="sg-cv"></canvas>'+
      '<div class="sg-dpad" id="sg-dpad"><button class="sg-dbtn" data-d="up" aria-label="Up">▲</button>'+
      '<div class="sg-dmid"><button class="sg-dbtn" data-d="left" aria-label="Left">◀</button>'+
      '<button class="sg-dbtn" data-d="down" aria-label="Down">▼</button>'+
      '<button class="sg-dbtn" data-d="right" aria-label="Right">▶</button></div></div><div id="sg-card"></div>';
    const cv=host.querySelector('#sg-cv'); const BW=COLS*CELL, BH=ROWS*CELL;
    const dpr=Math.min(2.5,window.devicePixelRatio||1);
    cv.width=Math.round(BW*dpr); cv.height=Math.round(BH*dpr);
    cv.style.width=BW+'px'; cv.style.height=BH+'px';
    const cx=cv.getContext('2d'); cx.setTransform(dpr,0,0,dpr,0,0);
    let snake,dir,ndir,word='',spelled=0,tiles=[],wordsDone=0,score=0,lives=3,over=false,bonk=0,tick=CFG.tick,loop=null,fx=[],tongueT=0,streak=0,cleanWord=true;
    const snRound=[];                      // the round's words, for the result screen
    /* the snake game IS a snake — coloured to the worn Serpent-pack avatar, else garden green */
    const SERP_PAL={noodle:['#5FBE5A','#86D97F','#D6F0B8','#2C6E2C'],sunny:['#E9963C','#FFC07A','#FFDFB0','#9A5410'],
      cobra:['#3E8D5C','#69B984','#DDF0BE','#1F5A38'],python:['#9A824C','#C2A972','#E9DBB4','#5A4620'],
      rattler:['#B99154','#DDBA80','#EEDCB0','#6E4E24'],viper:['#6E9A3E','#97C066','#DCEAB0','#3E5A20'],
      boa:['#8A6AB8','#B39AD8','#E6D9F0','#4A3072'],mamba:['#4A4A58','#6E6E80','#B8B8C4','#22222E'],
      seasnake:['#2E9FB8','#5CC4D8','#BEEAF0','#14607A'],naga:['#C9A227','#F0D064','#F5E7B0','#7A5A10']};
    const wornSkin=(function(){ const a=opts.hero||((typeof heroAv==='function')&&heroAv()); return SERP_PAL[a]||(a==='titanoboa'?['#4E7F41','#74AC60','#DCEBC8','#2C4A24']:a==='vasuki'?['#63499E','#9179CE','#E6D9F5','#3A2560']:null); })();
    // evolution ladder: the snake grows from a garden snake up to VASUKI as words are spelled
    const EVO_PAL=[['#5FBE5A','#86D97F','#D6F0B8','#2C6E2C'],['#3E8D5C','#69B984','#DDF0BE','#1F5A38'],
      ['#9A824C','#C2A972','#E9DBB4','#5A4620'],['#2E9FB8','#5CC4D8','#BEEAF0','#14607A'],
      ['#C9A227','#F0D064','#F5E7B0','#7A5A10'],['#63499E','#9179CE','#E6D9F5','#3A2560']];
    const tintPal=(opts.tint&&!wornSkin)?tintPalette(opts.tint):null;   // player's chosen colour
    let PAL=wornSkin||tintPal||EVO_PAL[0], evo=null, snakeStage=0, unlocked=false;
    function occupied(x,y,extra){ for(let i=0;i<snake.length;i++) if(snake[i].x===x&&snake[i].y===y) return true;
      for(let i=0;i<(extra||[]).length;i++) if(extra[i].x===x&&extra[i].y===y) return true; return false; }
    function layoutWord(){ word=feed.next().w; spelled=0; tiles=[];
      const head=snake[0], ring=[]; for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++) ring.push({x:(head.x+dx+COLS)%COLS,y:(head.y+dy+ROWS)%ROWS});
      for(let k=0;k<word.length;k++){ let x,y,tries=0; do{ x=Math.floor(Math.random()*COLS); y=Math.floor(Math.random()*ROWS); }
        while((occupied(x,y,ring)||tiles.some(t=>t.x===x&&t.y===y))&&++tries<200);
        tiles.push({x,y,ch:word[k],idx:k}); }
      renderWord(); try{ say(word); }catch(e){} }
    function renderWord(){ host.querySelector('#sg-word').innerHTML=word.split('').map((ch,i)=>
      '<span style="font-family:var(--mono,monospace);font-weight:800;font-size:16px;letter-spacing:1px;color:'+(i<spelled?'#2FA35C':i===spelled?'#F0B429':'rgba(255,255,255,.5)')+'">'+(i<spelled?ch.toUpperCase():'·')+'</span>').join(''); }
    function setHud(){ host.querySelector('#sg-score').textContent='⭐ '+score; host.querySelector('#sg-lives').textContent='❤'.repeat(Math.max(0,lives)); }
    function reset(){ const cxm=Math.floor(COLS/2), cym=Math.floor(ROWS/2);
      snake=[{x:cxm,y:cym},{x:cxm-1,y:cym},{x:cxm-2,y:cym}]; dir={x:1,y:0}; ndir={x:1,y:0}; layoutWord(); setHud(); }
    const shake=SGFX.shake(), motes=SGFX.motes(22,BW,BH);
    function spawnSplash(txt){ const cw=COLS*CELL, ch=ROWS*CELL;
      SGFX.spark(fx,cw/2,ch/2,22,['#F0B429','#FF7FB0','#8FA0F5','#4FC98A'],{speed:3.8,up:1});
      SGFX.ring(fx,cw/2,ch/2,'255,209,63',{grow:7});
      if(txt) SGFX.say(fx,cw/2,ch/2-4,txt,'#1F8A52'); shake.hit(5); }
    function loseLife(){ lives--; setHud(); shake.hit(12);
      try{ const h=snake[0]; SGFX.spark(fx,h.x*CELL+CELL/2,h.y*CELL+CELL/2,16,['#E0553C','#FF9C7A','#FFD24D'],{speed:4.2}); }catch(e){}
      if(lives<=0){ finish(false); return; }
      bonk=3; const cxm=Math.floor(COLS/2), cym=Math.floor(ROWS/2); snake=[{x:cxm,y:cym},{x:cxm-1,y:cym},{x:cxm-2,y:cym}]; dir={x:1,y:0}; ndir={x:1,y:0}; }
    function step(){ if(over) return; dir=ndir; const h=snake[0], nx=(h.x+dir.x+COLS)%COLS, ny=(h.y+dir.y+ROWS)%ROWS;
      for(let i=0;i<snake.length-1;i++) if(snake[i].x===nx&&snake[i].y===ny){ loseLife(); return; }
      snake.unshift({x:nx,y:ny}); let grew=false;
      for(let t=0;t<tiles.length;t++){ if(tiles[t].x===nx&&tiles[t].y===ny){
        if(tiles[t].idx===spelled){ spelled++; score+=15; grew=true;
          SGFX.spark(fx,tiles[t].x*CELL+CELL/2,tiles[t].y*CELL+CELL/2,9,['#FFE9A8','#F0B429','#FFFFFF'],{speed:2.6,decay:0.05,rx:2.6,ry:3.4});
          SGFX.ring(fx,tiles[t].x*CELL+CELL/2,tiles[t].y*CELL+CELL/2,'255,233,168',{grow:5,decay:0.06,lw:3});
          tiles.splice(t,1);
          if(spelled>=word.length){ snRound.push({w:word,ok:cleanWord}); wordsDone++; score+=40;
            // streak: a whole word eaten in order without a wrong bite pays a rising bonus
            if(cleanWord){ streak++; if(streak>=2) score+=streak*12; } else streak=0; cleanWord=true;
            spawnSplash((streak>=2?('🔥 '+streak+'× '):'✓ ')+word.toUpperCase());
            try{ if(typeof addCoins==='function') addCoins('answer'); }catch(e){}
            // EVOLVE: grow the snake through the forms up to Vasuki (the achievable endpoint)
            const ns=Math.min(5, Math.round(wordsDone/CFG.words*5));
            if(ns!==snakeStage){ snakeStage=ns; if(!wornSkin) PAL=EVO_PAL[ns]; if(evo) evo.set(ns, ()=>onVasuki(), 5); }
            if(tick>110) tick-=8; layoutWord(); } else renderWord(); }
        else { bonk=2; shake.hit(6); cleanWord=false; streak=0;
          SGFX.spark(fx,nx*CELL+CELL/2,ny*CELL+CELL/2,8,['#E0553C','#FF9C7A'],{speed:2.4,decay:0.05}); } break; } }
      if(!grew) snake.pop(); setHud(); }
    function roundRect(x,y,w,h,r){ cx.beginPath(); cx.moveTo(x+r,y); cx.arcTo(x+w,y,x+w,y+h,r); cx.arcTo(x+w,y+h,x,y+h,r); cx.arcTo(x,y+h,x,y,r); cx.arcTo(x,y,x+w,y,r); cx.closePath(); }
    function draw(){
      shake.begin(cx);
      cx.clearRect(-40,-40,BW+80,BH+80);
      const T=Date.now();
      // the painted garden, not a green gradient with dots on it
      if(!drawWorld(cx,opts.world||'forest',0,0,BW,BH)){
        const bg=cx.createLinearGradient(0,0,0,BH); bg.addColorStop(0,'#4E7A46'); bg.addColorStop(1,'#2E5230');
        cx.fillStyle=bg; cx.fillRect(0,0,BW,BH); }
      SGFX.scrim(cx,BW,BH,0.30);
      SGFX.drawMotes(cx,motes,BW,BH,T);
      cx.strokeStyle='rgba(255,255,255,.07)'; cx.lineWidth=1;
      for(let gx=1;gx<COLS;gx++){ cx.beginPath(); cx.moveTo(gx*CELL,0); cx.lineTo(gx*CELL,BH); cx.stroke(); }
      for(let gy=1;gy<ROWS;gy++){ cx.beginPath(); cx.moveTo(0,gy*CELL); cx.lineTo(BW,gy*CELL); cx.stroke(); }
      /* letter tiles: real objects with a lit face and a shadow, and the one the
         snake needs next carries its own light so the eye finds it instantly */
      cx.textAlign='center'; cx.textBaseline='middle';
      for(let t=0;t<tiles.length;t++){ const tl=tiles[t], px=tl.x*CELL, py=tl.y*CELL, isNext=tl.idx===spelled;
        if(isNext) SGFX.orb(cx,px+CELL/2,py+CELL/2,CELL*0.30,'rgba(255,243,196,.85)','rgba(240,180,41,.35)',T/300);
        SGFX.tile(cx,px+3,py+3,CELL-6,CELL-6,CELL*0.20,
          isNext?'#FFE9A8':'rgba(252,247,236,.97)', isNext?'#E8A81C':'rgba(219,208,187,.97)',
          isNext?'rgba(140,86,6,.55)':'rgba(120,104,76,.35)');
        cx.fillStyle=isNext?'#4A3306':'#6A5C40'; cx.font='800 '+Math.floor(CELL*0.54)+'px Sono, monospace';
        cx.fillText(tl.ch.toUpperCase(),px+CELL/2,py+CELL/2+1); }
      cx.textAlign='left'; cx.textBaseline='alphabetic';
      // ===== the snake — connected scaled body + a snake head (coloured to the worn Serpent avatar) =====
      const cc=(s)=>({x:s.x*CELL+CELL/2, y:s.y*CELL+CELL/2});
      // wrap-aware: skip segment links that jump across an edge, so the body reads clean
      const near=(a,b)=>Math.abs(a.x-b.x)<=CELL*1.5 && Math.abs(a.y-b.y)<=CELL*1.5;
      // body as a thick rounded stroke through the segment centres (outline then fill), tail tapers
      const pts=snake.map(cc);
      // a solid rounded body ball at every segment cell — so a segment that sits alone
      // across the wrap seam still reads as a snake chunk, not a stray pill
      for(let i=snake.length-1;i>=1;i--){ const p=pts[i], r=CELL*(0.40-(i/snake.length)*0.10);
        cx.fillStyle=PAL[3]; cx.beginPath(); cx.arc(p.x,p.y,r+1.5,0,7); cx.fill();
        cx.fillStyle=PAL[0]; cx.beginPath(); cx.arc(p.x,p.y,r,0,7); cx.fill(); }
      // draw the tube segment by segment; a pair that straddles the wrap seam is drawn as two
      // stubs running OFF the shared edge, so a wrapping snake still reads as one continuous body
      const drawRun=(w,col)=>{ cx.strokeStyle=col; cx.lineWidth=w; cx.lineCap='round'; cx.lineJoin='round';
        for(let i=1;i<pts.length;i++){ const a=pts[i-1], b=pts[i];
          if(near(a,b)){ cx.beginPath(); cx.moveTo(a.x,a.y); cx.lineTo(b.x,b.y); cx.stroke(); }
          else if(Math.abs(a.x-b.x)>Math.abs(a.y-b.y)){ const L=a.x<b.x?a:b, R=a.x<b.x?b:a;
            cx.beginPath(); cx.moveTo(L.x,L.y); cx.lineTo(-CELL*0.5,L.y); cx.stroke();
            cx.beginPath(); cx.moveTo(R.x,R.y); cx.lineTo(BW+CELL*0.5,R.y); cx.stroke(); }
          else { const T=a.y<b.y?a:b, B=a.y<b.y?b:a;
            cx.beginPath(); cx.moveTo(T.x,T.y); cx.lineTo(T.x,-CELL*0.5); cx.stroke();
            cx.beginPath(); cx.moveTo(B.x,B.y); cx.lineTo(B.x,BH+CELL*0.5); cx.stroke(); } } };
      drawRun(CELL*0.86, PAL[3]);              // dark outline
      drawRun(CELL*0.66, PAL[0]);              // body colour
      cx.globalAlpha=0.5; drawRun(CELL*0.26, PAL[1]); cx.globalAlpha=1;   // glossy centre highlight — rounds the tube
      // belly highlight + scale dots along the body
      cx.fillStyle=PAL[1];
      for(let i=1;i<snake.length;i++){ const p=cc(snake[i]), t=1-(i/snake.length)*0.5;
        cx.globalAlpha=0.5*t; cx.beginPath(); cx.arc(p.x,p.y,CELL*0.12,0,7); cx.fill(); }
      cx.globalAlpha=1;
      // head
      const hd=snake[0], hcx=hd.x*CELL+CELL/2, hcy=hd.y*CELL+CELL/2;
      cx.save(); cx.translate(hcx,hcy); cx.rotate(Math.atan2(dir.y,dir.x));
      if(bonk>0){ cx.fillStyle='rgba(229,83,61,.5)'; cx.beginPath(); cx.arc(0,0,CELL*0.5,0,7); cx.fill(); bonk--; }
      tongueT+=0.2;
      // Gemini painted head for the default garden-green snake; procedural head keeps
      // recolouring correctly for the evolved / worn-skin palettes (gold naga, blue seasnake).
      const headTex=(!wornSkin && snakeStage===0)?sgTex('snake-head'):null;
      if(headTex){ const hw2=CELL*1.22, hh2=hw2*(headTex.height/headTex.width);
        try{ cx.drawImage(headTex,-hw2*0.42,-hh2/2,hw2,hh2); }catch(e){} }
      else {
        const hw=CELL*0.62, hh=CELL*0.46;
        cx.fillStyle=PAL[3]; cx.beginPath(); cx.ellipse(2,0,hw+2,hh+2,0,0,7); cx.fill();      // outline
        const hg=cx.createLinearGradient(0,-hh,0,hh); hg.addColorStop(0,PAL[1]); hg.addColorStop(1,PAL[0]);
        cx.fillStyle=hg; cx.beginPath(); cx.ellipse(2,0,hw,hh,0,0,7); cx.fill();               // head
        const tl=CELL*(0.28+0.12*Math.max(0,Math.sin(tongueT)));
        cx.strokeStyle='#E23B57'; cx.lineWidth=Math.max(1.5,CELL*0.05); cx.lineCap='round';
        cx.beginPath(); cx.moveTo(hw,0); cx.lineTo(hw+tl,0); cx.moveTo(hw+tl,0); cx.lineTo(hw+tl+CELL*0.09,-CELL*0.07); cx.moveTo(hw+tl,0); cx.lineTo(hw+tl+CELL*0.09,CELL*0.07); cx.stroke();
        const ex=hw*0.15, ey=hh*0.55, er=CELL*0.11;
        [[ex,-ey],[ex,ey]].forEach(e=>{ cx.fillStyle='#fff'; cx.beginPath(); cx.arc(e[0],e[1],er,0,7); cx.fill();
          cx.fillStyle='#241A0C'; cx.beginPath(); cx.arc(e[0]+er*0.3,e[1],er*0.55,0,7); cx.fill();
          cx.fillStyle='#fff'; cx.beginPath(); cx.arc(e[0]-er*0.2,e[1]-er*0.3,er*0.25,0,7); cx.fill(); });
        cx.fillStyle=PAL[3]; [[hw*0.8,-hh*0.3],[hw*0.8,hh*0.3]].forEach(n=>{ cx.beginPath(); cx.arc(n[0],n[1],CELL*0.03,0,7); cx.fill(); });
      }
      cx.restore();
      SGFX.run(cx,fx);
      SGFX.vignette(cx,BW,BH,0.36);
      shake.end(cx);
    }
    function frame(){ if(over){ if(loop){clearInterval(loop);loop=null;} return; }
      try{ step(); if(!over) draw(); }catch(e){}
      if(loop&&frame._t!==tick){ clearInterval(loop); frame._t=tick; loop=setInterval(frame,tick); } }
    const DIR={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
    function setDir(d){ if(over) return; const nd=DIR[d]; if(!nd) return; if(nd.x===-dir.x&&nd.y===-dir.y) return; ndir=nd; }
    const key=e=>{ const m={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',w:'up',s:'down',a:'left',d:'right',W:'up',S:'down',A:'left',D:'right'}[e.key];
      if(m){ setDir(m); e.preventDefault(); } };
    addEventListener('keydown',key);
    const pad=host.querySelector('#sg-dpad');
    pad.addEventListener('click',e=>{ const b=e.target.closest('[data-d]'); if(b) setDir(b.dataset.d); });
    pad.addEventListener('pointerdown',e=>{ const b=e.target.closest('[data-d]'); if(b){ setDir(b.dataset.d); e.preventDefault(); } },{passive:false});
    let tx=0,ty=0; cv.addEventListener('touchstart',e=>{tx=e.touches[0].clientX;ty=e.touches[0].clientY;},{passive:true});
    cv.addEventListener('touchend',e=>{ const dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty;
      if(Math.abs(dx)<10&&Math.abs(dy)<10) return; setDir(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')); },{passive:true});
    function finish(win){ over=true; if(loop){ clearInterval(loop); loop=null; } removeEventListener('keydown',key);
      win=win||unlocked;                                   // reaching Vasuki counts as a win, even if you tangle later
      const fb=host.querySelector('.sg-finishbtn'); if(fb) fb.remove();
      const form=(SG_EVO.snake.forms[snakeStage]||[])[2]||'Grass Snake';
      const stars=win?(unlocked?3:lives>=3?3:lives===2?2:1):0; const el=host.querySelector('#sg-card');
      if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words:snRound,
        title: unlocked?'Became VASUKI':win?'Words spelled':'Tangled out', sub:'Evolved to '+form });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; wordSnake(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); };
    }
    // the achievable endpoint: the snake becomes VASUKI — next chapter unlocks, but play goes on
    function onVasuki(){ if(unlocked) return; unlocked=true;
      try{ if(opts.onUnlock) opts.onUnlock(3); }catch(e){}
      spawnSplash('🌌 VASUKI!');
      const fb=document.createElement('button'); fb.className='sg-finishbtn'; fb.textContent='Finish ⭐';
      fb.onclick=()=>finish(true); host.appendChild(fb); }
    evo=sgEvo(host,'snake');
    if(wornSkin){
      // a PICKED snake wears its own name — the evolution ladder's labels don't apply to a fixed skin
      const nm={noodle:'Noodle',sunny:'Sunny',cobra:'Cobra',python:'Python',rattler:'Rattler',viper:'Viper',
        boa:'Boa',mamba:'Mamba',seasnake:'Sea Snake',naga:'Naga',titanoboa:'Titanoboa',vasuki:'Vasuki'}[opts.hero]||'Serpent';
      const chip=host.querySelector('.sg-evochip'); if(chip) chip.innerHTML='🐍 <b>'+nm+'</b>';
      evo={ set(stage,onUnlock,uAt){ const u=(uAt!=null)?uAt:5; if(stage>=u&&onUnlock) onUnlock(3); } };  // keep the Vasuki unlock, skip chip rewrites
    } else evo.set(0);
    reset(); frame._t=tick; loop=setInterval(frame,tick); draw();
    return { destroy(){ over=true; if(loop){ clearInterval(loop); loop=null; } removeEventListener('keydown',key); } };
  }

  /* ---------- ENGINE J · COMB CATCHER (catch the falling letters in order) ---------- */
  function combCatcher(host, opts, done){
    const Wd=Math.min(innerWidth-16,1120), Ht=Math.max(320,innerHeight-280);
    const world=opts.world||'meadow', diff=opts.diff||'medium';
    const CFG=calmCFG({easy:{words:4,fall:1.3,rate:1.1},medium:{words:5,fall:1.7,rate:0.95},hard:{words:6,fall:2.1,rate:0.82},champ:{words:7,fall:2.5,rate:0.72}}[diff]);
    const feed=wordFeed(CFG.words+6,w=>w&&w.w&&/^[a-z]+$/i.test(w.w)&&w.w.length>=3&&w.w.length<=9);
    let curW=null;
    host.innerHTML='<div class="sg-hud"><span id="sg-cc-w">Word 1/'+CFG.words+'</span><span id="sg-cc-lives"></span></div>'+
      '<div class="sg-target" id="sg-cc-slots"></div><div id="sg-cc-mean" class="sg-cardmean"></div>'+
      '<canvas id="sg-cv"></canvas>'+
      '<div class="sg-lanebtns"><button class="sg-dbtn" data-d="left" aria-label="Left">◀</button><button class="sg-dbtn" data-d="right" aria-label="Right">▶</button></div>'+
      '<div id="sg-card"></div>';
    const cv=host.querySelector('#sg-cv');
    const dpr=Math.min(2.5,window.devicePixelRatio||1);
    cv.width=Math.round(Wd*dpr); cv.height=Math.round(Ht*dpr);
    cv.style.width=Wd+'px'; cv.style.height=Ht+'px';
    const cx=cv.getContext('2d'); cx.setTransform(dpr,0,0,dpr,0,0);
    let word='',spelled=0,drops=[],basket=Wd/2,vx=0,wordsDone=0,lives=3,over=false,dropT=0,bonk=0,score=0,loop=null,last=0;
    const ccRound=[]; let ccClean=true;    // the round's words, and whether this one was caught clean
    /* THE WORD FLOOR (6 s): a word nobody finishes moves on, logged as missed — no heart lost, and it does not count
       toward the round's quota (only real catches do). Without it a round could run on with words asked and none
       resolved, and its result card listed nothing (result-screen, 10 Oct 2026: the floor this engine is documented
       to have was missing). */
    const WORD_FLOOR_MS=6000; let wordT=0;
    const BW=64;
    function layout(){ curW=feed.next(); word=curW.w.toLowerCase(); spelled=0; drops=[]; ccClean=true; wordT=0;
      host.querySelector('#sg-cc-slots').innerHTML=word.split('').map((ch,i)=>'<span class="sg-tl'+(i<spelled?' done':i===spelled?' next':'')+'">'+(i<spelled?ch.toUpperCase():'•')+'</span>').join('');
      const mn=host.querySelector('#sg-cc-mean'); if(mn){ const m=meaningText(curW); mn.textContent=m?('💡 '+m):''; }
      try{ say(word); }catch(e){} }
    function renderSlots(){ host.querySelector('#sg-cc-slots').innerHTML=word.split('').map((ch,i)=>'<span class="sg-tl'+(i<spelled?' done':i===spelled?' next':'')+'">'+(i<spelled?ch.toUpperCase():'•')+'</span>').join(''); }
    function setHud(){ host.querySelector('#sg-cc-w').textContent='Word '+(wordsDone+1)+'/'+CFG.words; host.querySelector('#sg-cc-lives').textContent='❤'.repeat(Math.max(0,lives)); }
    function spawn(){ // 60% chance the needed letter, else a decoy; never let the queue starve the needed letter
      const need=word[spelled]; const wantNeed=Math.random()<0.6 || !drops.some(d=>d.ch===need);
      const ch=wantNeed?need:String.fromCharCode(97+Math.floor(Math.random()*26));
      drops.push({x:26+Math.random()*(Wd-52),y:-20,ch,vy:CFG.fall*(0.85+Math.random()*0.4)}); }
    function step(dt){ if(over) return;
      basket=Math.max(BW/2,Math.min(Wd-BW/2,basket+vx*dt*0.35));
      dropT+=dt/1000; if(dropT>=CFG.rate){ dropT=0; spawn(); }
      for(let i=drops.length-1;i>=0;i--){ const d=drops[i]; d.y+=d.vy;
        if(d.y>Ht-40 && Math.abs(d.x-basket)<BW/2+12){        // caught
          drops.splice(i,1);
          if(d.ch===word[spelled]){ spelled++; score+=15; renderSlots();
            SGFX.spark(fx,d.x,d.y,8,['#FFE9A8','#F0B429','#FFFFFF'],{speed:2.4,decay:0.055,rx:2.4,ry:3.2});
            if(spelled>=word.length){ ccRound.push({w:word,ok:ccClean}); wordsDone++; score+=40; spawnSplash(); try{ if(typeof addCoins==='function') addCoins('answer'); }catch(e){}
              if(wordsDone>=CFG.words){ finish(true); return; } layout(); setHud(); } }
          else { bonk=3; }                                    // wrong letter — no penalty beyond the miss
        } else if(d.y>Ht){ drops.splice(i,1);
          if(d.ch===word[spelled]){ ccClean=false; lives--; bonk=3; shake.hit(10);
            SGFX.spark(fx,d.x,Ht-36,10,['#E0553C','#FF9C7A'],{speed:3});
            setHud(); if(lives<=0){ finish(false); return; } } }   // let the needed letter fall past → lose a heart
      }
    }
    let fx=[]; const shake=SGFX.shake(), motes=SGFX.motes(20,Wd,Ht), trail=SGFX.trail();
    function spawnSplash(){
      SGFX.spark(fx,basket,Ht-30,18,['#F0B429','#FF7FB0','#8FA0F5','#FFE9A8'],{speed:3.6,up:1});
      SGFX.ring(fx,basket,Ht-30,'255,209,63',{grow:7}); shake.hit(5); }
    function draw(){
      shake.begin(cx);
      cx.clearRect(-40,-40,Wd+80,Ht+80);
      const T=Date.now();
      if(!drawWorld(cx,world,0,0,Wd,Ht)){ cx.fillStyle='#4C7A54'; cx.fillRect(0,0,Wd,Ht); }
      SGFX.scrim(cx,Wd,Ht,0.26);
      SGFX.drawMotes(cx,motes,Wd,Ht,T);
      /* a falling letter is a lit capsule with a tail, and the one you need next
         carries its own light — you should be able to pick it out mid-fall */
      cx.textAlign='center'; cx.textBaseline='middle';
      for(const d of drops){ const need=d.ch===word[spelled];
        cx.save(); cx.globalAlpha=.30; cx.fillStyle=need?'#F0B429':'#FFF7E2';
        cx.beginPath(); cx.ellipse(d.x,d.y-16,5,13,0,0,7); cx.fill(); cx.restore();
        if(need) SGFX.orb(cx,d.x,d.y,13,'rgba(255,243,196,.9)','rgba(240,180,41,.4)',T/280);
        SGFX.tile(cx,d.x-15,d.y-15,30,30,10,
          need?'#FFE9A8':'rgba(252,247,236,.97)', need?'#E8A81C':'rgba(214,203,182,.97)',
          need?'rgba(140,86,6,.55)':'rgba(120,104,76,.3)');
        cx.fillStyle=need?'#4A3306':'#6A5C40'; cx.font='800 16px Sono,monospace';
        cx.fillText(d.ch.toUpperCase(),d.x,d.y+1); }
      cx.textAlign='left'; cx.textBaseline='alphabetic';
      // basket = Bizzy sprite
      const bi=sgImg('bizzy-side-fly')||avImg(heroAv()); const by=Ht-32;
      if(bonk>0){ cx.fillStyle='rgba(229,83,61,.5)'; cx.beginPath(); cx.arc(basket,by,26,0,7); cx.fill(); bonk--; }
      let bd=false; if(bi){ try{ cx.drawImage(bi,basket-24,by-24,48,48); bd=true; }catch(e){} }
      if(!bd){ cx.fillStyle='#F0B429'; cx.beginPath(); cx.arc(basket,by,20,0,7); cx.fill(); }
      SGFX.run(cx,fx);
      SGFX.vignette(cx,Wd,Ht,0.34);
      shake.end(cx);
    }
    function frame(){ if(over){ if(loop){clearInterval(loop);loop=null;} return; } const now=Date.now(), dt=Math.min(50,now-last); last=now;
      wordT+=dt; if(wordT>=WORD_FLOOR_MS){ ccRound.push({w:word,ok:false}); try{ layout(); setHud(); }catch(e){} }
      try{ step(dt); if(!over) draw(); }catch(e){} }
    const key=e=>{ if(e.key==='ArrowLeft'||e.key==='a'||e.key==='A'){ vx=-6; e.preventDefault(); } else if(e.key==='ArrowRight'||e.key==='d'||e.key==='D'){ vx=6; e.preventDefault(); } };
    const keyup=e=>{ if(['ArrowLeft','ArrowRight','a','A','d','D'].includes(e.key)) vx=0; };
    addEventListener('keydown',key); addEventListener('keyup',keyup);
    const pad=host.querySelector('.sg-lanebtns');
    const hold=(dir)=>{ vx=dir*6; }; const rel=()=>{ vx=0; };
    pad.addEventListener('pointerdown',e=>{ const b=e.target.closest('[data-d]'); if(b){ hold(b.dataset.d==='left'?-1:1); e.preventDefault(); } },{passive:false});
    pad.addEventListener('pointerup',rel); pad.addEventListener('pointerleave',rel);
    cv.addEventListener('pointerdown',e=>{ const r=cv.getBoundingClientRect(); basket=Math.max(BW/2,Math.min(Wd-BW/2,(e.clientX-r.left)*(Wd/r.width))); });
    cv.addEventListener('pointermove',e=>{ if(e.buttons){ const r=cv.getBoundingClientRect(); basket=Math.max(BW/2,Math.min(Wd-BW/2,(e.clientX-r.left)*(Wd/r.width))); } });
    function finish(win){ over=true; if(loop){clearInterval(loop);loop=null;} removeEventListener('keydown',key); removeEventListener('keyup',keyup);
      const stars=win?(lives>=3?3:lives===2?2:1):0; const el=host.querySelector('#sg-card');
      if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words:ccRound,
        title: win?'Every word caught':'Out of catches' });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; combCatcher(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); };
    }
    layout(); setHud(); last=Date.now(); loop=setInterval(frame,1000/60); draw();
    return { destroy(){ over=true; if(loop){clearInterval(loop);loop=null;} removeEventListener('keydown',key); removeEventListener('keyup',keyup); } };
  }

  /* ---------- ENGINE K · STAGE RHYTHM (letter notes on the beat) ---------- */
  function stageRhythm(host, opts, done){
    const diff=opts.diff||'medium';
    const CFG=calmCFG({easy:{words:4,fall:2.4,gap:950},medium:{words:5,fall:3.0,gap:800},hard:{words:6,fall:3.6,gap:680},champ:{words:7,fall:4.2,gap:580}}[diff]||{words:5,fall:3.0,gap:800});
    const words=fillWords(CFG.words,3,8);
    if(!words.length){ done({win:true,score:0,stars:1}); return; }
    const art=(window.SGART&&SGART.ready());
    const plate=art?SGART.plateForWorld(opts.world||'Stage'):'';
    host.innerHTML='<div class="sg-hud"><span id="sg-rw">🎵 1/'+CFG.words+'</span><span id="sg-rh"></span><span id="sg-rs">0</span></div>'+
      '<div class="sg-rhythm" id="sg-rst"><div class="sg-rhythm-bg">'+plate+'</div>'+
        '<div class="sg-rlanes" id="sg-rl">'+[0,1,2,3].map(l=>'<div class="sg-rlane" data-l="'+l+'"><span class="sg-rkey">'+['D','F','J','K'][l]+'</span></div>').join('')+'</div>'+
        '<div class="sg-rhit" id="sg-rhit"></div></div>'+
      '<div class="sg-rword"><button class="sg-sbtn" id="sg-rsay" aria-label="Hear the word">'+iconSVG('volume',18)+'</button><span id="sg-rslots"></span></div>'+
      '<div class="sg-race-mean" id="sg-rmean"></div><div id="sg-card"></div>';
    const stage=host.querySelector('#sg-rst'), laneEl=host.querySelector('#sg-rl');
    let wi=0, li=0, hearts=4, score=0, notes=[], over=false, loop=null, spawnT=0, beatT=0;
    const srRound=[]; let srClean=true;    // the round's words, and whether this one was played clean
    /* THE WORD FLOOR (6 s), as combCatcher's: an unfinished word moves to the back of the list, logged as missed;
       no heart lost, and the quota still needs every word finished */
    const WORD_FLOOR_MS=6000; let wordT=0;
    function cur(){ return words[wi]||words[words.length-1]||{w:'honey'}; }   // never index past the end
    function need(){ return cur().w.toLowerCase()[li]; }
    function renderSlots(){ const w=cur().w.toLowerCase();
      host.querySelector('#sg-rslots').innerHTML=w.split('').map((ch,ix)=>'<span class="sg-slot'+(ix<li?' fill':ix===li?' next':'')+'">'+(ix<li?ch.toUpperCase():'')+'</span>').join('');
      host.querySelector('#sg-rh').textContent='❤'.repeat(Math.max(0,hearts));
      host.querySelector('#sg-rs').textContent='⭐ '+score; }
    function newWord(){ li=0; srClean=true; wordT=0; const w=cur();
      host.querySelector('#sg-rw').textContent='🎵 '+(wi+1)+'/'+CFG.words;
      host.querySelector('#sg-rmean').innerHTML=meaningHTML(w);
      renderSlots(); try{ say(w.w); }catch(e){} }
    function spawn(){ const needed=Math.random()<0.55;
      let ch=need(); if(!needed){ do{ ch=String.fromCharCode(97+Math.floor(Math.random()*26)); }while(ch===need()); }
      const el=document.createElement('div'); el.className='sg-rnote'+(art?'':' plain'); el.textContent=ch.toUpperCase();
      const lane=Math.floor(Math.random()*4); el.style.left=(lane*25+12.5)+'%';
      stage.appendChild(el); notes.push({el,lane,ch,y:-8}); }
    function bopLane(l){ if(over) return;
      const H=stage.clientHeight, zone=notes.filter(n=>n.lane===l&&n.y>H-96&&n.y<H-10);
      if(!zone.length) return;
      const n=zone.sort((a,b)=>b.y-a.y)[0];
      if(n.ch===need()){ n.el.classList.add('pop'); setTimeout(()=>n.el.remove(),180); notes=notes.filter(x=>x!==n);
        li++; score+=15; try{ if(typeof sfx==='function') sfx('correct'); }catch(e){}
        if(li>=cur().w.length){ srRound.push({w:cur().w,ok:srClean}); score+=40; wi++;
          try{ flash('🎶 '+words[wi-1].w.toUpperCase()+' — the marquee glows!'); }catch(e){}
          if(wi>=CFG.words){ finish(true); return; }
          newWord(); } else renderSlots(); }
      else { n.el.classList.add('bad'); setTimeout(()=>n.el.remove(),220); notes=notes.filter(x=>x!==n);
        srClean=false; hearts--; renderSlots(); try{ if(typeof sfx==='function') sfx('wrong'); }catch(e){}
        if(hearts<=0) finish(false); } }
    function frame(){ if(over) return;
      wordT+=16.7; if(wordT>=WORD_FLOOR_MS){ srRound.push({w:cur().w,ok:false}); if(words.length>1) words.push(words.splice(wi,1)[0]); notes.forEach(n=>{ try{ n.el.remove(); }catch(e){} }); notes=[]; newWord(); return; }
      const H=stage.clientHeight; spawnT+=16.7; beatT+=16.7;
      if(spawnT>=CFG.gap){ spawnT=0; spawn(); }
      if(beatT>=CFG.gap){ beatT=0; const hit=host.querySelector('#sg-rhit');
        if(hit){ hit.classList.remove('pulse'); void hit.offsetWidth; hit.classList.add('pulse'); } }
      for(const n of [...notes]){ n.y+=CFG.fall; n.el.style.top=n.y+'px';
        if(n.y>H){ n.el.remove(); notes=notes.filter(x=>x!==n);
          if(n.ch===need()){ srClean=false; hearts--; renderSlots();
            try{ flash('The note slipped past — listen again!'); }catch(e){}
            if(hearts<=0){ finish(false); return; } } } } }
    const key=e=>{ if(over) return; const map={d:0,f:1,j:2,k:3,ArrowLeft:0,ArrowDown:1,ArrowUp:2,ArrowRight:3,'1':0,'2':1,'3':2,'4':3};
      const l=map[e.key.length===1?e.key.toLowerCase():e.key]; if(l!==undefined){ bopLane(l); e.preventDefault(); } };
    addEventListener('keydown',key);
    laneEl.addEventListener('pointerdown',e=>{ const ln=e.target.closest('.sg-rlane'); if(ln) bopLane(+ln.dataset.l); });
    host.querySelector('#sg-rsay').onclick=()=>{ try{ say(cur().w); }catch(e){} };
    /* No result screen at all: the marquee went dark and the child was handed back to
       the app's generic text card, with no list of what they had just played. */
    function finish(win){ over=true; if(loop){clearInterval(loop);loop=null;} removeEventListener('keydown',key);
      const stars=win?(hearts>=4?3:hearts>=2?2:1):0;
      const el=host.querySelector('#sg-card'); if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words:srRound,
        title: win?'The marquee is lit':'Out of hearts' });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; stageRhythm(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); }; }
    newWord(); loop=setInterval(frame,1000/60);
    return { destroy(){ over=true; if(loop){clearInterval(loop);loop=null;} removeEventListener('keydown',key); } };
  }

  /* ---------- ENGINE L · CONSTELLATION CONNECT (draw words in the sky) ---------- */
  function constellationConnect(host, opts, done){
    const diff=opts.diff||'medium';
    const CFG=calmCFG({easy:{n:4},medium:{n:5},hard:{n:6},champ:{n:7}}[diff]||{n:5});
    const words=fillWords(CFG.n,3,8);
    if(!words.length){ done({win:true,score:0,stars:1}); return; }
    const art=(window.SGART&&SGART.ready());
    const plate=art?SGART.plateForWorld(opts.world||'Cosmos'):'';
    let wi=0, li=0, misses=0, hints=3, over=false, starsPos=[];
    host.innerHTML='<div class="sg-hud"><span id="sg-cw">✨ 1/'+CFG.n+'</span><span id="sg-cm"></span><button class="sg-hintbtn" id="sg-chint">💡 ×3</button></div>'+
      '<div class="sg-consky" id="sg-csky"><div class="sg-consky-bg">'+plate+'</div>'+
        '<svg class="sg-conlayer" id="sg-csvg" viewBox="0 0 100 62" preserveAspectRatio="none"><polyline id="sg-cline" points=""/></svg>'+
        '<div id="sg-cstars"></div></div>'+
      '<div class="sg-rword"><button class="sg-sbtn" id="sg-csay" aria-label="Hear the word">'+iconSVG('volume',18)+'</button><span id="sg-cslots"></span></div>'+
      '<div class="sg-race-mean" id="sg-cmean"></div>';
    const sky=host.querySelector('#sg-csky'), starsEl=host.querySelector('#sg-cstars'), line=host.querySelector('#sg-cline');
    function cur(){ return words[wi]||words[words.length-1]||{w:'honey'}; }   // never index past the end
    function renderSlots(){ const w=cur().w.toLowerCase();
      host.querySelector('#sg-cslots').innerHTML=w.split('').map((ch,ix)=>'<span class="sg-slot'+(ix<li?' fill':ix===li?' next':'')+'">'+(ix<li?ch.toUpperCase():'')+'</span>').join('');
      host.querySelector('#sg-cm').textContent=misses?('✖'.repeat(Math.min(misses,8))):''; }
    function scatter(){ const w=cur().w.toLowerCase(); starsPos=[];
      const chars=w.split('').map((ch,ix)=>({ch,ix,decoy:false}));
      let d=0; while(d<2){ const c=String.fromCharCode(97+Math.floor(Math.random()*26));
        if(!w.includes(c)){ chars.push({ch:c,ix:-1,decoy:true}); d++; } }
      const pts=[];
      for(const c of chars){ let x,y,tries=0;
        do{ x=8+Math.random()*84; y=8+Math.random()*46; tries++; }
        while(tries<60&&pts.some(p=>Math.hypot(p.x-x,p.y-y)<13));
        pts.push({x,y}); c.x=x; c.y=y; starsPos.push(c); }
      starsEl.innerHTML=starsPos.map((s,i)=>'<button class="sg-constar" data-i="'+i+'" style="left:'+s.x+'%;top:'+(s.y/62*100)+'%"><span class="sg-conglow"></span>'+s.ch.toUpperCase()+'</button>').join('');
      line.setAttribute('points',''); }
    function newWord(){ li=0; const w=cur();
      host.querySelector('#sg-cw').textContent='✨ '+(wi+1)+'/'+CFG.n;
      host.querySelector('#sg-cmean').innerHTML=meaningHTML(w);
      scatter(); renderSlots(); try{ say(w.w); }catch(e){} }
    starsEl.onclick=e=>{ if(over) return; const bt=e.target.closest('.sg-constar'); if(!bt) return;
      const s=starsPos[+bt.dataset.i]; const w=cur().w.toLowerCase();
      if(bt.classList.contains('on')) return;
      if(s.ch===w[li]&&!s.decoy){ bt.classList.add('on');
        const p=line.getAttribute('points'); line.setAttribute('points',p+(p?' ':'')+s.x.toFixed(1)+','+s.y.toFixed(1));
        li++; renderSlots(); try{ if(typeof sfx==='function') sfx('correct'); }catch(e){}
        if(li>=w.length){ sky.classList.remove('lit'); void sky.offsetWidth; sky.classList.add('lit');
          try{ flash('🌌 '+w.toUpperCase()+' — the constellation shines!'); }catch(e){}
          wi++; if(wi>=CFG.n){ finish(true); return; } setTimeout(newWord,900); } }
      else { misses++; bt.classList.remove('shake'); void bt.offsetWidth; bt.classList.add('shake');
        renderSlots(); try{ if(typeof sfx==='function') sfx('wrong'); }catch(e){}
        if(misses>=8){ finish(false); return; }
        try{ flash('Not that star — listen once more!'); }catch(e){} try{ say(cur().w); }catch(e){} } };
    host.querySelector('#sg-chint').onclick=()=>{ if(over||hints<=0) return; hints--;
      host.querySelector('#sg-chint').textContent='💡 ×'+hints;
      const w=cur().w.toLowerCase();
      const i=starsPos.findIndex((s,ix)=>{ if(s.decoy||s.ch!==w[li]) return false;
        const bt=starsEl.querySelector('[data-i="'+ix+'"]'); return bt&&!bt.classList.contains('on'); });
      const bt=starsEl.querySelector('[data-i="'+i+'"]'); if(bt){ bt.classList.add('hintpulse'); setTimeout(()=>bt.classList.remove('hintpulse'),1600); } };
    host.querySelector('#sg-csay').onclick=()=>{ try{ say(cur().w); }catch(e){} };
    function finish(win){ over=true;
      done({win, score:wi*100+hints*50-misses*10, stars:win?(hints>=2&&misses<=2?3:hints>=1?2:1):0}); }
    newWord();
    return { destroy(){ over=true; } };
  }

  /* ======================================================================
     THE ARCADE'S DOORS TO THE SHARED KIT (games spec 4 Oct 2026): sgLoop, SGUI.miss,
     SGUI.keys, SGUI.stage and SB_PLATE are the engine kit's (above). nextWords and
     SB_LEVEL belong to the foundations and are reached guarded, with the smallest
     stand-in that keeps their contract until that branch lands — delete it then.
     ====================================================================== */
  const AK={
    /* §1.4: the shared fixed-step clock */
    loop(update, render){ return W().sgLoop(update, render); },
    /* §1.5: the shared miss card. The word goes over as a String that also carries the record's
       fields (definition, origin, memory hook), so the card can read it either way. */
    miss(host, w, typed, o){ return SGUI.miss(host, Object.assign(new String(w.w), w), typed, o||{}); },
    /* §1.6: the shared on-screen keys. This game decides touch for itself (any coarse pointer)
       and reads the real keyboard itself, so a letter is never typed twice. */
    keys(el, o){ return SGUI.keys(el, Object.assign({ touch:true, physical:false }, o)); },
    /* §5.0: the shared stage */
    stage(o){ return SGUI.stage(o); },
    plate(name){ try{ if(typeof W().SB_PLATE==='function') return W().SB_PLATE(name)||''; }catch(e){} return ''; },
    pay(){ try{ if(typeof payG==='function') return payG(); if(typeof addCoins==='function') return addCoins('answer'); }catch(e){} return 0; },
    /* §1.1: the one word door for drills; the old draw only while it is not merged */
    words(n, minLen, maxLen){ let out=[];
      try{ if(typeof W().nextWords==='function') out=(W().nextWords(active(), n, {purpose:'drill', minLen, maxLen})||[])
        .filter(w=>w&&/^[a-z]+$/i.test(w.w||'')&&w.w.length>=minLen&&w.w.length<=maxLen); }catch(e){ out=[]; }
      if(out.length<n){ const seen=new Set(out.map(w=>String(w.w).toLowerCase()));
        fillWords(n+4, minLen, maxLen).forEach(w=>{ const k=String(w.w).toLowerCase(); if(out.length<n && !seen.has(k)){ seen.add(k); out.push(w); } }); }
      out=out.slice(0,n); try{ voiceReady(out); }catch(e){} return out; },
    /* mixed lengths inside a level: short and long alternate (presentation only) */
    mix(ws){ const s=ws.slice().sort((a,b)=>a.w.length-b.w.length), out=[]; let i=0, j=s.length-1, lo=true;
      while(i<=j){ out.push(lo?s[i++]:s[j--]); lo=!lo; } return out; },
    /* §1.7: one round, one check; the kind line when the level drops */
    level(key, right, met){ let r=null; try{ if(W().SB_LEVEL && typeof SB_LEVEL.after==='function') r=SB_LEVEL.after(key, met?right/met:0); }catch(e){ r=null; }
      if(!r) return ''; const L={easy:'Easy',medium:'Medium',hard:'Hard',champ:'Champ'};
      if(r.dropped) return 'Let’s warm up on '+(L[r.level]||r.level)+'. You can move back up any time.';
      if(r.offerUp) return 'Two strong rounds. Ready for the next level? Pick it on the start screen.';
      return ''; },
    touch(){ try{ return matchMedia('(pointer:coarse)').matches || matchMedia('(any-pointer:coarse)').matches; }catch(e){ return false; } },
    calm(){ try{ return !!W().SB_CALM || matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } },
  };
  W().SB_ARCADE_KIT=AK;

  /* ---------- ENGINE M · TYPE BLASTER — with Spell Scene merged in (spec §4.5) ----------
     Spell Scene had the better rule and Type Blaster the better feel, so one game has both:
       · the WHOLE word is committed, then Enter fires. Letter-by-letter acceptance (only the
         right next letter went in) let a child find a spelling by trying keys; now a wrong
         commit costs a shield, and the word is shown and held until Continue;
       · REPAINT AS PROGRESS: the level opens on a grey world, and every word blasted
         repaints one region of it. A cleared level is a restored world;
       · the cannon, the danger state and the falling glitches stay.
     Levels are how many glitches fall at once and how fast (Easy 1 slow · Medium 2 ·
     Hard 2 fast · Champ 3 faster), with long and short words mixed inside each. Movement
     is on the shared fixed-step clock, so a slow phone gets the same seconds as a fast one.
     Pay: one coin for each word blasted clean (first commit right); none for clearing. */
  function typeBlaster(host, opts, done){
    const diff=opts.diff||'medium';
    /* `fall` is the share of the drop a glitch covers in one second: Easy ~15 s from the top
       to the shield line, Champ ~8 s. `at` is how many fall at once. */
    const LV={easy:{n:6,at:1,fall:0.066,min:3,max:6},medium:{n:8,at:2,fall:0.08,min:4,max:8},
              hard:{n:10,at:2,fall:0.104,min:5,max:10},champ:{n:12,at:3,fall:0.125,min:6,max:12}};
    const CFG=calmCFG(Object.assign({},LV[diff]||LV.medium));
    const SHIELDS=3;
    const words=AK.mix(AK.words(CFG.n+SHIELDS, CFG.min, CFG.max));
    if(!words.length){ done({win:false,score:0,stars:0}); return; }
    const N=Math.min(CFG.n, words.length);
    const HERO=opts.hero||heroAv();
    const KEY='typeBlaster';
    let foes=[], fid=0, target=null, typed='', shield=SHIELDS, score=0;
    let blasted=0, met=0, spawnT=0, over=false, started=false, holding=false, danger=false, painted=0;
    const round=[];                       // the round, for the result screen
    const touch=AK.touch();
    /* the world: the painted pair from the stage kit (grey + restored, one composition), or —
       until those exist — one painting shown grey and in colour, which is the same promise */
    const FALLBACK='app-art/sgw-meadow.webp';
    let greyUrl=AK.plate('blaster-grey'), colUrl=AK.plate('blaster-color'), filtered=false;
    if(!greyUrl||!colUrl){ greyUrl=colUrl=FALLBACK; filtered=true; }
    /* regions: a jittered grid with shared corners, so the pieces tile the scene exactly */
    const GR={6:[3,2],8:[4,2],10:[5,2],12:[4,3]}[N]||[Math.ceil(N/2),2];
    const RC=GR[0], RR=GR[1];
    const jit=(i,j)=>{ if(i===0||j===0||i===RC||j===RR) return [0,0];
      const h=Math.sin(i*12.9898+j*78.233)*43758.5453; const f=h-Math.floor(h), g=(h*1.7)-Math.floor(h*1.7);
      return [(f-0.5)*0.42*100/RC,(g-0.5)*0.42*100/RR]; };
    const V=(i,j)=>{ const d=jit(i,j); return [(i*100/RC+d[0]).toFixed(2),(j*100/RR+d[1]).toFixed(2)]; };
    const cells=[]; for(let j=0;j<RR;j++) for(let i=0;i<RC;i++){ const p=[V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)];
      cells.push({i,j,poly:p.map(q=>q[0]+'% '+q[1]+'%').join(','),d:Math.abs(i+0.5-RC/2)+(RR-1-j)*0.9}); }
    cells.sort((a,b)=>a.d-b.d);            // repaint from just above the cannon outward
    const regs=cells.slice(0,N);
    const shieldPips=()=>Array.from({length:SHIELDS},(_,i)=>
      '<svg class="sg-pip'+(i<shield?' up':'')+'" viewBox="0 0 20 22" width="17" height="19" aria-hidden="true">'+
      '<path d="M10 1.4l7.6 3v7.2c0 4.6-3.2 7.6-7.6 9-4.4-1.4-7.6-4.4-7.6-9V4.4z" '+
      'fill="'+(i<shield?'#2FB39E':'none')+'" fill-opacity="'+(i<shield?'.9':'0')+'" '+
      'stroke="'+(i<shield?'#0E8A78':'currentColor')+'" stroke-width="1.8" stroke-linejoin="round" '+
      'opacity="'+(i<shield?1:.3)+'"/></svg>').join('');
    const pilot=(()=>{ try{ return (W().SB_AVATAR&&SB_AVATAR(HERO,46))||''; }catch(e){ return ''; } })();
    const foeArt='<img src="app-art/gart/glitch.webp" class="tb-glitch" alt="" draggable="false" onerror="this.outerHTML=window.TB_GLITCH(72);">';
    host.innerHTML=AK.stage({ plate:filtered?greyUrl:'blaster-grey', name:'blaster', cls:'tb-stage', label:'Type Blaster',
      hud:{ left:'<span class="tb-shields" id="tb-sh" aria-label="Shields">'+shieldPips()+'</span>',
            center:'<div class="sg-mid" id="tb-prog">'+SGUI.prog(0,N,'No glitch blasted yet')+'</div>',
            right:'<span class="sg-st-n" id="tb-score">0</span>' },
      play:'<div class="tb-wrap"><div class="tb-scene" id="tb-scene" role="group" aria-label="The grey world: glitches fall toward your cannon, each carrying a word. Tap a glitch or its Hear button to hear its word, then type the whole word on the keys and press Enter to blast it and paint the world back.">'+
          '<div class="tb-grey'+(filtered?' tb-filter':'')+'" id="tb-grey" style="background-image:url(\''+greyUrl+'\')"></div>'+
          regs.map((r,k)=>'<div class="tb-reg" data-r="'+k+'" style="clip-path:polygon('+r.poly+');background-image:url(\''+colUrl+'\')"></div>').join('')+
          '<div class="tb-clue"><span class="tb-mean" id="tb-mean"></span></div>'+
          '<div class="tb-line" aria-hidden="true"></div><div class="tb-foes" id="tb-foes"></div>'+
          '<div class="tb-beam" id="tb-beam" aria-hidden="true"></div>'+
          '<div class="tb-cannon" id="tb-cannon" aria-label="Your cannon"><span class="tb-barrel" id="tb-barrel"></span><span class="tb-pilot">'+pilot+'</span></div>'+
        '</div></div>',
      controls:'<div class="tb-entry'+(touch?' nofire':'')+'">'+
          /* mirrored: Hear on the left, Fire on the right, the word between (a phone fires from its keys) */
          '<button type="button" class="tb-say" id="tb-say" aria-label="Hear the word again">'+iconSVG('volume',18)+'</button>'+
          '<div class="tb-typed" id="tb-typed" aria-live="off"></div>'+
          (touch?'<span aria-hidden="true"></span>':'<button type="button" class="sg-rbtn go tb-fire" id="tb-fire">Fire</button>')+
        '</div><div class="tb-keys" id="tb-keys"></div>' })+'<div id="sg-card"></div>';
    const scene=host.querySelector('#tb-scene'), foesEl=host.querySelector('#tb-foes'), beam=host.querySelector('#tb-beam');
    const barrel=host.querySelector('#tb-barrel'), cannon=host.querySelector('#tb-cannon');
    const typedEl=host.querySelector('#tb-typed'), meanEl=host.querySelector('#tb-mean');
    const playEl=scene.closest('.sb-stage')||host;
    if(filtered){ /* a painted pair may arrive later; until then the one painting carries both */ }
    else { const probe=new Image(); probe.onerror=()=>{ try{ host.querySelector('#tb-grey').style.backgroundImage='url(\''+FALLBACK+'\')';
        host.querySelector('#tb-grey').classList.add('tb-filter'); host.querySelectorAll('.tb-reg').forEach(r=>{ r.style.backgroundImage='url(\''+FALLBACK+'\')'; }); }catch(e){} };
      probe.src=colUrl; }
    let keys=null;
    if(touch) keys=AK.keys(host.querySelector('#tb-keys'), { onKey:ch=>typeCh(ch), onBack:()=>backCh(), onEnter:()=>commit() });

    const lanes=CFG.at===1?[0.5]:CFG.at===2?[0.3,0.7]:[0.2,0.5,0.8];
    let laneTurn=0;
    function freeLane(){ for(let k=0;k<lanes.length;k++){ const l=(laneTurn+k)%lanes.length; if(!foes.some(f=>f.lane===l)){ laneTurn=l+1; return l; } } return 0; }
    let queue=words.slice();
    function spawn(){ const w=queue.shift(); if(!w) return null;
      /* every fourth glitch is GOLDEN: its word mends a shield that was lost (a way back into the round, earned by spelling) */
      const f={id:++fid, w, gold:fid%4===3, lane:freeLane(), y:0, el:document.createElement('button')};
      f.el.type='button'; f.el.className='tb-foe'+(f.gold?' gold':''); f.el.dataset.id=f.id; f.el.setAttribute('aria-label',(f.gold?'Golden glitch, mends a shield':'Glitch')+'. Tap to hear its word');
      f.el.innerHTML=foeArt+'<span class="tb-ftag">'+iconSVG('volume',13)+'<i>'+w.w.length+'</i></span>';
      f.el.style.left=(lanes[f.lane]*100)+'%';
      foesEl.appendChild(f.el); foes.push(f);
      if(!target) aim(f);
      return f; }
    function aim(f, quiet){ if(target===f) { try{ say(f.w.w); }catch(e){} return; }
      target=f; typed=''; foes.forEach(x=>x.el.classList.toggle('on',x===f));
      meanEl.innerHTML=f?meaningHTML(f.w):''; paintTyped();
      if(f && !quiet) setTimeout(()=>{ try{ if(target===f && !over) say(f.w.w); }catch(e){} },120); }
    function retarget(){ const live=foes.filter(f=>!f.dead); if(!live.length){ target=null; meanEl.innerHTML=''; typed=''; paintTyped(); return; }
      aim(live.reduce((a,b)=>b.y>a.y?b:a)); }
    function paintTyped(){ const n=Math.max(target?target.w.w.length:0, typed.length);
      typedEl.style.setProperty('--n',Math.max(1,n));
      typedEl.innerHTML=Array.from({length:n},(_,i)=>'<span class="sg-slot'+(i<typed.length?' fill':'')+'">'+(i<typed.length?esc(typed[i].toUpperCase()):'')+'</span>').join('');
      typedEl.setAttribute('aria-label', typed?('Typed: '+typed.split('').join(' ')):'Type the word'); }
    function hud(){ host.querySelector('#tb-sh').innerHTML=shieldPips();
      host.querySelector('#tb-score').textContent=score.toLocaleString();
      host.querySelector('#tb-prog').innerHTML=SGUI.prog(blasted,N,blasted+' of '+N+' glitches blasted'); }
    function typeCh(ch){ if(over||!started||holding||!target) return; if(typed.length>=24) return; typed+=ch; paintTyped(); }
    function backCh(){ if(over||!started||holding) return; typed=typed.slice(0,-1); paintTyped(); }
    function zap(f){ try{ const s=scene.getBoundingClientRect(), a=cannon.getBoundingClientRect(), b=f.el.getBoundingClientRect();
        const x0=a.left+a.width/2-s.left, y0=a.top+a.height*0.3-s.top, x1=b.left+b.width/2-s.left, y1=b.top+b.height/2-s.top;
        const len=Math.hypot(x1-x0,y1-y0), ang=Math.atan2(y1-y0,x1-x0)*180/Math.PI;
        beam.style.left=x0+'px'; beam.style.top=y0+'px'; beam.style.width=len+'px'; beam.style.transform='rotate('+ang+'deg)';
        beam.classList.remove('fire'); void beam.offsetWidth; beam.classList.add('fire'); }catch(e){} }
    /* the glitch goes off in the world's colours: a dozen solid chips, thrown at fixed angles, and what it earned */
    function burst(f, words){ try{ if(AK.calm()&&!words) return; const s=scene.getBoundingClientRect(), b=f.el.getBoundingClientRect(), box=document.createElement('div'); box.className='tb-burst'; box.setAttribute('aria-hidden','true');
        box.style.left=(b.left+b.width/2-s.left)+'px'; box.style.top=(b.top+b.height*0.4-s.top)+'px';
        const C=['#FFC233','#FF8FB1','#7AA2FF','#8BE04E','#C9A7FF','#FFFDF8'];
        box.innerHTML=(AK.calm()?'':Array.from({length:12},(_,i)=>{ const a=i*Math.PI/6+(f.id%3)*0.2, d=(i%2?92:62); return '<i style="--x:'+Math.round(Math.cos(a)*d)+'px;--y:'+Math.round(Math.sin(a)*d)+'px;background:'+C[i%6]+'"></i>'; }).join(''))+(words?'<b>'+words+'</b>':'');
        scene.appendChild(box); setTimeout(()=>{ try{ box.remove(); }catch(e){} }, words?1300:700); }catch(e){} }
    function paint(){ const r=host.querySelector('.tb-reg[data-r="'+painted+'"]'); if(r) r.classList.add('on'); painted++; }
    function commit(){ if(over||!started||holding) return; const f=target; if(!f) return;
      if(!typed){ try{ say(f.w.w); }catch(e){} return; }
      const ok=sameSpelling(typed, f.w.w);
      met++; round.push({w:f.w.w, ok}); wlog(f.w, ok);
      if(ok){ blasted++; score+=50+f.w.w.length*10;   /* a word is worth its letters; a run of them is worth nothing more */
        const mend=f.gold&&shield<SHIELDS; if(mend) shield++;
        AK.pay(); zap(f); paint(); burst(f, mend?'Shield mended':''); f.dead=true; f.el.classList.add('boom');
        try{ if(typeof sfx==='function') sfx('correct'); }catch(e){}
        setTimeout(()=>{ try{ f.el.remove(); }catch(e){} },560);
        foes=foes.filter(x=>x!==f); typed=''; hud();
        if(blasted>=N){ over=true; setTimeout(()=>finish(true),700); return; }
        spawnT=Math.min(spawnT,0.6); retarget(); return; }
      miss(f, typed, ''); }
    /* A miss HOLDS: every glitch freezes and the word is shown, letter against letter,
       until Continue. The glitch it belonged to then dissolves — its word has been read
       out on screen, so it is not asked again as if it were still a test. */
    function miss(f, t, note){ holding=true; loop.hold(true); wall=null; shield--; f.el.classList.add('frozen');
      try{ if(typeof sfx==='function') sfx('wrong'); }catch(e){}
      scene.classList.remove('breach'); void scene.offsetWidth; scene.classList.add('breach'); hud();
      AK.miss(playEl, f.w, t, { note, onContinue(){
        f.dead=true; foes=foes.filter(x=>x!==f); try{ f.el.remove(); }catch(e){} typed='';
        holding=false; if(shield<=0){ over=true; finish(false); return; }
        wall=null; loop.hold(false); spawnT=Math.min(spawnT,0.8); retarget(); } }); }
    /* THE FALL IS A CLOCK, so it reads the frame's real time (capped at 0.25 s a frame, as the
       shared loop caps it) rather than summing physics steps: the shared loop makes up at most
       0.1 s of steps a frame, so on a phone too slow for 10 fps the glitches would drift slow
       against the child's real seconds. Movement is still driven by the shared loop's frames. */
    let wall=null;
    function frameDt(){ const now=(document.timeline&&document.timeline.currentTime)||performance.now();
      const d=wall==null?0:Math.min(0.25,Math.max(0,(now-wall)/1000)); wall=now; return d; }
    function update(dt){ if(over||!started||holding) return;
      for(const f of foes){ f.y+=CFG.fall*dt; }
      const hit=foes.find(f=>f.y>=1);
      if(hit){ hit.y=1; met++; round.push({w:hit.w.w, ok:false}); wlog(hit.w,false);
        miss(hit, target===hit?typed:'', 'It reached the shield line.'); return; }
      spawnT-=dt;
      const need=N-blasted;
      if(queue.length && foes.length<Math.min(CFG.at, need) && (foes.length===0 || spawnT<=0)){
        spawn(); spawnT=(1/CFG.fall)/CFG.at*0.8; }
      if(!foes.length && !queue.length && blasted<N){ over=true; finish(false); } }
    let H=0, FH=0;
    function measure(){ H=scene.clientHeight; const f=foes[0]; FH=f?f.el.offsetHeight:Math.min(110,H*0.2); }
    function render(){ if(!started) return; const fd=frameDt(); if(fd>0) update(fd); if(over||!started) return; if(!H) measure();
      const line=H*0.80, top0=Math.min(60,H*0.1);        // glitches enter below the clue
      for(const f of foes){ if(f.dead) continue; f.el.style.transform='translate(-50%,'+Math.round(top0+f.y*(line-FH-top0))+'px)'; }
      const d=foes.some(f=>!f.dead&&f.y>=0.62); if(d!==danger){ danger=d; scene.classList.toggle('tb-danger',d); }
      if(target&&!target.dead){ const dx=(lanes[target.lane]-0.5)*scene.clientWidth, dy=line-top0-target.y*(line-FH-top0);
        barrel.style.transform='rotate('+(Math.atan2(dx,dy)*180/Math.PI).toFixed(1)+'deg)'; } }
    const onResize=()=>{ H=0; };
    addEventListener('resize',onResize);
    const loop=AK.loop(()=>{}, render);
    /* the real keyboard, on capture, and only the keys this game uses — so a letter is
       typed once even if the shared on-screen keyboard also listens */
    const kb=e=>{ if(over||!started||holding) return; if(e.ctrlKey||e.metaKey||e.altKey) return; const k=e.key;
      if(/^[a-zA-Z]$/.test(k)){ typeCh(k.toLowerCase()); }
      else if(k==='Backspace'){ backCh(); }
      else if(k==='Enter'){ commit(); }
      else if(k==='Tab'){ const live=foes.filter(f=>!f.dead); if(live.length>1){ const i=live.indexOf(target); aim(live[(i+1)%live.length]); } }
      else if(k===' '){ if(target) try{ say(target.w.w); }catch(_){} }
      else return;
      e.preventDefault(); e.stopPropagation(); e._arcDone=true; };
    addEventListener('keydown',kb,true);
    foesEl.addEventListener('click',e=>{ const b=e.target.closest('.tb-foe'); if(!b||over||holding) return; const f=foes.find(x=>String(x.id)===b.dataset.id&&!x.dead); if(f) aim(f); });
    host.querySelector('#tb-say').onclick=()=>{ if(target) try{ say(target.w.w); }catch(e){} };
    const fire=host.querySelector('#tb-fire'); if(fire) fire.onclick=()=>commit();
    function cleanup(){ try{ loop.stop(); }catch(e){} removeEventListener('keydown',kb,true); removeEventListener('resize',onResize); try{ keys&&keys.destroy(); }catch(e){} }
    function finish(win){ over=true; cleanup();
      const right=round.filter(r=>r.ok).length;
      const line=AK.level(KEY, right, met);
      const stars=win?(shield>=3?3:shield===2?2:1):0;
      if(win){ scene.classList.add('tb-restored'); }
      const el=host.querySelector('#sg-card'); if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words:round,
        title: win ? 'The world is restored' : 'The glitches broke through',
        sub: line||'' });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; typeBlaster(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); }; }
    function begin(){ started=true; H=0; wall=null; spawn(); spawnT=(1/CFG.fall)/CFG.at*0.8; hud(); }
    function howto(){ const el=host.querySelector('#sg-card');
      el.innerHTML=SGUI.howto({ title:'Type Blaster', art:SGUI.hero('blaster'),
        sub:'The glitches have greyed the world. Every word you blast paints a piece of it back.',
        steps:[ 'Hear the word, type all of it, then press Enter to fire',
                touch?'Tap a glitch to hear its word':'Tab picks another glitch, Space says its word again',
                'A wrong word costs a shield, and shows you its spelling',
                'A golden glitch mends a shield' ],
        go:'Man the cannon' });
      el.style.display='grid';
      el.querySelector('#sg-howgo').onclick=()=>{ el.style.display='none'; el.innerHTML=''; begin(); }; }
    hud(); paintTyped(); howto();
    if(window.SB_DEBUG) W()._tb={ state:()=>({started,over,holding,shield,blasted,met,N,score,painted,typed,at:CFG.at,fall:CFG.fall,
        foes:foes.filter(f=>!f.dead).map(f=>({id:f.id,y:f.y,lane:f.lane,len:f.w.w.length,gold:!!f.gold})),target:target?target.id:null,regs:regs.length}),
      target:()=>target?target.w.w:'', words:()=>words.map(w=>w.w), begin:()=>{ if(!started){ const el=host.querySelector('#sg-card'); el.style.display='none'; el.innerHTML=''; begin(); } } };
    return { destroy(){ over=true; cleanup(); } };
  }
  /* The glitch and the cannon bee, drawn — the img fallbacks and the start card's
     art come from here, so a child meets the same creature in both places. */
  function TB_GLITCH(size){ size=size||90;
    return '<svg viewBox="0 0 64 64" width="'+size+'" height="'+size+'" class="sg-tbimg" aria-label="the glitch">'+
      '<rect x="12" y="16" width="40" height="30" rx="7" fill="#7C5CFF"/>'+
      '<rect x="8" y="24" width="6" height="12" rx="2" fill="#5B3FD6"/><rect x="50" y="24" width="6" height="12" rx="2" fill="#5B3FD6"/>'+
      '<rect x="18" y="8" width="4" height="9" rx="2" fill="#5B3FD6"/><rect x="42" y="8" width="4" height="9" rx="2" fill="#5B3FD6"/>'+
      '<circle cx="24" cy="29" r="5" fill="#fff"/><circle cx="40" cy="29" r="5" fill="#fff"/>'+
      '<circle cx="25" cy="30" r="2.4" fill="#241E4E"/><circle cx="41" cy="30" r="2.4" fill="#241E4E"/>'+
      '<path d="M22 38h20" stroke="#241E4E" stroke-width="3" stroke-linecap="round"/>'+
      '<rect x="14" y="44" width="36" height="3" fill="#FF6BA6" opacity=".7"/>'+
      '<rect x="14" y="20" width="36" height="2" fill="#2FB39E" opacity=".6"/></svg>'; }
  function TB_BEE(size){ size=size||54;
    return '<svg viewBox="0 0 48 40" width="'+size+'" height="'+(size*0.83)+'" aria-label="the bee cannon">'+
      '<ellipse cx="14" cy="12" rx="11" ry="7" fill="#EDE9F7" opacity=".75"/>'+
      '<ellipse cx="34" cy="12" rx="11" ry="7" fill="#EDE9F7" opacity=".75"/>'+
      '<ellipse cx="24" cy="24" rx="15" ry="11" fill="#F0B429"/>'+
      '<path d="M16 15.5a15 11 0 0 0-1.2 17M26 13.6a15 11 0 0 0 0 20.8" stroke="#241E4E" stroke-width="4" fill="none"/>'+
      '<circle cx="36" cy="21" r="2.2" fill="#241E4E"/>'+
      '<path d="M34 6l3-4M40 9l4-3" stroke="#241E4E" stroke-width="2" stroke-linecap="round"/></svg>'; }
  W().TB_GLITCH=TB_GLITCH; W().TB_BEE=TB_BEE;

  /* wordHive, spotlightSimon and constellationConnect are NOT exported. Measured at
     40s each: wordHive and spotlightSimon asked for ZERO words, constellationConnect
     spoke one word seventeen times, which is repetition, not practice — and it had no
     keyboard path either. They are unreachable rather than deleted so the measurement
     that condemned them can be re-run against the source if the pacing is ever fixed. */
  /* Word Snake and Unscramble Stars are RETIRED (games spec 4 Oct 2026, §3.1): the snake's
     glowing next tile spelled the word for the child, and Unscramble gave every letter away —
     a random tapper scored 96%. Spell Scene is merged INTO Type Blaster (its whole-word commit
     and its grey world repainting word by word). All three engines stay below, unexported and
     unreachable, like the three above, so the measurements that retired them can be re-run. */
  W().SB_SAGA_ENGINES = { honeycombRun, keepFlying, beeGrandPrix, whackAMoth, spellShield, combCatcher, stageRhythm, typeBlaster };


  /* ---------- ENGINE G · SPOTLIGHT SIMON (memory sequence) ---------- */
  function spotlightSimon(host, opts, done){
    const diff=opts.diff||'medium';
    const CFG=calmCFG({easy:{seqs:4,start:3},medium:{seqs:6,start:3},hard:{seqs:6,start:4},champ:{seqs:7,start:5}}[diff]);
    const feed=wordFeed(CFG.seqs+5,w=>w&&w.w&&w.w.length>=CFG.start&&w.w.length<=9);
    let si=0, seq=null, showing=false, tapIdx=0, over=false, misses=0;
    const art=(window.SGART&&SGART.ready());
    const plate=art?SGART.plateForWorld(opts.world||'Stage'):'';
    // a colourful light-show: each tile owns a colour + a pentatonic note
    const TILECOL=['#FF6B8B','#FFC24D','#4FD08A','#4FB8F0','#B47CF0','#F08CD0','#66E0C8','#FF9E5E'];
    const TILEFREQ=[392,440,494,523,587,659,698,784];
    let _actx=null;
    function note(fr){ try{ _actx=_actx||new (window.AudioContext||window.webkitAudioContext)();
      const o=_actx.createOscillator(),g=_actx.createGain(); o.type='triangle'; o.frequency.value=fr;
      o.connect(g); g.connect(_actx.destination); const t=_actx.currentTime; g.gain.setValueAtTime(0.0001,t);
      g.gain.exponentialRampToValueAtTime(0.16,t+0.02); g.gain.exponentialRampToValueAtTime(0.0001,t+0.34);
      o.start(t); o.stop(t+0.36); }catch(e){} }
    function lightTile(t,hold){ if(!t) return; const c=t.dataset.col||'#FFD873';
      t.classList.add('lit'); t.style.background=c; t.style.boxShadow='0 0 26px 4px '+c+', inset 0 0 18px rgba(255,255,255,.5)';
      note(+t.dataset.fr||440); setTimeout(()=>{ t.classList.remove('lit'); t.style.background=''; t.style.boxShadow=''; }, hold||200); }
    host.innerHTML='<div class="sg-hud"><span id="sg-seq">Song 1/'+CFG.seqs+'</span><span id="sg-miss"></span></div>'+
      '<div class="sg-stage"><div class="sg-stage-bg">'+plate+'</div><div class="sg-tiles" id="sg-tiles"></div></div>'+
      '<div class="sg-simonprompt" id="sg-sp"></div><div id="sg-card"></div>';
    function newSeq(){
      if(si>=CFG.seqs){ over=true; finale(()=>done({win:true,score:CFG.seqs*120-misses*20,stars:misses===0?3:misses<=2?2:1})); return; }
      const w=feed.next(); seq={w:w.w.toLowerCase(),i:0,d:(w.d||w.def||'')};
      const tiles=host.querySelector('#sg-tiles'); tiles.innerHTML='';
      const letters=[...new Set(seq.w.split(''))];
      while(letters.length<8){ const c=String.fromCharCode(97+Math.floor(Math.random()*26)); if(!letters.includes(c)) letters.push(c); }
      letters.sort(()=>Math.random()-0.5).forEach((ch,idx)=>{ const t=document.createElement('button');
        t.className='sg-stile'; t.textContent=ch.toUpperCase(); t.dataset.ch=ch;
        t.dataset.col=TILECOL[idx%TILECOL.length]; t.dataset.fr=TILEFREQ[idx%TILEFREQ.length]; tiles.appendChild(t); });
      showSeq();
    }
    async function showSeq(){
      showing=true; tapIdx=0;
      host.querySelector('#sg-sp').textContent='👀 Watch the spotlights…';
      await new Promise(r=>setTimeout(r,700));
      // tempo ramps up as the songs get longer — a livelier show, round by round
      const lit=Math.max(230,520-si*36), gap=Math.max(90,160-si*10);
      for(const ch of seq.w){ if(over) return;
        const t=[...host.querySelectorAll('.sg-stile')].find(x=>x.dataset.ch===ch);
        lightTile(t,lit); await new Promise(r=>setTimeout(r,lit+gap)); }
      showing=false;
      host.querySelector('#sg-sp').textContent='🎯 Your turn — repeat it!';
    }
    function finale(cb){ // curtain call: run the marquee lights before the win banner
      const tiles=[...host.querySelectorAll('.sg-stile')]; if(!tiles.length){ cb(); return; }
      try{ if(typeof SGFX!=='undefined'&&SGFX.scrim) SGFX.scrim(host,'#FFE9A8'); }catch(_){}
      let k=0; const iv=setInterval(()=>{ lightTile(tiles[k%tiles.length],180); k++;
        if(k>=tiles.length*2){ clearInterval(iv); tiles.forEach(t=>lightTile(t,520)); setTimeout(cb,620); } }, 110);
    }
    host.querySelector('#sg-tiles').onclick=e=>{
      const t=e.target.closest('.sg-stile'); if(!t||showing||over) return;
      if(t.dataset.ch===seq.w[tapIdx]){ lightTile(t,200); tapIdx++;
        if(tapIdx>=seq.w.length) recall(); }
      else { misses++; host.querySelector('#sg-miss').textContent='✖'.repeat(misses);
        if(misses>=4){ over=true; done({win:false,score:si*60,stars:0}); return; }
        try{flash('Off-beat! Watch again…');}catch(_){} showSeq(); } };
    function recall(){ // the sequence WAS a word — now spell it blind
      const el=host.querySelector('#sg-card');
      el.innerHTML='<div class="sg-cardbox"><b>🌟 That was a word! Spell it from memory</b>'+meaningHTML({w:seq.w,d:seq.d})+'<div class="sg-inrow"><input id="sg-ci" autocomplete="off" autocapitalize="off"><button class="sg-rbtn go" id="sg-cgo">Sing</button></div></div>';
      el.style.display='grid';
      [...host.querySelectorAll('.sg-stile')].forEach(t=>t.style.visibility='hidden');
      const inp=el.querySelector('#sg-ci'); inp.focus();
      function submit(){
        const ok=inp.value.trim().toLowerCase()===seq.w; wlog({w:seq.w},ok);
        el.style.display='none'; [...host.querySelectorAll('.sg-stile')].forEach(t=>t.style.visibility='');
        if(ok){ si++; host.querySelector('#sg-seq').textContent='Song '+Math.min(si+1,CFG.seqs)+'/'+CFG.seqs;
          try{flash('✨ '+seq.w.toUpperCase()+' — the marquee brightens!');}catch(_){} newSeq(); }
        else { misses++; host.querySelector('#sg-miss').textContent='✖'.repeat(misses);
          if(misses>=4){ over=true; done({win:false,score:si*60,stars:0}); return; }
          try{flash('Almost! Watch once more…');}catch(_){} showSeq(); } }
      inp.onkeydown=e=>{ if(e.key==='Enter'){ e.preventDefault(); submit(); } };
      el.querySelector('#sg-cgo').onclick=submit;
    }
    newSeq();
    return { destroy(){ over=true; } };
  }

  /* ---------- ENGINE H · UNSCRAMBLE THE STARS ---------- */
  function unscrambleStars(host, opts, done){
    const diff=opts.diff||'medium';
    const CFG=calmCFG({easy:{n:8},medium:{n:12},hard:{n:12},champ:{n:14}}[diff]);
    /* fillWords, not one filtered pool() draw: a single batch can come back short (or
       empty) at bands where diffRange shifts the corpus to longer, rarer words, which
       is the hollow-field bug the other nine engines already avoid. */
    const words=fillWords(CFG.n,4,9).filter(w=>/^[a-z]+$/.test(w.w));
    let i=0, hints=3, over=false, speedBonus=0, wordStart=0;
    const usRound=[]; let usClean=true;    // the round's words, and whether this one was solved clean
    const art=(window.SGART&&SGART.ready());
    const plate=art?SGART.plateForWorld(opts.world||'Cosmos'):'';
    host.innerHTML='<div class="sg-hud"><span id="sg-c">⭐ 1/'+CFG.n+'</span><span id="sg-sp">⚡ 0</span><span id="sg-h">💡 ×3</span></div>'+
      '<div class="sg-sky"><div class="sg-sky-bg">'+plate+'</div><div class="sg-stars" id="sg-stars"></div><div class="sg-answer" id="sg-ans"></div></div>'+
      '<div class="sg-simonprompt"><button class="sg-hintbtn" id="sg-hint">💡 Zib\u2019s hint</button></div>'+
      '<div id="sg-card"></div>';   // this engine had nowhere to draw a result screen
    function scr(w){ const a=w.split(''); do{ a.sort(()=>Math.random()-0.5); }while(a.join('')===w); return a; }
    function newWord(){ 
      if(i>=words.length){ usFinish(true); return; }
      const w=words[i].w.toLowerCase(); const letters=scr(w); usClean=true;
      host.querySelector('#sg-c').textContent='⭐ '+(i+1)+'/'+CFG.n;
      const st=host.querySelector('#sg-stars'); st.innerHTML='';
      letters.forEach(ch=>{ const s=document.createElement('button'); s.className='sg-star'; s.textContent=ch.toUpperCase(); s.dataset.ch=ch; st.appendChild(s); });
      host.querySelector('#sg-ans').innerHTML=w.split('').map(()=>'<span class="sg-slot"></span>').join('');
      wordStart=Date.now();
      try{ say(words[i].w); }catch(e){}
    }
    let picked=[];
    function pickStar(s){ if(!s||s.disabled||over||i>=words.length) return;
      /* i can sit PAST the last word for the beat between a solve and the next
       word arriving (setTimeout), and a key or a tap in that window read words[i].w
       off undefined. `over` is not yet true there, so it is not enough on its own. */
      const w=words[i].w.toLowerCase();
      if(s.dataset.ch===w[picked.length]){ s.disabled=true; s.classList.add('set');
        const slot=host.querySelectorAll('.sg-slot')[picked.length]; slot.textContent=s.textContent; slot.classList.add('fill');
        picked.push(s.dataset.ch);
        if(picked.length===w.length){ usRound.push({w:w,ok:usClean});
          // speed bonus: solve fast for extra stars + a shooting-star pop
          const el=Date.now()-wordStart, bonus=el<3200?30:el<6000?15:0;
          if(bonus){ speedBonus+=bonus; host.querySelector('#sg-sp').textContent='⚡ '+speedBonus;
            try{ if(typeof sfx==='function') sfx('coin'); }catch(_){}
            try{flash('⚡ Fast solve! +'+bonus);}catch(_){} }
          else { try{flash('🌌 Constellation restored!');}catch(_){} }
          i++; picked=[]; setTimeout(newWord,600); } }
      else { usClean=false; s.classList.add('no'); setTimeout(()=>s.classList.remove('no'),300); } }
    host.querySelector('#sg-stars').onclick=e=>{ pickStar(e.target.closest('.sg-star')); };
    // TYPE to unscramble too: a letter key picks the matching star (keyboard = first-class)
    const usKey=e=>{ if(over) return; const t=e.target;
      if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable)) return;
      if(!/^[a-zA-Z]$/.test(e.key)) return;
      const ch=e.key.toLowerCase(), star=[...host.querySelectorAll('.sg-star')].find(x=>!x.disabled&&x.dataset.ch===ch);
      if(!star) return; e.preventDefault();
      pickStar(star); };
    addEventListener('keydown',usKey);
    /* This engine ended INSIDE newWord() with a bare done(): the last constellation
       lit and the child was handed straight back to the app's generic text card. */
    function usFinish(win){ if(over && usFinish.ran) return; over=true; usFinish.ran=true;
      const score=CFG.n*100+hints*50+speedBonus, stars=hints>=2?3:hints===1?2:1;
      const el=host.querySelector('#sg-card'); if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words:usRound,
        title:'Every constellation restored', sub: speedBonus?('⚡ '+speedBonus+' speed bonus'):'' });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; unscrambleStars(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); }; }
    host.querySelector('#sg-hint').onclick=()=>{ if(hints<=0||over||i>=words.length) return; hints--;
      host.querySelector('#sg-h').textContent='💡 ×'+hints;
      const w=words[i].w.toLowerCase(); const need=w[picked.length];
      const s=[...host.querySelectorAll('.sg-star')].find(x=>!x.disabled&&x.dataset.ch===need);
      if(s){ s.classList.add('lit'); setTimeout(()=>s.classList.remove('lit'),900); } };
    newWord();
    return { destroy(){ over=true; removeEventListener('keydown',usKey); } };
  }

  /* ================================================================
     UNIFIED STORY ENGINE · SPELL SCENE
     A fluid, illustrated spelling scene (no grid, no canvas). The world
     backdrop is greyed by the Unspelling; spelling words sweeps colour
     back, drives the villain back, and fills the restore meter. Themed
     per chapter via opts {world, foe, hero, verb}.
     ================================================================ */
  function spellScene(host, opts, done){
    const diff=opts.diff||'medium';
    const CFG=calmCFG({easy:{n:6},medium:{n:8},hard:{n:10},champ:{n:12}}[diff]||{n:8});
    const words=fillWords(CFG.n,3,12);
    if(!words.length){ done({win:true,score:0,stars:1}); return; }
    const art=(window.SGART&&SGART.ready());
    const plate=art?SGART.plateForWorld(opts.world||'Meadow'):'';
    // canonical bee-fly hero + purple moth foe (consistent with the other games); SGART/emoji fallback
    const heroSvg='<img src="app-art/gart/bee-fly.webp" class="ss-sprite ss-img" alt="hero" '
      +"onerror=\"this.replaceWith(Object.assign(document.createElement('span'),{className:'ss-emoji',textContent:'\\uD83D\\uDC1D'}))\">";
    const foeSvg='<img src="app-art/gart/moth.webp" class="ss-sprite ss-img" alt="foe" '
      +"onerror=\"this.replaceWith(Object.assign(document.createElement('span'),{className:'ss-emoji',textContent:'\\uD83E\\uDD8B'}))\">";
    host.innerHTML=
      '<div class="ss-wrap">'+
        '<div class="ss-bg" id="ss-bg">'+plate+'</div>'+
        '<div class="ss-stage">'+
          '<div class="ss-hero">'+heroSvg+'</div>'+
          '<div class="ss-foe" id="ss-foe">'+foeSvg+'</div>'+
        '</div>'+
        '<div class="ss-meterwrap"><div class="ss-meter"><div class="ss-meter-fill" id="ss-fill"></div></div><span class="ss-mlbl" id="ss-mlbl">0 / '+words.length+'</span><span class="ss-lives" id="ss-lives"></span></div>'+
        '<div class="ss-panel">'+
          '<div class="ss-prompt"><button class="ss-say" id="ss-say" aria-label="Hear the word">'+iconSVG('volume',18)+'</button><span class="ss-hint" id="ss-hint"></span><button class="ss-skip" id="ss-skip" title="Skip this word (costs a life)">⏭ Skip</button></div>'+
          '<div class="ss-slots" id="ss-slots"></div>'+
          '<div class="ss-key" id="ss-key"></div>'+
        '</div>'+
      '</div>'+
      '<div id="sg-card"></div>';   // this engine had nowhere to draw a result screen
    let i=0, typed='', over=false, misses=0, ssCombo=0, lives=3; const MAXLIVES=5;
    const scRound=[]; let scClean=true;    // the round's words, and whether this one went clean
    const bg=host.querySelector('#ss-bg'), foeEl=host.querySelector('#ss-foe'), heroEl=host.querySelector('.ss-hero'),
          fill=host.querySelector('#ss-fill'), slotsEl=host.querySelector('#ss-slots'), mlbl=host.querySelector('#ss-mlbl');
    const livesEl=host.querySelector('#ss-lives');
    function renderLives(){ if(livesEl) livesEl.textContent='❤'.repeat(Math.max(0,lives)); }
    renderLives();
    if(foeEl) foeEl.style.transition='right .6s cubic-bezier(.3,1.4,.5,1), transform .3s';
    if(heroEl) heroEl.style.transition='left .6s cubic-bezier(.3,1.4,.5,1)';
    function grey(p){ bg.style.filter='grayscale('+(0.92*(1-p)).toFixed(2)+') brightness('+(0.9+0.12*p).toFixed(2)+')'; }
    grey(0);
    const rows=['qwertyuiop','asdfghjkl','zxcvbnm'];
    host.querySelector('#ss-key').innerHTML=rows.map(r=>'<div class="ss-krow">'+r.split('').map(ch=>'<button class="ss-kb" data-k="'+ch+'">'+ch+'</button>').join('')+'</div>').join('')+
      '<div class="ss-krow"><button class="ss-kb ss-kwide" data-k="back">⌫</button><button class="ss-kb ss-kwide ss-kgo" data-k="enter">Enter</button></div>';
    /* renderSlots is also called from a setTimeout 420ms after a wrong answer, which can
       land AFTER the last word was solved and i walked past the end. The guards on type /
       commit / skipWord do not cover a callback already in flight. */
    function renderSlots(flashWrong){ if(i>=words.length) return; const w=words[i].w.toLowerCase();
      slotsEl.innerHTML=w.split('').map((ch,ix)=>{ const on=ix<typed.length;
        return '<span class="ss-slot'+(on?' fill':'')+(flashWrong?' wrong':'')+'">'+(on?typed[ix].toUpperCase():'')+'</span>'; }).join(''); }
    function newWord(){ if(i>=words.length){ over=true; return win(); }
      typed=''; scClean=true; const w=words[i];
      /* meaningText masks the headword; using w.d raw printed the answer in the
         hint of a game whose whole task is to spell it */
      const _mt=meaningText(w);
      host.querySelector('#ss-hint').textContent=_mt?('“'+_mt.slice(0,88)+'”'):'Spell the word you hear';
      renderSlots(); try{ say(w.w); }catch(e){} }
    function sparkle(){ const fx=document.createElement('div'); fx.className='ss-burst'; foeEl.appendChild(fx); setTimeout(()=>fx.remove(),720); }
    function commit(){ if(over||i>=words.length) return; const w=words[i].w.toLowerCase();
      if(typed.toLowerCase()===w){ scRound.push({w:w,ok:scClean}); i++; const p=i/words.length; ssCombo++;
        fill.style.width=Math.round(p*100)+'%'; grey(p); mlbl.textContent=i+' / '+words.length;
        // the duel: the moth is driven back toward the edge and the hero advances as colour returns
        try{ if(foeEl) foeEl.style.right=(4+p*24)+'%'; if(heroEl) heroEl.style.left=(4+p*15)+'%'; }catch(_){}
        foeEl.classList.remove('recoil'); void foeEl.offsetWidth; foeEl.classList.add('recoil'); sparkle();
        try{ if(typeof sfx==='function') sfx('correct'); }catch(e){}
        try{ flash(ssCombo>=2?('🔥 '+ssCombo+'× — '+w.toUpperCase()+' drives it back!'):('✨ '+w.toUpperCase()+' — the colour rushes back!')); }catch(e){}
        // milestone: every 3rd word restored wins a life back
        if(i%3===0 && i<words.length && lives<MAXLIVES){ lives++; renderLives(); try{ flash('❤ Milestone — extra life!'); }catch(e){} }
        /* CLOSE THE ROUND THE INSTANT IT IS WON, not 700ms later when newWord() gets
           round to noticing. For that beat `i` sat past the last word while `over` was
           still false, so every `if(over) return` guard in the engine was open and any
           key, tap or in-flight callback read words[i].w off undefined. Three separate
           call sites were patched individually before it was clear they were all the
           same 700ms window. */
        if(i>=words.length) over=true;
        setTimeout(newWord,700);
      } else { scClean=false; misses++; typed=''; ssCombo=0; lives--; renderLives();
        renderSlots(true); setTimeout(()=>renderSlots(),420);
        slotsEl.classList.remove('shake'); void slotsEl.offsetWidth; slotsEl.classList.add('shake');
        foeEl.classList.remove('gloat'); void foeEl.offsetWidth; foeEl.classList.add('gloat');
        if(lives<=0){ return lose(); }
        try{ flash('💔 The Unspelling holds — listen again.'); }catch(e){} try{ say(words[i].w); }catch(e){}
      } }
    function skipWord(){ if(over||i>=words.length) return;
      if(lives<=1){ try{ flash('Not enough lives to skip — spell it!'); }catch(e){} return; }
      lives--; renderLives(); ssCombo=0; typed='';
      scRound.push({w:words[i].w,ok:false}); scClean=true;
      words.push(words.splice(i,1)[0]);   // the skipped word waits at the back — you WILL meet it again
      try{ flash('⏭ Skipped — it will come back around. −❤'); }catch(e){}
      newWord(); }
    /* Both endings called done() and left it there: the finale played and the child
       was handed back to the app's generic text card, never seeing the words. */
    function scEnd(win,score,stars){
      const el=host.querySelector('#sg-card'); if(!el){ done({win,score,stars}); return; }
      el.innerHTML=SGUI.result({ win, stars, score, scoreLabel:'points', words:scRound,
        title: win?'The scene is whole again':'The colour fades' });
      el.style.display='grid'; SGUI.bind(el);
      el.querySelector('#sg-again').onclick=()=>{ el.style.display='none'; el.innerHTML=''; spellScene(host,opts,done); };
      el.querySelector('#sg-cont').onclick=()=>{ el.style.display='none'; el.innerHTML=''; done({win,score,stars}); }; }
    /* The word the round was lost on goes into the log, so the card reads "4 of 5 spelled" and
       not "4 of 4" over a lost round (FIX-BEE v2 C5). Stars follow the words: a lost round still
       earns one for restoring at least half the scene — what the stars measure is spelling. */
    function lose(){ over=true; removeEventListener('keydown',kb);
      if(i<words.length && !scRound.some(r=>r.w===words[i].w.toLowerCase()&&!r.ok)) scRound.push({w:words[i].w.toLowerCase(),ok:false});
      try{ flash('The colour fades… the moth wins this round.'); }catch(e){}
      setTimeout(()=>scEnd(false, i*60, (words.length&&i>=words.length/2)?1:0), 700); }
    function type(ch){ if(over||i>=words.length) return;   /* i can sit PAST the last word for the beat between a solve and the next
       word arriving (setTimeout), and a key or a tap in that window read words[i].w
       off undefined. `over` is not yet true there, so it is not enough on its own. */
      const w=words[i].w.toLowerCase();
      if(typed.length<w.length){ typed+=ch; renderSlots(); if(typed.length===w.length) setTimeout(commit,180); } }
    function back(){ if(over) return; typed=typed.slice(0,-1); renderSlots(); }
    const kb=e=>{ if(over) return; const k=e.key;
      if(/^[a-zA-Z]$/.test(k)){ type(k.toLowerCase()); e.preventDefault(); }
      else if(k==='Backspace'){ back(); e.preventDefault(); }
      else if(k==='Enter'){ if(!over&&i<words.length&&typed.length===words[i].w.length) commit(); e.preventDefault(); } };
    addEventListener('keydown',kb);
    host.querySelector('#ss-key').onclick=e=>{ const bt=e.target.closest('.ss-kb'); if(!bt) return;
      const k=bt.dataset.k; if(over||i>=words.length) return;
      if(k==='back') back(); else if(k==='enter'){ if(typed.length===words[i].w.length) commit(); } else type(k); };
    host.querySelector('#ss-say').onclick=()=>{ try{ if(i<words.length) say(words[i].w); }catch(e){} };
    host.querySelector('#ss-skip').onclick=skipWord;
    function win(){ removeEventListener('keydown',kb);
      // finale: the moth is banished off-screen and the world snaps to full colour
      try{ grey(1); if(bg) bg.style.filter='none';
        if(foeEl){ foeEl.style.transition='right .8s ease-in, transform .8s ease-in, opacity .8s'; foeEl.style.right='-30%'; foeEl.style.transform='rotate(40deg) scale(.7)'; foeEl.style.opacity='0'; }
        if(heroEl) heroEl.style.left='42%';
        flash('🏆 The scene is whole again — the moth is banished!');
      }catch(e){}
      setTimeout(()=>scEnd(true, words.length*100-misses*15, misses===0?3:misses<=2?2:1), 900); }
    newWord();
    return { destroy(){ over=true; removeEventListener('keydown',kb); } };
  }
  /* spellScene is not exported: merged into Type Blaster (see SB_SAGA_ENGINES above) */
  void spellScene;


  /* The story controller (map / board / dialogue beats / CH_META / ACTS) was removed
     with the "Great Unspelling" story. The 14 engines above ARE the arcade now, played
     straight via app3 arcadePlay; SB_SAGA_ENGINES and the shared SGFX kit stay. */

})();
