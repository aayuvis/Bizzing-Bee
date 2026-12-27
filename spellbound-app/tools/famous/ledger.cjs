/* tools/famous/lines.tsv, read: one row, one line, its words as [headword, the form the line prints]. */
'use strict';
const fs = require('fs'), path = require('path');
module.exports = (root) => fs.readFileSync(path.join(root, 'tools', 'famous', 'lines.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').slice(1).map((l) => {
  const [words, line, source, who, work, year, kind, piece, note] = l.split('\t');
  return { words: words.split(',').map((x) => { const [w, f] = x.split(':'); return [w, f || w]; }), line, source, who, work, year, kind, piece: piece || '', note: note || '' };
});
