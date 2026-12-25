/* formula.cjs — HOW A WORD GETS ITS STEP (1–6). The words' readings are tools/wordband/steps.tsv; the reasons are STEPS.md.

     step = cut(grade + spelling) at 3 · 5.5 · 8 · 10.5 · 13, one lower where the word is SPELLED AS IT SOUNDS (never below 2),
            then no higher than a SOURCED GRADE LIST allows

     grade     the school grade in which most children first know the word: a reader's answer (four fifths) with the model's (one fifth), or the
               model's alone where the word was not read
     spelling  −1.6 … +3.5 grades: how far the spelling strays from the sound, and the trap a reader named
     trap      0 as it sounds · 1 one ordinary choice · 2 a real trap · 3 several: the reader's, or the trap model's where the word was not read.
               Owner, 24 Dec 2026: "Omen is not hard". Knowing a word late does not make it hard to SPELL. The trap also decides what a level
               may ask of its step (wordband.js: Hard wants 1 or more, Champ 2 or more)
     rare      almost nobody meets it in print and no bee list asks it: from step 4 no level deals it, the Library keeps it ("there are too many words in
               champ level", the same day)
     lists     grade-map/grade-map.json, each document fetched and cited there: the words of an Atlas stop that England's statutory spelling lists
               name (Years 3–4 → step 2 at most, Years 5–6 → step 3) and the example words the Common Core names in a grade's standard
               (Grade 3 → 2, Grades 4–5 → 3, Grades 6–8 → 4). A list only ever LOWERS a step.

   tools/wordband/build.cjs writes wordband-data.js from this and tests/word-band.cjs holds the shipped file to it. */
'use strict';
const fs = require('fs'), path = require('path');
const CUT = [3, 5.5, 8, 10.5, 13], TOP = 6, RARE_FROM = 4;   /* a rare word a young child would know at once (hatpin) is still dealt */
const K = (s) => String(s || '').toLowerCase();
const cut = (x) => 1 + CUT.filter((q) => x >= q).length;

/* steps.tsv → word → { read, trap, grade, spell, hear, rare, line } (read and trap null where the word was not read; hear is the trap used) */
function ledger(app) {
  const p = path.join(app, 'tools', 'wordband', 'steps.tsv'), out = new Map(), bad = [];
  fs.readFileSync(p, 'utf8').split('\n').forEach((ln, i) => {
    if (!ln || ln[0] === '#') return;
    const v = ln.split('\t'), n = (x) => (x === '-' ? null : +x), r = { read: n(v[1]), trap: n(v[2]), grade: +v[3], spell: +v[4], hear: +v[5], rare: v[6] === 'r', line: i + 1 };
    if (v.length !== 7 || !/^[0-3]$/.test(v[5]) || !/^[r-]$/.test(v[6]) || (r.trap != null && r.trap !== r.hear) || v[0] !== K(v[0]) || out.has(v[0]) || !(r.grade >= 1 && r.grade <= 16) || !(r.spell >= -3 && r.spell <= 3.5)
      || (r.read != null && !(r.read >= 1 && r.read <= 16)) || (r.trap != null && ![0, 1, 2, 3].includes(r.trap))) { bad.push('line ' + (i + 1) + ' ' + ln.slice(0, 60)); return; }
    out.set(v[0], r);
  });
  if (bad.length) throw new Error('steps.tsv: ' + bad.length + ' bad rows — ' + bad.slice(0, 5).join(' · '));
  return out;
}

/* grade-map.json → word → {step, why, source}: the highest step a sourced list allows a word */
const stepForGrade = (g) => (g <= 3 ? 2 : g <= 5 ? 3 : 4);
function gradeAnchors(app) {
  const g = JSON.parse(fs.readFileSync(path.join(app, 'grade-map', 'grade-map.json'), 'utf8'));
  const src = Object.fromEntries((g.sources || []).map((s) => [s.id, s]));
  const out = new Map();
  const put = (w, step, why, source) => { w = K(w); const o = out.get(w); if (!o || step < o.step) out.set(w, { step, why, source }); };
  (g.regions || []).forEach((r) => (r.stops || []).forEach((st) => {
    const ev = st.word_evidence || {};
    (ev.uk_y3_4_statutory_list || []).forEach((w) => put(w, 2, 'England statutory spelling list, Years 3–4', 'uk-app1'));
    (ev.uk_y5_6_statutory_list || []).forEach((w) => put(w, 3, 'England statutory spelling list, Years 5–6', 'uk-app1'));
    (ev.ccss_example_words || []).forEach((x) => { const m = String(x).match(/^([a-z]+):L\.(\d)\./i); if (m) put(m[1], stepForGrade(+m[2]), 'Common Core L.' + m[2] + ' example word', 'ccss-l' + m[2]); });
  }));
  out.forEach((v) => { if (!src[v.source]) throw new Error('wordband: grade-map source ' + v.source + ' is not in grade-map.json sources'); });
  return out;
}
/* grade-map.json → act id → the least step of a child who has reached the region: 3 where its first mapped US grade is 6 or over, else 2; 0 where
   the map says "not mapped" (wordband.js child()) */
function atlasFloors(app) {
  const g = JSON.parse(fs.readFileSync(path.join(app, 'grade-map', 'grade-map.json'), 'utf8'));
  const out = {};
  (g.regions || []).forEach((r) => { const m = String((r.us && r.us.grade) || '').match(/^Grades? (\d)/); out[r.act] = m ? (+m[1] >= 6 ? 3 : 2) : 0; });
  return out;
}
/* a word's step, with what made it; null when steps.tsv has no row for it */
function score(w, ctx) {
  w = K(w); const r = ctx.rows.get(w); if (!r) return null;
  const at = Math.round((r.grade + r.spell) * 100) / 100, a = ctx.anchors.get(w) || null; let step = cut(at), rule = 'score';
  /* `mean`: the step by knowing the word, which is what an analogy asks — no spelling drop */
  const mean = a ? Math.min(step, a.step) : step;
  if (r.hear === 0 && step > 2) { step--; rule = 'as it sounds'; }
  if (a && a.step < step) { step = a.step; rule = 'grade list'; }
  return { w, band: step, mean, kind: r.rare && step >= RARE_FROM ? 3 : Math.min(2, r.hear), at, rule, anchor: a, read: r.read, trap: r.trap, grade: r.grade, spell: r.spell };
}
const context = (app) => ({ rows: ledger(app), anchors: gradeAnchors(app) });
module.exports = { CUT, TOP, cut, ledger, gradeAnchors, atlasFloors, score, context };
