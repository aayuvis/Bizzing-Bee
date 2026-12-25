#!/usr/bin/env node
/* EVERY ATLAS STOP CLIMBS (owner, 24 Dec 2026: every feature that relies on word hardness on the new scale).

   A stop's words (trail-map-data.js) are one list in three parts, and a stop's sets are slices of that list in order
   (trail.js poolOf, setsOf): set 1 is the first slice, set 5 the last. The parts were cut on 6 Sep 2026 by the old
   trickiness-and-rarity score, so on the six steps (wordband.js) 27 of 127 stops had a set harder than the one after it.
   This puts each stop's own words in step order: the same words, the same sizes for the three parts, and the curator's
   order kept inside a step (his first words are the ones the stop teaches best). It adds and drops nothing.

     node tools/wordband/laps.cjs          rewrite trail-map-data.js
     node tools/wordband/laps.cjs --check  exit 1 if a stop's list does not climb
   Run it after tools/wordband/build.cjs changes a step; then the rebuild order in STEPS.md. Guard: tests/word-band.cjs. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const APP = path.resolve(__dirname, '..', '..'), FILE = path.join(APP, 'trail-map-data.js');
const win = {}; win.window = win; const ctx = vm.createContext(win);
for (const f of ['wordband.js', 'wordband-data.js', 'trail-map-data.js']) vm.runInContext(fs.readFileSync(path.join(APP, f), 'utf8'), ctx, { filename: f });
const B = win.SB_BAND, MAP = JSON.parse(JSON.stringify(win.SB_TRAIL_MAP));
let moved = 0;
for (const id of Object.keys(MAP)) {
  const p = MAP[id], n = ['1', '2', '3'].map((k) => (p[k] || []).length), all = [].concat(p[1] || [], p[2] || [], p[3] || []);
  const s = all.map((w, i) => [B.of(w), i, w]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]);
  if (s.join() === all.join()) continue; moved++;
  let i = 0; ['1', '2', '3'].forEach((k, j) => { if (p[k]) p[k] = s.slice(i, i += n[j]); });
}
if (process.argv.includes('--check')) { console.log(moved ? moved + ' stops out of step order' : 'every stop climbs'); process.exit(moved ? 1 : 0); }
const src = fs.readFileSync(FILE, 'utf8'), at = src.indexOf('window.SB_TRAIL_MAP='), end = src.lastIndexOf('}') + 1;
if (at < 0 || end <= at) throw new Error('laps: no SB_TRAIL_MAP in trail-map-data.js');
fs.writeFileSync(FILE, src.slice(0, at) + 'window.SB_TRAIL_MAP=' + JSON.stringify(MAP) + src.slice(end));
console.log(moved + ' stops put in step order');
