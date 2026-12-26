/* ===== Bee Trivia — 31,000 questions · 29 themes · 5 levels =====
   Three formats: Classic 10-question quiz, Trivia Squares (claim the 3×3 board,
   score the lines — the Magic Squares format), and Beat the Clock (60 seconds).
   Visual questions use emoji/SVG cues; aural questions play a Kokoro clip when
   present and fall back to the device voice. Data: trivia-data.js (SB_TRIVIA). */
(function(){
  const T = () => (window.SB_TRIVIA || { themes: [], questions: [] });
  const LV = [
    /* icons from the family SVG set, not emoji (FIX-BEE v2, standard §9) */
    { n: 1, label: 'Rookie',   sub: 'age 6–7',  ic: 'sprout' },
    { n: 2, label: 'Explorer', sub: 'age 8–9',  ic: 'globe' },
    { n: 3, label: 'Brainiac', sub: 'age 9–10', ic: 'bulb' },
    { n: 4, label: 'Whiz',     sub: 'age 11',   ic: 'bolt' },
    { n: 5, label: 'Champion', sub: 'age 12+',  ic: 'trophy' },
  ];
  const THC = { animals:'#4F9E6A', bugs:'#E0922E', ocean:'#3D7DF0', space:'#7B52E0', body:'#E8458C', plants:'#3C8455', food:'#F0703C', sports:'#2A63D6', music:'#B14FC4', myth:'#9B59D0', world:'#13A892', history:'#C8901B', science:'#0E8A78', numbers:'#6A47F5', weather:'#36A3D9', machines:'#4A6B8A', art:'#DC5B7E', fest:'#D6453A', story:'#7C5CFF', words:'#C8791B', wroots:'#4F9E6A', wbreak:'#2A8FA8', wmeaning:'#7C5CFF', wstories:'#C8791B' };
  const esc3 = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const escA3 = (s) => esc3(s).replace(/"/g, '&quot;');
  const themeOf = (id) => T().themes.find(t => t.id === id) || { id, label: id, e: '🐝' };
  /* A theme's picture: the illustrated chapter icon (trivia-icons.js), never its emoji (FIX-BEE v2). */
  const thIcon = (t, sz) => { const A = window.SB_TT_ICON_ART || {}; const id = t && t.id;
    const art = (id && A[id]) || (id === 'mix' ? iconSVG('grid', sz, 2.2) : iconSVG('star', sz, 2.2));
    return '<span class="tv-thic" style="display:inline-flex;width:' + sz + 'px;height:' + sz + 'px;line-height:0;vertical-align:middle">' + art.replace('<svg ', '<svg width="100%" height="100%" ') + '</span>'; };

  /* ---- kid-appropriate default level from age/band ---- */
  function autoLv() { try { if (window.ttBand) return ttBand(active());
    const c = active(); const age = c.age || 9;
    return age <= 7 ? 1 : age <= 8 ? 2 : age <= 10 ? 3 : age <= 11 ? 4 : 5; } catch (e) { return 3; } }
  function tStats(c) { return c.trivia || (c.trivia = { right: 0, done: 0, rounds: 0, squares: 0, lines: 0, clockBest: 0, perfect: 0, themes: {} }); }

  /* ---- question picking with a no-repeat memory per child ---- */
  function qKey(q) { return (q.th + '|' + q.q).slice(0, 90); }
  function seenSet(c) { return new Set(c.trivSeen || []); }
  function markSeen(qs) { try { const c = active(); c.trivSeen = (c.trivSeen || []).concat(qs.map(qKey)); if (c.trivSeen.length > 900) c.trivSeen = c.trivSeen.slice(-700); } catch (e) {} }
  function poolFor(th, lv) { const all = T().questions;
    let p = all.filter(q => (th === 'mix' || q.th === th) && q.lv === lv);
    if (p.length < 24) p = all.filter(q => (th === 'mix' || q.th === th) && Math.abs(q.lv - lv) <= 1);
    if (p.length < 12) p = all.filter(q => th === 'mix' || q.th === th);
    return p; }
  function drawQs(th, lv, n) { const pool = poolFor(th, lv); const c = active(); const seen = seenSet(c);
    const fresh = pool.filter(q => !seen.has(qKey(q)));
    const base = (fresh.length >= n ? fresh : pool);
    const out = sample(base, Math.min(n, base.length));
    return out.map(q => ({ ...q, sh: sample(q.c.map((x, i) => i)) }));   // sh = shuffled choice order
  }

  /* ---- speech / clips for aural questions ---- */
  let _aud = null;
  function speakQ(q) { if (!q) return;
    try { const t = state.trv, L = (t.cells ? t.cells.map((c) => c.q) : t.qs) || [], i = Math.max(0, L.indexOf(q)); voiceReady(L.slice(i, i + 12).map((x) => (x.clip ? 'voice/' + x.clip : x.say || ''))); } catch (e) {}
    if (q.clip) { try { if (_aud) { _aud.pause(); } _aud = voicePlay('voice/' + q.clip, { fail: () => { try { say(q.say || q.q); } catch (e) {} } }); return; } catch (e) {} }
    if (q.say) { try { say(q.say); } catch (e) {} } }
  function stopAud() { try { if (_aud) { _aud.pause(); _aud = null; } } catch (e) {} }

  /* ---- scoring shared by all formats ---- */
  function grade(g, q, pickIdx) { const ok = q.sh[pickIdx] === 0;   // data keeps correct at c[0]
    const c = active(); const st = tStats(c); st.done++; if (ok) { st.right++; st.themes[q.th] = (st.themes[q.th] || 0) + 1; g.bonus = (g.bonus || 0) + addCoins('answer'); sfx('correct'); try { burstConfetti(26); } catch (e) {} } else sfx('wrong');
    try { if (window.ttBandRecord) ttBandRecord(q.lv || 3, ok); } catch (e) {}   // feeds the auto-band
    g.mood = ok ? 'party' : 'oops';
    g.right += ok ? 1 : 0; g.streak = ok ? (g.streak || 0) + 1 : 0;
    if (ok && g.streak > 0 && g.streak % 5 === 0) { try { flash('⭐ ' + g.streak + ' right in a row!'); } catch (e) {} }   /* celebrated, never paid: a run is not a bigger wage */
    return ok; }

  const STV = {
    open() { stopAud(); const lv = state.trv && state.trv.lv || autoLv();
      state.trv = { view: 'hub', th: state.trv && state.trv.th || 'mix', lv: lv };
      // the bank is sharded per level — pull this one in before any round can draw from it
      try { if (window.ttNeed) ttNeed(lv, function () { try { render(); } catch (e) {} }); } catch (e) {}
      set({ nav: 'trivia', screen: 'app', conceptSel: null }); },
    // Theme selection is MULTI-select for Classic Quiz and Beat the Clock.
    // 'mix' is exclusive (means every theme); picking a real theme clears mix.
    setTh(id) { const v = state.trv; v.ths = v.ths || [];
      if (id === 'mix') { v.ths = []; v.th = 'mix'; }
      else { const i = v.ths.indexOf(id);
        if (i >= 0) v.ths.splice(i, 1); else v.ths.push(id);
        v.th = v.ths.length ? (v.ths.length === 1 ? v.ths[0] : 'multi') : 'mix'; }
      render(); },
    setLv(n) { state.trv.lv = +n;
      try { if (window.ttNeed) ttNeed(+n, function () { try { render(); } catch (e) {} }); } catch (e) {}
      render(); },

    /* ---------- format starts ---------- */
    // pull from every selected theme (or all themes when 'mix')
    _pool(v, n) { const live = T().themes.map(t => t.id);
      // a saved selection can name a theme that no longer exists — drop it rather than draw nothing
      if (v.ths && v.ths.length) { v.ths = v.ths.filter(id => live.indexOf(id) >= 0); if (!v.ths.length) v.th = 'mix'; }
      const ths = (v.ths && v.ths.length) ? v.ths : live;
      let all = []; ths.forEach(th => { all = all.concat(drawQs(th, v.lv, Math.ceil(n / ths.length) + 6)); });
      return sample(all, n); },
    startQuiz() { const v = state.trv; const qs = STV._pool(v, 10);
      if (qs.length < 5) { flash('Not enough questions here yet — try Mix'); return; }
      markSeen(qs); state.trv = { ...v, view: 'quiz', qs, i: 0, right: 0, picked: null, streak: 0, done: false };
      render(); setTimeout(() => speakQ(qs[0]), 350); },
    // Trivia Squares is always a MIXED board — 9 different themes, one per cell.
    // (A single-theme 3x3 made every cell feel the same.) Selected themes are
    // preferred, then topped up with random others so the board is always varied.
    startSquare() { const v = state.trv;
      const all = T().themes.map(t => t.id);
      const picked = (v.ths && v.ths.length) ? v.ths.slice() : [];
      let ths = sample(picked, Math.min(9, picked.length));
      if (ths.length < 9) ths = ths.concat(sample(all.filter(t => ths.indexOf(t) < 0), 9 - ths.length));
      ths = sample(ths, 9);
      const cells = ths.map(th => { const q = drawQs(th, v.lv, 1)[0]; return q ? { th, q, st: 0 } : null; }).filter(Boolean);
      if (cells.length < 9) { flash('Not enough questions — try Mix'); return; }
      markSeen(cells.map(x => x.q));
      state.trv = { ...v, view: 'square', cells, sel: null, picked: null, miss: 0, lines: 0, done: false, right: 0, streak: 0 };
      render(); },
    startClock() { const v = state.trv; const qs = STV._pool(v, 60);
      if (qs.length < 10) { flash('Not enough questions here yet — try Mix'); return; }
      markSeen(qs.slice(0, 25));
      state.trv = { ...v, view: 'clock', qs, i: 0, right: 0, wrong: 0, picked: null, streak: 0, timeLeft: 60, done: false };
      const g = state.trv;
      g.timer = setInterval(() => { const t = state.trv; if (!t || t.view !== 'clock' || t.done) { clearInterval(g.timer); return; }
        t.timeLeft--; const el = document.getElementById('trv-time'); if (el) el.textContent = t.timeLeft + 's';
        if (t.timeLeft <= 0) STV.clockEnd(); }, 1000);
      render(); setTimeout(() => speakQ(qs[0]), 300); },

    /* ---------- answers ---------- */
    pick(idx) { const g = state.trv; if (!g || g.picked != null) return; idx = +idx;
      /* RIGHT ANSWERS ADVANCE; A MISS HOLDS until Next (FIX-BEE D3 — it used to dwell 3s and move on) */
      if (g.view === 'quiz') { const q = g.qs[g.i]; g.picked = idx; const ok = grade(g, q, idx); stopAud();
        g.go = () => { const t = state.trv; if (!t || t !== g || t.view !== 'quiz') return; t.go = null;
          if (t.i + 1 < t.qs.length) { t.i++; t.picked = null; render(); speakQ(t.qs[t.i]); } else STV.quizEnd(); };
        render(); if (ok) setTimeout(() => { if (g.go && g.picked === idx) g.go(); }, 2100); else g.held = true; return; }
      if (g.view === 'clock') { const q = g.qs[g.i]; g.picked = idx; const ok = grade(g, q, idx); if (!ok) g.wrong++; stopAud();
        g.go = () => { const t = state.trv; if (!t || t !== g || t.view !== 'clock' || t.done) return; t.go = null;
          t.i = (t.i + 1) % t.qs.length; t.picked = null; render(); speakQ(t.qs[t.i]); };
        render(); if (ok) setTimeout(() => { if (g.go && g.picked === idx) g.go(); }, 550); return; }
      if (g.view === 'square' && g.sel != null) { const cell = g.cells[g.sel]; const q = cell.q; g.picked = idx; const ok = grade(g, q, idx); stopAud();
        cell.st = ok ? 1 : 2; if (!ok) g.miss++;
        g.go = () => { const t = state.trv; if (!t || t !== g || t.view !== 'square') return; t.go = null; t.sel = null; t.picked = null;
          const L = STV._lines(t.cells); if (L > t.lines) { t.lines = L; sfx('win'); burstConfetti(70); flash('📐 Line complete!'); }
          if (t.cells.every(x => x.st > 0)) STV.squareEnd(); else render(); };
        render(); if (ok) setTimeout(() => { if (g.go && g.picked === idx) g.go(); }, 1900); return; } },
    next() { const g = state.trv; if (g && g.go && g.picked != null) g.go(); },

    _lines(cells) { const W = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
      return W.filter(w => w.every(i => cells[i].st === 1)).length; },

    cell(i) { const g = state.trv; if (!g || g.view !== 'square' || g.picked != null) return; i = +i;
      if (g.cells[i].st > 0) return; g.sel = i; render(); setTimeout(() => speakQ(g.cells[i].q), 300); },

    hear() { const g = state.trv; if (!g) return;
      const q = g.view === 'square' ? (g.sel != null && g.cells[g.sel].q) : g.qs && g.qs[g.i]; if (q) speakQ(q); },

    quizEnd() { const g = state.trv; g.done = true; const bonus = g.bonus || 0; g.bonus = bonus;   /* the round's wage is its right answers, paid as they came */
      const st = tStats(active()); st.rounds++; if (g.right === g.qs.length) st.perfect = (st.perfect || 0) + 1;
      try { logActivity('trivia', 'Bee Trivia', { done: g.qs.length, right: g.right, coins: bonus }, []); } catch (e) {}
      if (g.right >= 8) { sfx('win'); burstConfetti(110); } else sfx('level'); save(); render(); },
    squareEnd() { const g = state.trv; g.done = true; const claimed = g.cells.filter(x => x.st === 1).length;
      const bonus = g.bonus || 0; g.bonus = bonus;
      const st = tStats(active()); st.squares++; st.lines += g.lines;
      try { logActivity('trivia', 'Trivia Squares', { done: 9, right: claimed, coins: bonus }, []); } catch (e) {}
      if (g.lines >= 3) { sfx('win'); burstConfetti(140); } else sfx('level'); save(); render(); },
    clockEnd() { const g = state.trv; if (g.done) return; g.done = true; clearInterval(g.timer);
      const bonus = g.bonus || 0; g.bonus = bonus;
      const st = tStats(active()); const nb = g.right > (st.clockBest || 0); if (nb) st.clockBest = g.right;
      try { logActivity('trivia', 'Trivia — Beat the Clock', { done: g.right + g.wrong, right: g.right, coins: bonus }, []); } catch (e) {}
      sfx(nb ? 'win' : 'level'); if (nb) burstConfetti(110); save(); render(); },
    exit() { const g = state.trv; if (g && g.timer) clearInterval(g.timer); stopAud(); STV.open(); },

    /* ================= views ================= */
    view() { let g = state.trv;
      if (!g) {
        /* First visit. This used to call STV.open() and return '' — but open() ends in
           set(), which dispatches a nested render from inside this one, and the '' then
           went on screen anyway. The child's first tap on Bee Trivia painted a bare
           header and tab bar with nothing between it, and only a second render (some
           other state change, or the level shard landing) filled it in.
           Build the hub state here instead and let this very render draw it. The hub
           needs only the 4KB index, not the level shard, so there is nothing to wait
           for; ttNeed still pulls the shard in and re-renders for the rounds. */
        stopAud();
        const lv = autoLv();
        g = state.trv = { view: 'hub', th: 'mix', lv: lv };
        try { if (window.ttNeed) ttNeed(lv, function () { try { render(); } catch (e) {} }); } catch (e) {}
      }
      if (g.view === 'quiz')   return g.done ? STV._done('Round complete!', g.right + '/' + g.qs.length, 'questions right') : STV._q(g.qs[g.i], 'Question ' + (g.i + 1) + ' of ' + g.qs.length);
      if (g.view === 'clock')  return g.done ? STV._done(g.right >= (tStats(active()).clockBest || 0) ? 'New best! ⏱' : 'Time!', String(g.right), 'answers in 60 seconds') : STV._q(g.qs[g.i], '<span id="trv-time">' + g.timeLeft + 's</span> · ✓ ' + g.right);
      if (g.view === 'square') return g.done ? STV._done(g.lines >= 3 ? 'Board master! 📐' : 'Board complete!', g.cells.filter(x => x.st === 1).length + '/9', g.lines + ' line' + (g.lines === 1 ? '' : 's') + ' scored') : STV._square();
      return STV._hub(); },

    _shell(inner, head) { return `<div style="max-width:720px;margin:0 auto">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap">
        <button data-act="trvExit" style="color:var(--muted);font-weight:700;font-size:13px">← Bee Trivia</button>
        <span style="margin-left:auto;font-family:var(--display);font-variant-numeric:tabular-nums;font-size:13px;color:var(--muted)">${head || ''}</span></div>${inner}</div>`; },

    _visual(q) { if (q.svg) return `<div style="display:flex;justify-content:center;margin:6px 0 10px">${q.svg}</div>`;
      if (q.v) return `<div style="text-align:center;font-size:clamp(58px,14vw,84px);line-height:1.15;margin:2px 0 8px;${q.sil ? 'filter:brightness(0) opacity(.82);' : ''}">${q.v}</div>`; return ''; },

    _buddy(g) { try { const c = active();
      const av = (c.avatar && window.SB_AVATARS && SB_AVATARS.byId[c.avatar]) ? SB_AVATAR(c.avatar, 78) : mascotSVG(g.mood === 'party' ? 'love' : g.mood === 'oops' ? 'oops' : 'happy');
      const anim = g.picked == null ? 'sb-bee-bob 3.2s ease-in-out infinite' : (g.mood === 'party' ? 'sb-bee-talk .9s ease-in-out 2' : 'sb-m-shake 1.2s ease 1');
      const bubble = g.picked == null ? '' : (g.mood === 'party' ? sample(['Yes!! 🎉','Brilliant! ⭐','Bzzz-tastic!','You got it! 💛','Genius! 🧠'], 1)[0] : sample(['Ooh, so close!','Now we know! 💡','Tricky one!','On to the next!'], 1)[0]);
      return `<div style="position:relative;width:86px;flex-shrink:0;align-self:flex-end;text-align:center">
        ${bubble ? `<div style="position:absolute;top:-34px;left:50%;transform:translateX(-50%);white-space:nowrap;background:var(--paper,#fff);border:1.5px solid ${g.mood === 'party' ? 'var(--treasure,#F0B429)' : 'var(--line)'};border-radius:12px;padding:5px 11px;font-weight:800;font-size:12px;box-shadow:var(--sh-rest);animation:sb-pop .3s ease both">${bubble}</div>` : ''}
        <div style="width:80px;height:84px;margin:0 auto;animation:${anim}">${av}</div>
        ${(g.streak || 0) >= 2 ? `<div style="font-weight:900;font-size:12.5px;color:#FF7A1A;animation:sb-pop .3s ease both">🔥 ×${g.streak}</div>` : ''}
      </div>`; } catch (e) { return ''; } },
    _q(q, head) { const g = state.trv; const th = themeOf(q.th); const col = THC[q.th] || 'var(--accent)';
      const isAud = q.ty === 'aud';
      const choices = q.sh.map((ci, idx) => { let bg = 'var(--surface2)', bd = 'var(--line)';
        if (g.picked != null) { if (ci === 0) { bg = 'color-mix(in srgb,#1f9d57 20%,var(--bg2))'; bd = '#1f9d57'; } else if (idx === g.picked) { bg = 'color-mix(in srgb,var(--bad) 18%,var(--bg2))'; bd = 'var(--bad)'; } }
        return `<button data-act="trvPick" data-arg="${idx}" ${g.picked != null ? 'disabled' : ''} style="text-align:left;padding:14px 16px;border-radius:14px;background:${bg};border:2px solid ${bd};color:var(--text);font-family:var(--display);font-weight:800;font-size:15px;line-height:1.35">${esc3(q.c[ci])}</button>`; }).join('');
      const wrong = g.picked != null && q.sh[g.picked] !== 0;
      const fact = g.picked != null && q.f ? `<div style="background:var(--treasure-tint,#FFF3D6);border:1px solid var(--treasure,#F0B429);border-radius:12px;padding:11px 14px;margin-top:12px;font-size:13.5px;line-height:1.5;animation:sb-pop .3s ease both"><b style="color:var(--treasure-deep,#8A5B00)">💡 Did you know?</b> ${esc3(q.f)}</div>` : '';
      const wrongNote = wrong ? `<div style="background:var(--fix-tint,#FBE9E7);border:1.5px solid var(--fix,#C4453C);border-radius:12px;padding:10px 14px;margin-top:12px;font-weight:800;font-size:14px;animation:sb-pop .3s ease both">✗ The answer: <span style="color:var(--fix,#C4453C)">${esc3(q.c[0])}</span></div>` : '';
      return STV._shell(`
        <div style="display:flex;gap:12px;align-items:flex-end;margin-bottom:13px">
        ${STV._buddy(g)}
        <div style="flex:1;min-width:0;background:var(--bg2);border:1px solid var(--line);border-radius:20px;padding:clamp(18px,4.5vw,28px);box-shadow:var(--glow);text-align:center">
          <div style="display:inline-flex;align-items:center;gap:7px;padding:4px 13px;border-radius:999px;background:color-mix(in srgb,${col} 14%,transparent);color:${col};font-weight:800;font-size:12px;margin-bottom:10px">${thIcon(th,16)} ${esc3(th.label)} · L${q.lv}</div>
          ${STV._visual(q)}
          ${isAud ? `<div style="margin:4px 0 10px"><button data-act="trvHear" style="display:inline-flex;align-items:center;gap:9px;padding:13px 24px;border-radius:999px;background:${col};color:#fff;font-weight:800;font-size:15px;box-shadow:var(--edge)">${iconSVG('volume', 19)} Listen 🔊</button></div>` : ''}
          <div style="font-size:clamp(16px,3.6vw,20px);line-height:1.5;font-weight:700">${esc3(q.q)}</div>
          ${wrongNote}${fact}
          ${wrong && g.go ? `<button data-act="trvNext" style="margin-top:12px;padding:12px 26px;border-radius:999px;background:var(--accent);color:#fff;font-weight:800;font-size:14px;box-shadow:var(--edge)">Next →</button>` : ''}
        </div></div>
        <div style="display:grid;grid-template-columns:${q.ty === 'tf' ? '1fr 1fr' : 'repeat(auto-fit,minmax(200px,1fr))'};gap:10px">${choices}</div>`, head); },

    _square() { const g = state.trv;
      if (g.sel != null) return STV._q(g.cells[g.sel].q, 'Cell ' + (g.sel + 1) + ' · ' + g.lines + ' lines');
      const cells = g.cells.map((c2, i) => { const th = themeOf(c2.th); const col = THC[c2.th] || '#7C5CFF';
        const face = c2.st === 1 ? '<span style="display:inline-flex;animation:sb-bee-pop .5s ease both;color:#F0B429">'+iconSVG('star',26,2.4)+'</span>' : c2.st === 2 ? '<span style="display:inline-flex;color:#C4453C">'+iconSVG('close',26,2.6)+'</span>' : `<span style="display:inline-block;animation:sb-art-float 3.4s ease-in-out infinite;animation-delay:${(i % 5) * 0.35}s">${thIcon(th,30)}</span>`;
        return `<button data-act="trvCell" data-arg="${i}" ${c2.st > 0 ? 'disabled' : ''} style="aspect-ratio:1;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;font-size:clamp(28px,8vw,40px);background:${c2.st === 1 ? 'color-mix(in srgb,#1f9d57 22%,var(--bg2))' : c2.st === 2 ? 'color-mix(in srgb,var(--bad) 14%,var(--bg2))' : 'var(--bg2)'};border:2px solid ${c2.st === 1 ? '#1f9d57' : c2.st === 2 ? 'var(--bad)' : 'var(--line)'};box-shadow:var(--sh-rest)">${face}
          <span style="font-size:10.5px;font-weight:800;color:${c2.st > 0 ? 'var(--muted)' : col}">${esc3(th.label.split(' ')[0])}</span></button>`; }).join('');
      return STV._shell(`
        <div style="text-align:center;margin-bottom:12px"><div style="font-family:var(--display);font-weight:800;font-size:20px">Trivia Squares</div>
        <div style="font-size:12.5px;color:var(--muted);font-weight:650">Answer to claim a cell ⭐ — finish rows, columns or diagonals for +5 🪙 a line.</div></div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:440px;margin:0 auto">${cells}</div>
        <div style="text-align:center;margin-top:12px;font-family:var(--display);font-variant-numeric:tabular-nums;font-size:13px;color:var(--muted)">⭐ ${g.cells.filter(x => x.st === 1).length} · ❌ ${g.miss} · lines ${g.lines}</div>`,
        'lines ' + g.lines); },

    _done(title, big, sub) { const g = state.trv; const c = active();
      const hero = (c.avatar && window.SB_AVATARS && SB_AVATARS.byId[c.avatar]) ? SB_AVATAR(c.avatar, 92) : mascotSVG('love');
      return STV._shell(`<div style="max-width:520px;margin:0 auto;text-align:center;background:var(--bg2);border:1px solid var(--line);border-radius:20px;padding:30px;box-shadow:var(--glow);animation:sb-pop .35s ease both">
        <div style="display:flex;justify-content:center;align-items:flex-end;gap:4px;margin-bottom:8px">
          <span style="font-size:26px;animation:sb-m-swing 1.1s ease-in-out infinite">🎊</span>
          <div style="width:92px;height:98px;animation:sb-bee-talk 1.4s ease-in-out infinite">${hero}</div>
          <span style="font-size:26px;animation:sb-m-swing 1.1s ease-in-out infinite reverse">🎊</span>
        </div>
        <h2 style="font-family:var(--display);font-weight:800;font-size:21px;margin:0 0 8px">${title}</h2>
        <div style="font-family:var(--display);font-weight:800;font-size:42px;color:var(--accent);line-height:1">${big}</div>
        <p style="color:var(--muted);font-weight:700;margin-top:6px">${sub}</p>
        <div style="display:inline-flex;align-items:center;gap:7px;margin-top:12px;padding:8px 15px;border-radius:999px;background:linear-gradient(135deg,#FFD24D,#F0A93C);color:#5a3d00;font-weight:900;font-size:15px">${(window.coinIc?coinIc(15):iconSVG('coin',15))} +${g.bonus || 0} coins</div>
        <div style="display:flex;gap:10px;justify-content:center;margin-top:18px">
          <button data-act="trvExit" style="padding:13px 18px;border-radius:14px;background:var(--surface2);font-weight:800;font-size:14px;border:1px solid var(--line)">All trivia</button>
          <button data-act="${g.view === 'square' ? 'trvSquare' : g.view === 'clock' ? 'trvClock' : 'trvQuiz'}" style="padding:13px 20px;border-radius:14px;background:var(--accent);color:#fff;font-weight:800;font-size:14px;box-shadow:var(--edge)">Play again →</button>
        </div></div>`, ''); },

    _hub() { const g = state.trv; const c = active(); const st = tStats(c);
      const sel = g.ths || [];
      const themes = [{ id: 'mix', label: 'Mega Mix', e: '🎲' }].concat(T().themes).map(t => { const on = t.id === 'mix' ? sel.length === 0 : sel.indexOf(t.id) >= 0; const col = t.id === 'mix' ? '#7C5CFF' : (THC[t.id] || '#7C5CFF');
        return `<button data-act="trvTh" data-arg="${t.id}" style="display:flex;flex-direction:column;align-items:center;gap:4px;padding:11px 6px;border-radius:14px;background:${on ? 'color-mix(in srgb,' + col + ' 16%,var(--bg2))' : 'var(--bg2)'};border:2px solid ${on ? col : 'var(--line)'};min-width:0"><span style="position:relative;font-size:26px;display:inline-block;${on ? 'animation:sb-bee-talk 1.3s ease-in-out infinite' : ''}">${thIcon(t,30)}${on && t.id !== 'mix' ? '<span style="position:absolute;top:-3px;right:-9px;width:15px;height:15px;border-radius:50%;background:' + col + ';color:#fff;font-size:9px;line-height:15px;text-align:center;font-weight:900">✓</span>' : ''}</span><span style="font-size:10.5px;font-weight:800;line-height:1.15;text-align:center;color:${on ? col : 'var(--muted)'}">${esc3(t.label)}</span></button>`; }).join('');
      const lvs = LV.map(l => { const on = g.lv === l.n;
        return `<button data-act="trvLv" data-arg="${l.n}" style="flex:1;min-width:86px;display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 6px;border-radius:12px;font-weight:800;${on ? 'background:var(--accent);color:#fff;box-shadow:var(--edge)' : 'background:var(--surface2);color:var(--muted);border:1px solid var(--line)'}"><span style="font-size:13px;display:inline-flex;align-items:center;gap:5px">${iconSVG(l.ic,14,2.3)} ${l.label}</span><span style="font-size:10px;font-weight:700;opacity:.85">${l.sub}</span></button>`; }).join('');
      const fmt = (act, e2, name, desc, col) => `<button data-act="${act}" style="text-align:left;background:var(--bg2);border:1px solid var(--line);border-radius:16px;padding:15px 16px;display:flex;align-items:center;gap:13px;box-shadow:var(--sh-rest)">
          <span style="width:46px;height:46px;border-radius:13px;background:${col};display:grid;place-items:center;font-size:24px;flex-shrink:0;color:#fff">${e2}</span>
          <span style="min-width:0;flex:1"><span style="display:block;font-family:var(--display);font-weight:800;font-size:15.5px">${name}</span>
          <span style="display:block;font-size:12px;color:var(--muted);font-weight:650;line-height:1.35">${desc}</span></span>
          <span style="color:var(--accent);font-weight:800;font-size:13px;white-space:nowrap">Play →</span></button>`;
      /* the bank's ONE count (app3 SB_COUNT, audit v4 H2) — not questions.length, which is only the
         shards that happen to be in memory (6,604, then 12,462 a moment later) */
      const nQ = countTxt('trivia');
      return `<div style="max-width:860px;margin:0 auto">
        ${pageHead('Bee Trivia', nQ ? nQ + ' questions' : '', 'Pick a theme and your level, then choose how to play. Every right answer earns a coin — and a fun fact.',
          st.right ? `<span style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border-radius:999px;background:var(--chip);color:var(--accent);font-weight:800;font-size:12.5px">🧠 ${fmtN(st.right)} right · best clock ${st.clockBest || 0}</span>` : '')}
        <div style="margin-bottom:14px"><div style="font-size:12px;font-weight:800;color:var(--muted);letter-spacing:.05em;text-transform:uppercase;margin-bottom:8px">Your level</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">${lvs}</div></div>
        <div style="margin-bottom:16px"><div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:8px"><span style="font-size:12px;font-weight:800;color:var(--muted);letter-spacing:.05em;text-transform:uppercase">Themes</span><span style="font-size:11.5px;color:var(--muted);font-weight:650">pick as many as you like${sel.length ? ' · ' + sel.length + ' selected' : ' · all themes'}</span></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px">${themes}</div></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:11px">
          ${fmt('trvQuiz', iconSVG('target', 24, 2.2), 'Classic Quiz', '10 questions, fun fact after every answer.', 'linear-gradient(135deg,#7C5CFF,#6A47F5)')}
          ${fmt('trvSquare', iconSVG('grid', 24, 2.2), 'Trivia Squares', 'Claim the 3×3 board — 9 different themes, one per cell.', 'linear-gradient(135deg,#13A892,#0E8A78)')}
          ${fmt('trvClock', iconSVG('timer', 24, 2.2), 'Beat the Clock', '60 seconds, as many as you can. Every right answer pays a coin.', 'linear-gradient(135deg,#F0703C,#D85A29)')}
        </div>
      </div>`; },
  };
  window.STV = STV;
})();
