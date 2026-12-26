/* EVERY FAMOUS LINE AGAINST ITS SOURCE, WORD FOR WORD.

   A row of tools/famous/lines.tsv names a Project Gutenberg book by its number, or a piece of books/poem-chapters.js. This reads the
   text and looks for the line: the words must be there, in that order, with nothing left out except where the row prints "…".
   Capitals, accents, punctuation and stage directions in brackets are ignored. A line of Shakespeare must stand in the play the row names.

   The texts are not kept in the repo. Put them in a folder as pg<number>.txt (www.gutenberg.org/ebooks/<number>, plain text), then:
     node tools/famous/check.cjs <folder>      */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.env.SB_ROOT || path.resolve(__dirname, '..', '..'), dir = process.argv[2];
if (!dir) { console.log('usage: node tools/famous/check.cjs <folder of pg<number>.txt>'); process.exit(2); }
const W = {}; W.window = W; vm.createContext(W); vm.runInContext(fs.readFileSync(path.join(ROOT, 'books', 'poem-chapters.js'), 'utf8'), W);
const flat = (s) => ' ' + s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/_/g, '').replace(/\[(?!_?exit)[^\]]{0,200}\]/g, ' ').replace(/[’'‘]/g, '').replace(/[^a-z]+/g, ' ').trim() + ' ';
const PLAYS = { "ALL'S WELL THAT ENDS WELL": 'All’s Well That Ends Well', 'THE TRAGEDY OF ANTONY AND CLEOPATRA': 'Antony and Cleopatra', 'ANTONY AND CLEOPATRA': 'Antony and Cleopatra', 'AS YOU LIKE IT': 'As You Like It', 'THE COMEDY OF ERRORS': 'The Comedy of Errors',
  'THE TRAGEDY OF CORIOLANUS': 'Coriolanus', CYMBELINE: 'Cymbeline', 'THE TRAGEDY OF HAMLET, PRINCE OF DENMARK': 'Hamlet', 'THE FIRST PART OF KING HENRY THE FOURTH': 'Henry IV, Part 1', 'THE SECOND PART OF KING HENRY THE FOURTH': 'Henry IV, Part 2',
  'THE LIFE OF KING HENRY THE FIFTH': 'Henry V', 'THE FIRST PART OF HENRY THE SIXTH': 'Henry VI, Part 1', 'THE SECOND PART OF KING HENRY THE SIXTH': 'Henry VI, Part 2', 'THE THIRD PART OF KING HENRY THE SIXTH': 'Henry VI, Part 3', 'KING HENRY THE EIGHTH': 'Henry VIII',
  'THE LIFE AND DEATH OF KING JOHN': 'King John', 'THE TRAGEDY OF JULIUS CAESAR': 'Julius Caesar', 'THE TRAGEDY OF KING LEAR': 'King Lear', "LOVE'S LABOUR'S LOST": 'Love’s Labour’s Lost', 'THE TRAGEDY OF MACBETH': 'Macbeth', 'MEASURE FOR MEASURE': 'Measure for Measure',
  'THE MERCHANT OF VENICE': 'The Merchant of Venice', 'THE MERRY WIVES OF WINDSOR': 'The Merry Wives of Windsor', "A MIDSUMMER NIGHT'S DREAM": 'A Midsummer Night’s Dream', 'MUCH ADO ABOUT NOTHING': 'Much Ado About Nothing', 'THE TRAGEDY OF OTHELLO, THE MOOR OF VENICE': 'Othello',
  'PERICLES, PRINCE OF TYRE': 'Pericles', 'KING RICHARD THE SECOND': 'Richard II', 'KING RICHARD THE THIRD': 'Richard III', 'THE TRAGEDY OF ROMEO AND JULIET': 'Romeo and Juliet', 'THE TAMING OF THE SHREW': 'The Taming of the Shrew', 'THE TEMPEST': 'The Tempest', 'THE LIFE OF TIMON OF ATHENS': 'Timon of Athens',
  'THE TRAGEDY OF TITUS ANDRONICUS': 'Titus Andronicus', 'TROILUS AND CRESSIDA': 'Troilus and Cressida', 'TWELFTH NIGHT; OR, WHAT YOU WILL': 'Twelfth Night', 'THE TWO GENTLEMEN OF VERONA': 'The Two Gentlemen of Verona', 'THE TWO NOBLE KINSMEN': 'The Two Noble Kinsmen', "THE WINTER'S TALE": 'The Winter’s Tale', 'THE SONNETS': 'Sonnet' };
const file = (id) => fs.readFileSync(path.join(dir, 'pg' + id + '.txt'), 'utf8'), texts = {};
const text = (id) => texts[id] || (texts[id] = flat(file(id)));
let plays = null;
function play(name) { if (!plays) { plays = {}; let now = '', buf = []; const end = () => { if (now) plays[now] = (plays[now] || ' ') + flat(buf.join(' ')); buf = []; };
    for (const l of file(100).replace(/\r/g, '').split('\n')) { const u = l.trim().replace(/[’‘]/g, "'"); if (PLAYS[u]) { end(); now = PLAYS[u]; } else buf.push(l); } end(); }
  return Object.keys(plays).filter((k) => name === k || name.startsWith(k + ', the ') || (k === 'Sonnet' && /^Sonnet \d/.test(name))).map((k) => plays[k])[0] || ''; }
/* the parts between the "…", in order, each within 500 letters of the last */
const has = (t, parts) => { for (let from = 0; ;) { const i = t.indexOf(parts[0], from); if (i < 0) return false; let j = i + parts[0].length - 1, ok = true;
    for (let k = 1; k < parts.length && ok; k++) { const q = t.indexOf(parts[k], j); if (q < 0 || q - j > 500) ok = false; else j = q + parts[k].length - 1; } if (ok) return true; from = i + 1; } };
let bad = 0; const rows = require('./ledger.cjs')(ROOT);
for (const r of rows) { const parts = r.line.split('…').map(flat).filter((x) => x.trim()); let t = '', why = '';
  try { if (r.source[0] === '@') { const [ch, i] = r.source.slice(1).split('.'); t = flat(W.SB_POEMS[ch].pieces[+i].lines.join(' ')); } else t = r.source === '100' ? play(r.work) : text(r.source); } catch (e) { why = e.message; }
  if (!t || !has(t, parts)) { bad++; console.log('NOT THERE  ' + r.words.map((x) => x[0]).join(',') + ' | ' + r.line + ' | ' + r.source + ' ' + r.work + (why ? ' (' + why + ')' : '')); } }
console.log(rows.length - bad + ' of ' + rows.length + ' lines stand in their source, word for word'); process.exit(bad ? 1 : 0);
