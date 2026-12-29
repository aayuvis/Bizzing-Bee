/* world-tiles.cjs — the picture on a world's tile (Me → My world, the Shop, Settings, setup) IS the world: the live stage
   (worlds-live.js) photographed, 480×240, into app-art/wt/<id>.webp, with the first thing she brings into it already there.
   Run it again when a stage or its art changes. The moment is chosen (AT, ms into the scene), so the same scene gives the
   same picture: at 2.6 s two raptors stood back to back and read as one animal with two heads.
   Run: SB_CHROME=… NODE_PATH=… node tools/world-tiles.cjs [dino aurora …] [at=11000] */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), AT = { dino: 11000, aurora: 3600 }, only = process.argv.slice(2).filter((x) => /^[a-z]+$/.test(x)), at = +(process.argv.find((x) => /^at=/.test(x)) || '').slice(3);
(async () => {
  const srv = await require('../tests/lib/serve.cjs').serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 480, height: 844 }, deviceScaleFactor: 2 }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tiles-'));
  await p.addInitScript(() => { localStorage.sb_saas_v2 = JSON.stringify({ theme: 'spellbound', mode: 'light', activeIdx: 0, children: [{ name: 'A', age: 9, ageBand: '8-10', avatar: 'bizzy', theme: 'spellbound', coins: 0, lists: { journey: { xp: 1 } }, activeList: 'journey', activity: [{ kind: 'games', label: 'x', ts: Date.now(), done: 10, right: 10 }] }] }); localStorage.sb_mute = '1'; });
  await p.goto(srv.url + 'index.html'); await p.waitForFunction(() => window.SB_WLIVE && SB_WLIVE.stage);
  for (const id of await p.evaluate(() => Object.keys(SB_WLIVE.worlds))) {
    if (only.length && !only.includes(id)) continue;
    await p.evaluate((id) => { state.theme = id; state.mode = 'light'; active().theme = id; active().unlockedThemes = [id]; render(); }, id); await p.waitForTimeout(900);
    const box = await p.evaluate((t) => { const S = SB_WLIVE.stage; document.getElementById('root').style.visibility = 'hidden'; S.box.classList.add('rest'); S.box.getAnimations({ subtree: true }).forEach((a) => { a.pause(); a.currentTime = t; }); document.querySelectorAll('.wl-scrim,.wl-fx,.wl-say').forEach((e) => { e.style.display = 'none'; });
      return { x: 0, y: Math.max(0, S.h - 12 - 226), width: 480, height: 226 + 12 }; }, at || AT[id] || 2600);
    const png = path.join(tmp, id + '.png'); await p.screenshot({ path: png, clip: box });
    execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB").resize((480,240),Image.LANCZOS); im.save(sys.argv[2],"WEBP",quality=80,method=6)', png, path.join(ROOT, 'app-art/wt', id + '.webp')]);
    await p.evaluate(() => { document.getElementById('root').style.visibility = ''; const s = document.querySelector('.wl-say'); if (s) s.style.display = ''; });
  }
  await b.close(); console.log('tiles →', path.join(ROOT, 'app-art/wt')); process.exit(0);
})();
