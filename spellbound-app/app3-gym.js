"use strict";
/* app3-gym.js — the drill (train) and what stands round it: revisions, traps, the coach desk, the level test, the bee band page and the first word.
   The Word Gym page itself (its coach, quest chooser, written and oral rounds, print sheet) went on 25 Dec 2026: My lists has its lists and its print.
   Split out of app3.js (road to 4.5, P1.13 step 2 — first-load JS ≤ 400 KB gzip): none of this is on a first screen.
   boot-lazy fetches it (REG `scrGym`, its group carries app3-shared.js and the boot word tier) at the door of a screen it
   draws — viewApp's SCR_NAV guard, an overlay's scrDraw, an action's stub (app3.js SCR_ACTS) — and on the idle queue,
   so it is offline after the first tap. It runs after app3.js, in the same global scope: it reads app3's names by
   bare name and app3 never reads its names except through those three doors. The code is app3's, moved verbatim.
   The rules for adding to it are in CLAUDE.md, "Road to 4.5, P1 — the app3 split". */

const LEVEL_WORDS = WORDS;
function speakSlow(){ deviceSpeak(curWord().w, 0.55); }
const bandArt=(b)=>{ try{ return rankArt(Math.max(0,Math.min(9,(b|0)-1))); }catch(e){ return ''; } };
/* The Practice shell, reused: back link + title row, the List Dock, the tab bar, then
   whatever the active tab renders. Everything inside a tab is unchanged — only the frame
   around it now matches the coach. */
/* The coach's "Live progress" heatmap, drawn from the VOCABULARY ladder: green = meaning
   answered correctly (any mode), red = answered wrong or waiting in the revision queue,
   grey = not asked yet. Anonymized coloured tiles by default with the same tap-to-reveal
   eye toggle the coach uses; a revealed chip jumps to that word's card. Reads and writes
   nothing in luMastered/missedWords — spelling's heatmap stays its own. */
/* Chip type for a mixed-length word tray: shorter words keep the full size, longer ones
   step down so no single chip dominates the row. Capped in ch so the widest still wraps. */
function chipType(w){ const L=String(w||'').length;
  const px = L<=12?12 : L<=18?11 : L<=26?10 : L<=34?9.2 : 8.6;
  return `font-size:${px}px;max-width:min(100%,${Math.min(26,Math.max(12,Math.ceil(L*0.62)))}ch)`; }
/* A8: the first word. One spoken word, spelled right in the first minute, celebrated. */
function viewFirstWord(){ const f=state.fw; if(!f) return '';
  const c=active();
  if(f.done) return `<div class="fw-card" style="max-width:520px;margin:30px auto;text-align:center;padding:26px 22px;border-radius:22px;background:var(--bg2);box-shadow:0 0 0 1px var(--line)">
    <div style="width:150px;margin:0 auto 6px">${avatarSVG((c&&c.avatar)||'bizzy',150)}</div>
    <h1 style="font-family:var(--display);font-size:30px;margin:6px 0">Your first word — spelled right!</h1>
    <div style="font-size:16px;color:var(--muted);margin-bottom:18px"><b style="color:var(--text);letter-spacing:.06em">${esc(f.w)}</b> · that is how every champion starts.</div>
    <button class="sb-btn-primary fw-go" data-act="fwDone" style="min-height:48px;padding:12px 26px;border-radius:14px;background:var(--action,var(--accent));color:#fff;font-weight:800;font-size:16px">Start your first lesson ${iconSVG('arrow',16)}</button></div>`;
  return `<div class="fw-card" style="max-width:520px;margin:30px auto;text-align:center;padding:26px 22px;border-radius:22px;background:var(--bg2);box-shadow:0 0 0 1px var(--line)">
    <div style="width:110px;margin:0 auto">${mascotSVG('happy')}</div>
    <h1 style="font-family:var(--display);font-size:26px;margin:6px 0 4px">Your first word</h1>
    <div style="font-size:15px;color:var(--muted);margin-bottom:14px">Listen, then spell it.</div>
    <button class="fw-say" data-act="fwSay" aria-label="Hear the word again" style="width:72px;height:72px;border-radius:50%;background:var(--chip);color:var(--accent);display:inline-grid;place-items:center;margin-bottom:14px">${iconSVG('volume',32)}</button>
    ${f.miss?`<div style="text-align:left;margin-bottom:12px">${missFeedbackHTML({w:f.w},String(f.miss).trim(),{head:'Nearly — here are the letters. Type it once more.'})}</div>`:''}
    <div class="fw-row" style="display:flex;gap:8px;justify-content:center"><input class="fw-in" data-inp="fwType" data-key="fwKey" data-fkey="fw" value="${escA(f.typed)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type the word" placeholder="Type it here" style="font-size:22px;padding:10px 14px;border-radius:12px;border:2px solid var(--line);width:220px;text-align:center;background:var(--paper,var(--bg));color:var(--text)">
    <button class="fw-go" data-act="fwCheck" style="min-height:48px;padding:0 20px;border-radius:12px;background:var(--action,var(--accent));color:#fff;font-weight:800">Check</button></div>
    <button class="fw-skip" data-act="fwDone" style="margin-top:14px;min-height:44px;color:var(--muted);font-weight:700;font-size:13px">Go straight to the lesson</button></div>`; }
// Optional placement test: climb the six steps; three fails on a step find your start
/* placement-test helpers: a step's words (SB_BAND: plain, kid-safe, never rare; from step 3 up, words with a spelling to know — an as-it-sounds
   word proves nothing there) and the Journey stage that holds the step (its middle word is on it) */
function ltBandPool(b){ const p=nwBandSlice(b,b).filter(w=>/^[a-z]{4,13}$/.test(w.w)&&!isInfl(w)&&SB_BAND.kind(w)<3&&(b<3||SB_BAND.kind(w)>0)&&nwLemma(w)&&kidSafe(w)), bee=p.filter(w=>w.nt);
  return bee.length>=60?bee:p; }   /* real competition words first, as a contest asks */
function ltStageForBand(b){ const stages=journeyStages().filter(s=>s.champ); if(b<=1) return 0;   /* one of the twenty Champ stages: a test never starts a child in the Library */
  for(let i=0;i<stages.length;i++){ const s=(stages[i].words||[]).map(SB_BAND.of).sort(); if(s.length&&s[s.length>>1]>=b) return i; }
  return Math.max(0,stages.length-1); }
function viewLevelTest(){ const lt=state.lt||{}; if(lt.done) return `<div style="max-width:520px;margin:0 auto;animation:sb-rise .35s ease both">
    <div style="background:var(--paper,var(--bg2));border:1px solid var(--line);border-radius:20px;padding:32px;text-align:center;box-shadow:var(--sh-overlay)">
      <div style="width:100px;height:110px;margin:0 auto 6px;animation:sb-bee-talk 1.6s ease-in-out infinite">${mascotSVG('excited')}</div>
      <div style="font-family:var(--ui,var(--body));font-weight:650;font-size:12px;letter-spacing:.09em;text-transform:uppercase;color:var(--treasure-deep,#8A5B00)">Placement complete</div>
      <div style="font-family:var(--display);font-weight:800;font-size:30px;margin:6px 0 4px">${SB_BAND.NAME[lt.placed||1]} words</div>
      <p style="font-size:15px;color:var(--muted);margin:0 0 6px">Step ${lt.placed||1} of 6. That's exactly where champions start. Your word difficulty and your games are all set to it — spell well and it climbs with you.</p>
      <p style="font-size:13px;color:var(--muted);margin:0 0 8px">Quest start: Stage ${ltStageForBand(lt.placed||1)+1} of the Bizzing Bee Journey.</p>
      <p style="font-size:12.5px;color:var(--muted);margin:0 0 18px;line-height:1.5">One more thing: your <b>bee</b> still hatches young — evolution measures <b>practice</b>, not skill, and it only ever climbs. Your word difficulty is the skill part, and yours is already set. 🐝</p>
      <button data-act="ltGo" style="width:100%;max-width:280px;padding:14px;border-radius:10px;background:var(--action,var(--accent));color:var(--action-ink,#fff);font-weight:800;font-size:15px;box-shadow:var(--edge)">Let's spell →</button>
    </div></div>`;
  const hearts='❤️'.repeat(Math.max(0,3-(lt.fails||0)))+'🖤'.repeat(Math.min(3,lt.fails||0));
  const ltw=(lt.words||[])[lt.i]||{};
  const ltMeaning=ltw.d?`<div style="background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 14px;margin-bottom:12px;text-align:left">
        <div style="font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:3px">Meaning</div>
        <div style="font-size:13.5px;font-weight:650;color:var(--text);line-height:1.45">${esc(maskTxt(ltw.d,ltw.w))}</div>
        ${ltw.s?`<div style="font-size:12.5px;color:var(--muted);margin-top:4px;line-height:1.45">“${esc(maskTxt(ltw.s,ltw.w))}”</div>`:''}
      </div>`:'';
  return `<div style="max-width:520px;margin:0 auto;animation:sb-rise .35s ease both">
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px"><span style="font-family:var(--display);font-weight:800;font-size:20px">Find my word difficulty</span><span style="margin-left:auto;font-size:13px">${hearts}</span></div>
    <div style="background:var(--paper,var(--bg2));border:1px solid var(--line);border-radius:20px;padding:clamp(22px,5vw,30px);box-shadow:var(--sh-rest);text-align:center">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><span style="display:inline-flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;background:var(--chip);color:var(--accent);font-weight:800;font-size:13px">Step ${lt.band} of 6 · ${SB_BAND.NAME[lt.band||1]}</span><span style="font-family:var(--display);font-variant-numeric:tabular-nums;font-size:13px;color:var(--muted)">✓ ${lt.ok}/3 to climb</span></div>
      <p style="font-size:13px;color:var(--muted);font-weight:650;margin:0 0 12px">Spell 3 right to climb a step. Three misses and we lock in your start.</p>
      <button data-act="ltSay" style="display:inline-flex;align-items:center;gap:9px;padding:11px 20px;border-radius:999px;background:var(--action,var(--accent));color:var(--action-ink,#fff);font-weight:800;font-size:15px;box-shadow:var(--edge);margin-bottom:14px">${iconSVG('volume',18)} Hear the word</button>
      ${ltMeaning}
      <input data-inp="ltType" data-key="ltKey" data-fkey="ltType" value="${escA(lt.typed||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type it…" style="width:100%;padding:15px;border-radius:12px;background:var(--surface);border:2px solid var(--line);color:var(--text);font-family:var(--entry);font-weight:700;font-size:20px;text-align:center;letter-spacing:.06em;margin-bottom:12px">
      <button data-act="ltEnter" style="width:100%;padding:14px;border-radius:10px;background:var(--action,var(--accent));color:var(--action-ink,#fff);font-weight:800;font-size:15px;box-shadow:var(--edge)">Submit</button>
      <button data-act="ltSkip" style="margin-top:12px;color:var(--muted);font-weight:700;font-size:13px;text-decoration:underline;text-underline-offset:3px">Skip — start at Level 1</button>
    </div></div>`; }
// Traps — the weak-pattern radar screen. Overview = radar; detail = tips + concepts first, then practice.
const TRAP_CONCEPT_RE={ double:/Double Consonant/i, silent:/Silent kn|Silent -gh|Blends & Silent/i, ieei:/ie \/ ei/i, schwa:/Schwa/i, endings:/Suffix|-tion|able/i, french:/French Loanword/i, greek:/Greek (Prefixes|Root|Suffixes)/i, latin:/Latin (Prefixes|Root|Suffixes)/i,
  epon:/Eponym|Named After|Personality/i, hom:/Homonym|Homophone|Sound-Alike|Meaning/i };
