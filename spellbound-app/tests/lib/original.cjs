/* A TEST OF THE ORIGINAL LAYOUT (23 Dec 2026). The five-tab layout is what every device opens now (app3.js `state.simple`,
   tests/new-default.cjs); the one before it is kept behind Settings → Grown-ups → "Original layout" and #/original, and it
   still has to work. A test whose subject IS that layout — its top bar, Home, its tabs, a pill back to one of them — says so
   with ONE line at the top:   require('./lib/original.cjs');
   Every page it opens then starts with window.SB_LAYOUT = 'original', the same line a build of the archived app would carry.
   A choice already on the device (sb_simple) still wins, and nothing else changes: the same files, routes and records.
   Do NOT add it to make a red test green: a game, a drill, a lesson, the Shop, the Atlas, the Parent Zone are the same screens in
   both, and their tests run in the layout a child has. */
'use strict';
const pw = require('playwright');
const mark = () => { window.SB_LAYOUT = 'original'; };
if (!pw.chromium.__original) {
  pw.chromium.__original = true;
  const { launch, launchPersistentContext } = pw.chromium;
  pw.chromium.launch = async function (...a) {
    const b = await launch.apply(this, a), nc = b.newContext.bind(b);
    b.newContext = async (...o) => { const c = await nc(...o); await c.addInitScript(mark); return c; };
    b.newPage = async (...o) => { const c = await b.newContext(...o), p = await c.newPage(); p.once('close', () => c.close().catch(() => {})); return p; };
    return b;
  };
  pw.chromium.launchPersistentContext = async function (...a) { const c = await launchPersistentContext.apply(this, a); await c.addInitScript(mark); return c; };
}
module.exports = {};
