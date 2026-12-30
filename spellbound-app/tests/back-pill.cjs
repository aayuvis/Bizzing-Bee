/* One back control, on every screen, in the same place.
   There were thirty-odd bespoke "← Home" links in whatever weight the screen happened to
   use; on a painted header they all but vanished. backPill (window.SB_BACK) is the only
   one now, it sits hard left, and the screen's name is centred against the page beside it.
   A TAB ROOT has no pill (road to 4.5, P3.29, 13 Oct 2026): the Library, Play, My Feed and the Shop wear the tab-root
   head (app3 tabHead) — title at the content's left edge, as the Word Atlas's is. Proved by breaking: Play's old
   pageHead put back → the run fails (no tab-root head, a back pill on a tab root).
   Run: NODE_PATH=/opt/node22/lib/node_modules node tests/back-pill.cjs */
const { chromium } = require('playwright');
const root = require('path').resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ executablePath: process.env.SB_CHROME || ['/opt/pw-browsers/chromium-1194/chrome-linux/chrome'].find(p => require('fs').existsSync(p)) });
  const errs = [];
  for (const vp of [{width:1180,height:900,n:'desktop'},{width:390,height:844,n:'phone'}]) {
    const pg = await b.newPage({ viewport: { width: vp.width, height: vp.height } });
    pg.on('pageerror', e => errs.push(vp.n + ' pageerror: ' + e.message));
    await pg.goto('file://' + root + '/index.html');
    await pg.waitForTimeout(3000);
    await pg.evaluate(() => { state.children=[{name:'T',avatar:'bee',coins:900,pow:{},
      lists:{default:{xp:30},journey:{xp:20}},activeList:'default',missed:[{w:'rhythm',n:2,ts:Date.now()}],
      unlockedThemes:['spellbound'],unlockedConcepts:{},unlockedLists:{},questPath:'journey',
      trail:{done:{},lap:1}}]; state.activeIdx=0; state.screen='app'; try{loadConcepts();}catch(e){} });
    await pg.waitForTimeout(1800);
    // Since FIX-BEE N2 the Atlas holds a loader until its lazy data is in; have it in hand.
    await pg.evaluate(() => new Promise(r => SB_LAZY.need('atlas', r)));

    /* Play left this list on 13 Oct 2026: it is a TAB ROOT, which wears the tab-root head and no pill (below) */
    const screens = [['openCollection','hive'],['openTrail','atlas'],
      ['openCoachDesk','coach'],['setNav','progress','progress'],['openFinder','finder'],
      ['openTraps','traps'],['openBuilder','builder']];
    for (const sc of screens) {
      const [act, name, arg] = sc.length===3 ? [sc[0],sc[2],sc[1]] : [sc[0],sc[1],undefined];
      try { await pg.evaluate(([a,g]) => app[a] && app[a](g), [act, arg]); } catch(e){}
      await pg.waitForTimeout(700);
      /* a screen whose code is a lazy file (the app3 split, P1.13 step 2) shows the hive loader until it lands: the
         screen itself is what is measured, so wait for it, not for a time */
      await pg.waitForFunction(() => !document.querySelector('#root .sb-hive'), null, { timeout: 30000 }).catch(() => {});
      const r = await pg.evaluate(() => {
        const p = document.querySelector('.sb-phead');
        const pills = [...document.querySelectorAll('button[aria-label^="Back to"]')];
        const X = document.querySelector('.sbs-x'), xr = X && X.getBoundingClientRect(), out = { pills: pills.length, x: !!xr && xr.width >= 44 && xr.top >= 0 && xr.left >= 0, ow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2 };
        if (pills.length) { const r0 = pills[0].getBoundingClientRect(); out.h = Math.round(r0.height); out.w = Math.round(r0.width); }
        // measure the CENTRE CELL, not the <h2>: the cell holds icon + name + meta and it
        // is the group that is centred; the h2 sits off-centre inside it whenever a meta
        // string is present, which is correct.
        if (p) { const h = p.querySelector('.sb-phead-c'), l = p.querySelector('.sb-phead-l');
          if (h && l) { const hr = h.getBoundingClientRect(), lr = l.getBoundingClientRect(), pr = p.getBoundingClientRect();
            out.titleCentre = Math.round(hr.left + hr.width/2);
            out.barCentre = Math.round(pr.left + pr.width/2);
            out.pillLeftOfTitle = lr.right <= hr.left + 1;
            out.stacked = hr.top > lr.bottom - 2; } }
        // no weak text-link back controls should survive on a page header
        out.weak = [...document.querySelectorAll('button')].filter(e => {
          const t=(e.textContent||'').trim(); if(!/^←/.test(t)) return false;
          const s=getComputedStyle(e); return s.borderRadius.indexOf('999') < 0 && parseFloat(s.borderTopWidth) < 1; }).map(e=>e.textContent.trim().slice(0,28));
        return out;
      });
      /* My page is the same since the pages under Me took the tabs' look (29 Dec 2026): Me is a tab, so the X goes straight to it. */
      /* the medals and the Atlas have no page of their own above them (Home and My Hive's front left with the old layout, 25 Dec 2026):
         the frame's X is their one way back, and it is on every one of these screens */
      if (!r.pills && !r.x) errs.push(vp.n + ' ' + name + ': no way back');
      if (!r.pills && !/^(hive|atlas|progress)$/.test(name)) errs.push(vp.n + ' ' + name + ': no back pill');
      if (r.ow) errs.push(vp.n + ' H-OVERFLOW on ' + name);
      /* a phone's pill is a 44px touch target (audit v4 P3; 48 on screen under #root's 1.09 zoom) */
      if (r.h && (vp.n === 'phone' ? (r.h < 44 || r.h > 52) : (r.h < 26 || r.h > 42))) errs.push(vp.n + ' ' + name + ': pill height ' + r.h);
      if (r.weak && r.weak.length) errs.push(vp.n + ' ' + name + ': weak text back link — ' + r.weak.join(' | '));
      if (r.titleCentre != null && !r.stacked) {
        if (!r.pillLeftOfTitle) errs.push(vp.n + ' ' + name + ': pill is not left of the title');
        if (Math.abs(r.titleCentre - r.barCentre) > 3)
          errs.push(vp.n + ' ' + name + ': title off-centre by ' + Math.abs(r.titleCentre - r.barCentre) + 'px');
      }
    }
    /* A TAB ROOT (road to 4.5, P3.29 — the family's U6): the Shop opens on the tab-root head — the title at the content's
       left edge, as the Word Atlas's is, and NO back pill (the frame's X is its one way back). The Library, Play and My
       Feed pages left with the old layout (25 Dec 2026). */
    for (const [act, arg, name] of [['openShop', 'avatars', 'shop'], ['openShop', 'worlds', 'shop worlds'], ['openShop', 'extras', 'shop extras']]) {
      await pg.evaluate(([a, g]) => (g == null ? app[a]() : app[a](g)), [act, arg]); await pg.waitForTimeout(700); if (!name) continue;
      await pg.waitForFunction(() => !document.querySelector('#root .sb-content .sb-hive'), null, { timeout: 30000 }).catch(() => {});
      const r = await pg.evaluate(() => { const h = document.querySelector('.sb-content .sb-thead'), t = h && h.querySelector('.sb-thead-t');
        const pills = [...document.querySelectorAll('.sb-content button[aria-label^="Back to"]')].filter((e) => e.offsetParent);
        const box = h && h.parentElement.getBoundingClientRect(), tr = t && t.getBoundingClientRect();
        return { head: !!t, title: t ? t.textContent.trim() : '', pills: pills.length, phead: !!document.querySelector('.sb-content .sb-phead'),
          dx: tr && box ? Math.round(tr.left - box.left) : null, ow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 2 }; });
      if (!r.head) errs.push(vp.n + ' ' + name + ': no tab-root head');
      if (r.pills || r.phead) errs.push(vp.n + ' ' + name + ': a tab root carries a back pill / the centred sub-page head (' + r.pills + ' pills)');
      if (r.head && (r.dx == null || Math.abs(r.dx) > 2)) errs.push(vp.n + ' ' + name + ': the title is not at the content\'s left edge (' + r.dx + 'px in) — "' + r.title + '"');
      if (r.ow) errs.push(vp.n + ' H-OVERFLOW on ' + name);
    }
    await pg.close();
  }
  // a Library destination goes back to the LIBRARY, not to Home — play-testing flagged
  // that getting back there from deep inside was not obvious.
  const pg2 = await b.newPage({ viewport: { width: 1180, height: 900 } });
  await pg2.goto('file://' + root + '/index.html'); await pg2.waitForTimeout(3000);
  await pg2.evaluate(() => { state.children=[{name:'T',avatar:'bee',coins:900,pow:{},age:9,
    lists:{default:{xp:30}},activeList:'default',missed:[],unlockedThemes:['spellbound'],
    unlockedConcepts:{},unlockedLists:{},questPath:'journey'}]; state.activeIdx=0; state.screen='app';
    state.devUnlock=true; });   // these hubs sit behind plan gates; the back pill is what is under test
  for (const [act, name] of [['openTyping','typing'],['openTraps','traps'],['openBuilder','builder']]) {
    await pg2.evaluate(a => app[a] && app[a](), act); await pg2.waitForTimeout(600);
    await pg2.waitForFunction(() => !document.querySelector('#root .sb-hive'), null, { timeout: 30000 }).catch(() => {});   /* the screen, not its loader */
    const r = await pg2.evaluate(() => { const p = document.querySelector('.sb-phead-l button');
      return p ? { label: p.textContent.trim(), act: p.dataset.act, arg: p.dataset.arg } : null; });
    if (!r) { errs.push(name + ': no back pill'); continue; }
    /* the typing lessons are Type Blaster's since 25 Dec 2026: back goes to its menu */
    if (name === 'typing') { if (!/Type Blaster/.test(r.label) || r.act !== 'tyBlast') errs.push('typing: back pill says "' + r.label + '" and does ' + r.act + ', not back to Type Blaster'); continue; }
    if (!/Library/i.test(r.label)) errs.push(name + ': back pill says "' + r.label + '", not Library');
    if (r.act !== 'setNav' || r.arg !== 'explore') errs.push(name + ': back pill goes to ' + r.act + '/' + r.arg);
  }
  // and Home-family screens still say Home
  await pg2.evaluate(() => { state.collTab = 'badges'; app.openCollection(); }); await pg2.waitForTimeout(500);
  const hive = await pg2.evaluate(() => { const p = document.querySelector('.sb-phead-l button'); return p ? p.textContent.trim() : null; });
  if (hive && !/Home/i.test(hive)) errs.push('My Hive back pill says "' + hive + '" — it is not a Library screen');
  await pg2.close();
  await b.close();
  console.log(errs.length ? 'FAIL\n' + errs.join('\n') : 'PASS — one back pill per screen below a tab, hard left, name centred; Library screens go back to the Library; tab roots wear the title-left head and no pill');
  process.exit(errs.length ? 1 : 0);
})();
