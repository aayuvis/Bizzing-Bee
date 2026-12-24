/* @check
   EVERY FONT NAME IS A FONT THE APP SHIPS (23 Dec 2026). saga2.css asked for 'Hanken' in 41 rules and saga2.js in four
   drawings; the file the app ships is called 'Hanken Grotesk', so every game drew its small print in the device's Arial,
   and nothing said so: a browser that cannot find a family uses the next one.
   A quoted family in any stylesheet rule or canvas font of a shipped file is one fonts/fonts.css declares, or one of the
   device faces listed here (each only ever a fallback, or a hand of its own on a drawn letter).
   Proved by breaking (a scratch root, one file replaced): 'Hanken' back in one saga2.css rule → fails, naming the file;
   'Hanken' in one canvas font of saga2.js → fails.
   node tests/font-names.cjs   (SB_ROOT=<dir> for a scratch root) */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..');
let fails = 0; const ok = (b, m) => { console.log((b ? '  OK   ' : '  FAIL ') + m); if (!b) fails++; };
const DEVICE = /^(serif|sans-serif|monospace|cursive|inherit|verdana|tahoma|arial|helvetica( neue)?|georgia|menlo|consolas|courier new|segoe (ui|print|ui emoji)|roboto|times new roman|trebuchet ms|bradley hand|apple color emoji|noto color emoji)$/i;
const ships = new Set([...fs.readFileSync(path.join(ROOT, 'fonts/fonts.css'), 'utf8').matchAll(/font-family:'([^']+)'/g)].map((m) => m[1]));
ok(ships.has('Hanken Grotesk') && ships.size >= 5, `fonts/fonts.css declares its families (${[...ships].join(', ')})`);
const files = [...fs.readdirSync(ROOT).filter((f) => /\.(js|css|html)$/.test(f) && !/data|words|manifest/.test(f)), ...fs.readdirSync(path.join(ROOT, 'saga-art')).filter((f) => /\.js$/.test(f)).map((f) => 'saga-art/' + f)];
const bad = {}; let seen = 0;
const see = (f, name) => { seen++; if (!ships.has(name) && !DEVICE.test(name)) (bad[f] = bad[f] || new Set()).add(name); };
for (const f of files) { const s = fs.readFileSync(path.join(ROOT, f), 'utf8');
  /* a rule's or a style's font, and a canvas's: the quoted families in its list */
  for (const m of s.matchAll(/(?:\bfont(?:-family)?\s*:|\.font\s*=\s*['"`])([^;}\n]{0,160})/g)) for (const q of m[1].matchAll(/['"]([A-Z][A-Za-z0-9 ]{2,30})['"]\s*[,;'"`)]/g)) see(f, q[1]);
  /* a canvas font's bare family: ctx.font='800 11px Name,sans-serif' */
  for (const m of s.matchAll(/\.font\s*=\s*['"`][^'"`\n]*?px(?:\/[\d.]+)?\s+([A-Z][A-Za-z0-9 ]*?)\s*,/g)) see(f, m[1]); }
const list = Object.keys(bad).map((f) => f + ': ' + [...bad[f]].join(', '));
ok(seen > 60 && !list.length, `every font named in ${files.length} shipped files is one of them, or a device face (${seen} read)` + (list.length ? '\n         ' + list.join('\n         ') : ''));
console.log(fails ? `\n${fails} FAILED` : '\nall good'); process.exit(fails ? 1 : 0);
