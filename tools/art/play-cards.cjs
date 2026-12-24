#!/usr/bin/env node
/* THE GAMES' PICTURES ON EXPLORE (24 Dec 2026, owner: "Yes do the pictures"). A game's picture is the game: its own solid colour and
   honeycomb (READ from saga2.css's [data-look], never typed here), its own character (saga2.js LOOKS, avatars/<id>.webp), and one thing
   drawn in code that says what is played: a barbell of letter blocks, a road, a row of guess tiles. Two pictures a game, day and dusk.
     SB_CHROME=/opt/pw-browsers/chromium node tools/art/play-cards.cjs [k …]     → app-art/play/<k>.webp and <k>-night.webp
   No word is on any of them (single letters only), no person, no generated art. RUN IT AGAIN when a look's colour or a character changes:
   tests/play-pictures.cjs reads the colour back out of every picture. The WebP is written by Pillow (the setting of tools/art/webp.py). */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const R = path.resolve(__dirname, '..', '..'), OUT = path.join(R, 'app-art', 'play'), W = 576, H = 324;
const css = fs.readFileSync(path.join(R, 'saga2.css'), 'utf8'), saga = fs.readFileSync(path.join(R, 'saga2.js'), 'utf8');
const LOOKS = Function('return ' + saga.match(/const LOOKS=(\{[^}]*\})/)[1])();
const uri = (f, t) => 'data:' + t + ';base64,' + fs.readFileSync(path.join(R, f)).toString('base64');
const av = (id) => uri('avatars/' + id + '.webp', 'image/webp');

/* ---- the parts: solid blocks with a thick lower edge, as in the games themselves ---- */
const INK = '#14161A', K = { y: '#FFC233', p: '#FF8FB1', b: '#9DB8FF', g: '#C6F065', o: '#FFB07A', v: '#C9A7FF', a: '#7FE3F2' };
const EDGE = 'rgba(20,22,26,.24)';
const block = (x, y, w, h, fill, o = {}) => { const r = o.r === undefined ? 16 : o.r, e = o.e === undefined ? 7 : o.e;
  return `<g transform="rotate(${o.rot || 0} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y + e}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/><rect x="${x}" y="${y + e}" width="${w}" height="${h}" rx="${r}" fill="${EDGE}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>${o.t ? txt(o.t, x + w / 2, y + h / 2, o.s || h * .66, o.c || INK) : ''}${o.in || ''}</g>`; };
const txt = (t, x, y, s, c = INK, x2 = '') => `<text x="${x}" y="${y}" font-family="HG" font-weight="900" font-size="${s}" fill="${c}" text-anchor="middle" dominant-baseline="central" letter-spacing="-1" ${x2}>${t}</text>`;
const hero = (id, x, y, s, o = {}) => `<g transform="rotate(${o.rot || 0} ${x} ${y})${o.flip ? ` translate(${2 * x} 0) scale(-1 1)` : ''}"><image href="${av(id)}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" filter="url(#sh)"/></g>`;
const star = (x, y, r, c) => `<path transform="translate(${x} ${y}) scale(${r / 10})" fill="${c}" d="M0-10C1.4-2.8 2.8-1.4 10 0 2.8 1.4 1.4 2.8 0 10-1.4 2.8-2.8 1.4-10 0-2.8-1.4-1.4-2.8 0-10Z"/>`;
const hex = (x, y, r, fill, x2 = '') => `<path fill="${fill}" stroke-linejoin="round" ${x2} d="M${[0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 3 * i - Math.PI / 2; return (x + r * Math.cos(a)).toFixed(1) + ' ' + (y + r * Math.sin(a)).toFixed(1); }).join('L')}Z"/>`;
const floor = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * .1}" fill="rgba(20,22,26,.2)"/>`;

