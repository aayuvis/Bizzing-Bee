/* reader.js — the Bizzing Bee Library, read IN the app.
   The printed volumes are not public (owner, 24 Dec 2026: they come off the web before
   they go on sale), so nothing here opens a page outside the app. This file is the same
   library as living cards: tap a word for its full card
   with audio, pop a Try-it exercise, keep your own notes on every chapter, and
   the volume's mascot keeps you company. Content is NOT duplicated — 19 of the
   24 volumes render straight from the app's own data (SB_CONCEPTS,
   SB_ADV_CONCEPTS, SB_SOUTHASIA), and the rest load their authored chapter
   files (SB_EPONYMS / SB_ULTRA / SB_POEMS / SB_FIG / SB_CHAMPION) lazily.
   Its pictures (covers, chapter openers, poem plates) ship in reader-art/ (tools/art/reader-art.py); a missing cover just hides.
   `app` and the app3 helpers (esc, escA, say, flash, set, save, active,
   iconSVG, addCoins, advOn, devOn, nkey) are bare lexical globals — same
   contract trail.js uses. */
(function () {
  const app2 = app;
  const ART = 'reader-art/';

  /* world -> the ambience motif classes index.html already ships for the Atlas */
  const AMB = { meadow: ['bees', '#F0B429'], library: ['motes', '#E8D9A8'], forum: ['motes', '#EAD9B0'],
    stage: ['motes', '#FFF0C2'], strait: ['drift', '#BFE9FF'], engine: ['sparks', '#FFC46B'],
    junkyard: ['sparks', '#FFC46B'], origami: ['rise', '#FFD9A8'], elements: ['rain', '#BFD8FF'],
    greysea: ['drift', '#CFE6F2'], warfield: ['sparks', '#FFB86B'], vibe: ['motes', '#E8D9A8'],
    grandtrunk: ['drift', '#FFD9A8'], night: ['motes', '#C9B8E8'] };

  /* The volume plan mirrors mkbooks.js (that file stays the print authority).
     kind: con (SB_CONCEPTS by category) · adv (SB_ADV_CONCEPTS) · sa · epon ·
     ultra · poems · similes · quotes · quizbook */
  const VOLS = {
    'book-01': { n: 1, t: 'Lift-Off!', tag: 'Bee basics from first buzz to first trophy', a: '#FFC23D', av: 'honeypot', world: 'meadow', kind: 'con', re: /^Spelling Bee Basics$/ },
    'book-02': { n: 2, t: 'The Rulebook', tag: 'Spelling rules that hold up on stage', a: '#6C4FE0', av: 'waggle', world: 'library', kind: 'con', re: /Spelling Rules|Word Formation/ },
    'book-03': { n: 3, t: 'Latin Launchers', tag: 'Fifteen prefix families, thousands of words', a: '#E06A3C', av: 'bumble', world: 'forum', kind: 'con', re: /^Latin Prefixes$/ },
    'book-04': { n: 4, t: 'Greek Lightning', tag: 'Greek and number prefixes, endings included', a: '#2E8FB8', av: 'star', world: 'elements', kind: 'con', re: /Greek Prefixes|Number Prefixes|Greek Suffixes|Greek Medical/ },
    'book-05': { n: 5, t: 'Endings That Win', tag: 'Suffixes, strategy and championship closers', a: '#E8458C', av: 'diva', world: 'stage', kind: 'con', re: /Latin Suffixes|Latin & Old English Suffixes|Agent Suffixes|Advanced Vocabulary|Advanced Spelling Strategy|Championship Level/ },
    'book-06': { n: 6, t: 'Root Camp: Latin', tag: 'Eleven Latin root families, drilled', a: '#C08A3E', av: 'drone', world: 'engine', kind: 'con', re: /^Latin Root Families$/ },
    'book-07': { n: 7, t: 'Root Camp: Greek', tag: 'Ten Greek root families, drilled', a: '#13A892', av: 'clover', world: 'origami', kind: 'con', re: /^Greek Root Families$/ },
    'book-08': { n: 8, t: 'The World Tour', tag: 'French, Italian, Celtic — words that immigrated', a: '#3E63D6', av: 'nectar', world: 'strait', kind: 'con', re: /French Loanword|Italian Loanword|Loanword Language Groups/ },
    'book-09': { n: 9, t: 'Subject Sprints', tag: 'Science, music, law, food — words of everything', a: '#F0A93C', av: 'lumen', world: 'junkyard', kind: 'con', re: /^Subject-Area Vocabulary$/ },
    'book-10': { n: 10, t: 'Word Personalities', tag: 'Every word has a character. Meet them.', a: '#B14FC4', av: 'jester', world: 'vibe', kind: 'con', re: /^Personality Themes$/ },
    'book-11': { n: 11, t: 'The Playbook', tag: 'Bee-day procedure and deep orthography', a: '#D6353F', av: 'queenhive', world: 'warfield', kind: 'adv', adv: true, plan: 'proc+orth5' },
    'book-12': { n: 12, t: 'Schwa Country', tag: 'The vanishing vowel and its disguises', a: '#7E8AA0', av: 'blossom', world: 'greysea', kind: 'adv', adv: true, plan: 'orth5-12' },
    'book-13': { n: 13, t: 'Letters Behaving Badly', tag: 'Doubles, silents and sounds that lie', a: '#B8562F', av: 'propolis', world: 'junkyard', kind: 'adv', adv: true, plan: 'orth12+' },
    'book-14': { n: 14, t: 'The Grand Trunk Road', tag: 'South Asian words that became English', a: '#D97A1E', av: 'cobra', world: 'grandtrunk', kind: 'sa', adv: true },
    'book-15': { n: 15, t: 'Far-Flung Words', tag: 'Origins beyond the big four', a: '#0E8A78', av: 'mic', world: 'strait', kind: 'adv', adv: true, cat: /^Origins Beyond the Big Four$/ },
    'book-16': { n: 16, t: 'The Word Factory', tag: 'How English bolts words together', a: '#5B6BA8', av: 'maestro', world: 'engine', kind: 'adv', adv: true, cat: /^How Words Are Built$/ },
    'book-17': { n: 17, art: 'b19', t: 'Named After Someone', tag: 'Every word here was a person first', a: '#C2586B', av: 'goldlegend', world: 'forum', kind: 'epon', adv: true },
    'book-18': { n: 18, art: 'b20', t: "The Champion's Mind", tag: 'Getting words in, and getting them back fast', a: '#7C5CFF', av: 'encore', world: 'library', kind: 'ultra', half: 'mind', adv: true },
    'book-19': { n: 19, art: 'b21', t: "The Champion's Method", tag: 'Origin first, then the microphone', a: '#C8901B', av: 'goldlegend', world: 'warfield', kind: 'ultra', half: 'method', adv: true },
    'book-similes': { art: 'b17', t: 'As Busy as a Bee', tag: 'Every simile we know, and the idiom hall of fame', a: '#3DA85C', av: 'popcorn', world: 'meadow', kind: 'similes' },
    'book-champion': { art: 'b18', t: 'Say It Like a Champion', tag: 'A hundred true lines, who said them, and a word from each', a: '#7C3F9E', av: 'melody', world: 'stage', kind: 'quotes' },
    'book-lines': { art: 'bl', t: 'Lines Worth Keeping', tag: 'Poems, speeches and sonnets, printed whole', a: '#2E6FA8', av: 'melody', world: 'night', kind: 'poems' },
    'book-quiz': { art: 'bq', t: 'The Long Quiz', tag: 'Fifty rounds of general and speciality questions', a: '#C24E2E', av: 'jester', world: 'stage', kind: 'quizbook' }
  };

  /* a volume's accent as TEXT: mixed with the page's own ink, so honey reads on white and plum on dusk (13px labels were 1.6:1) */
  const ink = (v) => `color-mix(in srgb,${v.a} 42%,var(--text))`;
  const artOf = (slug) => VOLS[slug].art || ('b' + String(VOLS[slug].n).padStart(2, '0'));
  /* the same gate the Concepts library uses: the Advanced Pack (or testing unlock) */
  const locked = v => { if (!v.adv) return false;
    try { return !(state.devUnlock || advModeOn(active())); } catch (e) { return false; } };

  /* one word shape for the card overlay + chips, whatever the source called its fields */
  const wNorm = x => ({ w: x.w, d: x.d || x.def || '', s: x.s || x.ex || '', p: x.p || x.say || '', h: x.h || x.hook || '', o: x.o || '' });

  /* ---- chapters, per volume kind. Every chapter comes back as
     {title, sub, prose, cards:[{title,body}], words:[wNorm], extra} ---- */
  function chapters(slug) {
    const v = VOLS[slug]; const out = [];
    const shape = ch => ({ title: ch.title, sub: ch.category || '', prose: ch.concept || '', method: ch.method || '', cards: ch.cards || [], words: (ch.words || []).map(wNorm) });
    if (v.kind === 'con') ((window.SB_CONCEPTS && SB_CONCEPTS.chapters) || []).forEach(ch => { if (v.re.test(ch.category || '')) out.push(shape(ch)); });
    else if (v.kind === 'adv') {
      const chs = (window.SB_ADV_CONCEPTS && SB_ADV_CONCEPTS.chapters) || [];
      if (v.cat) chs.forEach(ch => { if (v.cat.test(ch.category || '')) out.push(shape(ch)); });
      else { const orth = chs.filter(ch => ch.category === 'Advanced Orthography');
        if (v.plan === 'proc+orth5') chs.filter(ch => ch.category === 'Championship Procedure').concat(orth.slice(0, 5)).forEach(ch => out.push(shape(ch)));
        else if (v.plan === 'orth5-12') orth.slice(5, 12).forEach(ch => out.push(shape(ch)));
        else orth.slice(12).forEach(ch => out.push(shape(ch))); }
    }
    else if (v.kind === 'sa') (window.SB_SOUTHASIA || []).forEach(ch => out.push(shape(ch)));
    else if (v.kind === 'epon') (window.SB_EPONYMS || []).forEach(ch => out.push(shape(ch)));
    else if (v.kind === 'ultra') (((window.SB_ULTRA || {})[v.half]) || []).forEach(ch => out.push(shape(ch)));
    else if (v.kind === 'poems') { const P = window.SB_POEMS || {};
      Object.keys(P).forEach(k => { const s = P[k]; if (s && s.pieces) out.push({ title: s.title || k, sub: s.blurb || '', pieces: s.pieces }); }); }
    else if (v.kind === 'similes') { const F = window.SB_FIG || {};
      /* the whole simile shelf, chaptered — a single "chapter" of 350 was a wall */
      const parts = (list, name, sub) => { for (let i = 0; i < list.length; i += 36)
        out.push({ title: name + (list.length > 36 ? ' · part ' + (i / 36 + 1) : ''), sub, figs: list.slice(i, i + 36) }); };
      if (F.similes) parts(F.similes.filter(x => x.kid !== false), 'The similes', 'as ___ as a ___ — pictures that stuck');
      if (F.idioms) { const id = F.idioms.filter(x => x.kid !== false).sort((a, b2) => (b2.freq || 0) - (a.freq || 0)).slice(0, 288);
        parts(id, 'The idiom hall of fame', 'phrases that stopped meaning their words'); } }
    else if (v.kind === 'quotes') (window.SB_CHAMPION || []).forEach(c => out.push({ title: c.t, sub: c.sub, quotes: c.quotes, words: c.quotes.map(q => ({ w: q.w, d: q.d, s: '', p: q.p, h: '', o: '' })) }));
    return out;
  }

  /* ---- per-child state ---- */
  const notes = () => { const c = active(); c.readerNotes = c.readerNotes || {}; return c.readerNotes; };
  const readSet = () => { const c = active(); c.readerRead = c.readerRead || {}; return c.readerRead; };
  const nKey = () => state.readerBook + ':' + state.readerCh;

  /* ---- actions ---- */
  /* the shelf: every volume that reads in the app, by its cover. The Long Quiz is a pencil-and-paper book, so it is not here. */
  app2.readerShelf = () => { set({ nav: 'reader', screen: 'app', readerFrom: null, readerBook: null, readerShelf: 1, readerCh: null, readerPg: 0, readerQuiz: null, wordCard: null });
    try { const sc = document.scrollingElement; if (sc) sc.scrollTop = 0; } catch (e) {} };
  app2.readerPick = slug => app2.readerOpen(slug, 1);
  /* ONE PAGE, FROM A WORD'S CARD (famous.js "Read more"): the piece is found by its chapter's key and its place in it, and the way back
     is the screen and the card the child came from, until they walk out of the page themselves. */
  app2.readerAt = (slug, key, i, word) => { const v = VOLS[slug]; if (!v || v.kind !== 'poems') return; const ks = Object.keys(window.SB_POEMS || {}).filter(k => SB_POEMS[k] && SB_POEMS[k].pieces), c = ks.indexOf(key);
    if (c < 0 || !SB_POEMS[key].pieces[i]) return; const from = { nav: state.nav, sTab: state.sTab, wordCard: state.wordCard || null, deckOpen: state.deckOpen || false, word: word || '' };
    app2.readerOpen(slug); set({ readerCh: c, readerPg: i + 1, readerFrom: from, deckOpen: false }); try { window.scrollTo(0, 0); } catch (e) {} };
  app2.readerReturn = () => { const f = state.readerFrom; if (!f) { app2.readerBack(); return; }
    set({ nav: f.nav, sTab: f.sTab, wordCard: f.wordCard, deckOpen: f.deckOpen, readerFrom: null, readerBook: null, readerCh: null, readerPg: 0 }); };
  app2.readerOpen = (slug, shelf) => { if (!VOLS[slug]) return;
    set({ nav: 'reader', screen: 'app', readerFrom: null, readerShelf: shelf === 1 ? 1 : 0, readerBook: slug, readerCh: null, readerPg: 0, readerQuiz: null, wordCard: null }); };
  app2.readerCh = i => set({ readerCh: i === '' || i == null ? null : +i, readerPg: 0, readerQuiz: null, readerFrom: null });
  /* page turns: one spread on screen at a time — Next past the last spread is Done */
  app2.readerPg = d => { const S = spreadsOf(chapters(state.readerBook)[state.readerCh]); const n = S.length;
    let p = state.readerPg || 0;
    if (d === 'next') { if (p + 1 >= n) { app2.readerDone(); return; } p++; }
    else if (d === 'prev') p = Math.max(0, p - 1);
    else p = Math.max(0, Math.min(n - 1, +d || 0));
    set({ readerPg: p, readerQuiz: null });
    try { const sc = document.scrollingElement; if (sc) sc.scrollTop = 0; } catch (e) {} };
  app2.readerBack = () => { if (state.readerQuiz) { set({ readerQuiz: null }); return; }
    if (state.readerFrom) { app2.readerReturn(); return; }
    if (state.readerCh != null) { set({ readerCh: null }); return; }
    if (state.readerBook && state.readerShelf) { app2.readerShelf(); return; }   // back to the shelf it was picked from
    set({ nav: 'explore', readerBook: null, readerShelf: 0 }); };
  app2.readerWord = i => { const chs = chapters(state.readerBook); const ch = chs[state.readerCh]; if (!ch) return;
    const w = (ch.words || [])[+i]; if (!w) return;
    set({ wordCard: w }); try { say(w.w); } catch (e) {} };
  /* arrow keys turn the pages (never while typing a note) */
  window.addEventListener('keydown', e => { try {
    if (state.nav !== 'reader' || state.readerCh == null || state.readerQuiz || state.wordCard) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const t2 = e.target; if (t2 && (t2.tagName === 'INPUT' || t2.tagName === 'TEXTAREA')) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); app2.readerPg('next'); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); app2.readerPg('prev'); }
    else if (e.key === 'Escape' && state.readerFrom && !e.defaultPrevented) { e.preventDefault(); app2.readerReturn(); }   /* a page opened from a word's card: back to the card */
  } catch (_) {} });
  /* a hard word under a piece: its card, from the library's record or, for a word the library does not hold, the book's own meaning */
  app2.readerSayHard = w => { try { say(String(w)); } catch (e) {}
    try { const idx = (typeof wordIndex === 'function' && wordIndex()) || {}; let rec = idx[nkey(String(w))] || (typeof wordDB === 'function' && wordDB().get(nkey(String(w))));
      if (!rec) { const ch = chapters(state.readerBook)[state.readerCh], p = ch && ch.pieces && ch.pieces[(state.readerPg || 0) - 1]; rec = p && (p.hard || []).find(x => x.w === w); }
      if (rec) { set({ wordCard: wNorm(rec) }); } } catch (e) {} };
  app2.readerNote = v => { notes()[nKey()] = String(v == null ? '' : v).slice(0, 2000); save(); };
  app2.readerDone = () => { const k = state.readerBook; const r = readSet(); r[k] = r[k] || {};
    r[k][state.readerCh] = 1; save();
    const total = chapters(k).length; const done = Object.keys(r[k]).length;
    if (done >= total) { try { sfx('win'); burstConfetti(120); } catch (e) {} flash('🏁 ' + VOLS[k].t + ' — read cover to cover!'); set({ readerCh: null }); }
    else if (state.readerCh + 1 < total) { try { sfx('correct'); burstConfetti(70); } catch (e) {} flash('📖 Chapter done — on you go!'); set({ readerCh: state.readerCh + 1, readerPg: 0, readerQuiz: null }); }
    else set({ readerCh: null, readerPg: 0 }); };
  /* Try it: four meaning→word questions from THIS chapter. A coin per correct,
     and — deliberately — no spelling-progress writes: reading is not drilling. */
  app2.readerTry = () => { const ch = chapters(state.readerBook)[state.readerCh]; if (!ch) return;
    const pool = (ch.words || []).filter(x => x.w && x.d);
    if (pool.length < 4) { flash('This chapter has too few words for a round'); return; }
    /* real shuffles (sample = Fisher-Yates): sort(()=>Math.random()-.5) is biased by position,
       which leaks an answer slot without any text giving it away (FIX-BEE D8) */
    const pick = sample(pool, 4);
    const qs = pick.map(w => { const seen = new Set([nkey(w.w)]);
      const wrong = sample(pool.filter(x => { const k = nkey(x.w); if (seen.has(k)) return false; seen.add(k); return true; }), 3);
      return { d: w.d, ok: w.w, opts: sample([w.w].concat(wrong.map(x => x.w))) }; });
    set({ readerQuiz: { qs, i: 0, right: 0, picked: null } }); };
  app2.readerAns = i => { const z = state.readerQuiz; if (!z || z.picked != null) return; const q = z.qs[z.i];
    z.picked = +i; const ok = q.opts[+i] === q.ok;
    if (ok) { z.right++; try { addCoins('answer'); sfx('correct'); } catch (e) {} } else { try { sfx('wrong'); say(q.ok); } catch (e) {} }
    /* right moves on; a miss holds until Next (FIX-BEE D3) */
    z.go = () => { const n = state.readerQuiz; if (n !== z) return; z.go = null;
      if (z.i + 1 < z.qs.length) { z.i++; z.picked = null; }
      else { z.over = true; if (z.right >= 3) { try { sfx('win'); burstConfetti(100); } catch (e) {} } }
      render(); };
    render(); if (ok) setTimeout(() => { if (z.go) z.go(); }, 900); };
  app2.readerNext = () => { const z = state.readerQuiz; if (z && z.go) z.go(); };
  app2.readerTryClose = () => set({ readerQuiz: null });

  /* ---- pieces of view ---- */
  const amb = v => { const a = AMB[v.world]; return a ? `<span class="atlas-amb amb-${a[0]}" style="--ac:${a[1]}" aria-hidden="true"></span>` : ''; };
  const mascot = (v, sz) => { try { return window.SB_AVATAR ? `<span class="w4-flutter" style="display:inline-block;width:${sz}px;height:${sz}px">${SB_AVATAR(v.av, sz)}</span>` : ''; } catch (e) { return ''; } };
  const chip = (w, i) => `<button data-act="readerWord" data-arg="${i}" title="Open the word card" style="display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;background:var(--chip);color:var(--accent);font-family:var(--mono);font-weight:800;font-size:12.5px">🔊 ${esc(w.w)}</button>`;

  function volHome(slug) {
    const v = VOLS[slug]; const chs = chapters(slug); const done = readSet()[slug] || {};
    const cover = `<img src="${ART}${artOf(slug)}-cover.webp" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'" style="width:100%;height:100%;object-fit:cover">`;
    const lockCard = locked(v) ? `<button data-act="openAdvanced" style="display:flex;align-items:center;gap:11px;width:100%;text-align:left;background:var(--surface2);border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin-bottom:12px">
        <span style="font-size:20px">🔒</span><span style="flex:1;font-size:13px;line-height:1.5">This volume reads with the <b>Advanced Pack</b>.</span>
        <span style="flex-shrink:0;padding:8px 14px;border-radius:999px;background:var(--accent);color:#fff;font-weight:800;font-size:12.5px">Unlock →</span></button>` : '';
    const toc = chs.map((ch, i) => `<button data-act="readerCh" data-arg="${i}" ${locked(v) ? 'disabled style="opacity:.45;pointer-events:none;' : 'style="'}display:flex;align-items:center;gap:11px;width:100%;text-align:left;background:var(--paper,var(--bg2));border:1px solid var(--line);border-radius:13px;padding:12px 14px">
        <span style="flex-shrink:0;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;font-family:var(--display);font-weight:800;font-size:13px;background:${done[i] ? 'var(--good)' : 'var(--surface2)'};color:${done[i] ? '#fff' : 'var(--muted)'}">${done[i] ? '✓' : i + 1}</span>
        <span style="min-width:0;flex:1"><span style="display:block;font-weight:800;font-size:13.5px;line-height:1.3">${esc(ch.title)}</span>
        ${ch.sub ? `<span style="display:block;font-size:11.5px;color:var(--muted);font-weight:600;margin-top:1px">${esc(ch.sub)}</span>` : ''}</span>
        ${notes()[slug + ':' + i] ? '<span title="You have a note here" style="flex-shrink:0">📝</span>' : ''}
        <span style="color:var(--accent);font-weight:800;flex-shrink:0">→</span></button>`).join('');
    return `<div style="max-width:720px;margin:0 auto;animation:sb-rise .3s ease both">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px">
        ${window.SB_BACK ? SB_BACK('readerBack', state.readerShelf ? 'Books' : 'Library') : '<button data-act="readerBack" style="font-weight:800;color:var(--muted)">← Library</button>'}</div>
      <div style="position:relative;border-radius:20px;overflow:hidden;border:1px solid var(--line);background:linear-gradient(150deg,${v.a},var(--ink,#241E33));min-height:190px;margin-bottom:14px">
        ${amb(v)}
        <div style="position:absolute;inset:0;opacity:.85">${cover}</div>
        <div style="position:relative;z-index:2;display:flex;align-items:flex-end;gap:13px;padding:70px 18px 14px;background:linear-gradient(180deg,transparent 20%,rgba(12,8,26,.82))">
          ${mascot(v, 52)}
          <div style="min-width:0;flex:1">
            ${v.n ? `<div style="font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.75)">Volume ${v.n}</div>` : '<div style="font-size:10.5px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.75)">Companion</div>'}
            <div style="font-family:var(--display);font-weight:800;font-size:23px;line-height:1.1;color:#fff">${esc(v.t)}</div>
            <div style="font-size:12.5px;color:rgba(255,255,255,.88);font-weight:600;margin-top:3px">${esc(v.tag)}</div>
          </div></div></div>
      ${lockCard}
      ${chs.length ? `<div style="display:flex;flex-direction:column;gap:8px">${toc}</div>`
        : v.kind === 'quizbook'
          ? `<div class="sb-card" style="padding:18px;text-align:center"><div style="font-size:34px;margin-bottom:6px">✏️</div>
             <p style="font-size:13.5px;line-height:1.6;color:var(--muted);max-width:34em;margin:0 auto 12px">The Long Quiz is made for <b>paper</b> and a pencil: fifty write-in rounds, crosswords and letter squares. For a quiz on the screen, play Word Lore.</p>
             <div style="display:flex;gap:9px;justify-content:center;flex-wrap:wrap"><button data-act="openLore" style="min-height:44px;padding:8px 16px;border-radius:999px;background:var(--accent);color:#fff;font-weight:800;font-size:13px">Open Word Lore</button></div></div>`
          : `<div class="sb-cn">This volume's chapters are still loading — one moment.</div>`}
    </div>`;
  }

  function tryOverlay() {
    const z = state.readerQuiz; if (!z) return '';
    const frame = inner => `<div style="position:fixed;inset:0;z-index:120;display:grid;place-items:center;padding:18px;background:rgba(14,10,26,.6)">
      <div style="width:min(430px,94vw);background:var(--bg2);border:1px solid var(--line);border-radius:20px;padding:22px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.45);animation:sb-rise .3s ease both">${inner}</div></div>`;
    if (z.over) return frame(`<div style="font-size:38px">${z.right >= 3 ? '🏆' : '💪'}</div>
      <h3 style="font-family:var(--display);font-weight:800;font-size:19px;margin:8px 0 4px">${z.right} of ${z.qs.length}</h3>
      <p style="font-size:13px;color:var(--muted);margin:0 0 14px">${z.right >= 3 ? 'You read like a champion.' : 'Read the words once more — they will come.'}</p>
      <button data-act="readerTryClose" style="padding:12px 22px;border-radius:13px;background:var(--accent);color:#fff;font-weight:800;font-size:14px">Back to the chapter</button>`);
    const q = z.qs[z.i];
    return frame(`<div style="font-size:11.5px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--muted)">Try it · ${z.i + 1} of ${z.qs.length}</div>
      <p style="font-size:14.5px;line-height:1.55;margin:9px 0 13px">${esc(maskTxt(q.d, q.ok))}</p>
      <div style="display:flex;flex-direction:column;gap:8px">${q.opts.map((o, i) => { const on = z.picked != null;
        const good = on && o === q.ok, bad = on && z.picked === i && !good;
        return `<button data-act="readerAns" data-arg="${i}" style="padding:12px;border-radius:12px;font-family:var(--mono);font-weight:800;font-size:14px;border:1.5px solid ${good ? 'var(--good)' : bad ? 'var(--bad)' : 'var(--line)'};background:${good ? 'color-mix(in srgb,var(--good) 15%,transparent)' : bad ? 'color-mix(in srgb,var(--bad) 12%,transparent)' : 'var(--surface2)'};color:var(--text)">${esc(o)}${good ? ' ✓' : bad ? ' ✗' : ''}</button>`; }).join('')}</div>
      ${z.picked != null && z.qs[z.i].opts[z.picked] !== q.ok ? `<div style="margin-top:10px;font-size:12.5px;font-weight:700;color:var(--muted)">Not this time — it's “${esc(q.ok)}”, lit in green.</div><button data-act="readerNext" style="margin-top:10px;padding:11px 22px;border-radius:12px;background:var(--accent);color:#fff;font-weight:800;font-size:14px">Next →</button>` : ''}
      <button data-act="readerTryClose" style="margin-top:12px;color:var(--muted);font-weight:700;font-size:12px;text-decoration:underline;text-underline-offset:2px">Close</button>`);
  }

  /* ---- SPREADS: a chapter is a sequence of pages, ONE on screen at a time.
     Play-tested verdict on the first cut: "boring... too many at a time... no
     visuals". So every spread leads with the world's own painted banner (the
     app-art/w-*.webp set the Atlas and the printed books share), content is
     capped per page, and the mascot rides along. ---- */
  const BANNERS = ['elements','engine','forum','grandtrunk','greysea','junkyard','library','meadow','origami','stage','strait','vibe','warfield'];
  const bWorld = v => BANNERS.indexOf(v.world) >= 0 ? v.world : (v.world === 'night' ? 'greysea' : 'stage');
  const pad2 = n => String(n).padStart(2, '0');
  /* the books' OWN plates: a painted opener per chapter (b01-ch03-opener.webp), a
     bespoke plate per poem (pp-<slug>.webp), the volume divider for the notes page.
     The companions have no chapter openers (they are not asked for): their chapters open on the world banner. So does
     any plate that does not come — never a hole. */
  const chArt = (slug, i) => VOLS[slug].n ? ART + artOf(slug) + '-ch' + pad2(i + 1) + '-opener.webp' : null;
  const ppArt = t => ART + 'pp-' + String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 44) + '.webp';
  const dvArt = slug => ART + artOf(slug) + '-divider.webp';
  const bnr = (v, i, tall, plate) => {
    const w = bWorld(v); const r = (i % 2) ? 3 : 2;
    const fall = `app-art/w-${w}-r${r}.webp`;
    return `<div style="position:relative;height:${tall ? (plate ? 210 : 172) : 96}px;overflow:hidden;flex:none">
      <img src="${plate || fall}" alt="" decoding="async" onerror="if(this.dataset.f){this.style.display='none'}else{this.dataset.f=1;this.src='${fall}'}"
        style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${plate ? '50% 30%' : ((i * 29) % 78 + 8) + '% ' + (28 + (i * 17) % 44) + '%'}">
      <span style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,10,26,.06) 34%,rgba(14,10,26,${tall ? '.6' : '.5'}))"></span>
    </div>`; };
  function spreadsOf(ch) {
    if (!ch) return [{ k: 'notes' }];
    const S = [{ k: 'open' }];
    if (ch.pieces) ch.pieces.forEach(p => S.push({ k: 'piece', p }));
    else if (ch.figs) { const F = ch.figs.slice(0, 72); for (let i = 0; i < F.length; i += 6) S.push({ k: 'figs', list: F.slice(i, i + 6) }); }
    else if (ch.quotes) { for (let i = 0; i < ch.quotes.length; i += 2) S.push({ k: 'quotes', from: i, list: ch.quotes.slice(i, i + 2) }); S.push({ k: 'words', from: 0, list: ch.words }); }
    else {
      (ch.cards || []).forEach(c2 => S.push({ k: 'card', c: c2 }));
      if (ch.method) S.push({ k: 'method' });
      const ws = ch.words || [];
      for (let i = 0; i < ws.length; i += 10) S.push({ k: 'words', from: i, list: ws.slice(i, i + 10) });
    }
    S.push({ k: 'notes' });
    return S;
  }
  function spreadBody(v, ch, sp, slug, i) {
    const H = (t) => `<div style="font-family:var(--display);font-weight:800;font-size:19px;line-height:1.2;margin-bottom:10px;color:${ink(v)}">${esc(t)}</div>`;
    if (sp.k === 'open') return `
      <div style="display:flex;align-items:flex-start;gap:14px">
        <div style="min-width:0;flex:1">
          ${ch.sub ? `<div style="font-size:11px;font-weight:800;letter-spacing:.11em;text-transform:uppercase;color:${ink(v)};margin-bottom:6px">${esc(ch.sub)}</div>` : ''}
          <div style="font-family:var(--display);font-weight:800;font-size:clamp(21px,4vw,26px);line-height:1.15;text-wrap:balance">${esc(ch.title)}</div>
        </div>${mascot(v, 62)}</div>
      ${ch.prose ? `<p style="font-size:15.5px;line-height:1.7;margin:14px 0 0">${esc(ch.prose)}</p>` : ''}
      ${ch.pieces ? `<p style="font-size:13px;color:var(--muted);font-weight:700;margin:14px 0 0">${ch.pieces.length} pieces — turn the page.</p>` : ''}
      ${(ch.words && ch.words.length) ? `<p style="font-size:13px;color:var(--muted);font-weight:700;margin:14px 0 0">${ch.words.length} words wait at the end of this chapter — tap any of them for the full card.</p>` : ''}`;
    if (sp.k === 'card') return H(sp.c.title || '') + `<p style="font-size:15.5px;line-height:1.75;margin:0">${esc(sp.c.body || '')}</p>`;
    if (sp.k === 'method') return H('The trick') + `<div class="rd-method" style="font-size:14.5px;line-height:1.7">${ch.method}</div>`;
    if (sp.k === 'words') return `
      <div style="display:flex;align-items:center;gap:9px;margin-bottom:12px">${H('Meet the words').replace('margin-bottom:10px', 'margin-bottom:0')}
        <button data-act="readerTry" style="margin-left:auto;flex:none;padding:9px 16px;border-radius:999px;background:${v.a};color:#fff;font-weight:800;font-size:12.5px;box-shadow:var(--edge)">⚡ Try it</button></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr));gap:8px">
        ${sp.list.map((w, k) => `<button data-act="readerWord" data-arg="${sp.from + k}" title="Open the word card" style="display:flex;align-items:center;gap:9px;text-align:left;padding:10px 12px;border-radius:12px;background:var(--surface2);border:1px solid var(--line)">
          <span style="flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:${v.a};color:#fff">${iconSVG('volume', 14)}</span>
          <span style="min-width:0"><span style="display:block;font-family:var(--mono);font-weight:800;font-size:13.5px;color:var(--text)">${esc(w.w)}</span>
          ${w.d ? `<span style="display:block;font-size:11.5px;color:var(--muted);line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical">${esc(w.d)}</span>` : ''}</span>
        </button>`).join('')}</div>`;
    if (sp.k === 'piece') { const p = sp.p; return `
      <div style="font-family:var(--display);font-weight:800;font-size:20px;line-height:1.2">${esc(p.t)}</div>
      <div style="font-size:12px;color:var(--muted);font-weight:700;margin:3px 0 12px">${esc(p.a || '')}${p.src ? ' · ' + esc(p.src) : ''}${p.y ? ' · ' + esc(p.y) : ''}</div>
      <div style="font-family:var(--display);font-size:15px;line-height:1.85;white-space:pre-wrap;border-left:3px solid ${v.a};padding-left:14px">${(p.lines || []).map(esc).join('\n')}</div>
      ${p.note ? `<div style="margin-top:12px;padding:11px 13px;border-radius:11px;background:var(--surface2);font-size:12.5px;line-height:1.6;color:var(--muted)">${esc(p.note)}</div>` : ''}
      ${(p.hard && p.hard.length) ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">${p.hard.map(x => `<button data-act="readerSayHard" data-arg="${escA(x.w)}" title="${escA(x.def || '')}" style="display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:7px 14px;border-radius:999px;background:var(--chip);color:var(--accent);font-family:var(--mono);font-weight:800;font-size:14px">${iconSVG('volume', 15)} ${esc(x.w)}</button>`).join('')}</div>` : ''}`; }
    if (sp.k === 'figs') return sp.list.map(x => `<div style="padding:11px 0;border-bottom:1px solid var(--line)">
        <button data-act="say" data-arg="${escA(x.p)}" style="font-family:var(--display);font-weight:800;font-size:16px;color:${ink(v)};text-align:left">🔊 ${esc(x.p)}</button>
        <div style="font-size:13.5px;line-height:1.55;margin-top:3px">${esc(x.m)}</div>
        ${x.os ? `<div style="font-size:12px;color:var(--muted);line-height:1.5;margin-top:4px">${esc(x.os)}</div>` : ''}
      </div>`).join('');
    /* a line, who said it, where it stands in print, what it means, and the one word of it to learn */
    if (sp.k === 'quotes') return sp.list.map((q, k) => `<div data-line="${escA(q.w)}" style="padding:${k ? 18 : 2}px 0 ${k ? 2 : 18}px;${k ? 'border-top:1px solid var(--line)' : ''}">
        <div style="font-family:var(--display);font-size:18px;line-height:1.5;white-space:pre-line">“${esc(q.q).replace(/ \/ /g, '\n')}”</div>
        <div style="font-size:14px;font-weight:800;color:var(--text);margin-top:9px">${esc(q.a)}<span style="display:block;color:var(--muted);font-weight:600;font-size:13px;line-height:1.45">${esc(q.who)}</span></div>
        <div style="font-size:13px;color:var(--muted);line-height:1.45;margin-top:3px">${esc(q.at)}, ${q.y}</div>
        <p style="font-size:14.5px;line-height:1.6;margin:10px 0 0">${esc(q.m)}</p>
        <button data-act="readerWord" data-arg="${sp.from + k}" style="display:inline-flex;align-items:center;gap:7px;min-height:44px;margin-top:10px;padding:7px 15px;border-radius:999px;background:var(--chip);color:var(--accent);font-weight:800;font-size:15px">${iconSVG('volume', 16)} ${esc(q.w)}</button>
      </div>`).join('');
    // notes
    const note = notes()[slug + ':' + i] || '';
    return H('📝 My notes') + `
      <p style="font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 10px">What do you want to remember from “${esc(ch.title)}”? Saved on this device, just for you.</p>
      <textarea data-inp="readerNote" data-fkey="readerNote" placeholder="Write it your way…" style="width:100%;min-height:110px;border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:11px 13px;font-size:14px;line-height:1.6;font-family:inherit;color:var(--text);resize:vertical">${esc(note)}</textarea>`;
  }
  function chView(slug) {
    const v = VOLS[slug]; const chs = chapters(slug); const i = Math.max(0, Math.min(chs.length - 1, state.readerCh || 0)); const ch = chs[i];
    if (!ch) return volHome(slug);
    const S = spreadsOf(ch); const p = Math.max(0, Math.min(S.length - 1, state.readerPg || 0)); const sp = S[p];
    const last = p + 1 >= S.length; const lastCh = i + 1 >= chs.length;
    const pgLabel = sp.k === 'open' ? 'the opener' : sp.k === 'notes' ? 'your page' : sp.k === 'words' ? 'the words' : sp.k === 'method' ? 'the trick' : '';
    /* which painting leads this page: the chapter's own opener plate, the poem's own
       plate, the volume divider on the notes page — the world banner otherwise */
    const plate = sp.k === 'open' ? chArt(slug, i) : sp.k === 'piece' ? ppArt(sp.p.t) : sp.k === 'notes' ? dvArt(slug) : null;
    return `<div style="max-width:680px;margin:0 auto;animation:sb-rise .3s ease both">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        ${state.readerFrom ? `<button data-act="readerReturn" style="display:inline-flex;align-items:center;gap:6px;min-height:44px;font-weight:800;font-size:14px;color:var(--accent)">← Back to ${state.readerFrom.word ? '“' + esc(state.readerFrom.word) + '”' : 'your word'}</button>` : `<button data-act="readerCh" data-arg="" style="display:inline-flex;align-items:center;gap:6px;font-weight:800;font-size:13px;color:var(--muted)">← ${esc(v.t)}</button>`}
        <span style="margin-left:auto;font-size:12px;font-weight:800;color:var(--muted)">Chapter ${i + 1} of ${chs.length}</span></div>
      ${/* the SAME card the practice deck wears — holo border, glow, glimmer, and the
            d-pad edge rails: ‹ page · page ›, ↑ back to the contents. The reader must
            render like the rest of the app, not like a website inside it. */''}
      <div class="coach-card" style="position:relative;overflow:hidden;padding:0;border-radius:24px;margin-bottom:12px;touch-action:pan-y;-webkit-user-select:none;user-select:none">
        <div class="coach-glimmer"></div>
        ${amb(v)}
        ${bnr(v, p * 7 + i, sp.k === 'open' || sp.k === 'piece', plate)}
        <button data-act="readerCh" data-arg="" title="Back to the contents (↑)" aria-label="Back to the contents" style="position:absolute;left:0;right:0;top:0;height:30px;z-index:4;display:flex;align-items:center;justify-content:center;gap:7px;border:0;background:linear-gradient(180deg,rgba(14,10,26,.42),transparent);color:#FFF6DE;font-size:9.5px;font-weight:800;letter-spacing:.09em">↑ CONTENTS</button>
        <button data-act="readerPg" data-arg="prev" ${p <= 0 ? 'disabled' : ''} title="Previous page (← key)" aria-label="Previous page" style="position:absolute;left:0;top:30px;bottom:0;width:32px;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;background:linear-gradient(90deg,color-mix(in srgb,var(--accent) ${p > 0 ? '20' : '7'}%,transparent),transparent);color:${p > 0 ? 'var(--accent)' : 'var(--muted)'};${p > 0 ? '' : 'opacity:.45'}"><span style="font-size:15px;font-weight:900">‹</span><span style="font-size:9px;font-weight:800;writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:.08em">PAGE</span></button>
        <button data-act="readerPg" data-arg="next" title="Next page (→ key)" aria-label="Next page" style="position:absolute;right:0;top:30px;bottom:0;width:32px;z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;background:linear-gradient(270deg,color-mix(in srgb,var(--good) 22%,transparent),transparent);color:var(--good)"><span style="font-size:15px;font-weight:900">›</span><span style="font-size:9px;font-weight:800;writing-mode:vertical-rl;letter-spacing:.08em">${last ? 'DONE' : 'PAGE'}</span></button>
        <div style="position:relative;z-index:2;padding:clamp(16px,3.5vw,24px) clamp(38px,6vw,46px) 54px">
          ${sp.k !== 'open' ? `<div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)"><span style="color:${ink(v)}">${esc(wordsClampT(ch.title, 38))}</span>${pgLabel ? `<span>· ${pgLabel}</span>` : ''}</div>` : ''}
          ${spreadBody(v, ch, sp, slug, i)}
        </div></div>
      <div style="display:flex;align-items:center;gap:11px;margin-bottom:8px">
        <button data-act="readerPg" data-arg="prev" style="flex:none;padding:12px 18px;border-radius:13px;background:var(--surface2);border:1px solid var(--line);font-weight:800;font-size:13.5px;${p <= 0 ? 'opacity:.4;pointer-events:none' : ''}">← Back</button>
        <div style="flex:1;min-width:0">
          <div style="height:6px;border-radius:999px;background:var(--surface2);overflow:hidden"><div style="height:100%;border-radius:999px;background:${v.a};width:${Math.round((p + 1) / S.length * 100)}%;transition:width .3s"></div></div>
          <div style="font-size:10.5px;color:var(--muted);font-weight:700;text-align:center;margin-top:3px">page ${p + 1} of ${S.length}</div></div>
        <button data-act="readerPg" data-arg="next" style="flex:none;padding:12px 20px;border-radius:13px;background:${last ? 'var(--good)' : 'var(--accent)'};color:#fff;font-weight:800;font-size:13.5px;box-shadow:var(--edge)">${last ? (lastCh ? 'Finish the book 🎉' : 'Chapter done ✓') : 'Next →'}</button></div>
      <div style="text-align:center;font-size:10.5px;color:var(--muted);font-weight:600;margin-bottom:18px">← → keys turn the pages too</div>
      ${tryOverlay()}
    </div>`;
  }
  const wordsClampT = (s, n) => { s = String(s || ''); return s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; };

  window.SB_READER = {
    open: slug => app2.readerOpen(slug),
    at: (slug, key, i, word) => app2.readerAt(slug, key, i, word),
    shelf: () => app2.readerShelf(),
    vols: VOLS,
    view: () => { const slug = state.readerBook;
      if (!slug || !VOLS[slug]) { return shelfView(); }
      const v = VOLS[slug];
      if (state.readerCh != null && !locked(v)) return chView(slug);
      return volHome(slug); }
  };
  function shelfView() {
    const cards = Object.keys(VOLS).filter(k => VOLS[k].kind !== 'quizbook').map(k => { const v = VOLS[k], lk = locked(v), done = Object.keys(readSet()[k] || {}).length;
      return `<button class="rd-book" data-act="readerPick" data-arg="${k}" aria-label="${escA(v.t + (lk ? ' — reads with the Advanced Pack' : ''))}">
        <span class="rd-cv" style="background:${v.a}"><span class="rd-ct" aria-hidden="true">${esc(v.t)}</span><img src="${ART}${artOf(k)}-cover.webp" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">${lk ? `<span class="rd-lk">${iconSVG('lock', 14)}</span>` : ''}</span>
        <span class="rd-bt">${esc(v.t)}</span><span class="rd-bs">${done ? done + (done === 1 ? ' chapter read' : ' chapters read') : v.n ? 'Book ' + v.n : 'Companion'}</span></button>`; }).join('');
    return `<style>.rd-shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:20px 14px}
      .rd-book{padding:0;display:flex;flex-direction:column;text-align:left;gap:3px;min-width:0;color:var(--text)}
      .rd-cv{position:relative;display:block;width:100%;aspect-ratio:4/5;border-radius:6px 14px 14px 6px;overflow:hidden;box-shadow:inset 5px 0 0 rgba(0,0,0,.14),0 3px 0 var(--line)}
      .rd-ct{position:absolute;inset:14px 12px 14px 18px;display:grid;place-items:center;text-align:center;font-family:var(--display);font-weight:800;font-size:20px;line-height:1.2;color:#fff;border:2px solid rgba(255,255,255,.55);border-radius:8px;padding:8px;background:rgba(20,14,34,.45)}
      .rd-cv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
      .rd-lk{position:absolute;right:8px;top:8px;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(20,14,34,.78);color:#fff}
      .rd-bt{margin-top:7px;font-family:var(--display);font-weight:800;font-size:16px;line-height:1.2}.rd-bs{font-size:13px;color:var(--muted);font-weight:600}</style>
      <div style="max-width:860px;margin:0 auto">
      <div style="margin-bottom:12px">${window.SB_BACK ? SB_BACK('readerBack', 'Library') : '<button data-act="readerBack" style="font-weight:800;color:var(--muted)">← Library</button>'}</div>
      <h1 style="font-family:var(--display);font-weight:800;font-size:28px;line-height:1.15;margin:0 0 16px">The Book Series</h1>
      <div class="rd-shelf">${cards}</div></div>`; }
})();
