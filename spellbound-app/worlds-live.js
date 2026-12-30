/* worlds-live.js — A WORLD IS A PLACE, AND IT MOVES (29 Dec 2026).

   Owner: "the backgrounds were awesome earlier and now they dont do anything … no cars racing no dinosaurs … we need to
   update what the themes do", and then: "we had done beautiful art in the previous worlds … please use that … from the
   archive". The five-tab layout painted a solid page over worlds4.js's backdrop: the cars and the dinosaurs went on running
   where nobody could see them. Cards fill the new pages, so a backdrop BEHIND them shows as slivers; a world has its own
   open ground now, at the top of all five tabs, and nothing is ever drawn over it but the title.

   THE ART IS THE EARLIER WORLDS' OWN, piece for piece (SB_W4_ART, worlds4.js): the brachiosaurus and the raptors, the cars,
   the grandstand and the flags, the starry night, Fuji and the lanterns, the pouring flask, the four seals, the columns and
   the clouds, the painted honeybee of the opening. Composed here for the strip: sizes come from the ground, not the window.

   WHAT A WORLD DOES
     · it is alive: cars race, raptors run, planets drift, petals fall, the flask pours;
     · a tap (or Enter) sets it off: lights out and a boost, the pack and the roar, a shower of stars — with its own sound;
     · IT FILLS UP AS SHE SPELLS: 10, 25 and 50 right answers in a day each bring something new, and the world says what.
       It counts what was done, never what is left, and nothing is lost by a day off: the rest is always there.

   HOW. One layer beside #root (so a redraw of the page never restarts a race), as tall as the gap the tabs' title leaves
   (.wl-gap, app3-simple.js), drawn only on the five tabs. Every movement is a transform handed to the browser's own
   animator, never a timer; it is parked when it is scrolled off, when the page is hidden, and under reduced motion
   (Settings or the device), where the world stands as a picture. Its chances come from its own little generator:
   Math.random belongs to the questions. Guard: tests/worlds-live.cjs. */
