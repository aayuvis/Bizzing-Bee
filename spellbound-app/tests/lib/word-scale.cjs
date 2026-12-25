/* THE PAGE'S OWN WORD SCALE, FOR A NODE SIMULATION — wordband.js and wordband-data.js run in a sandbox, never a copy of their numbers.
     const { SB_BAND, byStep, contest } = require('./lib/word-scale.cjs').load(root, records)
     SB_BAND     the real one (of, win, pick); give a child as {age} or {ageBand:'11-13'}
     byStep[n]   the records on step n that a bee can ask (a–z, a meaning), the ones a competition has asked first where there are sixty, as
                 app3's nwPool gives them for purpose 'contest'
     contest(seed) → a nextWords(child, n, {level, tier, filter}) on its OWN seeded generator, so a bee's own Math.random count stays the bee's
   The page's level windows, the page's climb (the trickier or gentler half, by word length here: SB_TRICK is app3's). */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
exports.load = function (root, records) {
  const W = { console }; W.window = W; vm.createContext(W);
  for (const f of ['wordband.js', 'wordband-data.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), W, { filename: f });
  const S = W.SB_BAND, by = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const w of records || []) if (w && w.w && w.d && w.d.length > 4 && /^[a-z]{3,}$/.test(w.w)) by[S.of(w)].push(w);
  for (const k in by) { const t = by[k].filter((w) => w.nt); if (t.length >= 60) by[k] = t; }
  const kid = (c) => ({ age: parseInt((c && c.ageBand) || '', 10) || (c && c.age) || 9 });
  const contest = (seed) => {
    let a = seed >>> 0; const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return (c, n, o) => { o = o || {}; const age = kid(c).age, lv = /^(auto|easy|medium|hard|champ)$/.test(o.level) ? o.level : age < 8 ? 'easy' : age < 11 ? 'medium' : 'hard', w = S.win(kid(c), lv, 0);
      const from = (lo, hi, min) => { let p = []; for (let s = lo; s <= hi; s++) p = p.concat(by[s]); if (typeof o.filter === 'function') p = p.filter(o.filter); return S.pick(kid(c), p, 0, { level: lv, tier: o.tier, min }); };
      let pool = o.word ? [].concat(...Object.values(by)).filter((x) => x.w === o.word) : from(w.lo, w.hi); if (!o.word && pool.length < 10) pool = from(1, Math.min(6, w.hi + 1), 10);   /* the door's own rule for a narrow ask */
      const out = [], seen = new Set(); let guard = 0;
      while (out.length < n && pool.length && guard++ < n * 30) { const x = pool[Math.floor(r() * pool.length)]; if (!seen.has(x.w)) { seen.add(x.w); out.push(x); } }
      return out; };
  };
  return { SB_BAND: S, byStep: by, contest };
};
