/* ============================================================
   Bizzing Bee — DAILY BUZZ (game #38), RESTORED 5 Oct 2026
   Owner, 5 Oct 2026: "we need the guess the word of the day game back" — "its own card again" —
   "come back as it was". This is the game exactly as it left on 4 Oct (games-daily.js at
   e1aa9d11c^): the same 328 words, the same rules, board, keyboard, stats and Share your grid,
   and the same saved record (store key 'daily' → sb_daily), so a child's solved / played counts
   come back with it. Daily Bee kept games-daily.js and #/daily, so only the names moved:
     window.SB_DAILY → window.SB_DAILY_BUZZ · CSS and ids db-* → dz-* (Daily Bee owns db-*; both
     sheets can be on one page) · nav 'daily' → 'dailybuzz', address #/buzz (family-shell) ·
     opener app.openDailyBuzz · lazy: boot-lazy group 'buzz', fetched at its door.
   Its own card on the Play tab (SB_PLAY_CARDS 'dailyBuzz', GAMES-LEDGER.md). No level: the word is
   the same for every child, as it was. One change: a day whose word the screen itself prints (DAILY,
   SPELL, MARCH in March) takes the next word instead (todaysWord). Guard: tests/daily-buzz.cjs.
   24 Dec 2026: drawn in the games' look (saga2.css "THE LOOK"; owner: "Make the design modern but kid friendly"): the kit's
   full-screen stage, one bright colour, Waggle beside the board, solid tiles. The game underneath is still the 4 Oct game: the same
   words, tries, colours' meaning, keyboard, record and Share your grid.
   ---- the original header ----
   A Wordle-style daily spelling puzzle: one 5-letter word a day,
   six tries, green/amber/grey deduction, and a spoiler-free
   shareable grid. No run of days is counted (FIX-BEE J2). Kid-safe:
   no dictionary rejection (any 5 letters is accepted), untimed,
   no shaming. Self-contained — injects its own CSS and draws its
   board into a host the app gives it (window.SB_DAILY_BUZZ.mount(el)).
   It lives in the app's shell (audit v4 N2): the family top bar and
   tabs around it. app3 renders the page head and an empty #dz-host;
   after every app render, mount() draws the board again from the
   state kept HERE (guesses, the letters being typed), so a re-render
   never loses a word half-typed. Keys reach it only while it is the
   screen and nothing is typed into a field or open over it.
   ============================================================ */
