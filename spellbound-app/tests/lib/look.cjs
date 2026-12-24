/* THE GAMES' ONE LOOK (saga2.css "THE LOOK", CLAUDE.md "The games' one look"): what a stage wears, read from the page.
     const L = require('./lib/look.cjs');
     const s = await L.read(pg);                    // {look, g, comb, plate, state}
     ok(L.fits(s, 'anl', 'dusk'), 'the stage wears its own colour for dusk (' + L.say(s) + ')');
   It took the place of "the painted plate for this look is the one drawn" when the grounds went from a painting to one bright colour
   (24 Dec 2026). It holds as much: the right look for the game, the right colour for the mode, the honeycomb over it, and no painting
   left behind. A round's end and a right answer have a ground of their own. */
const G = { light: { gym: '#B9E04A', anl: '#A996FF', end: '#FFC233', right: '#8BE04E' }, dusk: { gym: '#38480F', anl: '#3B2F78', end: '#5A420A', right: '#2C5A17' } };
const read = (pg) => pg.evaluate(() => { const st = document.querySelector('.sb-stage'); if (!st) return null; const cs = getComputedStyle(st), bg = cs.backgroundImage;
  return { look: st.getAttribute('data-look') || '', g: cs.getPropertyValue('--g').trim().toUpperCase(), comb: /svg/.test(bg) && /radial-gradient/.test(bg), plate: (bg.match(/stage\/[^)'"]+/) || [''])[0],
    state: st.classList.contains('sg-end') ? 'end' : st.classList.contains('is-right') ? 'right' : '' }; });
const fits = (s, look, mode) => !!s && s.look === look && s.g === G[mode === 'dusk' ? 'dusk' : 'light'][s.state || look] && s.comb && !s.plate;
const say = (s) => s ? `${s.look || 'no look'} ${s.g}${s.state ? ' ' + s.state : ''}${s.comb ? '' : ', no honeycomb'}${s.plate ? ', still ' + s.plate : ''}` : 'no stage';
module.exports = { read, fits, say };
