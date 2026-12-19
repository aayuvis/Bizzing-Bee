#!/usr/bin/env node
/* audit.cjs — checks every served word against tools/word-review/RULES.md (the AUTO rules).

   node tools/word-review/audit.cjs            counts per rule, and tools/word-review/audit.tsv
   node tools/word-review/audit.cjs --rule D1  also print every word that breaks D1

   Reads the corpus exactly as the page does (tools/feed-corpus.cjs: words-data, words-extra, words-patch, the boot
   sentences, words-data-2, words-lore). Changes nothing. The MW and READ rules are not here: they need the benchmark
   sample or a reader (RULES.md says which is which). */
'use strict';
const fs = require('fs'), path = require('path');
const APP = path.resolve(__dirname, '..', '..');
const C = require(path.join(APP, 'tools', 'feed-corpus.cjs')).load();
const D = C.DATA, LORE = C.LORE || {};
const lc = s => String(s == null ? '' : s).toLowerCase();
const toks = s => (lc(s).replace(/[‘’]/g, "'").match(/[a-z]+(?:'[a-z]+)?/g) || []).map(t => t.replace(/'s$/, ''));
const out = [];   /* [word, rule, sev, detail] */
const SEV = {};
const flag = (w, rule, sev, detail) => { out.push([w, rule, sev, String(detail || '').replace(/[\t\n]/g, ' ').slice(0, 160)]); SEV[rule] = sev; };

const ALL = new Set(D.map(e => lc(e.w)));
const BYW = new Map(D.map(e => [lc(e.w), e]));
const sentOf = e => { const r = C.WORD && C.WORD[e.w]; const s = (r && r.s) || e.s; return typeof s === 'string' ? s : ''; };

/* ---- the headword's own family: the word, its regular inflections, the base it inflects, and its stem ---- */
const SUF = ['ically', 'ations', 'ation', 'itions', 'ition', 'nesses', 'ness', 'ments', 'ment', 'ities', 'ity', 'iously', 'ious', 'ously', 'ous',
  'fully', 'ful', 'lessly', 'less', 'ably', 'able', 'ibly', 'ible', 'ally', 'ings', 'ing', 'ied', 'ies', 'ed', 'ers', 'er', 'est', 'ly',
  'ism', 'isms', 'ists', 'ist', 'ive', 'ize', 'ise', 'ized', 'ised', 'ence', 'ance', 'ency', 'ancy', 'ent', 'ant', 'ical', 'ic', 'al', 'es', 's', 'y', 'e'];
function stem(w) {
  for (const s of SUF) if (w.length - s.length >= 4 && w.endsWith(s)) return w.slice(0, -s.length);
  return w;
}
const INFL = w => [w + 's', w + 'es', w + 'ed', w + 'd', w + 'ing', w + 'er', w + 'est', w + 'ly',
  w.replace(/y$/, 'ies'), w.replace(/y$/, 'ied'), w.replace(/e$/, 'ing'), w.replace(/([bdgklmnprt])$/, '$1$1ed'), w.replace(/([bdgklmnprt])$/, '$1$1ing')];
function selfUse(w, text) {
  if (!/^[a-z]+$/.test(w)) return null;
  const T = toks(text); const inf = new Set(INFL(w)); const st = stem(w);
  for (const t of T) {
    if (t === w) return ['D1', 'the word itself: "' + t + '"'];
    if (inf.has(t)) return ['D1', 'an inflection: "' + t + '"'];
    if (t.length >= 4 && INFL(t).includes(w)) return ['D1', 'its base: "' + t + '"'];
  }
  if (st.length >= 4) for (const t of T) {
    if (t.length < 4 || t === w) continue;
    const ts = stem(t);
    if (t.startsWith(st) || (ts.length >= 4 && ts === st) || (st.length >= 5 && t.includes(st)))
      return ['D1s', 'its stem "' + st + '" in "' + t + '"'];
  }
  for (const t of T) if (t.length >= 4 && t !== w && w.includes(t) && ALL.has(t) && !['able', 'ness', 'tion', 'ment', 'less', 'ship', 'ward', 'like'].includes(t))
    return ['D1b', 'a part of it: "' + t + '"'];
  return null;
}

/* ---- name shapes (W3/D6) and kid-safety (D7/S5) ---- */
const NAMEY = [/^[A-Z][a-z]+ (?:[A-Z]\.? )?[A-Z][a-z]+(?:,| who| was| is)\b/, /\(\s*\d{3,4}\s*[-–]\s*\d{2,4}\s*\)/,
  /^(?:a |an |the )?(?:huge |large |small |major |ancient )*(?:city|town|river|country|island|capital|province) (?:in|of|on) (?:the )?[A-Z]/];
const TAXON = /\bgenus\b|\b[A-Z][a-z]+idae\b|\bfamily [A-Z][a-z]+\b|\border [A-Z][a-z]+\b/;
const UNSAFE = /\b(?<!either |same |opposite |each |one |the other )(sex|sexual(?:ly)?|intercourse|genital(?:s|ia)?|penis|vagina|erotic|porn\w*|orgasm\w*|prostitut\w*|rape[ds]?|raping|masturbat\w*|nude|naked|brothel|fornicat\w*|incest|whore|semen|condom|testicle\w*|nipple\w*)\b/i;
const SENSE_LABEL = /^\(?(archaic|obsolete|dated|slang|informal|colloquial|vulgar|offensive|chiefly|british|us|baseball|cricket|law|legal|nautical|music|physics|chemistry|computing|mathematics|biology|medicine|heraldry|printing|theology|poetic|literary|dialect|regional|rare)\b[):,]/i;

/* ---- the respelling (P1–P3) ---- */
const ONSET_OK = new Set(['bl', 'br', 'ch', 'cl', 'cr', 'dr', 'dw', 'dj', 'fl', 'fr', 'gl', 'gr', 'gw', 'kl', 'kr', 'kw', 'kh', 'pl', 'pr', 'ph', 'sh', 'shr', 'sk', 'skr', 'skw', 'sl', 'sm', 'sn',
  'sp', 'spl', 'spr', 'st', 'str', 'sw', 'th', 'thr', 'thw', 'tr', 'tw', 'wh', 'zh', 'ts', 'sf', 'sv', 'shl', 'shm', 'shn', 'shw', 'vl', 'zw', 'hw', 'nw', 'ny', 'my', 'by', 'py', 'ky', 'gy', 'fy', 'vy', 'hy', 'ly', 'dy', 'ty', 'sy', 'zy', 'thy', 'ry', 'ny', 'chr', 'sch', 'scr', 'pn', 'ps', 'gn', 'kn', 'mn', 'pt', 'zl', 'dz', 'tz', 'tch', 'ty']);
const VOW = /[aeiou]/i;
function syls(p) { return String(p).split('-').filter(Boolean); }

/* ---- origin (O1/O2/R1) ---- */
const O_BAD = /^(uncertain|unknown|nah|scientific|scientific english|archaic english|american archaic|literary english|british|austrian|place name.*|west african|english \(calque.*|pidgin)$/i;
const O_TAG = [[/^(latin|late latin|modern latin|new latin)$/i, 'olatin'], [/^(old english|middle english|english|archaic english|american english|scots)$/i, 'ooldeng'],
  [/^(french|old french|middle french|anglo-norman|anglo-french)$/i, 'ofrench'], [/^(greek|modern greek|greek via modern latin)$/i, 'ogreek'],
  [/^(norse|old norse|icelandic|norwegian|danish|swedish|faroese|scandinavian)$/i, 'onordic'], [/^(spanish|portuguese|catalan|mirandese)$/i, 'oiberian'],
  [/^(arabic|hebrew|yiddish|aramaic|akkadian|phoenician|amharic)$/i, 'osemitic'], [/^(dutch|afrikaans|low german)$/i, 'odutch']];
const O_TAGS = new Set(['olatin', 'ooldeng', 'ofrench', 'ogreek', 'onordic', 'oiberian', 'osemitic', 'odutch', 'osouth', 'oeastasia', 'oslavic', 'opacific', 'oceltic', 'oturkic', 'oworld']);
const LANGS = ['Old English', 'Middle English', 'Old French', 'Anglo-French', 'Anglo-Norman', 'Old Norse', 'Latin', 'Greek', 'French', 'Italian', 'Spanish', 'Portuguese', 'German', 'Dutch', 'Arabic', 'Hebrew', 'Sanskrit', 'Hindi', 'Persian', 'Japanese', 'Chinese', 'Russian', 'Norse', 'Turkish', 'Malay'];
const fam = l => { for (const [re, t] of O_TAG) if (re.test(l)) return t; return lc(l); };

/* ---- the controlled vocabularies ---- */
const PS_OK = new Set(['noun', 'verb', 'adjective', 'adverb', 'pronoun', 'preposition', 'conjunction', 'interjection', 'plural noun', 'abbreviation', 'prefix', 'suffix']);
const NT_OK = /^(Primary|Junior|Senior|Open|Advanced|Mixed|Closed|North South Finals|[A-Z][a-z]+ origin)$/;
const THEME_IDS = new Set((() => { try { return (C.win.SB_THEMES || []).map(t => t.id); } catch (e) { return []; } })());

function lev(a, b) { if (Math.abs(a.length - b.length) > 3) return 9; const m = []; for (let i = 0; i <= a.length; i++) { m[i] = [i]; }
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length]; }

const seenW = new Map(), dCount = new Map(), sCount = new Map();
for (const e of D) { dCount.set(lc(e.d), (dCount.get(lc(e.d)) || 0) + 1); const s = sentOf(e); if (s) sCount.set(s, (sCount.get(s) || 0) + 1); }

for (const e of D) {
  const w = String(e.w || ''), W = lc(w), d = String(e.d || ''), s = sentOf(e), ps = lc(e.ps), p = String(e.p || ''), sy = String(e.sy || ''), m = lc(e.m);
  /* w */
  if (!/^[a-z]+(?:[-' ][a-z]+)*$/.test(w)) flag(w, 'W1', 'BLOCK', 'not lowercase a–z');
  if (seenW.has(W)) flag(w, 'W2', 'FIX', 'listed twice'); seenW.set(W, 1);
  if (NAMEY.some(r => r.test(d))) flag(w, 'W3', 'BLOCK', 'the meaning names a person or place: ' + d);
  for (const suf of ['s', 'es', 'ed', 'd', 'ing']) { const b = W.slice(0, -suf.length), B = W.endsWith(suf) && b.length >= 3 && BYW.get(b);
    if (B && (lc(B.d) === lc(d) || (s && sentOf(B) === s))) { flag(w, 'W4', 'FIX', 'a plain "' + suf + '" form of "' + b + '" with the same ' + (lc(B.d) === lc(d) ? 'meaning' : 'sentence')); break; } }
  /* d */
  const su = selfUse(W, d); if (su) flag(w, su[0], su[0] === 'D1b' ? 'FIX' : 'BLOCK', su[1] + ' — ' + d);
  if (SENSE_LABEL.test(d) || /\bused informally\b|\bintensifier/i.test(d)) flag(w, 'D2', 'BLOCK', 'a labelled or narrow sense: ' + d);
  if (ps === 'verb' && /^(a|an|the)\b/i.test(d)) flag(w, 'D3', 'FIX', 'a verb glossed as a thing: ' + d);
  if ((ps === 'noun' || ps === 'plural noun') && /^to\s/i.test(d)) flag(w, 'D3', 'FIX', 'a noun glossed as an action: ' + d);
  if (ps === 'adjective' && /^(to\s|a\s|an\s|the\s)/i.test(d)) flag(w, 'D3', 'FIX', 'an adjective glossed as a thing or action: ' + d);
  if (ps === 'adverb' && /^(a\s|an\s|the\s)/i.test(d)) flag(w, 'D3', 'FIX', 'an adverb glossed as a thing: ' + d);
  if (/;|\balso,|\be\.g\./i.test(d)) flag(w, 'D4', 'FIX', 'more than one meaning: ' + d);
  if (d.length > 100) flag(w, 'D5', 'STYLE', d.length + ' characters');
  if (TAXON.test(d)) flag(w, 'D6', 'BLOCK', 'a taxonomy gloss: ' + d);
  if (UNSAFE.test(d)) flag(w, 'D7', 'BLOCK', 'read for kid-safety: ' + d);
  if (/\s{2}|<|&[a-z]+;|^\s|\s$|[,;:]$/.test(d) || (d.match(/\(/g) || []).length !== (d.match(/\)/g) || []).length) flag(w, 'D8', 'STYLE', 'unclean text: ' + d);
  if (/^[A-Z]/.test(d) || /\.$/.test(d)) flag(w, 'D8c', 'STYLE', 'house style (lowercase start, no full stop)');
  if (dCount.get(lc(d)) >= 3) flag(w, 'D9', 'FIX', 'the same meaning as ' + (dCount.get(lc(d)) - 1) + ' other words: ' + d);
  if (m && toks(d).includes(m)) flag(w, 'X2', 'FIX', 'the meaning carries the misspelling "' + m + '"');
  /* ps */
  if (!PS_OK.has(ps)) flag(w, 'PS1', 'FIX', 'part of speech "' + e.ps + '"');
  /* s */
  if (!s) flag(w, 'S0', 'STYLE', 'no example sentence');
  else {
    const masked = /▁/.test(s);
    const has = masked || toks(s).some(t => t === W || INFL(W).includes(t) || (t.startsWith(W.slice(0, Math.max(4, W.length - 2))) && Math.abs(t.length - W.length) <= 3));
    if (!has && /^[a-z]+$/.test(W)) flag(w, 'S1', 'BLOCK', 'the sentence does not use the word: ' + s);
    const body = s.replace(/^["“'‘(]+/, '');
    const n = (s.match(/\S+/g) || []).length;
    if (!/^[A-Z0-9▁]/.test(body) || !/[.!?]["”'’)]*$/.test(s)) flag(w, 'S3', 'FIX', 'not a whole sentence: ' + s);
    else if (n < 6 || n > 28) flag(w, 'S3', 'FIX', n + ' words: ' + s);
    const names = s.slice(1).match(/(?:^|[^.!?"“]\s)([A-Z][a-z]+ [A-Z][a-z]+)\b/);
    if (names && !/\b(I|The|A|An|In|On|At|Mr|Mrs|Ms|Dr|St|New|Old|North|South|East|West|Great|Mount|Lake)\b/.test(names[1].split(' ')[0])) flag(w, 'S4', 'FIX', 'a full name or title: "' + names[1] + '" — ' + s);
    if (UNSAFE.test(s)) flag(w, 'S5', 'BLOCK', 'read for kid-safety: ' + s);
    if (sCount.get(s) > 1) flag(w, 'S7', 'FIX', 'the same sentence as ' + (sCount.get(s) - 1) + ' other words');
    if (m && toks(s).includes(m)) flag(w, 'S8', 'FIX', 'the sentence carries the misspelling "' + m + '"');
  }
  /* p */
  if (!p) flag(w, 'P1', 'FIX', 'no respelling');
  else {
    const S = syls(p), caps = S.filter(x => /[A-Z]/.test(x) && x === x.toUpperCase());
    if (!/^[A-Za-z']+(?:-[A-Za-z']+)*$/.test(p) || (S.length > 1 && caps.length !== 1) || (S.length === 1 && caps.length !== 1)) flag(w, 'P1', 'FIX', 'format: ' + p);
    if (/^[a-z.]+$/.test(lc(sy)) && lc(sy).replace(/\./g, '') === W.replace(/[-' ]/g, '')) {
      const ns = sy.split('.').length; if (Math.abs(ns - S.length) > 1) flag(w, 'P2', 'FIX', S.length + ' respelled syllables, ' + ns + ' in sy: ' + p + ' / ' + sy);
    }
    for (let i = 1; i < S.length; i++) { const on = (lc(S[i]).match(/^[^aeiou]+/) || [''])[0];
      if (on.length >= 2 && !ONSET_OK.has(on) && !(on.length === 2 && on[1] === 'y')) { flag(w, 'P3', 'FIX', 'syllable "' + S[i] + '" starts with "' + on + '": ' + p); break; } }
  }
  /* sy */
  if (!sy) flag(w, 'SY0', 'STYLE', 'no syllables');
  else {
    if (lc(sy).replace(/[.·]/g, '') !== W.replace(/[-' ]/g, '').replace(/[-']/g, '')) flag(w, 'SY1', 'FIX', 'not the spelling divided: ' + sy);
    else if (sy.split('.').some(x => !/[aeiouy]/i.test(x))) flag(w, 'SY2', 'FIX', 'a syllable without a vowel: ' + sy);
  }
  /* m */
  if (e.m != null) {
    if (m === W || !/^[a-z' -]+$/.test(m)) flag(w, 'M1', 'BLOCK', 'misspelling "' + e.m + '"');
    else if (ALL.has(m)) flag(w, 'M2', 'FIX', '"' + m + '" is itself a word in the list');
    else { const dd = lev(m, W); if (dd > 3) flag(w, 'M3', 'STYLE', '"' + m + '" is ' + dd + ' edits away'); }
  }
  /* o */
  if (e.o != null) {
    const o = String(e.o);
    if (!/^[A-Z]/.test(o) || O_BAD.test(o) || /[\/,+]|\bvia\b|\bfrom\b|\(/.test(o)) flag(w, 'O1', 'FIX', 'origin "' + o + '"');
    const want = fam(o), tags = (e.t || []).filter(t => O_TAGS.has(t));
    if (O_TAGS.has(want) && tags.length && !tags.includes(want)) flag(w, 'O2', 'FIX', 'origin "' + o + '" but tag ' + tags.join(','));
    if (tags.length > 1) flag(w, 'T2', 'FIX', 'two origin tags: ' + tags.join(','));
    const lore = LORE[W] || (e.r ? [e.r] : null);
    if (lore && lore[0]) { const r = String(lore[0]); const first = LANGS.map(l => [l, r.indexOf(l)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0];
      if (first && O_TAGS.has(want) && fam(first[0]) !== want && !r.includes(o)) flag(w, 'R1', 'FIX', 'origin "' + o + '" but the etymology starts from ' + first[0] + ': ' + r); }
  }
  /* numbers and tags */
  if (!(Number.isInteger(e.y) && e.y >= 1 && e.y <= 9)) flag(w, 'Y1', 'FIX', 'y = ' + e.y);
  if (!(Number.isInteger(e.bp) && e.bp >= 0 && e.bp <= 100)) flag(w, 'BP1', 'FIX', 'bp = ' + e.bp);
  if (e.nt != null && String(e.nt).split('|').map(x => x.trim()).some(x => !NT_OK.test(x))) flag(w, 'NT1', 'STYLE', 'nt "' + e.nt + '"');
  if (THEME_IDS.size) for (const t of e.t || []) if (!THEME_IDS.has(t) && !O_TAGS.has(t)) { flag(w, 'T2u', 'STYLE', 'tag "' + t + '" names no theme'); break; }
}

/* ---- report ---- */
const by = {}; for (const r of out) (by[r[1]] = by[r[1]] || []).push(r);
const order = Object.keys(by).sort((a, b) => ({ BLOCK: 0, FIX: 1, STYLE: 2 }[SEV[a]] - { BLOCK: 0, FIX: 1, STYLE: 2 }[SEV[b]]) || by[b].length - by[a].length);
const words = new Set(out.map(r => r[0])), blockW = new Set(out.filter(r => r[2] === 'BLOCK').map(r => r[0]));
console.log(`served words: ${D.length} · words with any finding: ${words.size} · with a BLOCK finding: ${blockW.size}`);
for (const k of order) console.log(`${k.padEnd(5)} ${SEV[k].padEnd(5)} ${String(by[k].length).padStart(6)}  e.g. ${by[k].slice(0, 2).map(r => r[0] + ': ' + r[3].slice(0, 70)).join('  |  ')}`);
const want = process.argv.indexOf('--rule'); if (want > 0) for (const r of by[process.argv[want + 1]] || []) console.log(r.join('\t'));
fs.writeFileSync(path.join(__dirname, 'audit.tsv'), 'word\trule\tsev\tdetail\n' + out.map(r => r.join('\t')).join('\n') + '\n');