/* ===================== THE COACH ==========================================
   A tiled briefing built from what the app already measures, answered from a HARDCODED
   rulebook (coach-rules.js). No model, no network, nothing generated.

   Play-testing on the first cut: "good but boring looking… no flow… no graphics… just
   advice in blocks. Kids should engage with it." Fair. The rewrite makes three changes:
     - every trap is a CHARACTER with a face and a colour, not a heading;
     - the centrepiece is a PICTURE of the mistake — the word spelled right beside the way
       it is commonly got wrong, with the letters that differ lit up. 26,879 words in the
       library carry a recorded common misspelling (`m`), so this is the child's own error
       drawn for them rather than described;
     - it reads as a path — meet the trap, see the mistake, learn the trick, beat it —
       instead of five equal boxes of prose.

   Naming: nav 'coach' is the PRACTICE session that drills. This is 'coachdesk', the page
   that explains. Keep them apart.
   ========================================================================== */

/* Where two spellings part company. Aligns on the shared head and tail and calls the
   middle the mistake, which is exactly right for the way words are actually misspelled
   (a doubled letter, a swapped vowel pair, a dropped silent letter). */
function spellSplit(right, wrong){
  const a=String(right||''), b=String(wrong||'');
  if(!a||!b||a.toLowerCase()===b.toLowerCase()) return null;
  let p=0; while(p<a.length&&p<b.length&&a[p].toLowerCase()===b[p].toLowerCase()) p++;
  let q=0; while(q<a.length-p&&q<b.length-p&&a[a.length-1-q].toLowerCase()===b[b.length-1-q].toLowerCase()) q++;
  return { pre:a.slice(0,p), mid:a.slice(p,a.length-q), post:a.slice(a.length-q),
           wmid:b.slice(p,b.length-q) };
}
/* The word drawn twice: right, and the way it goes wrong. The differing letters carry the
   colour; everything else stays quiet, so the eye lands on the one thing to remember. */
function coachWordArt(w){
  const sp=spellSplit(w.w, w.m); if(!sp) return '';
  const dim='color:var(--muted);opacity:.85';
  const cell=(pre,mid,post,ok)=>`<div style="display:flex;align-items:center;gap:9px;padding:9px 12px;border-radius:11px;background:${ok?'color-mix(in srgb,var(--good) 11%,transparent)':'color-mix(in srgb,var(--bad) 10%,transparent)'}">
      <span style="font-size:14px;flex:none">${ok?'✓':'✗'}</span>
      <span style="font-family:var(--mono);font-size:clamp(15px,3.4vw,19px);font-weight:800;letter-spacing:.06em;overflow-wrap:anywhere">
        <span style="${dim}">${esc(pre)}</span>${mid?`<span style="color:${ok?'var(--good)':'var(--bad)'};background:${ok?'color-mix(in srgb,var(--good) 22%,transparent)':'color-mix(in srgb,var(--bad) 20%,transparent)'};border-radius:4px;padding:1px 3px">${esc(mid)}</span>`:`<span title="a letter is missing here" style="display:inline-block;width:.55em;height:1.05em;border-radius:4px;background:color-mix(in srgb,var(--bad) 20%,transparent);border:1px dashed var(--bad);vertical-align:-.18em;margin:0 2px"></span>`}<span style="${dim}">${esc(post)}</span>
      </span></div>`;
  return `<div style="display:flex;flex-direction:column;gap:6px">
      ${cell(sp.pre,sp.mid,sp.post,true)}${cell(sp.pre,sp.wmid,sp.post,false)}
    </div>`;
}
function coachFace(id,sz,ring){
  try{ if(window.SB_AVATAR){ const a=SB_AVATAR(id,sz); if(a) return `<span style="flex:none;width:${sz}px;height:${sz}px;border-radius:50%;overflow:hidden;display:grid;place-items:center;${ring?`box-shadow:0 0 0 3px ${ring}`:''}">${a}</span>`; } }catch(e){}
  return '';
}
/* which chapters teach the patterns catching this child */
function coachConcepts(keys){
  /* Index STRICTLY into state.conceptData, because that is the array openConcept reads.
     Falling back to SB_CONCEPTS.chapters here would hand out indexes into a different
     array — free chapters happen to line up, advanced ones do not. */
  const chs=state.conceptData||[];
  if(!chs.length) return [];
  const out=[], seen=new Set();
  keys.forEach(k=>{ const re=TRAP_CONCEPT_RE[k]; if(!re) return;
    chs.forEach((ch,i)=>{ if(seen.has(i)) return;
      if(re.test(ch.title)||re.test(ch.category)){ seen.add(i); out.push({ch,i,k}); } }); });
  return out.slice(0,6);
}
/* an example of this trap taken from the CHILD'S OWN misses, with its misspelling if the
   library records one — their word beats a textbook word every time */
function coachExample(k){
  const idx=wordIndex(), def=TRAP_DEFS.find(t=>t[0]===k);
  const hit=(w)=>{ if(!w||!w.w) return false; if(def) return def[1].test(w.w);
    const o=(w.o||'').toLowerCase(); return k==='french'?/french/.test(o):k==='greek'?/greek/.test(o):k==='latin'?/latin/.test(o):false; };
  const mine=((active().missed)||[]).map(m=>idx[nkey(m.w)]||{w:m.w}).filter(hit);
  return mine.find(w=>spellSplit(w.w,w.m)) || mine.find(w=>w.h||w.sy) || mine[0] || null;
}
/* ===================== YOUR SPELLING LEVEL ================================
   One ladder, and an honest answer to "how do I move up?".

   Before this there were three numbers a child could see — a Bee Band pill reading
   "Word difficulty 3", a rank pill reading "Level 1 · Egg", and a Karma counter that
   nothing in the app read. Three answers to one question. This page is the single answer,
   and the header pill opens it.

   What moves the band is deliberately NOT time on the app: it is graded evidence, because
   the band is also the dial diffRange() reads to choose which words every game serves. A
   band inflated by hours played would serve a child words they cannot spell. Time is
   rewarded by coins, which is the right currency for showing up.
   ========================================================================== */
