/* world-tiles.cjs — the picture on a world's tile (Me → My world, the Shop, Settings, setup) IS the world: the live stage
   (worlds-live.js) photographed, 480×240, into app-art/wt/<id>.webp, with the first thing she brings into it already there.
   Run it again when a stage or its art changes.
   Run: SB_CHROME=… NODE_PATH=… node tools/world-tiles.cjs */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
(async () => {
  const srv = await require('../tests/lib/serve.cjs').serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined });
  const p = await b.newPage({ viewport: { width: 480, height: 844 }, deviceScaleFactor: 2 }), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tiles-'));
  await p.addInitScript(() => { localStorage.sb_saas_v2 = JSON.stringify({ theme: 'spellbound', mode: 'light', activeIdx: 0, children: [{ name: 'A', age: 9, ageBand: '8-10', avatar: 'bizzy', theme: 'spellbound', coins: 0, lists: { journey: { xp: 1 } }, activeList: 'journey', activity: [{ kind: 'games', label: 'x', ts: Date.now(), done: 10, right: 10 }] }] }); localStorage.sb_mute = '1'; });
  await p.goto(srv.url + 'index.html'); await p.waitForFunction(() => window.SB_WLIVE && SB_WLIVE.stage);
  for (const id of await p.evaluate(() => Object.keys(SB_WLIVE.worlds))) {
    await p.evaluate((id) => { state.theme = id; state.mode = 'light'; active().theme = id; active().unlockedThemes = [id]; render(); }, id); await p.waitForTimeout(2600);
    const box = await p.evaluate(() => { const S = SB_WLIVE.stage; document.getElementById('root').style.visibility = 'hidden'; S.box.classList.add('rest'); S.cars.forEach((e) => e._p && e._p.pause()); document.querySelectorAll('.wl-scrim,.wl-fx,.wl-say').forEach((e) => { e.style.display = 'none'; });
      return { x: 0, y: Math.max(0, S.h - 12 - 226), width: 480, height: 226 + 12 }; });
    const png = path.join(tmp, id + '.png'); await p.screenshot({ path: png, clip: box });
    execFileSync('python3', ['-c', 'import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert("RGB").resize((480,240),Image.LANCZOS); im.save(sys.argv[2],"WEBP",quality=80,method=6)', png, path.join(ROOT, 'app-art/wt', id + '.webp')]);
    await p.evaluate(() => { document.getElementById('root').style.visibility = ''; const s = document.querySelector('.wl-say'); if (s) s.style.display = ''; });
  }
  await b.close(); console.log('8 tiles →', path.join(ROOT, 'app-art/wt')); process.exit(0);
})();
