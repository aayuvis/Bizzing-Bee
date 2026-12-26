/* lore.js — WORD LORE and HIVE MIND, the two trivia hubs (games spec §4.3, §4.4, 4 Oct 2026).

   Owner decision 3: Bee Trivia splits in two, with distinct names and distinct art — word trivia
   (Word Lore) and general knowledge (Hive Mind). Bizzillionaire is Word Lore's Ladder; Word Quiz's
   meaning, origin and idiom rounds are Word Lore's Meanings, Origins and Idioms & Similes.

   Lazy: boot-lazy's `quizhubs` group (this file + saga2 for the shared stage kit), opened at the
   door by app.openLore / app.openHive (app3.js). Routes #/lore[/<mode>] and #/hive[/<mode>]
   (family-shell.js). Hub names come from SB_HUB_NAMES and are never typed into copy.

   The rules every mode keeps (spec §1.5–§1.7, §6):
     · ONE question shape (q.prompt, q.opts, q.ans, q.fact): keys 1–4 pick, Enter continues;
     · a miss HOLDS with the answer and its "Did you know?" (SGUI.missQ when the kit is in) until
       Continue — a clock is held while it is up;
     · pay is `answer` 1 per right, and only above chance: nothing until a round reaches 6 right
       (and 60% in a timed run), then every right counts; Origins pays per typed word; the
       Ladder per rung from the fourth. Two-option items never pay and never count;
     · the clock counts FIRST-TRY rights only (road to 4.5, P1.20): a miss costs 2 s and the question
       comes back three on, options turned, until it is right (three times at most) — practice that never counts or pays (againQ);
     · SB_LEVEL.after(key, pct) once at the end of every round, key 'lore/<mode>' / 'hive/<mode>';
     · no run counts anywhere (Bee Trivia's streak flash is gone); the card shows a best, not a tally. */
