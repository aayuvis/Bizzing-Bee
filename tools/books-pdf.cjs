/* books-pdf.cjs — the Bizzing Bee books as print-size PDFs, one a volume.

   node tools/books-pdf.cjs <out folder> [book-01 book-02 …]      (no names: every volume)

   Each volume is an HTML file of fixed 8.5 × 11 in pages (books/book-*.html). This prints it with the page size it asks for,
   its backgrounds and its own fonts embedded, waits for every picture and font first, and FAILS on a volume whose PDF
   has more or fewer sheets than the HTML has pages, or a picture that did not load. The HTML is the source: books/mkbooks.js
   cannot rebuild it today (it stops in comicOpener). NEITHER IS IN THIS REPO, which is public: unpack the "Book source" zips
   from the owner's private Drive folder over books/ first (git ignores them there). */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..'), out = process.argv[2];
if (!out) { console.error('usage: node tools/books-pdf.cjs <out folder> [volume …]'); process.exit(1); }
const all = fs.readdirSync(path.join(ROOT, 'books')).filter((f) => /^book-.*\.html$/.test(f)).map((f) => f.slice(0, -5)).sort(), want = process.argv.length > 3 ? process.argv.slice(3) : all;
if (!all.length) { console.error('no books/book-*.html here: unpack the "Book source" zips from the private Drive folder first'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
(async () => {
  const srv = await require('../tests/lib/serve.cjs').serve(ROOT), b = await chromium.launch({ executablePath: process.env.SB_CHROME || '/opt/pw-browsers/chromium' }); let bad = 0;
  for (const v of want) { const pg = await b.newPage(); await pg.goto(srv.url + 'books/' + v + '.html', { waitUntil: 'load', timeout: 120000 });
    const s = await pg.evaluate(async () => { document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); await document.fonts.ready; const I = [...document.images]; await Promise.all(I.map((i) => i.decode().catch(() => 0)));
      /* a CSS filter on a full-page ground makes the printer store that whole page as a bitmap (Lines Worth Keeping: 140 MB): put the
         filter into the picture itself, at the picture's own size, and drop it from the page */
      const baked = {}; for (const i of I) { const f = getComputedStyle(i).filter; if (!f || f === 'none' || /drop-shadow/.test(f) || !i.naturalWidth) continue; const k = i.src + f;
        if (!baked[k]) { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d'); g.filter = f; g.drawImage(i, 0, 0); baked[k] = c.toDataURL('image/jpeg', .93); } i.src = baked[k]; i.style.filter = 'none'; await i.decode().catch(() => 0); }
      return { title: document.title, pages: document.querySelectorAll('.page,.pg').length, lost: I.filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')) }; });
    const file = path.join(out, v + '.pdf'); await pg.pdf({ path: file, preferCSSPageSize: true, printBackground: true, timeout: 300000 }); await pg.close();
    const info = execFileSync('pdfinfo', [file]).toString(), n = +(/Pages:\s+(\d+)/.exec(info) || [])[1], size = (/Page size:\s+(.*)/.exec(info) || [])[1], ok = n === s.pages && !s.lost.length && /^612 x 792/.test(size); if (!ok) bad++;
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${v}  ${n} sheets of ${s.pages}  ${size}  ${(fs.statSync(file).size / 1048576).toFixed(1)} MB  ${s.title}${s.lost.length ? '  LOST ' + s.lost.slice(0, 3).join(' ') : ''}`); }
  await b.close(); srv.close && srv.close(); process.exit(bad ? 1 : 0);
})();