function viewBeeBand(){
  /* FIX-BEE C6: this page is "Your level" now — the ONE level (oneLevel), and only right
     answers move it. The Bee Band is shown underneath as WORD DIFFICULTY, with no stage names
     and no rung ladder of its own: it is the dial that picks words, not a second rank. */
  const c=active(), bb=beeBand(c), L=oneLevel(c);
  const wordsRight=L.xp;
  const mastered=masteredCount();
  const pct=Math.max(0,Math.min(100,Math.round(L.into/Math.max(1,L.need)*100)));
  const mover=(ic,t,b,col)=>`<div style="display:flex;gap:11px;align-items:flex-start;padding:11px 0;border-top:1px solid var(--line)">
      <span style="flex:none;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;font-size:15px;background:color-mix(in srgb,${col} 14%,transparent)">${ic}</span>
      <span style="min-width:0;flex:1"><span style="display:block;font-weight:800;font-size:13.5px;margin-bottom:2px">${t}</span>
        <span style="display:block;font-size:12.5px;color:var(--muted);line-height:1.55">${b}</span></span></div>`;

  return `<div style="max-width:900px;margin:0 auto;animation:sb-rise .35s ease both">
    ${pageHead('Your level','','One level. Every word you spell right moves it, and nothing else does.')}

    <div style="position:relative;overflow:hidden;border-radius:20px;background:linear-gradient(135deg,var(--accent),var(--ink));padding:clamp(17px,3.2vw,24px);margin-bottom:15px;box-shadow:var(--sh-rest)">
      <div style="display:flex;align-items:center;gap:clamp(13px,2.6vw,20px);flex-wrap:wrap">
        <div style="width:clamp(58px,11vw,80px);height:clamp(64px,12vw,88px);flex:none;filter:drop-shadow(0 3px 10px rgba(0,0,0,.28))">${rankArt(L.form)||mascotSVG('excited')}</div>
        <div style="min-width:0;flex:1">
          <div class="sb-one-level" style="font-family:var(--display);font-weight:800;font-size:clamp(24px,4.6vw,34px);color:#fff;line-height:1.1;margin:2px 0 3px">${esc(L.label)}</div>
          <div style="font-size:13.5px;color:rgba(255,255,255,.9);line-height:1.5"><b>${fmtN(L.toNext)}</b> more ${L.toNext===1?'word':'words'} spelled right to Level ${L.level+1}.</div>
          <div style="height:7px;border-radius:999px;background:rgba(255,255,255,.22);overflow:hidden;margin-top:9px"><div style="height:100%;width:${pct}%;background:#fff"></div></div>
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;align-items:start">
      <section class="sb-card">
        <div style="font-family:var(--display);font-weight:800;font-size:15px;margin-bottom:10px">What moves your level</div>
        ${mover('🎯','Spell a word right','Anywhere — your lists, a stop on the road, a game, the mock bee. Each right answer is one step, and the steps add up to the next level.','var(--accent)')}
        ${mover('🔁','Beat a word that tripped you','A word you once missed and now spell right counts the same — and it is the best practice there is.','var(--bad)')}
        ${mover('🛡️','It never goes down','A day off, a wrong answer, a lost race: none of them take a step away.','var(--good)')}
        <div style="margin-top:12px;padding:10px 12px;border-radius:11px;background:var(--surface2);font-size:12px;color:var(--muted);line-height:1.55">
          <b style="color:var(--text)">It cannot be bought or waited out.</b> Time on the app, Bizzing coins and games of luck never move your level. Coins come from learning too, but they buy looks — never a level.</div>
      </section>

      <section class="sb-card">
        <div style="font-family:var(--display);font-weight:800;font-size:15px;margin-bottom:6px">How hard your words are</div>
        <div class="sb-cn" style="line-height:1.55;margin-bottom:10px">This is not a level — it is the dial that picks your words. It follows how you do on words of each difficulty, so it can ease off when words get too hard, and that is a good thing.</div>
        <div style="display:flex;align-items:center;gap:10px"><span style="font-family:var(--display);font-weight:800;font-size:20px">${bb.calibrating?'Still working it out':('Step '+bb.band+' of 6')}</span>${bb.calibrating?'':`<span class="sb-cn">${esc(bb.tier||'')}</span>`}</div>
        <div style="display:flex;gap:4px;margin-top:9px">${[...Array(6)].map((_,i)=>`<span style="flex:1;height:7px;border-radius:99px;background:${!bb.calibrating&&i<bb.band?'var(--accent)':'var(--surface2)'}"></span>`).join('')}</div>
        ${bb.calibrating?`<button data-act="startLevelTest" style="margin-top:12px;padding:10px 16px;border-radius:12px;background:var(--surface2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:13px">Take the 3-minute placement →</button>`:''}
      </section>
    </div>

    <section class="sb-card" style="margin-top:14px">
      <div style="font-family:var(--display);font-weight:800;font-size:15px;margin-bottom:11px">Where you are right now</div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:9px">
        ${[[fmtN(wordsRight),'words spelled right','var(--accent)'],[mastered,'words mastered','var(--good)'],
           [((c.missed||[]).length),'on the revision pile','var(--bad)'],[bb.acc?bb.acc+'%':'—','recent accuracy','var(--treasure-deep,#8A5B00)']]
          .map(([v,l,col])=>`<div style="padding:12px 13px;border-radius:13px;background:color-mix(in srgb,${col} 10%,transparent)">
            <div style="font-family:var(--display);font-weight:800;font-size:23px;line-height:1;color:${col}">${v}</div>
            <div style="font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-top:5px">${l}</div></div>`).join('')}
      </div>
      <div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:14px">
        <button data-act="openCoachDesk" style="padding:11px 18px;border-radius:12px;background:var(--accent);color:#fff;font-weight:800;font-size:13.5px;box-shadow:var(--edge)">What to fix next →</button>
        <button data-act="openEvo" style="padding:11px 18px;border-radius:12px;background:var(--surface2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:13.5px">Your bee's ten forms →</button>
      </div>
    </section></div>`;
}
function viewCoachDesk(){
  const R=window.SB_COACH_RULES;
  if(!R){ try{ if(window.SB_LAZY) SB_LAZY.need('coach',()=>{ if(state.nav==='coachdesk') render(); }); }catch(e){}
    return `<div style="max-width:1080px;margin:0 auto">${pageHead('Coach','','Reading your practice…')}
      <div class="sb-card" style="text-align:center;color:var(--muted)">One moment — Bizzy is opening your notes.</div></div>`; }

  const c=active(), bb=beeBand(c), traps=missTraps(), missed=(c.missed||[]);
  const B=(window.SB_COACH_BANDS||[])[bb.band]||{}, tips=window.SB_COACH_TIPS||[];
  const known=traps.filter(t=>R[t.k]);
  const sel=known.find(t=>t.k===state.coachTrap)||known[0]||null;
  const top=known[0]||null, maxN=known.length?known[0].n:1;

  /* ---- 1. Bizzy says the one thing, on a coloured band ---- */
  const line = !missed.length
    ? 'We have not met enough words yet for me to spot a pattern. Go and get some wrong — that is the fastest way to make me useful.'
    : top ? `Nearly every word you lose goes the same way: <b style="color:#fff">${esc(top.label.toLowerCase())}</b>. Fix that one thing and ${top.n} of your misses stop happening.`
          : 'Your misses are spread thin — no single pattern is catching you, which is a good place to be.';
  /* Today's rings ride in the Coach header, a third of the band to the right of Bizzy's
     read. Home's rings open the Coach; the Coach's rings open the 30-day chart, so the
     three targets read as one chain: today -> why -> the month. */
  const _m=todayMetrics(c); const _t=targets(c);
  const _ringLine=(lab,col,val,tgt)=>`<span style="display:flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;line-height:1.3">
      <span style="width:7px;height:7px;border-radius:2px;background:${col};flex:none"></span>
      <span style="color:rgba(255,255,255,.72)">${lab}</span>
      <span style="margin-left:auto;font-family:var(--display);font-variant-numeric:tabular-nums;color:#fff;white-space:nowrap">${val}<span style="color:rgba(255,255,255,.6)">/${tgt}</span></span></span>`;
  const _allDone=_m.pApp>=1&&_m.pPrac>=1&&_m.pWords>=1;
  const ringPanel=`<button data-act="openMetrics" title="See the last 30 days in Progress" style="display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);border-radius:16px;padding:12px 14px;cursor:pointer">
      <span style="flex:none;width:72px;height:72px;display:grid;place-items:center">${ringsSVG(72,[_m.pApp,_m.pPrac,_m.pWords])}</span>
      <span style="min-width:0;flex:1;display:flex;flex-direction:column;gap:3px">
        <span style="font-family:var(--body);font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:rgba(255,255,255,.72);margin-bottom:2px">Today${_allDone?' \u2713':''}</span>
        ${_ringLine('App', RING_COL[0][0], fmtMins(_m.app), _t.app+'m')}
        ${_ringLine('Practise', RING_COL[1][0], fmtMins(_m.prac), _t.prac+'m')}
        ${_ringLine('Words', RING_COL[2][0], _m.words, _m.tWords)}
        <span style="font-size:10.5px;font-weight:700;color:rgba(255,255,255,.6);margin-top:3px">last 30 days \u2192</span>
      </span></button>`;
  const hero=`<div style="position:relative;overflow:hidden;border-radius:20px;background:linear-gradient(135deg,${top?esc(R[top.k].col):'var(--accent)'},var(--ink));padding:clamp(16px,3vw,22px);margin-bottom:16px;box-shadow:var(--sh-rest)">
      <div class="sb-coach-hero">
        <div style="display:flex;align-items:center;gap:clamp(12px,2.4vw,18px);min-width:0">
          <div style="width:clamp(58px,11vw,84px);height:clamp(66px,12vw,94px);flex:none">${mascotSVG(missed.length?'think':'happy')}</div>
          <div style="min-width:0;flex:1">
            <div style="font-family:var(--body);font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.72);margin-bottom:4px">Bizzy’s read on ${esc(c.name||'you')}</div>
            <div style="font-family:var(--display);font-weight:800;font-size:clamp(15px,2.6vw,20px);line-height:1.4;color:#fff">${line}</div>
          </div>
          ${top?coachFace(R[top.k].face,64,'rgba(255,255,255,.5)'):''}
        </div>
        ${ringPanel}
      </div></div>`;

  /* ---- 2. the traps as a bar chart of characters, tap to switch ---- */
  const radar = !known.length ? '' : `<div style="display:flex;flex-direction:column;gap:7px">
      ${known.slice(0,6).map(t=>{ const r=R[t.k], on=sel&&sel.k===t.k, pct=Math.max(14,Math.round(t.n/maxN*100));
        return `<button data-act="coachTrap" data-arg="${t.k}" style="display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:8px 11px;border-radius:12px;background:${on?'var(--surface2)':'transparent'};border:1px solid ${on?r.col:'transparent'}">
          ${coachFace(r.face,34,on?r.col:'')}
          <span style="flex:1;min-width:0">
            <span style="display:block;font-weight:800;font-size:13.5px;margin-bottom:4px">${esc(r.label)}</span>
            <span style="display:block;height:7px;border-radius:4px;background:var(--surface2);overflow:hidden"><span style="display:block;height:100%;width:${pct}%;border-radius:4px;background:${r.col}"></span></span>
          </span>
          <span style="flex:none;font-family:var(--display);font-weight:800;font-size:15px;color:${r.col}">${t.n}</span>
        </button>`; }).join('')}
    </div>`;

  /* ---- 3. the selected trap, as a path: meet it → see it → beat it ---- */
  let detail;
  if(!sel){
    detail=`<div style="text-align:center;padding:26px 18px">
      <div style="width:86px;height:96px;margin:0 auto 10px">${mascotSVG('happy')}</div>
      <div style="font-family:var(--display);font-weight:800;font-size:17px;margin-bottom:5px">Nothing is catching you yet</div>
      <div style="font-size:13.5px;color:var(--muted);line-height:1.6;max-width:34em;margin:0 auto">Practise a set and come back. Every word you get wrong teaches me something about how you spell — which is the one time a mistake is worth more than a right answer.</div>
      <button data-act="levelup" style="margin-top:15px;padding:12px 20px;border-radius:12px;background:var(--accent);color:#fff;font-weight:800;font-size:14px;box-shadow:var(--edge)">Go and practise →</button></div>`;
  } else {
    const r=R[sel.k], eg=coachExample(sel.k);
    const art=eg?coachWordArt(eg):'';
    const step=(n,t,body,col)=>`<div style="display:flex;gap:11px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line)">
        <span style="flex:none;width:24px;height:24px;border-radius:50%;background:${col};color:#fff;display:grid;place-items:center;font-family:var(--display);font-weight:800;font-size:12.5px">${n}</span>
        <span style="min-width:0;flex:1"><span style="display:block;font-weight:800;font-size:13px;color:${col};letter-spacing:.04em;text-transform:uppercase;margin-bottom:3px">${t}</span>${body}</span></div>`;
    detail=`<div>
      <div style="display:flex;align-items:center;gap:13px;padding-bottom:13px">
        ${coachFace(r.face,58,r.col)}
        <div style="min-width:0;flex:1">
          <div style="font-family:var(--display);font-weight:800;font-size:clamp(17px,3vw,21px);line-height:1.15">${esc(r.label)}</div>
          <div style="font-size:12.5px;color:var(--muted);margin-top:2px">caught you <b style="color:${r.col}">${sel.n}</b> time${sel.n>1?'s':''}</div>
        </div>
        <button data-act="drillTrap" data-arg="${sel.k}" style="flex:none;padding:11px 17px;border-radius:12px;background:${r.col};color:#fff;font-weight:800;font-size:13.5px;box-shadow:var(--edge)">Beat it →</button>
      </div>
      ${step(1,'What goes wrong',`<div style="font-size:13.5px;line-height:1.55;color:var(--text)">${esc(r.mistake)}</div>${art?`<div style="margin-top:10px">${art}<div style="font-size:11px;color:var(--muted);margin-top:6px">“${esc(eg.w)}” — one of your own missed words, and the way it usually goes wrong.</div></div>`:''}`,'var(--bad)')}
      ${step(2,'The trick',`<div style="font-size:13.5px;line-height:1.55">${esc(r.rule)}</div>
        <div style="margin-top:9px;padding:10px 12px;border-radius:11px;background:color-mix(in srgb,${r.col} 12%,transparent);font-size:13px;line-height:1.5;color:var(--text)"><b>At the microphone:</b> ${esc(r.check)}</div>
        ${eg&&eg.h?`<div style="margin-top:8px;font-size:12.5px;color:var(--muted);line-height:1.5">💡 ${esc(eg.h)}</div>`:''}`,r.col)}
      ${step(3,'Watch it work',`<div style="display:flex;flex-direction:column;gap:6px">${r.egs.map(([w,why])=>
          `<div style="display:flex;gap:9px;align-items:baseline;flex-wrap:wrap">
            <button data-act="say" data-arg="${escA(w)}" title="Hear it" style="font-family:var(--mono);font-size:12.5px;font-weight:800;padding:4px 9px;border-radius:7px;background:var(--chip);color:var(--accent);flex:none">${iconSVG('volume',14,2.4)} ${esc(w)}</button>
            <span style="font-size:12.5px;color:var(--muted);flex:1;min-width:180px">${esc(why)}</span></div>`).join('')}</div>`,'var(--good)')}
    </div>`;
  }

  /* ---- 4. the ladder: where you stand and what the next rung brings ---- */
  const rungs=[...Array(6)].map((_,i)=>{ const n=i+1, on=n===bb.band, done=n<bb.band;
    return `<span title="${escA('Step '+n+' · '+SB_BAND.NAME[n])}" style="flex:1;display:grid;place-items:center;padding:${on?'2px':'5px'} 0;border-radius:9px;background:${on?'color-mix(in srgb,var(--accent) 15%,transparent)':'transparent'}">
      <span style="display:block;width:100%;max-width:${on?34:26}px;aspect-ratio:27/29;${done||on?'':'opacity:.38;filter:grayscale(.7)'}">${bandArt([0,1,3,4,6,7,9][n])}</span></span>`; }).join('');
  const ladder=`<div style="display:flex;align-items:flex-end;gap:3px;margin:2px 0 12px">${rungs}</div>
    <div style="display:flex;gap:11px;flex-wrap:wrap">
      <div style="flex:1;min-width:210px"><div style="font-size:11px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);margin-bottom:3px">Right now · ${esc(bb.tier)}, step ${bb.band} of 6</div>
        <div style="font-size:13.5px;line-height:1.55">${esc(B.words||'')}</div></div>
      <div style="flex:1;min-width:210px;padding:11px 13px;border-radius:12px;background:color-mix(in srgb,var(--treasure,#F0B429) 13%,transparent)">
        <div style="font-size:11px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:var(--treasure-deep,#8A5B00);margin-bottom:3px">Coming next</div>
        <div style="font-size:13.5px;line-height:1.55;color:var(--treasure-deep,#8A5B00)">${esc(B.next||'')}</div></div>
    </div>`;

  /* ---- 5. one habit a day, as a card you turn over ---- */
  const seed=(typeof dayNum==='function'?dayNum():0);
  const ti=((state.coachTip==null?seed:state.coachTip)%Math.max(1,tips.length)+tips.length)%Math.max(1,tips.length);
  const tip=tips[ti]||{t:'',b:''};
  const tipCard=`<div style="display:flex;align-items:flex-start;gap:12px">
      <div style="width:46px;height:52px;flex:none">${mascotSVG('excited')}</div>
      <div style="min-width:0;flex:1">
        <div style="font-family:var(--display);font-weight:800;font-size:15px;margin-bottom:4px">${esc(tip.t)}</div>
        <div style="font-size:13px;color:var(--muted);line-height:1.6">${esc(tip.b)}</div>
      </div></div>
    <div style="display:flex;align-items:center;gap:9px;margin-top:12px">
      <button data-act="coachTipNext" style="padding:9px 15px;border-radius:11px;background:var(--surface2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:12.5px">Another one →</button>
      <span style="font-size:11.5px;color:var(--muted)">${ti+1} of ${tips.length}</span></div>`;

  /* ---- 6. chapters, as covers rather than a chip row ---- */
  const rel=coachConcepts(known.map(t=>t.k));
  const chapters = rel.length
    ? `<div style="display:flex;flex-wrap:wrap;gap:8px">${rel.map(x=>{ const r=R[x.k]||{};
        return `<button data-act="openConcept" data-arg="${x.i}" style="display:inline-flex;align-items:center;gap:8px;padding:8px 13px 8px 8px;border-radius:999px;background:var(--surface2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:12.5px">
          ${coachFace(r.face||'bizzy',26,'')}${esc(conceptShort(x.ch.title))} →</button>`; }).join('')}</div>`
    : `<div style="color:var(--muted);font-size:13px">Once a pattern shows up in your misses, the chapter that teaches it appears here.</div>`;

  /* Numbers that move. A child checks these the way they check a score, and they fill
     the column beside the trap detail — which was the dead space play-testing called out. */
  const stat=(v,l,col)=>`<div style="padding:11px 12px;border-radius:13px;background:color-mix(in srgb,${col} 11%,transparent)">
      <div style="font-family:var(--display);font-weight:800;font-size:clamp(19px,3.4vw,24px);line-height:1;color:${col}">${v}</div>
      <div style="font-size:10.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-top:4px">${l}</div></div>`;
  const stats=`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">
      ${stat(masteredCount(),'words mastered','var(--good)')}
      ${stat(missed.length,'to revise','var(--bad)')}
      ${stat(goodDaysThisWeek(c),'good days this week','var(--treasure-deep,#8A5B00)')}
      ${stat(bb.acc?bb.acc+'%':'—','accuracy','var(--accent)')}
    </div>`;

  /* Their own words, worst first — v1 had this and the redesign dropped it. It belongs
     in the short column, and a word chip is a thing to tap rather than a thing to read. */
  const idx2=wordIndex();
  const worst=missed.slice().sort((a,b)=>(b.n||1)-(a.n||1)).slice(0,14);
  const wordChips = worst.length
    ? `<div style="display:flex;flex-wrap:wrap;gap:6px">${worst.map(m=>{
        const w=idx2[nkey(m.w)]||m, k=Object.keys(R).find(x=>{ const re=TRAP_DEFS.find(t=>t[0]===x); return re&&re[1].test(w.w); });
        const col=(R[k]||{}).col||'var(--muted)';
        return `<button data-act="say" data-arg="${escA(m.w)}" title="Hear it" style="font-family:var(--mono);font-size:12px;font-weight:700;padding:5px 9px;border-radius:7px;background:var(--surface2);border-left:3px solid ${col}">${esc(m.w)}${(m.n||1)>1?`<span style="color:var(--bad);font-weight:800"> ×${m.n}</span>`:''}</button>`;
      }).join('')}</div>
      <button data-act="openRevisions" style="margin-top:11px;padding:9px 15px;border-radius:11px;background:var(--surface2);border:1px solid var(--line);color:var(--accent);font-weight:800;font-size:12.5px">Open the revision pile →</button>`
    : `<div style="color:var(--muted);font-size:13px">Nothing waiting — every word you have missed is cleared.</div>`;

  const panel=(title,body,pad)=>`<section class="sb-card" style="padding:${pad||'15px 17px'};display:flex;flex-direction:column">
      ${title?`<div style="font-family:var(--display);font-weight:800;font-size:15px;margin-bottom:11px">${title}</div>`:''}${body}</section>`;

  return `<div style="max-width:1080px;margin:0 auto;animation:sb-rise .35s ease both">
    ${pageHead('Coach', esc(c.name||'Speller'))}
    ${hero}
    <div style="display:grid;grid-template-columns:minmax(0,1fr);gap:14px">
      ${/* The trap detail is tall and the list beside it is short, which left a column of
            empty card under it. The narrow column now carries three tiles that each earn
            their height, and both columns stretch, so neither ends in white space. */''}
      <div class="sb-coach-2col" style="display:grid;grid-template-columns:minmax(250px,.66fr) minmax(0,1.34fr);gap:14px;align-items:start">
        <div style="display:flex;flex-direction:column;gap:14px;min-width:0">
          ${panel('What catches you', radar||'<div style="color:var(--muted);font-size:13px">No pattern yet.</div>')}
          ${panel('Your numbers', stats)}
          ${panel('Words that keep catching you', wordChips)}
        </div>
        ${panel('', detail)}
      </div>
      ${/* natural heights, not stretched: a stretched card ends in empty card, which is
            the dead space itself. */''}
      <div class="sb-coach-2col" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;align-items:start">
        ${panel('How hard your words are, and the step ahead', ladder)}
        ${panel('Bizzy’s habit of the day', tipCard)}
        ${panel('Chapters that teach this', chapters)}
      </div>
    </div></div>`;
}
function viewTraps(){ const S=state; const traps=missTraps(); const sel=S.trapSel;
  if(sel){ const t=traps.find(x=>x.k===sel)||{k:sel,label:(sel[0].toUpperCase()+sel.slice(1)),n:0};
    const idx=wordIndex(); const ws=trapWords(sel); const mine=((active().missed)||[]).map(m=>idx[nkey(m.w)]||{w:m.w}).filter(w=>ws.some(x=>nkey(x.w)===nkey(w.w)));
    const hooks=mine.slice(0,2).map(w=>w.h?`<div style="display:flex;gap:9px;align-items:flex-start;padding:11px 13px;border-radius:12px;background:var(--surface)"><span style="flex-shrink:0;color:var(--treasure-deep,#8A5B00)">${window.SB_ICON?SB_ICON('bulb',{size:16}):iconSVG('bulb',16)}</span><span style="font-size:13px;line-height:1.5">“<b>${esc(w.w)}</b>” — ${esc(w.h)}</span></div>`:'').join('');
    const chs=(state.conceptData||(window.SB_CONCEPTS&&SB_CONCEPTS.chapters)||[]); const re=TRAP_CONCEPT_RE[sel];
    const rel=re?chs.map((ch,i)=>({ch,i})).filter(x=>re.test(x.ch.title)||re.test(x.ch.category)).slice(0,3):[];
    const relChips=rel.map(x=>`<button data-act="openConcept" data-arg="${x.i}" style="display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;background:var(--chip);color:var(--accent);font-weight:800;font-size:13px">${window.SB_ICON?SB_ICON('grid',{size:14}):iconSVG('grid',14)} ${esc(conceptShort(x.ch.title))}</button>`).join('');
    const wordChips=ws.slice(0,12).map(w=>`<button data-act="say" data-arg="${escA(w.w)}" style="font-family:var(--mono);font-size:12px;font-weight:700;padding:6px 10px;border-radius:6px;background:var(--surface2)">${esc(w.w)}</button>`).join('');
    return `<div style="max-width:640px;margin:0 auto;animation:sb-rise .35s ease both">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px">${backPill('trapBack','All traps',null)}</div>
      ${pageHead(t.label, t.n?(t.n+' misses traced here'):'', 'Step 1: understand the pattern. Step 2: beat it in practice.')}
      <div style="background:var(--paper,var(--bg2));border:1px solid var(--line);border-radius:14px;padding:18px;box-shadow:var(--sh-rest);margin-bottom:14px">
        <div style="font-family:var(--display);font-weight:800;font-size:15px;margin-bottom:8px">The trick</div>
        <p style="margin:0 0 10px;font-size:15px;line-height:1.55">${TRAP_TIP[sel]||'Meet each word, find its story, and the pattern loses its power.'}</p>
        ${hooks?`<div style="display:flex;flex-direction:column;gap:7px">${hooks}</div>`:''}
      </div>
      ${relChips?`<div style="background:var(--paper,var(--bg2));border:1px solid var(--line);border-radius:14px;padding:16px 18px;box-shadow:var(--sh-rest);margin-bottom:14px"><div style="font-family:var(--display);font-weight:800;font-size:15px;margin-bottom:9px">Learn it properly</div><div style="display:flex;gap:8px;flex-wrap:wrap">${relChips}</div></div>`:''}
      <div style="background:var(--paper,var(--bg2));border:1px solid var(--line);border-radius:14px;padding:16px 18px;box-shadow:var(--sh-rest);margin-bottom:16px">
        <div style="font-family:var(--display);font-weight:800;font-size:15px;margin-bottom:9px">Your battlefield · ${ws.length} words</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap">${wordChips}</div>
      </div>
      <button data-act="drillTrap" data-arg="${sel}" style="width:100%;padding:15px;border-radius:10px;background:var(--action,var(--accent));color:var(--action-ink,#fff);font-weight:800;font-size:15px;box-shadow:var(--edge)">Free yourself — practice these →</button>
    </div>`; }
  const maxN=traps.length?traps[0].n:1;
  const rows=traps.map((t,i)=>`<button data-act="trapPick" data-arg="${t.k}" class="sb-lift" style="display:flex;align-items:center;gap:13px;width:100%;text-align:left;background:var(--paper,var(--bg2));border:1px solid var(--line);border-radius:14px;padding:14px 16px">
      <span style="width:40px;height:40px;border-radius:12px;flex-shrink:0;display:grid;place-items:center;background:var(--fix-tint,#FBE9E7);color:var(--fix,#C4453C);font-weight:900;font-size:15px">${t.n}</span>
      <span style="min-width:0;flex:1"><span style="display:block;font-weight:800;font-size:15px">${t.label}</span>
        <span style="display:block;height:5px;border-radius:999px;background:var(--tint-deep,var(--surface2));overflow:hidden;margin-top:7px"><span style="display:block;height:100%;background:var(--fix,#C4453C);width:${Math.round(t.n/maxN*100)}%"></span></span></span>
      <span style="color:var(--action,var(--accent));font-weight:800">→</span></button>`).join('');
  return `<div style="max-width:640px;margin:0 auto;animation:sb-rise .35s ease both">
    ${pageHead('Your Traps','the weak-pattern radar','Beat one pattern and whole families of words come free.')}
    <div style="position:relative;background:var(--paper,var(--bg2));border:1px solid var(--line);border-radius:20px;overflow:hidden;box-shadow:var(--sh-rest);margin-bottom:16px">
      ${SB_COVER(state.theme,'traps',{h:110,dark:state.mode==='dusk'})}
      <span style="position:absolute;left:14px;bottom:12px;font-family:var(--display);font-weight:800;font-size:20px;color:${state.mode==='dusk'?'var(--action,#6C4FE0)':'#fff'};text-shadow:0 1px 5px rgba(0,0,0,.3)">${traps.length?traps.length+' patterns on the radar':'Radar clear'}</span>
    </div>
    ${traps.length?`<div style="display:flex;flex-direction:column;gap:9px">${rows}</div>`
      :beeEmpty('sleepy','Nothing on the radar — no misses to trace yet. The bee naps until you find a tricky word.')}
  </div>`; }