(function () {
  'use strict';
  const W = window;
  /* the defaults the family names would have if SB_HUB_NAMES were missing — never shown when it is set */
  const DEF_NAME = { lore: 'Word Lore', hive: 'Hive Mind' };
  const hubName = (h) => (W.SB_HUB_NAMES && W.SB_HUB_NAMES[h]) || DEF_NAME[h];
  const T = () => (W.SB_TRIVIA || { themes: [], questions: [] });

  /* ------------------------------------------------------------------ the modes */
  const MODES = {
    lore: [
      { id: 'meanings', title: 'Meanings', ic: 'book', promise: () => 'Word to meaning, and back again.' },
      { id: 'roots', title: 'Roots', ic: 'sprout', promise: () => 'Roots, and the people in words.' },
      { id: 'origins', title: 'Origins', ic: 'compass', promise: () => 'Name its language, then spell it.' },
      { id: 'idioms', title: 'Idioms & Similes', ic: 'bulb', promise: () => { const n = cnt('idioms'); return (n ? n + ' sayings' : 'Sayings') + ' and similes.'; } },
      { id: 'ladder', title: 'Ladder', ic: 'steps', promise: () => 'Twelve rungs, three lifelines.' },
      { id: 'squares', title: 'Squares', ic: 'grid', promise: () => 'A 3×3 board of word themes.' },
      { id: 'clock', title: 'Against the Clock', ic: 'timer', promise: () => 'Sixty seconds of word questions.' },
      /* P3.16: shown only where Word Forge is (its table signed off, or tester mode) — GAMES-LEDGER, Modes */
      { id: 'build', title: 'Build a Word', ic: 'link', promise: () => 'Hear a word, build it from its parts.', gate: () => buildOpen() }],
    hive: [
      { id: 'classic', title: 'Classic', art: 'space', promise: () => 'Ten questions, and a fact with every answer.' },
      { id: 'squares', title: 'Squares', art: 'animals', promise: () => 'Nine themes on a 3×3 board, line by line.' },
      { id: 'clock', title: 'Against the Clock', art: 'science', promise: () => 'Sixty seconds of general knowledge.' }] };
  const modeOf = (h, id) => (MODES[h] || []).find((m) => m.id === id) || null;
  const modeOn = (h, id) => { const m = modeOf(h, id); return !!m && (!m.gate || !!m.gate()); };
  const cnt = (k) => { try { return W.countTxt ? countTxt(k) : ''; } catch (e) { return ''; } };

  /* Bee Trivia's word themes are Word Lore's; every other theme is general knowledge (Hive Mind). */
  const WORD_TH = { words: 1, eponyms: 1, wroots: 1, wbreak: 1, wmeaning: 1, wstories: 1 };
  const ROOT_TH = ['wroots', 'wbreak', 'wstories', 'eponyms'];
  const generalThemes = () => T().themes.filter((t) => !WORD_TH[t.id]).map((t) => t.id);
  const themeLabel = (id) => { const t = T().themes.find((x) => x.id === id); return t ? t.label : id; };
  /* Word Lore's Squares and Clock draw from these word themes (meanings and sayings are built here) */
  const LORE_SQ = [['meanings', 'Meanings'], ['wroots', 'Roots'], ['wbreak', 'Word parts'], ['wstories', 'Word stories'],
    ['eponyms', 'Named after'], ['words', 'Word wizardry'], ['idioms', 'Idioms'], ['similes', 'Similes']];

  /* ------------------------------------------------------------------ per child */
  function rec(h) { const c = active(); const k = h === 'hive' ? 'qzHive' : 'qzLore';
    const r = c[k] || (c[k] = {}); r.best = r.best || {}; r.seen = r.seen || {}; return r; }
  function seenIds() { const c = active(); return new Set(c.qzSeen || []); }
  function markSeen(ids) { try { const c = active(); c.qzSeen = (c.qzSeen || []).concat(ids.filter(Boolean)); if (c.qzSeen.length > 1500) c.qzSeen = c.qzSeen.slice(-1100); } catch (e) {} }
  /* bests live in the household's SB_BESTS under the ledger's keys (lore/<mode>, hive/<mode>; store step
     v11 carried Bee Trivia's, Word Quiz's and the clock's there) — {right, of}; of is null on the clock */
  function bestOf(h, m) { try { if (W.SB_BESTS) { const b = SB_BESTS.get(lkey(h, m)); return b ? { r: b.right, n: b.of } : null; } } catch (e) {} const b = rec(h).best[m]; return b || null; }
  function bestTxt(h, m) { const b = bestOf(h, m); if (!b) return '';
    if (m === 'clock' || !b.n) return 'Best: ' + b.r + ' right';
    if (m === 'ladder') return 'Best: rung ' + b.r;
    return 'Best: ' + b.r + '/' + b.n; }
  /* The Play card's line: the hub's best MODE, never a run count ("Best: 8/10 · Roots"). */
  /* the Play card's line is app3's (playCardBest → SB_BESTS.top, names from SB_HUB_MODES) — the same record */
  const cardBest = (h) => { try { const t = W.SB_BESTS && SB_BESTS.top(h); if (!t) return ''; const m = modeOf(h, t.mode);
      return 'Best ' + (t.best.of ? t.best.right + '/' + t.best.of : t.best.right) + ' · ' + (m ? m.title : t.mode); } catch (e) { return ''; } };

  /* ------------------------------------------------------------------ levels (SB_LEVEL, g-found) */
  const LV = () => W.SB_LEVEL || null;
  const lkey = (h, m) => h + '/' + m;
  function levelOf(h, m) { try { return LV() ? LV().get(lkey(h, m)) : 'auto'; } catch (e) { return 'auto'; } }
  function chip(h, m) { try { return LV() && LV().chip ? LV().chip(lkey(h, m), m && modeOf(h, m) ? modeOf(h, m).title : '') : ''; } catch (e) { return ''; } }
  const LVL_NAME = { auto: 'Auto', easy: 'Easy', medium: 'Medium', hard: 'Hard', champ: 'Champ' };
  /* trivia shard level 1–5 for this mode's level: Auto is the trivia band (ttBand); the others step from it */
  function trivLv(h, m) { let b = 3; try { b = W.ttBand ? ttBand(active()) : 3; } catch (e) {}
    const L = levelOf(h, m);
    return L === 'easy' ? Math.max(1, b - 1) : L === 'hard' ? Math.min(5, b + 1) : L === 'champ' ? Math.min(5, b + 2) : b; }

  /* ------------------------------------------------------------------ words, through the one door */
  const kidOK = (w) => { try { return W.kidSafe ? !!kidSafe(w) : true; } catch (e) { return true; } };
  /* nextWords (g-found) is the only door to the corpus; until it lands, gameWordsD is the legacy door.
     The mode's own level drives the pick, the way the arcade copies its per-game level into gameDiff. */
  /* nextWords (purpose 'lore', the mode's level key) is the one door to the corpus. pool() reads the window
     without serving anything; draw() SERVES — it logs each word into the 150-word no-repeat window — so
     only the words a round actually asks go through it. gameWordsD is the legacy door if it is missing. */
  function legacy(h, m, f) { const c = active(); const keep = c.gameDiff; c.gameDiff = levelOf(h, m) || 'auto';
    try { return f(); } catch (e) { return []; } finally { c.gameDiff = keep; } }
  function pool(h, m, extra) { const o = Object.assign({ purpose: 'lore', key: lkey(h, m) }, extra || {});
    try { if (W.nextWords && nextWords.pool) return nextWords.pool(active(), o).filter((w) => w && w.w); } catch (e) {}
    return legacy(h, m, () => gameWordsD().filter((w) => w && w.w && w.o && w.d && kidOK(w) && (!o.filter || o.filter(w)))); }
  function draw(h, m, n, extra) { const o = Object.assign({ purpose: 'lore', key: lkey(h, m) }, extra || {});
    try { if (W.nextWords) return nextWords(active(), n, { ahead: 0, ...o }).filter((w) => w && w.w); } catch (e) {}
    return legacy(h, m, () => { const p = pool(h, m, extra); return W.pickFresh ? pickFresh(p, n) : sample(p, n); }); }
  const words = (h, m) => pool(h, m);   // the whole window, unserved (distractors, the tests)
  let _cl = null;
  function clusterOf(id) { if (!_cl) { _cl = {}; (((W.SB_THEMES || {}).themes) || []).forEach((t) => { _cl[t.id] = t.cluster; }); } return _cl[id]; }
  /* a word's SUBJECT themes — its origin and eponym shelves are not a subject */
  const topical = (w) => (w.t || []).filter((id) => { const k = clusterOf(id); return k && k !== 'origins' && k !== 'named'; });
  const posOf = (w) => String(w.ps || '').replace(/^plural\s+/, '').trim();
  const clip = (s, n) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s; };
  const maskOf = (t, w) => { try { return W.maskTxt ? maskTxt(t, w) : t; } catch (e) { return t; } };

  /* Distractors for a meaning question: the SAME part of speech always, and the same subject theme
     wherever the pool has one — then the same cluster — never "rubber, tons, deck" for territory. */
  /* the window indexed by part of speech + subject theme, and part of speech + cluster */
  function peerIndex(P) { const ix = {}; const add = (k, w) => { (ix[k] = ix[k] || []).push(w); };
    P.forEach((w) => { const ps = posOf(w); if (!ps || !w.d || w.d.length <= 4) return; const T = topical(w);
      T.forEach((t) => add(ps + '|' + t, w)); new Set(T.map(clusterOf)).forEach((k) => add(ps + '|cl:' + k, w)); });
    return ix; }
  function meaningPeers(w, pool, n, ix) { const P = posOf(w); if (!P || !w.d) return null;
    const mine = new Set(topical(w)), myCl = new Set([...mine].map(clusterOf));
    if (ix) { const seen = new Set(); const near = [];
      [...mine].map((t) => P + '|' + t).concat([...myCl].map((k) => P + '|cl:' + k)).forEach((k) => (ix[k] || []).forEach((x) => { if (!seen.has(x)) { seen.add(x); near.push(x); } }));
      pool = near; }
    const syn = new Set((((W.SB_SYN || {})[w.w]) || []).map((s) => String(s).toLowerCase()));
    const tier = (x) => { const t = topical(x); return t.some((id) => mine.has(id)) ? 0 : t.some((id) => myCl.has(clusterOf(id))) ? 1 : 2; };
    const cands = pool.filter((x) => x && x.w && x !== w && nkey(x.w) !== nkey(w.w) && posOf(x) === P && x.d && x.d.length > 4
      && nkey(x.d) !== nkey(w.d) && !syn.has(nkey(x.w)) && !String(x.d).toLowerCase().includes(nkey(w.w)))
      .map((x) => ({ x, t: tier(x), dy: Math.abs(SB_BAND.of(x) - SB_BAND.of(w)) }))
      .filter((o) => o.t < 2 || !mine.size);
    cands.sort((a, b) => a.t - b.t || a.dy - b.dy);
    const out = [], seenD = new Set([nkey(maskOf(w.d, w.w))]);
    for (const o of cands) { const k = nkey(maskOf(o.x.d, w.w)); if (seenD.has(k)) continue; seenD.add(k); out.push(o); if (out.length >= n) break; }
    return out.length >= n ? out : null; }
  function sentenceOf(w) { return (w && w.s && /[a-z]/i.test(w.s)) ? String(w.s) : ''; }
  function loreFact(w) { try { const L = W.SB_LORE && W.SB_LORE[w.w]; if (L && L[0]) return String(L[0]); } catch (e) {} return ''; }
  function meaningQ(w, peers, dir) {
    if (dir === 'm2w') { const opts = sample([w.w].concat(peers.map((o) => o.x.w)));
      const s = sentenceOf(w);
      return { kind: 'mc', th: 'meanings', label: 'Meanings', prompt: clip(maskOf(w.d, w.w), 170), sub: 'Which word means this?', opts, ans: opts.indexOf(w.w),
        fact: s ? 'In a sentence: ' + s : loreFact(w), word: w, peers: peers.map((o) => o.x), dir }; }
    const right = clip(maskOf(w.d, w.w), 120); const opts = sample([right].concat(peers.map((o) => clip(maskOf(o.x.d, w.w), 120))));
    const s = sentenceOf(w);
    return { kind: 'mc', th: 'meanings', label: 'Meanings', prompt: w.w, big: true, sub: 'What does it mean?', opts, ans: opts.indexOf(right),
      fact: s ? 'In a sentence: ' + s : loreFact(w), word: w, say: w.w, sent: s, peers: peers.map((o) => o.x), dir }; }
  function meaningRound(h, m, n, dirs, extra) { const P = pool(h, m, extra); const ix = peerIndex(P);
    /* a word can be asked only if three others share its part of speech AND a subject theme; the round
       draws its words from those, through the door, so only the words it asks are served */
    const ok = new Set(); Object.keys(ix).forEach((k) => { if (k.indexOf('|cl:') < 0 && ix[k].length >= 4) ix[k].forEach((w) => ok.add(nkey(w.w))); });
    let fresh = draw(h, m, n + 4, Object.assign({}, extra || {}, { filter: (w) => ok.has(nkey(w.w)) }));
    if (fresh.length < n) fresh = fresh.concat(sample(P.filter((w) => ok.has(nkey(w.w)) && fresh.indexOf(w) < 0), n - fresh.length));
    /* first the words whose three peers all share their subject; only then the ones that need the cluster */
    const picked = [], later = [];
    for (const w of fresh) { if (picked.length >= n) break; const peers = meaningPeers(w, P, 3, ix); if (!peers) continue;
      (peers.every((o) => o.t === 0) ? picked : later).push([w, peers]); }
    const out = picked.concat(later).slice(0, n).map(([w, peers], i) => meaningQ(w, peers, dirs ? dirs[i % dirs.length] : (i % 2 ? 'm2w' : 'w2m')));
    return sample(out); }

  /* ---- trivia items (Roots, Hive Mind, the board and the clock) ---- */
  const QUOTED = /[“"]([A-Za-z][A-Za-z' -]*)[”"]/g;
  function quotedWords(q) { const out = []; let m; QUOTED.lastIndex = 0; while ((m = QUOTED.exec(q.q || ''))) out.push(m[1]); return out; }
  function safeTriv(q) {
    /* the stigma scan over everything the question shows — prompt, options, fact (kid-safe.js; the bank is
       cleaned at rest by tools/stigma-fix.cjs, and this holds if a regenerated bank brings one back) */
    try { if (W.SB_KID_SAFE && SB_KID_SAFE.stigmaHit && SB_KID_SAFE.stigmaHit([q.q, q.f || ''].concat(q.c || []).join(' | '))) return false; } catch (e) {}
    if (!W.kidSafe) return true;
    const ws = quotedWords(q).concat((q.c || []).filter((o) => /^[a-z]+$/i.test(String(o))));
    return ws.every((x) => kidOK({ w: String(x).toLowerCase() })); }
  function trivDraw(ths, lv, n, two) { const all = T().questions || []; const has = new Set(ths);
    const ok = (q) => has.has(q.th) && Array.isArray(q.c) && (q.c.length >= 4 || (two && q.c.length === 2)) && q.c.length !== 3 && safeTriv(q);
    let p = all.filter((q) => ok(q) && q.lv === lv);
    if (p.length < n * 3) p = all.filter((q) => ok(q) && Math.abs((q.lv || 3) - lv) <= 1);
    if (p.length < n) p = all.filter(ok);
    const seen = seenIds(); const fresh = p.filter((q) => !seen.has(q.id));
    /* spread across the chosen themes, so one big theme does not crowd out the rest */
    const by = {}; (fresh.length >= n ? fresh : p).forEach((q) => { (by[q.th] = by[q.th] || []).push(q); });
    const keys = sample(Object.keys(by)); const out = []; let i = 0;
    const decks = {}; keys.forEach((k) => { decks[k] = sample(by[k]); });
    while (out.length < n && keys.some((k) => decks[k].length)) { const k = keys[i++ % keys.length]; if (decks[k].length) out.push(decks[k].pop()); }
    return out; }
  function fromTriv(q) { const order = sample(q.c.map((x, i) => i));
    return { kind: 'mc', src: 't', id: q.id, th: q.th, label: themeLabel(q.th), lv: q.lv, prompt: q.q, opts: order.map((i) => q.c[i]), ans: order.indexOf(0),
      fact: q.f || '', two: q.c.length < 4, vis: q.v || '', svg: q.svg || '', sil: !!q.sil, aud: q.ty === 'aud', clip: q.clip || '', say: q.say || '', quoted: quotedWords(q)[0] || '' }; }

  /* ---- Origins: the language is chosen FIRST, uniformly, and the wrong options come from the same
     set — so whatever a guesser always picks wins one time in four (25%), not 40% for "Latin". ---- */
  const LANG_MAP = { 'Old French': 'French', 'Anglo-Norman': 'French', 'Old Norse': 'Norse' };
  const LANGS = ['Old English', 'Latin', 'French', 'Norse', 'Greek', 'Dutch', 'German', 'Italian', 'Spanish', 'Arabic', 'Hebrew',
    'Hindi', 'Sanskrit', 'Japanese', 'Persian', 'Portuguese', 'Russian', 'Malay', 'Irish', 'Turkish', 'Welsh', 'Chinese'];
  const langOf = (w) => { const o = String((w && w.o) || '').trim(); return LANG_MAP[o] || o; };
  function originRound(pool, n, pick) { const by = {};
    pool.forEach((w) => { const L = langOf(w); if (LANGS.indexOf(L) >= 0 && /^[a-z]+$/.test(w.w)) (by[L] = by[L] || []).push(w); });
    /* The round's languages are fixed before the first question, and each holds enough words to be
       the answer every time the deck reaches it — a language that ran dry mid-round would leave the
       options exactly when it stopped being the answer, and "always pick Hindi" would beat chance. */
    const langs = Object.keys(by); let live = [];
    for (let L = langs.length; L >= 4; L--) { const need = Math.ceil(n / L); const E = langs.filter((x) => by[x].length >= need); if (E.length >= L) { live = E; break; } }
    if (live.length < 4) return [];
    const out = [], used = new Set(); let deck = [];
    for (let i = 0; i < n; i++) {
      if (!deck.length) deck = sample(live);
      const L = deck.pop();
      const cand = by[L].filter((w) => !used.has(w.w)); const w = (pick && pick(L, used)) || sample(cand, 1)[0]; used.add(w.w);
      const opts = sample([L].concat(sample(live.filter((x) => x !== L), 3)));
      out.push({ kind: 'origin', th: 'origins', label: 'Origins', word: w, lang: L, opts, ans: opts.indexOf(L), stage: 'pick', fact: loreFact(w) }); }
    return out; }

  /* ---- Idioms & Similes (figurative-data.js, the `fig` lazy group) ---- */
  function figByLevel(h, m) { const P = (W.figPool ? figPool() : []).filter((x) => x && x.kid !== false && x.p && x.m);
    const L = levelOf(h, m); let age = 9; try { age = active().age || 9; } catch (e) {}
    const allow = L === 'easy' ? { easy: 1 } : L === 'medium' ? { easy: 1, medium: 1 } : (L === 'hard' || L === 'champ') ? null : (age <= 8 ? { easy: 1 } : age <= 10 ? { easy: 1, medium: 1 } : null);
    const f = allow ? P.filter((x) => allow[x.diff || 'medium']) : P;
    return f.length >= 24 ? f : P; }
  function idiomQ(x, pool) { const others = mcd(x.m, sample(pool.filter((y) => y !== x && y.t !== 'simile' && y.m !== x.m)).map((y) => y.m), 3);
    if (others.length < 3) return null; const opts = sample([x.m].concat(others));
    return { kind: 'mc', th: 'idioms', label: 'Idioms', prompt: '“' + x.p + '”', sub: 'What does it mean?', opts, ans: opts.indexOf(x.m),
      fact: x.os || (x.ex ? 'For example: ' + x.ex : ''), say: x.p }; }
  function simileQ(x, sims) { const v = x.vehicle; const re = new RegExp(v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const others = mcd(v, sample(sims.filter((y) => y !== x && y.vehicle.toLowerCase() !== v.toLowerCase())).map((y) => y.vehicle), 3);
    if (others.length < 3) return null; const opts = sample([v].concat(others));
    return { kind: 'mc', th: 'similes', label: 'Similes', prompt: x.p.replace(re, '_____'), sub: 'Finish the simile', opts, ans: opts.indexOf(v),
      fact: (x.m ? 'It means: ' + x.m + '. ' : '') + (x.os || '') }; }
  function mcd(answer, cands, n) { if (W.mcDistinct) return mcDistinct(answer, cands, n);
    const seen = new Set([String(answer).toLowerCase()]), out = []; for (const c of cands) { const k = String(c).toLowerCase(); if (seen.has(k)) continue; seen.add(k); out.push(c); if (out.length >= n) break; } return out; }
  function figRound(h, m, n, kinds) { const P = figByLevel(h, m); const ids = P.filter((x) => x.t !== 'simile');
    const sims = P.filter((x) => x.t === 'simile' && x.vehicle && x.p.toLowerCase().includes(String(x.vehicle).toLowerCase()));
    const allIds = (W.figPool ? figPool() : []).filter((x) => x.t !== 'simile' && x.m);
    const out = []; const iq = sample(ids), sq = sample(sims); kinds = kinds || ['idiom', 'simile'];
    let k = 0, guard = 0;
    while (out.length < n && guard++ < n * 6) { const kind = kinds[k++ % kinds.length];
      const q = kind === 'simile' ? (sq.length ? simileQ(sq.pop(), sims) : null) : (iq.length ? idiomQ(iq.pop(), allIds) : null);
      if (q) out.push(q); else if (!iq.length && !sq.length) break; }
    return out; }

  /* ---- one word question of a given Lore theme (the board and the clock) ---- */
  function loreItem(h, m, th, lv, cache) {
    if (th === 'meanings') { cache.mean = cache.mean || meaningRound(h, m, 24); return cache.mean.pop() || null; }
    if (th === 'idioms' || th === 'similes') { const k = th === 'idioms' ? 'idi' : 'sim'; cache[k] = cache[k] || figRound(h, m, 16, [th === 'idioms' ? 'idiom' : 'simile']); return cache[k].pop() || null; }
    cache[th] = cache[th] || trivDraw([th], lv, 12).map(fromTriv); return cache[th].pop() || null; }

  /* ------------------------------------------------------------------ loading at the door */
  function needAll(list, cb) { let left = list.length; if (!left) { cb(); return; } list.forEach((f) => f(() => { if (--left === 0) cb(); })); }
  const needTriv = (lv) => (done) => { try { if (W.ttNeed) ttNeed(lv, () => done()); else done(); } catch (e) { done(); } };
  const needLazy = (g) => (done) => { try { if (W.lazyNeed) lazyNeed(g, () => done()); else done(); } catch (e) { done(); } };

  /* ------------------------------------------------------------------ state */
  /* state.qz = { hub, mode, phase: 'loading'|'intro'|'play'|'done'|'empty', … } — ONE live round */
  const G = () => state.qz;
  function stopClock(g) { try { if (g && g.loop) { g.loop.stop(); g.loop = null; } } catch (e) {} }
  function open(h, mode) { const o = G(); if (o) { o.phase = o.phase === 'play' ? 'left' : o.phase; dropMiss(o); dropKeys(o); } stopClock(o); stopAud();
    if (mode && !modeOn(h, mode)) mode = null;
    state.qz = { hub: h, mode: null, phase: 'hub' };
    try { (W.SB_HUB_OPEN = W.SB_HUB_OPEN || {})[h] = h === 'lore' ? (id) => app.openLore(id) : (id) => app.openHive(id); } catch (e) {}
    if (mode) { start(h, mode); return; }
    set({ nav: h, screen: 'app', conceptSel: null, game: null }); }

  function start(h, m) { const o = G(); if (o) { if (o.phase === 'play') o.phase = 'left'; dropMiss(o); dropKeys(o); } stopClock(o); stopAud();
    const g = state.qz = { hub: h, mode: m, phase: 'loading', i: 0, asked: 0, right: 0, two: 0, paid: 0, e0: (W.earnedSoFar ? earnedSoFar() : 0), log: [] };
    const r = rec(h); r.last = m; r.seen[m] = 1; try { save(); } catch (e) {}
    state.nav = h; state.screen = 'app'; state.game = null;
    try { render(); } catch (e) {}
    const lv = trivLv(h, m);
    const go = (fn) => () => { if (G() !== g) return; try { fn(); } catch (e) { try { console.error(e); } catch (_) {} g.phase = 'empty'; }
      /* Hard and Champ for an older child live in the rest of the library (a fifteen-year-old's Champ: 12 words in the boot tier, 2,458 in all). A child
         quick enough to be here before it lands waits for it; they were told there were not enough questions at their level */
      if (g.phase === 'empty' && !g.more && W.SB_LAZY && !SB_LAZY.ready('words2')) { g.more = 1; g.phase = 'loading'; SB_LAZY.need('words2', go(fn)); }
      if (G() === g) { render(); afterStart(g); } };
    if (h === 'hive') {
      if (m === 'squares') { needAll([needTriv(lv)], go(() => buildSquares(g, lv))); return; }
      g.phase = 'intro'; g.ths = (rec(h).ths || []).filter((id) => generalThemes().indexOf(id) >= 0);
      needAll([needTriv(lv)], go(() => {})); return; }
    if (m === 'meanings') { needAll([needLazy('sents')], go(() => setQs(g, meaningRound(h, m, 10)))); return; }
    if (m === 'roots') { needAll([needTriv(lv), needLazy('sents')], go(() => setQs(g, trivDraw(ROOT_TH, lv, 10, true).map(fromTriv)))); return; }
    if (m === 'origins') { needAll([needLazy('lore')], go(() => { const P = pool(h, m), on = new Set(P.map((w) => w.w));   /* a language with few words at this level gives those few: the door would top it up from easier steps */
      setQs(g, originRound(P, 10, (L, used) => draw(h, m, 1, { filter: (w) => on.has(w.w) && langOf(w) === L && !used.has(w.w) && /^[a-z]+$/.test(w.w) })[0])); })); return; }
    if (m === 'idioms') { needAll([needLazy('fig')], go(() => setQs(g, figRound(h, m, 10)))); return; }
    if (m === 'ladder') { needAll([needTriv(Math.max(1, lv - 1)), needTriv(lv), needTriv(Math.min(5, lv + 1)), needLazy('sents')], go(() => buildLadder(g, lv))); return; }
    if (m === 'squares') { needAll([needTriv(lv), needLazy('fig')], go(() => buildSquares(g, lv))); return; }
    if (m === 'clock') { needAll([needTriv(lv), needLazy('fig')], go(() => buildClock(g, lv))); return; }
    if (m === 'build') { if (!buildOpen()) { open(h, null); return; } needAll([needLazy('forgeCore'), needLazy('forgeData')], go(() => buildSetup(g))); return; } }
  function setQs(g, qs) { g.qs = qs; g.n = qs.length; g.phase = qs.length >= 5 ? 'play' : 'empty';
    if (g.phase === 'play') { markSeen(qs.map((q) => q.id)); g.qs.length = Math.min(10, g.qs.length); g.n = g.qs.length; } }
  function afterStart(g) { if (g.phase !== 'play') return; if (g.mode === 'clock') runClock(g); setTimeout(() => { if (G() === g) speakCur(g); }, 320); }

  /* ---- the board ---- */
  function buildSquares(g, lv) { const h = g.hub, m = g.mode; const cache = {}; let cells = [];
    if (h === 'hive') { const ths = sample(generalThemes(), 9);
      cells = ths.map((th) => { const q = trivDraw([th], lv, 1)[0]; return q ? { th, label: themeLabel(th), q: fromTriv(q), st: 0 } : null; }).filter(Boolean); }
    else { const order = sample(LORE_SQ.concat([LORE_SQ[0]]));
      cells = order.map(([th, label]) => { const q = loreItem(h, m, th, lv, cache); return q ? { th, label, q, st: 0 } : null; }).filter(Boolean); }
    if (cells.length < 9) { g.phase = 'empty'; return; }
    markSeen(cells.map((x) => x.q.id)); g.cells = cells; g.sel = null; g.lines = 0; g.n = 9; g.phase = 'play'; }
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  const linesOf = (cells) => LINES.filter((L) => L.every((i) => cells[i].st === 1)).length;

  /* ---- the ladder: twelve rungs, the level ramping under them (a step below, the level, a step above) ---- */
  const RUNGS = 12;
  function buildLadder(g, lv) { const h = g.hub, m = g.mode; const qs = [];
    const bands = [Math.max(1, lv - 1), lv, Math.min(5, lv + 1)];
    const mean = [-1, 0, 1].map((t) => meaningRound(h, m, 4, ['w2m'], { tier: t }).filter((q) => q.sent)).reverse().reduce((a, b) => a.concat(b), []);
    const idx = (W.wordIndex ? wordIndex() : {});
    for (let r = 0; r < RUNGS; r++) { const band = bands[Math.floor(r / 4)];
      if (r % 2 === 0 && mean.length) { qs.push(mean.pop()); continue; }
      const pick = trivDraw(ROOT_TH, band, 8).map(fromTriv).filter((q) => !q.two);
      /* a rung prefers a question whose word is in the question and has a sentence — "Hear it in a
         sentence" then always has one to say, and saying it never names an option */
      const withS = pick.map((q) => { const w = q.quoted && idx[nkey(q.quoted)]; return Object.assign(q, { sent: w ? sentenceOf(w) : '' }); });
      const q = withS.find((q) => q.sent && qs.every((x) => x.id !== q.id)) || withS.find((q) => qs.every((x) => x.id !== q.id)) || mean.pop();
      if (q) qs.push(q); }
    if (qs.length < RUNGS) { g.phase = 'empty'; return; }
    markSeen(qs.map((q) => q.id)); g.qs = qs; g.n = RUNGS; g.rung = 0; g.life = { fifty: 1, sent: 1, rival: 1 }; g.hidden = []; g.hint = ''; g.phase = 'play'; }
  /* "Ask a rival": the rival is a fixed speller whose accuracy falls as the rungs rise; whether they are
     right is a hash of the question, never a roll (FAMILY-STANDARD: no chance in a reward path) */
  const RIVALS = ['neko', 'ninja', 'crystal', 'queenhive', 'bizzy'];
  function hash(s) { let x = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function rivalSays(g) { const q = g.qs[g.rung]; const hsh = hash(q.prompt + '|' + g.rung);
    const ids = RIVALS.filter((id) => W.SB_AVATARS && SB_AVATARS.byId && SB_AVATARS.byId[id]);
    const id = ids.length ? ids[hsh % ids.length] : null; const name = id ? (SB_AVATARS.byId[id].name || 'A rival') : 'A rival';
    const acc = 0.9 - 0.035 * g.rung; const right = (hsh % 1000) / 1000 < acc;
    let pick = q.ans; if (!right) { const wrong = [0, 1, 2, 3].filter((i) => i !== q.ans && g.hidden.indexOf(i) < 0); pick = wrong[hsh % wrong.length]; }
    return { id, name, pick, sure: acc >= 0.72 }; }

  /* ---- the clock: real time, a wrong pick costs 2 s, and the clock holds while a miss is up ---- */
  const CLOCK_MS = 60000;
  function buildClock(g, lv) { const h = g.hub; let qs = [];
    if (h === 'hive') qs = trivDraw(g.ths && g.ths.length ? g.ths : generalThemes(), lv, 60).map(fromTriv);
    else { const cache = {}; const ths = ['meanings', 'wroots', 'wbreak', 'wstories', 'eponyms', 'words', 'idioms', 'similes'];
      for (let i = 0; i < 48; i++) { const q = loreItem(h, g.mode, ths[i % ths.length], lv, cache); if (q) qs.push(q); } qs = sample(qs); }
    if (qs.length < 10) { g.phase = 'empty'; return; }
    markSeen(qs.slice(0, 30).map((q) => q.id)); g.qs = qs; g.left = CLOCK_MS; g.phase = 'play'; }
  function fmtT(ms) { return Math.max(0, Math.ceil(ms / 1000)) + 's'; }
  function runClock(g) { stopClock(g);
    const upd = (dt) => { if (G() !== g || g.phase !== 'play' || state.nav !== g.hub) { stopClock(g); return; } if (g.held || state.settingsOpen) return;
      g.left -= dt * 1000; if (g.left <= 0) { g.left = 0; stopClock(g); finish(g); } };
    const draw = () => { const el = document.getElementById('qz-time'); if (el) { const t = fmtT(g.left); if (el.textContent !== t) el.textContent = t; el.classList.toggle('low', g.left <= 10000); } };
    if (W.SGUI && SGUI.clock) {
      const c = SGUI.clock(g.left / 1000, { fmt: (sec) => sec + 's',
        onTick: (sec) => { if (G() !== g || g.phase !== 'play' || state.nav !== g.hub) { c.stop(); return; }
          const el = document.getElementById('qz-time'); if (el) { el.textContent = sec + 's'; el.classList.toggle('low', sec <= 10); } },
        onEnd: () => { if (G() === g && g.phase === 'play' && state.nav === g.hub) finish(g); } });
      g.clock = c; Object.defineProperty(g, 'left', { get: () => c.left() * 1000, set: () => {}, configurable: true });
      g.loop = { hold: (v) => c.hold(v), stop: () => c.stop() }; return; }
    if (W.sgLoop) { g.loop = sgLoop(upd, draw); return; }
    /* the kit's loop is not in yet (g-engine): the same contract in miniature — real time, paused when hidden */
    let last = performance.now(), raf = 0, on = true;
    const tick = (now) => { if (!on) return; raf = requestAnimationFrame(tick); if (document.hidden) { last = now; return; } upd(Math.min(0.25, (now - last) / 1000)); last = now; draw(); };
    raf = requestAnimationFrame(tick); g.loop = { hold() {}, stop() { on = false; cancelAnimationFrame(raf); } }; }
  function hold(g, v) { g.held = !!v; try { if (g.loop && g.loop.hold) g.loop.hold(!!v); } catch (e) {} }

  /* ------------------------------------------------------------------ answers */
  function curQ(g) { if (g && g.mode === 'build') return g.it ? { kind: 'build', say: g.it.r.w, prompt: '', opts: [] } : null;
    if (!g || !g.qs && !g.cells) return null;
    if (g.mode === 'squares') return g.sel != null ? g.cells[g.sel].q : null;
    if (g.mode === 'ladder') return g.qs[g.rung];
    if (g.mode === 'clock') return g.qs[g.i % g.qs.length];
    return g.qs[g.i]; }
  /* Pay only above chance, and as the answers come: nothing until the round holds 6 right (and 60% in a
     timed run), then the backlog at once and one per right after. The ledger change is what the result
     card prints, so the card can never promise a coin the wallet did not get (T6). */
  const hivePays = () => W.SB_HIVE_PAY !== false;
  function owed(g) { if (g.hub === 'hive' && !hivePays()) return 0;
    if (g.mode === 'build') return (g.phase === 'done' && FC()) ? FC().roundPay(g.rack, g.right, g.asked) : 0;   // Word Forge's own rule (forge-core)
    if (g.mode === 'origins') return g.spelled || 0;
    if (g.mode === 'ladder') return g.rung >= 4 ? g.rung : 0;
    /* the clock has no fixed length, so a lucky early run must not count: while it runs, coins wait for 15
       answers at 60%; when time is up, 6 right at 60% is enough (a slow reader is not a guesser) */
    /* the 60% is of EVERY answer given, comebacks included: only a first try can be right, but a comeback is still
       an answer, so a guesser who spends the minute on comebacks cannot reach 60% on a handful of lucky first tries
       (10 Oct 2026: games-bots T1 — the random bot took 6 coins from 6 lucky first tries among 107 answers) */
    if (g.mode === 'clock') { const tries = g.asked + (g.log || []).filter((x) => x && x.again).length, acc = tries ? g.right / tries : 0; if (acc < 0.6) return 0;
      return (g.phase === 'done' ? g.right >= 6 : g.asked >= 15) ? g.right : 0; }
    return g.right >= 6 ? g.right : 0; }
  function settle(g) { let k = owed(g) - g.paid; while (k-- > 0) { g.paid++; try { payG(g); } catch (e) {} } }
  /* THE CLOCK COUNTS FIRST-TRY RIGHTS ONLY (road to 4.5, P1.20; rubric W2 — the skill gate). A miss on the clock
     costs two seconds, holds while the why is read, and the question COMES BACK three questions later with its options
     turned round (againQ) — and again after that while it is still missed, up to three times. Answering it then is
     retrieval, and good practice, but it is not a first try: it neither counts as asked nor as right, and it never pays.
     So a guesser spends its minute on questions that cannot score: a guess wins 1 in 4, and each miss costs 2 s plus up
     to three questions that cannot count, which holds a random player under a tenth of a perfect player's minute at any
     pace (measured: tests/games-bots.mjs T2b). Returning ONCE was not enough — it bounded a guesser at a seventh, and the
     harness measured 12% at three seconds a question, too near the 15% gate to hold it. */
  /* THE JUICE (road to 4.5, P3.14/P3.15): the hub's own sting on a right answer (SGUI.ding; the plain tone when stings are
     off), a calm shake on the option missed, a pop on the option got, a question card that flips in and a round's end that
     lands — classes drawn only while their moment is fresh (SGUI.fresh), and all of it off under Reduce motion (saga2.css).
     NEVER FOR A RUN: the same sting and the same pop for the first right answer and the tenth; nothing here reads the log. */
  const GAME = (g) => (g && g.mode === 'build') ? 'build' : (g && g.hub === 'hive') ? 'hive' : 'lore';
  const fresh = (at, ms) => !!at && Date.now() - at < (ms || 650);
  function ding(g, ok) { g.fx = Date.now(); if (W.SGUI && SGUI.ding) SGUI.ding(GAME(g), ok); else { try { sfx(ok ? 'correct' : 'wrong'); } catch (e) {} } }
  function againQ(q) { const n = q.opts.length; return Object.assign({}, q, { again: (q.again | 0) + 1, opts: q.opts.slice(1).concat(q.opts.slice(0, 1)), ans: (q.ans + n - 1) % n }); }
  function grade(g, q, i) { const ok = i === q.ans; g.picked = i;
    if (q.again) { g.log.push({ th: q.th, ok, again: 1 }); ding(g, ok); return ok; }   // a comeback: practice, never a first try
    if (!q.two) { g.asked++; if (ok) g.right++; } else { g.two++; }
    g.log.push({ th: q.th, ok, two: !!q.two });
    try { if (q.src === 't' && W.ttBandRecord) ttBandRecord(q.lv || 3, ok); } catch (e) {}
    ding(g, ok);
    if (ok) settle(g); return ok; }

  function pick(i) { const g = G(); if (!g || g.phase !== 'play') return; i = +i; const q = curQ(g); if (!q || g.picked != null || g.held) return;
    if (!(i >= 0 && i < q.opts.length) || (g.hidden && g.hidden.indexOf(i) >= 0)) return;
    if (q.kind === 'origin') { if (q.stage !== 'pick') return; q.langOk = i === q.ans; q.picked = i; q.stage = 'type'; g.typed = '';
      ding(g, q.langOk); render(); focusType(); setTimeout(() => { if (G() === g) say(q.word.w); }, 260); return; }
    stopAud();
    const ok = grade(g, q, i);
    if (g.mode === 'ladder') { if (ok) { g.rung++; settle(g); try { burstConfetti(30); } catch (e) {} if (g.rung >= RUNGS) { finish(g); return; } } else { g.held = true; g.missed = true; }
      render(); if (ok) after(g, 1200, () => { g.picked = null; g.hidden = []; g.hint = ''; g.sentShown = false; if (g.rung >= RUNGS) finish(g); else { render(); speakCur(g); } }); return; }
    if (g.mode === 'squares') { const cell = g.cells[g.sel]; cell.st = ok ? 1 : 2; if (!ok) g.held = true; render();
      if (ok) after(g, 1500, () => nextCell(g)); return; }
    if (g.mode === 'clock') { if (!ok) { if (g.clock) g.clock.add(-Math.min(2, g.clock.left())); else g.left = Math.max(0, g.left - 2000); hold(g, true);
        if ((q.again | 0) < 3) g.qs.splice(g.i + 4, 0, againQ(q)); }   // three questions on, it comes back — until it is right, up to three times
      render(); if (ok) after(g, 450, () => advance(g)); return; }
    if (!ok) g.held = true; render(); if (ok) after(g, 2100, () => advance(g)); }
  /* a right answer may move on by itself; a miss never does (FIX-BEE D3) */
  function after(g, ms, fn) { const tok = g.tok = (g.tok || 0) + 1; g.go = () => { if (G() !== g || g.tok !== tok) return; g.tok++; g.go = null; fn(); };
    setTimeout(() => { if (g.go && g.tok === tok) g.go(); }, ms); }
  function dropMiss(g) { if (g && g.missH) { const h = g.missH; g.missH = null; try { h.close(); } catch (e) {} } }
  function dropKeys(g) { if (g && g.keys) { try { g.keys.destroy(); } catch (e) {} g.keys = null; } }
  function cont() { const g = G(); if (!g) return; dropMiss(g);
    if (g.phase === 'done') { start(g.hub, g.mode); return; }
    if (g.phase === 'intro') { begin(); return; }
    if (g.phase !== 'play') return;
    const q = curQ(g);
    if (q && q.kind === 'origin' && q.stage === 'done') { g.held = false; advance(g); return; }
    if (q && q.kind === 'origin') return;
    if (g.go) { g.go(); return; }
    if (!g.held) return;
    g.held = false; g.go = null;
    if (g.mode === 'ladder') { finish(g); return; }
    if (g.mode === 'squares') { nextCell(g); return; }
    if (g.mode === 'clock') { hold(g, false); advance(g); return; }
    advance(g); }
  function advance(g) { if (G() !== g || g.phase !== 'play') return; g.picked = null; g.held = false; g.typed = '';
    g.i++; if (g.mode !== 'clock' && g.i >= g.n) { finish(g); return; }
    if (g.mode === 'build') buildItem(g);
    /* the clock's list runs on ahead of the child (the bank again, comebacks left out), so a comeback spliced in
       three questions on always lands where it was meant to, however long the minute runs */
    if (g.mode === 'clock' && g.i + 6 >= g.qs.length) g.qs = g.qs.concat(g.qs.filter((x) => !x.again).slice(0, 60));
    render(); speakCur(g); }
  function nextCell(g) { g.picked = null; g.held = false; g.sel = null;
    const L = linesOf(g.cells); if (L > g.lines) { g.lines = L; try { sfx('win'); burstConfetti(70); } catch (e) {} g.lineFlash = L; }
    if (g.cells.every((x) => x.st > 0)) { finish(g); return; } render(); }
  function cell(i) { const g = G(); if (!g || g.phase !== 'play' || g.mode !== 'squares' || g.sel != null) return; i = +i;
    if (!g.cells[i] || g.cells[i].st > 0) return; g.sel = i; g.lineFlash = 0; render(); setTimeout(() => { if (G() === g) speakCur(g); }, 300); }

  /* Origins: the typed word is real spelling evidence, exactly as a drill's is */
  function typeIn(v) { const g = G(); if (g) g.typed = String(v || ''); }
  function typeKey(e) { if (e && e.key === 'Enter') { try { e.preventDefault(); } catch (_) {} submitType(); } }
  function submitType() { const g = G(); if (!g || g.phase !== 'play') return; const q = curQ(g); if (!q || q.kind !== 'origin') return;
    if (q.stage === 'done') { advance(g); return; } if (q.stage !== 'type') return;
    const typed = String(g.typed || '').trim().toLowerCase(); if (!typed) return;
    const w = q.word; const ok = typed === nkey(w.w); q.typed = typed; q.ok = ok; q.stage = 'done';
    g.asked++; if (ok) { g.right++; g.spelled = (g.spelled || 0) + 1; } g.log.push({ th: 'origins', ok });
    try { if (W.logGameWord) logGameWord(nkey(w.w)); if (W.logBand) logBand(w, ok); } catch (e) {}
    try { if (ok) { if (W.markMastered) markMastered(nkey(w.w)); if (W.clearMiss) clearMiss(w.w); } else { if (W.addMiss) addMiss(w); } } catch (e) {}
    ding(g, ok);
    if (ok) settle(g); else g.held = true;
    render(); if (ok) after(g, 1800, () => advance(g)); }
  function focusType() { setTimeout(() => { try { const el = document.querySelector('[data-fkey="qzTyped"]'); if (el) el.focus(); } catch (e) {} }, 40); }

  /* ---- lifelines ---- */
  function life(k) { const g = G(); if (!g || g.mode !== 'ladder' || g.phase !== 'play' || g.picked != null || g.held || !g.life[k]) return;
    const q = g.qs[g.rung];
    if (k === 'fifty') { const wrong = [0, 1, 2, 3].filter((i) => i !== q.ans); const h = hash(q.prompt);
      wrong.sort((a, b) => ((a * 7 + h) % 5) - ((b * 7 + h) % 5)); g.hidden = wrong.slice(0, 2); }
    else if (k === 'sent') { if (!q.sent) { flash('No sentence for this one — try another lifeline'); return; } g.sentShown = true; try { saySentence(q.sent, q.word && q.word.w); } catch (e) {} }
    else if (k === 'rival') { g.rival = rivalSays(g); }
    g.life[k] = 0; render(); }

  /* ---- the end of a round ---- */
  function finish(g) { if (!g || g.phase === 'done') return; stopClock(g); g.phase = 'done'; g.held = false; g.go = null;
    settle(g);
    const h = g.hub, m = g.mode; const r = rec(h);
    const score = m === 'ladder' ? g.rung : g.right; const of = m === 'ladder' ? RUNGS : m === 'clock' ? 0 : (g.n - g.two);
    const had = bestOf(h, m);
    if (W.SB_BESTS) { try { g.newBest = SB_BESTS.put(lkey(h, m), score, of || null) && !!had; } catch (e) {} }
    else if (!had || score > had.r) { r.best[m] = { r: score, n: of }; g.newBest = !!had; }
    /* the level is re-checked once, here: right first try ÷ asked, two-option items left out (§1.7) */
    const pct = g.asked ? g.right / g.asked : 0;   // right first try ÷ asked; a climb's miss is one asked, not right
    g.pct = pct;
    try { if (LV() && LV().after && g.asked > 0) g.lvl = LV().after(lkey(h, m), Math.round(pct * 100)); } catch (e) {}
    g.coins = (W.earnedSoFar ? earnedSoFar() : g.e0 + g.paid) - g.e0;
    try { logActivity(h === 'lore' ? 'lore' : 'hive', hubName(h) + ' · ' + modeOf(h, m).title, { done: g.asked, right: g.right, coins: g.coins }, []); } catch (e) {}
    g.doneAt = Date.now();
    const good = score >= Math.max(1, of * 0.8);
    if (W.SGUI && SGUI.fanfare) SGUI.fanfare(GAME(g), good); else { try { sfx(good ? 'win' : 'level'); } catch (e) {} }
    try { if (good) burstConfetti(90); } catch (e) {}
    try { save(); } catch (e) {}
    render(); }
  function leave() { const g = G(); stopClock(g); stopAud(); if (g && g.mode) { open(g.hub, null); return; } try { app.openGames(); } catch (e) { set({ nav: 'games' }); } }

  /* ---- Hive Mind's theme choice (Classic, Clock) ---- */
  function toggleTh(id) { const g = G(); if (!g || g.phase !== 'intro') return; g.ths = g.ths || [];
    if (id === 'all') g.ths = []; else { const i = g.ths.indexOf(id); if (i >= 0) g.ths.splice(i, 1); else g.ths.push(id); }
    rec(g.hub).ths = g.ths.slice(); render(); }
  function begin() { const g = G(); if (!g || g.phase !== 'intro') return; const lv = trivLv(g.hub, g.mode);
    try { if (W.ttLevelReady && !ttLevelReady(lv)) { if (!g.waiting) { g.waiting = 1; needTriv(lv)(() => { g.waiting = 0; if (G() === g) begin(); }); } return; } } catch (e) {}
    if (g.mode === 'clock') buildClock(g, lv);
    else setQs(g, trivDraw(g.ths && g.ths.length ? g.ths : generalThemes(), lv, 10).map(fromTriv));
    g.e0 = W.earnedSoFar ? earnedSoFar() : 0; render(); afterStart(g); }

  /* ---- sound: the word, the saying, or the question's own clip ---- */
  let _aud = null;
  function stopAud() { try { if (_aud) { _aud.pause(); _aud = null; } } catch (e) {} }
  /* this question's sound and the next ones', fetched before they are asked */
  function ahead(g) { try { voiceReady((g.qs ? g.qs.slice(g.mode === 'ladder' ? g.rung : (g.i || 0) % g.qs.length) : (g.cells || []).map((c) => c && c.q)).slice(0, 12).map((q) => (!q ? '' : q.clip ? 'voice/' + q.clip : q.kind === 'origin' ? q.word.w : q.say || ''))); } catch (e) {} }
  function speakCur(g) { ahead(g); const q = curQ(g); if (!q) return;
    try { if (q.kind === 'origin') { if (q.stage !== 'done') say(q.word.w); return; }
      if (q.clip) { stopAud(); _aud = voicePlay('voice/' + q.clip, { fail: () => { try { say(q.say || q.prompt); } catch (e) {} } }); return; }
      if (q.say) say(q.say); } catch (e) {} }

  /* ------------------------------------------------------------------ BUILD A WORD (road to 4.5, P3.16)
     A drag-to-build item over Word Forge's own cited morpheme table (forge-data.js, GENERATED — never edited here) and its
     rules (forge-core.js: the rack, the grade and the reason a part is wrong — one rule for both games). Hear the word,
     read what it means (masked), and put its parts in order: DRAG a part onto a slot, or TAP a part to drop it in the next
     empty slot (tap a filled slot to take it back), or press 1–9, then Enter (Backspace takes the last part back). The word
     is never on screen until the item is answered: the parts are the options, the slots say only front / root / end. One
     try an item; a miss HOLDS on the shared miss card (the word letter by letter against what was built, forge-core's
     reason, the parts). Easy is the exact parts (practice: it never pays, as Word Forge's Easy); every other level is the
     Medium rack with look-alike parts (a random placer lands a word under 5%, WF1), paid by forge-core's roundPay at the
     round's end — Word Forge's Medium rule, nothing new. Picking parts is not typing: no mastery is written. Shown only
     where Word Forge is: its table signed off, or tester mode. Guard: tests/lore-build.cjs. */
  const BUILD_N = 8;
  const FC = () => W.SB_FORGE_CORE || null;
  const FROWS = () => ((W.SB_FORGE && W.SB_FORGE.rows) || []).filter((r) => r && r.w && r.parts && r.parts.length >= 2 && r.d);
  function buildOpen() { try { return !!((W.SB_FORGE && W.SB_FORGE.signedOff) || (typeof testerOn === 'function' && testerOn())); } catch (e) { return false; } }
  const KIND_NAME = { pre: 'front', root: 'root', suf: 'end' };
  let _bDrag = null, _bDropAt = 0;
  function buildRack(g) { try { return LV() && LV().resolve ? LV().resolve(lkey(g.hub, g.mode)) : 'medium'; } catch (e) { return 'medium'; } }
  /* the round: the word door first (purpose 'forge', the forge's own table), then the least-seen rows by a seed of the
     day and the child — never Math.random; the forge's own record of rows seen is shared, so the two games take turns */
  function buildSetup(g) { const C = FC(); g.rack = buildRack(g) === 'easy' ? 'easy' : 'medium';
    /* Word Forge's own Medium rows (forge.js rowsFor): three parts or a look-alike, so the rack carries decoys */
    let rows = FROWS(); if (g.rack === 'medium') { const r3 = rows.filter((r) => r.parts.length >= 3 || Object.keys(r.confusable || {}).length); if (r3.length >= BUILD_N) rows = r3; }
    if (!C || !rows.length) { g.phase = 'empty'; return; }
    const by = {}; rows.forEach((r) => { by[r.w] = r; }); const out = [];
    try { if (typeof W.nextWords === 'function') (W.nextWords(active(), BUILD_N, { purpose: 'forge' }) || []).forEach((x) => { const r = x && by[x.w]; if (r && out.indexOf(r) < 0) out.push(r); }); } catch (e) {}
    const c = active() || {}; const seen = (c.forge && c.forge.seen) || {}; const R = rec(g.hub); R.bn = (R.bn | 0) + 1;
    const seed = C.hash((c.name || '') + '|' + (W.mastDay ? mastDay() : 0) + '|' + R.bn);
    rows.filter((r) => out.indexOf(r) < 0).map((r) => ({ r, n: seen[r.w] || 0, h: C.hash(r.w + '|' + seed) })).sort((a, b) => a.n - b.n || a.h - b.h)
      .forEach((x) => { if (out.length < BUILD_N) out.push(x.r); });
    g.rows = out.slice(0, BUILD_N); g.n = g.rows.length; g.seed = seed;
    g.phase = g.n >= 5 ? 'play' : 'empty'; if (g.phase === 'play') buildItem(g); }
  function buildItem(g) { const C = FC(), r = g.rows[g.i]; if (!C || !r) { g.it = null; return; }
    g.it = { r, at: Date.now(), slots: r.parts.map(() => null), rack: C.rack(r, g.rack, FROWS(), g.seed).map((t, k) => Object.assign({ id: k, used: false }, t)), done: false, ok: null };
    g.note = ''; try { const f = (active().forge = active().forge || {}); f.seen = f.seen || {}; f.seen[r.w] = (f.seen[r.w] || 0) + 1; } catch (e) {} }
  const bLive = (g) => { const it = g && g.it; return !!(g && g.mode === 'build' && g.phase === 'play' && it && !it.done && !g.held); };
  function bPlace(id, slot) { const g = G(); if (!bLive(g)) return; const it = g.it;
    const t = it.rack.find((x) => x.id === +id); if (!t || t.used) return;
    if (slot == null || slot === '') slot = it.slots.indexOf(null); slot = +slot; if (!(slot >= 0 && slot < it.slots.length)) return;
    const was = it.slots[slot]; if (was) { const wt = it.rack.find((x) => x.id === was.id); if (wt) wt.used = false; }
    it.slots[slot] = { id: t.id, s: t.s, m: t.m, k: t.k }; t.used = true; g.note = ''; try { sfx('tick'); } catch (e) {} render(); }
  function bTake(slot) { const g = G(); if (!bLive(g)) return; const it = g.it, s = it.slots[+slot]; if (!s) return;
    const t = it.rack.find((x) => x.id === s.id); if (t) t.used = false; it.slots[+slot] = null; render(); }
  function bBack() { const g = G(); if (!bLive(g)) return; const it = g.it; for (let k = it.slots.length - 1; k >= 0; k--) if (it.slots[k]) { bTake(k); return; } }
  function bClear() { const g = G(); if (!bLive(g)) return; g.it.slots.forEach((s, k) => { if (s) { const t = g.it.rack.find((x) => x.id === s.id); if (t) t.used = false; g.it.slots[k] = null; } }); render(); }
  function bCheck() { const g = G(); if (!bLive(g)) return; const it = g.it, r = it.r, C = FC();
    if (it.slots.indexOf(null) >= 0) { g.note = 'Fill every slot first — this word has ' + r.parts.length + ' parts.'; render(); return; }
    const res = C.grade(r, it.slots.map((x) => x && x.s)); it.done = true; it.ok = res.ok;
    it.built = C.join(it.slots.map((x) => x.s), r.kinds).word; it.why = (res.wrong.map((x) => x.reason).filter(Boolean)[0] || '').replace(/\*/g, '');
    g.asked++; if (res.ok) g.right++; g.log.push({ th: 'build', ok: res.ok, w: r.w });
    ding(g, res.ok);
    if (res.ok) { render(); after(g, 1700, () => advance(g)); return; }
    g.held = true; render(); }
  /* the keys: 1–9 a part (the number on its tile), Backspace the last part back, Enter checks (or moves on) */
  function bKey(e, g) { const it = g.it; if (!it) return false;
    if (/^[1-9]$/.test(e.key)) { const t = it.rack[+e.key - 1]; if (t && !it.done && !g.held) { e.preventDefault(); bPlace(t.id); } return true; }
    if (e.key === 'Backspace' || e.key === 'Delete') { if (!it.done) { e.preventDefault(); bBack(); } return true; }
    if (e.key === 'Enter') { if (!it.done && !g.held) { e.preventDefault(); bCheck(); return true; } return false; }
    return false; }
  /* drag a part onto a slot (mouse, pen or finger); a press that does not move is a tap and places it in the next slot */
  function bDown(e) { const t = e.target && e.target.closest && e.target.closest('.qzb-tile'); if (!t || t.disabled || !bLive(G())) return;
    _bDrag = { id: +t.getAttribute('data-tile'), x: e.clientX, y: e.clientY, el: null, src: t, pid: e.pointerId }; }
  function bMove(e) { const d = _bDrag; if (!d || (d.pid != null && e.pointerId !== d.pid)) return;
    if (!d.el && Math.abs(e.clientX - d.x) + Math.abs(e.clientY - d.y) < 8) return;
    if (!d.el) { d.el = d.src.cloneNode(true); d.el.classList.add('qzb-ghost'); d.el.removeAttribute('data-act'); document.body.appendChild(d.el); d.src.classList.add('lift'); }
    d.el.style.left = e.clientX + 'px'; d.el.style.top = e.clientY + 'px'; e.preventDefault();
    document.querySelectorAll('.qzb-slot.over').forEach((x) => x.classList.remove('over'));
    const s = slotAt(e.clientX, e.clientY); if (s) s.classList.add('over'); }
  function slotAt(x, y) { const els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)];
    for (const el of els) { const s = el && el.closest && el.closest('.qzb-slot'); if (s) return s; } return null; }
  function bUp(e) { const d = _bDrag; if (!d || (d.pid != null && e.pointerId !== d.pid)) return; _bDrag = null;
    if (!d.el) return;   // no movement: a tap — the click places it
    d.el.remove(); try { d.src.classList.remove('lift'); } catch (er) {}
    const s = slotAt(e.clientX, e.clientY); _bDropAt = 0;
    if (s) bPlace(d.id, +s.getAttribute('data-slot')); else render();
    _bDropAt = Date.now(); }   // the click that follows a drop is not a tap
  if (!W._qzbDrag) { W._qzbDrag = 1; document.addEventListener('pointerdown', bDown, true); document.addEventListener('pointermove', bMove, { capture: true, passive: false });
    document.addEventListener('pointerup', bUp, true);
    document.addEventListener('pointercancel', () => { if (_bDrag && _bDrag.el) { _bDrag.el.remove(); try { _bDrag.src.classList.remove('lift'); } catch (e) {} } _bDrag = null; }, true); }
  function buildCard(g) { const it = g.it, C = FC(); if (!it || !C) return ''; const r = it.r, n = r.parts.length;
    const flip = fresh(it.at, 400) ? ' sg-fx-in' : '';
    const slots = it.slots.map((x, k) => { const res = it.done ? (x && x.s === r.parts[k] ? ' ok' : ' no') : '';
      return `<button class="qzb-slot${x ? ' full ' + x.k : ''}${res}" data-act="qzbSlot" data-arg="${k}" data-slot="${k}"${it.done ? ' disabled' : ''} aria-label="${escA('Slot ' + (k + 1) + ' of ' + n + ', the ' + KIND_NAME[r.kinds[k]] + (x ? ': ' + x.s + '. Tap to take it back' : ', empty'))}">` +
        (x ? `<b>${esc(x.s)}</b><i>${esc(x.m)}</i>` : `<span class="qzb-sk">${KIND_NAME[r.kinds[k]]}</span>`) + '</button>'; }).join('<span class="qzb-plus" aria-hidden="true">+</span>');
    const live = it.done ? (it.ok ? 'Right. ' + C.combine(r) + '.' : '') : 'Word ' + (g.i + 1) + ' of ' + g.n + '. Listen, then build the word from its parts.';
    const got = it.done && it.ok ? `<div class="qz-ok qzb-got" role="status">${ic('check', 16)} <b>${esc(r.w)}</b> <span class="qz-okf">${esc(C.mean ? C.mean(r) : r.partMeanings.join(' + '))}</span></div>` : '';
    return `<div class="qz-card qz-ask l2 qzb-card${flip}" data-live-prompt="${escA(live)}">
      <div class="qzb-top"><button class="qz-hear" data-act="qzHear" aria-label="Hear the word">${ic('volume', 24)} <span class="qz-hlab">Hear it</span></button><div class="qz-sub">Build the word that means</div></div>
      <div class="qz-q qzb-mean">${esc(clip(maskOf(r.d, r.w), 140))}</div>
      <div class="qzb-slots${it.done && it.ok ? ' sg-fx-pop' : ''}" role="group" aria-label="The word's parts, in order">${slots}</div>
      ${got}${g.note ? `<div class="qzb-note" role="status">${esc(g.note)}</div>` : ''}</div>`; }
  function buildCtl(g) { const it = g.it; if (!it) return '';
    if (it.done) return it.ok ? `<button class="qz-go sg-btn" data-act="qzGo">Next${KB}</button>`
      : (W.SGUI && SGUI.miss) ? '' : `<div class="qz-miss"><div class="qz-mans">${ic('close', 16)} Not this time. The word: <b>${esc(it.r.w)}</b> — ${esc(FC().order(it.r))}</div>${it.why ? `<div class="qz-fact">${esc(it.why)}</div>` : ''}<button class="qz-go" data-act="qzGo">Continue${KB}</button></div>`;
    const tiles = it.rack.map((t, k) => `<button class="qzb-tile ${t.k}${t.used ? ' used' : ''}" data-act="qzbTile" data-arg="${t.id}" data-tile="${t.id}"${t.used ? ' disabled aria-hidden="true"' : ''} aria-label="${escA(t.s + ', ' + t.m + ' (key ' + (k + 1) + ')')}"><span class="qzb-k" aria-hidden="true">${k + 1}</span><b>${esc(t.s)}</b><i>${esc(t.m)}</i></button>`).join('');
    const full = it.slots.indexOf(null) < 0;
    return `<div class="qzb-ctl"><div class="qzb-rack" role="group" aria-label="Parts: drag one to a slot, or tap it">${tiles}</div>
      <div class="qzb-acts"><button class="qz-ll" data-act="qzbClear"${it.slots.some(Boolean) ? '' : ' disabled'}>${ic('retry', 15)} Clear</button><button class="qz-go sg-btn qzb-check" data-act="qzbCheck"${full ? '' : ' disabled'}>Check${KB}</button></div></div>`; }

  /* ------------------------------------------------------------------ views */
  const ic = (n, s) => { try { return iconSVG(n, s || 18, 2.3); } catch (e) { return ''; } };
  const KB = ' <span class="sg-kbd" aria-hidden="true">Enter</span>';   // hidden where there is no keyboard (saga2.css)
  function art(h, m, size) { try {
    if (h === 'hive') { const A = W.SB_TT_ICON_ART || {}; const a = A[m.art]; if (a) return '<span class="qz-art" aria-hidden="true">' + a.replace('<svg ', '<svg width="' + size + '" height="' + size + '" ') + '</span>'; }
    if (W.SB_ICON_ART && SB_ICON_ART[m.ic]) return '<span class="qz-art" aria-hidden="true">' + SB_ICON_ART(m.ic, { size }) + '</span>';
    return '<span class="qz-art" aria-hidden="true">' + ic(m.ic || 'star', size * 0.7) + '</span>'; } catch (e) { return ''; } }
  function plate(h) { try { return W.SB_PLATE ? SB_PLATE(h) : ''; } catch (e) { return ''; } }
  function coinsToday() { try { const c = active(); const L = (W.BZ_WALLET && W.walletWho) ? BZ_WALLET.ledger(walletWho(c)) : [];
      const d = new Date().toDateString(); return L.filter((x) => x.a === BEE_APP && x.n > 0 && x.why !== 'migrated' && new Date(x.t).toDateString() === d).reduce((a, x) => a + x.n, 0); } catch (e) { return 0; } }
  function goodDays() { try { return W.goodDaysThisWeek ? goodDaysThisWeek(active()) : 0; } catch (e) { return 0; } }
  const coin = (n) => (W.coinAmt ? coinAmt(n, 15) : n + ' coins');
  const kit = () => !!(W.SGUI && SGUI.stage && W.SB_HUB);
  function stage(h, o) {
    /* the shared stage (§5.0): the painted plate by name, so Light and Dusk each get their own painting */
    if (kit()) { try { return SGUI.stage({ plate: h, name: h, cls: 'qz-kit qz-' + h + (o.cls ? ' ' + o.cls : ''), label: hubName(h), hud: o.hud, play: o.play, controls: o.controls || '' }); } catch (e) {} }
    const p = plate(h);
    return `<div class="qz-stage qz-${h}${o.cls ? ' ' + o.cls : ''}"${p ? ` data-plate style="--qz-plate:url('${escA(p)}')"` : ''}>
      <div class="qz-hud"><div class="qz-hl">${o.hud.left || ''}</div><div class="qz-hc">${o.hud.center || ''}</div><div class="qz-hr">${o.hud.right || ''}</div></div>
      <div class="qz-play">${o.play}</div>${o.controls ? `<div class="qz-ctl">${o.controls}</div>` : ''}</div>`; }
  const top = (act, label) => kit() ? '' : `<div class="qz-top">${W.backPill ? backPill(act, label, null) : `<button data-act="${act}">← ${esc(label)}</button>`}</div>`;
  /* a HUD stat in the kit's shape (icon · number · label; the label hides on a phone) */
  const stat = (k, v, id, icn) => `<span class="sg-st-ic">${ic(icn || 'star', 16)}</span><span class="sg-st-n qz-sv"${id ? ` id="${id}"` : ''}>${v}</span><span class="sg-st-t">${k}</span>`;
  /* the way back to the hub sits in the left stat, so the mirrored HUD stays mirrored */
  const backIn = (h) => `<button type="button" class="qz-back sg-exit" data-act="qzBack" aria-label="${escA('Back to ' + hubName(h))}">${ic('close', 22)}</button>`;
  /* the middle of the row: what this is, and how far along it is (blocks, one a question). `under` is a line in its place */
  const title = (t, short, under) => `<div class="sg-mid"><h1 class="sg-st-title qz-ttl"><span class="qz-tl">${esc(t)}</span>${short ? `<span class="qz-ts">${esc(short)}</span>` : ''}</h1>${under || ''}</div>`;
  const prog = (i, n) => (W.SGUI && SGUI.prog ? SGUI.prog(i, n) : '');
  const under = (t) => `<span class="sg-under">${t}</span>`;
  const hero = (id) => (W.SGUI && SGUI.hero ? SGUI.hero(id) : '');

  function hubView(h) { const r = rec(h);
    const modes = MODES[h].filter((m) => !m.gate || m.gate()).map((m) => ({ id: m.id, title: m.title, promise: m.promise(), art: art(h, m, 64), best: bestTxt(h, m.id), isNew: !r.seen[m.id], last: r.last === m.id }));
    const hud = { left: stat('good days this week', goodDays(), '', 'sparkle'), right: stat('coins today', coinsToday(), '', 'star') };
    try { (W.SB_HUB_OPEN = W.SB_HUB_OPEN || {})[h] = h === 'lore' ? (id) => app.openLore(id) : (id) => app.openHive(id); } catch (e) {}
    /* the shared hub screen (§4.0): its own HUD — good days on the left, coins today on the right */
    if (kit()) { try { return SB_HUB({ key: h, title: hubName(h), plate: h, last: r.last || '', modes: modes.map((m) => Object.assign({}, m, { last: undefined })) }); } catch (e) {} }
    const tiles = modes.map((m) => `<div class="qz-tile${m.last ? ' last' : ''}">
        <button class="qz-tile-go" data-act="hubMode" data-arg="${h}/${m.id}" aria-label="${escA(m.title + '. ' + m.promise + (m.best ? ' ' + m.best : ''))}">
          ${m.isNew ? '<span class="qz-new" aria-hidden="true"></span>' : ''}${m.art}
          <span class="qz-tt">${esc(m.title)}</span><span class="qz-tp">${esc(m.promise)}</span>
          <span class="qz-tb">${m.best ? esc(m.best) : (m.last ? 'Last played' : '&nbsp;')}</span></button>
        <span class="qz-chip">${chip(h, m.id)}</span></div>`).join('');
    return top('openGames', 'Play') + stage(h, { hud: { left: hud.left, center: title(hubName(h)), right: hud.right },
      play: `<div class="qz-tiles qz-n${modes.length}">${tiles}</div>`, cls: 'qz-hubst' }); }

  const SHORT = { 'Idioms & Similes': 'Idioms', 'Against the Clock': 'Clock' };
  function hudFor(g) { const m = modeOf(g.hub, g.mode); const T = (u) => title(m.title, SHORT[m.title], u); const left = backIn(g.hub);
    if (g.mode === 'clock') return { left, center: T(under(g.right + ' right')), right: stat('left', fmtT(g.left), 'qz-time', 'timer') };
    if (g.mode === 'ladder') return { left, center: T(prog(g.rung, RUNGS)), right: stat('climbed', String(g.rung), '', 'steps') };
    if (g.mode === 'squares') return { left, center: T(under(g.lines === 1 ? '1 line' : g.lines + ' lines')), right: stat('claimed', String(g.cells.filter((x) => x.st === 1).length), '', 'grid') };
    return { left, center: T(prog(g.i, g.n)), right: stat('right', String(g.right), '', 'check') }; }

  function visual(q) { if (q.svg) return `<div class="qz-vis">${q.svg}</div>`;
    if (q.vis) return `<div class="qz-vis qz-emo"${q.sil ? ' style="filter:brightness(0) opacity(.82)"' : ''}>${esc(q.vis)}</div>`; return ''; }
  function optsHTML(g, q, cls) { return `<div class="qz-opts${cls ? ' ' + cls : ''}" role="group" aria-label="Answers">${q.opts.map((o, i) => {
      const hid = g.hidden && g.hidden.indexOf(i) >= 0; const done = g.picked != null || (q.kind === 'origin' && q.stage !== 'pick');
      const picked = q.kind === 'origin' ? q.picked : g.picked;
      const st = done ? (i === q.ans ? ' right' : i === picked ? ' wrong' : ' dim') : '';
      const mark = done && i === q.ans ? ic('check', 16) : done && i === picked ? ic('close', 16) : '';
      const fx = done && i === picked && fresh(g.fx) ? (i === q.ans ? ' sg-fx-pop' : ' sg-fx-shake') : '';
      return hid ? `<span class="qz-opt gone" aria-hidden="true"></span>` : `<button class="qz-opt sg-ans${st}${fx}${String(o).length > 60 ? ' long' : ''}" data-act="qzPick" data-arg="${i}"${done ? ' disabled' : ''}><span class="qz-k sg-ans-k" aria-hidden="true">${i + 1}</span><span class="qz-ot">${esc(o)}</span>${mark ? `<span class="qz-mk">${mark}</span>` : ''}</button>`; }).join('')}</div>`; }
  /* the miss card: the question, the right answer, and why — SGUI.missQ when the kit is in */
  function missHTML(g, q) {
    if (W.SGUI && SGUI.missQ) return optsHTML(g, q);   // the kit's card covers the window; the marked answers stay under it
    return `<div class="qz-miss" data-live-prompt="${escA('Not this time. The answer is ' + q.opts[q.ans] + '.')}">
      <div class="qz-mans">${ic('close', 16)} Not this time. The answer: <b>${esc(q.opts[q.ans])}</b></div>
      ${g.picked != null && q.opts[g.picked] != null ? `<div class="qz-mpick">You picked: ${esc(clip(q.opts[g.picked], 90))}</div>` : ''}
      ${q.fact ? `<div class="qz-fact"><b>${ic('bulb', 15)} Did you know?</b> ${esc(q.fact)}</div>` : ''}
      <button class="qz-go" data-act="qzGo">${g.mode === 'ladder' ? 'See my climb' : 'Continue'}${KB}</button></div>`; }
  function rightHTML(q) { return `<div class="qz-ok" role="status"><span class="qz-okh">${esc(YES[hash(q.prompt || '') % YES.length])}</span>${q.fact ? ` <span class="qz-okf">${esc(clip(q.fact, 150))}</span>` : ''}</div>`; }
  const YES = ['Got it!', 'Yes!', 'Spot on!', 'That\u2019s it!'];   // the same question always gets the same one: no run is counted
  const isHeld = (g, q) => g.held && g.picked != null && g.picked !== q.ans;
  function qCard(g, q, extra) { const qk = (g.mode === 'ladder' ? 'r' + g.rung : g.mode === 'squares' ? 's' + g.sel : 'q' + g.i) + '|' + (q.prompt || '');
    if (g._qk !== qk) { g._qk = qk; g.qAt = Date.now(); }
    const flip = fresh(g.qAt, 400) ? ' sg-fx-in' : '';
    const held = g.held && g.picked != null && g.picked !== q.ans; const right = g.picked != null && g.picked === q.ans;
    const num = g.mode === 'ladder' ? 'Rung ' + (g.rung + 1) + ' of ' + RUNGS + '. ' : g.mode === 'clock' || g.mode === 'squares' ? '' : 'Question ' + (g.i + 1) + ' of ' + g.n + '. ';
    const len = String(q.prompt || '').length;
    return `<div class="qz-card qz-ask${q.big ? ' big' : len > 150 ? ' l3' : len > 90 ? ' l2' : len > 45 ? ' l1' : ''}${flip}" data-live-prompt="${escA(num + (q.big ? q.prompt + '. ' + (q.sub || '') : (q.sub ? q.sub + ' ' : '') + q.prompt))}">
      ${q.label && q.label !== modeOf(g.hub, g.mode).title ? `<div class="qz-tag">${esc(q.label)}</div>` : ''}${q.again ? `<div class="qz-again">${ic('retry', 13)} Back again — practice, it does not score</div>` : ''}${visual(q)}
      ${q.aud || q.say ? `<button class="qz-hear" data-act="qzHear" aria-label="Hear it">${ic('volume', 24)} <span class="qz-hlab">Hear it</span></button>` : ''}
      ${q.big ? `<div class="qz-big">${esc(q.prompt)}</div><div class="qz-sub">${esc(q.sub || '')}</div>` : `${q.sub ? `<div class="qz-sub">${esc(q.sub)}</div>` : ''}<div class="qz-q">${esc(q.prompt)}</div>`}
      ${q.two ? '<div class="qz-two">True or false — just for fun: this one never counts toward your level.</div>' : ''}
      ${extra || ''}${right ? rightHTML(q) : ''}</div>`; }

  function playView(g) { const h = g.hub, m = g.mode; const hud = hudFor(g);
    if (m === 'squares' && g.sel == null) {
      const cells = g.cells.map((c, i) => `<button class="qz-cell s${c.st}" data-act="qzCell" data-arg="${i}"${c.st ? ' disabled' : ''} aria-label="${escA(c.label + (c.st === 1 ? ', claimed' : c.st === 2 ? ', missed' : ''))}">
          <span class="qz-cn" aria-hidden="true">${i + 1}</span>${c.st === 1 ? ic('star', 26) : c.st === 2 ? ic('close', 24) : cellArt(c.th)}<span class="qz-cl">${esc(c.label)}</span></button>`).join('');
      const line = g.lineFlash ? `<div class="qz-line" role="status">${ic('sparkle', 16)} Line ${g.lineFlash}! ${g.lineFlash === 1 ? 'Your first line.' : 'Another line.'}</div>` : '';
      return stage(h, { hud, play: `<div class="qz-board">${cells}</div>${line}`, controls: `<div class="qz-hint">Pick a square</div>` }); }
    const q = curQ(g); if (!q) return stage(h, { hud, play: W.hiveLoader ? hiveLoader('…') : '' });
    if (m === 'build') return stage(h, { hud, play: buildCard(g), controls: buildCtl(g) });
    if (q.kind === 'origin') return stage(h, { hud, play: originCard(g, q), controls: q.stage === 'pick' ? optsHTML(g, q) : q.stage === 'type' && kbd() ? '<div id="qz-keys" class="qz-keys"></div>' : '' });
    let extra = '';
    if (m === 'ladder') { const rv = g.rival && g.picked == null ? `<div class="qz-rival">${g.rival.id && W.SB_AVATAR ? `<span class="qz-rav">${SB_AVATAR(g.rival.id, 34)}</span>` : ''}<span><b>${esc(g.rival.name)}:</b> ${g.rival.sure ? 'I’m fairly sure it’s' : 'I think it might be'} <b>${g.rival.pick + 1}</b>.</span></div>` : '';
      extra = (g.sentShown && q.sent ? `<div class="qz-sent">${ic('volume', 15)} ${esc(q.sent)}</div>` : '') + rv; }
    /* a held miss takes the answers' place: the question stays, the answer and why sit where the child was looking */
    const ctl = isHeld(g, q) ? missHTML(g, q) : optsHTML(g, q);
    const play = m === 'ladder' ? `<div class="qz-ladcol"><div class="qz-ladwrap">${qCard(g, q, extra)}${comb(g)}</div>${ladderCtl(g)}</div>` : `<div class="qz-askcol">${qCard(g, q, extra)}<div class="sg-pal" aria-hidden="true">${hero(h)}</div></div>`;
    return stage(h, { hud, play, controls: ctl, cls: g.picked != null && g.picked === q.ans ? 'is-right' : '' }); }
  const CELL_IC = { meanings: 'book', idioms: 'bulb', similes: 'sparkle' };
  function cellArt(th) { try { const A = (W.SB_TT_ICON_ART || {})[th];
      if (A) return '<span class="qz-cart" aria-hidden="true">' + A.replace('<svg ', '<svg width="44" height="44" ') + '</span>';
      const k = CELL_IC[th]; if (k && W.SB_ICON_ART && SB_ICON_ART[k]) return '<span class="qz-cart" aria-hidden="true">' + SB_ICON_ART(k, { size: 40 }) + '</span>'; } catch (e) {} return ''; }
  function ladderCtl(g) { const L = g.life; const b = (k, label, icn) => `<button class="qz-ll${L[k] ? '' : ' used'}" data-act="qzLife" data-arg="${k}"${L[k] && g.picked == null ? '' : ' disabled'}>${ic(icn, 15)} ${label}</button>`;
    return `<div class="qz-lls">${b('fifty', '50:50', 'grid')}${b('sent', '<span class="qz-long">Hear it in a sentence</span><span class="qz-short">Sentence</span>', 'volume')}${b('rival', '<span class="qz-long">Ask a rival</span><span class="qz-short">Rival</span>', 'users')}
      <button class="qz-ll qz-exit" data-act="qzStop"${g.picked != null ? ' disabled' : ''}>${ic('arrowLeft', 15)} <span class="qz-long">Stop climbing</span><span class="qz-short">Stop</span></button></div>`; }
  /* the ladder is a column of honeycomb cells — numbers only, no money */
  function comb(g) { let out = ''; for (let r = RUNGS - 1; r >= 0; r--) { const cls = r < g.rung ? ' done' : r === g.rung && g.phase === 'play' ? ' on' : '';
      out += `<span class="qz-rung${cls}${r % 4 === 3 ? ' mark' : ''}"><span>${r + 1}</span></span>`; }
    return `<div class="qz-comb" aria-label="Rung ${Math.min(RUNGS, g.rung + 1)} of ${RUNGS}">${out}</div>`; }
  function originCard(g, q) { const w = q.word;
    const asking = q.stage === 'pick';
    let body = `<div class="qz-q">${asking ? 'Where does this word come from?' : q.stage === 'type' ? 'Now spell it.' : ''}</div><button class="qz-hear big" data-act="qzHear">${ic('volume', 24)} Hear the word</button>`;
    if (q.stage !== 'pick') body += `<div class="qz-lang ${q.langOk ? 'ok' : 'no'}">${ic(q.langOk ? 'check' : 'close', 18)} ${q.langOk ? 'Yes! It came into English from' : 'It came into English from'} <b>${esc(q.lang)}</b>.</div>`;
    if (q.stage === 'type') body += `<input class="qz-in" data-inp="qzType" data-key="qzKey" data-fkey="qzTyped"${kbd() ? ' readonly inputmode="none"' : ''} value="${escA(g.typed || '')}" placeholder="type the word" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" aria-label="Type the word you heard">
      <button class="qz-go sg-btn" data-act="qzSubmit">Check${KB}</button>`;
    if (q.stage === 'done') { const note = [q.lang + (q.fact ? ' — ' + q.fact : '')];
      if (q.ok) body += `<div class="qz-ok" role="status">${ic('check', 16)} <b>${esc(w.w)}</b> is right. <span class="qz-okf">${esc(note[0])}</span></div><button class="qz-go sg-btn" data-act="qzGo">Next${KB}</button>`;
      else { body += (W.SGUI && SGUI.miss) ? `<div class="qz-lang no">${ic('close', 16)} Not this time.</div>` : ((W.missFeedbackHTML ? missFeedbackHTML(w, q.typed, { head: 'Here is the word, letter by letter' }) : `<div class="qz-mans">The word: <b>${esc(w.w)}</b></div>`)
          + `<div class="qz-fact"><b>${ic('bulb', 15)} Where it comes from</b> ${esc(note[0])}</div><button class="qz-go" data-act="qzGo">Continue${KB}</button>`); } }
    const c = `<div class="qz-card qz-ask l1" data-live-prompt="Listen, then pick the language the word came from.">${body}</div>`;
    return kbd() && q.stage === 'type' ? c : `<div class="qz-askcol">${c}<div class="sg-pal" aria-hidden="true">${hero(g.hub)}</div></div>`; }

  /* touch screens type on the kit's keyboard (§1.6: keys ≥ 40px, never under the tab bar); desktops on their own */
  function kbd() { try { return !!(W.SGUI && SGUI.keys && W.matchMedia && matchMedia('(pointer: coarse)').matches); } catch (e) { return false; } }
  function introView(g) { const ths = generalThemes(); const sel = g.ths || []; const m = modeOf(g.hub, g.mode);
    const pick = g.pickTh || sel.length;
    const chips = ths.map((id) => { const on = sel.indexOf(id) >= 0; const A = (W.SB_TT_ICON_ART || {})[id];
      const pic = A ? `<span class="qz-thic" aria-hidden="true">${A.replace('<svg ', '<svg width="26" height="26" ')}</span>` : '';
      return `<button class="qz-th${on ? ' on' : ''}" data-act="qzTh" data-arg="${id}" aria-pressed="${on}">${pic}<span>${esc(themeLabel(id))}</span></button>`; }).join('');
    /* two choices, not twenty-seven: everything mixed, or your own topics (which open the list) */
    const two = `<div class="qz-two2" role="group" aria-label="What to ask about"><button class="qz-c2${pick ? '' : ' on'}" data-act="qzTh" data-arg="all" aria-pressed="${!pick}">Everything</button><button class="qz-c2${pick ? ' on' : ''}" data-act="qzPickTh" aria-pressed="${!!pick}">${sel.length ? sel.length + (sel.length === 1 ? ' topic' : ' topics') : 'Pick topics'}</button></div>`;
    const best = bestTxt(g.hub, g.mode);
    return stage(g.hub, { cls: 'qz-start', hud: { left: backIn(g.hub), center: title(hubName(g.hub)), right: stat('coins today', coinsToday(), '', 'coin') },
      play: `<div class="qz-card qz-intro${pick ? ' pick' : ''}"><div class="sg-big">${esc(m.title)}</div><p class="sg-lead">${esc(m.promise())}${best ? ' ' + esc(best) + '.' : ''}</p>${pick ? `<div class="qz-ths">${chips}</div>` : `<div class="sg-herobox">${hero(g.hub)}</div>`}</div>`,
      controls: `${two}<div class="qz-lvrow">${chip(g.hub, g.mode)}</div><button class="qz-go sg-btn" data-act="qzBegin">Play${KB}</button>` }); }

  /* the end of a round: one huge number, then what it paid, then again or out */
  function doneView(g) { const m = modeOf(g.hub, g.mode); const of = g.mode === 'ladder' ? RUNGS : g.mode === 'clock' ? 0 : g.n - g.two; const num = g.mode === 'ladder' ? g.rung : g.right;
    const big = g.mode === 'ladder' ? 'Rung ' + g.rung + ' of ' + RUNGS : g.mode === 'clock' ? g.right + ' right first try' : g.right + ' of ' + of + ' right';
    const back = g.mode === 'clock' ? g.log.filter((x) => x.again).length : 0;
    const sub = g.mode === 'ladder' ? (g.rung >= RUNGS ? 'The whole ladder, every rung.' : g.missed ? 'The climb ends on a miss.' : 'You stopped climbing.')
      : g.mode === 'clock' ? (g.asked ? g.asked + ' new questions in 60 seconds' + (back ? ', and ' + back + ' came back for another look' : '') + '.' : 'No answers this time.') : g.mode === 'squares' ? g.lines + (g.lines === 1 ? ' line' : ' lines') + ' made.' : '';
    const pay = g.coins > 0 ? `<div class="qz-pay sg-pay">+${g.coins} coin${g.coins === 1 ? '' : 's'}</div>`
      : `<div class="qz-nopay">${g.hub === 'hive' && !hivePays() ? 'Just for fun: no coins in this hub.' : g.mode === 'build' ? (g.rack === 'easy' ? 'Easy is practice. Coins start at Medium.' : 'Build half the words and every word you built pays a coin.') : g.mode === 'ladder' ? 'Climb four rungs and every rung pays a coin.' : g.mode === 'clock' ? 'Six right, at least six in ten, and every right answer pays a coin.' : 'Half right pays a coin for every right answer.'}</div>`;
    const L = g.lvl || {}; const names = LVL_NAME;
    const up = L.offerUp ? (LV() && LV().upButton ? LV().upButton(lkey(g.hub, g.mode), L) : `<button class="qz-up" data-act="qzUp">Ready for ${esc(names[L.offerUp] || names[nextUp(L.level)] || 'the next level')}?</button>`) : '';
    const lvl = L.dropped ? `<div class="qz-lvl">${esc(L.line || ('Let\u2019s warm up on ' + (names[L.level] || L.level) + '. You can move back up any time.'))}</div>`
      : up ? `<div class="qz-lvl">${up}</div>` : '';
    return stage(g.hub, { cls: 'sg-end', hud: { left: backIn(g.hub), center: title(m.title, SHORT[m.title]), right: stat('coins today', coinsToday(), '', 'coin') },
      play: `<div class="qz-card qz-done${fresh(g.doneAt, 900) ? ' sg-fx-done' : ''}" data-live-prompt="${escA(big + '. ' + sub)}"><div class="qz-dh">${g.newBest ? 'A new best!' : 'Round done'}</div>
        <div class="sg-score" role="img" aria-label="${escA(big)}"><b>${num}</b><span>${g.mode === 'clock' ? 'right<br>first try' : g.mode === 'ladder' ? 'of ' + of + '<br>rungs' : 'of ' + of + '<br>right'}</span></div>
        <div class="sg-herobox">${hero('trophy')}</div>${sub ? `<div class="qz-sub">${esc(sub)}</div>` : ''}${pay}${lvl}</div>`,
      controls: `<button class="qz-go sg-btn" data-act="qzGo">Play again${KB}</button><button class="qz-go alt sg-btn" data-act="qzBack">All games in ${esc(hubName(g.hub))}</button>` }); }
  const ORDER = ['easy', 'medium', 'hard', 'champ'];
  function nextUp(l) { const i = ORDER.indexOf(l); return ORDER[Math.min(ORDER.length - 1, i + 1)] || 'medium'; }
  function up() { const g = G(); if (!g || !g.lvl || !LV()) return; try { LV().set(lkey(g.hub, g.mode), g.lvl.offerUp || nextUp(g.lvl.level)); } catch (e) {} g.lvl = null; render(); }

  function view() { const h = state.nav === 'hive' ? 'hive' : 'lore'; let g = G(); css();
    if (!g || g.hub !== h) { g = state.qz = { hub: h, mode: null, phase: 'hub' }; }
    setTimeout(mount, 0);
    if (!g.mode) return hubView(h);
    const back = top('qzBack', hubName(h));
    const mt = modeOf(h, g.mode).title;
    const wait = { left: backIn(h), center: title(mt, SHORT[mt]), right: stat('coins today', coinsToday(), '', 'coin') };
    if (g.phase === 'loading') return back + stage(h, { hud: wait, play: (W.hiveLoader ? hiveLoader('getting the questions ready…') : 'Loading…') });
    if (g.phase === 'empty') return back + stage(h, { hud: wait,
      play: `<div class="qz-card sg-panel"><div class="qz-q">There are not enough questions at this level yet.</div><div class="qz-sub">Try another level, or another game.</div><div class="qz-lvrow">${chip(h, g.mode)}</div></div>`,
      controls: `<button class="qz-go sg-btn" data-act="qzBack">All games in ${esc(hubName(h))}</button>` });
    if (g.phase === 'intro') return back + introView(g);
    if (g.phase === 'done') return back + doneView(g);
    return back + playView(g); }
  /* after each paint: the shared miss cards (SGUI.missQ / SGUI.miss) go into their hosts */
  function fit() { try { const st = document.querySelector('#root .qz-stage'); if (!st) return;
      const r = st.getBoundingClientRect(); const z = st.offsetHeight ? r.height / st.offsetHeight : 1;
      const bar = document.querySelector('.sb-tabbar'); const br = bar && bar.getClientRects().length ? bar.getBoundingClientRect() : null;
      const bottom = (br && br.height && br.top < innerHeight) ? br.top : innerHeight;
      const top = r.top + (window.scrollY || 0);   // where it sits with the page at the top
      const h = Math.max(380, Math.floor((bottom - top - 10) / (z || 1)));
      if (st.classList.contains('qz-hubst')) { st.style.minHeight = h + 'px'; return; }
      st.style.height = h + 'px'; } catch (e) {} }
  if (!W._qzFit) { W._qzFit = 1; window.addEventListener('resize', () => { if (state && (state.nav === 'lore' || state.nav === 'hive')) fit(); }); }
  function mount() { if (!kit()) fit(); const g = G(); if (!g || g.phase !== 'play') { if (g) dropKeys(g); return; } const q = curQ(g); if (!q) return;
    if (!(q.kind === 'origin' && q.stage === 'type')) dropKeys(g);
    /* the shared miss cards go on <body>: an app re-render (a lazy file landing, a toast) cannot take them
       away mid-read, and SGUI.held keeps every clock still until Continue (Enter or a tap) */
    try { if (W.SGUI && SGUI.missQ && !g.missH && q.kind !== 'origin' && isHeld(g, q)) { let h = null;
        h = SGUI.missQ(document.body, { q: q.prompt, a: q.opts[q.ans], f: q.fact }, q.opts[g.picked],
          { head: g.mode === 'ladder' ? 'The climb ends here. Here is the answer.' : undefined, onContinue: () => { if (G() === g && g.missH === h) { g.missH = null; cont(); } } });
        g.missH = h; } } catch (e) {}
    try { if (W.SGUI && SGUI.miss && !g.missH && q.kind === 'build' && g.held && g.it && g.it.done && !g.it.ok) { let h = null; const r = g.it.r;
        h = SGUI.miss(document.body, { w: r.w }, g.it.built, { head: 'Not this time. Here is the word.',
          note: (g.it.why ? g.it.why + ' ' : '') + 'Its parts: ' + FC().order(r) + ' (' + r.partMeanings.join(' + ') + ').',
          onContinue: () => { if (G() === g && g.missH === h) { g.missH = null; cont(); } } });
        g.missH = h; } } catch (e) {}
    try { if (W.SGUI && SGUI.miss && !g.missH && q.kind === 'origin' && q.stage === 'done' && !q.ok && g.held) { let h = null;
        h = SGUI.miss(document.body, q.word, q.typed, { note: 'It came into English from ' + q.lang + '.' + (q.fact ? ' ' + q.fact : ''),
          onContinue: () => { if (G() === g && g.missH === h) { g.missH = null; cont(); } } });
        g.missH = h; } } catch (e) {}
    try { const host = document.getElementById('qz-keys'); if (host && !host.childElementCount && q.kind === 'origin' && q.stage === 'type' && kbd()) {
        const box = () => document.querySelector('[data-fkey="qzTyped"]'); const put = () => { const b = box(); if (b) b.value = g.typed || ''; };
        dropKeys(g);
        g.keys = SGUI.keys(host, { touch: true, onKey: (ch) => { g.typed = (g.typed || '') + ch; put(); }, onBack: () => { g.typed = String(g.typed || '').slice(0, -1); put(); }, onEnter: () => submitType() }); } } catch (e) {}
    try { if (W.liveScan) liveScan(document.body); } catch (e) {} }   // body: the kit's card lives outside #root
  /* a route away (family-shell dropLayers) takes the card with it */
  function drop() { const g = G(); if (g) { dropMiss(g); dropKeys(g); } }   // the round itself stays; a render back onto it re-opens the card

  /* ---- keys: 1–4 pick (1–9 a square), Enter continues — never while a sheet or the PIN is up ---- */
  function onKey(e) { try {
    if (!state || (state.nav !== 'lore' && state.nav !== 'hive') || state.screen !== 'app') return;
    if (state.settingsOpen || state.pinDlg || state.drawerOpen || state.walletOpen) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const g = G(); if (!g || !g.mode) return;
    const t = e.target; const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (typing) return;   // the Origins box handles its own Enter
    if (g.mode === 'build' && g.phase === 'play' && !g.held && bKey(e, g)) return;
    if (e.key === 'Enter') { if (t && t.tagName === 'BUTTON' && !t.closest('.qz-stage')) return;
      e.preventDefault(); cont(); return; }
    if (/^[1-9]$/.test(e.key) && g.phase === 'play') { const n = +e.key - 1;
      if (g.mode === 'squares' && g.sel == null) { e.preventDefault(); cell(n); return; }
      if (n <= 3) { e.preventDefault(); pick(n); } } } catch (err) {} }
  if (!W._qzKeys) { W._qzKeys = 1; window.addEventListener('keydown', onKey); }

  /* ------------------------------------------------------------------ styles (tokens only: day and dusk) */
  function css() { if (document.getElementById('qz-css')) return; const s = document.createElement('style'); s.id = 'qz-css'; s.textContent = `
.qz-top{display:flex;align-items:center;margin:0 auto 10px;max-width:1100px}
.qz-stage{position:relative;max-width:1100px;margin:0 auto;display:grid;grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:minmax(0,1fr);min-height:380px;border-radius:22px;overflow:hidden;isolation:isolate;background:var(--qz-bg);box-shadow:var(--sh-rest)}
.qz-stage[data-plate]{background:var(--qz-plate) center/cover no-repeat,var(--qz-bg)}
.qz-lore{--qz-bg:radial-gradient(120% 80% at 50% 0%,color-mix(in srgb,var(--treasure,#F0B429) 30%,var(--bg2)),transparent 70%),linear-gradient(180deg,color-mix(in srgb,#8A5B2A 26%,var(--bg2)),color-mix(in srgb,#5A3A1E 34%,var(--bg2)))}
.qz-hive{--qz-bg:radial-gradient(120% 80% at 50% 0%,color-mix(in srgb,#6A8BFF 34%,var(--bg2)),transparent 70%),linear-gradient(180deg,color-mix(in srgb,#1E2A5A 40%,var(--bg2)),color-mix(in srgb,#141A3A 52%,var(--bg2)))}
.qz-hud{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;padding:10px clamp(12px,2.4vw,20px);background:color-mix(in srgb,var(--bg2) 88%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
.qz-hl{justify-self:stretch;min-width:0;text-align:left}.qz-hr{justify-self:stretch;min-width:0;text-align:right}.qz-hr .qz-stat{align-items:flex-end}.qz-hc{display:flex;align-items:center;gap:8px;justify-content:center;min-width:0}
.qz-title{font-family:var(--display);font-weight:800;font-size:clamp(16px,2.4vw,20px);white-space:nowrap}
.qz-stat{display:inline-flex;flex-direction:column;line-height:1.15}.qz-sk{font-size:10.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.qz-sv{font-family:var(--display);font-weight:800;font-size:15px;font-variant-numeric:tabular-nums;color:var(--text)}.qz-sv.low{color:var(--bad)}
.qz-play{display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:12px;padding:clamp(10px,2.4vw,24px);min-height:0;overflow:auto}
.qz-hubst .qz-play{overflow:visible}
.qz-stage:not(.qz-hubst) .qz-play{container-type:size}
.qz-ctl{display:flex;flex-direction:column;align-items:center;gap:10px;padding:0 clamp(12px,3vw,24px) 16px}
.qz-ctl .qz-miss{width:min(760px,100%);margin-top:0}
.qz-stage .qz-card{background:color-mix(in srgb,var(--bg2) 88%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.qz-card{width:min(720px,100%);border:1px solid var(--line);border-radius:20px;padding:clamp(16px,3.4vw,28px);text-align:center;box-shadow:var(--glow,var(--sh-rest));color:var(--text)}
.qz-tag{display:inline-block;padding:3px 12px;border-radius:999px;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent);font-weight:800;font-size:12px;margin-bottom:8px}
.qz-again{display:flex;align-items:center;justify-content:center;gap:5px;margin:0 0 8px;font-size:13px;font-weight:700;color:var(--ink,var(--text))}
.qz-big{font-family:var(--display);font-weight:800;font-size:clamp(28px,6vw,44px);line-height:1.1;margin:4px 0}
.qz-q{font-size:clamp(16px,2.6vw,20px);font-weight:700;line-height:1.45}.qz-sub{color:var(--muted);font-weight:700;font-size:14px;margin:4px 0}
.qz-two{font-size:12px;color:var(--muted);margin-top:6px}
.qz-vis{display:flex;justify-content:center;margin:4px 0 8px}.qz-emo{font-size:clamp(52px,12vw,76px);line-height:1.1}
.qz-hear{display:inline-flex;align-items:center;gap:8px;margin:4px 0 10px;padding:10px 18px;border-radius:999px;background:var(--accent);color:#fff;font-weight:800;font-size:14px;box-shadow:var(--edge)}
.qz-hear.big{padding:13px 24px;font-size:16px}
.qz-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:min(760px,100%)}
@media (max-width:560px){.qz-opts{grid-template-columns:1fr}}
.qz-opt{display:flex;align-items:center;gap:10px;text-align:left;min-height:52px;padding:11px 14px;border-radius:14px;background:color-mix(in srgb,var(--surface2) 92%,transparent);border:2px solid var(--line);color:var(--text);font-family:var(--display);font-weight:800;font-size:15px;line-height:1.3}
.qz-opt.gone{visibility:hidden}.qz-opt.dim{opacity:.55}
.qz-opt.right{border-color:#1f9d57;background:color-mix(in srgb,#1f9d57 20%,var(--bg2))}.qz-opt.wrong{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 16%,var(--bg2))}
.qz-k{flex:none;width:26px;height:26px;border-radius:8px;display:grid;place-items:center;font-size:13px}
.qz-ot{flex:1;min-width:0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.qz-opt.long{font-family:var(--ui,inherit);font-weight:700;font-size:13.5px}.qz-mk{flex:none;display:inline-flex}
.qz-miss,.qz-ok,.qz-lang,.qz-line,.qz-sent,.qz-rival{margin-top:12px;border-radius:14px;padding:11px 14px;text-align:left;font-size:14px;line-height:1.5}
.qz-miss{background:var(--fix-tint,#FBE9E7);border:1.5px solid var(--fix,#C4453C);color:var(--text)}
.qz-mans{font-weight:800;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.qz-mpick{font-size:12.5px;color:var(--muted);font-weight:700;margin-top:3px}
.qz-fact{margin-top:9px;background:var(--treasure-tint,#FFF3D6);border:1px solid var(--treasure,#F0B429);border-radius:12px;padding:10px 13px;color:var(--text);text-align:left;font-size:13.5px}
.qz-fact b{color:var(--treasure-deep,#8A5B00);display:inline-flex;gap:5px;align-items:center}
.qz-ok{background:color-mix(in srgb,#1f9d57 14%,var(--bg2));border:1.5px solid #1f9d57;font-weight:700}.qz-okh{display:inline-flex;align-items:center;gap:6px}
.qz-lang{display:flex;align-items:center;gap:7px;flex-wrap:wrap;justify-content:center}.qz-okf{display:block;font-weight:600;color:var(--muted);margin-top:4px}
.qz-lang.ok{background:color-mix(in srgb,#1f9d57 14%,var(--bg2));border:1.5px solid #1f9d57}.qz-lang.no{background:var(--fix-tint,#FBE9E7);border:1.5px solid var(--fix,#C4453C)}
.qz-go{display:inline-flex;align-items:center;justify-content:center;gap:8px;margin-top:10px;min-height:46px;padding:11px 24px;border-radius:999px;background:var(--accent);color:#fff;font-weight:800;font-size:15px;box-shadow:var(--edge)}
.qz-go.alt{background:var(--surface2);color:var(--text);border:1px solid var(--line);box-shadow:none}.qz-go.big{padding:14px 34px;font-size:16px}
.qz-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.qz-in{display:block;width:min(420px,100%);margin:10px auto 0;text-align:center;padding:14px;border-radius:14px;background:var(--surface);border:2px solid var(--line);color:var(--text);font-family:var(--entry,inherit);font-weight:700;font-size:clamp(20px,4.6vw,26px);letter-spacing:.12em;text-transform:lowercase;outline:none}
.qz-tiles{display:flex;flex-wrap:wrap;justify-content:center;gap:14px;width:min(1000px,100%)}
.qz-tile{position:relative;flex:0 0 calc((100% - 28px)/3);display:flex}
.qz-n7 .qz-tile{flex-basis:calc((100% - 42px)/4)}
@media (max-width:980px){.qz-n7 .qz-tile{flex-basis:calc((100% - 28px)/3)}}
@media (max-width:760px){.qz-tile,.qz-n7 .qz-tile{flex-basis:calc((100% - 14px)/2)}}
.qz-tile-go{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:14px 10px 40px;border-radius:18px;background:color-mix(in srgb,var(--bg2) 88%,transparent);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid var(--line);box-shadow:var(--sh-rest);color:var(--text);min-height:168px}
.qz-tile.last .qz-tile-go{border:2px solid var(--accent)}
.qz-art{display:inline-flex;line-height:0}
.sg-hub-art>.qz-art{display:grid;place-items:center;width:100%;height:100%}.sg-hub-art>.qz-art>svg,.sg-hub-art>.qz-art>img{width:100%;height:100%}.qz-tt{font-family:var(--display);font-weight:800;font-size:16px}.qz-tp{font-size:12.5px;color:var(--muted);line-height:1.35}
.qz-tb{font-size:12px;font-weight:800;color:var(--accent);margin-top:auto}
.qz-new{position:absolute;top:10px;right:10px;width:10px;height:10px;border-radius:50%;background:var(--accent)}
.qz-chip{position:absolute;left:50%;bottom:8px;transform:translateX(-50%)}
.qz-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;width:min(460px,100cqw,calc(100cqh - 64px))}
.qz-cell{position:relative;aspect-ratio:1;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:color-mix(in srgb,var(--bg2) 90%,transparent);border:2px solid var(--line);color:var(--text);box-shadow:var(--sh-rest);font-weight:800}
/* a tall play area (a phone held upright): the squares grow taller so the grid fills it, instead of a band of empty floor
   under it (10 Nov 2026: at 390 the grid left ~90px of bare painted floor, 6.1% one flat colour on Chrome 153 — T14) */
@container sgplay (max-aspect-ratio: 4/5){.qz-board{width:min(460px,100cqw,calc((100cqh - 64px) / 1.3))}.qz-cell{aspect-ratio:10/13}}
/* and taller still (the five-tab layout has no tab bar under a game): the board fills the height it is given, with bigger pictures */
@container sgplay (max-aspect-ratio: 13/20){.qz-board{width:min(460px,100cqw);height:min(calc(100cqh - 56px),calc(min(460px,100cqw) * 1.66));grid-template-rows:repeat(3,minmax(0,1fr))}.qz-cell{aspect-ratio:auto}.qz-cart svg{width:60px;height:60px}}
.qz-cell.s1{border-color:#1f9d57;background:color-mix(in srgb,#1f9d57 22%,var(--bg2));color:#B07A00}.qz-cell.s2{border-color:var(--bad);background:color-mix(in srgb,var(--bad) 14%,var(--bg2));color:var(--bad)}
.qz-cl{font-size:12px;color:var(--text);padding:0 4px}.qz-cn{position:absolute;top:6px;left:8px;font-size:11px;color:var(--muted)}
.qz-line{background:var(--treasure-tint,#FFF3D6);border:1.5px solid var(--treasure,#F0B429);font-weight:800;color:var(--text);text-align:center}
.qz-hint{font-size:13px;color:var(--muted);font-weight:700}
.qz-ladwrap{display:flex;align-items:center;justify-content:center;gap:16px;width:min(900px,100%)}
.qz-ladwrap .qz-card{flex:1}
.qz-comb{display:flex;flex-direction:column;gap:3px;flex:none}
.qz-rung{width:46px;height:min(30px,calc((100cqh - 30px)/12 - 3px));display:grid;place-items:center;clip-path:polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%);background:color-mix(in srgb,var(--bg2) 80%,transparent);color:var(--muted);font-weight:800;font-size:12px}
.qz-rung.mark{background:color-mix(in srgb,var(--treasure,#F0B429) 22%,var(--bg2))}
.qz-rung.done{background:var(--treasure,#F0B429);color:#4a3200}.qz-rung.on{background:var(--accent);color:#fff}
@media (max-width:640px){.qz-ladwrap{flex-direction:column-reverse;gap:8px}.qz-comb{flex-direction:row-reverse;flex-wrap:nowrap;justify-content:center;gap:2px}.qz-rung{width:22px;height:18px;font-size:9px}}
.qz-lls{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.qz-ll{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:9px 14px;border-radius:999px;background:var(--surface2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:13px}
.qz-ll.used,.qz-ll:disabled{opacity:.5}.qz-exit{background:var(--bg2)}
.qz-sent{background:var(--surface);border:1px solid var(--line)}.qz-rival{display:flex;gap:10px;align-items:center;background:var(--surface);border:1px solid var(--line)}
.qz-rav{width:34px;height:34px;flex:none;display:inline-flex}
.qz-ths{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin-top:10px}
.qz-th{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:6px 12px;border-radius:999px;background:var(--surface2);border:1.5px solid var(--line);color:var(--text);font-weight:800;font-size:12.5px}
.qz-th.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 16%,var(--bg2))}.qz-thic{display:inline-flex;line-height:0}
.qz-done .qz-dh{font-family:var(--display);font-weight:800;font-size:20px}.qz-db{font-family:var(--display);font-weight:800;font-size:clamp(34px,7vw,48px);color:var(--accent);line-height:1.1;margin:6px 0}
.qz-pay{display:inline-flex;align-items:center;gap:6px;margin-top:10px;padding:8px 15px;border-radius:999px;background:linear-gradient(135deg,#FFD24D,#F0A93C);color:#5a3d00;font-weight:900}
.qz-cnt{font-size:12.5px;color:var(--muted);font-weight:800}
.qz-nopay,.qz-lvl{margin-top:10px;font-size:13px;color:var(--muted);font-weight:700}
.qz-up{padding:9px 16px;border-radius:999px;background:var(--surface2);border:1.5px solid var(--accent);color:var(--accent);font-weight:800}
.qz-short{display:none}
.qz-kit .sg-st-region{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:10px;overflow:auto}
.qz-ladcol{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}
.qz-ttl{display:inline-flex;align-items:center;gap:8px}.qz-ttl .qz-ts{display:none}
.qz-keys{width:100%}
.qz-pad{display:none;flex:none;width:34px;height:1px}
@media (max-width:640px){.qz-kit .sg-st-side .sg-st-stat{min-width:106px;justify-content:space-between}.qz-ttl .sb-lvchip{display:none}.qz-kit .sg-st-side .sg-st-ic{display:none}.qz-pad{display:block}.qz-ttl:has(.qz-ts) .qz-tl{display:none}.qz-ttl .qz-ts{display:inline}}
@media (max-width:560px){.qz-opt{min-height:44px;padding:5px 10px;font-size:14px;line-height:1.22}.qz-opt.long{font-size:13px}.qz-card{padding:12px 14px}.qz-hear{margin:2px 0 6px;padding:8px 14px}
  .qz-tag{display:none}.qz-long{display:none}.qz-short{display:inline}.qz-ll{padding:8px 10px;font-size:12.5px;gap:4px}.qz-lls{flex-wrap:nowrap;gap:6px}
  .qz-ot{-webkit-line-clamp:2}.qz-opts{gap:7px}.qz-sub{margin:2px 0}.qz-hear{padding:6px 12px;font-size:13px;margin:0 0 4px}.qz-tile-go{min-height:150px}.qz-hud{padding:8px 12px}.qz-big{font-size:clamp(24px,8vw,34px)}}
.qz-cart{display:inline-flex;line-height:0}
/* the level chip (SB_LEVEL.chip) is 94% white; seven of them on a phone hub are 2.5% pure white (T14) — on
   these two hubs it takes a warm paper tone instead */
@media (max-width:640px){.qz-hear,.qz-up,.qz-th{min-height:44px}
  .qz-card{position:relative}.qz-card>.qz-hear:not(.big){position:absolute;top:6px;right:6px;min-width:44px;justify-content:center;padding:0 10px;margin:0}.qz-hlab{display:none}}
/* THE LOOK (23 Dec 2026): the question stands on the ground in the largest type that fits; the answers are the blocks */
.sb-stage.qz-kit .qz-card.qz-ask,.sb-stage.qz-kit .qz-card.qz-intro,.sb-stage.qz-kit .qz-card.qz-done{background:none;border:0;box-shadow:none;border-radius:0;padding:0;-webkit-backdrop-filter:none;backdrop-filter:none;color:var(--gi);width:min(860px,100%);text-align:left}
.sb-stage.qz-kit .qz-card.qz-intro,.sb-stage.qz-kit .qz-card.qz-done{height:100%;display:flex;flex-direction:column}
.sb-stage.qz-kit .qz-card.qz-done{align-items:center;text-align:center;gap:8px}
.sb-stage.qz-kit .qz-ask .qz-tag{background:none;color:var(--gi);opacity:.85;padding:0;font-size:17px;margin:0 0 6px;display:block}
.sb-stage.qz-kit .qz-ask .qz-big{font-weight:900;letter-spacing:-.05em;font-size:clamp(48px,min(15cqw,24cqh),112px);line-height:.95;margin:0 0 10px;overflow-wrap:normal}
.sb-stage.qz-kit .qz-ask .qz-q{font-family:var(--display);font-weight:900;letter-spacing:-.035em;line-height:1.08;font-size:clamp(28px,8.4cqw,54px);text-wrap:pretty}
.sb-stage.qz-kit .qz-ask.l1 .qz-q{font-size:clamp(25px,6.8cqw,44px)}.sb-stage.qz-kit .qz-ask.l2 .qz-q{font-size:clamp(22px,5.8cqw,36px);line-height:1.14}.sb-stage.qz-kit .qz-ask.l3 .qz-q{font-size:clamp(19px,4.9cqw,28px);line-height:1.2;letter-spacing:-.02em}
.sb-stage.qz-kit .qz-ask .qz-sub{color:var(--gi);font-size:17px;font-weight:700;margin:0 0 8px;opacity:.9}
.sb-stage.qz-kit .qz-hear{flex:none;position:relative;z-index:1;background:var(--btn);color:var(--btn-t);min-height:56px;padding:0 22px;font:900 19px/1 var(--display);box-shadow:none;border:0;margin:8px 0 0}
.sb-stage.qz-kit .qz-opts{width:min(860px,100%);gap:12px}.sb-stage.qz-kit .qz-opt{border:0;font-family:var(--sans);background:var(--sg-grain),var(--block)}.sb-stage.qz-kit .qz-opt.right{background:var(--sg-grain),var(--block)}.sb-stage.qz-kit .qz-opt.right .qz-k{background:var(--good);color:#fff}.sb-stage.qz-kit .qz-opt.wrong{background:var(--fix-tint)}.sb-stage.qz-kit .qz-k{width:40px;height:40px;border-radius:13px;font-size:19px}
.sb-stage.qz-kit .qz-ok{background:none;border:0;padding:0;margin:14px 0 0;color:var(--gi);font-size:17px}.sb-stage.qz-kit .qz-okh{display:block;font:900 clamp(34px,9cqw,60px)/1 var(--display);letter-spacing:-.045em}.sb-stage.qz-kit .qz-okf{color:var(--gi);font-size:16px;font-weight:700;margin-top:8px}
.qz-askcol{display:flex;flex-direction:column;width:min(860px,100%);height:100%;min-height:0;padding-top:8px}
.sb-stage.qz-kit .sg-st-stat .qz-sv{color:inherit;font-size:22px;font-weight:900}.sb-stage.qz-kit .sg-st-stat .qz-sv.low{color:#FFC233}
.sb-stage.qz-kit .qz-cell{border:0;border-radius:22px;color:#14161A;background:var(--sg-grain),var(--k1);box-shadow:0 5px 0 var(--edge)}.sb-stage.qz-kit .qz-cell:nth-child(5n+2){background:var(--sg-grain),var(--k3)}.sb-stage.qz-kit .qz-cell:nth-child(5n+3){background:var(--sg-grain),var(--k4)}.sb-stage.qz-kit .qz-cell:nth-child(5n+4){background:var(--sg-grain),var(--k2)}.sb-stage.qz-kit .qz-cell:nth-child(5n){background:var(--sg-grain),var(--k6)}
.sb-stage.qz-kit .qz-cell.s1{background:#14161A;color:#FFC233;box-shadow:none}.sb-stage.qz-kit .qz-cell.s2{background:var(--soft);color:var(--gi);box-shadow:none}.sb-stage.qz-kit .qz-cl{color:inherit;font-size:14px;font-weight:800;line-height:1.1}.sb-stage.qz-kit .qz-cn{color:inherit;font-size:13px;opacity:.7;top:8px;left:11px}
.sb-stage.qz-kit .qz-board{gap:12px}.sb-stage.qz-kit .qz-hint{color:var(--gi);font-size:18px;font-weight:800}.sb-stage.qz-kit .qz-line{background:var(--block);border:0;font-size:17px}
.sb-stage.qz-kit .qz-ladcol{height:100%;align-items:stretch;gap:14px;padding-top:8px}.sb-stage.qz-kit .qz-ladwrap{flex:1 1 0;min-height:0;width:100%;align-items:flex-start}.sb-stage.qz-kit .qz-ll{border:0;background:var(--soft);color:var(--gi);font-size:15px;min-height:48px}
.sb-stage.qz-kit .qz-comb{display:none}
.sb-stage.qz-kit .qz-lang{color:var(--gi);font:900 clamp(20px,5.4cqw,30px)/1.15 var(--display);letter-spacing:-.03em;background:none;border:0;padding:0;margin:14px 0 0;text-align:left;display:block}
.sb-stage.qz-kit .qz-in{margin:14px 0 0;width:min(460px,100%);min-height:64px;border:0;border-radius:22px;background:var(--sg-grain),var(--block);color:var(--text);box-shadow:0 5px 0 var(--edge);font-size:28px;font-weight:800;text-align:left;padding:10px 20px;letter-spacing:.06em}
.sb-stage.qz-kit .qz-in:focus{outline:3px solid var(--gi);outline-offset:3px}.sb-stage.qz-kit .qz-ask .qz-go.sg-btn{margin-top:14px}
.sb-stage.qz-kit .qz-hear.big{min-height:64px;padding:0 26px;font-size:22px;margin:16px 0 0}
/* Build a Word in the look: the parts are blocks, a colour a kind (front, root, end), and the slots are the holes they fill */
.sb-stage.qz-kit .qzb-card{display:flex;flex-direction:column;height:100%;padding-top:8px}.qzb-top{display:flex;align-items:center;gap:14px}.sb-stage.qz-kit .qzb-top .qz-hear,.sb-stage.qz-kit .qzb-top .qz-sub{margin:0}
.sb-stage.qz-kit .qzb-mean{margin-top:12px;max-width:none;padding:0}
.sb-stage.qz-kit .qzb-slots{flex:1 1 auto;justify-content:flex-start;align-content:center;gap:10px;margin:14px 0}.sb-stage.qz-kit .qzb-plus{display:none}
.sb-stage.qz-kit .qzb-slot{flex:1 1 0;min-width:92px;max-width:220px;min-height:86px;border-radius:22px;border:3px dashed color-mix(in srgb,var(--gi) 38%,transparent);background:var(--soft);color:var(--gi);box-shadow:none}
.sb-stage.qz-kit .qzb-sk{color:var(--gi);text-transform:none;font-size:17px;letter-spacing:0;opacity:.75}
.sb-stage.qz-kit .qzb-tile{min-width:96px;min-height:64px;padding:8px 14px 8px 24px;border:0;border-radius:20px;color:#14161A;box-shadow:0 5px 0 var(--edge);font-family:var(--display)}
.sb-stage.qz-kit :is(.qzb-slot.full,.qzb-tile).pre{background:var(--sg-grain),var(--k3)}.sb-stage.qz-kit :is(.qzb-slot.full,.qzb-tile).root{background:var(--sg-grain),var(--k1)}.sb-stage.qz-kit :is(.qzb-slot.full,.qzb-tile).suf{background:var(--sg-grain),var(--k2)}
.sb-stage.qz-kit .qzb-slot.full{border:0;color:#14161A;box-shadow:0 5px 0 var(--edge)}.sb-stage.qz-kit .qzb-slot.over{border:3px solid var(--gi);box-shadow:none}
.sb-stage.qz-kit .qzb-slot.ok{background:var(--sg-grain),var(--ok)}.sb-stage.qz-kit .qzb-slot.no{outline:4px solid var(--bad);outline-offset:-4px}
.sb-stage.qz-kit :is(.qzb-slot,.qzb-tile) b{font-weight:900;font-size:22px;letter-spacing:-.03em}.sb-stage.qz-kit :is(.qzb-slot,.qzb-tile) i{color:#33373F;font-size:13px}.sb-stage.qz-kit .qzb-k{color:#33373F;font-size:13px;left:9px;top:7px}
.sb-stage.qz-kit .qzb-tile.used{opacity:.22;box-shadow:none}.sb-stage.qz-kit .qzb-rack{gap:10px}.sb-stage.qz-kit .qzb-ctl{gap:12px}.sb-stage.qz-kit .qzb-acts{width:min(460px,100%)}.sb-stage.qz-kit .qzb-acts .qz-ll{border:0;background:var(--soft);color:var(--gi);min-height:64px;padding:0 18px;border-radius:24px;font-size:17px}
.sb-stage.qz-kit .qzb-note{color:var(--gi);font-size:16px}.sb-stage.qz-kit .qzb-got b{font:900 clamp(34px,9cqw,60px)/1 var(--display);letter-spacing:-.045em;display:block}
.qzb-ghost{color:#14161A;border:0;border-radius:20px;background:#FFC233}
.sb-stage.qz-kit :is(.qz-lang,.qz-ok)>svg{display:none}
.sb-stage.qz-kit .qz-opt.right,.sb-stage.qz-kit .qz-opt.right .qz-ot{color:var(--text)}
.qz-two2{display:flex;gap:8px;width:min(460px,100%)}.qz-c2{flex:1;min-height:56px;border:0;border-radius:18px;background:var(--soft);color:var(--gi);font:800 18px/1 var(--display)}.qz-c2.on{background:var(--block);color:var(--text)}
.qz-lvrow{display:flex;justify-content:center}
.sb-stage.qz-kit .qz-ths{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:8px;margin-top:14px;overflow:auto;min-height:0;align-content:start;justify-content:stretch}
.sb-stage.qz-kit .qz-th{border:0;border-radius:16px;min-height:52px;padding:8px 10px;background:var(--soft);color:var(--gi);font-size:15px;justify-content:flex-start;text-align:left;line-height:1.1}.sb-stage.qz-kit .qz-th.on{background:var(--block);color:var(--text)}
.qz-intro.pick .sg-big{font-size:clamp(34px,9cqw,60px)}
.sb-stage.qz-kit .qz-dh{font:900 clamp(26px,7cqw,40px)/1 var(--display);letter-spacing:-.04em}.sb-stage.qz-kit .qz-done .qz-sub,.sb-stage.qz-kit .qz-nopay,.sb-stage.qz-kit .qz-lvl{color:var(--gi);font-size:16px;font-weight:700;margin:0;max-width:36ch}
.sb-stage.qz-kit .qz-go.sg-btn{box-shadow:none;margin:0;min-height:64px;font:900 24px/1.1 var(--display);border-radius:24px;background:var(--btn);color:var(--btn-t)}.sb-stage.qz-kit .qz-go.sg-btn.alt{background:var(--soft);color:var(--gi);min-height:56px;font-size:19px}
@media (max-width:640px){.sb-stage.qz-kit .qz-back.sg-exit{display:grid}.sb-stage.qz-kit .sg-st-side .sg-st-stat{min-width:0;justify-content:center}.sb-stage.qz-kit .sg-st-side.l .sg-st-stat{justify-content:flex-start}
  .sb-stage.qz-kit .sg-st-side .sg-st-ic{display:grid}.sb-stage.qz-kit .qz-ask .qz-tag{display:block}.sb-stage.qz-kit .qz-opt{min-height:56px;padding:7px 12px 7px 8px;font-size:16px;line-height:1.18}.sb-stage.qz-kit .qz-opt.long{font-size:14.5px}.sb-stage.qz-kit .qz-opts{gap:9px}
  .sb-stage.qz-kit .qz-card>.qz-hear:not(.big){position:relative;top:auto;right:auto;min-width:56px;margin:4px 0 10px}}
/* Build a Word (P3.16): slots side by side joined by +, a rack of part tiles you can drag or tap; every control 44px+ */
.qzb-mean{max-width:640px}
.qzb-slots{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin:12px 0 4px}
.qzb-plus{font:800 20px/1 var(--display);color:var(--muted)}
.qzb-slot{display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:88px;min-height:58px;padding:6px 12px;border-radius:14px;border:2px dashed color-mix(in srgb,var(--text) 34%,transparent);background:color-mix(in srgb,var(--surface2) 70%,transparent);color:var(--text);font-family:var(--display)}
.qzb-slot.full{border-style:solid;border-color:var(--line);background:color-mix(in srgb,var(--surface2) 94%,transparent)}
.qzb-slot.over{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 30%,transparent)}
.qzb-slot.ok{border-color:#1f9d6b;background:color-mix(in srgb,#1f9d6b 16%,var(--surface2))}.qzb-slot.no{border-color:#c4453c}
.qzb-slot b,.qzb-tile b{font-weight:800;font-size:17px;line-height:1.15}.qzb-slot i,.qzb-tile i{font-style:normal;font-size:12px;font-weight:700;color:var(--muted);line-height:1.2}
.qzb-sk{font-size:12.5px;font-weight:800;letter-spacing:.02em;color:var(--muted);text-transform:uppercase}
.qzb-slot.pre{box-shadow:inset 0 -3px 0 #3a7bd5}.qzb-slot.root{box-shadow:inset 0 -3px 0 #c8791b}.qzb-slot.suf{box-shadow:inset 0 -3px 0 #8a4fd0}
.qzb-tile.pre{box-shadow:inset 0 -3px 0 #3a7bd5,0 2px 6px rgba(40,25,10,.14)}.qzb-tile.root{box-shadow:inset 0 -3px 0 #c8791b,0 2px 6px rgba(40,25,10,.14)}.qzb-tile.suf{box-shadow:inset 0 -3px 0 #8a4fd0,0 2px 6px rgba(40,25,10,.14)}
.qzb-ctl{display:flex;flex-direction:column;align-items:center;gap:6px;width:min(760px,100%);margin:0 auto}
.qzb-rack{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.qzb-tile{position:relative;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;min-width:80px;min-height:56px;padding:6px 12px 6px 22px;border-radius:14px;border:2px solid var(--line);background:var(--sg-grain,none),color-mix(in srgb,var(--paper,#fff) 90%,var(--treasure,#F0B429) 10%);color:var(--text);font-family:var(--display);box-shadow:0 2px 6px rgba(40,25,10,.14);touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
.qzb-k{position:absolute;left:7px;top:5px;font-size:11px;font-weight:800;line-height:1;color:var(--muted)}
.qzb-check:disabled{opacity:.5;box-shadow:none}
.qzb-tile.used{opacity:.32;cursor:default}.qzb-tile.lift{opacity:.4}
.qzb-ghost{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-60%) rotate(-3deg);box-shadow:0 10px 24px rgba(0,0,0,.28)}
.qzb-acts{display:flex;gap:10px;align-items:center;justify-content:center}.qzb-acts .qz-go{margin-top:0}
.qzb-note{margin-top:6px;font-weight:800;font-size:13.5px;color:var(--text)}
.qzb-got{margin-top:6px}
@media (max-width:640px){.qzb-card .qzb-mean{padding:0 46px;margin-top:4px}}
@media (max-width:560px){.qzb-slot{min-width:72px;min-height:52px;padding:5px 8px}.qzb-tile{min-width:68px;min-height:50px;padding:5px 8px 5px 18px}.qzb-slot b,.qzb-tile b{font-size:15.5px}.qzb-rack{gap:6px}.qzb-slots{margin:6px 0 2px}}
@media (prefers-reduced-motion:reduce){.qz-stage *{animation:none!important;transition:none!important}}`;
    document.head.appendChild(s); }

  /* ------------------------------------------------------------------ the doors */
  const API = { open, view, best: cardBest, start, finish, drop, modes: MODES, hubName,
    /* for the tests: the generators and the pay rule, so a bot can play them without a screen */
    _meaningRound: meaningRound, _originRound: originRound, _figRound: figRound, _trivDraw: trivDraw, _owed: owed, _words: words, _topical: topical, _posOf: posOf, _rivalSays: rivalSays, _G: G, _cur: () => curQ(G()),
    _ladder: (lv) => { const g = { hub: 'lore', mode: 'ladder' }; buildLadder(g, lv); return g.qs || []; } };
  window.SB_QHUB = API;
  /* the Play card's best line, for g-found's card: SB_QHUB_BEST('lore') → "Best: 8/10 · Roots" */
  window.SB_QHUB_BEST = cardBest;
  try { (W.SB_HUB_OPEN = W.SB_HUB_OPEN || {}).lore = (id) => app.openLore(id); W.SB_HUB_OPEN.hive = (id) => app.openHive(id); } catch (e) {}
  try {
    Object.assign(app, {
      qzbTile: (a) => { if (Date.now() - _bDropAt > 300) bPlace(a); }, qzbSlot: (a) => { if (Date.now() - _bDropAt > 300) bTake(a); }, qzbCheck: () => bCheck(), qzbClear: () => bClear(),   /* a tap within 0.3 s of a drop is the drop's own click */
      qzPick: (a) => pick(a), qzGo: () => cont(), qzCell: (a) => cell(a), qzLife: (a) => life(a), qzHear: () => { const g = G(); if (g) speakCur(g); },
      qzStop: () => { const g = G(); if (g && g.mode === 'ladder' && g.phase === 'play' && g.picked == null) finish(g); },
      qzBack: () => leave(), qzTh: (a) => { const g = G(); if (g && a === 'all') g.pickTh = 0; toggleTh(a); }, qzPickTh: () => { const g = G(); if (g) { g.pickTh = 1; render(); } }, qzBegin: () => begin(), qzUp: () => up(),
      qzType: (v) => typeIn(v), qzKey: (e) => typeKey(e), qzSubmit: () => submitType() });
    if (typeof app.hubMode !== 'function') app.hubMode = (arg) => { const p = String(arg || '').split('/'); const f = (W.SB_HUB_OPEN || {})[p[0]]; if (f) f(p[1] || null); };
  } catch (e) {}
})();
