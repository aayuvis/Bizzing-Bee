"use strict";
/* famous.js — FAMOUS LINES: a real line somebody famous wrote or said, shown with the word it holds (26 Dec 2026).

   Owner: "I would remove the quote and poems segment but use them in reference to the words … explore how famous people used this
   word." So the page of quotations is gone and each line lives on the card of its word: "tryst" with the night India became free,
   "satchel" with the whining schoolboy. 561 lines, 725 words, every one checked word for word against its source (tools/famous/).

   NEVER WHILE A WORD IS ASKED. The line prints the word, so it stands only where the word itself is already on the screen: a word
   card, a study card once it is turned, the end of a round, a swipe card that asks nothing. A word with no line shows nothing.

   READ MORE opens the page of Lines Worth Keeping that prints the whole piece, for a child whose plan has the books (the plan the old
   page came with). For anyone else the line stands alone: no lock, no price. The way back is the card they came from (reader.js `at`).

   The lines are data (famous-lines.js, GENERATED); this file only draws them. Both land together, lazily (boot-lazy `famous`).
   app3.js `famHTML` / `famOne` are the doors. Guards: tests/famous-lines.cjs (the lines), tests/famous-cards.cjs (the screens). */
(function () {
  const D = window.SB_FAMOUS || { C: [], L: [], W: {} };
  const KIND = { speech: 'Heard in a famous speech', play: 'Heard in a famous play', poem: 'From a famous poem', book: 'From a famous book', letter: 'From a famous letter', document: 'From a famous document' };
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  /* letter for letter, so a place in the plain text is the same place in the line: "Rubáiyát" is as long as "rubaiyat" */
  const flat = (s) => s.replace(/[^\x00-\x7f]/g, (c) => { const d = c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); return d.length === 1 ? d : c; }).toLowerCase();
  function of(w) { const k = nkey(w || ''); if (!k || !own(D.W, k)) return null; const e = D.W[k], i = Array.isArray(e) ? e[0] : e, l = D.L[i], c = D.C[l[1]];
    return { w: k, i, form: Array.isArray(e) ? e[1] : k, line: l[0], who: c[0], work: c[1], year: c[2], kind: c[3], piece: l[2] || '', note: l[3] || '' }; }
  /* where the word stands in its line: [start, end). A whole word: "pledge" is not found in "pledged" */
  function at(line, form) { const m = new RegExp('(^|[^a-z])' + form.replace(/[^a-z]/g, '.') + '(?![a-z]|’(?!s\\b)[a-z])').exec(flat(line)); if (!m) return null;
    const s = m.index + m[1].length; return [s, s + form.length]; }
  const br = (s) => esc(s).replace(/ \/ /g, '<br>');
  const lineHTML = (x) => { const p = at(x.line, x.form); return p ? br(x.line.slice(0, p[0])) + '<b>' + esc(x.line.slice(p[0], p[1])) + '</b>' + br(x.line.slice(p[1])) : br(x.line); };
  /* the credit: a play's and a book's title leans, a poem's stands in quotation marks, "a speech in Paris" is plain */
  function credit(x) { const cut = x.work.indexOf(', '), t = cut > 0 ? x.work.slice(0, cut) : x.work, rest = cut > 0 ? x.work.slice(cut) : '', named = /^[A-Z0-9“‘]/.test(t);
    const work = !t ? '' : !named || /^Sonnet \d/.test(t) ? esc(t) : x.kind === 'play' || x.kind === 'book' ? '<i>' + esc(t) + '</i>' : x.kind === 'poem' ? '“' + esc(t.replace(/“|”/g, (q) => (q === '“' ? '‘' : '’'))) + '”' : esc(t);
    return '<b>' + esc(x.who) + '</b>' + (work ? ', ' + work + esc(rest) : '') + (x.year ? ', ' + esc(x.year) : ''); }
  const says = (x) => x.line.replace(/ \/ /g, ' ');
  /* a line's picture, for a swipe card: the piece's own painting in the book, or the place such lines are heard */
  const ART = { play: 'app-art/w-stage-r2.webp', speech: 'app-art/w-forum-r2.webp', document: 'app-art/w-forum-r3.webp', poem: 'app-art/w-library-r3.webp', letter: 'app-art/w-library-r2.webp', book: 'app-art/lib-quotes.webp' };
  const art = (x) => (x.piece && D.P && D.P[x.piece] ? 'reader-art/pp-' + D.P[x.piece] + '.webp' : ART[x.kind] || ART.book);
  function mayRead() { try { return !window.SB_ENT || SB_ENT.has('books'); } catch (e) { return false; } }
  function css() { if (document.getElementById('fam-css')) return; const s = document.createElement('style'); s.id = 'fam-css'; s.textContent = `
.fam{margin:14px 0 0;padding:14px 16px 13px;text-align:left;border-radius:14px;border:1px solid #D9BC7C;border-left:5px solid #C9922B;background:linear-gradient(160deg,#FBF3DF,#F3E4C4);color:#3A2E14;width:100%;box-sizing:border-box}
.fam p,.fam blockquote{margin:0;overflow-wrap:break-word}
.fam-k{display:flex;align-items:center;gap:7px;font-size:13px;line-height:1.3;font-weight:800;color:#6E4300}
.fam-k svg{flex:none}
.fam .fam-q{margin:8px 0 9px;font-family:Georgia,'Times New Roman',serif;font-size:18px;line-height:1.5;color:#2B210C;text-wrap:pretty}
.fam-q b{font-weight:800;color:#7A3300;background:rgba(224,160,40,.28);border-radius:4px;padding:0 3px;margin:0 -1px}
.fam-c{font-size:13.5px;line-height:1.45;color:#4C3B17}
.fam .fam-n{margin-top:7px;font-size:13.5px;line-height:1.5;color:#4C3B17}
.fam-more{display:inline-flex;align-items:center;gap:7px;min-height:44px;margin-top:9px;padding:9px 16px;border-radius:12px;border:1px solid #C9922B;background:rgba(255,255,255,.55);color:#5A3600;font-weight:800;font-size:14px;cursor:pointer;pointer-events:auto}
.fam-more:focus-visible{outline:3px solid #7A3300;outline-offset:2px}
:root[data-mode="dusk"] .fam{filter:brightness(.93)}`; document.head.appendChild(s); }
  function panel(x) { css(); return `<section class="fam" data-fam="${escA(x.w)}" aria-label="${escA(KIND[x.kind])}">
      <p class="fam-k">${iconSVG('quote', 17, 2.2)}<span>${KIND[x.kind]}</span></p>
      <blockquote class="fam-q">${lineHTML(x)}</blockquote>
      <p class="fam-c">${credit(x)}</p>${x.note ? `<p class="fam-n">${esc(x.note)}</p>` : ''}
      ${x.piece && mayRead() ? `<button class="fam-more" data-act="famMore" data-arg="${escA(x.w)}" aria-label="${escA('Read more of it in Lines Worth Keeping')}">${iconSVG('book', 17, 2.2)}<span>Read more</span></button>` : ''}
    </section>`; }
  /* the line of ONE of these words: another word each day, so the end of a round is not the same line twice running */
  function one(words) { const seen = new Set(), xs = (words || []).map((w) => of(typeof w === 'string' ? w : (w || {}).w)).filter((x) => x && !seen.has(x.i) && seen.add(x.i));
    return xs.length ? xs[Math.floor(Date.now() / 864e5) % xs.length] : null; }
  app.famMore = (w) => { const x = of(w); if (!x || !x.piece || !mayRead()) return; const [ch, i] = x.piece.split('.');
    lazyNeed('reader', () => { if (window.SB_READER) SB_READER.at('book-lines', ch, +i, x.w); }); };
  window.SB_FAM = { of, at, credit, line: lineHTML, says, art, KIND, words: () => Object.keys(D.W), html: (w) => { const x = of(w); return x ? panel(x) : ''; }, one: (ws) => { const x = one(ws); return x ? panel(x) : ''; } };
})();
