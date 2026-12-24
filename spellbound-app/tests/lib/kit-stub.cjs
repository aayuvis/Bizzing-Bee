/* THE STAGE, FOR A SIMULATION WITH NO PAGE. mockbee.js draws nothing but the hive loader until the games' kit (SGUI, saga2.js) is in, and a
   node simulation never loads the kit: its checks ("the word is never on the screen", "the help is this lectern's") then read an empty hall,
   and two of the three files that do it passed that way (24 Dec 2026). This is the kit's stage in its plainest form: the same bands in the
   same order, every word a screen passes in, no pictures. `drawn(html)` is what a simulation asserts before it believes what it read. */
const stage = (o) => { const h = o.hud || {}; return `<section class="sb-stage ${o.cls || ''}" aria-label="${o.label || ''}"><div class="sg-st-hud">${h.left || ''}${h.center || ''}${h.right || ''}</div><div class="sg-st-play">${o.play || ''}</div><div class="sg-st-ctl">${o.controls || ''}</div></section>`; };
module.exports = { SGUI: { stage }, drawn: (html) => /class="sb-stage /.test(html || '') };