// Revisions — words the child flagged "Mark for revision" in Practice. Each can be drilled
// again (⚑ Revise) or cleared once mastered (✓ Complete). Companion to Your Traps.
function viewRevisions(){
  const c=active(); const list=(c.missed||[]); const hist=(c.reviseHistory||[]); const tab=state.revTab||'todo';
  const nameRow=(m,actBtn)=>{ const w=m.w;
    return `<div style="display:flex;align-items:center;gap:10px;background:var(--paper,var(--bg2));border:1px solid var(--line);border-radius:14px;padding:11px 12px;box-shadow:var(--sh-rest)">
      <button data-act="say" data-arg="${escA(w)}" title="Hear it" style="width:38px;height:38px;flex-shrink:0;border-radius:10px;background:var(--chip);color:var(--accent);display:grid;place-items:center">${iconSVG('volume',17)}</button>
      <span style="min-width:0;flex:1">
        <span style="display:block;font-family:var(--display);font-weight:800;font-size:16px;line-height:1.15;overflow-wrap:anywhere">${esc(w)}</span>
        ${m.d?`<span style="display:block;font-size:12px;color:var(--muted);font-weight:600;line-height:1.35;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(m.d)}</span>`:''}
      </span>${actBtn}</div>`; };
  const todoRow=(m)=>nameRow(m,`<button data-act="reviseOne" data-arg="${escA(m.w)}" title="Practice this word again" style="flex-shrink:0;padding:8px 11px;border-radius:999px;background:color-mix(in srgb,var(--treasure,#F0B429) 16%,transparent);border:1px solid var(--treasure,#F0B429);color:var(--treasure-deep,#8A5B00);font-weight:800;font-size:12.5px">${iconSVG('flag',14,2.4)} Revise</button><button data-act="reviseComplete" data-arg="${escA(m.w)}" title="I know it now — mark complete" style="flex-shrink:0;padding:8px 11px;border-radius:999px;background:color-mix(in srgb,var(--good) 15%,transparent);border:1px solid var(--good);color:var(--good);font-weight:800;font-size:12.5px">✓ Complete</button>`);
  const histRow=(m)=>nameRow(m,`<span style="flex-shrink:0;color:var(--good);font-weight:800;font-size:12px">✓ done</span><button data-act="reviseHistoryAgain" data-arg="${escA(m.w)}" title="Put it back on the revise list" style="flex-shrink:0;padding:8px 11px;border-radius:999px;background:color-mix(in srgb,var(--treasure,#F0B429) 16%,transparent);border:1px solid var(--treasure,#F0B429);color:var(--treasure-deep,#8A5B00);font-weight:800;font-size:12.5px">↻ Revise again</button>`);
  const tabBtn=(k,l)=>`<button data-act="revTab" data-arg="${k}" style="flex:1;padding:10px 8px;border-radius:10px;font-weight:800;font-size:13px;${tab===k?'background:var(--bg2);color:var(--accent);box-shadow:0 1px 3px rgba(0,0,0,.08)':'background:transparent;color:var(--muted)'}">${l}</button>`;
  const body = tab==='history'
    ? (hist.length?`<div style="display:flex;flex-direction:column;gap:9px">${hist.map(histRow).join('')}</div>`:beeEmpty('happy','No revise history yet. When you mark a revision word ✓ Complete, it moves here so you can revisit it any time.'))
    : (list.length?`<div style="display:flex;gap:8px;margin-bottom:14px"><button data-act="practiceRevisions" style="flex:1;padding:13px;border-radius:12px;background:var(--action,var(--accent));color:var(--action-ink,#fff);font-weight:800;font-size:15px;box-shadow:var(--edge)">Practice all ${list.length} →</button></div><div style="display:flex;flex-direction:column;gap:9px">${list.map(todoRow).join('')}</div>`
      :beeEmpty('happy','Nothing to revise — every flagged word is cleared! A word you miss or mark for revision shows up here.'));
  return `<div style="max-width:640px;margin:0 auto;animation:sb-rise .35s ease both">
    ${pageHead('Your Revisions','words you flagged to revise','A word you miss or mark for revision lands here. Drill it, or mark it complete once it sticks — completed words move to Revise history so you can revisit them.')}
    ${mastDueCard()}
    <div style="display:flex;gap:6px;background:var(--surface2);border-radius:14px;padding:5px;margin-bottom:14px">${tabBtn('todo','To revise'+(list.length?' · '+list.length:''))}${tabBtn('history','Revise history'+(hist.length?' · '+hist.length:''))}</div>
    ${body}
  </div>`;
}
/* "Ready for a check" — the words whose spaced re-check has come round (FIX-BEE D5). This is
   the decay made visible: a mastered word comes back, and spelling it again keeps it. */
function mastDueCard(){ const due=mastDueWords(active(),30); if(!due.length) return '';
  return `<div class="sb-card sb-mastdue" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
    <span style="width:40px;height:40px;flex-shrink:0;border-radius:12px;background:color-mix(in srgb,var(--good) 16%,transparent);color:var(--good);display:grid;place-items:center">${iconSVG('retry',19)}</span>
    <span style="min-width:0;flex:1"><b style="display:block;font-family:var(--display);font-size:15px">${due.length} word${due.length===1?'':'s'} ready for a check</b>
      <span style="font-size:12.5px;color:var(--muted);line-height:1.45">A word is mastered when you spell it right on two different days — and it comes back now and then so it stays mastered.</span></span>
    <button data-act="mastRecheck" style="flex-shrink:0;padding:11px 16px;border-radius:12px;background:var(--good);color:#fff;font-weight:800;font-size:14px;box-shadow:var(--edge)">Check them →</button></div>`; }
function sessionResults(){
  const S=state; const ok=S.sessionCorrect||[]; const bad=S.sessionWrong||[]; const total=ok.length+bad.length;
  const pct=total?Math.round(ok.length/total*100):0;
  const chip=(w,good)=>`<span style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:${good?'color-mix(in srgb,var(--good) 15%,transparent)':'color-mix(in srgb,var(--bad) 14%,transparent)'};font-family:var(--display);font-weight:800;font-size:13px;color:${good?'var(--good)':'var(--bad)'}"><button data-act="say" data-arg="${escA(w.w)}" title="Hear it" style="display:inline-flex;color:inherit;opacity:.8">${iconSVG('volume',13)}</button>${esc(w.w)}</span>`;
  const col=(title,arr,good)=>`<div style="flex:1;min-width:240px;background:var(--bg2);border:1px solid var(--line);border-radius:14px;padding:16px">
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px"><span style="width:26px;height:26px;border-radius:6px;display:grid;place-items:center;background:${good?'color-mix(in srgb,var(--good) 20%,transparent)':'color-mix(in srgb,var(--bad) 18%,transparent)'};color:${good?'var(--good)':'var(--bad)'}">${iconSVG(good?'check':'close',15)}</span><span style="font-family:var(--display);font-weight:800;font-size:15px">${title} · ${arr.length}</span></div>
      ${arr.length?`<div style="display:flex;flex-wrap:wrap;gap:7px">${arr.map(w=>chip(w,good)).join('')}</div>`:`<div style="font-size:13px;color:var(--muted)">${good?'None yet.':'None — perfect! 🎉'}</div>`}
    </div>`;
  const mood = pct>=80?'love':pct>=50?'happy':'think';   // encouraging, never sad
  /* The Atlas gate card carries its own Redo and Back, so the generic footer pair
     below would offer the same two actions a second time, in different words. */
  let atlasGate=false;
  try{ if(S.trailReturn && typeof window.SB_TRAIL_BEST==='function'){ const tb0=SB_TRAIL_BEST(S.trailReturn);
    atlasGate=!!(tb0 && tb0.p>=tb0.gate); } }catch(e){}
  return `<div style="max-width:720px;margin:0 auto;animation:sb-rise .35s ease both">
    <div style="text-align:center;margin-bottom:18px"><div style="width:78px;height:86px;margin:0 auto 8px">${mascotSVG(mood)}</div>
      <h2 style="font-family:var(--display);font-weight:800;font-size:24px;margin:0 0 4px">Test complete!</h2>
      <div style="font-size:15px;color:var(--muted);font-weight:700">${esc((S.sessionLabel||'Practice').split(' · ')[0])} — you spelled <b style="color:var(--good)">${ok.length}</b> of <b style="color:var(--text)">${total}</b> right (${pct}%)</div></div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:18px">${col('Spelled correctly',ok,true)}${col('Misspelt',bad,false)}</div>
    ${(window.SB_TM&&SB_TM.on()&&!S.tmReacted)?`<div style="display:flex;align-items:center;gap:10px;justify-content:center;margin:0 0 14px;padding:12px;border-radius:14px;background:var(--surface2)">
      <span style="font-size:13px;font-weight:800;color:var(--muted)">How did that feel?</span>
      ${['love|😍','ok|🙂','meh|😕'].map(o=>{const[v,g]=o.split('|');return `<button data-act="tmReact" data-arg="${v}" aria-label="${v}" style="font-size:24px;line-height:1;background:none;padding:4px 7px;border-radius:10px">${g}</button>`;}).join('')}
    </div>`:''}
    <div style="display:flex;gap:10px;flex-wrap:wrap">
      ${(()=>{ /* an Atlas session says what the score MEANT, right here — reading the
           RECORDED best, so a 3-word redo round cannot claim an unlock it did not earn */
        try{ if(S.trailReturn && typeof window.SB_TRAIL_BEST==='function'){ const tb=SB_TRAIL_BEST(S.trailReturn);
          if(tb) return tb.p>=tb.gate
            ? (()=>{ /* CLEARING THE GATE IS A FORK, NOT A DOOR. This used to be one
                 button back to the stop, so the moment a child earned the next stop
                 the app chose for them. Four ways on, in the order a child is most
                 likely to want them: go on, go deeper, go again, go back. The
                 lesson choice only appears when the stop HAS a chapter — an Ultra
                 landmark has none, and an option that explains nothing is worse
                 than no option. */
              const hasLesson=(()=>{ try{ return !!(window.SB_TRAIL_HASLESSON&&SB_TRAIL_HASLESSON(S.trailReturn)); }catch(e){ return false; } })();
              /* the stop's sets, so the round button can name the one still owed
                 rather than the vague "New words" — a child who has just cleared
                 set 2 of 4 should be told that set 3 is what comes next */
              const sx=(()=>{ try{ return window.SB_TRAIL_SETS?SB_TRAIL_SETS(S.trailReturn):null; }catch(e){ return null; } })();
              /* One or two words on each, and the app's own icon set — an emoji
                 renders as a different picture on every platform and reads as
                 filler beside artwork this considered. */
              /* The primary takes the whole first line and the rest sit four
                 across, folding to 2x2 on a phone. Letting all five share one
                 flex line left the last one stranded at full width on its own
                 row, which reads as a mistake rather than as emphasis. */
              const opt=(act,arg,ico,label,primary)=>`<button data-act="${act}"${arg?` data-arg="${escA(arg)}"`:''} style="${primary?'flex:1 1 100%':'flex:1 1 calc(25% - 7px);min-width:118px'};display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:14px 12px;border-radius:13px;font-family:var(--display);font-weight:800;font-size:14px;letter-spacing:.01em;white-space:nowrap;${primary?'background:var(--good);border:1px solid var(--good);color:#fff;box-shadow:var(--edge)':'background:var(--bg2);border:1px solid var(--line);color:var(--text)'}">
                  <span style="display:inline-flex;line-height:0;flex-shrink:0;opacity:${primary?'1':'.75'}">${iconSVG(ico,17)}</span>${label}
                </button>`;
              return `<div style="flex:1;min-width:100%">
                <div style="display:flex;align-items:center;gap:9px;margin-bottom:11px;padding:11px 15px;border-radius:14px;background:color-mix(in srgb,var(--good) 15%,transparent);border:1px solid color-mix(in srgb,var(--good) 45%,var(--line))">
                  <span style="display:inline-flex;line-height:0;color:var(--good);flex-shrink:0">${iconSVG('star',17)}</span>
                  <span style="font-size:13.5px;font-weight:800;color:var(--good)">Best ${tb.p}% — you passed ${tb.gate}% and the next stop is open.${(sx&&sx.sets>1)?` ${sx.cleared} of ${sx.sets} sets cleared.`:''} What next?</span></div>
                <div style="display:flex;gap:9px;flex-wrap:wrap">
                  ${opt('atlasNext','next','compass','Next stop',true)}
                  ${hasLesson?opt('atlasNext','lesson','book','Learn more'):''}
                  ${opt('atlasNext','round','sparkle',(sx&&sx.sets>1)?`Practise set ${sx.next}`:'New words')}
                  ${opt('restartSession',null,'retry','Redo list')}
                  ${opt('atlasNext',null,'arrowLeft','Back')}
                </div></div>`;
            })()
            : `<div style="flex:1;min-width:100%;display:flex;align-items:center;gap:10px;background:color-mix(in srgb,var(--treasure,#FFD24D) 22%,var(--bg2));border:1px solid color-mix(in srgb,var(--treasure,#FFD24D) 50%,var(--line));border-radius:14px;padding:12px 16px;text-align:left"><span style="display:inline-flex;flex-shrink:0;color:var(--accent)">${iconSVG('arrow',18)}</span><span style="font-size:13px;font-weight:700;line-height:1.45">Best so far ${tb.p}% — reach ${tb.gate}% on a full round to open the next Atlas stop.${bad.length?' The misspelt words below are the gap.':''}</span></div>`;
        } }catch(e){} return ''; })()}
      ${bad.length?`<button data-act="drillMisspelt" style="flex:1;min-width:200px;padding:14px;border-radius:14px;background:var(--accent);color:#fff;font-weight:800;font-size:15px;box-shadow:var(--edge)">Spell the ${bad.length} misspelt word${bad.length>1?'s':''} →</button>`:''}
      ${atlasGate?'':`<button data-act="restartSession" style="flex:1;min-width:160px;padding:14px;border-radius:14px;background:var(--surface2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:15px">${iconSVG('arrow',16)} Restart the list</button>
      <button data-act="exitTrain" style="padding:14px 18px;border-radius:14px;background:var(--surface2);color:var(--muted);font-weight:800;font-size:15px">Done</button>`}
    </div>
  </div>`;
}
function trainerCard(){
  if(state.sessionOver) return sessionResults();
  const S=state; const word=curWord(); const st=S.status;
  let resultText='',resultStyle=''; const primaryLabel=(st==='idle')?'Check':'Check again'; const showResult=(st!=='idle');
  const rbase='border-radius:14px;padding:13px 16px;font-weight:800;font-size:15px;margin-bottom:16px;animation:sb-pop .3s ease both;';
  if(st==='correct'){ resultText='✓ Correct! Nicely spelled — next word…'; resultStyle=rbase+'background:color-mix(in srgb,var(--good) 18%,transparent);color:var(--good)'; }
  /* a miss shows the letters and the why, and HOLDS (FIX-BEE D3) — see missFeedbackHTML */
  else if(st==='wrong'){ resultText=''; resultStyle=''; }
  else if(st==='revealed'){ resultText=''; resultStyle=''; }
  // Correct auto-advances (no click needed). Wrong and Show-answer HOLD, so the reader
  // controls when the spelling leaves the screen — they get a Next word button instead.
  const showMarks=(st==='idle'||st==='revealed');
  const completeHot=false, reviseHot=(st==='revealed');
  const completeStyle=completeHot
    ? 'background:var(--good);border:1px solid var(--good);color:#fff;box-shadow:0 4px 14px color-mix(in srgb,var(--good) 45%,transparent);animation:sb-pop .3s ease'
    : 'background:color-mix(in srgb,var(--good) 15%,transparent);border:1px solid var(--good);color:var(--good)';
  const reviseStyle=reviseHot
    ? 'background:var(--treasure,#F0B429);border:1px solid var(--treasure,#F0B429);color:#3a2a00;box-shadow:0 4px 14px color-mix(in srgb,var(--treasure,#F0B429) 50%,transparent);animation:sb-pop .3s ease'
    : 'background:color-mix(in srgb,var(--treasure,#F0B429) 16%,transparent);border:1px solid var(--treasure,#F0B429);color:var(--treasure-deep,#8A5B00)';
  const hints=[];
  if(S.showDef){ hints.push('<b>Definition</b> — '+blankHTML(word.d,word.w)+'.'); } // meaning only — spelling hints (word.h) teach letters, so they never show mid-spell
  if(S.showSent) hints.push('<b>Sentence</b> — '+blankHTML(word.s,word.w));
  if(S.showOrigin) hints.push('<b>Origin</b> — '+esc(word.o||'—')+'.'); // language of origin only — the full etymology (word.r) spells out the roots and would leak the answer
  const tchip=(on,label,act)=>`<button data-act="${act}" style="padding:9px 14px;border-radius:999px;font-weight:700;font-size:13px;border:1px solid ${on?'var(--accent)':'var(--line)'};${on?'background:var(--accent);color:#fff':'background:transparent;color:var(--text)'}">${label}</button>`;
  const mascotAnim=st==='correct'?'animation:sb-pop .4s ease':'';   // no head-shake on a miss: the bee stays kind
  return `<div style="background:var(--bg2);border:1px solid var(--line);border-radius:20px;padding:clamp(22px,5vw,34px);box-shadow:var(--glow);text-align:center;position:relative">
      <div style="height:6px"></div>
      <div style="width:96px;height:108px;margin:0 auto 4px"><div style="${mascotAnim};width:96px;height:108px">${mascotSVG(S.mood)}</div></div>
      <div style="display:flex;justify-content:center;gap:12px;margin-bottom:18px">
        <button data-act="speak" aria-label="Hear the word" title="Hear the word" style="width:54px;height:54px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;box-shadow:var(--edge)">${iconSVG('volume',24)}</button>
        <button data-act="speakSlow" aria-label="Hear it slowly" title="Hear it slowly" style="width:54px;height:54px;border-radius:50%;background:var(--surface2);color:var(--accent);border:1px solid var(--line);display:grid;place-items:center">${tortoiseSVG(26)}</button>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:18px">${tchip(S.showDef,'Definition','toggleDef')}${tchip(S.showSent,'Sentence','toggleSent')}${tchip(S.showOrigin,'Origin','toggleOrigin')}</div>
      ${hints.length?`<div style="background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px 16px;text-align:left;font-size:15px;line-height:1.6;margin-bottom:18px">${hints.join('  ·  ')}</div>`:''}
      <input data-inp="onType" data-key="trainKey" data-fkey="typed" value="${escA(S.typed)}" placeholder="spell it" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" style="width:100%;text-align:center;padding:16px 14px;border-radius:14px;background:var(--surface);border:2px solid var(--line);color:var(--text);font-family:var(--entry);font-weight:700;font-size:clamp(20px,5vw,28px);letter-spacing:.14em;text-transform:lowercase;outline:none;margin-bottom:16px">
      ${st==='wrong'?missFeedbackHTML(word, S.lastTry||'', {head:nearHead(S.lastTry,word&&word.w), foot:'⚑ Saved for revision. Take your time — tap Next word when you are ready.'})
        :st==='revealed'?missFeedbackHTML(word, '', {head:'The word is', foot:'⚑ Saved for revision.'})
        :(showResult?`<div style="${resultStyle}">${esc(resultText)}</div>`:'')}
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button data-act="reveal" style="padding:14px 18px;border-radius:14px;background:var(--surface2);color:var(--text);font-weight:800;font-size:15px">Show answer</button><button data-act="primary" style="flex:1;min-width:120px;padding:14px;border-radius:14px;${showResult?'background:var(--surface2);color:var(--text);border:1px solid var(--line)':'background:var(--accent);color:#fff;box-shadow:var(--edge)'};font-weight:800;font-size:15px">${primaryLabel}</button>${st==='wrong'?`<button data-act="next" style="flex:1;min-width:120px;padding:14px;border-radius:14px;background:var(--accent);color:#fff;box-shadow:var(--edge);font-weight:800;font-size:15px">Next word →</button>`:''}</div>
    </div>`;
}
// finished the deck → next-step choices
function cardDonePanel(){ const miss=((active().missed)||[]).length;
  return `<div style="max-width:360px;margin:0 auto;background:var(--bg2);border:1px solid var(--line);border-radius:24px;box-shadow:var(--glow);padding:28px 26px;text-align:center;animation:sb-rise .3s ease both">
    <div style="width:92px;height:104px;margin:0 auto 2px">${mascotSVG('excited')}</div>
    <div style="font-family:var(--display);font-weight:800;font-size:22px">All cards learnt! 🎉</div>
    <div style="font-size:13px;color:var(--muted);line-height:1.5;margin:6px 0 18px">You’ve been through every word in this set. What next?</div>
    <div style="display:flex;flex-direction:column;gap:9px">
      <button data-act="cardToPractice" style="padding:14px;border-radius:12px;background:var(--accent);color:#fff;font-weight:800;font-size:15px;box-shadow:var(--edge)">Practice &amp; test →</button>
      ${miss?`<button data-act="cardToRevise" style="padding:14px;border-radius:12px;background:color-mix(in srgb,var(--treasure,#F0B429) 18%,transparent);border:1px solid var(--treasure,#F0B429);color:var(--treasure-deep,#8A5B00);font-weight:800;font-size:15px">${iconSVG('flag',14,2.4)} Revise the ${miss} revision word${miss>1?'s':''}</button>`:''}
      <div style="display:flex;gap:9px">
        <button data-act="cardRestart" style="flex:1;padding:11px;border-radius:12px;background:var(--surface2);color:var(--text);font-weight:800;font-size:13px">↺ Cards again</button>
        ${backPill('toggleCardView','Back to Learn',null)}
      </div>
    </div></div>`;
}
function coachFlashCard(){
  if(state.cardDone) return cardDonePanel();
  const ws=learnWords(); const N=ws.length||1; const i=Math.min(Math.max(state.cardIdx||0,0),N-1); const w=ws[i]||{w:'',d:'',s:'',o:''};
  const pct=Math.round((i+1)/N*100); const onRev=((active().missed)||[]).some(m=>nkey(m.w)===nkey(w.w));
  const chip=(t)=>`<span style="padding:4px 11px;border-radius:999px;background:var(--surface2);font-size:11.5px;color:var(--muted);font-weight:700">${t}</span>`;
  const revCol='var(--treasure-deep,#8A5B00)', okCol='var(--good)';
  return `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
      <span style="font-size:12px;color:var(--muted);font-weight:700;white-space:nowrap">Card ${i+1} of ${N}</span>
      <div style="flex:1;height:7px;border-radius:999px;background:var(--surface2);overflow:hidden"><div style="height:100%;border-radius:999px;background:var(--accent);width:${pct}%;transition:width .3s"></div></div>
      ${onRev?'<span style="color:var(--treasure-deep,#8A5B00);font-weight:800;font-size:12px;white-space:nowrap">'+iconSVG('flag',14,2.4)+' On revise</span>':''}
    </div>
    <div data-swipe="coach" class="coach-card" style="position:relative;max-width:340px;margin:0 auto;min-height:min(72vh,470px);border-radius:24px;overflow:hidden;touch-action:pan-y;-webkit-user-select:none;user-select:none">
      <div class="coach-glimmer"></div>
      <!-- One d-pad everywhere in the app: ← previous · ↑ deck · ↓ revise · → next.
           Each edge is both a tap target and a label, and the arrow keys and swipes match. -->
      <div data-act="cardBack" title="Previous card" style="position:absolute;top:34px;left:0;bottom:34px;width:50%;z-index:1;cursor:${i>0?'pointer':'default'}"></div>
      <div data-act="cardNext" title="Next word" style="position:absolute;top:34px;right:0;bottom:34px;width:50%;z-index:1;cursor:pointer"></div>
      <button data-act="cardBack" ${i>0?'':'disabled'} title="Previous card (← key)" aria-label="Previous card" style="position:absolute;left:0;top:34px;bottom:34px;width:34px;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;background:linear-gradient(90deg,color-mix(in srgb,var(--accent) ${i>0?'22':'8'}%,transparent),transparent);color:${i>0?'var(--accent)':'var(--muted)'};${i>0?'':'opacity:.5'}"><span style="font-size:15px;font-weight:900">‹</span><span style="font-size:9px;font-weight:800;writing-mode:vertical-rl;transform:rotate(180deg);letter-spacing:.08em">PREVIOUS</span></button>
      <button data-act="cardNext" title="Next word (→ key)" aria-label="Next word" style="position:absolute;right:0;top:34px;bottom:34px;width:34px;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;border:0;background:linear-gradient(270deg,color-mix(in srgb,var(--good) 22%,transparent),transparent);color:${okCol}"><span style="font-size:15px;font-weight:900">›</span><span style="font-size:9px;font-weight:800;writing-mode:vertical-rl;letter-spacing:.08em">NEXT</span></button>
      <button data-act="toggleCardView" title="Back to the deck (↑ key)" aria-label="Back to the deck" style="position:absolute;left:0;right:0;top:0;height:34px;z-index:4;display:flex;align-items:center;justify-content:center;gap:7px;border:0;background:linear-gradient(180deg,color-mix(in srgb,var(--accent) 20%,transparent),transparent);color:var(--accent);font-size:9.5px;font-weight:800;letter-spacing:.09em">↑ DECK</button>
      <button data-act="cardRevise" title="Mark for revision (↓ key)" aria-label="Mark for revision" style="position:absolute;left:0;right:0;bottom:0;height:34px;z-index:4;display:flex;align-items:center;justify-content:center;gap:7px;border:0;background:linear-gradient(0deg,color-mix(in srgb,var(--treasure,#F0B429) 26%,transparent),transparent);color:${revCol};font-size:9.5px;font-weight:800;letter-spacing:.09em">↓ ${onRev?'ON REVISE':'REVISE'}</button>
      ${/* justify-content:center on a fixed-height flex column overflows BOTH ends, and a
            browser cannot scroll above the start of its content — so on a 45-letter word the
            top of the card became unreachable and the headword and the syllable line drew
            over each other. The card now GROWS (min-height, not height) and the content is
            centred by `margin:auto 0` on a single child, which centres when there is room
            and clamps to the top when there is not. */''}
      <div style="position:relative;z-index:2;pointer-events:none;min-height:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;text-align:center;padding:44px 40px 42px">
        <div style="margin:auto 0;width:100%;display:flex;flex-direction:column;align-items:center">
        <div style="font-family:var(--display);font-weight:800;max-width:100%;${hwStyle(w.w,33)}">${esc(w.w)}</div>
        ${syShow(w.sy,w.w)?`<div style="font-family:var(--display);font-variant-numeric:tabular-nums;font-size:12px;color:var(--accent);font-weight:700;letter-spacing:.04em;margin-top:4px;max-width:100%;overflow-wrap:anywhere;word-break:break-word;line-height:1.35">${esc(w.sy)}</div>`:''}
        <div style="display:flex;gap:10px;justify-content:center;margin:13px 0 4px;pointer-events:auto">
          <button data-act="cardSpeak" aria-label="Hear the word" title="Hear the word" style="width:46px;height:46px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;box-shadow:var(--edge)">${iconSVG('volume',21)}</button>
          <button data-act="cardSpeakSlow" aria-label="Hear it slowly" title="Hear it slowly" style="width:46px;height:46px;border-radius:50%;background:var(--surface2);color:var(--accent);border:1px solid var(--line);display:grid;place-items:center">${tortoiseSVG(23)}</button>
        </div>
        ${w.d?`<div style="font-size:15px;color:var(--text);line-height:1.5;margin-top:8px">${esc(w.d)}</div>`:''}
        ${w.s?`<div style="font-size:12.5px;color:var(--muted);line-height:1.55;margin-top:9px"><b style="color:var(--text)">Sentence.</b> ${esc(w.s)}</div>`:''}
        ${w.h?`<div style="display:flex;align-items:flex-start;gap:7px;font-size:12.5px;color:var(--text);line-height:1.5;margin-top:10px;background:var(--chip);border-radius:10px;padding:8px 11px"><span style="color:var(--accent);margin-top:1px;flex-shrink:0">${iconSVG('bulb',14)}</span><span>${esc(w.h)}</span></div>`:''}
        <div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:12px">${w.p?chip('/ '+esc(w.p)+' /'):''}${w.o?chip(esc(w.o)):''}${w.ps?chip(esc(w.ps)):''}</div>
        </div>
      </div>
    </div>`;
}
function viewTrain(){
  const S=state; const goalTarget=active().goal||S.draft.goal||10; const goalDoneN=goalToday(); const goalPctNum=Math.min(100,Math.round((goalDoneN/goalTarget)*100));
  /* The Practice side of the two-way link: when these words came from a stop on the
     Word Atlas, the drill says which stop and offers the way back. */
  const from=(()=>{ try{ if(!S.trailReturn||typeof window.SB_TRAIL_WHERE!=='function') return '';
      const w=SB_TRAIL_WHERE(S.trailReturn); if(!w) return '';
      return `<button data-act="trailUnit" data-arg="${escA(w.unit)}" style="display:inline-flex;align-items:center;gap:7px;margin-bottom:12px;padding:7px 13px;border-radius:var(--r-pill,999px);background:var(--chip);color:var(--accent);font-weight:800;font-size:12.5px">
        ${iconSVG('steps',14)} From the Word Atlas · ${esc(w.act)} · stop ${w.stop} of ${w.total}</button>`; }catch(e){ return ''; } })();
  /* THE WHOLE SET, ON TOP. A drill hands one card at a time; this is the way to
     see what the set holds without walking it. It sits with the back pill
     because that is the row a child reads before they start. */
  const nCards=(S.sessionWords&&S.sessionWords.length)||0;
  const deck=nCards>1?`<button data-act="deckOpen" title="See every card in this set" style="display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:var(--r-pill,999px);background:var(--surface2);border:1px solid var(--line);color:var(--accent);font-weight:800;font-size:12.5px">${iconSVG('grid',15)} View all ${nCards} cards</button>`:'';
  return `<div style="max-width:620px;margin:0 auto">
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px">${backPill('exitTrain',S.trailReturn?'Back to the stop':'Exit',null)}${deck}<div style="margin-left:auto;font-family:var(--display);font-variant-numeric:tabular-nums;font-size:13px;color:var(--muted)">${S.sessionDone} done · ${S.sessionRight} correct</div></div>
    ${from}
    <div class="sb-train-bar" style="height:7px;border-radius:999px;background:var(--surface2);overflow:hidden;margin-bottom:22px"><div style="height:100%;background:var(--accent);border-radius:999px;width:${goalPctNum}%;transition:width .4s"></div></div>
    ${(S.coachCardView&&!S.sessionOver)?coachFlashCard():trainerCard()}
    ${liveHeatmap(S.sessionWords&&S.sessionWords.length?S.sessionWords:WORDS, {anon:true})}
  </div>`;
}
// live progress heatmap of a word set — colours update as words are mastered/missed
function liveHeatmap(words, opts){
  if(!words || !words.length) return '';
  opts=opts||{}; const anon=!!opts.anon; const reveal=!anon || !!state.heatReveal;
  const cur=curWord(); const N=words.length;
  const m=words.filter(w=>state.luMastered[nkey(w.w)]).length;
  const missed=words.filter(w=>!state.luMastered[nkey(w.w)] && (state.missedWords||[]).some(x=>nkey(x.w)===nkey(w.w))).length;
  const cells=words.map(w=>{ const k=nkey(w.w); const mastered=state.luMastered[k]; const miss=!mastered && (state.missedWords||[]).some(x=>nkey(x.w)===k);
    const isCur=cur && nkey(cur.w)===k; const bg=mastered?'var(--good)':(miss?'var(--bad)':'var(--surface2)'); const fg=(mastered||miss)?'#fff':'var(--muted)';
    if(!reveal){ // anonymized: a colored tile, no word text (so practice isn't spoiled)
      return `<span title="${mastered?'mastered':(miss?'to review':'new')}" style="width:22px;height:22px;border-radius:6px;background:${bg};display:inline-block;${isCur?'box-shadow:0 0 0 2px var(--accent)':''}"></span>`;
    }
    if(anon && isCur) return `<span title="current word — hidden" style="font-family:var(--display);font-variant-numeric:tabular-nums;font-size:12px;font-weight:700;padding:5px 9px;border-radius:6px;color:var(--muted);background:var(--surface2);box-shadow:0 0 0 2px var(--accent)">•••</span>`;
    /* A 58-letter word made this chip wider than a phone screen and pushed the whole page
       sideways — cap it at the row width and let it wrap inside itself.
       And the tray holds words of wildly different lengths side by side, so a flat 12px
       left "sapphic" looking oversized next to a 45-letter monster that ate a whole row.
       chipType() steps the size down with length, the same idea hwStyle uses on headwords,
       so every chip takes a comparable amount of the row. */
    return `<button data-act="wordCard" data-arg="${escA(w.w)}" title="open the learn card" style="font-family:var(--display);font-variant-numeric:tabular-nums;${chipType(w.w)};font-weight:700;padding:5px 9px;border-radius:6px;min-width:0;text-align:left;overflow-wrap:anywhere;word-break:break-word;line-height:1.25;color:${fg};background:${bg};${isCur?'box-shadow:0 0 0 2px var(--accent)':''}">${esc(w.w)}</button>`;
  }).join('');
  const legend=[['var(--good)','Mastered'],['var(--bad)','Missed'],['var(--surface2)','New']].map(([c,l])=>`<span style="display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--muted);font-weight:700"><span style="width:11px;height:11px;border-radius:6px;background:${c};display:inline-block"></span>${l}</span>`).join('');
  const pct=Math.round(m/N*100);
  const toggle=(anon?`<button data-act="toggleHeat" style="display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:10px;background:var(--surface2);border:1px solid var(--line);color:var(--text);font-weight:800;font-size:12px;white-space:nowrap">${iconSVG(reveal?'eyeoff':'eye',14)} ${reveal?'Hide words':'Show words'}</button>`:'');
  return `<div style="background:var(--bg2);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:18px">
    <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:11px"><div style="font-family:var(--display);font-weight:800;font-size:15px">Live progress</div><div style="flex:1;min-width:90px;height:7px;border-radius:999px;background:var(--surface2);overflow:hidden"><div style="height:100%;border-radius:999px;background:var(--accent);width:${pct}%;transition:width .35s"></div></div><div style="font-size:12px;color:var(--muted);font-weight:700;white-space:nowrap">${m}/${N} mastered${missed?(' · '+missed+' to review'):''}</div>${toggle}</div>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">${cells}</div>
    <div style="display:flex;flex-wrap:wrap;gap:14px">${legend}</div>
  </div>`;
}
/* the actions of these screens: they replace app3's stubs (SCR_ACTS.scrGym) */
Object.assign(app, {
  startLevelTest:()=>{ if(state.screen==='onboarding'){ if(!state.draft.name.trim()){ flash('Add a name first'); return; } app._finishOnb(); }
    /* The placement test walks the six steps themselves (not stage lists), so its result IS the word difficulty — the
       Quest start is then derived from the same number. It starts one step below the child's own (Easy's words). */
    const b0=Math.max(1,SB_BAND.child(active()).age-1);
    state.lt={ band:b0, i:0, ok:0, fails:0, words:sample(ltBandPool(b0),6), typed:'', placed:null };
    set({screen:'app', nav:'leveltest'}); setTimeout(()=>{ const lt=state.lt; if(lt&&lt.words[0]) say(lt.words[0].w); },400); },
  fwSay:()=>{ if(state.fw) say(state.fw.w); },
  fwType:(v)=>{ if(state.fw) state.fw.typed=v; },
  fwKey:(e)=>{ if(e.key==='Enter'){ e.preventDefault(); app.fwCheck(); } },
  fwCheck:()=>{ const f=state.fw; if(!f||f.done) return; const ok=sameSpelling(f.typed,f.w); f.tries++;
    if(ok){ f.done=true; f.miss=false; addCoins('answer'); if(!(firstWordDue(active())&&firstWordFx(active()))) sfx('correct'); try{ burstConfetti(200); }catch(e){} try{ SB_SHELL.milestone&&SB_SHELL.milestone('first-word'); }catch(e){} save(); render(); return; }
    /* a miss HOLDS: the letters and the why, and the child types it again */
    f.miss=f.typed||' '; f.typed=''; sfx('wrong'); render();
    /* the miss card grows the screen: bring the box back into view so the child can type it again (a phone at 390×844
       left the box under the bottom of the screen — review, 19 Dec 2026) */
    setTimeout(()=>{ try{ const el=document.querySelector('[data-fkey="fw"]'); if(el){ el.scrollIntoView({block:'center'}); el.focus({preventScroll:true}); } }catch(e){} },0); },
  fwDone:()=>{ state.fw=null; try{ app.goStep(); }catch(e){ app.setNav('home'); } },
  ltSay:()=>{ const lt=state.lt; if(lt&&lt.words[lt.i]) say(lt.words[lt.i].w); },
  ltType:(v)=>{ state.lt.typed=v; },
  ltKey:(e)=>{ if(e.key==='Enter'){ e.preventDefault(); app.ltEnter(); } },
  ltSkip:()=>{ state.lt=null; flash('No problem — starting at Level 1. You can climb fast!'); app.goStep(); },
  ltEnter:()=>{ const lt=state.lt; const w=lt.words[lt.i]; if(!w) return; const ok=sameSpelling(lt.typed,w.w);
    logBand(w,ok);
    if(ok){ lt.ok++; sfx('correct'); } else { lt.fails++; sfx('wrong'); }
    lt.typed=''; lt.i++;
    if(lt.fails>=3){ lt.placed=Math.max(1,lt.band-1); app._ltFinish(); return; }
    if(lt.ok>=3){ if(lt.band>=6){ lt.placed=6; app._ltFinish(); return; }
      lt.band++; lt.i=0; lt.ok=0; lt.fails=0; lt.words=sample(ltBandPool(lt.band),6); render(); setTimeout(()=>say(lt.words[0].w),350); return; }
    if(lt.i>=lt.words.length){ lt.placed=Math.max(1,lt.band-(lt.ok>=2?0:1)); app._ltFinish(); return; }
    render(); setTimeout(()=>say(lt.words[lt.i].w),300); },
  _ltFinish:()=>{ const lt=state.lt; const c=active(); ensureLists(c);
    c.dial=c.dialSeed=Math.max(1,Math.min(6,lt.placed||1));            // one result, one truth: the test IS the word difficulty
    getList(c,'journey').stage=ltStageForBand(c.dial); save();
    sfx('win'); burstConfetti(110); lt.done=true; render(); },
  ltGo:()=>{ state.lt=null; app.goStep(); },
  /* the set deck — read the whole set, then go back to drilling it */
  deckOpen:()=>set({deckOpen:true,deckCards:state.deckCards||{}}),
  exitTrain:()=>{ if((state.sessionDone||0)>0){ logActivity('practice', state.sessionLabel||'Practice', {done:state.sessionDone,right:state.sessionRight}, []); } if(state.trailReturn&&app.trailUnit){ const u=state.trailReturn; try{ if(window.SB_TRAIL_PRACTICED) SB_TRAIL_PRACTICED(u, state.sessionRight||0, state.sessionDone||0); }catch(e){} if(/^ul\d+$/.test(u)){ state.trailReturn=null; try{ app.ultraAct(Math.floor(parseInt(u.slice(2),10)/4)); }catch(e){ app.setNav('trail'); } return; } state.trailReturn=null; state.nav='trail'; app.trailUnit(u); return; } if(state.trainBack==='revisions'){ state.trainBack=null; app.openRevisions(); } else if(state.trainBack==='themes'){ state.trainBack=null; app.setNav('themes'); } else app.setNav('home'); },
  reviseComplete:(word)=>{ const c=active(); const m=(c.missed||[]).find(x=>nkey(x.w)===nkey(word));   // moves it off the pile; mastery needs a spelling (FIX-BEE D5)
    if(m){ c.reviseHistory=c.reviseHistory||[]; if(!c.reviseHistory.some(x=>nkey(x.w)===nkey(word))) c.reviseHistory.unshift(Object.assign({},m,{doneTs:now()})); if(c.reviseHistory.length>300) c.reviseHistory=c.reviseHistory.slice(0,300); }
    clearMiss(word); save(); flash('Completed ✓ — saved to Revise history'); render(); },
  reviseHistoryAgain:(word)=>{ const c=active(); const m=(c.reviseHistory||[]).find(x=>nkey(x.w)===nkey(word)); if(!m) return;
    addMiss(m,'mark'); c.reviseHistory=(c.reviseHistory||[]).filter(x=>nkey(x.w)!==nkey(word)); save(); flash('Back on the revise list ⚑'); render(); },
  revTab:(t)=>set({revTab:t}),
  mastRecheck:()=>{ const due=mastDueWords(active(),30); if(!due.length){ flash('Nothing is due for a check today'); return; }
    state.sessionWords=due; state.sessionLabel='Ready for a check'; state.gi=0; state.trainBack='revisions'; app.startTrain(); },
  practiceRevisions:()=>{ const c=active(); const list=(c.missed||[]).slice(0,30); if(!list.length){ flash('No revisions yet — nice work!'); return; }
    state.sessionWords=list.map(m=>({w:m.w,d:m.d||'',s:m.s||'',p:m.p||'',o:m.o||'',r:m.r||'',y:m.y||3,sy:m.sy||'',h:m.h||''})); state.sessionLabel='Revisions'; state.gi=0; state.trainBack='revisions'; app.startTrain(); },
  trainKey:(e)=>{ if(e.key==='Enter'){ if(state.status==='idle') app.check(); else app.next(); } },
  toggleDef:()=>set({showDef:!state.showDef}),
  tmReact:(v)=>{ try{ if(window.SB_TM) SB_TM.rec({k:'react', v:String(v)}); }catch(e){}
    state.tmReacted=true; try{ sfx('coin'); }catch(e){} flash('Thanks for telling us! 🐝'); render(); },
  wordCard:(w)=>{ const ws=state.sessionWords||[]; const i=ws.findIndex(x=>nkey(x.w)===nkey(w));
    if(i>=0){ state.reviseIdx=i; try{window.scrollTo(0,0);}catch(e){} render(); } else { say(w); } },
  toggleSent:()=>{ const on=!state.showSent; if(on){ const w=curWord(); if(w&&w.s) saySentence(w.s,w.w); } set({showSent:on}); },
  toggleOrigin:()=>set({showOrigin:!state.showOrigin}),
  toggleHeat:()=>set({heatReveal:!state.heatReveal}),
  primary:()=>{ app.check(); },
  cardSpeak:()=>deviceSpeak(cardWordNow().w,0.9),
  cardSpeakSlow:()=>deviceSpeak(cardWordNow().w,0.55),
  cardRestart:()=>{ set({cardDone:false}); state.cardIdx=0; state.reviseIdx=0; render(); setTimeout(()=>say(cardWordNow().w),200); },
  cardToPractice:()=>{ set({coachCardView:false, cardDone:false, typed:'', status:'idle', mood:'happy'}); setTimeout(speak,300); },
  cardToRevise:()=>{ set({coachCardView:false, cardDone:false}); app.openRevisions(); },
  speak,
  speakSlow:()=>speakSlow(),
  restartSession:()=>{ state.sessionOver=false; state.sessionCorrect=[]; state.sessionWrong=[]; state.sessionRight=0; state.sessionDone=0; state.gi=0; set({typed:'', status:'idle', mood:'happy'}); setTimeout(speak,300); },
  drillMisspelt:()=>{ const wrong=(state.sessionWrong||[]).slice(); if(!wrong.length){ flash('Nothing to redo — all correct! 🎉'); return; } state.sessionWords=wrong; state.sessionLabel=(state.sessionLabel||'Practice').replace(/ · misspelt$/,'')+' · misspelt'; state.sessionOver=false; state.sessionCorrect=[]; state.sessionWrong=[]; state.sessionRight=0; state.sessionDone=0; state.gi=0; set({typed:'', status:'idle', mood:'happy'}); setTimeout(speak,300); },
  coachTrap:(k)=>set({coachTrap:k}),
  coachTipNext:()=>{ const n=(window.SB_COACH_TIPS||[]).length||1;
    const cur=(state.coachTip==null?(typeof dayNum==='function'?dayNum():0):state.coachTip);
    set({coachTip:(cur+1)%n}); },
  trapPick:(k)=>set({trapSel:k}),
  trapBack:()=>set({trapSel:null}),
  goPaywall:()=>set({showPaywall:true}),
  // Home rings → the 30-day chart on Progress.
  openMetrics:()=>{ set({nav:'progress', screen:'app', progTab:'me', conceptSel:null});
    setTimeout(()=>{ try{ const el=document.getElementById('sb-metrics'); if(el) el.scrollIntoView({behavior:'smooth',block:'center'}); }catch(e){} },240); }
});
/* what the Coach pill of Bee Simple borrows (app3-simcoach.js; its group carries this file) */
window.SB_COACH_KIT = { split: spellSplit, example: coachExample, lessons: coachConcepts, face: coachFace };
