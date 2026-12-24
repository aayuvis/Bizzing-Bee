/* fit.cjs — the simple layout's text measure (tests/simple-layout.cjs, tests/simple-walk.cjs; 23 Dec 2026).
   Owner: "Check the UI and see if text fits in the boxes". fitCheck, fontCheck and wordFit run IN THE PAGE (page.evaluate):
   every line of text inside the box it sits in, no word broken over two lines, no two texts on top of each other, every box
   inside its box, no page wider than the screen, every control 44px. Change a rule here and both tests answer for it. */
'use strict';

/* the easy-to-read font is Verdana, which a Linux machine does not carry; DejaVu Sans has the same widths to about 2% */
const EASY = "@font-face{font-family:Verdana;font-weight:400;src:local('DejaVu Sans')}@font-face{font-family:Verdana;font-weight:700 900;src:local('DejaVu Sans Bold')}";
/* every face and size the frame's own text is drawn in */
function fontCheck() { const fam = new Set(), small = [], caps = [];
  const tw = document.createTreeWalker(document.querySelector('.sbs'), NodeFilter.SHOW_TEXT, { acceptNode: (n) => (/\S/.test(n.nodeValue) ? 1 : 2) }); let n;
  while ((n = tw.nextNode())) { const e = n.parentElement; if (!e.getClientRects().length || e.closest('.sb-mdiff')) continue; const cs = getComputedStyle(e), t = n.nodeValue.trim().slice(0, 24);
    fam.add(cs.fontFamily.split(',')[0].replace(/["']/g, '')); if (parseFloat(cs.fontSize) < 13) small.push(t + ' ' + cs.fontSize); if (cs.textTransform === 'uppercase') caps.push(t); }
  const i = document.querySelector('.sbs .td-in'); if (i) fam.add(getComputedStyle(i).fontFamily.split(',')[0].replace(/["']/g, ''));
  return { fam: [...fam], small, caps, loaded: [...document.fonts].some((f) => /Hanken/.test(f.family) && f.status === 'loaded') }; }
/* the word in the box, against the box's own room */
function wordFit() { const e = document.querySelector('.sbs .td-in'), cs = getComputedStyle(e); return { over: e.scrollWidth - e.clientWidth, size: parseFloat(cs.fontSize) }; }

/* ------------------------------------------------------------------ the measure, run in the page */
function fitCheck() {
  const root = document.querySelector('.sbs'); if (!root) return { bad: ['no .sbs frame'], n: 0 };
  const bad = [], T = 1.01;
  const vw = document.documentElement.clientWidth;
  const label = (e) => { const c = typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/)[0] : e.tagName.toLowerCase();
    return c + ' "' + (e.innerText || e.value || e.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim().slice(0, 28) + '"'; };
  const shown = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
      if (cs.position === 'absolute' && cs.clip === 'rect(0px, 0px, 0px, 0px)') return false; /* the screen reader's own words, clipped to nothing on purpose */ } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const fixedish = (e) => { for (let x = e; x && x !== root; x = x.parentElement) { const p = getComputedStyle(x).position; if (p === 'fixed' || p === 'sticky') return true; } return false; };
  const isBox = (e) => { if (e === root) return true; const cs = getComputedStyle(e);
    if (/^(BUTTON|INPUT|SECTION|ASIDE|NAV|A)$/.test(e.tagName)) return true;
    const bg = cs.backgroundColor, img = cs.backgroundImage;
    return (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') || (img && img !== 'none') || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0
      || cs.overflowX !== 'visible' || cs.overflowY !== 'visible'; };
  const boxOf = (e) => { for (let x = e; x; x = x.parentElement) { if (isBox(x)) return x; if (x === root) return root; } return root; };
  const inside = (r, b) => r.left >= b.left - T && r.right <= b.right + T && r.top >= b.top - T && r.bottom <= b.bottom + T;
  /* the part of a line a scrolling area shows: what is scrolled out of it is on top of nothing */
  const scrolled = (e, r) => { let q = { ...r }; for (let x = e.parentElement; x && x !== root; x = x.parentElement) { if (!/auto|scroll/.test(getComputedStyle(x).overflowY)) continue; const b = x.getBoundingClientRect();
      q = { left: q.left, right: q.right, top: Math.max(q.top, b.top), bottom: Math.min(q.bottom, b.bottom) }; if (q.bottom - q.top < 0.5) return null; } return q; };
  const texts = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => /\S/.test(n.nodeValue) && n.parentElement && !/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) ? 1 : 2 });
  let n;
  while ((n = tw.nextNode())) {
    const el = n.parentElement; if (!shown(el)) continue;
    const box = boxOf(el), br = box.getBoundingClientRect();
    /* a text range is as tall as the font's whole ascent and descent, which a display face set at line-height .9 runs well
       past: the line it sits in is its nearest non-inline element, so each line is clipped to that VERTICALLY (horizontally a
       range is exact). Text overflowing its own element vertically is caught below, by the element's scroll size. */
    let blk = el; while (blk !== root && getComputedStyle(blk).display === 'inline') blk = blk.parentElement;
    const lb = blk.getBoundingClientRect();
    const rg = document.createRange(); rg.selectNodeContents(n);
    const lines = [...rg.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5)
      .map((r) => ({ left: r.left, right: r.right, top: Math.max(r.top, lb.top), bottom: Math.min(r.bottom, lb.bottom) })).filter((r) => r.bottom - r.top > 0.5);
    for (const r of lines) {
      if (!inside(r, br)) bad.push(`text "${n.nodeValue.trim().slice(0, 30)}" spills out of ${label(box)} (${Math.round(r.left)}–${Math.round(r.right)} × ${Math.round(r.top)}–${Math.round(r.bottom)} in ${Math.round(br.left)}–${Math.round(br.right)} × ${Math.round(br.top)}–${Math.round(br.bottom)})`);
      if (r.right > vw + T || r.left < -T) bad.push(`text "${n.nodeValue.trim().slice(0, 30)}" runs off the screen`);
      const seen = scrolled(el, r); if (seen) texts.push({ r: seen, n, fixed: fixedish(el) });
    }
    const re = /\S+/g; let m;
    while ((m = re.exec(n.nodeValue))) {
      const wr = document.createRange(); wr.setStart(n, m.index); wr.setEnd(n, m.index + m[0].length);
      const tops = [...new Set([...wr.getClientRects()].filter((r) => r.width > 0.5).map((r) => Math.round(r.top)))];
      if (tops.length > 1) { const word = m[0], at = word.replace(/[.,;:!?)]+$/, '');
        if (!/[-·/—–]/.test(at)) bad.push(`"${word}" is broken across two lines (in ${label(el)})`); }
    }
  }
  /* two pieces of text never sit on top of each other (a fixed bar over the page scrolled under it is not a clash) */
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j]; if (a.n === b.n || a.fixed !== b.fixed) continue;
    const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (w > 2 && h > 2) bad.push(`"${a.n.nodeValue.trim().slice(0, 20)}" and "${b.n.nodeValue.trim().slice(0, 20)}" overlap`);
  }
  /* no box clips its text, and no text box is taller or wider than what it was given */
  for (const e of root.querySelectorAll('*')) {
    if (!shown(e) || !/\S/.test(e.innerText || '')) continue; const cs = getComputedStyle(e);
    if (e.tagName === 'INPUT' || cs.display === 'inline') continue;
    const clips = cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
    if (clips && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1) && cs.overflowY !== 'auto' && cs.overflowY !== 'scroll' && cs.overflowX !== 'auto')
      bad.push(`${label(e)} clips its text (${e.scrollWidth}×${e.scrollHeight} in ${e.clientWidth}×${e.clientHeight})`);
    if (!clips && e.children.length === 0 && (e.scrollWidth > e.clientWidth + 1) && e.clientWidth > 0) bad.push(`${label(e)} is wider than its box (${e.scrollWidth} in ${e.clientWidth})`);
  }
  /* every box inside the box that holds it */
  for (const e of root.querySelectorAll('*')) {
    if (!isBox(e) || !shown(e) || fixedish(e)) continue;
    const p = e.parentElement && boxOf(e.parentElement); if (!p) continue;
    const r = e.getBoundingClientRect(), pr = p.getBoundingClientRect();
    if (!inside(r, pr)) bad.push(`${label(e)} sticks out of ${label(p)} (${Math.round(r.left)}–${Math.round(r.right)} in ${Math.round(pr.left)}–${Math.round(pr.right)})`);
  }
  /* controls a finger can land on */
  const z = parseFloat(getComputedStyle(document.getElementById('root')).zoom) || 1;
  for (const c of root.querySelectorAll('button,input,a[href],[data-act]')) {
    if (!shown(c) || c.parentElement.closest('button,a[href]')) continue; const r = c.getBoundingClientRect();
    if (r.width * z < 43.5 || r.height * z < 43.5) bad.push(`${label(c)} is ${Math.round(r.width * z)}×${Math.round(r.height * z)}px, under 44`);
  }
  const sw = Math.max(document.documentElement.scrollWidth, document.body.scrollWidth);
  if (sw > vw + 1) bad.push(`the page is ${sw}px wide on a ${vw}px screen`);
  return { bad: [...new Set(bad)], n: texts.length };
}

module.exports = { EASY, fontCheck, wordFit, fitCheck };