(function () {
  'use strict';
  var V = window.SB_ASSET_V || '', K = window.SB_W4_ART || {}, STEPS = [10, 25, 50];
  function svg(w, h, body, o) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + (o ? w : '100%') + '" height="' + (o ? h : '100%') + '"' + (o ? '' : ' preserveAspectRatio="none"') + '>' + body + '</svg>'; }
  /* a ground that repeats: an SVG tile, drawn once */
  function tile(w, h, body) { return { w: w, h: h, url: 'url("data:image/svg+xml,' + encodeURIComponent(svg(w, h, body, 1)) + '")' }; }
  function rep(n, f) { var o = ''; for (var i = 0; i < n; i++) o += f(i); return o; }
  function hex(x, y, r) { var p = []; for (var k = 0; k < 6; k++) p.push((x + r * Math.cos(k * Math.PI / 3)).toFixed(1) + ',' + (y + r * Math.sin(k * Math.PI / 3)).toFixed(1)); return p.join(' '); }
  var T = {
    road: tile(240, 60, '<rect width="240" height="60" fill="#3E4560"/><rect width="240" height="9" fill="#F5F2EC"/>' + rep(4, function (i) { return '<rect x="' + i * 60 + '" width="30" height="9" fill="#E0453A"/>'; }) + '<rect y="9" width="240" height="3" fill="#25304A"/><path d="M20 38h70M140 38h70" stroke="#F6DC8A" stroke-width="4" stroke-linecap="round"/>'),
    fern: tile(300, 60, '<path d="M0 20Q50 8 100 18T200 16T300 20V60H0Z" fill="#5E7F2E"/><path d="M0 33Q60 24 120 32T240 31T300 33V60H0Z" fill="#3E5A1C"/>'),
    fernN: tile(300, 60, '<path d="M0 20Q50 8 100 18T200 16T300 20V60H0Z" fill="#17564F"/><path d="M0 33Q60 24 120 32T240 31T300 33V60H0Z" fill="#0D3B3A"/>'),
    /* the opening's comb: honey, deep honey, pale capped wax */
    comb: tile(132, 90, rep(15, function (i) { var c = i % 5, r = Math.floor(i / 5), x = c * 33, y = 21 + r * 38.1 + (c % 2 ? 19 : 0), k = ((c % 4) * 7 + r * 11) % 5; return '<polygon points="' + hex(x, y, 21) + '" fill="' + (k === 0 ? '#F3D797' : k === 3 ? '#DB8E26' : '#F9BC45') + '" stroke="#8A540F" stroke-width="3"/><ellipse cx="' + (x - 5) + '" cy="' + (y - 8) + '" rx="7" ry="3" fill="#FFF3C4" opacity=".6"/>'; }))
  };
  /* small things that only this stage needs, drawn to match */
  var BEE = '<img src="app-art/hive-bee.webp' + V + '" alt="">', ROOF = svg(200, 46, '<path d="M0 40L100 2L200 40Z" fill="#EDE6D2"/><path d="M22 36L100 10L178 36Z" fill="#CFC5A6"/><rect y="38" width="200" height="8" fill="#EDE6D2"/><circle cx="100" cy="27" r="6" fill="#F6C25A"/>'),
    CROWN = svg(40, 24, '<path d="M3 22L1 5l10 8L20 1l9 12 10-8-2 17Z" fill="#F6C25A" stroke="#B4761A" stroke-width="2" stroke-linejoin="round"/>'), BOLT = svg(30, 70, '<path d="M19 0L3 38h10L7 70 28 28H16L25 0Z" fill="#FFF3B0" stroke="#F6C25A" stroke-width="2"/>');
  function turned(left, h) { return !!left && !/wl-line/.test(h); }   /* a drawing faces right; sent left, it is turned round */
  function flip(h) { return '<div class="wl-flip">' + h + '</div>'; }

  /* THE EIGHT WORLDS. sky: by day and by dusk. ink: the title's colour on each (k dark, w white). all(P): what is always there. more: what
     10, 25 and 50 right answers bring, each with the name it is announced by. go(P): the tap. P is the stage's ruler: W wide, H tall, u the
     open ground under the title, g the height of the earth, dusk or not; P.at places a piece, P.cross sends one over, P.once sends one off. */
  var W = {
    race: { ink: 'kw', snd: 'race-rev', lights: 1, sky: ['linear-gradient(180deg,#9CCBFF,#DDF0FF 62%,#F7E7C8)', 'linear-gradient(180deg,#141A3C,#3A2F6B 58%,#C8566B)'], ground: ['road', .5],
      all: function (P) { var u = P.u, h = Math.round(u * .42), n = Math.ceil(P.W / 420) + 1;
        P.at({ x: 0, b: P.g - 2, w: 420 * n, h: h, a: P.dusk ? .75 : .8, c: 'm-slide', d: 26, s: '--tw:-420px' }, rep(n, function () { return '<span style="position:absolute;left:' + 0 + ';width:' + (100 / n) + '%;height:100%;margin-left:' + (arguments[0] * 100 / n) + '%">' + K.STAND + '</span>'; }));
        P.at({ x: P.big ? P.W * .3 : P.W * .16, b: P.g - 4, w: P.big ? 380 : 230, h: Math.round(u * 1.02), z: 1 }, K.GANTRY);
        [[.04, .52], [P.big ? .72 : .9, .6]].forEach(function (f, i) { P.at({ x: P.W * f[0], b: P.g + h - 8, w: u * f[1], ar: '70/60', z: 1, c: 'm-wave', D: i }, K.RFLAG); });
        for (var i = 0; i < 6; i++) P.cross({ t: P.H - u * P.r(.3, 1.1), w: P.r(60, 170), h: 3, d: P.r(1.3, 2.6), D: P.r(0, 2), left: 1, z: 1, a: .5 }, '<i class="wl-line"></i>');
        P.car('#3B6FE0', 7, 0); P.car('#FFC83D', 3, 1); P.car('#E0453A', 9, 2); },
      more: [['The green car', function (P) { P.car('#2FA35C', 5, 3); }], ['The purple car', function (P) { P.car('#8B4FD0', 8, 4); }], ['The gold car', function (P) { P.car('#F2A900', 1, 5); }]],
      go: function (P) { for (var i = 0; i < 9; i++) P.once({ t: P.H - P.u * P.r(.15, 1.1), w: P.r(120, 320), h: 4, left: 1 }, '<i class="wl-line"></i>', .5, i * .16); } },

    dino: { ink: 'kw', snd: 'dino-roar', shake: 1, sky: ['linear-gradient(180deg,#BFE0D2,#EAF1C0 58%,#CBDB8C)', 'radial-gradient(130% 120% at 30% 0,#17464E 0,#0E2C39 52%,#071820)'], ground: ['fern', 0], groundN: 'fernN',
      all: function (P) { var u = P.u, i, n = Math.ceil(P.W / 170);
        P.at({ x: -P.W * .1, t: -P.H * .3, w: P.W * .7, h: P.H * 1.9, c: 'wl-beam m-glow', d: 11 });
        for (i = 0; i < n; i++) { var h = u * P.r(.62, 1.12); P.at({ x: (i + P.r(.05, .8)) * 170, b: P.g - 6, w: h * .4, h: h, a: P.dusk ? .55 : .5, c: 'm-sway wl-lush', d: 11, D: i * 2 }, K.TREE(240)); }
        P.cross({ t: P.H - u * 1.12, w: u * .8, ar: '2/1', d: P.t(48), D: 9, bob: 1 }, K.PTERO); P.cross({ t: P.H - u * 1.02, w: u * .52, ar: '2/1', d: P.t(34), D: 22, a: .75, left: 1, bob: 1 }, K.PTERO);
        var bh = P.H - u > 90 ? Math.min(P.H * .92, u * 1.5) : u * 1.05;   /* its head keeps clear of a short header's buttons */ P.at({ r: P.big ? P.W * .05 : -bh * .5, b: P.g - 9, w: bh * 1.43, h: bh, z: 3, c: 'wl-big' }, flip(K.BRACHIO));
        P.cross({ b: P.g - 11, w: u * .92, ar: '170/80', d: P.t(72), D: P.big ? 6 : 2, z: 4, c: 'wl-rap' }, K.RAPTOR);
        P.at({ x: -u * .16, b: -4, w: u * .82, h: u * .95, z: 5, c: 'm-sway wl-lush', d: 6, D: 1 }, K.FERN); P.at({ r: -u * .2, b: -6, w: u * .8, h: u * .8, z: 5, c: 'm-sway wl-lush', d: 6, D: 3 }, K.FERN); if (P.big) P.at({ x: P.W * .52, b: -8, w: u * .6, h: u * .55, z: 5, c: 'm-sway wl-lush', d: 7, D: 2 }, K.FERN);
        P.dust(P.big ? 16 : 10, 'spore', 1); },
      more: [['A second raptor', function (P) { P.cross({ b: P.g - 2, w: P.u * .74, ar: '170/80', d: P.t(58), D: P.W / 90, left: 1, z: 2, c: 'wl-rap' }, K.RAPTOR); }],
        ['A second brachiosaur', function (P) { var bh = P.u * (P.big ? 1.02 : .86); P.at({ x: P.big ? P.W * .36 : P.W * .05, b: P.g - 4, w: bh * 1.43, h: bh, z: 2, a: .92, c: 'wl-big' }, K.BRACHIO); }],
        ['A pterosaur flock', function (P) { for (var i = 0; i < 3; i++) P.cross({ t: P.H - P.u * (.86 + (i % 2) * .22), w: P.u * (.5 + i * .1), ar: '2/1', d: P.t(56), D: 30 + i * 1.6, z: 1, bob: 1 }, K.PTERO); }]],
      go: function (P) { for (var i = 0; i < 4; i++) P.once({ b: P.g - 12 + (i % 2) * 8, w: P.u * (.9 + (i % 2) * .16), ar: '170/80', z: 6, c: 'wl-rap fast' }, K.RAPTOR, 2.1, .5 + i * .28); for (i = 0; i < 3; i++) P.once({ t: P.H - P.u * (1 + i * .16), w: P.u * .6, ar: '2/1', left: 1 }, K.PTERO, 2.6, .4 + i * .3); } },

    aurora: { ink: 'ww', snd: 'aurora-shimmer', sky: ['radial-gradient(120% 130% at 72% 0,#4C63CF 0,#33449C 50%,#222F73)', 'radial-gradient(120% 130% at 72% 0,#2B3A7F 0,#1B2450 54%,#11183A)'],
      all: function (P) { var u = P.u, i, m = Math.min(u * 1.15, 170);
        P.at({ x: 0, t: 0, w: P.W, h: P.H, c: 'wl-milk' }); P.stars(P.W, P.H);
        var s = P.big ? Math.min(P.W * .4, u * 3.1) : P.W * .74; P.at({ x: P.big ? P.W * .22 : P.W * .02, b: P.g + u * .02, w: s, h: s / 2, c: 'm-roll', d: 22, a: .95 }, K.SWIRL);
        P.at({ r: P.big ? P.W * .06 : 6, b: P.g + u * .18, w: m, h: m, c: 'wl-moon m-glow', d: 9 }, K.MOON);
        for (i = 0; i < (P.big ? 9 : 5); i++) { var z = P.r(8, 18); P.at({ x: P.r(.04, .95) * P.W, b: P.g + u * P.r(.2, 1.15), w: z, h: z, c: 'wl-burn', d: P.r(2.4, 5.5), D: P.r(0, 4) }); }
        P.cross({ b: P.g + u * .62, w: u * .72, ar: '60/44', d: P.t(26), D: P.W / 60, bob: 1 }, K.PLANET('#7D8CF0', '#A9B4F7', '#A9B4F7', null)); P.cross({ b: P.g + u * .16, w: u * .42, ar: '60/44', d: P.t(18), D: P.W / 26, bob: 1 }, K.PLANET('#4FC2B0', '#9BE3D6', null, '#2E8FA0'));
        P.at({ r: P.W * .3, b: P.g + u, w: 130, h: 2.5, c: 'wl-shoot', d: 8, D: 6 }); P.at({ x: 0, b: 0, w: P.W, h: u * .34, z: 3 }, K.HILLS); P.at({ x: P.big ? P.W * .035 : -6, b: -4, w: u * .4, h: u * 1.06, z: 4 }, K.CYPRESS); },
      more: [['The ringed planet', function (P) { P.cross({ b: P.g + P.u * .4, w: P.u * .95, ar: '60/44', d: P.t(30), D: P.W / 48, z: 2, bob: 1 }, K.PLANET('#E0885A', '#F0B48A', '#F6DC8A', null)); }],
        ['A new swirl of stars', function (P) { var s = P.big ? P.u * 1.9 : P.W * .42; P.at({ r: P.big ? P.W * .2 : -10, b: P.g + P.u * .1, w: s, h: s / 2, c: 'm-roll', d: 17, D: 5, a: .85 }, K.SWIRL); }],
        ['The comet', function (P) { P.cross({ t: P.H - P.u * .95, w: P.u * 1.7, h: P.u * .2, d: P.t(110), D: 1, z: 3 }, '<i class="wl-comet"></i>'); }]],
      go: function (P) { for (var i = 0; i < 9; i++) P.once({ t: P.H - P.u * P.r(.5, 1.4), w: P.r(90, 190), h: 3, left: 1, fall: P.u * .7 }, '<i class="wl-line w"></i>', P.r(.7, 1.1), i * .2); } },

    anime: { ink: 'kw', snd: 'blade-shing', slash: 1, sky: ['linear-gradient(180deg,#FFD9CF,#FFEBDD 60%,#F9D3D0)', 'linear-gradient(180deg,#2D1B33,#512A45 55%,#8A3B52)'],
      all: function (P) { var u = P.u, sun = u * 1.05, f = u * (P.big ? 1.12 : 1);
        P.at({ r: P.big ? P.W * .16 : P.W * .1, b: P.g + u * .12, w: sun, h: sun, c: 'wl-sun m-glow', d: 9 }); P.at({ x: P.big ? P.W * .25 : -P.W * .06, b: P.g - 2, w: f * 2, h: f, z: 1 }, K.FUJI);
        P.cross({ t: P.H - u * .98, w: u * 1.7, ar: '200/60', d: P.t(13), D: P.W / 30, z: 1, a: P.dusk ? .35 : .9 }, K.CLOUD); P.cross({ t: P.H - u * .62, w: u * 1.1, ar: '200/60', d: P.t(9), D: P.W / 12, z: 2, a: P.dusk ? .25 : .7 }, K.CLOUD);
        for (var i = 0; i < 3; i++) P.cross({ t: P.H - u * (1.12 - i * .09), w: u * (.2 - i * .03), ar: '40/16', d: P.t(22), D: 6 + i * 1.5, z: 1 }, K.BIRD);
        P.at({ x: 0, b: 0, w: P.W, h: P.g + u * .3, z: 2 }, svg(400, 60, '<path d="M0 34L44 16L92 34L150 8L214 36L268 14L330 34L372 20L400 32V60H0Z" fill="' + (P.dusk ? '#7A2C48' : '#D98A93') + '"/><path d="M0 46Q100 36 200 46T400 44V60H0Z" fill="' + (P.dusk ? '#5A1F38' : '#C4707E') + '"/>'));
        var p = u * .98; P.at({ r: P.big ? P.W * .31 : P.W * .36, b: P.g + 2, w: p * .875, h: p, z: 3, c: 'wl-pag' }, K.PAGODA);
        var bw = Math.min(P.W * .5, u * 2.1); P.at({ r: -10, t: P.H - u * 1.32, w: bw, h: bw / 2, z: 4, c: 'm-sway top', d: 9 }, K.BOUGH);
        P.lantern(.06, 26, 11); P.lantern(.5, 32, 4); P.lantern(.88, 24, 17); P.dust(P.big ? 18 : 11, 'petal', 0, K.PETAL); },
      more: [['A pair of paper cranes', function (P) { for (var i = 0; i < 2; i++) P.cross({ b: P.g + P.u * (.34 + i * .24), w: P.u * (.66 - i * .14), ar: '120/90', d: P.t(46), D: 3 + i * 2, z: 4, bob: 1, c: 'wl-crane' }, K.CRANE); }],
        ['The temple gate', function (P) { var h = P.u * .78; P.at({ x: P.big ? P.W * .08 : 10, b: P.g - 4, w: h * 1.45, h: h, z: 5 }, K.TORII); }],
        ['The lantern festival', function (P) { for (var i = 0; i < (P.big ? 9 : 5); i++) P.lantern(P.r(.03, .95), P.r(22, 36), P.r(0, 26)); }]],
      go: function (P) { for (var i = 0; i < 26; i++) P.once({ t: P.H - P.u * P.r(.2, 1.5), w: P.r(12, 22), ar: '1', left: 1, fall: P.u * P.r(.1, .6), spin: 1 }, K.PETAL, P.r(1.1, 2), .1 + i * .05); } },

    science: { ink: 'kw', snd: 'lab-zap', flash: 1, sky: ['linear-gradient(180deg,#D3F3EA,#EEFBF4)', 'linear-gradient(180deg,#123F3A,#1C5A4F)'], grid: 1,
      all: function (P) { var u = P.u, b = P.g - 3, L = P.big ? [[.03, '#3BC0AA', 34, .84], [.2, '#B14FC4', 26, .7], [.44, '#F0A93C', 38, .82], [.62, '#2E8FB8', 22, .66]] : [[.03, '#3BC0AA', 34, .74], [.25, '#B14FC4', 26, .6], [.46, '#F0A93C', 38, .7]];
        L.forEach(function (k, i) { var h = u * k[3]; P.at({ x: P.W * k[0], b: b, w: h * .81, h: h, z: 3, c: 'wl-bk' }, K.BEAKER(k[1], k[2])); P.at({ x: P.W * k[0] + h * .22, b: b + h * .82, w: h * .36, h: h * .5, z: 2, c: 'wl-steam', d: 7, D: i * 1.7 }, K.STEAM); });
        var f = u * .92; if (P.big) P.at({ x: P.W * .11, b: b, w: f * .84, h: f, z: 2 }, K.FLASK); if (P.big) P.at({ x: P.W * .32, b: b, w: u * .72, h: u * .82, z: 3 }, K.MICRO);
        var p = Math.min(u * 1.3, P.H * .9); P.at({ r: P.big ? P.W * .06 : -p * .1, b: b - 4, w: p, h: p, z: 4, c: 'wl-pour', d: 12 }, K.POUR);
        var a = u * .72; P.at({ r: P.big ? P.W * .27 : P.W * .38, b: P.g + u * (P.big ? .5 : .72), w: a, h: a, z: 1, c: 'm-bob', d: 6 }, K.ATOM); P.dust(P.big ? 14 : 9, 'bub', 1); },
      more: [['The lightning ball', function (P) { var h = P.u * .98; P.at({ x: P.W * (P.big ? .53 : .34), b: P.g - 3, w: h * .57, h: h, z: 3, c: 'wl-tesla' }, K.TESLA); }],
        ['The DNA helix', function (P) { var h = P.u * 1.05; P.at({ x: P.W * (P.big ? .27 : .19), b: P.g + 2, w: h * .25, h: h, z: 2, c: 'm-turn', d: 5 }, K.HELIX); }],
        ['The molecule', function (P) { P.cross({ t: P.H - P.u * .98, w: P.u * .52, ar: '1', d: P.t(34), D: P.W / 68, z: 4, spin: 1 }, K.BENZ); }]],
      go: function (P) { for (var i = 0; i < 9; i++) P.pop({ x: P.r(.05, .92) * P.W, b: P.g + P.u * P.r(.3, 1), w: P.u * P.r(.3, .55), ar: '1' }, K.REACT, i * .15); } },

    avatar: { ink: 'kw', snd: 'elements-fuse', sky: ['linear-gradient(180deg,#BDE7EC,#E4F5EA 70%,#F3EBD0)', 'radial-gradient(130% 120% at 60% 0,#17505E 0,#0E3340 52%,#071C24)'],
      all: function (P) { var u = P.u, i; P.at({ x: 0, t: P.H - u * 1.25, w: P.W, h: u * 1.25, z: 1, c: 'wl-bend' }, K.BENDW); P.at({ x: 0, t: P.H - u * 1.2, w: P.W, h: u * 1.2, z: 1, c: 'wl-bend f' }, K.BENDF);
        var t = u * 1.22; P.at({ r: P.big ? P.W * .13 : P.W * .27, b: -4, w: t * .69, h: t, z: 2, c: 'wl-temple' }, K.TEMPLE);
        P.at({ x: P.big ? P.W * .16 : P.W * .3, b: P.g + u * .02, w: u * .92, h: u * .74, z: 3, c: 'm-isle', d: 7 }, K.ISLE); P.at({ r: P.big ? P.W * .26 : -u * .2, b: P.g + u * (P.big ? .5 : .34), w: u * .64, h: u * .51, z: 2, c: 'm-isle', d: 8, D: 3.4 }, K.ISLE);
        P.seal(P.big ? .045 : .03, .3, '#7FC4D0', K.AIR); P.seal(P.big ? .9 : .76, P.big ? .3 : .04, '#3FA9D8', K.WATER);
        for (i = 0; i < 3; i++) P.cross({ t: P.H - u * P.r(.4, 1.25), w: u * .56, ar: '60/34', d: P.t(40), D: i * 7, z: 3, a: .8 }, K.GUST); for (i = 0; i < 4; i++) P.cross({ t: P.H - u * P.r(.25, 1.2), w: u * .2, ar: '1', d: P.t(46), D: i * 5.3, z: 4, spin: 1 }, K.LEAF); P.dust(8, 'ember', 1); if (P.dusk) P.dust(6, 'wisp', 1); },
      more: [['The earth seal', function (P) { P.seal(P.big ? .32 : .52, P.big ? .34 : .5, '#5FB87A', K.EARTH); }], ['The fire seal', function (P) { P.seal(P.big ? .5 : .27, P.big ? .5 : .62, '#F3A13C', K.FIRE); }],
        ['The koi pond', function (P) { var h = P.u * .74; P.at({ x: P.big ? P.W * .6 : P.W * .04, b: 6, w: h, h: h, z: 5, c: 'wl-pond' }, '<div class="wl-koi">' + K.KOI + '</div>'); }]],
      go: function (P) { [K.FLAME, K.DROP, K.LEAF, K.GUST].forEach(function (k, j) { for (var i = 0; i < 4; i++) P.once({ t: P.H - P.u * P.r(.2, 1.3), w: P.u * P.r(.2, .34), ar: '1', left: j % 2, fall: P.u * P.r(-.3, .3), z: 6 }, k, P.r(1.1, 1.7), j * .22 + i * .1); }); } },

    godly: { ink: 'kw', snd: 'gods-ascend', flash: 1, bolt: 1, sky: ['linear-gradient(180deg,#6FB9EE,#A9D8F4 52%,#FFE3A0)', 'linear-gradient(180deg,#3A2C10,#7A5B1E)'],
      all: function (P) { var u = P.u, z = Math.max(P.W, P.H * 2) * 1.5; P.at({ x: P.W * (P.big ? .5 : .62) - z / 2, t: P.H * .62 - z / 2, w: z, h: z, c: 'wl-rays', d: 120 }); P.at({ x: P.W * (P.big ? .5 : .62) - u * 1.3, b: P.g - u * .7, w: u * 2.6, h: u * 2.6, c: 'wl-halo m-glow', d: 7 });
        P.column(0); P.column(3); P.at({ x: P.W * .3, b: P.g + u * .5, w: 24, h: 56, c: 'wl-bolt', d: 9, D: 2 }, BOLT); P.at({ r: P.W * .07, b: P.g + u * .66, w: 20, h: 46, c: 'wl-bolt', d: 9, D: 6 }, BOLT);
        [[-.08, 2.2, 0, 26], [P.big ? .3 : .34, 1.7, -.1, 21], [P.big ? .62 : .6, 2.5, -.06, 30]].forEach(function (c, i) { P.at({ x: P.W * c[0], b: P.g + u * c[2] - 16, w: u * c[1], h: u * c[1] * .3, z: 4, c: 'm-drift', d: c[3], D: i * 8 }, K.CLOUD); }); if (P.big) P.at({ x: P.W * .14, b: P.g - 14, w: u * 1.9, h: u * .57, z: 4, c: 'm-drift', d: 24, D: 5 }, K.CLOUD);
        P.dust(6, 'laurel', 0, K.LAUREL); P.dust(P.big ? 14 : 9, 'mote', 1); },
      more: [['Two marble columns', function (P) { P.column(1); P.column(2); }], ['The temple roof', function (P) { var w = P.colw(); P.at({ x: w[0] - 14, b: P.g + P.u * .84, w: w[1] - w[0] + 28, h: P.u * .3, z: 3 }, ROOF); }],
        ['The great flame', function (P) { var h = P.u * .52, w = P.colw(); P.at({ x: (w[0] + w[1]) / 2 - h * .4, b: P.g + 6, w: h * .8, h: h, z: 5, c: 'wl-flame', d: 1.1 }, K.FLAME); }]],
      go: function (P) { for (var i = 0; i < 5; i++) P.pop({ x: P.r(.08, .9) * P.W, b: P.g + P.u * P.r(.25, .6), w: 30, h: 70 }, BOLT, i * .22); for (i = 0; i < 9; i++) P.once({ t: P.H - P.u * P.r(.4, 1.3), w: P.r(16, 26), ar: '1', left: i % 2, fall: P.u * .5, spin: 1 }, K.LAUREL, P.r(1.3, 2.2), i * .08); } },

    spellbound: { ink: 'kw', snd: 'hive-buzz', sky: ['linear-gradient(180deg,#FFE7A3,#FFF3CF 62%,#FFDD84)', 'linear-gradient(180deg,#2C2153,#43306F 60%,#6D4A5E)'], ground: ['comb', 0],
      all: function (P) { var u = P.u, i; P.lattice(); P.at({ x: P.W * .5 - u * 2.4, b: -u * 1.5, w: u * 4.8, h: u * 3, c: 'wl-hiveglow m-glow', d: 8 });
        P.bee(.5, .74, 13, .55); P.bee(.24, .5, 17, .42, 1); P.bee(.74, .42, 15, .2); P.dust(P.big ? 14 : 9, 'mote', 1); },
      more: [['A new bee', function (P) { P.bee(.4, .62, 14, .75, 1); }], ['Three more bees', function (P) { P.bee(.18, .34, 12, .8); P.bee(.62, .32, 18, .35); P.bee(.48, .3, 11, .15, 1); }],
        ['The queen bee', function (P) { P.at({ x: P.W * (P.big ? .5 : .54), b: P.g - 2, w: P.u * .98, h: P.u * .78, z: 5, c: 'm-bob wl-queen', d: 3.4 }, BEE + '<span class="wl-crown">' + CROWN + '</span>'); }]],
      go: function (P) { for (var i = 0; i < 16; i++) P.once({ t: P.H - P.u * P.r(.15, 1.35), w: P.u * P.r(.24, .5), ar: '5/4', left: i % 3 === 0, fall: P.u * P.r(-.3, .3), bee: 1, z: 6 }, BEE, P.r(1.1, 1.9), i * .08); } }
  };

  var css = document.createElement('style'); css.id = 'wl-css'; css.textContent = [
    '.wl{position:absolute;top:0;z-index:0;overflow:hidden;pointer-events:none;opacity:0;transition:opacity .35s;contain:strict}.wl.in{opacity:1}.wl-on #root{position:relative;z-index:1}.wl-on body{overflow-x:clip}',
    '.wl-sky,.wl-set,.wl-fx,.wl-scrim{position:absolute;inset:0}.wl-i{position:absolute;opacity:var(--o,1)}.wl-i>svg,.wl-i>img,.wl-b>svg,.wl-b>img,.wl-flip>svg,.wl-flip>img{display:block;width:100%;height:100%}.wl-b,.wl-flip{width:100%;height:100%}.wl-flip,.wl-b.l{scale:-1 1}',
    '.wl-ground{position:absolute;left:0;right:0;bottom:0;overflow:hidden;z-index:4}.wl-ground i{position:absolute;inset:0;right:-340px;background-repeat:repeat-x}.wl-ground i.run{animation:wl-run linear infinite}@keyframes wl-run{to{transform:translate3d(var(--tw),0,0)}}',
    /* the light the title stands in: over the scene, on the title's own side */
    '.wl-scrim{z-index:7;background:linear-gradient(180deg,var(--sc,rgba(9,10,34,.6)) calc(var(--ty)*.7),transparent calc(var(--ty) + 9%));-webkit-mask:linear-gradient(90deg,#000 34%,transparent 78%);mask:linear-gradient(90deg,#000 34%,transparent 78%)}[data-wl-ink="k"] .wl-scrim{--sc:rgba(255,250,238,.82)}',
    /* gaits */
    '.m-x{left:0;transform:translate3d(var(--m),0,0);animation:wl-x linear infinite;will-change:transform}@keyframes wl-x{from{transform:translate3d(var(--a),0,0)}to{transform:translate3d(var(--z),0,0)}}.m-slide{animation:wl-run linear infinite}',
    '.m-bob,.wl-b.bob{animation:wl-bob 3s ease-in-out infinite}@keyframes wl-bob{0%,100%{transform:translate3d(0,-5%,0) rotate(-2deg)}50%{transform:translate3d(0,7%,0) rotate(2deg)}}.wl-b.spin{animation:wl-spin 7s linear infinite}@keyframes wl-spin{to{transform:rotate(360deg)}}',
    '.m-sway{transform-origin:50% 100%;animation:wl-sway ease-in-out infinite}.m-sway.top{transform-origin:100% 0}@keyframes wl-sway{0%,100%{transform:rotate(-2.4deg)}50%{transform:rotate(2.4deg)}}.m-glow{animation:wl-glow ease-in-out infinite}@keyframes wl-glow{0%,100%{opacity:.62}50%{opacity:1}}',
    '.m-roll{animation:wl-roll ease-in-out infinite}@keyframes wl-roll{0%,100%{transform:translate3d(-3%,2%,0) rotate(-2deg)}50%{transform:translate3d(6%,-3%,0) rotate(2.4deg)}}.m-drift{animation:wl-drift ease-in-out infinite}@keyframes wl-drift{0%,100%{transform:translate3d(-14px,0,0)}50%{transform:translate3d(26px,0,0)}}',
    '.m-isle{animation:wl-isle ease-in-out infinite}@keyframes wl-isle{0%,100%{transform:translate3d(0,4px,0) rotate(-1.5deg)}50%{transform:translate3d(0,-9px,0) rotate(1.5deg)}}.m-turn{animation:wl-turn ease-in-out infinite}@keyframes wl-turn{0%,100%{transform:scaleX(1)}50%{transform:scaleX(-1)}}.m-wave{animation:none}',
    /* what each drawing moves by itself */
    '.wl .wingL{transform-box:fill-box;transform-origin:right center;animation:w4-flap .9s ease-in-out infinite}.wl .wingR{transform-box:fill-box;transform-origin:left center;animation:w4-flapR .9s ease-in-out infinite}.wl .cwL{transform-box:fill-box;transform-origin:right bottom;animation:w4-cflapL 1s ease-in-out infinite}.wl .cwR{transform-box:fill-box;transform-origin:left bottom;animation:w4-cflapR 1s ease-in-out infinite}',
    '.wl .rap{transform-box:fill-box;transform-origin:center;animation:w4-raptorbob .42s ease-in-out infinite}.wl .legA,.wl .legB{transform-box:fill-box;transform-origin:top center;animation:w4-legkick .42s ease-in-out infinite}.wl .legB{animation-name:w4-legkickB}.wl .fast .rap,.wl .fast .legA,.wl .fast .legB{animation-duration:.24s}',
    '.wl .fizz circle{animation:w4-fizz 2.2s ease-out infinite}.wl .fizz circle:nth-child(2){animation-delay:-.7s}.wl .fizz circle:nth-child(3){animation-delay:-1.4s}.wl .stream{stroke-dasharray:5 5;animation:w4-pourflow .5s linear infinite}.wl-pour{animation:w4-liquid 12s ease-in-out infinite}.wl .med-ring{transform-box:fill-box;transform-origin:center;animation:wl-spin 26s linear infinite}',
    '.wl .bend-flow{stroke-dasharray:5 6;stroke-linecap:round;animation:w4-bendflow 3.2s linear infinite}.wl .isle-peb,.wl .isle-peb2{transform-box:fill-box;animation:w4-peb 3.4s ease-in-out infinite}.wl .temple-win{animation:wl-glow 4s ease-in-out infinite}',
    /* light, by day and by dusk */
    '.wl-line{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#fff,rgba(255,255,255,0))}.wl-line.w{background:linear-gradient(90deg,#fff,rgba(160,190,255,0))}.wl-beam{transform:rotate(18deg);background:linear-gradient(90deg,transparent,rgba(255,244,190,.5) 42%,rgba(255,250,215,.75) 50%,rgba(255,244,190,.5) 58%,transparent)}[data-look="dusk"] .wl-beam{opacity:.12;animation:none}',
    '[data-look="dusk"] .wl-lush{filter:brightness(1.7) saturate(1.5) hue-rotate(88deg) drop-shadow(0 0 9px rgba(111,231,220,.5))}[data-look="dusk"] .wl-big,[data-look="dusk"] .wl-rap,[data-look="dusk"] .wl-b>svg:has(.wingL){filter:brightness(1.35) drop-shadow(0 0 9px rgba(111,231,220,.5))}.wl-big{filter:brightness(1.18)}.wl-rap{filter:brightness(1.12)}',
    '.wl-sun{border-radius:50%;background:radial-gradient(circle,#F08FA6 0 60%,rgba(243,150,172,.42) 67%,transparent 71%)}[data-look="dusk"] .wl-sun{background:radial-gradient(circle,#FFC9D2 0 58%,rgba(255,190,205,.4) 66%,transparent 72%)}[data-look="dusk"] .wl-pag{filter:brightness(.62)}',
    '.wl-milk{background:linear-gradient(-14deg,transparent 30%,rgba(214,224,255,.2) 46%,rgba(230,236,255,.3) 52%,rgba(214,224,255,.2) 58%,transparent 74%)}.wl-moon{filter:drop-shadow(0 0 16px rgba(240,201,74,.6))}.wl-burn{border-radius:50%;background:radial-gradient(circle,#FFFBE6 0 24%,#F5D76E 52%,transparent 74%);box-shadow:0 0 14px 5px rgba(245,215,110,.5);animation:w4-vgburn ease-in-out infinite}',
    '.wl-tw{animation:w4-twk ease-in-out infinite}.wl-shoot{border-radius:2px;background:linear-gradient(90deg,#fff,transparent);opacity:0;animation:wl-shoot 8s ease-out infinite}@keyframes wl-shoot{0%{transform:translate3d(0,0,0) rotate(158deg);opacity:0}4%{opacity:1}16%,100%{transform:translate3d(-300px,120px,0) rotate(158deg);opacity:0}}.wl-comet{display:block;height:100%;border-radius:99px;background:radial-gradient(circle at 100% 50%,#fff 0,transparent 12%),linear-gradient(270deg,#EAF6FF,rgba(140,200,255,.65) 24%,transparent);filter:drop-shadow(0 0 7px #A9D4FF)}',
    '.wl-steam{opacity:0;animation:wl-steam 7s ease-in infinite}.wl-steam path{stroke:#8FBFB4}[data-look="dusk"] .wl-steam path{stroke:#CFEFE6}@keyframes wl-steam{0%{opacity:0;transform:translate3d(0,14px,0) scaleY(.7)}25%{opacity:.75}100%{opacity:0;transform:translate3d(0,-34px,0) scaleY(1.2)}}.wl .w4-orbit{transform-origin:50px 50px}',
    '.wl-bend{opacity:.9}.wl-bend path{stroke-width:1.3;opacity:.75}[data-look="light"] .wl-bend path{stroke:#5FB4D6}[data-look="light"] .wl-bend.f path{stroke:#F0A448}.wl-temple{opacity:.75}[data-look="dusk"] .wl-temple{opacity:.9}.wl-seal{filter:drop-shadow(0 0 8px var(--c))}.wl-seal>svg{background:radial-gradient(circle,rgba(255,255,255,.62),rgba(255,255,255,.12) 66%,transparent 68%);border-radius:50%}[data-look="dusk"] .wl-seal>svg{background:radial-gradient(circle,rgba(6,28,38,.7) 60%,transparent 66%)}',
    '.wl-pond{border-radius:50%;background:radial-gradient(circle at 40% 35%,#8FE0DE,#2F93A8 62%,#1D6A82);box-shadow:0 0 0 4px rgba(255,255,255,.55),0 4px 12px rgba(10,60,80,.35)}.wl-koi{position:absolute;inset:9%;animation:wl-spin 15s linear infinite}',
    '.wl-rays{border-radius:50%;background:repeating-conic-gradient(rgba(255,214,110,.5) 0 7deg,transparent 7deg 22deg);-webkit-mask:radial-gradient(circle,#000 4%,rgba(0,0,0,.45) 26%,transparent 60%);mask:radial-gradient(circle,#000 4%,rgba(0,0,0,.45) 26%,transparent 60%);animation:wl-spin linear infinite}.wl-halo{border-radius:50%;background:radial-gradient(circle,#FFFBEA,rgba(255,232,160,.6) 34%,transparent 68%)}[data-look="dusk"] .wl-halo{background:radial-gradient(circle,rgba(255,243,200,.85),rgba(255,214,120,.35) 34%,transparent 68%)}',
    '.wl-col{filter:sepia(.18) brightness(.97) drop-shadow(0 3px 5px rgba(90,60,10,.5))}[data-look="dusk"] .wl-col{filter:brightness(.92)}.wl-bolt{opacity:0;animation:wl-bolt linear infinite;filter:drop-shadow(0 0 8px #FFE48A)}@keyframes wl-bolt{0%,90%,100%{opacity:0}91%,94%{opacity:1}92.5%{opacity:.3}}.wl-flame{transform-origin:50% 100%;animation:wl-flame ease-in-out infinite;filter:drop-shadow(0 0 12px #FFC74A)}@keyframes wl-flame{0%,100%{transform:scale(1,.94) skewX(-2deg)}50%{transform:scale(.95,1.08) skewX(3deg)}}',
    '.wl-hiveglow{border-radius:50%;background:radial-gradient(circle,rgba(255,190,50,.62),transparent 64%)}.wl-hc{animation:wl-hc 6.8s linear infinite;opacity:.12}@keyframes wl-hc{0%,78%,100%{opacity:.12}86%{opacity:.95}93%{opacity:.35}}[data-look="light"] .wl-hc{opacity:.3}.wl-queen .wl-crown{position:absolute;left:6%;top:24%;width:24%;height:18%;rotate:-16deg}.wl-lant{bottom:0;animation:wl-lant linear infinite;filter:drop-shadow(0 0 9px rgba(246,194,90,.8))}@keyframes wl-lant{from{transform:translate3d(0,var(--a),0) rotate(-3deg)}84%{opacity:1}50%{transform:translate3d(8px,calc((var(--a) + var(--z))/2),0) rotate(3deg)}to{transform:translate3d(0,var(--z),0) rotate(-3deg);opacity:0}}',
    /* dust in the light */
    '.wl-d{position:absolute;border-radius:50%;animation:wl-up linear infinite;transform:translate3d(0,calc(var(--z)/2),0);z-index:5}@keyframes wl-up{from{transform:translate3d(0,0,0);opacity:0}12%,80%{opacity:var(--o,.9)}to{transform:translate3d(14px,var(--z),0);opacity:0}}.wl-d.dn{border-radius:0;animation-name:wl-dn}@keyframes wl-dn{from{transform:translate3d(0,0,0) rotate(0)}to{transform:translate3d(var(--dx),var(--z),0) rotate(320deg)}}.wl-d svg{display:block;width:100%;height:100%}',
    '.d-spore{background:#FFFDF0;box-shadow:0 0 6px 1px rgba(255,255,235,.9)}[data-look="dusk"] .d-spore{background:radial-gradient(circle,#D8FFF4 0 30%,#6FE7DC 60%,transparent 75%);box-shadow:0 0 9px 3px rgba(111,231,220,.55)}.d-bub{border:2px solid rgba(40,170,150,.7);background:rgba(255,255,255,.35)}.d-ember{background:radial-gradient(circle,#FFE07A 0 30%,#F3A13C 62%,transparent 76%)}.d-wisp{background:radial-gradient(circle,#D8FFF4 0 28%,#6FE7DC 58%,transparent 75%)}.d-mote{background:#FFE9A0;box-shadow:0 0 7px 2px rgba(255,205,80,.9)}',
    '.wl-pop{scale:0;animation:wl-pop .7s ease-out both!important}@keyframes wl-pop{0%{scale:.3;opacity:0}40%{scale:1.25;opacity:1}70%{scale:1;opacity:.85}100%{scale:1.5;opacity:0}}.wl-i.new{animation-play-state:running}',
    /* the racers */
    '.wl-car .wl-b{animation:wl-drive .2s ease-in-out infinite alternate}@keyframes wl-drive{to{transform:translate3d(0,-1.5px,0)}}.wl .whl{transform-box:fill-box;transform-origin:center;animation:wl-spin .4s linear infinite}.wl-fire{position:absolute;right:97%;bottom:26%;width:30%;height:26%;clip-path:polygon(100% 10%,46% 0,58% 26%,0 50%,58% 74%,46% 100%,100% 90%);background:linear-gradient(270deg,#FFF6C8,#FFC21A 40%,#FF5A1F);transform-origin:100% 50%;transform:scaleX(0)}.wl.go .wl-fire{animation:wl-fire .1s linear 20 alternate}@keyframes wl-fire{from{transform:scaleX(.55)}to{transform:scaleX(1)}}',
    '.wl-lamps{position:absolute;left:50%;bottom:44%;display:flex;gap:8px;padding:7px 10px;border-radius:12px;background:#1B1D2B;transform:translateX(-50%);z-index:8}.wl-lamps i{width:18px;height:18px;border-radius:50%;background:#3A3D52;animation:wl-lamp 0s linear forwards}@keyframes wl-lamp{to{background:#FF3B30;box-shadow:0 0 12px 2px #FF3B30}}.wl-lamps i:nth-child(2){animation-delay:.2s}.wl-lamps i:nth-child(3){animation-delay:.4s}.wl-lamps i:nth-child(4){animation-delay:.6s}.wl-lamps i:nth-child(5){animation-delay:.8s}.wl-lamps.go i{animation:none;background:#3BE06A;box-shadow:0 0 12px 2px #3BE06A}',
    '.wl-flash{position:absolute;inset:0;background:radial-gradient(circle at 62% 40%,#fff,rgba(255,255,255,0) 62%);animation:wl-flash .6s ease-out both;z-index:8}@keyframes wl-flash{0%,30%{opacity:0}12%,42%{opacity:.8}100%{opacity:0}}.wl-slash{position:absolute;left:-10%;right:-10%;top:58%;height:5px;border-radius:9px;background:linear-gradient(90deg,transparent,#fff 40%,#fff 60%,transparent);box-shadow:0 0 18px 4px rgba(255,255,255,.85);animation:wl-slash .5s cubic-bezier(.3,0,.1,1) both;z-index:8}@keyframes wl-slash{from{transform:rotate(-9deg) scaleX(0)}55%{transform:rotate(-9deg) scaleX(1);opacity:1}to{transform:rotate(-9deg) scaleX(1);opacity:0}}',
    /* parked, and still */
    '.wl.rest *{animation-play-state:paused!important}:root[data-motion="off"] .wl *{animation:none!important}@media (prefers-reduced-motion:reduce){.wl *{animation:none!important}}',
    '.wl-say{position:absolute;z-index:2;padding:9px 15px;border-radius:14px;background:#15171B;color:#fff;font:800 16px/1.3 "Hanken Grotesk",system-ui,sans-serif;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .25s,transform .25s}.wl-say.on{opacity:1;transform:none}'
  ].join('\n'); document.head.appendChild(css);

  var st = null, key = '', cast = [], io = null, seen = true, say = null, hush = 0, busy = 0, snd = null, seed = 7, last = '';
  function rnd(a, b) { seed = (seed * 16807) % 2147483647; return a + (seed % 10000) / 10000 * (b - a); }
  function el(c, html, css) { var d = document.createElement('div'); d.className = c; if (html) d.innerHTML = html; if (css) d.style.cssText = css; return d; }
  function kid() { try { return active(); } catch (e) { return null; } }
  function still() { try { if (state.a11yMotion) return true; } catch (e) {} try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  /* right answers so far today, from the child's own activity: every game, walk, card and list writes it (app3 logActivity) */
  function today(c) { var d = new Date(); d.setHours(0, 0, 0, 0); var t = +d, n = 0; ((c && c.activity) || []).forEach(function (a) { if (a && a.ts >= t) n += +a.right || 0; });
    try { if (c.today && c.today.d === todayKey() && !c.today.done) n += (c.today.res || []).filter(function (x) { return x.ok; }).length; } catch (e) {} return n; }
  function here(n) { return STEPS.filter(function (x) { return n >= x; }).length; }

  /* the stage's ruler and its hands */
  function ruler(box) { var P = { W: st.w, H: st.h, u: st.u, g: st.g, dusk: st.look === 'dusk', big: st.w >= 700, r: rnd, set: box }, px = function (v) { return Math.round(v * 10) / 10 + 'px'; };
    function style(o) { var s = '', h = o.h || (o.ar ? o.w / (o.ar.split('/').reduce(function (a, b) { return a / b; }, 0) || o.ar.split('/').map(Number).reduce(function (a, b) { return a / b; })) : o.w);
      ['x', 'r', 't', 'b'].forEach(function (k) { if (o[k] != null) s += { x: 'left', r: 'right', t: 'top', b: 'bottom' }[k] + ':' + px(o[k]) + ';'; });
      return s + 'width:' + px(o.w) + ';height:' + px(h) + ';' + (o.z ? 'z-index:' + o.z + ';' : '') + (o.a ? '--o:' + o.a + ';' : '') + (o.d ? 'animation-duration:' + (+o.d).toFixed(2) + 's;' : '') + (o.D ? 'animation-delay:-' + (+o.D).toFixed(2) + 's;' : '') + (o.s || ''); }
    P.t = function (speed) { return (st.w + 220) / speed; };   /* seconds to cross at so many px a second */
    P.at = function (o, html) { var e = el('wl-i ' + (o.c || ''), html, style(o)); (o.on || P.set).appendChild(e); return e; };
    P.cross = function (o, html) { var a = -o.w - 24, z = st.w + 24, L = o.left; o = Object.assign({}, o, { c: 'm-x ' + (o.c || ''), s: '--a:' + px(L ? z : a) + ';--z:' + px(L ? a : z) + ';--m:' + px(P.big ? st.w * (.12 + (o.D * .37 % .6)) : st.w * (o.D * .37 % .7)) + ';' + (o.s || '') });
      return P.at(o, '<div class="wl-b' + (o.bob ? ' bob' : o.spin ? ' spin' : '') + '">' + (turned(L, html) !== !!o.back ? flip(html) : html) + '</div>'); };
    P.once = function (o, html, dur, wait) { var fx = st.box.querySelector('.wl-fx'), a = -o.w - 30, z = st.w + 30, L = o.left, e = P.at(Object.assign({ x: 0, on: fx }, o), turned(L, html) !== !!o.bee ? flip(html) : html), f = o.fall || 0;
      e.style.transform = 'translate3d(' + px(L ? z : a) + ',0,0)'; e.animate([{ transform: 'translate3d(' + px(L ? z : a) + ',' + px(-f / 2) + ',0)' + (o.spin ? ' rotate(0)' : '') }, { transform: 'translate3d(' + px(L ? a : z) + ',' + px(f / 2) + ',0)' + (o.spin ? ' rotate(540deg)' : '') }], { duration: dur * 1000, delay: wait * 1000, easing: 'cubic-bezier(.3,.1,.7,.9)', fill: 'both' }).onfinish = function () { e.remove(); }; };
    P.pop = function (o, html, wait) { var e = P.at(Object.assign({ on: st.box.querySelector('.wl-fx'), z: 6, c: 'wl-pop' }, o), html); e.style.animationDelay = wait + 's'; gone(e, 900 + wait * 1000); };
    P.dust = function (n, k, up, html) { for (var i = 0; i < n; i++) { var s = html ? rnd(10, 18) : rnd(4, 9), d = el('wl-d d-' + k + (up ? '' : ' dn'), html || '', 'left:' + px(rnd(.02, .98) * st.w) + ';' + (up ? 'bottom:' : 'top:') + '-14px;width:' + px(s) + ';height:' + px(s) + ';--z:' + px((up ? -1 : 1) * (st.h + 26)) + ';--dx:' + px(rnd(-70, 40)) + ';animation-duration:' + rnd(9, 19).toFixed(1) + 's;animation-delay:-' + rnd(0, 18).toFixed(1) + 's'); P.set.appendChild(d); } };
    P.lantern = function (x, w, D) { P.at({ x: st.w * x, b: 0, w: w, h: w * 1.5, z: 3, c: 'wl-lant', d: 26, D: D, s: 'transform:translate3d(0,' + px(-st.g - st.u * (.2 + D * .37 % .6)) + ',0);--a:' + px(w * 1.6) + ';--z:' + px(x < .48 ? -st.u - st.g : -st.h - w) }, K.LANTERN); };
    P.seal = function (x, y, c, g) { var s = st.u * (P.big ? .62 : .46); P.at({ x: st.w * x, b: st.g + st.u * y, w: s, h: s, z: 4, c: 'wl-seal m-bob', d: 5 + x * 3, D: x * 6, s: '--c:' + c }, K.MED(c, g)); };
    P.colw = function () { return P.big ? [st.w * .56, st.w * .86] : [st.w * .4, st.w * .96]; };
    P.column = function (i) { var c = P.colw(), w = st.u * .22; P.at({ x: c[0] + (c[1] - c[0] - w) * i / 3, b: st.g - 6, w: w, h: st.u * .92, z: 2, c: 'wl-col' }, K.COLUMN); };
    P.bee = function (x, w, d, D, L) { w *= st.u; P.cross({ t: st.h - st.u * (.42 + x * .78), w: w, ar: '5/4', d: P.t(1100 / d), D: D * P.t(1100 / d), left: L, back: 1, z: 4, bob: 1 }, BEE); };
    P.lattice = function () { var s = P.big ? 34 : 26, h = Math.sqrt(3) * s, o = '', n = 0, dx = 1.5 * s; for (var i = 0; i * dx < st.w + s; i++) for (var j = 0; j * h < st.h + h; j++) { o += '<polygon' + ((i * 2 + j * 5) % 7 === 0 ? ' class="wl-hc" style="animation-delay:-' + ((i * 2 + j * 5) % 29 * .23).toFixed(2) + 's" fill="rgba(255,190,50,.55)"' : ' fill="none"') + ' stroke="' + (P.dusk ? 'rgba(240,180,41,.4)' : 'rgba(214,140,20,.38)') + '" stroke-width="2" points="' + hex(i * dx, j * h + (i % 2 ? h / 2 : 0), s - 1) + '"/>'; n++; }
      P.at({ x: 0, t: 0, w: st.w, h: st.h }, svg(st.w, st.h, o)); };
    P.stars = function (w, h) { for (var k = 0; k < 3; k++) { var o = ''; for (var i = 0; i < (P.big ? 90 : 46); i++) { var t = rnd(0, 1), off = (rnd(0, 1) + rnd(0, 1) + rnd(0, 1) - 1.5) * h * .5; o += '<circle cx="' + (t * w).toFixed(0) + '" cy="' + (h * .85 - t * h * .7 + off).toFixed(0) + '" r="' + (i % 6 ? rnd(.7, 1.6) : rnd(1.8, 2.8)).toFixed(1) + '" fill="' + ['#FFF6E0', '#fff', '#DFE9F8'][i % 3] + '"/>'; } P.at({ x: 0, t: 0, w: w, h: h, c: 'wl-tw', d: 3 + k * 1.3, D: k * 1.1 }, svg(w, h, o)); } };
    /* a racer keeps its own pace, falling back and catching up, so there is always a race to see and the order keeps changing */
    P.car = function (c, no, i) { var w = st.u * (P.big ? 1.02 : .92), h = w * .383, lane = i % 3, e = P.at({ x: 0, b: st.g - 8 - lane * h * .36 + h * .22, w: w, h: h, z: 5 + lane, c: 'wl-car' }, '<div class="wl-b">' + K.CAR(c, no) + '<i class="wl-fire"></i></div>'), max = Math.max(20, st.w - w - 6), home = (i * .382 + .04) % 1, xs = [], k;
      for (k = 0; k < 6; k++) xs.push(Math.round(Math.max(2, Math.min(max, (home + (k ? rnd(-.34, .34) : 0)) * max)))); e._x = xs[0]; e._w = w; e._car = 1; e.style.transform = 'translate3d(' + xs[0] + 'px,0,0)'; st.cars.push(e); if (still() || !e.animate) return;
      e._p = e.animate(xs.map(function (x) { return { transform: 'translate3d(' + x + 'px,0,0)', easing: 'ease-in-out' }; }), { duration: rnd(13, 20) * 1000, iterations: Infinity, direction: 'alternate' }); };
    return P; }

  function build(c, w, look, enter) { var d = W[w]; drop(); seed = 7 + w.length * 31 + new Date().getDate();
    st = { w: 0, h: 0, u: 0, g: 0, d: d, id: w, look: look, cars: [] }; var box = document.createElement('div'); box.id = 'wl'; box.className = 'wl wl-' + w; box.setAttribute('aria-hidden', 'true'); box.dataset.look = look; st.box = box;
    box.innerHTML = '<div class="wl-sky" style="background:' + d.sky[look === 'dusk' ? 1 : 0] + '"></div><div class="wl-set"></div><div class="wl-scrim"></div><div class="wl-fx"></div>';
    document.body.insertBefore(box, document.getElementById('root')); document.documentElement.classList.add('wl-on'); document.documentElement.dataset.wlInk = d.ink[look === 'dusk' ? 1 : 0];
    fit(); draw(c, enter); void box.offsetWidth; box.classList.add('in');
    if (window.IntersectionObserver) { io = new IntersectionObserver(function (r) { seen = r[r.length - 1].isIntersecting; rest(); }); io.observe(box); } }
  function drop() { if (io) { io.disconnect(); io = null; } if (st) st.box.remove(); cast = []; st = null; seen = true; key = ''; document.documentElement.classList.remove('wl-on', 'wl-past'); }
  /* the whole scene, and then what she has brought into it today */
  function draw(c) { var d = st.d, set = st.box.querySelector('.wl-set'), G; set.textContent = ''; cast = []; st.cars = []; st.P = ruler(set); seed = 7 + st.id.length * 31 + new Date().getDate();
    if (d.grid) set.appendChild(el('wl-i', '', 'inset:0;background:linear-gradient(rgba(40,170,150,.2) 1px,transparent 1px) 0 0/26px 26px,linear-gradient(90deg,rgba(40,170,150,.2) 1px,transparent 1px) 0 0/26px 26px'));
    d.all(st.P); if (d.ground) { G = T[st.look === 'dusk' && d.groundN || d.ground[0]]; var gh = st.g + (d.ground[0] === 'comb' ? 28 : 10), e = el('wl-ground', '<i' + (d.ground[1] ? ' class="run"' : '') + '></i>', 'height:' + gh + 'px'); e.firstChild.style.cssText = 'background-image:' + G.url + ';background-size:' + G.w + 'px ' + G.h + 'px;--tw:-' + G.w + 'px;animation-duration:' + d.ground[1] + 's'; set.appendChild(e); }
    else if (st.id === 'science') set.appendChild(el('wl-ground', '', 'height:' + st.g + 'px;background:linear-gradient(180deg,#8FA6B8 0 5px,' + (st.look === 'dusk' ? '#2A4650' : '#5E7080') + ' 5px)'));
    fill(c); }
  function fill(c) { var d = st.d, n = here(today(c)), i = cast.length, was = i; for (; i < n; i++) { var k = st.P.set.childElementCount; d.more[i][1](st.P); cast.push([].slice.call(st.P.set.children, k)); }
    /* what is new since she last looked: said once, by name */
    var k0 = dayOf(), W0 = c.wl && c.wl.d === k0 ? c.wl.n : 0; if (n > W0) { var add = cast[n - 1]; tell(d.more[n - 1][0] + ' joined in. ' + STEPS[n - 1] + ' right today!'); if (!still()) (add || []).forEach(function (e) { if (e.animate) e.animate([{ opacity: 0, scale: .2 }, { opacity: 1, scale: 1.12, offset: .7 }, { scale: 1 }], { duration: 900, delay: 600, easing: 'ease-out', fill: 'backwards' }); }); }
    if (!c.wl || c.wl.d !== k0 || c.wl.n !== n) { c.wl = { d: k0, n: n }; try { save(); } catch (e) {} } }
  function dayOf() { try { return todayKey(); } catch (e) { return new Date().toDateString(); } }
  function tell(t) { if (!say) { say = el('wl-say'); say.setAttribute('role', 'status'); document.body.appendChild(say); } clearTimeout(hush); setTimeout(function () { if (say) { say.textContent = t; say.classList.add('on'); } }, 700); hush = setTimeout(function () { if (say) say.classList.remove('on'); }, 5600); place(); }

  /* the stage is as tall as the page's title and the open ground under it, whatever the text size, and beside the desktop rail */
  function fit() { if (!st) return false; var g = document.querySelector('.wl-gap'); if (!g) return false;
    var r = g.getBoundingClientRect(), z = g.offsetHeight ? r.height / g.offsetHeight : 1, H = Math.round(r.bottom + scrollY + 14);
    var rail = document.querySelector('.sbs-rail'), L = rail && rail.offsetWidth ? Math.round(rail.getBoundingClientRect().right) : 0, w = document.documentElement.clientWidth - L;
    var u = Math.round(r.height), same = st.w === w && st.h === H && st.u === u; st.L = L;
    if (!same) { st.w = w; st.h = H; st.u = u; st.g = Math.round(Math.max(14, u * .16)); st.box.style.cssText = 'left:' + L + 'px;width:' + w + 'px;height:' + H + 'px;--ty:' + Math.round((H - u) / H * 100) + '%'; document.documentElement.style.setProperty('--wl-h', (H / z).toFixed(1) + 'px'); }
    st.top = r.top + scrollY; st.x = r.left; place(); return !same; }
  function place() { if (say && st) say.style.cssText = 'top:' + Math.round(st.top + st.u - 30) + 'px;left:' + Math.round(st.x) + 'px;max-width:' + Math.min(420, st.w - 32) + 'px'; }   /* on the ground, under the scene */

  function rest() { if (!st) return; var on = seen && !document.hidden && !still(); st.box.classList.toggle('rest', !on); st.cars.forEach(function (e) { if (e._p) { try { if (on) e._p.play(); else e._p.pause(); } catch (x) {} } }); }

  /* SET IT OFF: the tap on the open ground */
  function show() { if (!st || busy) return; var d = st.d, fx = st.box.querySelector('.wl-fx'); play(d.snd); if (still() || !fx.animate) return; busy = 1; var at = d.lights ? 1150 : 0;
    if (d.lights) { var l = el('wl-lamps', '<i></i><i></i><i></i><i></i><i></i>'); fx.appendChild(l); setTimeout(function () { l.classList.add('go'); }, 1150); setTimeout(function () { l.remove(); }, 1900); }
    setTimeout(function () { if (!st) { busy = 0; return; } st.box.classList.add('go');
      st.cars.forEach(function (e, i) { e.firstChild.animate([{ translate: '0 0' }, { translate: '-12px 0', offset: .1 }, { translate: (st.w * (.2 + (i % 3) * .1)) + 'px 0', offset: .5 }, { translate: '0 0' }], { duration: 2300, delay: i * 90, easing: 'ease-in-out' }); });
      if (d.shake) st.box.animate([0, 5, -4, 4, -3, 2, 0].map(function (y) { return { transform: 'translate3d(0,' + y + 'px,0)' }; }), { duration: 620, delay: 300 });
      /* everything already moving surges, and settles */
      if (st.box.getAnimations) { var A = st.box.getAnimations({ subtree: true }).filter(function (a) { return a.playbackRate === 1 && a.effect && a.effect.getComputedTiming().iterations === Infinity; }); A.forEach(function (a) { a.updatePlaybackRate(d.lights ? 2 : 3); }); setTimeout(function () { A.forEach(function (a) { try { a.updatePlaybackRate(1); } catch (x) {} }); }, 2100); }
      if (d.flash) fx.appendChild(gone(el('wl-flash'), 700)); if (d.slash) fx.appendChild(gone(el('wl-slash'), 700));
      if (d.go) d.go(st.P); setTimeout(function () { busy = 0; if (st) st.box.classList.remove('go'); }, 2500); }, at); }
  function gone(e, ms) { setTimeout(function () { e.remove(); }, ms); return e; }
  function play(f) { try { if (state.sound === false || !window.SB_VOL || SB_VOL.fx() <= 0) return; /* ONE player, kept: a phone that let it sound at a tap lets it sound again without one, and a world just put on shows itself 0.9 s after the tap */
    var u = 'app-art/' + f + '.mp3' + V; if (snd) { snd.pause(); snd.src = u; } else snd = new Audio(u); snd.volume = Math.min(1, SB_VOL.fx() * .5); SB_VOL.duck(1600); var p = snd.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }

  /* called after every redraw of the page (a watcher on #root), so app3 has nothing to remember */
  function sync() { try { var c = kid(), on = !!(c && state.screen === 'app' && state.nav === 'simple' && !state.sFind && document.querySelector('.wl-gap')), w = W[state.theme] ? state.theme : 'spellbound', put = last && last !== w && !!c, look = state.mode === 'dusk' ? 'dusk' : 'light';
    last = c ? w : '';
    if (!on) { if (st) drop(); if (say) say.classList.remove('on'); if (put) play(W[w].snd); return; }
    var k = [w, look, state.activeIdx, still()].join('|'); if (k !== key) { build(c, w, look); key = k; rest(); if (put) setTimeout(show, 900); }   /* a world just put on shows what it does */
    else if (fit()) { draw(c); rest(); } else if (cast.length < here(today(c))) fill(c);
    past(); } catch (e) { if (window.console) console.warn('worlds-live', e); } }
  function past() { if (st) document.documentElement.classList.toggle('wl-past', scrollY > 20); }
  var t = 0; addEventListener('resize', function () { clearTimeout(t); t = setTimeout(sync, 120); }); addEventListener('scroll', past, { passive: true }); document.addEventListener('visibilitychange', rest);
  new MutationObserver(sync).observe(document.getElementById('root'), { childList: true });
  window.SB_WLIVE = { show: show, sync: sync, worlds: W, steps: STEPS, here: here, today: today, get stage() { return st; }, get cast() { return cast; } };
  sync();
})();