/* ---- one scene a game: (dusk) → svg inside 576 × 324. `look` is the game's own name in saga2 ---- */
const CARD = {
  mockbee: { look: 'mockbee', hero: 'mic', draw: (d, h) => `
    <path d="M70-20L150-20 392 330H176Z" fill="#FFF3C4" opacity="${d ? .12 : .17}"/><path d="M506-20L426-20 184 330H400Z" fill="#FFF3C4" opacity="${d ? .12 : .17}"/>
    <path d="M0 292H576V324H0Z" fill="#FFC233"/><path d="M0 292H576V300H0Z" fill="rgba(255,255,255,.35)"/>${floor(288, 300, 92)}
    ${[['koi', 72], ['pixel', 154], ['snowfox', 422], ['beaker', 504]].map(([a, x], i) => hero(a, x, i === 0 || i === 3 ? 226 : 214, i === 0 || i === 3 ? 124 : 138)).join('')}
    ${hero(h, 288, 158, 318)}${star(214, 60, 15, K.y)}${star(372, 88, 11, K.y)}${star(360, 34, 8, '#fff')}` },
  mockAnalogy: { look: 'anl', hero: 'kitsune', draw: (d, h) => `
    ${block(24, 66, 84, 84, K.y, { rot: -4, in: `<circle cx="66" cy="108" r="13" fill="${INK}"/>` })}${block(122, 66, 84, 84, K.y, { rot: 3, in: `<circle cx="164" cy="108" r="28" fill="${INK}"/>` })}
    ${block(370, 176, 84, 84, K.a, { rot: -3, in: star(412, 218, 17, INK) })}${block(468, 176, 84, 84, '#FFFDF8', { rot: 4, t: '?', s: 62 })}
    ${star(470, 84, 15, '#FFFDF8')}${star(520, 124, 9, '#FFFDF8')}${star(66, 226, 12, '#FFFDF8')}
    ${floor(288, 306, 96)}${hero(h, 288, 166, 304)}` },
  gym: { look: 'gym', hero: 'panda', draw: (d, h) => `
    ${floor(288, 306, 92)}${hero(h, 288, 186, 270)}
    <rect x="70" y="72" width="436" height="18" rx="9" fill="${d ? '#C9CED8' : INK}"/>
    ${block(38, 22, 58, 118, K.p, { t: 'a', s: 54, r: 18 })}${block(104, 36, 44, 90, K.b, { t: 'b', s: 40, r: 15 })}${block(480, 22, 58, 118, K.y, { t: 'z', s: 54, r: 18 })}${block(428, 36, 44, 90, K.a, { t: 'y', s: 40, r: 15 })}
    ${star(196, 38, 12, d ? K.y : '#fff')}${star(384, 32, 9, d ? K.y : '#fff')}${star(92, 232, 11, d ? K.y : '#fff')}${star(486, 226, 13, d ? K.y : '#fff')}` },
  lore: { look: 'lore', hero: 'wordowl', draw: (d, h) => `
    <g transform="translate(0 6)"><path d="M288 300C220 262 130 258 40 276V170C130 152 226 158 288 196 350 158 446 152 536 170V276C446 258 356 262 288 300Z" fill="${EDGE}" transform="translate(0 9)"/><path d="M288 300C220 262 130 258 40 276V170C130 152 226 158 288 196 350 158 446 152 536 170V276C446 258 356 262 288 300Z" fill="#FFFDF8"/>
    ${[0, 1, 2].map((i) => `<path d="M66 ${194 + i * 22}q60-10 116 0M394 ${194 + i * 22}q60-10 116 0" stroke="#D9D2C2" stroke-width="8" stroke-linecap="round" fill="none"/>`).join('')}</g>
    ${block(54, 60, 66, 66, K.y, { rot: -8, t: 'æ', s: 46 })}${block(140, 22, 58, 58, K.p, { rot: 6, t: 'φ', s: 42 })}${block(380, 20, 58, 58, K.b, { rot: -6, t: 'ñ', s: 42 })}${block(456, 60, 66, 66, K.g, { rot: 8, t: 'é', s: 46 })}
    ${hero(h, 288, 152, 288)}` },
  hive: { look: 'hive', hero: 'brainiac', draw: (d, h) => `
    <g><path d="M44 44h112a20 20 0 0 1 20 20v52a20 20 0 0 1-20 20h-18l14 30-46-30H44a20 20 0 0 1-20-20V64a20 20 0 0 1 20-20Z" fill="${EDGE}" transform="translate(0 7)"/><path d="M44 44h112a20 20 0 0 1 20 20v52a20 20 0 0 1-20 20h-18l14 30-46-30H44a20 20 0 0 1-20-20V64a20 20 0 0 1 20-20Z" fill="#FFFDF8"/>${txt('?', 100, 92, 84)}</g>
    ${[['a', K.y, 40], ['b', K.b, 122], ['c', K.g, 204]].map(([l, c, y], i) => block(424, y, 128, 60, i === 1 ? '#8BE04E' : '#FFFDF8', { r: 18, in: `<rect x="434" y="${y + 10}" width="40" height="40" rx="12" fill="${i === 1 ? INK : c}"/>${i === 1 ? `<path d="M444 ${y + 31}l8 8 14-17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` : txt(l, 454, y + 29, 27)}<rect x="486" y="${y + 24}" width="${i === 2 ? 34 : 50}" height="12" rx="6" fill="rgba(20,22,26,.2)"/>` })).join('')}
    ${floor(288, 308, 88)}${hero(h, 288, 164, 312)}${star(206, 44, 12, '#fff')}${star(384, 288, 10, '#fff')}` },
  dailyBee: { look: 'daily', hero: 'bizzy', draw: (d, h) => { const s = d ? '#2F353E' : '#FFFDF8', q = d ? '#4A525E' : '#EFE8DA'; return `
    ${block(330, 44, 206, 226, s, { r: 26, rot: 4, in: `<path d="M330 104V70a26 26 0 0 1 26-26h154a26 26 0 0 1 26 26v34Z" fill="#FF6F61"/>${[376, 490].map((x) => `<rect x="${x - 7}" y="24" width="14" height="44" rx="7" fill="${d ? '#F7F5EF' : INK}"/>`).join('')}
      ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => { const x = 350 + c * 44, y = 120 + r * 46, on = r === 1 && c === 2; return `<rect x="${x}" y="${y}" width="36" height="36" rx="11" fill="${on ? '#8BE04E' : q}"/>${on ? `<path d="M${x + 9} ${y + 19}l7 7 12-15" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`; }).join('')).join('')}` })}
    ${floor(178, 306, 88)}${hero(h, 178, 164, 306, { rot: -4 })}${star(312, 40, 12, '#fff')}${star(40, 72, 11, '#fff')}${star(300, 262, 9, '#fff')}`; } },
  beeGrandPrix: { look: 'race', hero: 'rally', draw: (d, h) => { const f = (x, y, m) => `<g transform="translate(${x} ${y}) scale(${m} 1) rotate(-12)"><rect x="-4" y="-6" width="8" height="150" rx="4" fill="${d ? '#C9CED8' : INK}"/><rect x="4" y="0" width="92" height="64" rx="6" fill="#FFFDF8"/>${[0, 1, 2, 3, 4, 5].map((c) => [0, 1, 2, 3].map((r) => (c + r) % 2 ? '' : `<rect x="${4 + c * 15.33}" y="${r * 16}" width="15.4" height="16.1" fill="${INK}"/>`).join('')).join('')}</g>`; return `
    <path d="M226 128H350L640 340H-64Z" fill="#4A4F5C"/>${[0, 1, 2, 3, 4].map((i) => { const y0 = 128 + 212 * Math.pow(i / 5, 1.7), y1 = 128 + 212 * Math.pow((i + 1) / 5, 1.7), L = (y) => 226 - 290 * (y - 128) / 212, Rr = (y) => 350 + 290 * (y - 128) / 212, w = (y) => 8 + 30 * (y - 128) / 212, c = i % 2 ? '#FFFDF8' : '#F0503C';
      return `<path d="M${L(y0)} ${y0}h${w(y0)}L${L(y1) + w(y1)} ${y1}H${L(y1)}Z" fill="${c}"/><path d="M${Rr(y0)} ${y0}h${-w(y0)}L${Rr(y1) - w(y1)} ${y1}H${Rr(y1)}Z" fill="${c}"/>`; }).join('')}
    <path d="M284 128h8l3 30h-14Z" fill="#FFFDF8"/>${f(96, 40, 1)}${f(480, 40, -1)}${hero(h, 288, 182, 266)}`; } },
  typeBlaster: { look: 'blaster', hero: 'ufo', draw: (d, h) => `
    ${[['k', 34, 34, K.p, -8], ['b', 120, 98, K.y, 7], ['m', 398, 92, K.g, -6], ['z', 484, 30, K.a, 8]].map(([l, x, y, c, r]) => block(x, y, 60, 60, c, { rot: r, t: l, s: 44 })).join('')}
    ${hero(h, 288, 126, 252)}${star(214, 34, 11, '#fff')}${star(374, 40, 9, '#fff')}${star(66, 182, 10, '#fff')}${star(516, 180, 10, '#fff')}
    ${'qwertyuio'.split('').map((l, i) => block(15 + i * 61.6, 226, 53, 46, i === 4 ? '#FFC233' : d ? '#2F353E' : '#FFFDF8', { r: 13, e: 6, t: l, s: 29, c: i === 4 || !d ? INK : '#F7F5EF' })).join('')}
    ${'asdfghjk'.split('').map((l, i) => block(46 + i * 61.6, 284, 53, 46, d ? '#2F353E' : '#FFFDF8', { r: 13, e: 6, t: l, s: 29, c: d ? '#F7F5EF' : INK })).join('')}` },
  honeycombRun: { look: 'honeycomb', draw: (d, h) => { const c1 = d ? '#8A5C0E' : '#F08A1D', c2 = d ? '#A87314' : '#FFA63D', cells = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 9; c++) { const x = c * 76 + (r % 2 ? 38 : 0) - 14, y = r * 68 + 16, path = (r === 2 && c > 0 && c < 8) || (r === 1 && (c === 6)) || (r === 0 && (c === 7)) || (r === 3 && c === 1) || (r === 4 && c === 1); cells.push(path ? hex(x, y, 42, d ? '#2B1D06' : '#FFF1CC') : hex(x, y + 6, 40, EDGE) + hex(x, y, 40, c1) + hex(x, y - 1, 27, c2)); }
    const fl = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-15" rx="9.5" ry="14" fill="#FFFDF8" stroke="rgba(20,22,26,.16)" stroke-width="1.5" transform="rotate(${a})"/>`).join('')}<circle r="9" fill="#FFC233"/></g>`;
    return `${cells.join('')}${fl(442, 84, 1.2)}${fl(100, 220, 1.2)}
      ${hero(h, 290, 172, 268)}<image href="${uri('app-art/gart/bee-fly.webp', 'image/webp')}" x="26" y="34" width="150" height="150" filter="url(#sh)"/><image href="${uri('app-art/gart/moth.webp', 'image/webp')}" x="430" y="156" width="122" height="122" filter="url(#sh)"/>`; } },
  dailyBuzz: { look: 'buzz', hero: 'waggle', draw: (d, h) => { const g = '#3FBF6E', y = '#FFC233', s = d ? '#4A525E' : '#8A90A0', b = d ? '#2F353E' : '#FFFDF8', rows = [[s, y, s, s, g], [s, g, y, s, g], [g, g, g, g, g], [b, b, b, b, b]];
    return `${rows.map((r, i) => r.map((c, j) => block(254 + j * 60, 28 + i * 66, 52, 54, c, { r: 13, e: 6, in: c === g && i === 2 ? `<path d="M${267 + j * 60} ${56 + i * 66}l9 9 16-20" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>` : '' })).join('')).join('')}
      ${floor(132, 306, 78)}${hero(h, 134, 168, 290)}`; } },
  wordForge: { look: 'forge', hero: 'ember', draw: (d, h) => `
    <path d="M150 250h276l-34 26h-48v26h48v22H184v-22h48v-26h-48Z" fill="${d ? '#8A90A0' : '#3A404D'}"/>
    ${block(26, 104, 128, 76, K.y, { r: 20, rot: -5, in: `<circle cx="158" cy="142" r="17" fill="${K.y}"/><rect x="50" y="135" width="66" height="14" rx="7" fill="rgba(20,22,26,.3)"/>` })}
    ${block(422, 104, 128, 76, K.a, { r: 20, rot: 5, in: `<rect x="462" y="135" width="62" height="14" rx="7" fill="rgba(20,22,26,.3)"/>` })}
    ${hero(h, 288, 130, 276)}${star(188, 44, 12, '#FFE08A')}${star(396, 52, 14, '#FFE08A')}${star(214, 226, 9, '#FFE08A')}${star(372, 232, 10, '#FFE08A')}` },
};

(async () => {
  const want = process.argv.slice(2), keys = Object.keys(CARD).filter((k) => !want.length || want.includes(k));
  const { chromium } = require('playwright'), b = await chromium.launch({ executablePath: process.env.SB_CHROME || undefined });
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sb-play-')); fs.mkdirSync(OUT, { recursive: true });
  const pg = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
  for (const k of keys) for (const dusk of [false, true]) { const o = CARD[k]; if (!o.hero) o.hero = LOOKS[o.look];
    await pg.setContent(`<!doctype html><html data-mode="${dusk ? 'dusk' : 'light'}"><head><style>${css}</style><style>@font-face{font-family:HG;font-weight:100 900;src:url(${uri('fonts/hanken-var.woff2', 'font/woff2')})}html,body{margin:0;overflow:hidden}
      #q{position:absolute;left:-9999px}#c{position:absolute;inset:0;width:${W}px;height:${H}px}</style></head><body><div class="sb-stage arc-play" data-look="${o.look}" id="q"></div><div id="c"></div></body></html>`);
    const v = await pg.evaluate(() => { const s = getComputedStyle(document.getElementById('q')); return { g: s.getPropertyValue('--g').trim(), g2: s.getPropertyValue('--g2').trim(), comb: s.getPropertyValue('--comb').trim() }; });
    if (!/^#/.test(v.g) || !/^url/.test(v.comb)) throw new Error('no look for ' + k);
    await pg.evaluate(([v, svg]) => { document.body.className = ''; const c = document.getElementById('c'); document.getElementById('q').remove(); c.style.background = `${v.comb} 50% 0/52px auto, radial-gradient(circle at 50% 52%, ${v.g2} 0 178px, transparent 179px), ${v.g}`;
      c.innerHTML = svg; }, [v, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block"><defs><filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#14161A" flood-opacity=".3"/></filter></defs>${o.draw(dusk, o.hero)}</svg>`]);
    await pg.evaluate(() => Promise.all([document.fonts.load('900 40px HG'), ...[...document.querySelectorAll('image')].map((i) => { const m = new Image(); m.src = i.getAttribute('href'); return m.decode(); })])); await pg.waitForTimeout(60);
    await pg.screenshot({ path: path.join(tmp, k + (dusk ? '-night' : '') + '.png') }); }
  await b.close();
  console.log(execFileSync('python3', ['-I', '-c', `
import sys,glob,os
from PIL import Image
t=0
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    o=os.path.join(sys.argv[2],os.path.basename(f)[:-4]+'.webp'); Image.open(f).convert('RGB').resize((${W},${H}),Image.LANCZOS).save(o,'WEBP',quality=int(sys.argv[3]),method=6); n=os.path.getsize(o); t+=n; print('%-26s %5.1f KB'%(os.path.basename(o),n/1024))
print('%.0f KB in all'%(t/1024))`, tmp, OUT, process.env.Q || '74']).toString()); fs.rmSync(tmp, { recursive: true });
})().catch((e) => { console.error(e.message); process.exit(1); });