(function () {
  // Curated answer pool — common, age-8–15-friendly 5-letter words.
  var WORDS = ("apple beach bloom brave bread brick bring brush chair chalk charm chase cheer chess chief child clean clear climb cloud coach crane crawl cream crown crumb daily dance dizzy dodge dream dress drink drive eager eagle early earth feast fetch field fight flame float flock flood floor flour focus force frame fresh frost fruit ghost giant glade glare glass gleam globe glory grace grain grand grape grasp grass great green greet grind groan group growl guard guest guide happy heart honey hound house human ivory jelly jolly juice knack knead knife knock koala laugh learn ledge lemon light lodge lucky lunar magic march match merry mirth month mouse mount music never noble ocean olive onion order otter panda paint peace pearl pedal petal photo piano pilot pixel plaid plane plant plaza pluck point polar pound power press pride prize proud pulse quack quart queen query quest quick quiet quilt quote raise ranch reach react ready realm rhyme river roast robin round royal salad scale scarf scene scent scoop score scout scrub sense serve shade shake shape share sharp sheep shelf shine shore short shout shrub siren skate skill slate sleek sleep slice slime slope small smart smile smoke snack snail sneak solar solid sound south space spark speak spell spend spice spine spoke spoon sport spray sprig squad stack staff stage stair stalk stamp stand stare steam steel stern stick sting stone store storm story stove strap straw strip study sugar suite sunny swarm sweat sweep sweet swift swirl table taste teach thank theme thick thief thing think thorn three throw thumb tiger toast token torch tower track trade trail train tramp trash treat trend trial tribe trick troop trout truce truck trunk trust truth twist ulcer uncle under unite upper urban usher valid value vapor vault verse video vigor vivid vocal voice vowel wagon waltz waste watch water weave wheat wheel where which whisk white whole world worth wound woven wrist write yield young youth zebra zesty").split(/\s+/);
  var GREET = "Spell the word of the day. You have six tries.";
  var KEYL = ['right place', 'in the word', 'not in it'];

  var css = [
    '.sb-content:has(>.dz-host){max-width:none!important;padding:0!important}',
    '.dz-play{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;width:100%;height:100%;min-height:0;box-sizing:border-box}',
    '.dz-msg{max-width:26em;margin:0;font:900 clamp(19px,4.8cqw,26px)/1.12 var(--display);letter-spacing:-.03em;color:var(--gi);text-align:center;text-wrap:balance}',
    '.dz-msg:empty{display:none}',
    '.dz-grid{--cell:52px;display:grid;gap:6px}',
    '.dz-row{display:grid;grid-template-columns:repeat(5,var(--cell));gap:6px;justify-content:center}',
    '.dz-cell{width:var(--cell);height:var(--cell);box-sizing:border-box;display:grid;place-items:center;border-radius:calc(var(--cell)*.26);font:900 calc(var(--cell)*.56)/1 var(--sans);text-transform:uppercase;color:var(--text);background:var(--soft)}',
    '.dz-row.on .dz-cell{background:var(--sg-grain),var(--block);box-shadow:0 calc(var(--cell)*.08) 0 var(--edge)}',
    '.dz-cell.pop{animation:dz-pop .14s ease-out}.dz-cell.flip{animation:dz-flip .5s ease both}.dz-row.shake{animation:dz-shake .4s}',
    '.dz-cell.hit{background:var(--sg-grain),#137A3C;color:#fff}',
    '.dz-cell.near{background:var(--sg-grain),#FFC233;color:#14161A}',
    '.dz-cell.miss{background:var(--gi);color:var(--g);opacity:.62}',
    '@keyframes dz-pop{0%{transform:scale(.86)}100%{transform:none}}',
    '@keyframes dz-flip{0%{transform:rotateX(0)}45%{transform:rotateX(90deg)}100%{transform:rotateX(0)}}',
    '@keyframes dz-shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}',
    '.dz-key{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 16px;font:700 14px/1.3 var(--sans);color:var(--gi)}',
    '.dz-key span{display:inline-flex;align-items:center;gap:7px}.dz-key i{width:16px;height:16px;border-radius:5px}',
    '.dz-key .hit{background:#137A3C}.dz-key .near{background:#FFC233}.dz-key .miss{background:var(--gi);opacity:.62}',
    '.dz-pal{position:absolute;right:0;bottom:4px;height:min(300px,46%);pointer-events:none;display:none}.dz-pal .sg-hero{height:100%;width:auto}',
    '#dz-foot{width:100%}',
    '.dz-keys{display:flex;flex-direction:column;gap:6px;align-items:center;width:min(100%,620px);margin:0 auto}',
    '.dz-krow{display:flex;gap:5px;justify-content:center;width:100%}',
    '.dz-k{flex:1;max-width:56px;min-width:0;height:50px;padding:0;border:0;border-radius:14px;background:var(--sg-grain),var(--block);color:var(--text);box-shadow:0 4px 0 var(--edge);font:900 19px/1 var(--sans);text-transform:uppercase;cursor:pointer;display:grid;place-items:center}',
    '.dz-k.wide{max-width:88px;flex:1.5;font-size:15px;text-transform:none}',
    '.dz-keys.abc .dz-k{max-width:62px}',
    '.dz-k.go{background:var(--btn);color:var(--btn-t)}',
    '.dz-k.hit{background:#137A3C;color:#fff}.dz-k.near{background:#FFC233;color:#14161A}.dz-k.miss{background:var(--soft);color:var(--gi);box-shadow:none;opacity:.62}',
    '.dz-k:active{transform:translateY(3px)}.dz-k:focus-visible{outline:3px solid var(--gi);outline-offset:2px}',
    '.dz-done{display:flex;flex-direction:column;align-items:center;gap:14px;width:min(100%,460px);text-align:center}',
    '.dz-done h3{margin:0;font:900 clamp(30px,8.6cqw,48px)/.98 var(--display);letter-spacing:-.045em;color:var(--gi);text-wrap:balance}',
    '.dz-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%}',
    '.dz-stat{padding:12px 8px;border-radius:20px;background:var(--sg-grain),var(--block);color:var(--text);box-shadow:0 5px 0 var(--edge)}',
    '.dz-stat b{display:block;font:900 30px/1 var(--sans);letter-spacing:-.04em}.dz-stat span{font:700 15px/1.3 var(--sans);color:var(--muted)}',
    '.dz-note{min-height:20px;margin:0;font:700 15px/1.3 var(--sans);color:var(--gi);white-space:pre-line}',
    '@container sgstage (min-width:1000px){.dz-pal{display:block}}',
    '@container sgstage (max-width:560px){.dz-play{gap:9px}.dz-k{height:46px}}',
    '@container sgstage (max-height:660px){.dz-key{display:none}}',
    '@media (prefers-reduced-motion:reduce){.dz-cell.pop,.dz-cell.flip,.dz-row.shake{animation:none}}',
    ':root[data-motion="off"] .dz-cell.pop,:root[data-motion="off"] .dz-cell.flip,:root[data-motion="off"] .dz-row.shake{animation:none}'
  ].join('\n');

  function todayIndex() {
    var d = new Date();
    var epoch = Date.UTC(2026, 0, 1);
    var day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - epoch) / 86400000);
    return ((day % WORDS.length) + WORDS.length) % WORDS.length;
  }
  /* 5 Oct 2026 — the one change from the old game. A word the screen itself prints would be the answer in
     plain sight ("never leak the answer"): the title says DAILY, the greeting says SPELL, and the date under
     the title says MARCH all through March. On a day whose word is one of the screen's own, the next word
     on the list is the day's word instead. Everything is read from the copy, so a new line of copy is
     covered without a list to keep in step. (tests/daily-buzz.cjs plays those days.) */
  var OWN = {};
  (GREET + ' ' + KEYL.join(' ') + ' daily buzz tries used solved played enter delete close share ' + 'january february march april may june july august september october november december '
    + 'monday tuesday wednesday thursday friday saturday sunday').toLowerCase().split(/[^a-z]+/).forEach(function (w) { if (w) OWN[w] = 1; });
  function todaysWord() { var i = todayIndex(); for (var n = 0; n < WORDS.length && OWN[WORDS[i]]; n++) i = (i + 1) % WORDS.length; return WORDS[i]; }
  function todayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function load() { try { return SB_STORE.getJSON('daily', {}) || {}; } catch (e) { return {}; } }
  function save(s) { try { SB_STORE.setJSON('daily', s); } catch (e) {} }

  var overlay = null, answer = '', guesses = [], cur = '', over = false, won = false, kbState = {}, day = '', flipRow = -1, keyOn = false, sizeOn = false, note = null;   /* note: what the board last said, kept over a background redraw */

  function evalGuess(g) {
    var res = ['miss', 'miss', 'miss', 'miss', 'miss'], pool = answer.split('');
    for (var i = 0; i < 5; i++) { if (g[i] === answer[i]) { res[i] = 'hit'; pool[pool.indexOf(g[i])] = null; } }
    for (var j = 0; j < 5; j++) { if (res[j] === 'hit') continue; var k = pool.indexOf(g[j]); if (k > -1) { res[j] = 'near'; pool[k] = null; } }
    return res;
  }
  function rank(a, b) { var o = { miss: 0, near: 1, hit: 2 }; return o[b] > o[a] ? b : a; }

  /* the kit (the stage, the X, the character) is in this door's lazy group; until it has run, the hive loader */
  function kit() { return !!(window.SGUI && typeof SGUI.stage === 'function' && typeof SGUI.exit === 'function'); }
  function render() {
    if (!kit()) { overlay.innerHTML = typeof hiveLoader === 'function' ? hiveLoader('getting today’s word ready…') : ''; try { SB_LAZY.need('buzz', function () { if (overlay && overlay.isConnected && kit()) render(); }); } catch (e) {} return; }
    var html = '<div class="dz-grid" id="dz-grid">';
    for (var r = 0; r < 6; r++) {
      html += '<div class="dz-row' + (!over && r === guesses.length ? ' on' : '') + '" data-r="' + r + '">';
      var g = guesses[r], ev = g ? evalGuess(g) : null;
      for (var c = 0; c < 5; c++) {
        var ch = g ? g[c] : (r === guesses.length ? (cur[c] || '') : '');
        /* only the row just played turns over: a re-render of the screen must not flip them all again */
        var fl = ev && r === flipRow, cls = ev ? ((fl ? ' flip ' : ' ') + ev[c]) : '';
        html += '<div class="dz-cell' + cls + '"' + (fl ? ' style="animation-delay:' + (c * 90) + 'ms"' : '') + '>' + (ch || '') + '</div>';
      }
      html += '</div>';
    }
    html += '</div>';
    var used = guesses.length, key = ['hit', 'near', 'miss'].map(function (k, i) { return '<span><i class="' + k + '"></i>' + KEYL[i] + '</span>'; }).join('');
    var play = over ? doneHtml(html) : '<div class="dz-msg" id="dz-msg" data-live-prompt="">' + (note != null ? note : used ? '' : GREET) + '</div>' + html + '<div class="dz-key" aria-hidden="true">' + key + '</div>';
    overlay.innerHTML = '<div class="dz-wrap">' + SGUI.stage({ name: 'buzz', plate: 'daily', label: 'Daily Buzz', region: false, cls: over ? (won ? 'is-right' : 'sg-end') : '',
      hud: { left: SGUI.exit('Close Daily Buzz'), center: '<div class="sg-mid"><h1 class="sg-st-title">Daily Buzz</h1>' + (over ? '' : SGUI.prog(used, 6, used + (used === 1 ? ' try' : ' tries') + ' used')) + '</div>', right: '<span class="sg-st-n">' + used + '</span><span class="sg-st-t">of 6 tries</span>' },
      play: '<div class="dz-play" id="dz-body">' + play + (over ? '' : '<div class="dz-pal" aria-hidden="true">' + SGUI.hero('buzz') + '</div>') + '</div>',
      controls: '<div id="dz-foot">' + (over ? '<button type="button" class="sg-btn dz-share" id="dz-share">Share your grid</button>' : keyboardHtml()) + '</div>' }) + '</div>';
    flipRow = -1;
    if (!over) wireKeys(); else wireShare();
    fit(); requestAnimationFrame(function () { if (overlay && overlay.isConnected) fit(); });
  }
  /* the tiles are the largest that fit the play area both ways, 56px at most (the size this board always had) */
  function fit() {
    try { if (SGUI.stageFit) SGUI.stageFit(); } catch (e) {}
    try {
      var grid = overlay.querySelector('.dz-grid'), play = overlay.querySelector('.dz-play'); if (!grid || !play) return;
      grid.style.setProperty('--cell', '30px');
      var used = 0, box = grid.parentElement, gap = parseFloat(getComputedStyle(box).rowGap) || 0, n = 0;
      [].forEach.call(box.children, function (ch) { if (ch.classList.contains('dz-pal') || !ch.offsetHeight) return; n++; if (ch !== grid) used += ch.offsetHeight; });
      var ph = play.clientHeight - used - gap * Math.max(0, n - 1), pw = play.clientWidth;
      grid.style.setProperty('--cell', Math.max(30, Math.floor(Math.min(56, (ph - 30) / 6, (pw - 24) / 5))) + 'px');
    } catch (e) {}
    if (!sizeOn) { sizeOn = true; window.addEventListener('resize', function () { if (overlay && overlay.isConnected) requestAnimationFrame(fit); }); }
  }
  /* ON A PHONE THE KEYS ARE 44px TARGETS (road to 4.5, P3.10): ten across a 390px phone left each key 29px wide, so
     below 480px the alphabet comes in rows of seven — the engine kit's own layout (SGUI.keys KB_ABC), which Daily Bee
     types on — with Delete and Enter closing the last row. Wider screens keep the QWERTY rows the game always had. */
  function keyboardHtml() {
    var narrow = (window.innerWidth || 999) < 480;
    var rows = narrow ? ['abcdefg', 'hijklmn', 'opqrstu', 'vwxyz'] : ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    var h = '<div class="dz-keys' + (narrow ? ' abc' : '') + '">';
    rows.forEach(function (row, i) {
      h += '<div class="dz-krow">';
      if (!narrow && i === 2) h += '<button class="dz-k wide go" data-k="enter">Enter</button>';
      row.split('').forEach(function (ch) { h += '<button class="dz-k ' + (kbState[ch] || '') + '" data-k="' + ch + '">' + ch + '</button>'; });
      if (!narrow && i === 2) h += '<button class="dz-k wide" data-k="back" aria-label="Delete">⌫</button>';
      if (narrow && i === 3) h += '<button class="dz-k" data-k="back" aria-label="Delete">⌫</button><button class="dz-k go" data-k="enter" aria-label="Enter">⏎</button>';
      h += '</div>';
    });
    return h + '</div>';
  }
  function doneHtml(board) {
    var st = load();
    return '<div class="dz-done"><h3 data-live-prompt="">' + (won ? 'Solved it!' : 'The word was ' + answer.toUpperCase()) + '</h3>' + board
      + '<div class="dz-stats">'
      + '<div class="dz-stat"><b>' + (st.wins || 0) + '</b><span>solved</span></div>'
      + '<div class="dz-stat"><b>' + (st.played || 0) + '</b><span>played</span></div>'
      + '<div class="dz-stat"><b>' + Math.round(((st.wins || 0) / Math.max(1, st.played || 0)) * 100) + '%</b><span>won</span></div>'
      + '</div><p class="dz-note" id="dz-share-note" aria-live="polite"></p></div>';
  }

  function paintKb() {
    guesses.forEach(function (g) { var ev = evalGuess(g); for (var i = 0; i < 5; i++) kbState[g[i]] = rank(kbState[g[i]] || 'miss', ev[i]); });
  }
  function submit() {
    if (cur.length < 5) { flashRow(); msg('Five letters, please.'); return; }
    var g = cur.toLowerCase(); guesses.push(g); cur = '';
    var solved = g === answer; if (solved) won = true;
    if (solved || guesses.length >= 6) { over = true; finish(); }
    paintKb();
    var st = load(); st.day = todayKey(); st.guesses = guesses; st.over = over; st.won = won; save(st);
    flipRow = guesses.length - 1;
    render();
    if (!over) msg('');
  }
  function finish() {
    var st = load(); var last = st.lastWin;
    if (won) {
      // no streak: solved days are counted, never a run of them (FIX-BEE J2)
      st.lastWin = todayKey(); st.wins = (st.wins || 0) + 1;
    }
    st.played = (st.played || 0) + (st.playedDay === todayKey() ? 0 : 1); st.playedDay = todayKey();
    save(st);
    try { if (won && typeof addCoins === 'function') addCoins('answer'); } catch (e) {}   /* one word solved is one right answer */
    try { if (typeof logActivity === 'function') logActivity('daily', { won: won, tries: guesses.length }); } catch (e) {}
  }
  function shareGrid() {
    var lines = ['Bizzing Bee — Daily Buzz', (won ? guesses.length : 'X') + '/6'];
    guesses.forEach(function (g) { var ev = evalGuess(g); lines.push(ev.map(function (e) { return e === 'hit' ? '🟩' : e === 'near' ? '🟨' : '⬜'; }).join('')); });
    return lines.join('\n');
  }

  function msg(t) { note = t; var m = overlay && overlay.querySelector('#dz-msg'); if (m && m.textContent !== t) { m.textContent = t; fit(); } try { if (t && window.SB_LIVE) SB_LIVE.say([t]); } catch (e) {} }
  function flashRow() { var row = overlay.querySelector('.dz-row[data-r="' + guesses.length + '"]'); if (row) { row.classList.remove('shake'); void row.offsetWidth; row.classList.add('shake'); } }
  function typeCh(ch) { if (over || cur.length >= 5) return; cur += ch; paintCur(); }
  function backCh() { if (over) return; cur = cur.slice(0, -1); paintCur(); }
  function paintCur() {
    var row = overlay.querySelector('.dz-row[data-r="' + guesses.length + '"]'); if (!row) return;
    var cells = row.querySelectorAll('.dz-cell');
    for (var i = 0; i < 5; i++) { var ch = cur[i] || ''; if (cells[i].textContent !== ch) { cells[i].textContent = ch; if (ch) { cells[i].classList.remove('pop'); void cells[i].offsetWidth; cells[i].classList.add('pop'); } } }
  }
  function wireKeys() {
    var foot = overlay.querySelector('#dz-foot');
    foot.onclick = function (e) { var b = e.target.closest('.dz-k'); if (!b) return; var k = b.dataset.k; if (k === 'enter') submit(); else if (k === 'back') backCh(); else typeCh(k); };
  }
  function wireShare() {
    var s = overlay.querySelector('#dz-share'); if (!s) return;
    s.onclick = function () {
      var txt = shareGrid();
      var note = overlay.querySelector('#dz-share-note');
      try { if (navigator.clipboard) { navigator.clipboard.writeText(txt); note.textContent = 'Copied to clipboard!'; return; } } catch (e) {}
      try { if (navigator.share) { navigator.share({ text: txt }); return; } } catch (e) {}
      note.textContent = txt;
    };
  }
  function onKey(e) {
    if (!overlay || !overlay.isConnected) return;
    /* only while Daily Buzz IS the screen, with nothing open over it and nothing typed into a field
       (the top bar's search box sits right above it now) */
    try { if (typeof state !== 'undefined' && (state.nav !== 'dailybuzz' || state.pinDlg || state.settingsOpen || state.drawerOpen || state.walletOpen || state.famMenu)) return; } catch (x) {}
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, k = e.key;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    /* Enter on a focused control of the app (Back, a tab) presses that control, not the word */
    if (k === 'Enter' && t && t.closest && t.closest('button,a,[role="button"]') && !overlay.contains(t)) return;
    if (/^[a-zA-Z]$/.test(k)) { typeCh(k.toLowerCase()); }
    else if (k === 'Backspace') { e.preventDefault(); backCh(); }
    else if (k === 'Enter') { e.preventDefault(); submit(); }
  }

  function begin() {
    answer = todaysWord();
    var s = load(); guesses = (s.day === todayKey() && s.guesses) ? s.guesses.slice() : []; cur = '';
    over = (s.day === todayKey() && s.over) || false; won = (s.day === todayKey() && s.won) || false;
    kbState = {}; paintKb(); day = todayKey(); flipRow = -1; note = null;
  }
  /* Draw the board into the app's #dz-host. Called after every app render while nav is 'dailybuzz';
     today's game is read from storage once a day, then lives here between renders. */
  function mount(el) {
    if (!el) return;
    if (!document.getElementById('dz-css')) { var st = document.createElement('style'); st.id = 'dz-css'; st.textContent = css; document.head.appendChild(st); }
    if (day !== todayKey()) begin();
    overlay = el;
    render();
    if (!keyOn) { document.addEventListener('keydown', onKey); keyOn = true; }
  }
  function close() { document.removeEventListener('keydown', onKey); keyOn = false; overlay = null; day = ''; }
  /* the old entry point: Daily Buzz is a screen now, so opening it is going there */
  function open() { day = ''; try { if (typeof app !== 'undefined' && app.openDailyBuzz) { app.openDailyBuzz(); return; } } catch (e) {} }
  window.SB_DAILY_BUZZ = { open: open, close: close, mount: mount };
})();
