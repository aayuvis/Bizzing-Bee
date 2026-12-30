# CLAUDE.md — Bizzing Bee

Read this first. It sets how to work on this repo and how the app is built.

## Working style (the user's pace)
- **Work autonomously.** Move through the whole request list without stopping to confirm
  routine steps. Only stop when a decision is genuinely the user's (a real fork, a
  destructive/outward-facing action, missing info you can't infer).
- **Multitask.** Kick long jobs (voice synthesis, large tests) into the **background** and
  keep working while they run. Make independent edits/searches **in parallel** in one turn.
- **Bias to action, then verify.** Prefer doing over asking. After a change, verify
  headlessly (below), don't ask the user to check.
- **Batch + ship.** Group related edits into one commit with a clear message; keep going.
- **Keep reasoning tight.** Act when you have enough; don't over-deliberate.
- Speed knobs for the session: `/model` → Opus 4.8, `/fast` on, and accept routine
  Bash/Edit permissions once so you're not re-prompted.

## What this is
**Bizzing Bee** — a **vanilla-JS, no-build, offline** spelling-bee trainer for kids 8–15
(originally ~9yo Ahana on a tablet). No React, no bundler. Everything is `window.*` globals;
UI is `state` → `render()` string-template rendering; clicks dispatch via `data-act`
handlers. App lives in this folder; open `index.html` to run.

## Hard rules (do not violate)
- **Every game needs BOTH keyboard AND touch/tablet controls.** Non-negotiable.
- **A word recorded since Dec 2026 goes in `voice/n/`** ("Six steps of word difficulty" below), never over a clip in `voice/w/`: that one streams from `main`. The rest of
  this rule is about the old corpus.
- **Word audio is Google Cloud TTS** (voice `en-US-Neural2-F`, rate 0.95, MP3 24kHz) as of
  2026-07-23 — the whole word library was migrated off Kokoro (which had persistent
  pronunciation artifacts, worst on French-origin words). `WV_BAD` is empty. To fix a
  flagged word: re-gen just that word via Google TTS (SSML `<phoneme>` for deterministic
  pronunciation), overwrite `voice/w/<slug>.mp3` (slug = `word.replace(/[^a-z0-9]/g,'-')`),
  add it to `SB_VOICE_REVIEW`, bump `SB_VOICE_VER`. Needs a Google TTS API key (env `GKEY`).
- **Saga dialogue / concept audio stays Kokoro** — the `voice/pipeline/` scripts + the
  `kokoro-model-v1` GitHub release are kept for regenerating those (`voice/d/<key>.mp3`).
- **Never leak the target spelling** in on-screen meaning/definition text (it's masked).
- **Never collapse or hide the five tabs on a tab's own page**: a rail on a desk, a bar on a phone, no hover-reveal. A drill, a lesson or a game
  has the screen to itself, with one X that goes back to the tab.
- Games must look **professional** (not boxy/1990s). Use the delivered Claude Design art
  (`SAGA_ART`/`WORLD_ART`/`SB_AVATAR`); hand-drawn canvas is fine when richly shaded.
- **Never** put a real model identifier in commits, PRs, code, or any pushed artifact.

## A world is the page's quiet ground and the design of its boxes (30 Dec 2026, stamp 20261230a) — READ FIRST
Owner, on the moving scene that stood at the top of every tab for one review build: "Don't like theme animations and top banners as they take important real estate. They should be part of the display as
design of boxes as non intrusive backgrounds similar to the archived app version". Before it: "the backgrounds were awesome earlier and now they dont do anything", "please use that … from the archive".
- **A WORLD TAKES NO ROOM OF ITS OWN.** No banner, no strip, no scene in the page's flow: the first box stands right under the title. The scene (`worlds-live.js`, `.wl-gap`, the day's additions at 10 / 25 / 50, the tap that
  set it off) is gone; its code is commit `3d14ef19f`.
- **The ground** (worlds4.js `build(world, app)`, worlds4.css "INSIDE THE APP"): the archive's own backdrop, behind #root, on the five tabs and the pages under Me (`html.w4-in`). In the app it has fewer pieces, slower (a car takes 26 s),
  no countdown, no lights, no shooting star. A drill, a game or a lesson has its own plain page (`.sbs-own` on the frame), and Settings, which lies over a page, keeps its own ground.
- **THE GROUND IS A STILL PICTURE THAT STIRS.** When a child comes to a tab, two to twelve things drift for 15 s (`stir`, `html.w4-go`), slow down and stop. The first cut never stopped and took 26 to 106% of a processor core
  on every tab for ever, with nobody touching the screen (360 pulsing cells; a heavy page also held a new release's worker back). What may move is the list `MOVES` (worlds4.js) = the `:is(…)` in worlds4.css: whole elements, moved by
  transform alone, never a part of a drawing, a filter, a margin or a background's place. `fix()` turns everything else into plain style as it stands (a PAUSED animation still costs a layer), so dusk builds the ground anew.
- **What a box's edge takes, its padding gives** (`--bx-l`, the left edge: 1.5px, anime 5px). A file that sets its own padding on `.sbs-block`, `.sbs-stat`, `.sbs-week` or `.sbs-pile` owes the same `calc(… - var(--bx-l))`, or a long word is 3px too wide at 360px.
- **What keeps words readable is a sheet, not luck**: the page is 48% its own colour over the ground, and a pool of 92% stands behind the title and the greeting (on `.sbs-main`; under Me on `.sbs` itself, because a
  centred column cut the pool with a line down a wide screen). It scrolls with them.
- **The boxes** (worlds4.css "THE BOXES"): one edge (`--bx-e`), one corner shape (`--bx-r`), one small mark astride the edge (`--bx-m`, `::after`) and one faint picture (`--bx-art`, `::before`), all at z-index -1 in a box that is
  its own stacking context. The picture is put together by `boxArt` from **the one drawer, `SB_W4_ART`**: never a second drawing of the same dinosaur. Not on `.sbs-stat`, on Help's rows, or on a card of small print on a phone. A new world owes a
  `BOXES` row and the three variables. Nothing in a box moves.
- **Under Reduce motion the ground stands still and stays** (`data-motion="off"` and the device's own setting); high contrast takes the pictures out.
- **Lessons.** `:has()` inside `:has()` is not CSS: the whole rule is dropped, silently. So is `min()` in a gradient's size. A thing that may pass behind words is tested at its WORST moment (stopped right behind them), never at twelve fixed ones:
  those had passed with the pool not drawn at all. And a test that still passes with the part taken out has told you the part is not there.
- The archive's `.sb-card` rules (spinning wheels, hopping plates) still dress the few pages with old cards; they are reset inside `.mep`, or they turn a box's picture round.
- **A world's sound** (`SB_W4_SOUND`) plays when a child puts another world on, on the app's ONE engine (`audioCtx()`) and at its volume: an engine opened after the tap is silent on an iPhone.
- A world's tile (`app-art/wt/`) is a photograph taken from that scene on 29 Dec; the tool that took it left with it.
- **A new release's worker asks to take over more than once** (sw.js, install). Asked once, on a busy machine Chromium sometimes left it waiting for as long as the page stayed open, with the old worker idle: 4 of 18, and none of 54 since. How it was
  found: the old worker was made to list its own unfinished events, and there were none. release-cost was red one run in many for it.
- **A blind click at a point is not "a tap on the page"**: music.cjs tapped (600, 400) and, once the banner was gone, that was a Start button. Tap the title.
- Guard: **`tests/worlds-boxes.cjs`** (its header lists eighteen breaks), `world-decor`, `me-look`, `simple-worlds`.

## The music is heard, and what the evening of three reds taught (29 Dec 2026) — READ FIRST
Owner: "music is not working too and switching music on and off button as well".
- **Music had three faults.** (1) Focus was saved on the device when the app closed on the map, and nothing in this layout could clear it: `SB_W4_FOCUS` lives in memory now, and the music does not ask it. (2) It played 22 dB under
  the voice: `BASE` 1.05, a `vol` per loop, no bass under 65 Hz. (3) Safari opens sound only inside a tap: `wake()` opens the app's ONE engine (`audioCtx()`, app2) on touchend, click and keydown. The switch also lifts a mute or an empty volume.
- **A zoomed map's height is read back only once it was put back** (`_camOk`, the scroll listener in trail.js). A redraw restores the camera in two timers; a frame between them made the listener keep the new
  board's 0, and the stop just picked stood under the window (atlas-layout failed one run in many: the fault was the app's, not the test's). Its new check puts a frame between every timer on purpose.
- **`lazyNeed(file, render)`, with `render` itself and never `() => render()`**: app3 turns it into `landed`, a redraw that keeps the keyboard's place and waits for a finger that is down. The plain one dropped the
  focus when a file landed, and Enter on a list's last card did nothing (my-lists, one full run in many). There Enter is the card's button wherever the focus is. Guard: `tests/focus-keep.cjs` §5–6.
- **Three reds in one evening were each "one run in many", and each was the app's own fault** (the PIN pass, the zoomed map, this). Make the bad moment happen on purpose (a frame between two timers, a file held back) before calling a red a flake.
- **The fourth red that evening was the test's: it judged a draw.** lore-hubs held a random bot under 30% of 760 answers, with the bot and the page on two generators of one kind (a multiply and an add, both
  mod 2^32), which are not independent: 31.2%, an hour after 25.0% on the same app. It holds every pick now: right when it is the answer and only then, out of four different options. Never hold a guesser by an average.
- **A stopped full run owes the tests it never reached.** The PIN fix changed `render()`, and three full runs then stopped before `no-default-login`, which opened Settings over the front page (no door does) and
  failed two hours later. After a red: fix it, run every test the run had not reached (three at a time, ~20 min), and only then start the full run again. That test types the PIN and reads Grown-ups open now.
- **What an avatar's card says is lazy** (`avCards`: avatar-cards.js, 20 KB, was on every first screen); `showAvCard` and `openAvDeck` ask for it at the tap, the Shop's group carries it. `avatar-greetings.js` had no reader
  left and is gone. First load: new visitor 301 KB of JS (ceiling 306), returning child 333 (338).
- Guards: `tests/music.cjs` (its header lists the breaks), `tests/cold-shell.cjs` (the card).
- **What a moving page does to a test**: Chromium draws every frame there, so a flick COASTS 0.46 s after the finger lifts, as on a phone; on the still page of before it never did here. A test that waits for a pause
  asks when the last scroll was (scroll-steady: 22 files land in its pauses now, 2 with the old fixed sleep). A tab's own colour is `.sbs`'s background without its alpha (a thin sheet over the ground).
- **The runner takes the node tests three at a time** (`tests/lib/run.cjs`; none reads a clock or writes outside a temp folder); browser tests stay one at a time. The full run had come within 3 minutes of the 2 hours a background job may last.

## The pages under Me wear the tabs' look (29 Dec 2026, stamp 20261229a) — READ FIRST
Owner: "all the pages within me have the old design and have not been updated with the new style and design". My page, Parent zone, Shop, Medals, Hive Post, Settings, Help, Teacher's Corner, setup
(add child, placement) and their sheets share one skin.
- **`.mep` is the scope**: `viewSimpleShell` adds it for nav progress, shop, collection, help and teacher; a sheet over the page carries it itself. The CSS is in index.html, on the `--s-*` tokens, so every
  world and dusk carry through.
- Classes: `pg-*` shared (title, pills, sheet), `mp-*` My page, `pz-*` Parent zone and PIN, `bz-*` Settings, Shop, medals and wallet, `rc-*` report card, `tc-*` Teacher's Corner, `hp-*` Hive Post (circuit.js),
  `avc-*` / `avd-*` avatar card and deck, `sb-onb-*` / `sb-pl-*` add child and placement.
- **The rules**: a card wears its world's edge and mark and nothing else (the section above): no outside shadow, no border on a row, tab or button; no serif or mono; nothing under 14px; one `.sbs-go` a screen; a tab is a `.sbs-pill`, dark when chosen; rarity is a dot and a word; Settings has one X.
  Frames and name plates are exempt: their edge is what a child buys.
- **A sheet drawn by app3.js gets its world and look from `SB_SIMPLE.skin`** through `skinAttrs()`; never call `sbsCss` or `sbsWorld` from app3.js (app3-split). The Shop's coin pill is `SB_ME.coins`.
- **A Settings action that reads no word record belongs in `WORDLESS`**, or its tap waits for the word files (the age range did).
- **The Grown-ups PIN pass ends with the Settings sheet, however it was left**: `render()` clears `_setGrown` whenever the sheet is not up, and shuts the sheet off the app's own screens. Only its X used to: signing out left
  it open and unlocked behind the front page, and Back kept the pass for whoever opened Settings next (live until this release). Never clear a pass at an exit; clear it where the screen is drawn. Guard: `tests/sign-out.cjs`, five ways out.
- Guard: `tests/me-look.cjs` (seven breaks in its header). `world-decor` walks the Coach's Desk now, the one page left with decorated cards.

## My page holds the bee, the level and the medals; kudos are gone (26 Dec 2026, stamp 20261226c) — READ FIRST
Owner, "Go ahead" to: "remove the kudos card and move My bee into My page". A section below that speaks of the Bee Band page, `nav 'beeband'` / `'evolution'`, "Your level", "Your bee", `openEvo`,
`viewEvolution`, `viewBeeBand`, `KUDOS` or `tests/kudos.cjs` is HISTORY. The code as it was: commit `9a1f3e7a9` (stamp 20261226b).
- **My page (`viewProgress`, app3-grownups.js) is the one place for her level, her bee and her medals.** In order: her card (no level on it: `meCardHTML(c, 1)`), the bee, three counts with "What to fix next",
  the medals, the Atlas, her lists, word difficulty, good days, the thirty days, the heat map. The level is said ONCE; nothing on the page is said twice (it said level, difficulty and good days twice each).
- **The bee and medal cards are `SB_ME.bee(c)` and `SB_ME.medals()`** in app3-me.js, so `scrMe` is in `scrGrown`'s group. The medals card says how many are won, never how many there are.
- **`#/evolution`, `#/level` and `#/beeband` open My page** (family-shell.js). Me has My page and Medals; there is no My bee row.
- **"How your bee grows" opens without a redraw** (`mpHow` only remembers it): a redraw there dropped the keyboard's place.
- **Kudos left whole**: the card, the Parent Zone's "Send a kind word", the actions, the styles, the test. A child's old `kudos` stay on the record and nothing reads them. **The Hive Post stays** (owner).
- **A rect is in screen pixels, `scrollLeft` is inside the page's zoom**: `evoLadderSync` divides by it. In Large text "YOU" stood half out of view until then.
- **A test that loads a lazy file by name must check boot-lazy has it.** `need('buzz')` for a file that left calls back at once and redraws nothing, so press-kept's first check passed with nothing landing.
- Guard: `tests/my-page.cjs` (its header lists the breaks).

## Famous lines stand on their words' cards (26 Dec 2026, stamp 20261226b)
Owner: "I would remove the quote and poems segment but use them in reference to the words … tryst — there can be a link to the poem tryst with destiny — explore how famous people used
this word". The Quotes & Poems page and its 5,188 lines with no source are GONE (`quotes.js`, `quotes-lib.js`, `tools/quotes/`, nav `quotes`; `#/quotes` opens Explore). A section below that
speaks of the Quotes tool, `quote-words`, `quote-credits`, `UNSOURCED_MAX` or the quote of the hour is HISTORY. The code as it was: commit `2b8cebfbf` (stamp 20261226a).
- **561 lines on 725 words**, each a line somebody famous wrote or said, checked word for word against its source. The ledger is **`tools/famous/lines.tsv`** (words · line · source · who · work ·
  year · kind · piece · note; `ledger.cjs` reads it) → `node tools/famous/build.cjs` → `famous-lines.js`. **Never write a line, a name or a year from memory, and never edit the built file.** A new line
  owes a source text: `node tools/famous/check.cjs <folder of source texts>` finds every line in its own (they are not in the repo). One line a word; at most 200 letters; right for ages 8 to 15.
- **`famous.js` draws them** (`window.SB_FAM`; boot-lazy group `famous`); the doors are app3's `famHTML(word)` and `famOne(results)`: the word popup, the list's cards, a study card once it is
  turned, the Word Finder and drill card, the coach's card, the end of Today's ten and of a walk. **NEVER ON A SCREEN THAT ASKS THE WORD**: the line prints it. `tests/famous-cards.cjs` counts the
  doors, so a new one fails until somebody has asked that question.
- **"Read more"** opens the page of Lines Worth Keeping that prints the piece (`SB_READER.at(book, chapter, place, word)`; the way back, by button or Esc, is the card). Only for a child whose plan has
  the books; anyone else sees the line alone: no lock, no price. A piece is named `chapter.place` in the ledger.
- **Every other swipe round holds one** (`swLine`): of a word she has spelled before any, near her own step, none again until sixty others were shown (`c.swipe.fam`). Its Open is the word's page in the Word Finder (`swLineOf`), where the line and "Read more" are.
- **Say It Like a Champion** (the in-app book) reads `champion-lines.js`, from **`tools/famous/champion.tsv`** (`champion.cjs`): a hundred lines, ten chapters, each with who, where it stands, the year, what
  it means and a word from it; none first printed after 1930. It used to draw on the old unsourced list.
- **Nehru's speech is ONE sentence, with its credit**, in the book as on the card: it may still be in copyright in the United States.
- **`wordIndex()` holds 7,453 records and `wordDB()` all 55,000.** The first cut read the small one and found 141 of the 725 words. Look a served word up with `wordDB().get(nkey(w))`.
- **`reader.js` `ink(v)`**: a volume's accent mixed with the text colour, for small labels: the bare accent was purple on purple in dusk.
- Thirteen cards showed a rare or unfit sense and were rewritten (cards.tsv, 79 rows: dissolve, lute, consecrate, fritter, huddle, courser, impertinent, rutted, licit, vamped, infatuated, infatuate, satchel);
  `abortionist` and `genitalia` are struck. Guards: **`tests/famous-lines.cjs`** (@check, node), **`tests/famous-cards.cjs`** (browser; `ONLY=<part>`), `reader`, `data-lint` §quotes, swipe-cards `every`.
- **gp-world's "a rival on screen moves every frame" was red once in this release's full run, and the race was right**: it read a rival's height alone, and one race in a hundred
  has a frame on the very top of a hill. It knows a turn from a stop now, and it asks "is it moving" of the whole way, not the middle step: a rival frozen on most frames used to be skipped.
- **The bots play every round as the same child on the same morning now** (`fresh`, tests/games-bots.mjs; the release's second full run was red on luck: a random tapper had 16 of 36
  in Magic Squares, whose answers stand in each place exactly a quarter of the time over 16,200 questions). One child used to play all the games in turn: the boards depended on what the timed
  games had asked before (every game has a page of its own now, and prints the questions it was dealt: the same line alone and in the full run), and **the day's 100 coins ran out by Word Lore's clock, so eight games' "a random bot earns 0 coins" could not fail**. A fixed round is guessed every way (T2: right EXACTLY
  one time in four; one wrong answer marked right fails it), and T1b fails when a perfect bot is paid nothing. **A check that something stays at zero owes a look that it can move at all.**
- **Run `node tests/games-bots.mjs` alone (~10 min) before a full run whenever words, questions or a game changed**: only the two clocks are still judged on a sample, and a new deal is a new draw.
- **Two lessons.** A check that reads a list out of source TEXT can read the wrong place and pass (the strike check did, until its fault was planted): run the source and read the value. A test that moves
  only `Date.now` has not moved the day: `new Date()` stays.

## The app was made simpler (25 Dec 2026) — READ FIRST; it overrides every section below
Owner: "my feed and swipe must be merged … merge vocab and word lore … merge typing trainer as a part of type blaster … ensure all content from the old word gym page is captured … merge shop
an avatar page original layout then can go", "Remove word forge then", "agree on bee and buzz", and Bizzing Trivia and Hive Mind "are being moved to another app". A section below that speaks of
one of these is HISTORY. The code as it was: commit `eecba3cdd` (stamp 20261225d, the last with all of them).
- **ONE LAYOUT.** The five tabs (`viewSimple`, app3-simple.js) are the app. The top bar with its tabs, Home, the Library and Play pages, the Word Gym page and `state.simple` are gone; nothing asks which
  layout is on. Guards: `tests/simple-layout.cjs`, `new-default.cjs`.
- **Where each thing went** (its old address still opens the new place):

  | it was | it is now |
  |---|---|
  | My Feed (page, tab, `#/feed`) | the swipe cards on Today: every kind of feed card is dealt there, with why it was picked and Open (`tests/feed-cards.cjs`) |
  | Daily Buzz (`#/buzz`) | Daily Bee: a grid to share (squares only) and the count of words solved |
  | Vocabulary (`#/vocab`) | Word Lore's **Study Cards** |
  | Typing Trainer | two tiles in Type Blaster's lobby: the lessons and the speed test |
  | Shop · the Collection's Avatars and Worlds | one page, **Avatars and Shop** (nav `shop`); the Hive keeps Medals and Hive Post |
  | Word Gym page: ready-made lists, the next fifty of a list, printing | My lists |
  | its warm-up, sprint, dictation · oral round · traps, revisions, coach | the Spelling Gym · Mock Spelling Bee · Review |
  | its word stories · next stage · bee day | Word Journeys · by itself when a stage is mastered · the Parent Zone (`tests/gym-kept.cjs` holds these) |
  | Word Forge, Word Lore's Build a Word | gone; the 149 origins with a dictionary to name stay in etym-src.js |
  | Bizzing Trivia, Hive Mind, every question not about words | gone; `trivia-data.js` holds the word questions the swipe cards ask |
- **Explore's tiles come from `SB_PLAY_CARDS` and `LIB_DOORS`** as before: eight cards, and GAMES-LEDGER.md counts them.
- **WHAT IS NOT THE APP'S LEAVES THE SITE.** `tools/site-tree.cjs` runs in both deploys: `tidy` takes off everything that is not in this folder or is kept for us alone (`LEAVE_OUT`: tests, tools, notes,
  review ledgers; `KEEP` is what the site alone holds: CNAME, the book stubs …), and refuses to take more than a quarter; `list` writes `files.json`, a fingerprint of every file. Never
  exclude by hand in a deploy script again. Guard: `tests/site-tree.cjs`.
- **A SMALL RELEASE IS A SMALL DOWNLOAD.** The new worker reads `files.json`, keeps the copies whose fingerprint has not changed (`carry`, sw.js) and asks for the rest; every release used to be ~12 MB
  again. The cache is still a convenience: with no list, or a wrong one, it fetches as before. Guard: `tests/release-cost.cjs`.
- **The Shop on a phone**: an avatar's card lies down (picture beside the name) two across, one across at 360 px; `tests/shop-looks.cjs` measures every tab with Large text and the easy font.
- **No tune plays over a word being spelled**: Today's ten, My homework, the first word, traps and the coach joined `QUIET` (music.js). A new screen that says a word goes there.
- **Tests of the original layout are gone with it** (`lib/original.cjs`, home-*, nav-hive-band, word-gym, arcade-hub, shelf-*, lore-build, forge-*, daily-buzz, feed-screen, family-topbar, coach-rings, ux-personas).

## The Analogies are three times the engine (24 Dec 2026) — READ FIRST
Owner: "We will look at the analogy engine next with new words and old too and make it 3x better". Records: `tools/analogy/README.md` ("More analogies"),
`analogy-review/more-review.tsv`. Guards: **`tests/analogy-more.cjs`** (@check, node, ~4 s: plays whole rounds through analogy.js in a vm with a clock it can move),
**`tests/analogy-today.cjs`** (browser), `analogy-data`, `analogy-release`, `analogy-bridge`, `analogies`.
- **3,386 analogies in 21 kinds of link** (were 1,153 in 9). The twelve new kinds: grows into, one word for many, what belongs where, what it does, worker and tool,
  people and their work, what it measures, first and next, cause and effect, something missing, known for being, all about. The old ones kept their ids, stops and games.
- **`more.tsv` + `more-lessons.json` → `node tools/analogy/add-more.cjs`** (idempotent; `--check`). `build-app.cjs` must not be run again: it renumbers ids and every
  review and every child's record is keyed by them. A new analogy is a row (id `n…`, never reused) and then three passes: `more-review.tsv` holds them against the
  hash of the item exactly as read, so changing one word or one wrong answer fails analogy-release until it is read again.
- **A wrong answer is a fault only if it completes the same sentence truthfully.** That is what the readers looked for, and the sentence is what a child is told to
  run: a miss shows the chosen word IN the link's own sentence. Every sentence goes through `bridge()`; `MASS`, `ONE_S`, `PLUR` there hold the English (chess, jodhpurs, an hour).
- **What a child slips on is a record** (`rec().kinds`, the last eight first tries a kind; `rec().miss`, due again after 1, 3 and 7 days, gone once right on the third).
  Written by the tab's rounds and never by the bee or a hall.
- **Today's links** (over the map; `#/analogies/today`): ten, chosen by `todayIds` — up to four due misses, two each of the two kinds that slip, the rest one a kind.
  **Your links** (under it): a tile a kind, how it stands in words, a tap practises that kind. No totals, no numbers.
- **The twin pair** (`twinQ`): "Which pair is linked the same way?" Its wrong pairs come only from `CLEAR`, kinds that can never be said of the pair shown (the test's `BLUR`
  is the other side of it), and a back-to-front pair only from `ONEWAY` and only on a board of four. In practice every fourth question, in today's ten every third. **Never in a check,
  a level check, the clock or the bee: those are the evidence, and stay as they were.**
- **A miss in practice comes back once, three questions on**, asked and never scored: a round can be longer than eight, so a test reads `phase`, never a count.
  Practice leaves the last eight new questions of a stop for its check.
- **A board has two sets of places** (`AT`: `w` the 16:9 board, `n` a phone's; the halls' `at` and `n`): below 640px the board is 4:3, the same painting with 200 of its 1600 cut
  each side, because ten 44px circles cannot stand in a strip 145px high. They were searched, not eyed; a lesson added to a region owes both rows a place, and
  `tests/analogy-board-fit.cjs` (320 to 1280, the hall and the names too) says so. **#root zooms about 1.09 on a phone and 1.28 at Large text: a board is that much smaller than the glass.**
- **A long word is whole on its tile** (`.anl-pr` wraps: the second tile goes under the first; an answer whose word does not fit half a row takes the row). `break-word`, never `anywhere`.
  On a phone a held miss keeps only the right answer and the chosen one, so its why has the room.
- **A child who walked a region before it had new stops keeps its level check and the next region** (`stopOpen`: walked, or every stop passed).
- A stem's third field is its RELATION; its fourth names the kinds that are also true of it ("a pup is a kind of seal"), which "name the link" and the twin leave out.
- Two readers' second and third looks found what the first missed: the reversed link (a maker made by the thing), a synonym through a second meaning (whisper / rumor). **Ask a judge again
  about anything a blind reader hesitated on**, and compare the notes you wrote with what was applied: 18 of mine had never reached the file.

## FIX-BEE v2 (2 Oct 2026, family standard v2) — READ FIRST; it overrides the section below
Brief: `Bizzing_Schedule/docs/family/FIX-BEE.md`. Guards: `tests/trust-v2.cjs`, `family-dropins.cjs`,
`avatars-engine.cjs`, `music.cjs` (all `@check`, each proved by breaking).
- **The family drop-ins are CLASSIC PORTS** (`bizzing-wallet.js`, `bizzing-activity.js`,
  `bizzing-avatars.js` → `window.BZ_*`; `bizzing-avatars.css` byte-identical). file:// will not
  load ES modules. The upstream originals are vendored in `tests/lib/family/` (never shipped) and
  `family-dropins.cjs` runs both side by side — re-copy them there when upstream changes.
- **Avatars: 96 = 12 packs × 8**, each 2 common / 3 rare / 2 epic / 1 legendary (`RETIER`,
  `LIVE_ORDER` in avatars.js; "Starter" is "Common"). Packs: Hive, Champions, Cosmos, Enchanted,
  Dojo, Lab, World Changers, Legends, European Gods, Indian Gods, Villains, Reptilian — paired to the
  8 worlds by `world`. Turbo/Origami/Big Beasts/Elements/Critter Crew/Vibe are ARCHIVED (owned ones
  still render). `SB_AVATARS.catalogue()` must pass `BZ_AVATARS.validate()` with `[]`. Every
  legendary names its learning milestone (`MILESTONE`); real people carry a one-line `about`;
  `SACRED` figures never sit in the Villains pack (`sacredSafe`). Owner decision: the gods and
  World Changers packs STAY. Prices: common 0 · rare 120 · epic 250 · legendary 500 (after its
  milestone). **Free children buy avatars with coins** (`app.buyAvatar` → `BZ_AVATARS.buy`).
- **Worlds 1–2 are free; 3+ come with the family plan or 240 coins** (`app.buyWorld`); the old
  Level ladder for worlds is gone — store step **v7→v8** keeps any world already reached.
- **There IS a Shop again** (nav `shop`, route `#/shop/<tab>`): Avatars · Worlds · Extras (frames — since 13 Oct also
  name plates and backgrounds, and a Grand Prix tab: "Road to 4.5, P3" above),
  plus wallet history. This reverses "There is no Store": the family standard asks for one place
  coins are spent. The coin chip opens the wallet sheet; its history comes from `BZ_WALLET.ledger`.
- **Avatar cards show the child's own evidence** (`c.avEv`, bumped in `addCoins`) — the OVR score
  and Stamina/Wisdom/Speed/Coolness bars are gone (they ranked sacred figures by a made-up power).
- **Settings is the five family sections**: Me · Sound & music · Look · Comfort · Grown-ups 🔒.
  Settings opens without a PIN; Grown-ups is ONE row until the PIN, and the pass ends when the
  sheet closes. Esc closes the sheet, the ☰ drawer and the wallet; Tab is trapped in them.
- **No paywall on a child's screen** (T3): locked plan items are quiet ("Comes with the family
  plan"), never "ask a grown-up"; the Advanced Pack sales page asks for the PIN first.
- **Music is composed in code** (`music.js`, lazy, WebAudio): Home, games and one loop per world,
  60–90 s, fixed score. One volume (`SB_VOL`, default 40%), Music switch, ducked under words,
  off in Calm mode, stopped when hidden. `music/CREDITS.md`. No new narration was recorded.
- **Coins**: Magic Squares pays a claimed square as a finished round (no line bonuses); the
  mastery coin fires once per list Stage mastered on evidence (`listMasteryPay`), never on XP.
- **No "BUG?" tab or beta banner on a child's screen** — the bug sidebar shows only in testing mode.
- **First load ≈1.27 MB** (budget 1.5 MB met; JS ≈1.0 MB vs the 400 KB target is NOT met).
  Sentences were split out of `words-data.js` into `words-data-s.js` (lazy, `sents` group;
  `voice/pipeline/split-sentences.js`, idempotent). `tests/first-load.cjs` is the ratchet.
- **Proper nouns are out of the word corpus** (~1,800 records removed, ~170 definitions fixed;
  ledger in `qc-corpus-fixes.json`; `data-lint.cjs` fails on a capitalised headword). A second
  human reader for religion/nationality definitions is still an owner item.
- **The splash is opt-in now** (`sb_splash` must be `'1'`), from Settings → Look.
- **First run** spells ONE word first (nav `firstword`, A8), celebrates, then opens the first lesson.
- **Home's hello** is built from the child's own evidence and never repeats two visits running.
- **Certificates** (T9): a region walked end to end or a Stage mastered → a PNG made on the device,
  saved from the Parent Zone only (`certList`/`certCard`/`app.certPng`).
- UI icons are the `iconSVG` set; `tests/trust-v2` and the emoji scan hold buttons, tabs and
  headings free of emoji.

## Six steps of word difficulty, 2,931 harder words, new recordings (24 Dec 2026) — READ FIRST
Owner: "feels like lots of easy words in the hard category", then "Make changes as proposed by the artifact and ensure that these changes are reflected across …
since we have a dearth of hard and harder words borrow from the ancillary long list … into the main list", then "We can make th recording of the words".
Records: **`tools/wordband/STEPS.md`** (the scale), **`tools/word-review/BORROWED.md`** (the words). Guards (node, @check): **`tests/word-band.cjs`**,
**`tests/borrowed-words.cjs`**, **`tests/voice-new.cjs`**, `rewrite-cards`. This replaces every "band 1–4" of a WORD below; a record's `y` (1–9 rarity) is unchanged.
- **Every served word has a STEP, 1 (first words) to 6 (championship)** = the school grade that knows it + how hard it is to spell, cut at 3 · 5.5 · 8 · 10.5 · 13.
  21,671 words were read one by one, the rest come from a model checked against them (one step off at most, nine times in ten). Ledger `tools/wordband/steps.tsv` →
  `node tools/wordband/build.cjs` → `wordband-data.js`. **Never type a step in the page's file**; change the ledger's row and rebuild. An unlisted word is step 6 and rare.
- **A SPELLING LEVEL ASKS FOR A SPELLING** (owner, the same evening, on the report: "Omen is not hard", "I still think there are too many words in champ
  level"). A word spelled as it sounds stands one step lower (never below 2). Every word has a kind (`SB_BAND.kind`): 0 as it sounds, 1 one choice, 2 a real
  trap, 3 rare. **Hard asks 1 and 2, Champ only 2, no level a 3.** Champ is about 2,100–2,500 words at each age (it was 11,000–19,000). A level is ONE step now.
  A word the script asks for by name (`nextWords … {word}`, a rival's in the Mock Bee) is found on any step: triskaidekaphobia is two above a nine-year-old's Champ.
- **Meaning is separate**: an analogy reads `SB_BAND.mean(w)`, the step before that drop, so its difficulty did not move. Never read `mean` for a spelling.
- **A child's own step is what Medium asks**: 8–10 → 2 · 11–13 → 3 · 14–18 → 4 (the Atlas floor and the last 120 answers move it, never outside 2–4). **Easy** is the
  step below, **Hard** the step above, **Champ** the one after that, **Auto** Easy's and Medium's. No level repeats another. The in-round climb takes the trickier or the
  gentler half of the SAME level (`SB_BAND.pick`); a pool too small borrows the step below first (Champ: above first), then one above, never two, and keeps the level's kind as long as it can.
- Of the words most children of an age already know, Hard holds 4–6% and Champ none (it was up to 57% on a nine-year-old's Hard).
- **Champ Dictation** ranks the whole library trickiest first, so it keeps the words on the level and then the trickier half of them (`hardOn`, gym.js). Never cut the
  ranking first: its top 2,000 hold 136 words a nine-year-old's Champ may ask.
- **WORD DIFFICULTY IS THE STEP, IN EVERY FEATURE** (owner, the same night: "test other features that rely on word hardness and ensure they have captured the new
  hardness scale"). Nothing decides how hard a word is by the rarity `y` any more; `tests/word-dial.cjs` fails on code that does. Before-and-after table: STEPS.md.
  - **The dial** is `c.dial` 1–6 = the step the child has proven (80% right; 17 of 20 right on their own step tries the next; under 65% comes down one). Read it
    through `beeBand(c).band`, name it with `SB_BAND.NAME`, turn it into a level with `SB_BAND.levelAt(c, step)`. The old nine-step `c.band` stays on the record, never
    written: it places a returning child where Auto had them, and keeps the medals and the Advanced Pack signal it won. An answer in `c.attempts` carries `s`, its word's step.
  - **Any list to be climbed is sorted with `bySpell(ws)`** (app3.js): step first, trickiness inside a step. A cache of such a list is keyed on `SB_BAND.v()`, and the lazy
    group of a screen that sorts by step brings `wordband`.
  - **An Atlas stop's words are in step order** (`tools/wordband/laps.cjs`; run it after `trail-build.js` or a step change), so its sets climb.
  - **A thin level sends for the library.** An older child's Hard and Champ live in `words2` (a fifteen-year-old's Champ: 12 words in the boot tier, 2,458 in all). The
    door asks for it when a pool holds under 60, and Word Lore waits for it; it used to say "not enough questions at this level".
- **A test that needs a level's words loads `tests/lib/word-scale.cjs`** (the door's own rule over the real scale). Never write a rarity window in a test again.
- **`borrowed.tsv` → `node tools/word-review/apply-borrowed.cjs` only ADDS.** Once a word is in, change its card through `rewrite.tsv`, its sentence through
  `sentences.tsv`, its step through `steps.tsv`. A new word owes a row in steps.tsv first, then a recording.
- **A NEW RECORDING IS `voice/n/<word>.mp3`** and ships with the site: `node tools/voice-new.cjs` writes both lists in voice-words.js (`SB_WVOICE`, `SB_WVOICE_N`; a clip in
  voice/n wins over an older one in voice/w, which streams from `main` and so can never hold a clip nobody has merged). They were made with a speech model the owner
  approved, the bare word as the whole request, and each was judged twice by a listener that did not know the word, then by hand. **Three faults to look for in a
  new clip**: the wrong word of a pair (longe as "launch", attribute as the verb), letters read out (hwyl), and **a word said in pieces** (a gap inside it over 0.2 s, which
  no old clip has). Set to the old clips' own level (−19 dB over the spoken part, 0.1 s before it, 24 kHz mono).
- **After a deploy the app opens offline at once**: index.html hands its warm-up list to EACH worker as it takes control, and **never to the outgoing one**: work given to
  the old worker as the new one waits to take over held the change back past 15 s, 3 times in 6 (12 of 12 in under 2 s since). Guard: offline-pwa §5.

## THE FIVE-TAB LAYOUT IS THE APP (23 Dec 2026; the original left on 25 Dec) — READ FIRST
Owner: "then i would go ahead and replace originial with the new one and put original in archive somewhere", then "Wire the new app into
bizzing bee.com". Guard: **`tests/new-default.cjs`** (browser; `ONLY=<part>`; its breaks are in its header).
- **THE ORIGINAL IS KEPT IN GIT**: commit **`6f78e1bbe`** (stamp 20261222a), the exact code that was live on bizzingbee.com that day; it is in this branch's pushed
  history (`git worktree add <dir> 6f78e1bbe`). `#/original` opens Today.
- **Nothing flashes on the way in**: index.html's parse-time peek (`SB_PRE_SIMPLE`) preloads `app3-simple.js` for a speller who
  has been here, and until it is in, viewApp draws `.sb-late` (a wait that fades in after half a second).
- **`app3-simple.js` stands on app3.js alone** (its group is itself; app3-split §FIRST holds it): it is on the first screen, so a name it needs from
  app3-shared.js moves to app3.js (`stopName`, `playCardPicture`, `playCardFace` did). `quotes.js` and `tips-data.js` left the boot scripts to pay for
  it (boot-lazy `quoteSeed`, `tips`). First load since the app was made simpler: new visitor 328 KB of JS (ceiling 333), returning speller 346 (351; the hard line is 400).
- **Continue is the stop itself here**: family-shell `goNext` (`#/continue`, the Hive's link) calls `simpleGo`.
- **A window's height inside `#root` is `--s-vh`** (`100dvh / var(--rz)`, #root's zoom, index.html): a bare 100dvh made every short page scroll 72px into
  nothing and hung the desktop rail's foot below the glass; circuit-halls-board saw it first, under a game's stage.
- **The opening page's pictures of the app are photographs**, taken by `qa/app-shots.cjs` from the sample speller, the games' too: retake them when
  a screen in them changes ("Not a mock-up. This is what your child opens"). `node qa/app-shots.cjs mockbee` takes one. On 24 Dec 2026 the page still
  showed four games as they were before their redesign, under those words.
- **A NEW SHELL PIECE OWES FIVE LISTS** (found by running the browser suite on this layout, 23 Dec):
  - an action of the shell that reads no word goes in **`WORDLESS`** (app3.js): the five tabs, a region, the X and Search were not there, so a child's
    first tap on a cold phone stood behind the full-screen loader until the word file had landed. (Settings' switches, Me's worlds, Review's pills and the whole Shop were
    still missing until 25 Dec 2026: `tests/cold-shell.cjs` holds the word file back and taps every control of those pages);
  - a nav or a tab goes in **music.js `want()`** (Review is silent, Explore plays the games' tune, Learn its world's, Today and Me Home's; `QUIET` holds the walk,
    the swipe cards and My lists);
  - a bar goes in **the Teacher's Corner's print rule** (app3-teach.js): the printed homework carried the X and the page's colour;
  - a page that needs data **asks for it itself** (`lazyNeed` when `!scrReady`): `#/journeys` said "loading" until the first tap, because nobody had asked;
  - a tab goes in **touch-targets** (it walks all five). Magic Squares left a bare floor in a stage with no tab bar under it (a third `@container sgplay` step: the board fills the height).
- **The font file's name is 'Hanken Grotesk'.** 41 rules of saga2.css asked for 'Hanken' and every game's small print was Arial, for months; a rule takes
  `var(--body,'Hanken Grotesk',sans-serif)` (the easy-to-read setting then holds too). Guard: `tests/font-names.cjs` (@check, node; two breaks).
- **A comparison of two pages needs a page**: a selector neither page has gives two empty strings, and they are the same.
- **Two pages a test compares read ONE clock** (`ctx.clock.setFixedTime(at)`, the same `at` for both): Home's word and quote change on the hour and its hello at 12 and 18, and the
  launch's full run opened one page at 4:59 PM and the other at 5:00 (circuit-halls-board; `CHB_HOUR=1` proves it).
- **Three lessons.** `wait.cjs until()` answers true or false and never throws: a test that does not read its answer has not waited. A picture
  that glitches while scrolling is a redraw (see "PICTURES HOLD STILL"). A swipe deck listens on the node the touch began on.
- **Three small corrections (stamp 20261225a).** *Stress — find the loud beat*, card 4, said the last TWO a's of "banana" mumble; the first and the LAST
  do (the narrator, `concept-scripts.js`, always said it right, so no clip changed). `trail-data.js` carries a copy of a chapter's cards in its quiz
  choices and its generator is not in the repo: correct both, then build-trail-home → build-feed. *obstinate* and *emaciated* are adjectives now
  (`tools/word-review/cards.tsv`, 66 rows). A book on the shelf whose cover has no picture shows its title on the board (`.rd-ct`, tests/reader.cjs).
- **The name under a quote (stamp 20261225b; owner, 25 Dec 2026: "Correct the crediting").** 473 quotes and 100 trivia questions gave a famous person
  words that are not theirs. `tools/quotes/credits.json` is the ledger (old credit → new); `tools/quotes/credit.cjs` applies it, `tests/quote-credits.cjs` holds it.
  Three credits: the real author; **Author unknown** (+ "often credited to X") where the reference says the name is wrong; **Attributed to X** where no source was
  found under a much-misquoted name (Einstein, Twain, Lincoln, Gandhi, Buddha …). A question asks who is GIVEN THE CREDIT, never who said it. The ~2,300 other
  lines with no source under less-quoted names were not placed either: they keep their credit and stay in data-lint's unsourced count (5,188; one adult joke went).
  A new quote under a famous name needs a place where the person said it, or one of the three credits.
- **THE PRINTED BOOKS ARE NOT IN THIS REPO OR ON A SITE** (owner, 24 Dec 2026: "take the books off the public site and repo"; 23 volumes, 2,123 pages, for a later
  Amazon edition). The print PDFs and ALL the source (pages, 488 plates, `mkbooks.js`, the quiz bank, the design kit) are in the owner's private
  Drive folder as "Book source" zips; unpack them over `books/` to work on a volume, and git ignores them there. This repo is public: they never come
  back into it. **The 23 NEW editions (25 Dec 2026) are in aayuvis/bizzing-bee-books, branch `claude/bizzing-bee-publication-ncxwdf`, folder `bizzing-bee/`, on the
  owner's word**, and the owner means that repo to be private. Never put them on its gh-pages (a public site, 1 GB at most; they are 1.8 GB). Anything below that
  says the volumes are published, the shelf opens a site, or `deploy-books-repo.sh` runs, is history. Guard: `tests/books-private.cjs`.
- **THE IPHONE IS ANOTHER ENGINE (stamp 20261225c).** Owner, 25 Dec 2026: "cannot hear word 3 or 4 on today's 10", then "no game is loading" with a picture: a blank screen, 4px of the game on top. Every browser on an iPhone or iPad is WebKit; our tests are Chromium. What it did differently:
  - **A clipping parent cuts a `position:fixed` child.** `overflow:hidden` on `<body>` or `#root` while the page behind a stage is 4px (or 0px) tall showed 4px of every stage game and nothing of the swipe cards. Only `<html>` may hide its overflow under a full-screen part. Guard: `tests/stage-uncut.cjs`.
  - **`100dvh` inside `#root`'s zoom is not zoomed there** (`sbsVh` asks, `html.vh-plain`), and `scrollWidth` rounds a pixel over `clientWidth`: when they differ by one, measure the text (`sbsOver`).
  - **A new `Audio` plays only from a tap.** Say a clip with `voicePlay(src, {end, fail})`, never `new Audio(...)`. Guard: `tests/voice-play.cjs`.
  - **A WORD ASKED IS HEARD AT ONCE (stamp 20261225d).** Owner: "can't hear the words in mock bee", "word pronunciations are laggy in hive too". Two causes:
    the list of recordings (`voice-words.js`, 1.3 MB) comes late after a release, and every word asked before it was in went to the device voice, which an iPhone
    keeps silent when a timer asks; and a clip was fetched only when asked, up to three times over. Now `wordSrc(w)` says where a recording is without the list
    (`voice/n/` or `voice/w/`), clips are fetched whole and kept (`voiceGrab`), and `voiceReady(words or 'voice/…' addresses)` fetches ahead: `nextWords` calls
    it with the first 12 it hands out (`ahead: 0` for a door that draws a pool and keeps a few: call `voiceReady` on the few). **A new game that says words
    calls `voiceReady` on its next ones.** Measured in WebKit with 0.5 s a file: 0.75–0.8 s from the ask to the sound before, 0.25 s after.
    The Mock Bee does not say a speller's name in the device voice on an iPhone or iPad (it takes the speaker from the word after it).
  - **`sw.js` answers a `Range` request with that piece (206).** A media player there plays nothing when it asks for two bytes and gets the whole file.
  - **Look before a release that touches layout, a stage or a full-screen part:** `tools/webkit-shot.py` walks the games and the tabs in WebKitGTK and takes the window's own picture (the header says how to install it). WebKit's own snapshot call flattens layers and shows a cut game whole: do not use it.
- **THE READER'S PICTURES SHIP WITH THE APP** (stamp 20261225c): `reader-art/`, 397 WebP, 21.8 MB, written by `tools/art/reader-art.py` from the JPEG
  masters (in the "Book source" zips, not here). They came from the books repo's Pages site before, so that repo could not go private. The app names no part
  of that repo now (`tests/books-private.cjs`), and `tests/reader-art.cjs` walks all ~2,490 reader pages: every picture asked for is there, every file there is
  asked for. Openers and dividers are cut to the band the screen can show (kept around the same 30% point, so nothing on the screen moved; the card is 252 px
  wide on a 320 px phone, which is what sets KEEP). Room for them: `tools/` (9.5 MB) no longer ships to either site. Live size is ~234 MB of the 250 MB line.
- **The shelf opens in the app**: `openBooks` → `SB_READER.shelf()` (22 covers; the paper quiz is not one). `tools/books-pdf.cjs` makes the PDFs (it bakes the
  page's colour filter into the picture first: a CSS filter made one volume 140 MB).
- **`books/` was never in the deploy copy**, so the three chapter files the reader loads stayed as old as the day they were first put on gh-pages, and the
  live reader kept a line the owner had struck in October. Both deploys copy them by name now. An excluded folder with one live file in it is a stale file.

## The games' one look (24 Dec 2026) — READ FIRST before drawing anything in a game
Owner: "The graphics and UI of other games is not the best either", "Make the design modern but kid friendly. I love the work of the uprooters club
app" (= Bizzing Path). Every game wears it; the rules, words, pay, levels and routes did not change unless a line below says so.
- **One solid bright colour and one character a game.** `LOOKS` (saga2.js) names the character; `[data-look="<look>"]` (saga2.css, "THE LOOK")
  sets the colour and everything worked out from it, light and dusk. `SGUI.stage` reads the look from its `name` (`lookOf`) or `o.look`. The arcade's
  overlay wears the same through `ARC_LOOK` (app3.js): `.arc-play[data-look]`, `.arc-menu[data-look]`. A new game is one `LOOKS` row, one colour row in
  each mode and an `ARC_LOOK` row if it is an overlay. Never a second palette, border or shadow inside a game's own CSS.
- **The parts are the kit's**: `SGUI.exit` (the one X, 48px), `SGUI.prog(i, n, label)` (segments; a bar past 20), `.sg-st-n` (the number pill, right),
  `.sg-ans` (white answer blocks), `.sg-btn` (ONE dark button; `.alt` is the quieter one), `.sg-panel`, `.sg-key`, `SGUI.hero(look)`, `sg-end` +
  `.sg-score` + `.sg-pay` (a round's end: the score is the biggest thing on it). Colours are variables (`--g --gi --soft --block --btn --ok --bad …`), never a hex.
- **A game's picture on Explore IS the game**: `app-art/play/<card key>[-night].webp`, drawn by `tools/art/play-cards.cjs` from the look's own colour and
  character (no generated art, no words). Changing a look's colour or a character means running it again; `tests/play-pictures.cjs` reads the colour
  back out of all 22 and that every tile draws its own, day and dusk. `playCardPicture(card, big)`: `big` is the original Play page's wide card only.
- **An arcade round ends on ONE card.** `SGUI.result` is it: it saves the best the moment it is drawn (`SB_ARC_ROUND.end`; Play again used to lose it), prints
  what the round paid and offers the missed words for Review. app3's second card (`arcadeResult`) is deleted.
- **Honeycomb Run**: the next gate's flower wears a ring and arrows show the way (`GUIDE`: always on Easy, after 6 s / 12 s without a gate on Medium /
  Hard, never on Champ); gates carry their number; the bee flies faster and the moths keep
  their share of it (`CFG`: Easy by a third, Medium a fifth, Hard a tenth; Champ sits at arcade-geometry's 3.5 cells a second, a limit that stays); the comb is
  solid cells on a light floor by day.
- **Type Blaster**: every fourth glitch is golden and mends a lost shield (`f.gold`); a right word goes off in chips (`burst`, still under Calm). Its
  **combo is gone** (score = 50 + 10 a letter): the house has no run counters, and it had one.
- **A hub's odd last tile is a row** on a phone (picture beside the words), and a start page with one choice (`.arc-menu.solo`) puts its character first.
- **Every main button says Enter where there is a keyboard** (`.sg-kbd`, hidden on a coarse pointer): in Word Lore's `KB` and the Analogies' `goBtn`.
- **A child's first word in the Mock Bee comes soon** (`SOON`, `mbStart`): never more than two rivals before it. The phone hall shows the microphone
  while a rival spells; nothing is drawn where nobody is up. A Bee Hall's venue is the picture at the head of its lobby (`.mb-place`), not its ground.
- **A simulation draws the hall** (`tests/lib/kit-stub.cjs`): without `SGUI`, mockbee.js draws only the loader and three node tests read an empty page;
  one of them passed that way. `tests/lib/look.cjs` is the shared check of a stage's colour (it took the place of "the painted plate is the one drawn").
- **THE DAILY BEE NEVER SAYS ITS WORD WHILE IT IS BEING GUESSED** (owner, 25 Dec 2026: "in the daily bee dont say the word... its a guessing game"): no Hear
  button, no Slowly, nothing spoken when it opens. The end says it, once, and its card keeps a Hear button. Guard: `tests/daily-bee.cjs`.
- **The Daily Bee counts good days only when there is one** (`.db-good`, while playing); no-streaks reads that line with its clock on a Thursday.
- **Proved by breaking (15, each one file in a scratch root, every one watched to fail)**: the stage's colour one digit off and the honeycomb gone
  (analogy-stage) · the hall's picture at its near end (circuit-halls-board) · two ways out of a painted game (simple-layout) · the bar off
  centre (forge-game: the first plant was overridden by the look's own rule and passed; a planted fault owes proof that it took) · arrows one
  cell short, arrows at Champ, no best on the end card (arcade-honeycomb) · a golden glitch that mends nothing, a word worth more in a run
  (arcade-blaster) · a printed word asked, a rival's "years old" asked, a first word after eight rivals, always first, an empty hall
  (mockbee-sim). Three of those tests read their own folder, not `SB_ROOT`: run them from inside the root with
  `node --preserve-symlinks --preserve-symlinks-main tests/<name>.cjs`, or the break is never seen and "passes".
- **A hub's title keeps the tails of its letters** (padding under it: the box clips), its promise is `flex:none` (squeezed, it lost its second line), and
  a toast never covers a game's button (`loadFullLibrary` says "ready" only where no stage is up).
- **The plain Mock Bee never asks a word its own screen prints** (`MB_COPY` + `mbShown`, as Team Night's `TN_COPY`): a line added to its screens goes in there.

## Bee Simple — the five-tab layout's own notes (23 Dec 2026) — READ FIRST
Owner: "create a sub app within bizzing bee that is more simplistic but uses all of bee's resources without creating new
… it also simplifies the ui in terms of how kids learn spelling … then I can decide what to keep in current bizzing bee and
what to change with the new layout learned from bizzingpath"; then "Check the UI and see if text fits in the boxes",
"Ensure the fonts are good and well chosen", "Ensure there is a place to park assets that are critical, like the games and
library … find where they fit" and "swipe must be there".
The review site (`./deploy-internal.sh`, https://aayuvis.github.io/bizzing-bee-staging/) carries every build before bizzingbee.com does. Guard: **`tests/simple-layout.cjs`** (browser, ~5 min; `SKIP_FIT=1` leaves out the fit section and can never exit 0).
- **A second SHELL, not a second app.** `app3-simple.js` (boot-lazy `scrSimple`, its group is itself; nav `simple`;
  `#/simple[/learn|review|explore|me]`, `app.openSimple`). viewApp maps `home` to `simple` and draws `viewSimpleShell(content,
  celebrate)` in place of the family top bar (through `scrDraw('scrSimple', …)`; a wait while the
  file lands). Same household, child, words, clips, art, mastery, coins, Atlas — nothing was written for it.
- **Five tabs** (`SIMPLE_TABS`, core: Today · Learn · Review · Explore · Me) — a bar on a phone, a rail from 900px. **Any other nav
  (a drill, a stop, Today's ten, revisions) is drawn full screen with ONE close button** (`simpleBack` → the tab it left)
  and no tabs — Bizzing Path's lesson frame. Today's ten's own head and back pill step aside there (CSS only).
- **Every action is an existing opener**: `openToday` (today.js, scored exactly as Home's), `simpleGo` = the walk left half way, else
  `resumeDrill` if an Atlas drill was, else the next stop's walk; `simpleStop` → the stop's walk, or the Atlas's own
  `trailChk` (their locks hold; a locked cell opens nothing); `openRevisions`; `openSettings`; `setNav('parent')`. The road is
  read through `SB_TRAIL_FRONT` (honey course), never copied; the numbers are app3's (`weekProgress`, `homeDueWords`,
  `oneLevel`, `masteredCount`, `SB_TRAIL_STOPS`). **ONE honey button a screen** (Today: the swipe cards, then
  Today's ten, then the next stop, as each is done; on a first day the first stop; Learn's "now" stop; Review's Revise); counters say what is done, never totals.
- **Its tabs read no word record** (a due word is its key), so `scrSimple` is the second word-free group in app3-split's
  `wordless` list; simple-layout proves it by drawing all five tabs with `words-data.js` held back. **Its tab labels are in
  today.js `shownWords`** (`SIMPLE_TABS`) — a word the page prints is never drawn.
- **The look** (scoped `.sbs`, `data-sbs-look` light/dusk): solid blocks, no borders or shadows, radii 14–20, honey
  (`--s-acc`) for the one next step, labels in sentence case, nothing under 13px. Painted region art (`map-<act>.webp`) on the next-stop card and the regions.
- **A PLACE FOR EVERYTHING.** Explore holds the word search, My Feed, a tile for every Play card and a tile for every
  Library tool, the books and the Analogies; the painted map is on Learn, the Word Gym on Review, homework on Today while
  some is set (the full app's door is its top bar), avatars, medals and the Shop on Me. **Explore is drawn from
  `SB_PLAY_CARDS` and `LIB_DOORS`** (a row is now name, act, arg, its `app-art/lib-<x>.webp`, and 1 when its opener asks for
  the plan's `trainTools`): add a game or a tool there and it is parked. A new full-app TAB has no list to come from — the
  test walks `NAV_TABS()` and fails until it has a door. Every tap is the full app's own opener, so locks, gates and the
  PIN stand; a plan tile says "Family plan" quietly and the test holds the label to exactly the tiles that ask.
  `playCardPicture` / `playCardFace` moved to app3-shared.js (the Play tab draws the same cards).
- **While the simple layout is on, `explore` and the bare `games` hub ARE its Explore tab** (viewApp, beside the `home`
  mapping), so a game's own "‹ Play" lands there. Pills back to Home / Play / the Library are hidden inside the frame: the
  X already goes there. **saga2's `stageFit` reads `.sb-header-sticky,.sbs-fbar`** — without it every painted game's title
  and score sat under the close bar.
- **SWIPE** (app3's one touch handler, `[data-swipe]`): `simple` turns the tabs (`simpleSwipe`; ← → from a keyboard), and
  `SWIPE_DECK` turns a lesson's cards, the quotes (which carried `data-swipe` and never listened), sayings, vocabulary and
  trivia cards — **by pressing the deck's own Next / Back button**, so a swipe never does what a button cannot, in the
  full app too. Left = next. The flash cards keep their own four ways. A touch starting within 24px of the edge is the
  browser's Back. Nothing in a drill listens. A new deck: `data-swipe="<k>"`, a `SWIPE_DECK` row, `touch-action:pan-y`.
  **Two faults the test found in it.** (1) The end of a touch is heard on the NODE it began on (`e.target`), never on `root`: a
  render under the finger replaces that node, and a touch on a node that has left the page does not bubble — every swipe in
  the seconds after opening was lost while files landed (the flash cards had it too). (2) **A finger sliding right on a
  page that cannot scroll sideways is Chromium's own BACK on a touch screen**: it threw a child out of a word in Today's ten,
  3 of 3. `html:has(.sbs-focus){overscroll-behavior-x:none}` holds it inside the simple frame. **OPEN: the full app does the
  same** (Today's ten → Home, 3 of 3); not changed there, the owner's call.
- **THE FONTS: one family, three roles** (`--s-text`, `--s-display`, `--s-word`, all Hanken Grotesk): 900 set tight for
  titles and numbers, 400–800 for text, 700 with open spacing for a spelled word. Compared on the real screens with
  Baloo 2 and Fredoka: Hanken is the one variable file Bee ships (no fake bold), and a child meets one a, g and l
  everywhere. Sono stays for the miss panel's letter-by-letter rows (equal widths line the letters up). **The first cut
  hard-coded its faces and so ignored the easy-to-read font setting**; `:root[data-font="easy"] .sbs` wins now, and the
  test reads every text's face. `sbsFitWord` shrinks a long typed word to the box (30px, never under
  16 on the glass; below 20px it closes the letter gaps first).
- **TEXT THAT WOULD OVERFLOW GETS SMALLER; THE LAYOUT NEVER GIVES WAY** (owner: "if it overflows reduce font size"). `sbsFit`
  runs in the microtask after every render (before paint), when the font lands and on a resize: any label in `SBS_FIT`
  whose longest word is wider than its box steps down half a pixel at a time, never under 13px. A pill that sizes to its
  text (`.sbs-chip`, `.td-chip`) needs `max-width:100%` or it can never be seen to overflow. A new label class goes in
  `SBS_FIT`. Never answer an overflow with fewer columns or a broken word.
- **The shared miss panel's "You" / "Word" labels sit level with their letters** (app3 `missFeedbackHTML`, the full app
  too): the label rows were 1.45em of 11px, the letter rows 1.45em of ~20px. **A due word from the second word file** was
  asked all day with no meaning when the day was built before that file landed; today.js `fill` completes it.
- **TEXT FITS, MEASURED** (`fitCheck` in the test, 340 screens: 360 · 390 · 768 · 1024 · 1280, light and dusk, the easy font,
  and 360/390 with Large text, with both at once — `#root` zooms 1.28×, so a 360 phone lays out at 281px): each line inside the box it sits in (a fill, a
  border or a clip), no word broken across lines (a break at a hyphen or a dot is allowed), no two texts on top of each
  other, every box inside its box, no box clipping its text, no page wider than the screen, every control ≥44px. **A text
  range is as tall as the font's whole ascent and descent**, which a display face at line-height .9 runs past — so each
  line is clipped VERTICALLY to its nearest non-inline element (horizontally a range is exact); the unclipped measure flagged
  every big number on a correct page.
- **What the measure found** (all fixed at the cause): the next-stop card's button 100% wide plus margins, out of the card
  on a phone; Today's ten's head not hidden (its pageHead's inline `display:grid` beat the rule — `!important`); region
  names squeezed to 63px by a fixed 120px picture and a number column at Large text (the picture is a share of the card
  now, the number a label); the "now" stop's title 48px beside Start at 281px (Start wraps under it below 150px). **And two
  in the full app's Atlas stop page** (trail.js `unit` view), seen through the simple frame: its title sat in an `auto`
  grid column that grew to the whole title, so at 390 it ran off the banner and over the Map pill and the Tier chip (the
  title is an `h2.tr-stop-h` under the banner now — the scrim fades to the page at the bottom, so white text cannot move
  lower in it); and its step buttons (41px) and set buttons S1–S5 (43px) were under 44 (`min-height:44px`).
- **THE LEARNING JOURNEY IS REWIRED, NOT RETIRED** (owner, 23 Dec: "ensure it's very intuitive for kids and easy to interact with
  and interesting and sticky", then "Rewire not retire"). The Atlas's stops, order, words, locks, 70% gate and coins are
  unchanged; what changed is how a child moves through one. Guard: **`tests/simple-walk.cjs`** (browser, ~3 min; `ONLY=<part>` for a proof;
  23 breaks, `walk` names in its header).
  - **Learn is a painted road** (app3-simple.js `sbsLearn`): one region's stops as honey cells on its own map, a gold path as far as
    the child has walked, their avatar standing on the next stop with the one honey button (Start / Carry on). A locked cell opens
    nothing. Names go through `stopName` (app3-shared.js: no bracketed note, hyphens that never end a line). The road shows a long one short
    (`sbsRoadName`: "Medical Suffixes", "neuro- / cardio- / osteo- …"); the walk opens with all of it.
    **The cells are small and each shows its subject** (owner, 24 Dec: "Make the hexagons smaller and more interesting"): 56px, seven in view
    on a phone. Guard: **`tests/learn-road.cjs`** (19 breaks in its header; `ONLY=` never exits 0).
    - A stop's mark comes from its title by rule (`sbsGlyph`: -tion, ph, graph); `SBS_G` holds the exceptions (letters, `*icon`, or `*M…` for a
      path). A new stop whose title names no letters needs an `SBS_G` entry, and a drawn one a line in the test's `MEANS`.
    - The state is always a badge (tick, play, lock, the next stop's letters), never colour alone; the region's colour is on the rims only.
    - Letters are sized by the variable `--g`, never an inline font-size (`sbsFit` wipes those). `SBS_STEP` / `SBS_NOW` set the rows AND the path:
      never type a row height in the CSS. In a test, the next stop's name is `.sbs-now .sbs-name b` (its letters tag comes first).
  - **One tap is INSIDE the stop: THE WALK** (app3-walk.js, boot-lazy `scrWalk`, nav `walk`, `#/walk`). No menu of steps. Ten words in
    about five minutes, one thing a screen: a scene of the stop's own explainer (its picture, its recorded narrator) · look at a word,
    hide it, BUILD it from pieces · pick its missing letters · tap the word you hear · hear it and TYPE it, never on the screen
    after it was met · a missed word once more at the end. Then the comb is full and the next stop is one tap away.
  - **Only the first typed try is evidence**, scored as Today's ten scores one; building, picking and the second look write
    nothing and pay nothing. The end goes through `SB_TRAIL_PRACTICED(…, quiet)`, so a stop walked here is walked in the full app.
    `window.SB_TRAIL_WALK` (trail.js) is the only way the walk reads or writes a stop, and `SB_NEXT_STEP()` the only way the road or
    the walk learns which stop is next (home-continue fails on a second reader).
  - **The record is `c.walk`** (per child, no store step): an unfinished walk is carried on for 14 days; a second go at a stop
    not yet opened is the same ten words, the slipped ones first, no scenes.
  - **A lesson can always be done again** (owner, 24 Dec 2026: "there must just be a way for the kids to go back to the stop and do the lesson
    again"). A walked stop on the road says "Lesson again" and opens with every scene ("Skip to the words" on the first, `W.read`); "Lesson" in
    the frame's bar plays the scenes over the screen a child is on and comes back to that very screen (`W.les`: `wkStep` answers the scene while
    it is set, and `wkOn` / `wkSoon` stand still); the end has "The lesson again". A replay writes nothing. The bar's door is away while a word is
    typed, while a right answer moves on, and while the word is "lesson"; its place is kept. Never plan a stop's walk without its scenes again
    (`P.read && P.set > 0` did, and a child who came back found "just exercises no lessons").
  - **`WK_T` holds every line the typing screen prints** (the comb's label too) and a word among them is never asked; the test offers
    them all to the draw first. **`WK_RUDE` + `wkTileOk`**: a wrong choice or a lone tile is READ by a child. The test screens
    all 17,335 (word, stop) pairs any set or tier can bring with miss-screen.cjs: hospice offered "hospiss", raccoon a "coon" tile.
  - **A hash that is not stirred at the end is not a shuffle**: seeds differing in their last letter came out in order, and the
    right choice sat in the middle half the time. `wkHash` has a finaliser; the test wants each place at 29% or more.
  - **Pieces are syllables** (`wkBeats`: mis·take, won·der·ful; `WK_EX` for what no rule sees), at most five.
  - **A checkpoint (and a stop's quiz) is trail.js `viewQuiz` in the walk's clothes**: classes `.tq-*` added there, dressed only under
    `.sbs`; in the simple layout its way out is `simpleBack`. The full app's quiz looks as it did.
  - "More at this stop" opens the Atlas's own stop page (chapter, cards, sets, quiz). The explainer's letters and part labels are
    13px at least now (app3 `aTile`, `renderStage`), in the full app too.
  - `tests/lib/fit.cjs` is the one text measure for both simple tests.
- **PICTURES HOLD STILL WHILE A CHILD SCROLLS** (owner, 23 Dec: "When I scroll the photos glitch"). Two faults, both measured on
  a phone: every background file that landed redrew the whole page with the SAME HTML (19 times in 16 s of scrolling, every
  picture thrown away each time), and Learn's painting was sized in `dvh`, so it swelled 16% as the address bar slid away.
  `render()` now skips a SOFT redraw (`SB_RENDER_SOFT`) whose HTML is what is already drawn (the mascot's `bcN` clip-path number
  is left out of the comparison); a redraw the child caused always draws. boot-lazy counts page scrolling as "busy". A tab's
  below-the-fold pictures are asked for 400 ms after it opens (`sbsWarm`; not on a data-saver line). In this layout: never size a
  picture in dvh or svh, never put `decoding="async"` on one. The render guard helps the full app too. Guard: `tests/scroll-steady.cjs`.
- **PICTURES ARRIVE** (owner, 24 Dec, their iPhone's front page: "Images not loading"). Guard: **`tests/pictures-arrive.cjs`** (browser, ~25 s; 15 breaks and
  the reason for every line in its header; `ONLY=<part>` never exits 0). What cut the request on the phone is not known (it was Safari; the tests are Chromium): the fix
  covers every way a request could be made to fail here. Nothing ever asked a second time, and since `render()` skips a soft redraw with the same HTML, **nothing heals
  by accident any more: whatever can fail must retry itself.**
  - **One listener block in index.html serves every `<img>`** (`?again=n`: 0.4, 2.5 and 9 s, counted per address, then once more when the phone is online or the tab is back).
    Never write retry code for one picture. A picture's own `onerror` hears only the last failure; `img[data-lost]` is the clean empty frame while it waits.
  - **sw.js: the cache is a convenience, never a condition.** `look()` / `soon()` / `keep()` / `net()`; never a bare `caches.open` in the path of an answer.
  - Not covered: CSS backgrounds and the canvas games' sprites (the worker's one second try only). In a test, a promise inside `until()` is true at once.
- **MY LISTS** (owner, 23 Dec: "If I want to go on my own journey to create and practice a word list where do I do that?", then "Add
  the my list button on learn tab"). Guard: **`tests/my-lists.cjs`** (browser, ~2.5 min; `ONLY=<part>` for a proof; its breaks are in its header).
  - **The door is beside "Learn"** (`sbsLearnHead`, a sticky row: Learn opens at the stop the child stands on, so a button at the top of
    the page would be scrolled away). The screen is app3-lists.js (boot-lazy `scrLists`, nav `mylists`, `#/mylists`): a form (name + words),
    the shelf, and Pick from Bee's words (the List Builder; `state.mlBld` sends its X and its new list back here).
  - **ONE reader and ONE saver, in app3-shared.js**: `ownRead(text, c)` → `{ws, no, cut}` and `ownSave(c, key, name, ws)`; the Word Gym's
    paste box uses them too. **A pasted list used to live in memory only and was gone the next day**; it is kept where the Builder keeps its
    lists, `c.builtLists[key] = {label, ws, own, at, t}` (`t` = the list's own practice, word → [times right, last right, day]). A child
    whose record still names the old `custom` list goes back to the journey (`ensureLists`).
  - **kid-safe's strike list is about what BEE may ask, not what a child may bring**: `OWN_OK` lets Thomas, Anthony, "come" and "won" in; `OWN_RUDE`
    holds the rude words the corpus never had (kid-safe cannot know a word nobody listed). What is left out is NAMED on the form.
  - **The corpus is not a dictionary of English**: it has no "their", "because", "would've" … so "not in Bee's words" is not "misspelled".
    `OWN_REAL` (read off the 12,000 commonest words) is never flagged, `OWN_FIX` holds slips no `m` records, and a capitalised word is a name.
    Bee's data even records "their" as a misspelling of "there": a slip is offered only for a word that is not itself a word.
  - **A LIST IS A PATH OF TWO THINGS** (owner, 24 Dec: "In my list there should be only two things. 10 word cards at a time to practice in swipe fashion and a
    spelling test of the 10 word. Then at 50 words mark a test of 50 again and at the end of the list a full mock spelling bee style test"). `ownPath(c, key)`
    (app3-shared.js) is the ONLY place that decides what is next: ten cards → test of ten → … → test of 50 at every 50 → the bee. The record is `L.p`, written word by
    word and never as a position, so an edited list repeats and skips nothing. Edit, the words and Remove sit behind Edit.
    - **Cards** are `state.wkCards` on nav `walk` (`#/walk/cards`); they borrow the swipe hand through `SB_SWIPE.lend({on, can, turn, hear})`. Never read `c.swipe` there.
    - **A test** is `state.wkAsk = 'list:<key>|<part>'` (`t0…` a ten, `f0…` a fifty, `m` the missed ones), typed steps only. The half-done one is `c.lwalk`, and waits on its
      own list as `L.w` while another list's is open. `~due` lists (Review) still use `wkBuildList`.
    - **The bee** is `app.mbOpen({ list: { key, label, words(), done(result) } })`: every word the child is asked is the list's, slipped ones first, and no rival is given
      one. It moves neither the Mock Bee's level nor its record. **The podium pays from ten words up** (a one-word list paid ten coins a go). A line added to its
      screens goes in `LIST_COPY` (mockbee.js). `MB_ONLY=LIST` (and `MB_SRC=<copy>` for a break) runs its part of mockbee-sim in seconds.
    - Known: a reload in the middle of the list's bee lands on the ordinary Mock Bee lobby; the list still says the bee is next.
  - A word Bee has a card for is scored as anywhere; **one it has not (`x.n`) writes nothing to `mast` / `missed` (the cloud's keys) and pays once.**
  - **The words cannot be chosen around the screen here, so the screen steps aside**: `wkT(k)` gives the other label (`WK_ALT`) when the
    asked word is in the first, the X says "Exit". The test walks a list made of every word those screens print. **Found by it, in a stop's walk
    too: the last word's toast ("Stage up in … Journey") was still up when its word was asked** — `viewWalk` clears it (`wkHas`).
  - **`SB_HOM` has no row for "there / their", "to / too", "your / you're"** (no bee asks them): `OWN_TWIN` + `ownTwins()`. Without it "tap the word you hear"
    offered both; a word with no meaning says "Sounds like there and they're, but spelled another way".
  - Sixteen functions nothing called left app3.js to pay for the wiring (first-load JS had reached its 377 KB ceiling; 376 now).
- **THE TWO WAYS IN** (found by opening the review link as the owner would): `?demo#/simple` opens the layout at once with the
  sample speller — her label is one line across the whole width (`.sbs>.sb-demo-bar`, `grid-column:1/-1`: left to the desktop
  grid it took the rail's column and squeezed the page). `#/simple` on a device with no speller is remembered (family-shell
  `boot`), so setup, the first word (`fw-*` classes, no X: it owns the screen) and "Start your first lesson" (`goStep` → the
  walk) all stay in this layout. Proof runs: `ONLY=ways node tests/simple-layout.cjs`. **Open the link as a new device before
  handing it over**: every earlier check had a child already on the device.
- **SWIPE CARDS OPEN TODAY** (owner, 23 Dec: "Don't bring kudos and bee day countdown … swipe cards are needed as so are themes … I can add
  the word of the hour in the swipes"). app3-swipe.js (boot-lazy `scrSwipe`, nav `swipe`, `#/swipe`). Guard: **`tests/swipe-cards.cjs`** (browser;
  `ONLY=<part>`).
  - **A round is twelve and then it ends**; four rounds a day; the pile on Today says "6 of 12" when left half way. A thing to read, a
    word to spell, a question, in turn; the word of the hour opens the day's first round. Four ways to move, each with a button and a key.
  - **Nothing was written for it.** Cards are My Feed's own (`SB_FEED.hand` ranks them for this child, `.shown` marks them seen, `.pay` pays
    one); a spelling card's wrong letters are the walk's (`SB_WALK.gap`), so a wrong spelling is never a word or rude.
  - **Choosing is not spelling**: no card writes `mast` or `missed`. A right answer pays one `answer` coin once a card; a missed word is dealt
    again after 3 days (`c.swipe.miss`). A word asked on a card is printed on no other card of its round (`busy` in `swWords`).
  - **A card never scrolls and never cuts**: `swFit` closes the gaps (`sw-tight`, `sw-snug`), drops the picture (`sw-noart`), then steps the
    letters down (never under 14px; 13 on a source line).
  - **A round is a draw, so a round is not a test of the deck** (23 Dec, the launch's own full run): two rounds a screen passed for days, then the day's deal held a
    four-answer question 8px too tall at 360×640 with Large text and the easy font. `ONLY=every` draws EVERY card the feed could deal and 3,000 spelling cards, asked, right and
    wrong, at three tight screens: 1,111 faces did not fit there and 15,649 on a phone held sideways. `sw-last` closes the last gaps, `sw-thin` a long word in half a card (both
    halves always the same size), a sideways phone gets a wide card with its answers two by two. **A new kind of card is measured there, not in a round.**
  - **A question stands alone** (`swFitsQ`): "this chapter's family" (five of the feed's quizzes) asked about a page that was not there.
- **THE WORLDS COLOUR IT** (the picker on Me; `simpleWorld` wears an owned one, opens the Shop for the rest). `sbsPalette(world, look)` works
  every colour out from the world's own two in `THEMES`: a new world needs nothing here. **Honey stays for the bee's own world.** Pictures of the
  world (`app-art/wt/`) are on the picker and nowhere else: a strip of one lay over Today until 24 Dec 2026 (owner: "What is the stupid half earth
  banner on top?"), a 480px thumbnail stretched over an iPad that said nothing and pushed the day down. **A picture on Today belongs to something she can start.** `--s-hi` / `--s-accd` are the colours that may be TEXT;
  `--s-acc` is a surface. Guard: **`tests/simple-worlds.cjs`** (contrast of every pair, eight worlds × two looks, as the page resolves it). The honey
  look's own green was 4.38 to 1 on a card and is darker now.
- **REVIEW HAS TWO PILLS** (owner: "an advanced coach but that is a separate pill in revise"): **Words** and **Coach**. Guard: **`tests/simple-review.cjs`**
  (`ONLY=<part>`).
  - **Revise and Quick check start the words at once**, through the walk's own list door (`~due`, `~check` in app3-walk.js `wkDueList`; `#/walk/due`): there is
    no list of words to open first. A quick check asks words that were right before and whose gap is over: right opens the next gap.
  - **Coach is app3-simcoach.js** (`window.SB_SIMCOACH`): the child's own patterns (`missTraps`), their miss beside the word, the pattern's
    trick (the Word Gym's, `SB_COACH_KIT`), its lesson, and "Beat it" (`~trap-<k>`). **`wkTrap` draws "Beat it" from the child's own band**: `trapWords` fills
    up from the easiest word of the road, and offered "rev, art, cap" as Latin practice.
- **SEARCH IS ON EVERY TAB** (`sbsFind`; the header search's own finders, `headerSuggest` / `openPlace`). It asks once for `words1`, `trail` and `concepts`.
  **Never call `lazyNeed(x, render)` bare in a view**: it calls back at once when `x` is in, and the page redraws for ever (it hung so when
  first written). "Words by theme" is a door on Learn; My page and Help are rows on Me; the bought frame, name plate and background are on
  Me's card.
- **A lazy screen may use another's only through its export**: `SB_SIMPLE`, `SB_COACH_KIT`, `SB_SIMCOACH`, `SB_WALK`, `SB_SWIPE` (app3-split holds it; add to an
  export, never to the guard).
- **Left out on purpose (owner)**: kudos and the bee-day countdown. Not carried over either: Home's tip and quote.

## The commonest cards are rewritten in our own words (20 Dec 2026, the word audit) — READ FIRST
Owner: "yes" to rewriting bands 1–4's meanings and sentences after the sweep; "We cannot copy merriam Webster but can get
as close as we can without triggering copyright claiming". Record **`tools/word-review/REWRITE.md`**; guide
**`WRITE-GUIDE.md`**. Guard: **`tests/rewrite-cards.cjs`** (@check, node; ten breaks in its header).
- **Bands 1–4 are applied** (band 1 on 20 Dec, bands 2–4 on 21 Dec 2026): **20,413 cards** (of 21,483 read) carry a fresh
  meaning and sentence for the MAIN sense, written together, read by a second reader and a dominant-sense reader, then
  scanned against the old card (a meaning that kept the old gloss, a sentence that was a WordNet or stock dictionary
  example → written fresh; band 1 got the same scan after). 962 kept (104 of them flagged) and 108 held back keep their
  served card; the lists, by band, are in REWRITE.md. The band is the word's own `y`, never the batch it was written in.
- **apply-rewrite.cjs indexes by word** (qc-corpus-fixes.json's sections, the theme ledger's rows): a scan per card took
  9 minutes over 20,000 cards and now ~1 s; the change list was compared with the old applier's, identical.
- **A word on the stigma list never gets a sentence back** (freaks, looney, crippling, handicapped …: stigma.cjs), and a
  capitalised place keeps its card for the names pass (Nepal: data-lint §1b). The node suite caught both after the first
  apply; they are held back, never a test changed. gloss-clean's pins moved from comfortable/verily (rewritten) to
  anorak/stolid (still the cleaner's work), and it reads `SB_ROOT` now (it loaded the live tree, so a break could not fail it).
- **`tools/word-review/rewrite.tsv`** (`word ps d s themes why`) → **`node tools/word-review/apply-rewrite.cjs`** (`--dry`
  first; idempotent) writes the shards, the boot sentence, qc-corpus-fixes.json (`definitions` + `sentences`, for a
  regeneration), the safe-ledger row and the theme-ledger row. Then `theme-tags` → wordband → curriculum → feed →
  placement → **`tools/circuit/build-cases.cjs`** (the case data carries meanings; circuit-cases-data fails without it)
  → `theme-tags --check`. **Never hand-edit a rewritten card in a shard.** It refuses cards.tsv and words-patch DEF/SENT
  words.
- **The theme ledger is keyed by (word, dhash), never by word**: a word may have one row per served definition (perch,
  vale, gouache, numinous, bruxism, collywobbles). The first applier kept one row a word and theme-tags then found four
  unreviewed tags; the applier and the guard both key by the pair now.
- **A card's meaning has the shape of its part of speech** (D3: no verb, adjective or adverb opening "a/an/the", no noun
  opening "to") **and never opens "is …"** (gloss-clean; SB_GLOSS_OK accepts it). The guard holds both.
- **The word of the hour's inflection test reads the part of speech too** (app3 `wohInfl`, mirrored in word-band): a
  rewritten plural has its own words ("leaders of governments"), so "same meaning as its base" no longer found it and
  premiers came back into a pool. Now a noun/verb ending -s, or a verb ending -ed/-ing, whose base is a corpus word, is an
  inflection (~10,700 words; news and politics are caught too — the hour only loses candidates). The old rule fails
  word-band on the new data.
- **A recorded misspelling is SHOWN to a child** ("Often misspelled …" on the word and drill cards; Spot the Error's wrong
  word; the Word Doctor's patient) and kid-safe never screened it: country, pawn(s), spas, wonk, kicked, rapper, cox, pub
  carried obscenities, slurs or sexual words, and the library 113 more. **`tools/word-review/misspell-fixes.tsv`** (`word
  was now why`, 122 rows) → **`node tools/word-review/apply-misspell.cjs`** (`--dry` first; idempotent) writes every store
  with `m` (both served shards, words-full.js, words-hard.js, nsf-vocab26-data.js; word-stores) → `node
  tools/library-chunks.cjs`. A replacement is another misspelling, never empty, so trickAnal's +7 and the curriculum
  stand. Screen: `tools/word-review/miss-screen.cjs`; guard **`tests/misspell-safe.cjs`** (@check, node; six breaks). **Never
  hand-edit an `m`**: add a row. The other `m` faults (a real word or variant as the "misspelling", notes, Cyrillic) are
  listed in REWRITE.md for a later pass.
- **For the owner**: the remove/name/faith lists and the RESPELLING LIST (a respelling naming a heteronym's rarer sense;
  no new voice) are in REWRITE.md.
- **The Merriam-Webster sample (22 Dec 2026, owner: "Run MW sample")**: 100 live cards against every sense and example on
  their MW pages (kept in the scratchpad only, never in the repo). Sentences clean (≤3 shared words, all collocations);
  **26 meanings shared MW's frame and were rewritten** (slice had 7 words verbatim), each re-compared after (≤2 shared
  words). About one plain card in five converges on a dictionary frame; only MW's licensed API can check every card. A
  rewritten meaning is a `rewrite.tsv` row, never a shard edit; compare it with the page again before applying.

## Every sentence a child hears was read (20 Dec 2026, the word audit) — READ FIRST
Owner: the audit found unsafe example sentences (limply: a body hanging from a tree; gave: a black eye) and the sweep came
first. Record: **`tools/word-review/SAFE.md`**; guide `SAFE-GUIDE.md`. Guard: **`tests/safe-sentences.cjs`** (@check, node;
seven breaks in its header).
- **A keyword screen is not a sweep**: `safe-screen.cjs` flagged 6,877 of 45,075, and of 1,500 it did NOT flag, 33 (2.2%)
  still needed rewriting. So all 45,075 served sentences were read; the 1,482 rewrites and drops were read again; the 770
  OK sentences naming a faith, a people or the supernatural were read a third time. 1,496 rewritten, 27 dropped (the card
  keeps its meaning), 43,552 kept.
- **`tools/word-review/safe-ledger.tsv`** has one row per served sentence (`word TAB shash TAB OK`; shash = first 10 hex of
  the sha1 of the EXACT sentence). **A sentence added or changed by any tool, regeneration or hand edit fails the test
  until a person reads it and writes its row** — never write a row for a sentence nobody read. The test names the
  screen's groups beside an unread sentence to say where to look first.
- **`tools/word-review/sentences.tsv`** (`word TAB sentence|- TAB why`) → **`node tools/word-review/apply-sentences.cjs`**
  (`--dry` first; idempotent) writes words-data.js / words-data-2.js (word-stores), the boot sentence in words-data-s.js
  (boot order), words-extra.js, and one `sentences` / `sentencesDeleted` row in qc-corpus-fixes.json. It refuses
  cards.tsv words and words-patch's SENT table. Then `node tools/build-feed.cjs` (the feed carries sentences).
  **Never hand-edit a sentence in a shard: change its sentences.tsv row, re-run, and write its ledger row.**
- **For the owner**: harijan (sentence dropped; NAME row on `restored`), untouchable (card shows the caste sense; sentence
  dropped), papoose, pharisee / pharisees / idolater (cards are the insult sense; sentences dropped), lover / lovers / jilt
  (no sentence now). Meanings with a slur or a verdict in them (bahuvrihi, geophagy, chopstick, tussah, tribe, shaman,
  voodoo, mosque "a Muslim temple" …) are listed in SAFE.md for the bands 1–4 rewrite, which rewrites meaning and
  sentence together.

- **Found by the sweep's full run: the broken storage link is a file:// thing.** levels.cjs failed "0 kept, sv 12" (1 run in
  3 alone; nothing in the sweep touched it). Measured: a fresh persistent profile's first page broke its link 7 of 24
  boots under file:// and 0 of 12 over http (tests/lib/serve.cjs). levels.cjs is served over http now, with hive-minutes'
  `storageLinked` retry for what is left; 15 of 15 green, and a store that drops `levels` still fails it. Twelve other
  tests reload over file:// (aurora-refund, backup-restore, daily-bee, drill-resume, family-topbar, first-run,
  homework, medals, pin-mandatory, store-seam, trust-v2, wallet-coins) — the same cure, when one flakes.
  **All seven that still had it were cured together on 25 Dec 2026** (daily-bee's solver came back a coin short in a full run): aurora-refund,
  daily-bee, drill-resume, first-run, homework, medals and wallet-coins open through `linkedProfile` (tests/lib/wait.cjs): on disk, over http,
  the link checked before anything is counted. 21 of 21 green. A NEW test that reloads and reads storage back opens that way.
  **hive-activity took it on 22 Dec 2026** (the MW sample's second full run read "4 → 0", reloadSettled's note naming the
  broken link; 8 of 8 green alone on file:// before, so 1 boot in many under the suite's load): served over http, the link
  checked after the first boot with up to three fresh profiles, the seed skipping the probe's page, and it reads
  `SB_ROOT`. 8 of 8 green after with no note; a snapshot never saved (a reload counts all four milestones again) fails it
  "4 → 8", a band milestone on every render fails three checks.
  **gp-play's draw-range check took the third run's red (22 Dec 2026)**: "at 51fps the draw range is 70" — a CORRECT race.
  saga2.js §2.9 is a latch (100 → 70 under 50fps, back only above 58) and the check read the last frame alone, wanting
  100 from 50 up; alone it failed 1 run in 4. It reads every frame now, of a 4× throttled leg (the range must fall) and
  a free leg at 800×500 (it climbs back through the band and past 58): never falling, rising at 50 and never rising each
  fail it. **A check on an adaptive setting reads the rule's hysteresis, not one frame.**
- **Found by the misspelling fix's full runs (20–21 Dec 2026), both fixed at the cause, never a ceiling:**
  - **mockbee-stage, desktop turn, flat 6.8%** (deterministic): band 1 gave "acts" a short meaning, and the dark answers box
    under the blurred control row went one flat colour. The box wears the stage's own grain now (`--mb-grain` on
    `.sb-stage.mb-stage`, used by its `::before` and `.mb-answers`); 4.7%, 2 of 2.
  - **circuit-halls-board, desktop "a call fits"** (1 run in the suite, green alone): **Team Night drew a word its own
    screen printed** — "team" under "Team Night", old beside "Old English", steady, listen (a probe: 5 in 2,000 calls, one a
    FIRST call). The night's seed is the clock, so it was rare and real. mockbee.js `TN_COPY` (every line the night's
    screens and announcer print) + `tnShown(g)` (that copy, the call names, chairs, help, bots, Ravenmere) → `g.shown`,
    and `teamWord`'s `fit` refuses those words (0 in 2,000 after). team-night-walk's LEAK now searches the whole stage, and
    **BAIT** offers a fresh night every word the walked nights printed, first (two breaks in its header). Today's ten's
    rule again: **a drill whose screen has words owes the check.** A line added to the night's screens goes in `TN_COPY`.

## Theme Journeys hold words that were READ (19 Dec 2026) — READ FIRST
Owner: "Human Body and Medicine … had words like Eric … and analogy in this theme … please check all words and their theme
classification". Guard: **`tests/theme-tags.cjs`** (@check, node, ~1 s; four breaks in its header).
- **The subject tags were a keyword tagger's guesses**: fewer than half of the 99,158 (word, subject theme) pairs even matched
  the theme's own keyword. Every candidate pair over the served corpus — 44,851 words — was READ against
  `tools/theme-review/GUIDE.md` (keep only when the word's MAIN meaning, as the card shows it, fits; gated themes hold the
  disease/drug/weapon words; a living faith's figures are religion, never myth). 27,016 pairs kept (27%): Human Body
  4,060 → 1,347, Time 7,735 → 391, Kinship 3,549 → 273, Colours 2,782 → 227. Then the easiest words of every theme (what
  a theme page shows first) were audited by hand.
- **The verdicts are `tools/theme-review/ledger.tsv`** (`word TAB dhash TAB kept`; dhash = the first 10 hex of the sha1 of
  the definition the PAGE serves, after words-patch). **`node tools/theme-tags.cjs`** writes them into words-data.js,
  words-data-2.js (word-stores, round-trip safe) and words-extra.js (a literal, one record a line); `--check` changes
  nothing. Non-subject tags (origins, eponyms, championship) are untouched. **Never hand-edit a subject tag in a shard:
  change the ledger row and re-run.** A served word with a subject tag the ledger never read, or a ledger row whose
  definition changed, fails the test — read the word, write its row.
- **A subject theme reads the served corpus only** (app3 `themeWords`): the 130k library's records still carry the old
  tagger's guesses, so a theme never deepens into it once it loads. Origin and eponym themes (`ore` / `tag`) still do.
- Open: recall — words that belong but were never candidates (asbestos, artichoke, kebab, sprain, tachycardia…) are not
  added yet; that is an additions pass, read the same way.

## Names that look like words are out (19 Dec 2026, the word audit) — READ FIRST
Owner: "check the 40k word list for all tags … thorough review". The audit is `tools/word-review/REPORT.md`; this is its
step 3. Guard: **`tests/data-lint.cjs` §1c** (@check, node; four breaks in its comment).
- **data-lint's capital check could not see a name stored in lower case** (`saturn`, `micronesia`, `weimaraner`,
  `russia`). Every candidate (3,197) was READ into **`tools/word-review/names.tsv`** (`word TAB verdict TAB note TAB
  signals`): NAME leaves · TAXON stays (the 5 Sep restore: a bee asks genus, family and order names) · CALENDAR stays
  · WORD stays · FIXDEF stays for the writing pass (its meaning or sentence uses the name sense).
- **`node tools/strike-names.cjs`** (`--dry` first; idempotent) applied the NAME rows: 1,382 records out of
  words-data.js / words-data-2.js (word-stores) and words-extra.js, their boot sentences in words-data-s.js, their
  Atlas stop-pool tokens in trail-map-data.js, their theme-ledger rows, and one `removed` row each in
  qc-corpus-fixes.json (`proper noun: … (word audit, 19 Dec 2026 …)`) so a regeneration re-applies it. The 130k library
  is untouched (the dictionary still defines a name). A NAME row on `restored` (gus, thos, harijan) waits for the owner.
- **Two classes were kept because an earlier test pins them, not loosened around**: the days and months (`CALENDAR`,
  19 rows): data-lint keeps "wednesday", and striking only the lower-case ones would have left January but not february;
  and mongol / mongols (`WORD`): tests/stigma.cjs keeps the people's name as a word a game may ask, apart from the slur.
- **qc-corpus-fixes.json has NO trailing newline**: it round-trips through `JSON.stringify(x, null, 1)` exactly, and a
  tool that edits it must check that first and write it the same way (strike-names refuses otherwise).
- **After a corpus change, rebuild in this order**: `tools/wordband/build.cjs` → `build-curriculum` → `build-feed` →
  `build-placement`, then `theme-tags --check`. The feed and the curriculum read the word bands, so a feed built before
  the bands carries stale ones (word-band fails "every card about a word carries its word's band"). wordband/build.cjs
  could not run as a script until this pass (it read `module.exports.stamp` before setting it).

## Every word's band follows three rules (19 Dec 2026, the word audit) — READ FIRST
Owner: "While at it check banding for all words", then **"Words should be in their bands irrespective of their status and
singular or plural"** — which WITHDREW the same morning's "simple s one band above the base, complex plurals two"
(applied in a5cabd64b, undone the same day). Rules: **`tools/word-review/BANDS.md`** (with what was tried and why it went).
Guard: **`tests/band-rules.cjs`** (@check, node; six breaks in its header).
- A record's `y` is its band (1 commonest … 9 rarest): placement, the curriculum and the journey's stages read it. **What a level asks is the word's STEP, not this**
  ("Six steps of word difficulty", above). **R1** an integer 1–9 on every served record. **R2** within two bands
  of its frequency band (wordfreq 3.1.1, CC BY-SA 4.0, scaled to the corpus's own band sizes): every word further off —
  plurals included — and every plural's base two off was READ into **`tools/word-review/freq-bands.tsv`** (FREQ / SET /
  KEEP / NAME; 2,119 rows; 1,301 bands commoner, 305 rarer — the only bands the audit changed). **R3 a plural is banded
  as any word, at its own band**, never its base's plus a step: **`tools/word-review/plural-bands.tsv`** records every
  served -s form of a served base (PLURAL / OWN — news, species, scissors, trousers — / NOT) and the band it had (`was`).
- **Never put a plural's band on its base's.** `y` is frequency, and the age-band formula already adds a morphology term
  for the ending: a step on `y` counts it twice (children, teeth, feet, men went to ages 10–12) and copies every wrong base
  into its plural. A floor ("never commoner than its base") was measured too and is wrong wherever the plural is the
  commoner word (fumes, tonnes, shenanigans, throes) — 979 plurals raised.
- **`node tools/word-review/apply-bands.cjs`** (`--dry` first; idempotent) writes both into words-data.js, words-data-2.js
  (word-stores) and words-extra.js (literal): R2's rows, then each plural-bands row with no frequency row back to its
  `was`. Then the usual rebuild order (wordband → curriculum → feed → placement → theme-tags --check). **Never hand-edit a
  band in a shard**: change the ledger row and re-run. A new -s form needs no row (R2 bands it like any word).
- **The word of the hour never shows an inflection** (owner, 19 Dec): a plural, he/she form, past tense or -ing form
  whose card is its base's ("premiers" with "premier"'s meaning) is out of every pool — app3 `wohInfl`, the word door's
  lemma test, inside the `_pinned … // Quote of the hour` slice that word-band and struck-words run in a vm. word-band's
  hour check holds the band rule over every WHOLE pool: its old "the audit's six are never drawn, at any band" clause
  passed only because the 1,000 sampled hours missed premiers (band 2) and microbial (band 3), both in their pools.
- **Two tests the re-banding turned red were measuring luck, and both were fixed at the cause** (never a ceiling): Mock
  Bee's written round cut INSIDE a tie by the seeded tie-break, so a perfect paper among perfect ones could sit down — the
  cut now never splits a tie (mockbee.js `endWritten`; mockbee-sim reads every marked board, and fails on the pre-audit
  data too, where "first place" passed by the draw); and placement's scattered-noise check sampled 1,080 runs against a
  ceiling its own error was twice the margin of — 54,000 now, the same 1%, and a really worse engine fails it.
- Not touched: the 130k library (its records keep their old `y`), past tenses and -ing forms.
- **The 64 cards that showed a rare sense show the word children know** (owner, 19 Dec: "add the common meaning and
  reclassify in bands"): settle was "a bench", lettuce "money", collect a church prayer, torpedo a hired gunman.
  **`tools/word-review/cards.tsv`** (word, ps, d, s, subject themes) → **`node tools/word-review/apply-cards.cjs`**
  (`--dry` first; idempotent) writes the shards (word-stores), the boot sentence (words-data-s.js, inserted in boot
  order — boot-lazy merges in order in a 64-record window), one `definitions` + `sentences` row each in
  qc-corpus-fixes.json, and the theme ledger row; then theme-tags → apply-bands → the rebuild order. Guard:
  **`tests/card-fixes.cjs`** (@check, node; six breaks in its header). Their bands were already the common word's;
  embryo moved 5 → 4 with its card. **Never hand-edit one of these cards in a shard: change its cards.tsv row.**
  `tools/feed-corpus.cjs` `load(root)` now takes a tree to load, so a data test can be broken in a scratch root.
- **For the owner**: argentine, chile and china (cards that define the country) are NAME rows for the names pass.

## The 19 Dec 2026 review, Tier 1 — READ FIRST
Owner asked for a detailed review (kid UI, appeal, issues), then "Go" on the Tier 1 fixes. What changed, and the rules:
- **The first word owns the screen** (`firstword`): the phone tab bar is `hidden` there (`.sb-tabbar[hidden]`, index.html,
  ≤639px) — five tabs under a child's very first word were five ways out of it. A miss there scrolls the box back into view
  and focuses it (app3-gym.js `fwCheck`): the miss card pushed it under the bottom of a 390×844 phone.
- **Setup asks one thing a step** (P1.7, again): the voice-upgrade tip left the goal step for Settings → Grown-ups, under
  the voice picker it is about.
- **The word of the hour's meaning is whole and plain**: `wohFit` takes only meanings of ≤ `WOH_D_MAX` (84) characters
  with no `;` or `(` — dictionary glosses in clauses were cut mid-sentence on Home. About 7 in 10 candidates pass;
  re-run `node tools/build-curriculum.cjs` after touching it (the seed is generated). The constant sits INSIDE the
  `wohFit … wordOfHour` slice that `tests/struck-words.cjs` runs in a vm — above `wohFit` it is a ReferenceError there.
- **"Bizzy's tips"**, not "Coach speaks" (there is no coach on screen; Bizzy is the guide). nav-hive-band pins it.
- **Day one has ONE way in**: the first-day card carries no button (it had its own Start to the stop Continue opens —
  two Starts for one door). today-session §3 pins it (no button; Continue leaves Home).
- **Work counters say what is done, never how far there is to go** (no-big-totals now sweeps the Theme Journeys, a theme
  page and Progress): a theme tile says "N mastered" (nothing at 0), a theme's banner "N mastered"; Progress's Word Atlas
  cell and card say `stopsWalked(n)` ("just setting off" at 0). The report card behind the PIN keeps its totals.
- Progress on a phone: the level and atlas cards' text spans take `flex:1 1 180px` so the button wraps under them; the kudos
  card is not drawn when there is nothing sent and no sibling; "take the placement test" is a button
  (`startLevelTest`, "find it in 3 minutes →").
- **Progress's tiles say what is done too**: the Concepts tile said "0/165", the trivia chapter "N/total", the heatmap and
  the one-list line "N/M mastered" — now `fmtN(done)` / "N met" / "N mastered" / "None mastered yet". no-big-totals found
  the Concepts tile on its first run. **Its fixture child had no `trail.chk`**: `SB_TRAIL_NEXT` threw inside its try and
  returned null, so Progress drew no Word Atlas line and "0 of 102 stops" put back PASSED. The fixture is a real trail
  record now (as trail-home.js `tr` and onboarding write one), and the sweep fails if Progress draws no Atlas line.
  Breaks (each one file in a scratch root): the first-day Start button (today-session, 2 fail), the theme tile's
  "0/1,347" (no-big-totals), "0 of 102 stops" (fails only since the fixture fix), the Concepts tile's "0/165", and the old
  fixture against the fixed tree (the presence check fails).
- **A kit stage is fitted in the MutationObserver's own callback** (saga2.js `watch()`, `fitNow`): a render replaces
  #root's children and the new `.sb-stage` stood unfitted until the next frame. On Chrome 158 mockbee-stage's pixel
  check landed in that gap every time ("pure white 7.3%" was the phone tab bar under an unfitted stage), on the previous
  commit too. Resizes still wait for a frame (`kick`). A screen with no stage only loses the `sb-stage-on` class, as before.
- **Keep the machine quiet during a full run**: arcade-honeycomb ("Out of lives") and home-continue's camera check
  (fixed sleeps) failed under my own parallel node jobs and passed alone, 3 of 3.
- **team-night-walk spells a capitalised headword on the phone keys in lower case** (full run on 9895d4adc): Team Night's
  `teamWord` takes `/^[a-z]{3,}$/i`, the served list still holds 104 capitalised headwords (January, Nepal…), and the bee
  judges without case (`spellKey`) — so a child spells "january" on the lower-case keys and is right. The walk typed only an
  all-lower-case word on the keys and pushed anything else through `app.mbType`, which its own check then counted as "a
  letter the keys do not carry"; the night's seed is the clock, so it failed only on the nights that drew one. It taps
  `typed.toLowerCase()` now, and a real fall-back names the word. Proved on a scratch root whose own words are all
  capitalised: the old walk fails there, the new one passes, and the word is judged right.
- **Left for the owner**: Home says "Level 1 · Egg" twice (the strip beside Continue and the rings card) — the family
  standard pins both (home-continue: the strip carries the level; one-level: the rings card carries one level meter).

## The Champ Analogy Bee is a championship (28 Nov 2026) — READ FIRST
Owner: "the champ analogy bee is too easy". Guard: **`tests/analogy-champ.cjs`** (browser, ~1.5 min, date pinned, seeded
bots; five breaks in its header). In the plain Mock Analogy Bee at Champ (`b.champ`, analogy.js `CHAMP`, `champP`,
`rivalP`, `byShape`, `champPick`) — never in a Bee Hall (hallStart builds its own record) and never at Easy/Medium/Hard:
- **The field is championship strength**: 92–98% on round one by each seat's `voc`, 1 point less a round (was the same
  field as every level: 72–94%, 3.5 less a round). A child who never misses still always wins, but at ~17 rounds, not 9; right
  9 in 10 → ~20% wins (was ~50%); a random tapper never reaches the podium. Podium pay is unchanged (contest coin on merit).
- **Five answers every turn** where the analogy has four wrong ones; **no analogy whose answer is spotted by its shape**
  (it starts like the first word, 4+ letters, and no wrong option does — 28% of level 6–8 analogies did); when levels 8–9
  run thin it steps DOWN one level at a time (never below 6), never to the whole pool; unseen analogies (or the longest
  ago) first, from `rec().seen`. No Math.random.
- Found on the way, not changed: for a 9-year-old, Medium and Hard serve level 1–3 analogies like Easy (the word-band window
  caps the item's words at the child's band); and 28% of analogies at every level can be spotted by shape — Champ alone
  filters them.
- **Today's ten never draws a word its own screen prints** (29 Nov 2026, found by this change's full run): the day's draw
  was "ten" while "Today's ten" headed the page — a leak on that day's draw only. today.js `shownWords` (its own strings in
  `S`, which the views print, the tab labels, the brand, the child's name, the shell's text) filters both the due words
  and the level words. Guard: today-session §1b offers the draw every word the asking screen printed, first (two breaks).
  **A drill whose screen has a title owes the same check** — a word list will draw "check", "next" or "home" one day.
- **hive-minutes leaves and comes back through a LEAVE SEAL** (29 Nov 2026, full run 7's one red). About one run in eight a
  page that came back after about:blank started on storage from before the page it replaced wrote its last minutes (the
  household there, the feed not; a later page saw them again) — on the live tree as often as the new one, and not the
  back-forward cache. The page being left writes a seal in a pagehide listener added after the app's own; a page that comes
  back without it proves nothing and the walk returns again (≤5). The checks are unchanged; 26 of 26 green, 11 stale returns
  seen (once four in a row). **A test that counts what a page wrote as it was LEFT needs the same seal** — reloadSettled cannot help there, the
  write happens during the leave.

## Concept explainers play to the end (8 Nov 2026) — READ FIRST
Owner: "the animated narrator is not playing fully … the alphabet sound and the stop before it … the 3 or 4th are not
playing". Guard: **`tests/concept-narration.cjs`** (browser, ~2 min; seven breaks in its header).
- **A list scene's items may be LINES of text** ("qu = /kw/ — queen"), not only `{word}`: the Spelling Bee Basics
  scripts (chapters 0–10, the first Atlas stops) write them. renderStage threw on them, and `playScene` renders before it
  plays, so the narration stopped there (Alphabet Sounds after 3 of 5 clips, The Champion's Routine after 4 of 5) — since
  the scripts were written, 30 Aug. `stageItem` draws a line as a line; `conceptAnimStage` catches a throw so a picture
  can never stop the voice again (the test draws every scene itself, so the net hides nothing).
- **`SB_ADV_CSCRIPT` lives at the end of `adv-concepts-data.js` and a rewrite of that file must keep it.** The 5 Sep
  rewrite (b777088f4, "wren is a bird again") wrote only `SB_ADV_CONCEPTS` and dropped the 43 Advanced scripts; their 258
  clips played over the pattern templates (3 scenes for 6 clips). Restored verbatim (same titles, same order, scene
  count = clip count). Any tool that rewrites the file re-appends it, or the test fails.
- **The Grand Trunk Road scripts use the book's shorthand** (`{word}`, `{parts}`, `{glyph}`, `{list}`, `{big}`);
  `stageOf` reads it (all 44 scenes drew an empty stage). They have no clips — the device voice reads them.
- **A word is never broken across two lines.** Tiles size to the stage (`tileFit`, `cqw` — the stage `.ca-fit` is a size
  container), floor 16px (13 small); past ~15 letters a row may wrap rather than shrink past reading. A glyph phrase
  breaks between words or after `·` / `/` (`glyphTiles`; a space is no longer a blank tile). On a phone (≤560px) the
  stage gives the words its full width and the bee flies along the bottom (`.ca-stage`, index.html). Before: 715 word
  rows broke at 390 ("rememb / er"), 153 at 768.
- The "Narrated" chip reads `voiceClip` (`hasVoicePack`), so Advanced chapters say Narrated too.
- **Deployed 9 Nov 2026, 6:54 PM PT with `DEPLOY_ACCEPT_RED=1` (owner's call)**: the cloud machine had moved to Chrome 153,
  and two tests failed on the live code too — lore-hubs (Magic Squares at 390: the bare painted floor under the grid 6.1%
  one flat colour, T14's ceiling 6%) and store-seam (a same-tab reload booted on the seed: the broken storage link). Fixed
  after, never by loosening: the squares grow taller in a tall play area (lore.js, `@container sgplay
  (max-aspect-ratio: 4/5)`, 4.4%), and store-seam's and pin-mandatory's second boots start from what the first left, in a fresh context (full run 3 then
  caught pin-mandatory's same-tab reload starting on 2 keys of 5). A test that asks "does a second boot run anything?"
  builds its second boot that way — never a same-tab reload on this Chrome.
  **deploy-gate.cjs passed the caller's environment to the scripts it tests**, so the first override deploy failed its
  own data gate (8 refusals "passed"); it strips `DEPLOY_ACCEPT_RED` / `DEPLOY_GATE_ONLY` now. **Keep the repo's PINNED
  Playwright (1.56.1)** with the machine's Chrome (`SB_CHROME=/opt/pw-browsers/chromium`, run.cjs falls back to it): the
  machine's Playwright 1.63 offsets a screenshot clip and mockbee-stage's pixel checks fail. A games-bots run of a SUBSET
  draws differently from the full run (earlier bots shape the child's history): hive/squares' random bot reads 15/36 alone
  on any tree — judge T2 on the full run.

## The Bee Circuit, Season 1 (built 14–15 Oct 2026) — READ FIRST; it overrides the sections below
The season in `circuit/BEE-CIRCUIT.md`, under `circuit/AMENDMENTS.md` (V. is Vale, 16; no new voice clips) and the owner's
decisions in `circuit/review/REPORT.md` ("COMPLETE ALL open", 14 Oct). Built in parallel parts; each part's full notes —
what, the API as implemented, every test and every break — are `circuit/BUILD-core.md`, `BUILD-halls.md`, `BUILD-cases.md`,
`BUILD-reasoning.md`. The rules a later session keeps:
- **THE SCRIPT IS THE ONLY SOURCE OF STORY TEXT.** `circuit/script.json` (three review lenses + cycle 4's accuracy pass,
  `review/c4-accuracy-opened.md`) → `node tools/circuit/build-data.cjs` writes `circuit-data.js` (`SB_CIRCUIT_DATA`) and
  `node tools/circuit/build-cases.cjs` writes `circuit-cases-data.js`; never hand-edit either. Change a line in the script →
  `node tools/circuit/validate.cjs` (FAIL 0) → both generators → `tests/circuit-data.cjs` / `circuit-cases-data.cjs`. The
  sourced visitor table is `circuit/eponyms.json` (60 facts still search-only: the reference hosts are refused by this
  environment's network policy — re-open them when they are allowed, rows marked UNVERIFIABLE).
- **OVERLAY ONLY, NOTHING GATES** (L1/L2): the Atlas's stops, order, counts, unlocks, Continue and Home are unchanged by any
  hall, case, letter or Team Night (circuit-halls-board's OVERLAY section). Mail never expires.
- **WHERE IT LIVES**: `circuit.js` (lazy group `circuit` = circuit-data.js + circuit.js) owns `window.SB_CIRCUIT` — the
  per-child record `c.circuit` (store step **v11→v12**), the mail engine, the Hive Post (the Collection's fourth tab,
  app3-me.js `hivePost`), the moment card, the Suspect Board, the accusation. `circuit-cases.js` (group `circuitCases`, DEPS
  `circuit`) is the five Surprise Stops (`SB_CIRCUIT_CASES`, `#/case/<id>`). `mockbee.js` has two more doors into the same
  bee — a VENUE (`app.mbOpen({venue, family, seed, replay})`, the nine Bee Halls) and TEAM NIGHT (`app.mbOpen({team:true,
  seed, replay})`) — and `trail.js` draws the pins (a hall per Honey region in its last leg, Team Night on the Big Stage),
  the Atlas chip, the stop card's visitor line and `SB_CIRCUIT.boardExtras(act)` (envelope + case pins). `analogy.js` holds
  the Reasoning Rounds (four analogy halls, Theo's notebook — verbatim lesson text, `c.anl.halls`).
- **THE CONTRACT** (`window.SB_CIRCUIT`, always guarded, always after `lazyNeed('circuit')`): `state(c)`, `onHallOpen(act)`,
  `onHall(act, report)`, `onTeamNight(report)`, `onRegionDone(act)`, `onLevelUp(level)` (app3 `gainXp` calls it when the
  ONE level moves — a diary line, never a coin), `hallUnlocked(act, c)` (story order), `teamOpen(c)`, `boardExtras(act)`,
  `visitorFor(unitId)`, `openVisitor`, `open(tab)`, `caseState` / `caseUpdate` / `caseLate`, `line(path)`, `chip(c)`. The
  report shapes are in BUILD-core.md / BUILD-halls.md — match them exactly.
- **PAY IS UNCHANGED** (L11): halls and Team Night pay as Mock Bee pays (contest on merit only; Team Night's contest only on
  the child's own spelled words and correct calls); cases pay one `answer` coin per FIRST-TRY right answer; mail, visitors,
  stamps, team photos and finishing pay nothing. No `Math.random` in any outcome (seeded per child and act). The Circuit
  always wins Team Night narrowly; the child's play changes the margin, the lines and the stamp, never the outcome.
- **No new mp3s**: every line is read by the device voice on a tap. No generated art: pins, stamps, the envelope and team
  photos are drawn in code; Ravenmere wears archived avatars.
- **Tests** (all proved by breaking — the breaks are in each header): node `circuit-data`, `circuit-store`, `circuit-mail`,
  `circuit-halls`, `circuit-team`, `circuit-cases-data`, `analogy-bridge`; browser `circuit-post`, `circuit-halls-board`,
  `circuit-cases`, `analogy-halls`, `analogy-halls-stage`.
- **Known, open**: atlas-layout §8's zoomed stop card is sensitive to an EXTRA board redraw when the circuit file lands
  (trail.js must not redraw on that landing itself — boot-lazy's softRender already does); in the Mock Analogy Bee (and so
  its halls) a random tapper reaches the podium ~2.4% of bees (a tie rule) — a merit floor of 3 right after the warm-up cuts
  it to 0.6%, an owner call because it changes the plain bee's pay.
- **Batch 3 (15 Oct 2026) closed the rest**: `tests/team-night-walk.cjs` (browser, ~5 min) walks Team Night against the REAL
  Circuit — the nine halls through its API (teamOpen no at eight, yes at nine), the Big Stage pin, a whole night by touch at
  390 (the levelling word missed first, a teammate's help) and by keyboard at 1280, the replay; calls, own words, no leak,
  44px, the Circuit wins, the card's coins are the ledger's, the mail and the right levelling beat. The Bee Halls are in the
  bot harness (`tests/bots/_hall.mjs`: hall/meadow, hall/strait, hall/stage — fixed seeds, the page reseeded at Start).
  circuit-post's `settle` waits for rendering to go quiet. The Analogy Atlas's stops are clamped inside their boards
  (`tests/analogy-board-fit.cjs`, four boards × 360/390/768/1280). **The Mock Bee's letter keys were 42.7px at 390** — the
  bee's old `.mb-stage` 16px padding inside the kit's gutter (every other game's kit keys are 48); the walk found it,
  `.sb-stage.mb-stage .mb-keys` now takes the control row's gutter (45.8px), and touch-targets measures a Mock Bee turn.
  **Full run 19 then caught a second phone fault, in Word Lore**: answers sit in the kit's control row, which a phone holds
  to the bottom 38% (`.sg-st-ctl{max-height:38cqh}`); four two-line answers stood 265px in a 234px row, ran up out of it, and
  the play region lay over the first answer's top 14px (7% of Meanings questions at 390 — touch-targets meets one random
  question, so it was intermittent). lore.js's phone rule sets answers tighter (min-height 44px, padding 5px 10px,
  line-height 1.22); `tests/quiz-opts-fit.cjs` (seeded page, 240 questions of Meanings, Idioms and Roots) holds every answer
  whole and no list above its row — the old rule fails it 5 ways. touch-targets now names what a missed point lands on.
  **And full run 21 found a real FREEZE**: spelling-gym timed out in T13; with a page watchdog it was the page itself not
  answering for minutes, every time in Champ Dictation (1 run in 5 beside three busy loops). Dictation needs the whole
  library, and `SB_LIB.all` asks boot-lazy for all 86 `wf:` chunks at once — light files, so 80 ~1 MB scripts streamed
  together: the script-streaming starvation the P1.13 section describes, for good. **boot-lazy now streams library chunks
  in their own lane, `WF_MAX` = 1 at a time** (a lookup's one chunk still never waits behind the word shards; at most two
  big parses ever run together). `tests/dictionary.cjs` §4 counts the chunk scripts in flight while the whole library
  loads (the old loader: 80 at once → fails); the whole library still loads in ~8 s. spelling-gym T13 reports the page's
  state every 30 s while a mode runs long, and a round stuck past 90 s throws with what the screen was.
- **Suki wears Snowfox** (alt Wisp) everywhere since 14 Oct (mockbee.js BOTS, the Grand Prix cast, the script's cast key).

## The Teacher's Corner and My Homework (15 Oct 2026) — READ FIRST; it overrides the sections below
Owner: "build the teacher's corner too … ensure this is for a teacher to guide the students … generate mock word lists and
assign to the student … assign tasks to complete based on where they are … also assign concepts to complete … this then goes
in a homework to do the student in a separate top nav left of the search bar which takes the speller to my homework section
which has a similar look and feel as the app (tabs are the homework concepts, homework atlas concepts, homework wordlist,
history) but only tracks homework … completion in homework applies as completion in main app … also captured in progress
report". The same day: "Concepts - teacher can assign concepts beyond the lock too."


- **TWO LAZY SCREEN FILES, ONE RECORD.** `app3-teach.js` (boot-lazy `scrTeach`, nav `teacher`, `#/teacher`) is the
  grown-up's; `app3-homework.js` (`scrHw`, nav `homework`, `#/homework[/concepts|atlas|words|history]`) is the speller's
  AND the home of the record's reading: `window.SB_HW` (add / remove / sync / report / items / openCount / …). Both follow
  the app3 split exactly (`"use strict"`, REG + GROUP + DEPS on `scrShared` + IDLE, `SCR_NAV`, `SCR_GROUP`, one `SCR_ACTS`
  line each). The Corner's group carries `scrHw` (it writes through SB_HW); every other reader (family-shell's top-bar
  button, the report card) reaches SB_HW only through `window.SB_HW`, guarded, and falls back (the button to the recorded
  `done`; the report card asks for `scrHw` and draws "Loading homework…").
- **THE RECORD** (per child, created on the first assignment — no store step): `c.hw = {items, seq, run?, keep?}`. An item is
  `{id, kind:'words'|'stop'|'concept', ref, t, at, due, done, res, by:'grown-up'}` plus: words `words:[{w,d,s,p,y,h}]`,
  `got:[…]`, `src`; stop `chk`, `crs`, `lap`, `act`; concept `adv`, `grant`. Dates are local `YYYY-MM-DD`. `run` is the word
  list being spelled (resumes at its word, like `c.today`). Saved with the household (`save()`); `?demo` writes nothing (the
  sandbox). **Not in `PROGRESS_KEYS`** (supabase-sync.js) — deliberately: the cloud is a launch blocker, homework is a
  grown-up's local assignment that changes nothing a backup needs (its effects — mastery, the trail, the misses — already
  travel in `mast` / `trail`), and "never upload more than before" holds. It carries no name or age.
- **COMPLETION IS DERIVED FROM THE MAIN APP'S OWN RECORDS** — doing it in homework IS doing it in the app, and the other
  way round: a stop is done when trail-home.js's own `passedNode` says it is walked on the item's lap (Practice at the gate,
  or the quiz; or the lap moved on); a chapter when it was read to its last card (`c.cRead`, below) or its words are
  mastered (conceptStat's rule, read from that child's `c.mast`); a word list when every word was spelled right once IN
  HOMEWORK (`got`). `SB_HW.sync(c)` writes the day it is first seen done onto the item (`done`) — so History and the report
  card can say when, and whether it was on time; the top bar's button calls it on every render once the file is in, so a
  stop walked on the Atlas is recorded the moment the bar redraws. A done item never becomes undone.
- **THE WORD LIST IS SCORED EXACTLY AS TODAY'S TEN**: a right answer is `logBand` + `markMastered` + `clearMiss` + `gainXp` +
  ONE `addCoins('answer')`; a miss is `addMiss` and HOLDS on the shared miss panel (`missFeedbackHTML`) until Next. Nothing is
  paid for finishing a list or a round. While a word is asked: the meaning is `maskTxt`-masked, the sentence only spoken,
  the header search waits (`drillLive` / family-shell `inDrill` read `SB_HW.live()`), the prompt goes to the one live
  region (render's live condition includes nav `homework`), keys Enter / 1 / 2 / 3 and every one a button. "N of M spelled
  right"; never a run or "in a row". "Study the list" is a reading deck — words in print, scoring nothing — and cannot be
  open while a word is asked (the Word list tab shows the drill whenever a round is unfinished; "Stop for now" ends it).
- **THE CORNER IS BEHIND THE PIN.** `app.openTeacher` (core: Settings → Grown-ups and the Parent Zone have its button) passes
  a pass already made on screen (the Parent Zone, Settings' open Grown-ups, the same tick's PIN) or asks; `#/teacher` goes
  through it (family-shell `DOOR`); `state.teachOk` is the pass and viewApp clears it the moment nav is not `teacher`;
  `viewTeacher` draws a locked card without it, and every Corner action refuses outside it (`tcGuard`). Back goes to the
  Parent Zone (the pass was the PIN).
- **WHAT THE CORNER SETS, AND WHAT IT NEVER BYPASSES**
  - *Word lists* come ONLY through the word door: `nextWords.pool(child, …)` (the door's preview entry — kid-safe for THAT
    child, inside their band window): their Atlas region (the words of the stops they walked there and the one they stand
    at — `SB_TRAIL_MAP` keys narrowing the door's own pool, levels auto + hard), a level, a theme (`themeDefs` as that child
    meets them — minBand holds), or their slipped and missed words (purpose `review`). The pick is a hash of (source, its
    setting, size, the New-list counter, the word) — the same choices give the same list, never `Math.random`. The Corner's
    group carries `sents` + `words2` + `wordband`, so the corpus does not change under the grown-up between two draws.
  - *Atlas stops*: from the child's own frontier, only stops OPEN to them now (index ≤ `reach`, not walked — a placed child
    also sees the open stops behind the start line); a stop past the furthest open one is never offered and the assign
    action re-reads the list, so a stale tick cannot set it. Homework opens a stop through `trailUnit` / `trailChk`.
  - *Chapters*: every chapter. One the child has not reached on the Atlas (a LEARNING lock — `conceptLock(ci).kind ==
    'learn'`) is offered as "Ahead of <name>'s Atlas — assigning opens it for them"; assigning it writes `grant: 1` and app3's
    `isConceptUnlocked` opens it for THAT child (`hwGrant`, the active child only) — from My Homework and from the Library.
    A PLAN lock (the Advanced Pack, `ch.adv`, or the family plan) is shown as "Needs the …", disabled, refused by the assign
    action, and a grant can never open it (the Advanced Pack check returns before the grant is read). No price anywhere.
  - **Removing homework never takes a chapter away**: a granted chapter the child has opened, read or started (its words in
    `c.mast`) moves to `c.hw.keep` when its item is removed, and stays open; an untouched one goes with its item. Expiry
    removes nothing (a past-due item stays, "Not finished yet").
  - Readings that ask `active()` (the concept lock, `SB_TRAIL_OPEN`, `advModeOn`, `themeDefs`) are answered for the chosen
    child by `tcAs(c, fn)`, which swaps `state.activeIdx` synchronously (nothing renders or saves inside) and puts it back.
  - Due dates are chips (today / 3 days / a week / none); nothing is typed — titles are generated ("Words: The Meadow, 15").
  - *Resources*: a print view (`window.print()` on a print stylesheet that hides the app's chrome) of the generated list or
    any assigned one — a spelling sheet (masked meanings) and the answer key (word, respelling, meaning, sentence) — and of
    all open homework: each chapter's own text, each stop's line on the sourced grade map (grade-map-data.js, lazy). Nothing
    downloads, nothing is sent.
- **THE TOP BAR** (`SB_SHELL.hwBtn()`, drawn by app3 just before the search bar): only for a child with homework (open or in
  history) — a family without a teacher sees no change; a quiet dot while something is open, never a count; hidden in a
  drill like ⬡. Not `.sb-hdr-ico`: the family shell-check finds the look button by that class. Desk: "✎ My homework" from
  1100px, the icon below (it sits in the room the logo's `margin-right:auto` leaves; at 1280 the search keeps its 414px and
  place). Its room comes out of the search's flex-basis (190px instead of 240 while it is there, above 560px): a flex line
  wraps on the basis, not the min-width, so without that the bar wrapped at 700px (and, with the label, at 1000) — measured
  360–1280 with and without homework, the header height and the coin chip never move.
  Phone (≤560px): a 34px icon with a 44px `::before` (a11y.css), and **the logo steps aside for it** (as it does for the
  Hive's "my day" chip) — the 43px left beside the logo cannot hold a 44px target. `checkShell(bee:true)` stays [] on Home,
  desk and phone, light and dusk, with homework present (tests/homework.cjs).
- **A CHAPTER READ TO ITS LAST CARD IS RECORDED** (`conceptReadMark`, app3, after `openConcept` / `conceptNext` /
  `conceptStepGo`): `c.cRead[ci] = day`. The app had no record of a chapter read — only of its words mastered — and the brief
  asked for "done" to be recorded where the main app records concept progress, so it is the child's own record, written
  wherever the chapter is read (the Library, an Atlas stop's lesson, homework). Nothing displays it yet but homework and the
  report card; the Concepts library could.
- **THE REPORT CARD** (`reportCardHTML`, Parent Zone) has a Homework section per child: set / done / on time, words right of
  words set, stops walked, chapters read, and the open items ("was due …", never harsher). The Parent Zone carries the
  Corner's door (`[data-pz-teach]`).
- **First load**: +~1 KB gzip of JS (app3: the two openers, the grant, the read mark, the chain, the Settings row; family-shell:
  the button; index.html / a11y.css: its CSS) — 374 → 375 KB on both first screens, ceiling 377, hard line 400. Everything
  else is lazy.

## What the integrator must wire

- Move this into CLAUDE.md (a "READ FIRST" section), and add `teacher-corner` / `homework` to the browser list.
- **The concept lock grew a branch** (app3 `isConceptUnlocked` → `hwGrant`) and **three concept actions call
  `conceptReadMark`** — if another batch edits `isConceptUnlocked`, `openConcept`, `conceptNext` or `conceptStepGo`, keep both.
- `PRACTICE_NAVS` includes `homework` (its spelling is practice time on the rings); render's live condition, `drillLive` and
  family-shell `inDrill` include it.
- If the Bee Circuit adds a top-bar item, measure the phone bar again: the homework button takes the logo's place there.
- Store: no migration step was added (the field is created lazily). If the store batch wants one, it is a no-op for `hw`.

## Tests, and how each was proved by breaking

`tests/teacher-corner.cjs` (browser, ~25 s) and `tests/homework.cjs` (browser, ~60 s; a persistent profile and
`reloadSettled` for the resume). Each break: a scratch root of symlinks with ONE file replaced, the test pointed at it by
`SB_ROOT` (word-door.cjs too), the tree never touched; the lists and what failed are in each test's header — 12 breaks of
the Corner (PIN ×2, determinism, the door ×2, a locked stop, a plan chapter, the grant ×3, the answer key, the wrong child)
and 14 of My Homework (the button ×3, the search's basis, the leak, a finishing coin, a miss that moves on, no evidence, no
resume, the Atlas's walk, the chapter read, the report card, History's wording, the grant). Every one failed.

Also run green on this batch: app3-split, word-door, `node tests/lib/run.cjs --node-only` (44), first-load (375 / 377),
screens-lazy (the two navs and `#/homework/words` added), touch-targets (three screens added: My Homework, its drill, the
Corner), family-topbar, feed-screen, header-search, hash-nav, back-pill, trust-v2, pin-mandatory, live-prompts,
today-session, kudos, hud-emoji, a11y-axe.

**report-card.cjs is timing-fragile, and was before this batch**: it reads the Parent Zone 300 ms after the PIN with a
fixed sleep, while the door is still loading the boot word tier (`words1`, part of `scrGrown`'s group). Probed on the base
tree and on this one under the same load: `scrGrown` lands 3.1–3.6 s after load on both and the 300 ms is sometimes not
enough on either (base 1 of 3 probes missed it). It should wait on `.sb-report-card` (tests/lib/wait.cjs `until`) — not
changed here (not this batch's file).

## Road to 4.5, P3 — art and the first session (13 Oct 2026) — READ FIRST; it overrides the sections below
Brief rows P3.3/P3.4 (My Feed art by kind, the Shop's world tiles), P3.5 (Journey covers), P3.9 (a medal per group),
P3.22 (Home: the journey plate preloaded, tip and quote illustrated), P3.23 (onboarding's painted worlds, Bizzy waves),
P3.24 (the first word's sound and bee). The rules a later session keeps:
- **ART SLOTS — ONE MANIFEST, CUT TODAY, PAINTED LATER IN PLACE.** `tools/art/p3-prompts.json` lists every slot: its path,
  its pixel size (the size it is DRAWN at — "Shipped art is sized to how it is drawn"), the reused painting it is cut from
  (`fallback`: a source in app-art/ and a box in fractions, an optional `tone` lift) and, where a bespoke painting would
  beat the cut, a `prompt`. `python3 tools/art/p3-gen.py --cut <ids|--all>` writes the cuts (no network) — what ships
  now, so the app is complete before any painting exists. `GKEY=… python3 tools/art/p3-gen.py --paint <ids|--all>`
  paints RAW PNGs (to `ART_RAW`, default `<tmp>/sb-p3-raw`), then `python3 tools/art/p3-gen.py --webp <ids|--all>`
  replaces the cut AT THE SAME PATH AND SIZE — no code changes. The key is read ONLY from the `GKEY` environment variable,
  at call time, and sent only as the `x-goog-api-key` header; there is no key-file fallback, and nothing prints it. Every
  prompt is wrapped in the manifest's `style` + `never` (no text, letters, words, numbers, labels, signage or writing on
  any object; no people, faces or hands; no logos or brand marks). The ELEVEN slots with a prompt (the paintings the
  generator makes): `app-art/feed/{word,usage,hook,origin,quiz,sounds,saying,story,lesson}.webp` (720×240) and
  `app-art/home/{tip,quote}.webp` (128×128). Cut-only (the reused painting IS the art): `feed/{fun,analogy,game}` and
  the eight `app-art/wt/<world>.webp` (480×240, each world's own sgw-* play-field, lifted a stop). After painting, run
  `node tests/p3-art.cjs` and `node tests/asset-budget.cjs`, look at the feed, and lower the asset ratchet to what shipped.
  **PAINTED 14 Oct 2026**: all eleven slots carry their paintings (gemini-3-pro-image, the key passed inline from the
  owner's upload, never written down). Looked at before serving: no lettering, people or marks; home-quote's first
  painting was two pictures in one and home-tip's had a white haze — both repainted. They came in LIGHTER than the cuts
  (feed 319 → 286 KB, home 6.8 → 6.3 KB); the ratchet went to 18.65 / 21.9 MB.
- **MY FEED WEARS ITS KIND** (bee-feed.js `KIND_ART` / `artFor`, through the family card's own `art` slot — bizzing-feed.js
  and .css stay byte-identical): a `place` card its region's map (`map-<act>.webp`), a `lesson` or a stop's `quiz` the
  banner of its stop's region (`w-<world>-r2.webp`, the road from trail-home-data.js), every other kind its plate
  (`feed/<plate>.webp`; spotlight shares word's, character story's, play quiz's). Worn as a **3:1 band** (bee-feed.css
  overrides only the family's 3:2 aspect: twenty 3:2 pictures made a picture feed). A new feed kind needs a KIND_ART entry
  and a plate slot — `p3-art.cjs` names every kind the build cuts.
- **THE WORLDS ARE PAINTED** (`WORLD_PLATE` + `worldPlateImg(id, eager)`, app3): the Shop's Worlds tab, the Collection's
  world cards (`worldHeroCard`), Settings → Look's thumbnails and onboarding's world step draw `app-art/wt/<id>.webp`
  over the world's gradient bed. On a painted tile the drawn motif (`WORLD_HERO.art`) and the dot layer (`WORLD_FX`)
  step aside — the painting is the place. Each surface keeps its own lock look (the Collection's locked band is still
  `grayscale(1)` — `hive-nav` holds it — but over a painting, not a flat block). Onboarding's two plates load eager, the
  first free world stays preselected (`aria-pressed`). A world added to THEMES needs a plate slot (`p3-art.cjs` fails).
- **JOURNEY COVERS ARE TEN PAINTINGS** (app3-library.js `UNIT_ART` / `unitCoverArt`): each chapter wears a world banner of
  its era (meadow, Forum, elements, war camp, strait, clockwork at night, the night stacks, the gauges, the Grand Trunk
  Road, the stage), the hero word set over it in white with a shadow; a locked tale is the same painting at
  `saturate(.45) brightness(.86)`, never the old `grayscale(.75)` grey block. The Library's "Word journeys" shelf cover
  wears the strait.
- **A MEDAL PER GROUP** (`MEDAL_GROUP`, `medalSVG(b, size, won, i, n)`, drawn in code, in **app3-me.js** with the shelf
  that shows it — the "Badge earned!" celebration in app3 draws it through `scrDraw('scrMe', () => medalSVG(b, 96))`,
  so none of it is first-load JS): Atlas compass · Traps shield ·
  Word mastery honeycomb cell · Word difficulty rosette with tails · Levels wings · Collection beaded cameo · Mock Spelling
  Bee laurel · Learning diamond plaque · Explorer globe pendant · Typing keycap · Trivia speech bubble · Vocabulary
  bookmark. The group gives shape, colour and ribbon; the badge's `ic` emblem sits in the field; its PLACE in the group
  gives the rim's metal (bronze → silver → gold → platinum). "Kept from before" keeps the old round medallion
  (`badgeArtSVG`). The emblems `grid`, `coin` and `pencil` were missing (three medals drew a star) and are drawn now. A new
  medal group needs a MEDAL_GROUP entry with a shape of its own (`p3-art.cjs`).
- **HOME** (P3.22): with no `sb_home_art` note yet (a speller whose Home was never drawn on this device — the audit's
  desk-dusk first paint), the parse-time preload still asks for `app-art/atlas-map.webp`, the journey plate the first
  screen always shows; the "You are here" image carries `fetchpriority="high"`. The tip and quote cards carry a 56px
  painted vignette (`homeVign`) drawn `data-lsrc` and shown by `landShots('60px 0px')` (the landing's loader, now with a
  margin argument; `_lsrcSeen` keeps a shown picture's src across redraws) — both cards sit below a phone's first screen,
  so the first-load image bytes do not move. The tip card's tiny mascot gave its place to the painting.
- **BIZZY WAVES** (P3.23, `bizzyWave()`): step 1 of setup draws the vector mascot (the Bizzy Home's hello draws) with a
  raised right arm, `.sb-wave-arm` → `sb-wave` three swings (index.html, beside `.sb-onb-art`); the device's reduced motion
  and Calm (`data-motion="off"`) leave it raised and still.
- **THE FIRST WORD EVER** (P3.24, `firstWordDue(c)` / `firstWordFx(c)`, app3): the first word a child ever spells right gets
  sfx `'first'` (app2, in place of `'correct'`) and a two-second bee flight on a `body > .sb-fw-fly` layer (outside #root,
  so no render restarts it). ONCE per child — `c.fwFx` is set and saved as it fires; due only when nothing right is on
  record (`rankXp` 0 and no `c.mast` with `ok`), read BEFORE the answer is recorded (app.check reads it above
  `markMastered`). Two doors: the A8 first word (`fwCheck`) and the drill's right answer (a child who skipped the first
  word, or was placed). No coin: the word's own `answer` coin is unchanged. Reduced motion keeps the sound, no flight.
- **The asset ratchet went DOWN**: the five hive splash plates the drawn SVG comb replaced (hive-comb-wall, hive-cell,
  hive-honey-top/-bot, hive-bee-sit — 437 KB WebP + 220 KB SVG, referenced by nothing; worlds-splash holds them cut) were
  deleted to pay for the 22 cuts (337 KB). app-art/ measured 18.58 MB raster / 21.83 MB; `asset-budget` is now 18.9 /
  22.2 MB, which leaves ~300 KB for the eleven paintings. Lower it again once they land.
- **First load**: JS 371 KB gzip on both first screens (+1.6 KB: app3 +1.3, app2 +0.05, index.html +0.25 — the
  wave, the first-word flight and the world plate; the medal art moved to app3-me.js to keep 2.3 KB off), images
  unchanged at 83 / 99 KB (the vignettes are never fetched on a phone's first screen; the no-note preload is the same
  atlas-map.webp Home already drew). Ceilings untouched: 377 KB JS, the 400 KB hard line, 90 / 105 KB images.
- **Tests**: `tests/p3-art.cjs` (@check, node: slots at their sizes, the never clause, the key rule, every one of the
  build's ~28,400 cards through the real `artFor`, every world, ten covers, twelve medal shapes, Home's vignettes and
  preload), `tests/p3-art-screens.cjs` (browser, light + dusk at 390: the feed's bands load at 3:1, the Shop's and the
  Collection's eight painted worlds, 100 painted covers none grey, every medal on its own group's shelf with the metal
  climbing, Home's vignettes not fetched on the first screen and there when scrolled to), `tests/p3-first-session.cjs`
  (browser: the wave and both reduced motions, the painted world step, the first word's sound/flight/one coin/no replay,
  calm, the drill door and a child with words on record), and `home-first-paint` gained the no-note preload check.
  **Proved by breaking** — 11 + 6 + 6 + 1 breaks (home-first-paint's: without the no-note preload the map was NOT on
  screen when the card painted), each in a scratch root of symlinks with ONE file replaced (the tree was
  never touched), every one watched to fail; each test's header lists them.

## Road to 4.5, P3 — games polish (13 Oct 2026) — READ FIRST; it overrides the sections below
Brief rows P3.1/P3.2, P3.7, P3.8, P3.10–P3.16 (bee-chat-brief-4.5 §4). The rules a later session keeps:
- **The Analogies games stand on the kit's painted stage** (P3.1/P3.2): every analogy GAME screen — practice (name the
  link, then the analogy), a check, a level check, the clock's door and the clock, a round's end, the Mock Analogy Bee's
  lobby / round / result / end — is `SGUI.stage` over `SB_PLATE('lore')` (the bee: `'hive'`), wrapped in
  `.anl-page.anl-onstage` (analogy.js `stageAnl`; HUD: `backIn` + `stat` + `pad`, title `ttl`). The card is a kit
  `.sg-panel` (paper grain, 84% paper — a solid paper card fails T14). **A round starts only once saga2 is in**
  (`withKit`; `kickKit` on the map): practice drew the hive loader before the kit landed and `analogies.cjs` caught it.
  A held miss hides the ask row (`.anl-held`) so the miss fits a phone. The Atlas MAP and the lessons are not games and
  stay as they were. Guard: **`tests/analogy-stage.cjs`** (T14 + T15 at 1280×800 and 390×844, light and dusk, 12 screens).
- **No emoji in a game HUD, a game control or a region board** (P3.7): the boards draw their marks (trail.js: `MARK`
  gate/duel/wisp/bloom, `CACHE_G` per-region cache objects — `TRE_KIT[act].g` is a NAME now, `crit()` the wanderers
  and heroes, `BURST_G` the poke bursts, `noteG` the pit's notes, `starHTML` drawn stars; `LIV[act].wander.g` is a kind
  name). The cache glyph's identity is `[data-glyph]` (atlas-contrast reads it). Found on the way: the trivia chest
  printed "+10 coins" for a one-coin answer — it now prints what `addCoins('answer')` paid. Guard: **`tests/hud-emoji.cjs`**
  (the live DOM of 30 game screens and 15 boards and dialogs, phone and desktop; Extended_Pictographic minus ©®™ — note
  Chromium counts ★ and ♪ as pictographs, Node does not; the bug tab is exempt, testing mode only). `ONLY=<regex>` filters.
- **Every control is a 44px target at 390px** (P3.10/P3.11): `tests/touch-targets.cjs` now measures EVERY control on 19
  screens (the tab bar and the family top bar included), and a control too near an edge to centre FAILS. Fixes: Spot
  the Error's tokens 42px (gym.js); level chips keep their `::after` area (a11y.css §6; the Lore title no longer clips
  it, and on a phone the chip steps aside in a Lore round like Forge's); the Mock Bee's back 44px; the top bar's ☰,
  logo, coins, look, lock and child switcher get invisible 44px `::before` areas (a11y.css, ≤560px) while keeping the
  boxes shell-check pins; Still exempt, and why: the ⬡ Hive (pinned 4px from ☰), the search row (pinned 41px),
  Atlas medallions (the 44px key is the same door), links in a sentence.
- **One live region for every game prompt** (P3.12): `#sb-live` via `data-live-prompt`. Word Forge draws between renders
  and calls `SB_LIVE.scan(host)` after its draw (its count + task, the masked meaning, its messages; its own
  `aria-live` regions are gone); render's live condition now includes `forge` and the Mock Bee's stage/result; the Mock
  Bee says "Your turn, <name>. Listen, then spell the word." (never the word), the pass line, the verdict, the vocab
  question, the result. The canvas games describe play: the Grand Prix's and Honeycomb Run's canvases are `role="img"`
  with a label naming what is on them and the keys AND buttons; Type Blaster's field is a labelled group. Guard:
  `tests/live-prompts.cjs` §6–8.
- **The Grand Prix plays upright on a phone** (P3.13), verified on this build with `tests/gp-landscape.cjs`, 21 of 21:
  held upright it starts by itself (no turn card); the road is the full width and the upper 58% (390×489 of 390×844);
  the HUD floats over the sky; all four controls sit below the road, ≥56px, each what a finger lands on; a thumb on
  Steer Right steers and lifting lets go; the keyboard steers and brakes; the spelling card's keys sit in the thumb band
  with the road in sight; a miss holds the race; turned sideways it is the same race re-laid (not restarted, nothing on
  the road); turned upright again it carries on. Nothing in the race changed in P3 except the canvas's label (P3.12).
- **JUICE: the answer and the round, never a run** (P3.14/P3.15). `SGUI.sting(game, kind)` (saga2.js §4b) plays a short
  phrase composed in code — one per game (`lore`, `hive`, `analogy`, `anlbee`, `gym`, `daily`, `forge`, `build`), in its
  own key and timbre — on a right answer (`'right'`) and a finished round (`'done'`); ONE volume (`SB_VOL.fx()`), ducked,
  OFF in Calm and with sound effects off (the plain tone plays instead, or nothing), and it reads no history: the tenth
  right answer plays the first one's notes. Games call `SGUI.ding(game, ok)` and `SGUI.fanfare(game, good)` (the plain
  `sfx` when the kit or stings are off). The motion: a question card flips in (`sg-fx-in`), a right pick pops
  (`sg-fx-pop`), a miss shakes once, calmly (`sg-fx-shake`; the shared miss card arrives with it), a round's end lands
  (`sg-fx-done`) — classes drawn only while their moment is fresh (`SGUI.fresh`) or put on the DOM once (gym.js `juice`,
  because `paint()` compares HTML to keep a half-typed word), all off under both Reduce motion settings. **No streak
  meter, no combo, no "in a row" anywhere** (FIX-BEE; lore-hubs fails on it). Wired in Word Lore, Hive Mind, the
  Spelling Gym, Daily Bee (its row flip/shake were already there), Word Forge and the Analogies.
- **A screen the child asks for fades in** (P3.8): `_screenTop` (app3) adds `.sb-enter` to `.sb-content` when the screen
  key changes within 0.6 s of a tap or key — opacity only (a transform would capture the kit's fixed stage), 0.16 s, no
  fill mode, off under both Reduce motion settings. A route, a lazy file or a re-render never flashes the page.
- **New and changed guards** (each proved by breaking; how is in each header): `analogy-stage`, `hud-emoji`,
  `game-juice`, `lore-build` (new); `touch-targets` (every control, 19 screens), `live-prompts` (§6–8), `atlas-contrast`
  (reads `[data-glyph]`), `analogies` (its two answer-leak checks read the whole run screen, because the answers moved
  into the stage's controls — wider, not looser). First load: app3.js gained ~0.6 KB (the fade) and saga2.css a few
  rules; everything else is in lazy files — `first-load.cjs` still reads 370 KB of JS for both first screens.

## Road to 4.5, P3 — shell, economy, search (13 Oct 2026) — READ FIRST; it overrides the sections below
Brief rows P3.6, P3.17–P3.21, P3.25–P3.31, under the owner's final calls (which override the brief): **no hats or props on
avatars** — the coin sinks are card frames, name plates, backgrounds and Grand Prix kart/trail skins, never a word, a game,
a mode or a level; **Hive Mind stays as it is**; **Daily Buzz stays its own card**; no streaks or run counts. The rules a
later session keeps:
- **THE ONE PRICE TABLE** (P3.17–P3.20; app3.js `SHOP_KINDS` / `SHOP_ITEMS`, beside `FRAMES`, which is now a filter of it).
  Everything coins buy besides an avatar or a world is a row there, and every row is a LOOK of one of five kinds — frame,
  plate, bg, kart, trail — with only a look's fields (`k id name price about col ms`). A row with `ms` is never sold (it
  opens with its learning milestone — the three Grand Prix trails); a row priced 0 is everyone's. **Add a look as a row,
  never a price anywhere else**: `tests/shop-economy.cjs` (@check, node) fails on a numeric `price:` outside the table in
  app3*.js / saga2.js / family-shell.js, on a row with any other field or kind, on fewer than five rows a week-one child
  can buy at 20–60 coins (15 today, across all five kinds), on a buy that debits anything but its printed price exactly
  once (one ledger line, `-price`, why = `kind:id`), and on a buy that writes anything but the look. It also SCANS every
  shipped script for a coin spend (`spendCoins(`, `shopBuy(`, a wallet `.spend(`) and fails on one it does not know — a
  new spend path must be named there with its reason. **The one buy** is `shopBuy(c, key, spendCoins)`; `shopOwns` /
  `shopWorn` / `shopWear` read and write the stores the looks always had (`c.frames`/`c.frame`; `c.gpGar.own.paint|trail`
  and `.paint|.trail`, the garage's own names) and the new `c.cos = {plate:{id:t}, bg:{id:t}, on:{plate, bg}}`. **Nothing a
  child does not own is ever drawn on them** — every reader goes through `shopWorn`.
- **The Shop** (app3-me.js): Avatars · Worlds · **Extras** (Your card on top — `meCardHTML`, app3-shared.js — then Frames,
  Name plates, Backgrounds) · **Grand Prix** (`#/shop/race`: Kart paint, Trails). Each card is drawn as it will look on THIS
  child (their avatar in the frame, their name on the plate, a kart swatch in the paint). Frames keep `buyFrame` /
  `wearFrame` (avatars-engine reads them); the rest are `buyItem` / `wearItem` (`"plate:"` takes one off). The ledger names a
  purchase in words (`lookLabel`). WALLET_FOR and Help say what coins buy: looks, never words, lessons, games or levels.
- **Where a look shows**: the frame round the avatar in the top bar, the ☰ head, **Home's hello card** (it was promised
  there and never drawn) and Your card; the plate behind the name on Home, in the ☰ head and on Your card (`plated`); the
  background BEHIND THE AVATAR ONLY, never behind text (`cardBg` — so no look can fail contrast); kart paint and the trail
  in the Grand Prix. **Your card** also heads My page. Guard: `tests/shop-looks.cjs` (browser: bought by tap and by key,
  shown on Home, the ☰ head and My page, taken off everywhere, never shown unowned, no price on those screens).
- **THE GARAGE PRINTS NO PRICE** (T3 — one place coins are spent). saga2.js's `GP_PAINTS` / `GP_TRAILS` are read from
  `window.SB_SHOP` (the same rows); `gpOwns` asks `SB_SHOP.owns`. The garage switches between what the child owns, says
  "In the Shop" on the rest, and its one button ("More paint and trails in the Shop") closes the race's menu and opens
  `#/shop/race`. A paint and a trail are LOOKS: the race reads them only to draw (`PAINT`, `TRAILC`). gp-play's §2.7
  garage check was rewritten for it (the Shop sells Honey gold at its printed 40, through the family wallet, once; the
  garage shows it in use; the next race wears it) and gained two: the garage prints no price, and **skins never change
  handling** — the same race, bot and seed in factory paint + road dust and in Honey gold + Sky puffs finish identically.
- **QUOTES ARE WORD-ORIGIN QUOTES** (P3.21). The Quotes tool leads each quote with ONE of its own words and that word's
  origin, both from the library (`quoteWord`, app3-library.js): the quote's own highlighted `hard` word when the library
  holds it with an origin, else its longest 5+-letter word the library holds with an origin; the origin is the record's
  own `o`, plus its etymology line `r` once words-lore lands. 4,948 of 5,189 quotes have one (95%); the rest show without
  the panel. The index is cut from the BOOT tier only (`SB_TIER1_N`, recorded by `trickSeal` when words1 lands), so the
  second shard never changes a quote's word. **The quotes' attributions are still unsourced** — `UNSOURCED_MAX` (data-lint)
  is untouched at 5,189 and nothing was sourced from memory; the counts the Library tile, the page and Progress print are
  unchanged (one-count). Guard: `tests/quote-words.cjs` (@check, node). word-door's allow-list names `quoteWordIx`.
- **HOME'S JOURNEY CARDS SAY ONE SENTENCE** (P3.25): the second card's line (the mistakes deck's was two) and the "You are
  here" card's words. Guard: home-here (the journey cards' copy is one sentence).
- **THE SWITCHER SHOWS EACH CHILD'S LEVEL** (P3.26): family-shell `kidMenu` rows carry `SB_ONE_LEVEL(k).label` for THAT child
  (`.sb-fam-rowl`). Guard: family-topbar. The menu's head said a bee form from `heroLevel` (the per-list evolution
  ladder), so a child read "Larva" in the menu and "Level 8 · Grub" on Home; it says `oneLevel(c).label` now, and its
  coin count went (the Shop row and the header chip both carry it). Guard: one-level.
- **SEARCH FINDS WHAT IS INSIDE A CHAPTER, AND THE MEDALS** (P3.27): `placeIndex` adds each concept chapter's card headings
  (a heading three or more chapters share — "The Root", "The Core" — names no place and is left out) as "In the chapter …",
  opening the chapter through its route (`c|i`, so its lock holds), and every medal name, opening the Medals shelf through
  the ☰ row's opener (`a|drawer|medals`). Both are SECOND to every place (`sec`): a search that found a place still finds
  it first. 733 headings + 80 medals; the place half still costs ~0.1 ms a keystroke. Guard: header-places.
- **A REGION BOARD ZOOMS** (P3.28, trail.js `_az`, `azLive` / `azStep` / `azBar`, action `atlasZoom` in `TRAIL_ACTS`): two
  fingers (listened for on the node they came down on — a render mid-pinch replaces the board, and a detached node no
  longer bubbles to the document), Ctrl + the wheel (a trackpad's pinch), the − / + buttons beside "← The map", and the
  + / = / − / 0 keys. 1× to 2.5×, ×1.25 a step, around the point under the fingers; a region opens as drawn. Only the
  painting and its road scale (`--az` on the board): pins, the stop card and the sign keep their size, every marker has a
  44 px hit area (`.act-board .atlas-sd::after`), the zoomed window keeps its height and pans both ways (`.act-pan.zoomed`,
  `touch-action: pan-x pan-y` so the page is never pinch-zoomed from the board), a picked stop is brought into the window
  with its card (`azAfter`, `_azOwed`), and the camera clamp is re-measured at the new width (the reveal law holds).
  **A camera is never read back from a board that is not laid out.** A re-rendered panorama has no width until its
  `<img>` is laid out — a beat behind even from the cache, more under load — and any camera set on it is clamped to ~0.
  Read back, that 0 became the camera three ways, each seen in a run: the render that ends a pinch (`azStep` read it),
  a render landing mid-pinch (the next move started from the new board's 0,0), and the scroll event the clamp fires (the
  handler copied it into `_mwScroll`). So: `azLive` steps by ARITHMETIC (`(cam + o) × z/z0 − o`; the board is the painting ×
  `--az` both ways) from the KEPT camera (`_mwScroll`, `_azTop`) until the board's camera is real (`pan._camOk`, set by
  `azAfter`, `azStep` and `azLive` on a laid board); `azAfter` and `azStep` put the camera back only once the board is laid
  out (`azLaid`); the scroll handler ignores a board narrower than its window. Guard: atlas-layout §8 (three pinches).
- **ONE TAB-ROOT HEAD** (P3.29, app3 `tabHead`): the Library, Play, My Feed and the Shop name themselves title-LEFT with any
  chips beside the title and their actions right — the Word Atlas's pattern — and carry NO back pill (there is no parent
  to go back to; the hash still handles Back). `pageHead` (pill hard left, title centred) stays for every screen below a
  tab. Guards: back-pill (Play left its pill list; a tab-root block holds all four), feed-screen.
- **KUDOS** (P3.30; app3 `KUDOS`, `kudosChip`; app3-grownups `kudosCard`, `kudosParent`, actions `kudosSend` /
  `kudosGrown`). A sibling, or a grown-up from the Parent Zone (after the PIN — the action refuses anywhere else), sends a
  child one of six FIXED kind lines; nothing is typed, so no child writes free text. Kept on the receiver as
  `{f: sender's first name or '' for a grown-up, m: index, t}`, the newest twelve; never uploaded (PROGRESS_KEYS does not
  carry it). One a day from each sibling; never to yourself. The receiver's Home shows ONE quiet chip (an outline) while
  one is unseen; My page holds them and marks them seen. Guard: `tests/kudos.cjs` (browser).
- **AN ORIGIN NAMES ITS SOURCE DICTIONARY — ONLY WHERE THE DATA NAMES ONE** (P3.31; app3 `etymSource` / `etymSrcHTML`). Only
  the old Word Forge table names a dictionary (149 words, in etym-src.js since 25 Dec 2026), so the
  word card, the set deck and My Feed's origin cards name "Douglas Harper, Online Etymology Dictionary", the row's origin
  and donor form, and its entry — for those 149 words only, read from the data; every other origin names nothing. The
  table is lazy (`forgeData`): until it lands nothing is named. Guard: `tests/etym-source.cjs` (@check, node).
- **First load**: JS 372 KB gz (from 370; the table, the tab head, kudos' chip and the source line are core because a
  first screen or a root script reads them); total 653 / 669 KB — the dead Bizzillionaire CSS paid for the new CSS.
- **Proved by breaking** (each fault put in, the test watched to fail, the file restored byte for byte — harness
  `brk.py` in the session scratchpad):
  - **shop-economy** (node): a row given an `unlock` field → fails ("no row carries anything but a look's fields"); a
    sixth kind `word` → fails; the buy debiting twice → fails (80 for a 40 frame); the buy writing a concept unlock →
    fails ("wrote more than the look"); every 20–60 row repriced at 70 → 2 fail (0 looks, 0 kinds); a new
    `spendCoins(5,'hint')` in app3-gym.js → fails (the spend scan names the line); the garage authoring a `price:40` paint
    → fails ("one table").
  - **etym-source** (node): a fallback dictionary typed in → 3 fail (7,486 library words suddenly "sourced"); the name
    typed instead of read from the table → fails; the feed's insertion taken out → fails — and FIRST it did not: the
    wiring check only asked that `etymSrcHTML(lw[1])` was called, so it was strengthened to require the line reach the
    card (`h.replace(… src + …)`); the word card dropping the line → fails.
  - **quote-words** (node): the index cut from the whole corpus (not the boot tier) → "the second shard does not change
    it" fails; the hard word passed over → fails (296 quotes); the origin printed from a typed map → fails (4,948).
    The determinism check first cleared only one of its two caches and so could not fail; both are cleared now.
  - **shop-looks**: `plated()` ignoring what is worn → 6 fail; `cardBg()` drawing a background the child does not own →
    2 fail.
  - **gp-play**: the garage selling again → "prints no price" fails (9 buy buttons); a painted kart pulling 5% harder →
    "skins never change handling" fails (56.03 s vs 56.7 s).
  - **home-here**: the deck's old two-sentence line → 2 fail. **back-pill**: Play's old `pageHead` → fails.
    **feed-screen**: the feed's old head → 4 fail. **family-topbar**: every row reading the active child's level →
    fails. **one-level**: the menu's head reading `heroLevel`'s form again → fails ("Ahana Larva").
    **daily-buzz**: the message's `.dz-host` rule taken out → fails (no Fraunces).
  - **kudos**: a text box on the card → 2 fail; the once-a-day rule taken out → 4 fail; `kudosGrown` without its Parent
    Zone check → 4 fail.
  - **header-places**: the contents taken out of the index → fails; a medal opening Home → 2 fail; the contents ranked
    with the places → 2 fail — after a first version of that check ("meadow" keeps The Meadow first) passed with the
    fault in, because no heading or medal matches "meadow"; the check now FINDS a query a heading outmatches ("closed").
  - **atlas-layout §8**: the 44px `::after` hidden → fails; the clamp measured against a doubly-zoomed width → fails;
    the point under the fingers not kept → fails — after the first run let it through at a 3% tolerance (5.6% → 2.9%
    of a board that starts at its left edge); 0.5% now, the gesture holds to 0.0%. The first version of the clamp
    break (azLive not re-measuring) could not fail: every step ends in a render, and mwClamp measures the zoomed width.
    **Then the final runs caught a real fault in the zoom**, twice: "stays put" failed with the very numbers of the
    break (5.6% → 2.9%) on the fixed code, and in reruns 5.6% → 4.0% — a camera read back from a board whose painting
    was not laid out (above). It passed before only by timing. Two more pinches now FORCE the slow machine — the render
    that ends a pinch, and a render in the middle of one, each with its painting held back — and each break was watched
    to fail: `azLaid` putting the camera back at once → 2 fail; `azLive` reading the new board's scroll → the mid-pinch
    check fails (5.8% → 3.4%); the scroll handler's guard taken out → the same; no focal step at all → all three fail.
    Two §8 checks had raced a lazy file's re-render with a fixed sleep (the earned-edge check once measured a DETACHED
    board: NaN%); both now wait on the state — the board laid out, its camera back, the card still. The earned-edge check
    now also asks that the window REACHES the edge (a camera lost on a render passed it before): the clamp made to stop
    10% short → fails (24.8% vs 27.5%). The zoomed stop-card check could not fail without the owed scroll (panTo moves
    the camera sideways, and the three stops sat in view): the window is now turned away from each stop before it is
    picked, and `azAfter` without its owed scroll → fails (all three cards below the window).
  - **mobile-layout caught a real fault on its first run**: deleting the Bizzillionaire CSS took the Vocabulary card's
    `.voc-nav` wrap rule with it (it sat inside that block), and #/vocab went 391 px wide on a 390 phone. Restored.
  - **The header search double-escaped its descriptions** (`esc(trunc(…))`, and `trunc` escapes): a chapter named
    "Vowels & Magic E" showed "&amp;". Fixed while proving the ranking check.

## The road to 4.5 — P0: tabs, shell, the analogy gate (10 Oct 2026) — READ FIRST; it overrides the sections below
Brief: the family v5 audit's "road to 4.5" (owner decisions final, 10 Oct 2026). What this batch changed, and the rules:
- **Six tabs, Word Gym under Word Atlas** (owner: "Home · Word Atlas · Analogies · Library · Play · My Feed. Word Gym
  stops being a top tab. It becomes the second sub-nav of Word Atlas (Atlas | Gym)"). `NAV_TABS()` draws both bars;
  `atlasSubNav(on)` (app3) is the sub-nav — two chips, `aria-current` on the one you are on, 44px, never accent-filled —
  drawn at the top of the Atlas overview (trail.js `viewAtlas`) and of the Word Gym (`coachTrain` top bar, `viewQuest`).
  The Word Gym keeps nav `coach`, route `#/practice` (its first-visit chooser `quest`, `#/quest`); `atlasTabOn()` lights
  the Word Atlas tab for the map, an Atlas drill and every Word Gym screen (`gymNav`). `#/gym` and `#/gym/<mode>` are
  still the Spelling Gym on Play (games spec §4.2). The phone bar's 7-tab label shrink is deleted. Desktop tabs carry
  `aria-current` too. Guard: `tests/word-gym.cjs` (rewritten for the decision).
- **The family shell check passes with NO allowance**: `checkShell(page,{phone,bee:true})` returns [] on Home, desk and
  phone, light and dusk, for a child (five tabs while analogies are gated) and a tester (six). `tests/feed-screen.cjs`
  carries no ownerHome / ownerTabs filter any more.
- **Home's row 2 is two cards again** (P0.2): "You are here" (`homeHereCard`, now map-over-words at every width) and
  `homeSecondCard` — the MISTAKES DECK when revision words are due (`homeDueWords`: a word missed on an earlier day, or a
  slipped mastery record whose gap is over — the same "due" as bee-feed `dueOf`; opens Your Revisions), else the ANALOGY
  ATLAS through the gate, else (gated) the SPELLING GYM. Code-drawn (gradient + glyph), no painting — first-load budget.
  Its button is an outline; Continue stays the one filled button. Two columns from 900px, 547px each at 1280.
- **"Stop n of N" is the board's own count** (P0.16, `SB_TRAIL_NEXT().stop/.stops`, unchanged) and the strip beside
  Continue carries a **"N words mastered this week" chip** (`.sb-home-mast`, `weekProgress(c).words`: mastered on evidence
  since Monday, legacy marks excluded; nought says nought). Guard: `tests/home-here.cjs`.
- **THE ANALOGY GATE** (P0.4/P0.5): `window.SB_ANL_RELEASED=false;` (app3, above NAV_TABS) is the one release line.
  `anlOpen()` = released, or `testerOn()` (= `state.devUnlock || state.tester`). Closed, NOTHING analogy reaches a child:
  no Analogies tab, no Mock Analogy Bee card (`playCardShown`; `app.playCard` refuses an unshown card), no Link Finder
  banner, no search place, `openAnalogies`/`openAnlTool`/`openAnlBee` land on Home (the Library for links) and fetch
  nothing, `viewApp` re-homes any analogy nav before drawing, `#/links/link/…` fetches nothing, and bee-feed's `pool()`
  drops kind `analogy` (the session signature carries the gate). Word Forge's sign-off gate opens to `testerOn()` too.
  **Tester mode** is the grown-up's: Settings → Grown-ups → Testing tools → Tester mode (`toggleTester`, PIN to switch
  on, never to switch off), or **`?tester=1`**, which family-shell applies only after the grown-up PIN (the address is
  applied first as a child meets it, then the PIN; a right PIN switches it on and re-opens the address); `?tester=0`
  switches it off. Device key `tester` (`sb_tester`), like `devunlock`. Guards: `tests/analogy-gate.cjs` (browser: a
  child by tap and typed address, the PIN, a tester's every surface) and **`tests/analogy-release.cjs`** (node, data
  gate): the flag is one literal line, and if it is ever true EVERY item in analogy-data.js needs three passes in
  `analogy-review/analogy-review.json` — rows `{item, round, verdict, reason}` (+ optional `sig` =
  `JSON.stringify(SB_ANALOGY.items[id])`, which must still match), the LAST row per item and round decides, a missing
  ledger is zero passes. Shared rule: `tests/lib/analogy-release.cjs`. **Round 3 must write a row for every item** (not
  only the disagreements and the 10% sample) or those items never reach three passes.
- **Mock Analogy Bee seats Mock Bee's cast** (P0.9/P0.10): `MOCKBEE.rivals(mine)` (mockbee.js, now with `age`/`voc` and
  an optional face to avoid) is the one cast; analogy.js `castFor()` takes the seven nearest the bee's level by the
  cast's own `lvl`, Mock Bee's names and faces (`faceOf` → `alt` for the child's own face), chance from `voc`.
  `openAnlBee` loads `['analogy','mockbee']`. Guard: `tests/analogies.cjs` (now opened in tester mode).
- **T3** (P0.29/P0.30): the child's Atlas line "More continents come with the Advanced Pack" is words only (no "Show a
  grown-up"); the door is ONE quiet line in the Parent Zone (`advParentLine` → `ultraUpsell`, behind the PIN). The
  Library's locked shelf says "Comes with the family plan" — no 👑, no plan name. Guards: `trust-v2.cjs` §8b,
  `atlas-layout.cjs` §3.
- **Tests in a worktree need `node_modules`** (esbuild for first-load's minify, axe-core for feed-screen's contrast):
  symlink the main checkout's `spellbound-app/node_modules` into the worktree, or both fail for the wrong reason.

## Road to 4.5, P1 — placement, grade map, objectives (10 Oct 2026) — READ FIRST; it overrides the sections below
Brief rows P1.7–P1.10, P1.15, P1.22, under the owner's final calls (which override the brief): onboarding keeps ONE
decision per step; placement is its OWN step and only recommends; buddy and world stay separate (P1.23's merge is
rejected); the grade map is US grade / UK year / CBSE class with a source on every row. The rules a later session keeps:
- **Onboarding steps are read by KEY, never by number** (`onbKeys()` / `onbKey()`, app3): `name → age → [place] →
  buddy → world → goal`. The `place` step exists only for `ONB_PLACE_BANDS` = 11–13 and 14–18 ("10+"), so a step's
  index moves with the band — never write `onbStep===3` again. The COPPA notice stays on `name`. The dashed
  "Find my word difficulty first" card on the goal step is GONE (P1.7: a step, not a card); the old band-ladder test
  (`startLevelTest`, nav `leveltest`) still exists for the word-difficulty page only. Supersedes "FIVE STEPS" below
  (five, or six for 11+) and FIX-BEE's '"Find my level" is a setup choice'.
- **The first free world is PRESELECTED** (`onbNext` sets `draft.theme` on arriving at `world`; P1.22). The look
  changes only when a world is tapped; `_finishOnb` takes `draft.theme` (a free one) and makes it the live theme.
- **Taps to the first word (P1.22, counted by `tests/first-run.cjs` with real clicks): 7** for an 8–10 child who
  keeps the preselected band (Start free · name box · Continue ×4 · Start spelling; 8 if they tap another band);
  **5** for an 11+ child, whose first word is placement's (Start free · name box · Continue · band · Continue). The
  full 11+ setup is those 5, the twelve words, the choice, then Continue ×3 and Start spelling.
- **PLACEMENT** (`placement.js`, lazy group `placement` with `placement-data.js`): its own step; first twelve words
  (a box, the word SPOKEN, the meaning as a hint, never the word in print, no right/wrong per word — the missed ones
  are listed with their spellings after the twelfth), then ONE decision: the suggested start region, preselected,
  with one easier and one harder beside it (`SB_PLACE.options`). Keyboard (Enter, R to hear again) and touch (foot
  "Next word", "Hear it again", "Skip — start at the beginning"). Skipped or not offered → the A8 first word as before;
  placed → "Start spelling" goes straight INTO the chosen stop's lesson (`app.goStep`), the twelve were the first words.
  **It writes no mastery, no coins, no band** — a measurement is not practice — only `c.trail.start`.
- **The engine is pure and deterministic** (no Math.random — `tests/placement.cjs` makes it throw): a level is a
  START REGION 0–8; P(right) = .85 below the level · .40 at it · .15 one above · .10 beyond; the next region is the one
  minimising expected posterior entropy, ≤4 asks a region; suggestion = most likely level (ties to the easier); the
  prior leans by band (11–13 → Forum, 14–18 → Storm) but is broad. Validated (P1.8): a bot of known level is placed
  EXACTLY at all 9 levels × 2 bands; 810 runs with one answer in 6/5/4 flipped, slipped or lucky all land within one
  region; a bot on the library's difficulty scale lands within one; scattered 10% noise: 99.1% within one (ceiling 1%),
  measured on 54,000 runs since 19 Dec 2026 (the old 1,080 failed a good engine about one draw in three and passed a worse one
  one in three — the band audit turned it red with no engine change; tests/placement.cjs's header has the numbers).
  Re-run the test after touching the constants, the prior or the data — never retune to the test's bots alone.
- **The words are CUT, never typed**: `node tools/build-placement.cjs` (through `tools/feed-corpus.cjs`, as the page
  loads the corpus) takes each region's words from its own Tier-1 stops at the library band `y = region + 1` (the road
  read as a difficulty ladder: a region's FIRST set is its easiest — the Big Stage's opens "strut, pity" — so S1 words
  would place every decent speller at the end). Filters: plain a–z 4–14 letters, a clip, a clean meaning that does not
  carry the word's first five letters, no homophone / two-pronunciation / marked spelling, no stop that teaches
  homophones, homonyms or accent marks, no meaning naming a faith, kid-safe at age 9, no two words sharing six letters.
  `tests/placement.cjs` rebuilds and compares — change the corpus or the trail → re-run the tool.
- **THE START LINE** (`startIdx`/`reachIn`/`reach` — in trail-home.js's `SB_TRAIL_FRONT` since P1.13 step 3; trail.js builds its own from it): `c.trail.start = {u, act, pick, rec, n, ok, at}`. It
  moves only where the walk BEGINS (Tier 1, Honey course). `reach` = first unwalked node at/after the start — EVERY lock
  reads it (trailUnit/trailChk, SB_TRAIL_OPEN, the act board, the list view, the overview pins); `frontier` = where
  Continue goes (reach, or, once the road from the start is walked to its end, the first unwalked stop behind it). With
  no start line both are the old frontier — a child never placed sees no change. Nothing before the start is marked
  walked; those stops stay open (pins 'open' on the overview, 'part' on Home's map, never fogged); the lap still needs
  every stop walked. `SB_TRAIL_NEXT().done` counts WALKED stops (the report card prints it). Guard: `placement-step.cjs`.
- **THE GRADE MAP** (P1.9): `grade-map/grade-map.json` is the research record (12 documents fetched from verified public
  mirrors because the official hosts were blocked; each `url` is the official location, `fetched_from` the mirror,
  `sha256` or `via` a hashed document). The page reads `grade-map-data.js`, WRITTEN by `node tools/build-grade-map.cjs`
  (refuses a map that breaks the rules) — never edit it by hand. Rules (`tests/grade-map.cjs`, @check, data gate):
  every region row cites a document; a stop that claims a grade/year/class cites a document OF THAT FRAMEWORK; a stop
  with no source says "not mapped" in all three; the regions and their 128 stops match `SB_TRAIL` exactly. Coverage
  today: 110 stops mapped to at least one framework, 18 "not mapped" in all three; US 100/128 · UK 108/128 · CBSE 29/128
  (only the Class IX 2026-27 English curriculum was found; no CBSE 3–8 document). Extend ONLY with a cited document,
  and re-fetch from the official hosts before publishing. Shown only on the report card (Parent Zone, behind the PIN).
- **"I CAN…" OBJECTIVES** (P1.10, `objectives.js`, `SB_OBJ`, lazy in `atlas` and `curriculum`): one per concept
  category of a region (the chapter's `category` before " — "), 22 over the nine regions, every stop in exactly one.
  The only authored words are `CAN` (one sentence per category); every example in its brackets must appear in a title of
  its own stops (`tests/objectives.cjs`, @check). Linked to its stops (opened through `trailUnit`) and to each stop's
  Practice and Quiz. **Moved ONLY by evidence**: recomputed from `c.mast` on every read over the words of its stops'
  pools and teaching words — SECURE at `SECURE_AT` (10) words mastered on evidence; a slipped word comes out at once;
  legacy marks, stops walked, time, XP and coins are not inputs. Child: quiet lines under the region board's "What
  you'll master here" (the sentence without its examples, a ✓ when secure, "N mastered", never a total). Grown-up: the
  report card's "What they can do, region by region" — objectives with evidence and stop links, the grade map per
  region and per stop, and the documents. The current region opens by default (`reportCard().progress.atlas.act`).
- **RESUME** (P1.15, app3 `resumeMark`/`resumeClear`/`resumeOf`/`app.resumeDrill`, family-shell `goNext`): an Atlas
  stop's drill (`trailReturn`, nav `train`) is kept on the child as `c.resume` while unfinished — written at start and
  on every card advance, deleted when it finishes — and Continue (Home, drawer, `#/continue`, `?from=hive`) goes back
  to THAT card, same words, same order, same score, before it considers the map. Resuming scores nothing. Per child;
  older than `RESUME_DAYS` (14) is ignored. Guard: `tests/drill-resume.cjs` (a reload in the middle).
- **Lazy, never first load**: boot-lazy `placement` (placement-data.js + placement.js), `objectives` (in `atlas`),
  `gradeMap` + `curriculum` (report card). Nothing was added to index.html.
- **Proved by breaking** (each fault put back in a scratch copy, the test watched to fail): grade-map — a hand edit to
  grade-map-data.js (2 fail), a mapped stop's sources removed in the record (3), plus eight planted faults inside the
  test itself; objectives — an example no stop teaches, legacy marks counted, secure one word late, box-1 counted as
  mastered; placement (node) — a hand-edited word, Math.random in the choice, eleven words, a model that expects no
  slips, a non-adaptive run, a choice of two easier; placement-step — world not preselected, start line ignored, the
  next stop opening one early, a coin per placement word, a mastery record per placement word (caught only by the
  second-child walk: a first child does not exist yet), the stops before the start marked walked, the word printed on
  the step (the first version of that check read textContent and MISSED it — "start.antithesisWord" has no word
  boundary; it reads every text node and attribute now); drill-resume — no mark on a card advance, Continue not asking,
  a finished drill not cleared; onboarding-age — placement offered to 8–10; onboarding-layout — the placement card
  spilling (and its new "skipped" screen caught a real fault the first time it ran: a 44% card, now filled with the
  start it names); first-run — the world needing a tap again (11 taps), the 11+ first word printed.
- `tests/pin-mandatory.cjs`'s known pre-existing failure ("a second boot migrates nothing and keeps the same record")
  passed on this batch's runs, so it is intermittent; this batch did not touch it — it is not fixed, only not seen.

## Road to 4.5, P1 — the app3 split (P1.13 steps 2–3, 10 Oct 2026) — READ FIRST; it overrides the sections below
The P1 exit gate's last item: **first-load JS ≤ 400 KB gzip — met, and a hard limit now** (`tests/first-load.cjs`: new
visitor and returning speller **370 KB** each, from 905 / 980 at the start of the day; the table is below). Step 1 (the
boot word tier) is the section below; the plan, and where the code corrected it, is `docs/first-load-plan.md`. Step 2
split `app3.js` by screen; step 3 took the Word Atlas off the first screens.
- **WHICH FILE HOLDS WHICH SCREEN.** `app3.js` keeps what the first screens and the shell draw (render, viewApp's chain,
  Home, the landing, onboarding, Settings, the drawer, the top bar, the Word Atlas's doors), the core of the action table,
  every name another file reads by bare name, and everything those reach. Each screen's own code is a lazy classic
  script, moved VERBATIM:

  | file (boot-lazy name) | screens (navs) and pop-ups |
  |---|---|
  | `app3-library.js` (`scrLib`) | explore, builder, vocab, journeys, themes, concepts (the list), figurative, ipatrain, typing, quotes, trivtrain, finder; the word card, quote-word, set-deck, full-list and trivia-list pop-ups |
  | `app3-gym.js` (`scrGym`) | coach, quest, train (the drill), levelup, revisions, traps, coachdesk, leveltest, firstword |
  | `app3-grownups.js` (`scrGrown`) | progress / parent (the report card), the plan, the cloud and account sheets |
  | `app3-games.js` (`scrGames`) | games (and sq / trivia), daily, dailybuzz, forge, gym (the hall's shell) |
  | `app3-me.js` (`scrMe`) | collection, shop, evolution, help, the wallet sheet — reads no word, so its group carries no `words1` |
  | `app3-tools.js` (`scrTools`) | debug, voicetest, evofeedback |
  | `app3-shared.js` (`scrShared`) | what two or more of those share; runs first (DEPS) |
  | `trail.js` (`trailCode`, in the `atlas` group) | the Word Atlas itself (step 3); Home reads the road from `trail-home.js` |

- **THE THREE DOORS — the only ways app3.js reaches a lazy file's code** (a name in a lazy file does not exist until the
  file has run, so anywhere else is a ReferenceError):
  1. **viewApp's guard** above the dispatch chain: `SCR_NAV[S.nav]` (nav → group) or, for a word screen, `words1`; until
     the group is in, the hive loader and `lazyNeed(group, render)`. Then the chain's branch names the view.
  2. **`scrDraw(group, () => viewX())`** for a pop-up in `overlays()`, behind its flag (`if(S.walletOpen) …`). **Always
     an arrow**: a bare `viewX` argument is read before scrDraw can hold it.
  3. **The stubs**: every lazy action is named in `SCR_ACTS` (app3.js, one line per file); `scrStub(group, name)` stands
     in on `app` until the file's own `Object.assign(app, {…})` replaces it — a call (data-act, a key, a route, a search
     place, another file) loads the group and runs with the same arguments. `TRAIL_ACTS` does the same for trail.js's
     actions (group `atlas`); a new trail.js action is named there too.
- **An engine never lands before the screen that hosts it.** The Spelling Gym's group (`gym`) carries `scrShared` +
  `scrGames`: gym.js's `open()` starts a round as soon as its group is in, and its keys reach only DOM on the page, so a
  mode "ready" on no screen lost its first Enter (spelling-gym T3 caught it; screens-lazy §3 holds it with the screen
  file slowed on the wire). An engine whose host view is in a lazy file carries that file's group the same way.
- **boot-lazy streams the big data ONE FILE AT A TIME** (`HEAVY_MAX`, the `HEAVY` names: the word shards, etymology,
  senses, synonyms, the voice index…); everything else — a screen's code, a library chunk — streams as it always did,
  so a screen never waits behind 14 MB of words. A door can ask for a dozen files at once (the drill: `card` + `audio`,
  six of them megabytes); all at once, Chromium's script-streaming parse — a parse short of bytes holds its worker until
  the next chunk — starved its three-worker pool on a four-core machine and the page froze mid-frame for good: traced
  (three `v8.parseOnBackground` that never ended, the main thread stuck behind them); hash-nav §6 hung one run in four.
  Never raise it to "load faster". The order of the big files (`nextScript`): what a DOOR waits on, then what a KICK
  started (data a screen draws without), then the IDLE queue; a kick's big files and the idle queue wait for a pause in
  the child's input and for the screen to SETTLE (`QUIET_MS` after a door's last file landed — a 14 MB shard landing
  mid-lookup is a Finder word that takes seconds; every landing redraws the app, and the idle queue resuming at once
  put a redraw on top of the screen that had just appeared: mockbee-stage's lobby). A door asking for a kick's or the
  idle queue's file promotes it; `need(what, cb, lvl)` takes the level, and KICKS and the header search's focus pass
  `KICK`. A first cut also held everything else to two in flight; it froze nothing more and made every lazy screen
  slower — the suite's timing tests said so, one different one each run. The Word Finder's guard group is `scrFinder`
  (its code, no word tier): it draws at once and the words arrive while it is open. daily-bee's reload block runs in a
  persistent profile (P0.18's cure). Guard: screens-lazy §3 (a dozen-file door streams its big data one at a time, and
  the Word Gym's code lands before the second word shard).
- **Never ask boot-lazy for many big files at once outside HEAVY or the chunk lane.** Three or more megabyte scripts
  streaming together can freeze the page for good on a four-core machine (seen twice: the drill's door, 10 Oct; the whole
  library, 15 Oct — `WF_MAX`). A new family of big files gets HEAVY or a capped lane of its own, never MAX_INFLIGHT.
- **Rules a later session keeps:**
  - Everything stays a deferred/injected CLASSIC script: no modules, no bundler, `"use strict"` first in every lazy file,
    and `app` stays app3.js's top-level const (lazy files `Object.assign(app, …)`). The source stays readable — deploy
    minifies a copy. **Never snapshot a deferred global into a const.**
  - **A screen file names only app3.js's names, app3-shared.js's and its own; app3-shared.js only app3.js's.** No other
    shipped file (root scripts, saga-art/, index.html's inline scripts) names a lazy file's code. No top-level name is
    declared in two app3 files. Home's own buttons are app3's — a door on a first screen is never a stub.
  - A lazy screen group carries `words1` and `scrShared`; the Library, the Word Gym and the report card also carry `trail`
    + `trailCode` (a concept's lock and a drill's report are the Atlas's). Every lazy file is on the idle queue, right after the word tier,
    so the next screen is usually in before the tap, and offline after the first visit (sw.js caches what is fetched).
  - **To add a screen:** write its view, helpers and actions in the file of its family (or a new `app3-<x>.js`: REG, a
    GROUP with `words1` + `scrShared` + itself, DEPS on `scrShared`, IDLE, and its group in `SCR_GROUP`); add its nav to
    `SCR_NAV`; put its actions in that file's `Object.assign(app, {…})` AND name them in that file's `SCR_ACTS` line; a
    pop-up goes in `overlays()` as `if(S.flag) h+=scrDraw('<grp>',()=>viewX());`. A first screen's code stays in
    app3.js. **To move code back into app3.js** (a first screen or another file needs it): move it verbatim, take it out
    of the lazy file and out of `SCR_ACTS`.
  - **Tests**: one that calls a lazy file's function inside `page.evaluate`, or sets `state.nav` straight to a lazy
    screen, first waits for its group (`SB_LAZY.need('scrGrown', …)`) — `backup-restore`, `trust-v2`, `pin-mandatory`,
    `question-leaks`, `ux-826`, `atlas-stars`, `set-deck`, `live-prompts`, `wallet-coins` do; `word-gym`'s settle and
    `back-pill` wait for the hive loader to go. A fixed sleep after a door is not enough any more: the screen's code
    may still be on its way. One that reads app3's code AS
    TEXT reads `tests/lib/app3-src.cjs` (`all`, `files`, `body`, `fileOf`): `data-lint`, `gym-source`, `coach-rules`,
    `word-bank`, `library-chunks` (its anchor now ends at `function finderResults(`), `loading-state`, `no-random`,
    `one-count`, `trust-v2`, `ux-826`, `home-continue`; `word-door`'s allow-list names the readers under their new
    files; `asset-budget`'s eager-image list names `app3-library.js` for the shelf.
- **THE MOVER WAS ONE-TIME, THE GUARDS ARE NOT.** The split was computed from app3's syntax tree (the core = the first
  screens + the shell + every action a painted thing names + every name another file reads + everything a node nothing
  reaches names, iterated; a screen's file = what only its screens reach; shared = 2+ files). `tools/app3-split-map.cjs`
  still measures app3.js (the core now). Guards: **`tests/app3-split.cjs`** (@check, node: the files, one home per name,
  the three doors, each file's reach, no other file reaching in, the stub table both ways) and **`tests/screens-lazy.cjs`**
  (browser: every lazy nav from a cold page, every lazy address, a stub call, the wallet and word-card pop-ups, the gym's
  host, file://).
- **Step 3 — Home's Atlas card without the Atlas.** `trail-home.js` (boot) holds `SB_TRAIL_FRONT(T)` — the road's
  arithmetic (lap, walked maps, `seq`, `passedNode`, the start line, `reachIn` / `reach` / `frontier`), ONE copy, over a
  curriculum getter — plus `SB_ATLAS_PINS`, `SB_TRAIL_NEXT`, `SB_TRAIL_HERE`, `SB_TRAIL_STOPS`. They read
  `SB_TRAIL || SB_TRAIL_HOME`: `trail-home-data.js` (boot, ~5 KB gz) is the ROAD cut from trail-data.js by
  `node tools/build-trail-home.cjs` — **never edited by hand; rerun the tool whenever trail-data.js changes**. The road's
  three scripts come BEFORE app3.js in index.html, so app3's very first render knows the next stop (the hello picks
  from it — trust-v2's quiet child). `trail.js`
  destructures its helpers from `SB_TRAIL_FRONT` over the full curriculum and is lazy (`trailCode`, DEPS `trail`).
  **Change the frontier in trail-home.js, and only there.** **FIRST is gone** — nothing is fetched before the first tap;
  boot-lazy renders every first screen once at DOMContentLoaded (worlds4's late worlds). wordband.js's region,
  `wohBandNow`, the drawer's `atlasSub` and `SB_COUNT.regions` read the road too, so the hello, the word of the hour and
  the card all draw at first paint. Guard: **`tests/trail-home.cjs`** (@check, node: generated; the three readings equal
  from the road and from the whole curriculum for 322 children; no second copy in trail.js; wiring), with home-here,
  placement-step, home-continue and home-first-paint in the browser (the card at first paint, no Atlas file asked for).
  `feed-content`'s "built from the same function" check reads seq() from trail-home.js now.
- **Measured** (`tests/first-load.cjs`, minified + gzip as deploy ships; JS = what the server sent):

  | | start of day | step 1 (word tier) | step 2 (app3 split) | step 3 (Atlas) |
  |---|---:|---:|---:|---:|
  | new visitor JS / total (KB) | 905 / 1184 | 554 / 833 | 411 / 691 | **370** / 650 |
  | returning speller JS / total (KB) | 980 / 1276 | 629 / 909 | 487 / 782 | **370** / 666 |

  app3.js went 307 → 165 KB gz (core + stubs); the seven lazy app3 files are ~157 KB gz between them; trail.js (48) and
  trail-data.js (76) left both first screens for trail-home.js + its data (~7). The ceilings are those plus ~2%, and
  **400 KB of JS is a hard line for both screens** whatever the ratchet says — never raise it; take something off a first
  screen instead (the levers left are in `docs/first-load-plan.md`).

## Road to 4.5, P1 — the boot word tier is lazy (P1.13 step 1, 10 Oct 2026) — READ FIRST; it overrides the sections below
The plan is `docs/first-load-plan.md` step 1. `words-data.js` + `words-extra.js` + `words-patch.js` (~368 KB gz) are no
longer boot scripts. The rules a later session keeps:
- **THE CURRICULUM IS GENERATED DATA.** `node tools/build-curriculum.cjs` runs app3's OWN algorithms
  (`buildDefaultStages`, `buildJourneySorted`, `wohBandPool`, pulled out of the source by `tools/app3-closure.cjs`) over
  the boot tier, loaded as the page loads it, and writes:
  - `curriculum-data.js` (a BOOT script, ~17 KB gz): `SB_CURRICULUM.stages` (the 20 default stages as words) and
    `.woh` (the word of the hour's seed: every k-th word of each band's pool, ≤160 a band, with the respelling and the
    meaning as far as the tile's `trunc(d,84)` reads);
  - `curriculum-ladder.js` (lazy, in the `words1` bundle): `SB_CURRICULUM.ladder`, the Journey order.
  Never edit either; change the words or the algorithm and re-run. `tests/curriculum.cjs` (@check, node) rebuilds,
  compares, and runs app3's runtime `defaultStages()` / `journeySorted()` / `journeyStages()` against the algorithms —
  the same record OBJECTS.
- **What the data froze, measured on the build before** (a returning speller's first render, probe in the session):
  the 20 stages and the 7,571-word ladder are byte-identical to it; Home's every card is identical except the word of
  the hour (the seed is thinned, so the hour's word differs); 103 of 105 lists are identical for a child on the default
  list, the journey, or a theme. The two that differ were TIMING-DEPENDENT before and are now each list's steady state:
  - the default stages of a child NOT on the default list (built from 41,000 words if the first call came after the
    second shard) — now always the boot tier's;
  - the Journey of a child NOT on the journey (the Scripps winners sprinkled in if `scripps-data.js` had landed first) —
    now never sprinkled, which is what every child ON the journey has always climbed (`_journeyStages` was memoised at
    their first render, before the lazy Scripps file). **Sprinkling is an owner's call, made as data — never by timing.**
  - **Boot-tier records carry no homophone bonus** (`trickSeal`, run when `words1` lands): every returning first render
    scored them before `sounds-data.js` landed, and every list order a child saw was built on that. Keep it, or
    regenerate and say what changed.
- **`words1` is a BUNDLE** (boot-lazy REG value is an array: the three files then the ladder, inserted `async=false`,
  one `sb-lazy` when the last has run). It is first on the idle queue (the first tap starts it) and in every group a word
  is read through; `words2` and `sents` DEPEND on it (they land on its records, in order). **`window.SB_DATA` is ONE
  object** created by boot-lazy: an assignment to it merges (`words-data.js` and every tool that rewrites it keep their
  `window.SB_DATA={…}` form), and app.js's `const SB_DATA` is that object.
- **Nothing that starts a drill or shows a meaning runs before the tier:** `tapAct` (app3) holds a tap in the app
  until `words1` lands (the hive loader covers the screen; one tap; `WORDLESS` are the shell's own controls and Home;
  `setNav('parent')` goes straight to the PIN); typing never waits; `applyRoute` holds an address the same way
  (`ROUTE_WORDLESS`), and the tester PIN waits for a held address; `onbNext` holds the end of setup; viewApp's
  `NAV_WORDLESS` guard draws the hive loader for a word screen reached any other way. On `words1` app3's listener scores
  the tier (`trickSeal`) and drops EVERY pool built without it. Before it, `defaultStages()` / `journeySorted()` are
  thin `{w}` records from the data and are never memoised; `wordsIn()` is the one question.
- **Home reads no word record.** viewHome's fourteen dead locals that counted the active list (and made every boot record
  a first-paint read) are deleted; the woh tile draws the seed (`wohSeed`, pinned by `settled`), and `openWordCard`
  opens the full record. `?demo`'s sample words come from `SB_CURRICULUM.stages`.
- **Offline**: a device that was never tapped online has no words offline; the first tap's idle queue fetches the tier
  and the worker keeps it (`offline-pwa` asks for it as that tap would).
- **Tests**: `tests/curriculum.cjs` (node), `tests/words-lazy.cjs` (browser: Home without the tier and when it lands, the
  live curriculum on the page's records, the seal with `SB_HOM` landed first, a tap and an address before the tier,
  setup's first word, file://). A test that calls into the corpus right after boot asks for `words1` first (or uses a
  group that carries it). `word-band` §6c draws the hour from the seed; `word-door` allows `trickSeal`.
- **Proved by breaking:** curriculum — a hand edit in the data (3 fail), the homophone bonus on the tier (3), the Scripps
  sprinkle back (1), the thin ladder memoised (2), `words-data.js` back in index.html (1); words-lazy — the seed unused
  (3), the seed's respelling dropped (1), no tap gate (1), the tier unsealed (1), the seal with `SB_HOM` in hand (1), the
  bundle async / out of order (3), setup not waiting (1: the first word was "bee").

## Road to 4.5, P1 — load weight (10 Oct 2026) — READ FIRST; it overrides the sections below
Brief rows P1.12 (the dictionary), P1.14 (asset weight) and P1.13 outside app3.js (first-load JS). app3.js was NOT split
here; another batch was editing it. The plan for that split is **`docs/first-load-plan.md`**: per-file numbers, what
reads the boot word shard at first paint, the files app3 splits into and in what order, and the budget after each step.
- **THE 130k LIBRARY IS LETTERED CHUNKS (P1.12).** `words-full.js` (45 MB) and `words-hard.js` stay the **source** in
  the repo. Every tool and data test reads them, and nothing on the site fetches either.
  - **The generator.** `node tools/library-chunks.cjs` cuts both into `words-full/`. It writes `index.js`
    (`SB_FULL_IX`: each chunk's lowest headword `b`, its file `f`, the record counts, and the ORDER of both sources
    as run-length pairs `seq`/`hseq`) and 86 chunks. Each chunk is ≤ ~200 KB gz, holds `c` (its core records) and
    `h` (its shard records) as JSON strings in source order, and is "a letter, or a stretch of one": a letter over
    `CAP` splits by its next letters, and accented headwords go to `accents.js`.
  - **Never edit a chunk.** Change the source and re-run the tool. `--check` compares; `--stats` prints the plan.
    `tests/library-chunks.cjs` (@check, node) rebuilds and compares byte for byte. It also asserts that:
    - `library.js` rebuilds both source arrays EXACTLY (records and order);
    - the cut partitions headwords by key;
    - a lookup is one chunk and never comes back empty;
    - chunks are ≤ 220 KB gz;
    - app3's `fullClean` + `hardInto` serve the same words through either door;
    - nothing shipped fetches the sources;
    - the deploy scripts keep the sources off the site.
  - **The reader.** **`library.js` (`SB_LIB`, boot-lazy `library`, index first via `libIndex`)** is the only reader.
    - `chunkFor(q)` names the ONE chunk at q's place. `forKey(q, cb)` returns its raw records, or null while it
      loads. `namesFor(q)` gives every chunk a prefix could touch. `all(cb)` rebuilds the whole library in source
      order.
    - It registers chunks in boot-lazy as `wf:<chunk>`, so they are stamped, fire `sb-lazy`, re-render and are
      cached offline as fetched.
  - **What app3 does with them.** app3 owns what a child sees.
    - `fullClean` (safeWord + fixCore) and `hardInto` (the shard merge, through fixCore) are ONE rule for both doors.
      `mergeHard` and `fullAdopt` use them for the whole library, `fullChunk(n)` for a chunk.
    - `loadFullLibrary` = `lazyNeed('library')` → `SB_LIB.all` → `SB_HARD` + `fullAdopt`. That serves the Whole
      Hive list, the Ultra road (hardPool), Champ Dictation and "Load the whole library".
    - A LOOKUP is `fullFor(q)`, which fetches only q's chunk. The Word Finder asks for it from two letters; the
      header search from three. Results land with an immediate render.
    - `SB_FULL` is set only when the WHOLE library is in, so every `window.SB_FULL` "is the library loaded?" check
      keeps its meaning.
  - **Words that span chunks.** "non" starts ~10,000 headwords across four chunks: a lookup shows the first of them
    until the next letter is typed. Matches *inside* a word in other letters need "Load the whole library".
  - **Measured.** `tests/dictionary.cjs` is a phone (4× CPU, 9 Mbps, 60 ms), served gzipped and minified. Three
    library-only words, one from each of the three heaviest chunks, show in 250–900 ms on a loaded machine (median
    gated < 1 s), each fetching one chunk. The whole library loads in ~8 s unthrottled and equals app3's filter over
    the sources (127,793 words, the same order). It works under file:// too.
  - **The deploy.** Both deploy scripts exclude the two sources, `rm` any live copy, and count `words-full/` like
    the art trees: chunk paths are built at run time, so no literal names them. They MIRROR `app-art/` and
    `words-full/`, deleting what the source no longer has (a re-cut renames chunks; the plates became WebP).
- **PLATES ARE WEBP (P1.14).**
  - **The conversion.** `python3 tools/art/webp.py` converted all 111 JPEG plates in `app-art/`: Atlas boards and
    panoramas, world banners, Library tiles, play-fields, analogy maps, landing shots. 24.5 MB → 15.5 MB; `app-art/`
    went 31.0 → 22.1 MB. **The rule is q80 method 6, a 35 dB PSNR floor against the source (quality up by 5 until
    met), and NEVER heavier than the JPEG** (quality down by 5 while the floor holds: map-library went q75).
  - **AVIF was measured.** It came to 13.5 MB, but iPads that stop at iOS 15 cannot decode it, and WebP is already
    the avatars' and stages' format. The tool's header says so.
  - **What was not touched:**
    - avatars (their own rule: q95 full size, PNG thumbs);
    - `app-art/spines/*.png` (160-colour palette art);
    - the SVG sprites (already WebP inside);
    - **`app-art/lib-books.jpg`**: the og:image / twitter:image card stays a JPEG for crawlers. `SOCIAL_CARDS` in
      the tool lists it, and `lib-books.webp` is the app's own copy.
  - **The pipeline still writes JPEG.** `act-maps.py`, `saga-worlds.py`, `app-banners.py`, `atlas-art.py`,
    `analogy-maps.py` and `qa/app-shots.cjs` still write JPEG; their headers say to run `tools/art/webp.py <file>` after.
  - **Every reference now says `.webp`.** That covers trail.js (`LIV` panoramas, `ACT` maps, banners), the Library
    tiles, the landing shots, `SB_PLATE`'s neighbours (`sgw-*`, the arcade tiles), analogy `ART`, mockbee's stage,
    the reader's fallback and the splash. The parse-time Home preload now takes only `.png`/`.webp`, so a stale
    `sb_home_art` note naming a `.jpg` is skipped.
  - **Guard: `tests/asset-budget.cjs`** (@check, node). It holds:
    - no JPEG plate, and no shipped reference to an app-art JPEG (the og card aside);
    - every raster ≤ 700 KB;
    - `app-art/` raster ≤ 19.0 MB and the folder ≤ 22.6 MB, a RATCHET: lower it, never raise it;
    - every app-art path and every named panorama or analogy map exists;
    - every plate `<img>` below the fold carries `loading="lazy"` (or `data-lsrc`), except a named `ABOVE` list,
      each with its reason.

    `tests/first-load.cjs` holds the first screens' image bytes (`CEILING.img`).
- **FIRST-LOAD JS (P1.13, outside app3).**
  - **The test.** `tests/first-load.cjs` prints every first-screen script as raw / minified / gzip and ratchets the
    gzip (`CEILING`: new visitor 1210 KB total / JS 925 / img 90; returning 1305 / 1000 / 105). Measured:

    | | before (total / JS) | after (total / JS / images) |
    |---|---|---|
    | new visitor | 1300 / 1021 | 1184 / **905** / 83 |
    | returning speller | 1330 / 1021 | 1276 / **981** / 99 |
  - **What left the boot list.** Each is read by no first paint, measured with a getter on every global it defines
    across four children. Each now arrives through boot-lazy at its door:
    - `voice-review-lists.js` (the voice tester's two queues; group `voicetest`, door `openVoiceTest`). **Bump
      `SB_VOICE_VER` in `voice-review.js`; add rebuilt words to `SB_VOICE_REVIEW` in `voice-review-lists.js`.**
    - `trivia.js` (unreachable Bee Trivia; group `beeTrivia`).
    - `trivia-icons.js` (groups `trivtrain` and `quizhubs`, idle).
    - `advanced.js` (groups `advanced`, `atlas`, `gym`, `coach`, `lists`, idle; doors `openAdvanced`, `advJump`,
      `advGo`, `advConcept`, `arcAdvDict` — they wait for the code alone, group `advCode`).
  - **The opening page fetches no Atlas data.** FIRST waits for the first tap there, so a new visitor saves 75.5 KB.
    (P1.13 step 3: FIRST is gone and NEITHER first screen fetches the Atlas — the app3 split section above.)
    boot-lazy gives the landing one `softRender` at DOMContentLoaded. worlds4.js registers its worlds after app3's
    first paint, and `one-count` caught the landing keeping its fallback copy without that render.
  - **A test that calls `ADV` or `STV` waits first:** `SB_LAZY.need('advanced'|'beeTrivia')`. `living-advanced`,
    `mastery-evidence`, `question-leaks` and `dictionary` do.
  - **Still on the first screen, and why** (the plan's steps — all three gone since P1.13 steps 1–3, sections above):
    - `words-data.js` (353 KB gz): `defaultStages`, `journeySorted`, `wohPool` and `trickAnal` read every boot
      record at Home's first render, so the curriculum must become generated data before the shard can go lazy;
    - app3.js (307 KB);
    - Home's Atlas card (trail-data 75 + trail.js 49).
  - **The split map.** `node tools/app3-split-map.cjs` (read-only) measures app3: paint core ~111 KB gz, actions
    ~33, screens' own code ~146 (Library 59, Word Gym 39, grown-ups 25, classic games 12, Me 7, tools 6), shared ~23.
- **Proved by breaking** (each fault put in, the test watched to fail, the fault taken out; the harness is recorded in
  each test's header):
  - **library-chunks:**
    - a hand edit in one chunk's definition: 3 fail (generated, "the core comes back", the lettered door);
    - library.js rebuilding in letter order: 2 fail (the core and the shard come back in the wrong order);
    - a bound inside a letter nudged one letter on: 2 fail (generated, the lookup's one chunk);
    - `CAP` raised to 1.3 MB and the chunks re-cut: 1 fails (326 KB > 220);
    - `fullChunk` without `hardInto`, so lookups miss the championship words: 1 fails ("a 1622 vs 1651 …");
    - app3 writing a `words-full.js` script tag again: 1 fails (wiring).
  - **dictionary:**
    - `chunkFor` pointed one chunk late: 3 fail (the Finder lookups, the header search, file://);
    - the whole library rebuilt in letter order: 1 fails ("the same order").
  - **asset-budget:**
    - a JPEG plate restored: 1 fails ("no JPEG");
    - trail.js asking for `.jpg`: 2 fail (the reference check, "every named plate ships");
    - a panorama at q95: 3 fail (1,419 KB > 700, both ratchets);
    - an analogy map renamed: 1 fails;
    - the Library tiles' `loading="lazy"` removed: 1 fails;
    - the mirror loop taken out of `deploy-prod.sh`: 1 fails.
  - **first-load:**
    - the three moved scripts put back in index.html: 6 fail (both screens' totals and JS ceilings — 939 > 925 and
      1014 > 1000 — and "nothing that left the boot list comes back", naming all three);
    - FIRST restored on the landing: 3 fail (the new visitor's total, its JS at 981, and the check naming
      `trail-data.js`);
    - Home's card pointed back at `atlas-map.jpg`: 2 fail (total, and images at 213 KB > 105).
  - **one-count** caught the landing's lost render (see above) the first time it ran on this batch.

## FIX-BEE (2 Oct 2026) — the family standard, applied. READ THIS BEFORE THE OLDER SECTIONS.
The October family audit (brief: `/root/.claude/uploads/…/FIX-BEE.md`; standard:
`aayuvis/Bizzing_Schedule` → `docs/family/FAMILY-STANDARD.md`) was worked in four parallel
batches plus the storage seam. Each batch's full record — what, where, why, the guard, how it
was proved by breaking, what was left — is in **`fixbee-notes/{a-home,b-rewards,c-learning,
d-platform}.md`**. Read the one for the area you touch. The rules that matter most:

**Older bullets further down that are now WRONG** (kept for their history, do not follow them):
streaks, Streak Freeze and streak badges (gone — "good days this week" only); avatar packs,
drop odds and "Open a pack" (gone — no random reward anywhere); hidden-cache 20/30/50, trove
+30, wisp, poke and quiz-ladder coin payouts, Bizzillionaire's "+150 capped 400" (gone — coins
come only from the four standard events); "Quiz items serve themselves… 3.2s on a wrong one"
(a miss now HOLDS until tapped); "One thing is called a Level: the BEE BAND" and the sheening
"Find your level" on Home (the ONE level is `oneLevel()`; the band is "word difficulty";
placement lives in onboarding); "Home is three rows" (Home follows standard §2, one Continue);
the header-tools bullet (the family top bar replaced it); "everything else is coins" for worlds
and concepts (content is never bought with coins); the boot-budget figures (see D below).

- **Coins are Bizzing coins, one family wallet** (`bizzing-wallet.js`, classic port of the
  family drop-in, `window.BZ_WALLET`; key `bizzing.wallet`). `addCoins(event)` takes an EVENT —
  `'answer'` 1 · `'stop'` 5 · `'contest'` 10 · `'mastery'` 20, 100/day/app cap — and a bare
  number pays NOTHING. `c.coins` is only a MIRROR of the wallet; a direct write does not
  survive a reload. Old Bee coins moved across 1:1 once (`walletSync`, after the refunds).
  Testing and `?demo` never write the wallet; the "Test coins" lever is gone (testing never
  rewrites a child). Guards: `wallet-coins`, `no-random`, `no-streaks`, `medals`, `locks`.
- **Rarity stays, chance goes.** Every rare avatar card names its unlock — a learning milestone
  or "comes with the plan — ask a grown-up". Worlds open at a named Level, concepts at their
  Atlas stop or with the plan. Learning locks (dashed, name what to learn) look different from
  plan locks (grey padlock), and **no price is ever shown to a child** — prices live behind the
  grown-up PIN. Owner decision flagged by batch B: a Rare avatar can also be bought at a fixed
  120 coins (one branch in `avRule`), so coins have something to buy.
- **One visible level**: `oneLevel(c)` / `window.SB_ONE_LEVEL` (list XP from words spelled right,
  worn as the bee's form). It moves on right answers only — never on time, coins or luck.
- **Mastery is evidence** (`c.mast`, per child, Leitner boxes in local days): mastered only after
  right answers on two separate days; it comes due again and a miss drops it. `luMastered` is
  DERIVED from the active child's record by `mastSync()` — never write it as the truth. Self-marks
  ("Got it", Complete, swipes, "Know it") count for nothing. Picking from options never masters.
- **A miss holds, shows the letters and the why** (one shared miss panel: typed-vs-word diff +
  the concept family + the memory hook), everywhere a question is graded. Right answers may
  advance; wrong ones never auto-advance. The mascot has no frown (`'sad'`/`'oops'` draw `'think'`).
- **The report card is Time · Progress · Mastery** (`reportCard()`), Time read from
  `bizzing.activity`, Mastery from evidence (retained, slipped, traps, carried-over not counted).
- **Grown-ups**: PIN mandatory (Fix-first, above); backup / restore / erase in the Parent Zone,
  each re-asking the PIN; erase leaves the family wallet alone.
- **Home: exactly one filled button**, Continue, from ONE next-step function
  (`SB_NEXT_STEP` / `app.goNext`, `family-shell.js`) shared by Home, the drawer and `#/continue`.
  A progress strip sits beside it; below 640px Continue is above the fold at 390×844.
- **Every screen has a hash route; Back never leaves the app** (`family-shell.js`). `#/continue`
  and `?from=hive` (a "← back to my day" chip) work. A route goes through the same opener a tap
  uses, so an address cannot open a locked stop.
- **The family top bar** (56px): ⬡ Hive · ☰ · Bizzing Bee · search · coins · theme · 🔒 grown-ups ·
  avatar ▾ (one-tap, PIN-free child switcher; adding a child is behind the PIN). ⬡ hides inside a
  drill. The real search bar stays — and is disabled while a word is being tested.
- **First run**: "Start free" needs no account; setup ends INSIDE the first Atlas lesson (0 taps);
  the splash stays away on a child's first day (`kid.fr`); "Find my level" is a setup choice.
- **Hive feed**: `bizzing-activity.js` (`window.BZ_ACTIVITY`) writes active minutes and one
  milestone per stop / region / level / stage mastered. `?demo` runs in an in-memory sandbox
  (inline script at the top of `<body>`) and never touches the real household or family keys.
- **Storage goes through `store.js` and nothing else** (N4). It is the FIRST deferred script.
  Three buckets: the VERSIONED household (`sb_saas_v2`, field `sv`; `STEPS[n]` takes vN→vN+1 and
  never reaches back — the six old ad-hoc boot migrations are steps v1→v7 now, in their old
  order), named device keys, and the family keys. **Add a migration as a new step, never as a
  block in init.** A household written by a newer build opens READ-ONLY with a banner that stays,
  and is never written over; a newer backup is refused. An unregistered name throws. The only
  direct `localStorage` in shipped code is the one parse-time inline script (splash peek + demo
  sandbox). Guard: `tests/store-seam.cjs` (proved by breaking: 6 fail).
- **Tests run from one command**: `npm test` (everything, sequential, summary table) and
  `npm run check` (the fast subset; a test joins it with an `@check` comment). Tests take the
  browser from `SB_CHROME`. CI (`.github/workflows/bee-tests.yml`) runs on every push except
  gh-pages. **The deploy runs a DATA GATE only** (owner: 3 Oct removed the full gate — "all
  changes will only pass through this chat" — and on 4 Oct chose "a fast data-only gate"):
  `node tests/lib/run.cjs --node-only`, every node test, ~30s, and a red one ends the deploy
  before anything is copied. A new node test joins it automatically. Browser tests stay with the
  session that makes a change, which runs the ones it touches before committing. Then the
  seconds-long structural guards (syntax, stamp, CNAME, asset references, art trees, size), and
  a minified COPY
  (`tools/minify.cjs`, esbuild) — the source stays readable and no-build. Nothing now tests the
  minified tree, so after a deploy that touches minify.cjs or adds a new script, run
  `node tests/lib/run.cjs --check --browser-only --root <deploy tree>` by hand. Tests that read
  source text skip themselves against a minified tree (`--root`), by name, saying why.
  **AND the deploy refuses a tree the whole suite has not passed** (P0.18, 10 Oct — see "P0, 10 Oct
  2026" below): `npm test` writes `tests/build/last-full.json`; no green record for HEAD's exact
  spellbound-app tree, or a dirty tree, and nothing is published.
- **Offline**: `sw.js` (pages network-first, stamped assets cache-first in `bee-core-<stamp>`,
  audio cached once played), `manifest.json` + `icons/`; registered only over http(s).
- **First load is 1.7MB on a phone (was 12.3MB)** — idle data waits for the child's first tap,
  screens ask for their own data through boot-lazy "doors", arcade engines are lazy. The family
  budget (1.5MB, 400KB JS) is NOT yet met; `tests/first-load.cjs` is a ratchet at today's numbers
  and prints the gap. What is left: the 594KB boot word shard (shrinking it changes
  `defaultStages()`, i.e. the curriculum — needs care), an app3 code split, and the landing page's
  screenshots. Do not add anything to the first screen without lowering something else.
- **Accessibility and privacy are tested**: `tests/a11y-axe.cjs` (axe WCAG 2.1 A+AA, three looks ×
  two widths, focus and reduced motion; fixes live in `a11y.css`, loaded last) and
  `tests/privacy-requests.cjs` (a hosted walk fails on any host privacy.html does not name, any
  POST, or the child's name in any request).

## Architecture map
- `app3.js` — main app: home, practice, settings, avatars, and the **voice layer**
  (`wordClip`/`deviceSpeak`/`WV_BAD`) + the **Word Voice Tester** (`viewVoiceTest`).
- `saga2.js` — the story mode "Bizzy & the Great Unspelling": `ACTS` (6), `CH_META`
  (31 chapters), and `SB_SAGA_ENGINES` (13 playable engines incl. stageRhythm,
  constellationConnect, typeBlaster, spellScene). `map()` renders acts→chapters
  with stars; `game()` runs one; `beats()` plays dialogue. Progress is the v2
  done-set model in `localStorage['sb_saga2']` (v1 saves auto-migrate).
- `saga-script.js` — dialogue: `SB_SAGA_SCRIPT[key] = {title, world, intro/win/lose:
  [[speaker, "line", "audioKey"]]}`. `audioKey` → `voice/d/<key>.mp3` (clips optional).
- `voice-words.js` — `SB_WVOICE`, pipe-joined manifest of 128,491 voiced word keys — every word in
  both `words-data.js` (40,907) and `words-full.js` (128,196) has a clip.
- `voice-review.js` — `SB_VOICE_REVIEW` (Re-review queue) + `SB_VOICE_PRIORITY`.
- `voice-cdn.js` — on `*.github.io`, rewrites `voice/…` → raw.githubusercontent of `main`.
  Concept narration (`voice/c*`, `voice/a*`) is exempt: it is bundled on `gh-pages` and
  served same-origin, so it never depends on those clips reaching `main`.
- **A failed clip fires TWICE — guard every fallback.** A media element whose source
  404s fires `error` on the element AND rejects the promise from `play()`. Wiring the
  device-TTS fallback to both (`a.onerror=tts; a.play().catch(tts)`) made the app say
  the word twice, which is what a word with no working recording sounded like on every
  hosted build (those stream each clip from raw.githubusercontent, so a word listed in
  `SB_WVOICE` whose file isn't on `main` lands here). `deviceSpeak` and `sayAlt` now
  latch a flag; `deviceSpeak` also checks `_wvAudio` identity so a slow failure cannot
  talk over a word the child has already tapped since. Guard: `tests/tts-once.cjs`.
  mockbee's `aqPump` has the same two-wire shape but its `miss` is a `Set.add`, so it
  is idempotent — leave it.
- `advanced.js` + `adv-concepts-data.js` — the **Advanced Pack** ($299/yr add-on, gated by
  `SB_ENT.hasAddon('advanced')` only). `SB_ADV_CONCEPTS` holds **43 expert chapters** in
  four categories, `SB_ADV_CSCRIPT` their 258 narrated scenes. These live entirely outside
  `state.conceptData`, so they cannot leak into the free 121-chapter course. Narration is
  **`am_michael` @0.95** (a coach register) at `voice/a<chapter>-<scene>.mp3`, indexed by
  chapter position — so **never reorder `SB_ADV_CONCEPTS.chapters`**, or every clip
  mismaps. Append only. Durations live in `voice-adv-manifest.js`.
  Regenerate the data file from authored prose with the tier scripts + `advbuild.js`
  (session scratchpad): drill words are looked up from the word libraries at build time,
  so no chapter can list a word the speller cannot practise. See `ADVANCED-CONCEPTS.md`
  for the curriculum map and two data-quality warnings about the `o` and `r` fields.
- Saga engines: `engine(host, opts, done)` → `done({win, score, stars})`.
- `trivia.js` — the Arcade quiz (`STV`); `app3.js` holds Trivia Training
  ("Know the World of Words", `viewTrivTrain`).

## Difficulty = spelling trickiness, not rarity
- **A "difficult" word is one whose spelling the sound does not give away** — silent
  letters, sound-alike endings, donor-language patterns, name-based spellings — not a
  rare or long one. `trickAnal(w)` (app3.js) scores this from the word itself plus its
  recorded common misspelling, and names the concept family (`epon/silent/fr/gk/end/
  dbl/vow/plain`). `spellDiff(w)` is the ramp key: the word's STEP first (24 Dec 2026), then
  trickiness, then length. Exposed as `window.SB_TRICK` for other files (advanced.js
  `hardWord` uses it — the Ultra Champions Journey is trickiest-first, not longest-first).
- The Bizzing Bee Journey ramps its Levels by `spellDiff`, and `clusterLevel` sits
  concept-mates together inside each Level (study order `TRICK_RANK`: phonics-adjacent
  first, story-words last). Any new difficulty ramp or "hardest" selection should use
  `spellDiff`/`trickScore`, not `y`/length alone.
- **Eponyms are clustered by the donor language of the name** (`eponymStages`): the
  "Named After Someone" list's Levels ARE the clusters (Greek myth, Latin & Roman,
  French, Italian & Spanish, German & Nordic, English & Celtic, World names) — a Greek
  hero's name and a French inventor's name break in different places. The eponym `o`
  field is reliable for this; the blends warning in ADVANCED-CONCEPTS.md is about blends.
- Word cards show a "why tricky" chip (`trickLabel`); named stages surface their label
  in the coach dock.

## Homonyms, alternate pronunciations & diacritics (`sounds-data.js`)
- `SB_HOM` = homophone groups (curated bee classics ∪ a filtered sweep of all 130k
  pronunciations — same normalized `p`, definition-dissimilar, spelling-variant pairs
  excluded). `SB_ALT_PRON[word]={a,b,s,n}` = both written pronunciations, a speakable
  respelling for TTS, and a note (heteronym meanings or "both are correct").
  `SB_DIACRITICS[word]={m,n}` = the true marked spelling and the mark's name.
  Regenerate with the session build script (`sounds-build.js` pattern), never by hand.
- Runtime: `homIndex()/homPartners()/altPron()/diacritic()` in app3.js. **Lookups must
  stay prototype-safe** (`Object.create(null)` / `hasOwnProperty`) — "constructor" is a
  real library word and will phantom-match a plain object.
- Word cards render three extra rows: sounds-like partners ("ask for the meaning"),
  both written pronunciations + a **second voice button** (`sayAlt`), and the full-dress
  diacritic spelling ("plain letters are accepted at the bee").
- `sayAlt` plays `voice/ap/<slug>.mp3` (Google TTS, **not yet generated — needs `GKEY`**;
  clips belong on `main` like word clips, the voice-cdn Audio wrapper resolves them) and
  falls back to device TTS reading the speakable respelling until the clips exist.
- Coach catalogue lists: `homophones` / `altpron` / `diacritics`, built by `soundLists()`
  which rebuilds once the 128k library loads (hardPool pattern). Homonym words carry the
  `hom` trick class, so they cluster together inside journey Levels.
- **The Sound Alphabet — IPA trainer** (Supercharge → Train, `nav:'ipatrain'`): a Learn
  grid of 24 IPA symbols + the stress mark (`IPA_SOUNDS`) with spoken bee-word samples,
  then three 10-question drills — read a transcription and pick the word, pick the true
  transcription (decoys via confusable-pair swaps in `ipaDecoys`), find the word carrying
  a sound. `SB_IPA` (sounds-data.js, regenerate with `voice/pipeline/ipa-gen.py`) holds
  800+ bee words converted from CMUdict. Audio is the library's Google-TTS clips via
  `say()`. Keyboard 1–4/R/Enter + touch; a coin per correct; no spelling-progress writes.
- **Every word card shows IPA** beside the friendly respelling: `ipaOf(w,p)` prefers the
  exact `SB_IPA` entry and otherwise derives IPA from the `p` respelling with `pToIPA`
  (98.6% agreement with CMU on the exact set; where they differ the card follows `p`,
  which is the point — the two notations on a card must agree with each other).

## The Word Map (`trail.js` + `trail-data.js`) — the Journey tab
- **Five tabs: Home · World Atlas · Practice · Library · Play**, spread evenly
  across the bar (`flex:1` each). **My Hive is NOT a tab** — the **coins pill** in the
  header is its door (that is where coins are spent) and it heads the drawer. It briefly
  had a sixth tab; that crowded the phone bar and put a collection beside the five things
  a speller actually does. The old round Bizzy button that used to open it is deleted.
  Progress is not a tab either. `navIcon` still carries a `hive` glyph if one is wanted.
- **The header search is a real BAR, not a button** (`.sb-hsearch` / `.sb-hsug`). Type in
  it, a Google-style list drops under it, ↑/↓ walk it, Enter opens the Finder on the query
  and a tapped suggestion opens that word's card. Three things make it work:
  (1) the render loop's `data-fkey` focus/caret restore, which is why typing survives a
  full re-render on every keystroke; (2) **`suggestWords(q,n)`, NOT `finderResults`** —
  the latter sweeps both pools exhaustively to rank hits, fine for one screen but this
  runs on every keystroke on every screen, so `suggestWords` breaks out the moment it has
  n prefix matches; (3) the dropdown **never closes on blur** — blur fires before the
  click that picks a suggestion, so closing there would kill the very tap the list exists
  for. It closes on pick, Enter, Escape, nav change, and a capture-phase click outside —
  and that last one renders on `setTimeout(…,0)`, because re-rendering during capture
  detaches the element the click is still travelling towards. Guard:
  `tests/header-search.cjs`. The Atlas has **no sub-nav** — the tab is the map, and the
  only chrome on it is the Revise / My traps pill pair. The Library is its own tab again
  (every explore-family nav lights it). My Hive is not a tab: the **Bizzy button** in the
  header opens it. The mobile bar carries the same six (Atlas / Stats are the short labels).
  Both bars draw from `navIcon(key)` — one duotone set on the 24-grid, not the old mix of
  illustrated and line glyphs. The Library is **eight painted tiles, four across**
  (`app-art/lib-*.jpg`); the shelf and tool row-lists are gone because every one of those
  destinations is reachable from its own home.
- **Testing mode opens the Atlas too.** The Atlas gates on the *frontier* (sequential
  progress), not on entitlement, so `devOn()` (Settings → Unlock everything) now bypasses
  the frontier check in `trailUnit`/`trailChk`, the Advanced-Rounds course check, the act
  card's locked state and the Ultra gate. Without it, "unlock everything" left every stop
  after your own shut.
- **Every Atlas entry point sets `nav`.** `trailUnit`, `trailChk`, `trailAct` and
  `trailToMap` all set `nav:'trail', screen:'app'` so a stop or a region can be opened from
  Home, Progress or a concept page. `trailBack` retraces: stop → region → map (it used to
  stop at the region because `trailAct` was never cleared).
- **Ultra has a curriculum**, not just pins: 5 landmarks x 4 stops (`ULTRA_PINS`,
  `ultraStopsOf`). Each stop teaches one champion technique from `SB_ADV_TIPS` (36
  authored) and drills its own 24-word block **sampled across** its band of `ADV.pool()`
  — a contiguous slice reads as dictionary dregs once the difficulty score flattens.
  Progress lives at `c.ultra.done`; `ultraTrain` hands the block to Practice.
- **There is NO takeover when the Advanced Pack unlocks.** It used to open a sixteen-step
  guided tour (`ADV_TOUR`, `advTourCard`, `adv-tour-shots.js`) full-screen the instant the
  pack went live. Wrong twice over: it interrupted the exact moment the parent had paid to
  reach, and it *described* five features instead of letting the child meet them. All of it
  is deleted — the data, the card, the timer, the five `advTour*`/`advReveal*` actions and
  the lazy registration. The unlock is a confetti burst and a one-line `flash`; the five
  surfaces announce themselves where they live. If a "what's new" is ever wanted again it
  belongs in Settings, opened on purpose — not over the screen.
- **Testing unlock overrides entitlements, and now says so.** `SB_ENT.hasAddon` returns
  true for everything under dev unlock, which made the Advanced Pack switch look dead and
  plan changes look ignored. The Advanced card swaps its switch for a "Testing unlock is
  on" pointer, and the plans sheet carries a banner. Advanced is still gated by the add-on
  alone — never by tier or premium.
- **Progress is not a tab** — it opens from Settings → Progress & reports (and the drawer).
  It reads rank → the World Atlas (tier, act, stops) → Practice (Stage + mastery) → this
  week → word difficulty → the 30-day targets → the word heatmap: the same order and the
  same words the rest of the app uses.
- **Worlds live in My Hive** (`viewWorlds`, `hiveBar` segment), not in Settings — a world is
  a look you own. Settings is four headed sections (Your speller · Progress & reports ·
  Look & feel · Sound & voice) plus a collapsed Testing drawer.
- **Header tools are one size, one shape** (`.sb-hdr-ico`): the rank pill (fixed ladder,
  beside Search), karma, coins, then appearance / hive / settings. The appearance button
  does double duty — a tap cycles Light → White → Dusk (debounced 230ms), a **double-tap
  toggles focus** in whichever look is on, so there is no separate focus button. Double-tap
  actions go through `data-dbl` and the `dblclick` dispatcher.
- **Three continents, one journey**: Honey (three tiers) → the Expedition → **Ultra
  Champions** (`ultraBoard`, `app-art/atlas-ultra.jpg`, five landmarks). Ultra's word
  list is unchanged and still special-cased in `rawListWords`/`ultraStages`, but it is no
  longer in `coachCatalog` — the map is the way in, the list is the training ground.
- **An act is a painting with a road across it**, never a checklist. `ROADS[world]` holds
  one measured cubic per world; `roadPoints()` places N stops along it by arc length, so
  the same curve serves 2 stops at Tier I and 22 at Tier III. Long acts pan sideways and
  auto-scroll to the frontier. `trailPick` selects, `trailTrain` hands the stop's words
  to Practice, `SB_TRAIL_TAUGHT(gi)` answers the reverse question for concept pages.
- **The Bee Band pill lives on HOME, under the daily-goal rings** — not in the header any
  more (Aug 2026, with the top-right icons cleared). The rings card is itself a `<button>`,
  so the band cannot nest inside it: card and pill are SIBLINGS in one flex column.
  `tests/nav-hive-band.cjs` asserts no `button button` anywhere, because a nested button
  is invalid and the inner one silently never fires.
  (The band is six steps since 24 Dec 2026, and `BAND_STAGE`/`bandStage`/`bandTier` below are gone: `SB_BAND.NAME`.)
- **"Find your level" SHEENS, it does not flash.** It used to pulse a shadow ring outward
  and hop the pill 1.5px twice every four seconds, on a card a speller is trying to read.
  Only `sb-band-sheen` survives — a highlight travelling across the tile, no movement.
- **One thing is called a Level: the BEE BAND, and it is your spelling level.** (Reversed
  Aug 2026.) There used to be three: a Bee Band pill reading "Word difficulty 3", a rank
  pill reading "Level 1 · Egg", and **Karma** — which turned out to be two different
  quantities sharing a name, one of them (`c.karma`) written in two places and read by
  nothing, while the app's explainer described the other (the sum of per-list `xp`).
  Now: the header carries **one** pill, `bandStage(band).n + ' · Level ' + band`, wearing
  the evolution emblem for that band (`bandArt`), opening **`nav:'beeband'`** — a page that
  says what the stage means and exactly what moves it. `BAND_STAGE` holds the nine names
  (Egg · Hatchling · Forager · Worker · Scout · Ranger · Guardian · Champion · Legend).
  The word **Karma is gone from the app**; the three `karma*` achievement **ids** stay
  because they are storage keys and renaming them would re-lock earned badges. Per-list
  ladders still read **Stage**; `overallLevel` is still deleted; the evolution forms still
  live in My Hive, which is where a collection belongs.
- **The band is evidence only — never time on the app.** `diffRange()` reads it to choose
  which corpus slice every game serves, so a band inflated by hours played would hand a
  child words they cannot spell. Time is rewarded by **coins**, which are spendable and
  therefore have a job. Say this on any screen that explains the band.
- **ONE concept-first guided journey.** The Journey tab IS the Word Map
  (nav 'trail'): one continuous map of 9 base acts followed by **The Advanced Rounds**
  (the 6 expeditions, unit ids `x*`), which render locked with a **$299/yr** Advanced
  Pack CTA until `ADV.active()`. Course is derived from the unit id prefix
  (`state.trailCourse`, set by `trailUnit`/`trailChk`; checkpoint args are
  `"course|actId:n"`). A "Chapter shelf" button on the map opens the Concepts library,
  which ALSO stays listed in Library → Learn (the user wants both routes).
  Practice (old Word Coach, nav 'coach') keeps the classic drill paths via the
  "Practice paths" chooser (nav 'quest'); its list catalogue is collapsed into four
  group cards (My Words / The Champion Ladder / Word Origins / Tricky Words —
  `grp` fields in `coachCatalog`, `state.catGroup` opens one; keys unchanged).
  My Hive is ONE page (`viewCollection`) with three tabs — Badges (artifacts ride along at
  the foot of it) / Avatars / Worlds. `hiveBar` is deleted: with the Store gone, Worlds merged in as a tab and the
  bee moved out, a section bar over a single destination was noise. The Worlds tab carries
  the painted `worldHeroCard` grid the standalone picker had; a locked world is greyed and
  its coin price sits UNDER the tile, not as a badge over the artwork. `viewWorlds` and
  nav `'worlds'` are deleted; `app.openWorlds` survives as a redirect to the Worlds tab.
- **"Your bee" hangs off the Bee Band, not the Hive.** nav `'evolution'` is still its own
  page, reached from `viewBeeBand` (the header pill) — the two ladders belong side by side,
  because the whole point is that the bee is a collection and the band is the level. The
  Hive no longer links to it at all.
- **The Advanced Pack is a paid ADD-ON and level never grants it.** `advModeOn`'s fallback
  — the branch that runs before `advanced.js` loads, which is exactly when Practice draws
  the Ultra pill — used to return true for `lvl>=12 || band>=7 || state.premium`, handing
  the pack free to any child who levelled into it and to everyone on Premium. advanced.js
  had it right all along ("READINESS ... never grants access"); `advModeOn` now mirrors its
  `advUnlocked()`: devUnlock, `SB_ENT.hasAddon('advanced')`, `c.advOn`, `c.advPaid`.
  Readiness lives in the new `advReadyOn()` and only changes the pitch. The Ultra pill is
  now always visible: locked it reads "Ultra · Advanced Pack" (or "you're ready — unlock"
  when `advReadyOn`) and taps to `ultraUpsell`. Hiding it made the pack unsellable while
  the gate made it unpaid-for. Guard: `tests/hive-nav.cjs`.
- **There is no Store. A thing is bought where it lives.** `viewShop()` and `state.shopTab`
  are deleted. The Store sold avatars, worlds, concepts and word lists that all already
  had a home, so the same avatar pack was purchasable from two screens under two
  different rules (the Store showed "Open a pack" to everyone; the Collection checked
  the plan first — `app.buyPack` bounced the free tap to the upsell anyway, so the
  Collection's rule was the honest one and is the one that survived). Now:
  `buyPack` + the drop-odds panel live in Collection → Avatars, `buyTheme` on the world
  in `viewWorlds`, `buyConcept` in the Concepts library (via `openConcept`, which routes
  a locked chapter to it). `app.openShop` / `openShopAvatars` survive ONLY as redirects
  to the Collection so old deep links don't dead-end.
- **Artifacts are won, never bought** (`ART_DEFS` / `grantArt` / `grantStageArt`).
  `buyPower` is deleted. This mattered: the Store was the ONLY source of Boss Shield,
  Letter Reveal, Time Warp and Streak Freeze, so deleting the shop without an earn path
  would have killed four live game mechanics. Earn routes: a per-list stage-up in
  `gainXp()` grants one of shield/reveal/time (rotating on `rankXp() % 3`), and a 7/14/30-day
  streak in `markActiveToday()` grants a Streak Freeze. `c.freezes` holds the freeze (the
  streak code reads it there); `c.pow` holds the rest. Bee Cheer is gone too (removed with
  the accessories) — `app.beeCheer` no longer exists.
- **Word lists are not sold for coins.** `buyList` is deleted; `app.lockedList` opens the
  plan sheet where the list stands. `isListUnlocked` still reads `c.unlockedLists`, so
  anyone who bought a list under the old coin price keeps it. `COST` is now `{theme, concept}`.
  Guards: `tests/hive-store.cjs` and `tests/buy-where-it-lives.cjs`.
- **Artifacts live at the FOOT of the Badges tab.** Both are proof of play — a badge
  records what you did, an artifact is what you won for doing it — so the Hive has three
  tabs, not four. `collTab==='artifacts'` falls back to `'badges'` so an old stored key
  still lands. The Hive header carries no avatar count; **Print my cards** is a pill beside
  the purse, shown only while the Avatars tab is open (it was a full-width banner).
- **ONE back control: `backPill` / `window.SB_BACK`.** There were thirty-odd bespoke
  "← Home" links, each in whatever weight and colour its screen used, and over artwork they
  all but disappeared. `pageHead(title, meta, sub, right, backAct, backLabel, backArg, icon)`
  lays every screen out the same way: **pill hard left, the screen's name and icon CENTRED
  against the page, actions hard right** — a `1fr auto 1fr` grid, because a flex row with
  `margin-left:auto` drifts as the right-hand side changes width. Stacks below 620px
  (`.sb-phead` in index.html). trail.js aliases the same helper as `bpill` in its dark
  variant (`SB_BACK(act,label,arg,true)`) for headers drawn over artwork — never
  reimplement it there. Carousel "← Back / ← Prev" controls inside a deck (`figNav`,
  `vocNav`, `qNav`, `ttNav`, `conceptPrev`, `lessonStepPrev`, `journeyPagePrev`) are a
  DIFFERENT control and deliberately keep their own shape. Guard: `tests/back-pill.cjs`.
- **Bee-style accessories are DELETED** (`AV_ACCS`/`avAccSVG`/`beeAccSVG`/`mascotAcc`, and
  `avatarSVG`'s third argument). They were stickers drawn at fixed coordinates in the bee's
  120×120 space — crown at the top, moustache across the middle — so they worked on the bee
  and collided with everything else: the gods already wear crowns and haloes, the real
  people are drawn as people. An overlay that suits 1 of 217 avatars is not a feature. A
  boot migration refunds the full purchase price and flashes once. `mascotAcc` was also
  called from `trivia.js` — check other files when removing an app3 helper. Bee Cheer went
  with them. Guard: `tests/no-accessories.cjs`.
- **Settings is quick TILES, not rows** (`.sb-qgrid` / `.sb-qtile`, index.html). Look & feel
  and Sound & voice were two sections of look-alike rows a parent had to read end to end;
  they are one grid of ten tap-to-change tiles. Two kinds, and the distinction is the
  borrowed phone idea: a TOGGLE lights up (accent ground, white ink) when on; a CHOICE
  never lights and shows the current option, advancing on tap via `data-arg` (no new
  actions needed — `choice()` computes the next value). The Advanced Pack is folded INSIDE
  Account & subscription; it used to be a card directly beneath, where a parent looking for
  the plan found two things that both looked like the plan. The Buddy row is gone — it was
  read-only and could only tell you to go to the Hive. Guard: `tests/settings-tiles.cjs`.
- **ONBOARDING IS FIVE STEPS, ONE DECISION EACH** (30 Sep 2026, the shape borrowed from
  Bizzing Finance's `draft.step`): name → age band → buddy → world → daily goal. It used
  to be three, and the first of them asked for a name, an age band AND a buddy off a grid
  of twenty, under a heading that named none of them. **The starter sets are small on
  purpose**: `ONB_AVS` is five avatars and `ONB_THEMES` two worlds, and `FREE_THEMES` now
  carries **`['spellbound','aurora']`** so both worlds on that screen can actually be
  picked. The old world step showed all eight with seven padlocked and priced — a shop and
  a wall before a single word, and a "choice" of one. Everything else still exists in My
  Hive, where a collection belongs and where a child goes looking for more. The **privacy
  notice stays on the NAME step**, which is the point of collection and one of the four
  places the COPPA notice is required — splitting a combined step is exactly the edit that
  loses it. Guard: `tests/onboarding-age.cjs`, which walks the whole flow and fails if any
  step asks more than one thing, if the sets grow, or if a world is padlocked at first run.
  **Aurora buyers are refunded** (owner's call, 30 Sep): a boot migration beside `GONEW`
  pays `COST.theme` back to any child whose `unlockedThemes` holds `'aurora'`, drops it from
  that list (the receipt, and why it cannot pay twice — `FREE_THEMES` still answers
  `isThemeUnlocked`), and flashes it once via `auroraRefund`. Guard: `tests/aurora-refund.cjs`,
  which boots twice and checks the purse did not grow the second time.
- **THE ONBOARDING FRAME IS THREE BANDS** (30 Sep): progress at the top, the card under it,
  the Back/Continue bar **sticky** at the bottom on phones (<641px; centred group on
  desktop). It was one `place-items:center` stack in `min-height:100dvh` — and the dev
  banner sits ABOVE that box, so on a 430×900 phone the heading started at y≈400 and the
  Continue button hung off the bottom edge. The buddy row overlapped because
  `avatarSVG(id,70)` writes `width="70"` onto the art and five of them do not fit five 61px
  tiles: **size avatar art with CSS on a wrapper (`.sb-onb-avart>svg/img{width:100%}`),
  never with the size argument.** The two thin steps (name, buddy) got art instead of air —
  Bizzy greets you, and the chosen buddy is shown big. Classes live in index.html's `<style>`
  under `.sb-onb*`. Guard: `tests/onboarding-layout.cjs` — measured geometry at 430×900 on
  all five steps and placement's three screens — words, choice, skipped (card top, heading height, Continue on-screen, no avatar overlap, nothing
  spilling the card, card fills ≥50% of its screen). `SHOT=1` writes PNGs to `tests/build/`.
- **AGE IS A RANGE, NOT A NUMBER, and the name is a DISPLAY name.** Onboarding and Settings
  ask for one of four bands (`AGE_BANDS`: 5–7 / 8–10 / 11–13 / 14–18) — never a birthday-exact
  age. `c.ageBand` is the value of record; **`c.age` is still written as the band MIDPOINT**,
  which is why all eight existing readers (`ttBand`, `diffRange`, `ageMode`, `parentSignals`,
  the weekly report…) needed no change. Legacy profiles carry a bare `c.age` and are read
  through `bandForAge`. Guard: `tests/onboarding-age.cjs`.
- **Never show a speller how long the road is.** The Atlas said `0/102 stops` on Home, in
  the drawer (`atlasSub`) and above the map (`tierBar` in trail.js). 102 is a mountain, not
  a map, and the bar beside it already said the same thing — the bar stays, the total goes,
  and the words beside it now say where you are (`tierWord`). COLLECTION counts are the
  exception and must keep their totals: `24/217 avatars`, `3/80 badges` are a sticker album,
  where the count is the whole appeal. Guard: `tests/no-big-totals.cjs`.
- **The Arcade is 'Bizzy's Great Spelling Arcade'** (`gamesHub()`), and difficulty is
  chosen PER GAME, not once for the whole room. The old global My-level/Easy/Medium/
  Hard/Champ pill row is gone (it was redundant, and did nothing for games that carry
  their own level like Trivia). Word games use `gtile()`: the card is one Play button,
  a difficulty strip below it is separate buttons (a button can't nest a button).
  `c.gameDiffBy[type]` remembers each game's choice; `gameDiffFor(c,type)` reads it;
  `playGame` copies it into the live `c.gameDiff` on launch (the same trick champTen
  used) so the mid-play engines that read `c.gameDiff` see the right level.
  The arcade's engine games are PLAYABLE DIRECTLY (SB_ARCADE_GAMES + app.arcadePlay):
  each tile shows its painted play-field (app-art/sgw-<world>.jpg) and
  mounts its SB_SAGA_ENGINES engine in a self-managed fullscreen overlay (.arc-play,
  appended to <body>), DECOUPLED from saga2's story machinery — so removing the story
  (task 46) leaves the arcade working. CRITICAL: the engines key their config by
  easy/medium/hard/champ and THROW on 'auto' (CFG['auto'].time) — the saga only ever
  passed the four concrete levels. arcadePlay resolves a tile's 'auto' to a concrete
  level from the speller's band before the engine sees it.
  SECOND arcade-only gotcha, fixed in QC: the four letter-typing engines (typeBlaster,
  stageRhythm, constellationConnect, spellScene) drew ONE small `pool(n+k)` batch and
  filtered it to short words (3-8/3-9/3-12 letters); if that single draw yielded zero
  passing words they instant-"won" on a BLANK host. It only bit at some bands because
  `diffRange` shifts the corpus slice: Band 6 'medium' = corpus y-bands [5,7], a rarer/
  longer slice where only ~12% of a draw is 3-9 letters, so ~35% of typeBlaster launches
  came up empty (Band 4 'medium' = [3,5], 0%). Fix: `fillWords(n,min,max)` in saga2.js
  keeps drawing fresh `pool()` batches (deduped) until it has n words, so the field is
  never hollow; pickFresh backfills used words so it always terminates. Verified 0% empty
  across bands 2/4/6/8/9 and all games mount at bands 2/6/9.
  CULLED 14 -> 8 on a fun x learning index: kept beeGrandPrix, honeycombRun, typeBlaster,
  keepFlying, wordSnake, unscrambleStars, spotlightSimon, spellScene — eight distinct feels
  (Race/Maze/Speed/Flight/Arcade/Puzzle/Memory/Scene), weighted to games that make the
  child PRODUCE the spelling. Dropped the redundant select/catch-given-letters cluster
  (whackAMoth, combCatcher, constellationConnect, wordHive) and two lowest-learning
  novelties (spellShield — duplicated typeBlaster's spell-fast-under-threat; stageRhythm —
  timing crowded out recall). wordSnake was kept by user request as a fun-dexterity anchor.
  The dropped ENGINES stay in saga2.js (still exported), so a re-add is one line in
  SB_ARCADE_GAMES. Still to do: a Bizzillionaire
  Bizzillionaire (app.openBizz + SB_BIZZ_LADDER) is a 15-rung money-ladder quiz over
  the 31k trivia bank — a self-managed overlay (.bz-play), DOM-driven, no engine.
  Rungs 1-3 draw lv1 … rungs 13-15 draw lv5 (_bizzLevelOf) — the difficulty RAMP.
  Questions are drawn RANDOMLY from the whole level pool (not a fixed index) and every
  id asked is remembered across plays in localStorage `sb_bizz_seen` (_bizzSeen), so a
  second/third/tenth playthrough serves NEW questions; a level is only recycled once its
  entire bank is exhausted. Answer order is a real Fisher-Yates shuffle so the correct
  slot moves every play. two safe havens (5, 10);
  three one-shot lifelines (50:50 / Ask Bizzy = the question's `f` fact / Skip). c[0]
  is the correct answer in the bank; the overlay shuffles its own A-D order. COINS
  REWARD THE CLIMB, not the money (which is exponential flavour): ~12/rung, +150 to
  finish, capped 400 — busting at rung 6 pays 72, not 0. Bizzillionaire is a HERO tile
  at the top of the arcade (alongside the Mock Spelling Bee), NOT one of the eight game
  tiles — it stays there.
  DONE: the story is fully removed. saga2.js's 360-line story controller (map/board/
  beats/CH_META/ACTS/SAGA_MAP, 166KB->144KB) is deleted; saga-script.js (dialogue) and
  saga-music.js (SAGA_MUSIC — the story's bed; the LIVE world music is SB_W4_MUSIC in
  worlds4.js, untouched) and the 6 app-art/saga-act*.jpg board images are gone. KEPT,
  because the engines' drawWorld fallback needs them: saga-art-dom.js + saga-art/
  saga-map.js (WORLD_ART / SAGA_ART) and the sgw-<world>.jpg play-fields. The only
  SAGA2 reference left is a guarded parent-analytics read that degrades to 0.
  Arcade holds exactly 7 surfaces: Saga, Spelling Quest (whose season map carries the
  classic Boss Battle quick fight — `sqBoss`), Daily Buzz, Bee Trivia, Magic Squares,
  Beat the Buzzer (modes: Sprint / Warm-Up / Level Challenge / Duel / ◆ Rapid
  Dictation) and Word Quiz (+ ◆ Memory Match). Curriculum lives in `trail-data.js`
  (`SB_TRAIL`: 9 acts / 128 Honey units incl. 6 inline Trickster chapters; 6 expeditions / 54 units), word pools in `trail-map-data.js` (**lazy-loaded** by the engine — never
  add it to index.html). Regenerate both with `voice/pipeline/trail-build.js`,
  then `tools/wordband/laps.cjs`.
- **A stop resolves its chapter three ways** (`chOf` in trail.js): `gi` -> `SB_CONCEPTS`,
  `ai` -> `SB_ADV_CONCEPTS`, `sa` -> **`SB_SOUTHASIA`** (`southasia-data.js`, lazy, in the
  `atlas` and `advanced` groups), plus `neu` units that carry their chapter inline. `sa`
  is **Expedition IV - The Grand Trunk Road** — the 11 South Asian chapters shared with
  Volume 14 of the book series (`books/southasia-chapters.js` is the authoring copy;
  keep the two in step). That file is **append-only**: units point in by index.
  Its chapters carry their own narration script inline as `ch.sc`, which `conceptAnim`
  now prefers over the index-keyed `SB_CSCRIPT`/`SB_ADV_CSCRIPT` tables. Expedition word
  lists fill any missing definition/sentence/pronunciation from the word library, so a
  book chapter that ships without example sentences still drills with them.
- **Every act and expedition has its OWN painted map** (`app-art/map-<actId>.jpg`, 15 of
  them, plus `map-u*` for the five Ultra landmarks — built by
  `voice/pipeline/act-maps.py`). A region used to open the 880x244 scenery STRIP its
  world used for banners, so acts sharing a world opened the same picture. `ACT_MAP` in
  trail.js carries, per map, the route traced along the road the painter drew and the
  three caches they tucked into its corners — both in the picture's own 0-100 space for
  x AND y, because the board is drawn `preserveAspectRatio="none"`. These are MEASURED by
  eye against each painting; regenerating a map means re-tracing its route. `mapPoints()`
  spreads n stops along the route by arc length (2 at Tier I, 22 at Tier III) and clamps
  every marker off the board edge. Stops are HTML pins (`.atlas-stop`), not SVG, so they
  keep a real size at any board width; the board pans horizontally at 42px per stop, so a
  22-stop act is comfortable on a phone and never moves on a desktop.
- **Hidden caches**: three per map at `ACT_MAP[act].t`, gated at a quarter / half /
  three-quarters of the act's stops, paying 20/30/50 coins once each (`c.trail.tre`,
  `app.trailTre`). Deliberately NO xp — rank comes from spelling, and a chest that moved
  your level would be a way to skip the work.
- **World tiles** (My Hive -> Worlds) carry a one-sentence definition of the PLACE
  (`WORLD_ABOUT` in app3.js) and an animated band (`.wh-fx` + one keyframe each in
  index.html). They used to print the rank ladder's first and last form under every
  card, which said nothing true: the rank keeps the same ten forms in every world.
- **The ambient bees fly** (`w4-beeline` + a `.w4-flutter` wrapper at wingbeat speed,
  worlds4.css). One element cannot carry two durations, so the crossing and the wingbeat
  live on different elements. `w4-fly` alone read as floating.
- **Top-nav icons are coloured** (`NAV_TINT`) — five places, not five grey glyphs. The
  ACTIVE desktop tab passes `plain` so the glyph falls back to currentColor: the pill
  behind it is already the accent.
- Unit loop: Learn (opens the concept chapter; `state.trailReturn` routes `conceptBack`
  back to the unit) → Meet the words (wordFlash) → Practice (feeds `startTrain`) →
  **Quiz gate**: 15 mixed items (4 concept MCQs from `unit.qs` where `c[0]` is always
  correct, 8 spell-it with audio, 3 meaning MCQs). Hard gate 80% (90% Advanced Rounds);
  fails go to a revise round; pass pays 15 coins. Checkpoints every 4th unit are mixed
  quizzes with no new words. Progress on the child at `c.trail`
  (`{lap,done,chk,seen,elap,edone,echk}`).
- **A STOP'S SETS ARE CUT FROM ITS WHOLE WORD LIST, NOT FROM ONE LAP'S BAND.** The map
  stores each stop's words split into three spellDiff bands, and the sets used to be cut
  from whichever band the child's lap was on — so a Meadow stop holding 75 words (exactly
  five rounds of fifteen) offered its lap-1 child the 48 that banded easy, which is four
  sets. Measured, that was not an edge case: **79 of the 128 stops offered ONE set and
  only one offered five.** Read as one list the same map gives **98 stops their five**,
  and each of the thirty short ones has a proved ceiling (fourteen `-oir` words exist;
  u77 can never hold more than a single set). The bands are not discarded — they are the
  ORDER (`poolOf` concatenates 1,2,3), so S1 is the stop's easiest round and S5 its
  hardest and the ramp runs *inside* the stop where a child can feel it, instead of being
  a wall between three visits. `setsOf(u)` takes no lap. Progress records still key on
  the lap, so a re-walk keeps its own S-chips. Guard: `tests/atlas-sets.cjs`.
- **Laps still cap WHICH STOPS are open** (`availableIn`/`seq`), and band 1/2/3 = global
  spellDiff terciles. Lesson units teach once on their pinned lap. Finishing every stop
  advances the lap (max 3).
- `app` is a top-level `const` (global lexical scope, **not** `window.app`) — extension
  scripts like trail.js must reference the bare identifier.
- **`window.SB_TRAIL_NEXT()`** is the one public reading of the frontier: `{title, sub,
  act, world, done, total, lap, allDone, go, arg}`, or `null` until trail-data.js lands (since P1.13 step 3 it lives
  in trail-home.js and answers at first paint from the road, trail-home-data.js).
  Home's "Next on your journey" card and the Atlas tile both quote it, so the stop count
  is the tier's count (`seq()` filters by lap) and never disagrees between cards. Home
  renders an invitation while it is null; boot-lazy's softRender fills it in.
  `trailUnit`/`trailChk` set `nav:'trail'` themselves so a stop opens from anywhere.

## Two notes from the old Home
- **Practice carries a "View all N cards" button on top** (`deckOpen` -> `viewSetDeck`):
  the whole set at once, one row per word, tap a row and it opens into the real card —
  respelling, both speaker buttons, meaning, sentence, memory hook, IPA and origin chips
  — with several able to stand open so two words can be read against each other. It is a
  READING surface: nothing in it writes `luMastered` or `missed`; "Go to this card" hands
  the child back to the drill at that index and the drill does the scoring. Guard:
  `tests/set-deck.cjs`.
- **`iconSVG` (app2.js) falls back to the GRID glyph for a name it does not carry, and
  says nothing.** It is a DIFFERENT set from `SB_ICON` (icons.js): iconSVG has
  volume/steps/close/arrow/spark, SB_ICON has speaker/x/chevronDown/arrowRight. Asking
  iconSVG for `chevronDown` draws a little grid on every row and no test notices, which
  is why `chevSVG()` is drawn inline in app3 and `tests/set-deck.cjs` counts stray grids.
- The words step is the coach card view (selfMark wordFlash → flashMark writes luMastered / missed; requires state.sessionWords). exitTrain and conceptBack both honour state.trailReturn. Trickster chapters (neu units) have no narration yet — browser TTS covers them;
  when recording, append to `SB_CONCEPTS` (append-only) and switch units to `gi` refs.

## Vocabulary progression (separate from spelling)
- Vocab has its **own ladder**, stored on the child at `c.vocab` and **never** on
  `c.lists[key]`. Shape: `{lv, revise, seen, cur, carry, last}`, all keyed by deck
  (`mix`/`easy`/`medium`/`hard`/`champ`/`th:<id>`/`list:<catalogue key>`), so each deck
  levels independently.
- **The Vocabulary section wears the Word Coach shell**: the same List Dock (one big
  "now studying" tile with a progress ring, small tiles to switch, "+ Add a list"), the
  same three-tab bar (Cards / Practise / Check), the same all-words panel. It lands
  straight on a list — there is no separate deck-picker screen.
- **One chooser, two sections.** `state.vocPick` puts `coachSetup()` into vocabulary mode:
  its cards dispatch `vocSelectList` instead of `selectList` and report the vocabulary set.
  Selection writes **`c.vocabList`, never `c.activeList`** — choosing what to study for
  meaning must not change what is being trained for spelling. In vocabulary mode
  `listCoverCard` also avoids `getList()`, which lazily creates spelling-list records.
- **Any list can be studied as vocabulary.** `vocListCats()` maps `coachCatalog()` — the
  curated lists, NSF tiers, origin lists, plus List Builder / pasted / AI lists — keeping
  only words that carry a meaning, and only lists with **8+** of them (below that a fair
  4-option quiz cannot be built). They appear under "Your word lists" in the picker as
  `list:<key>` decks and are sorted hardest-first.
- **The heatmap** (`vocHeatmap`, under the dock) mirrors the coach's "Live progress":
  anonymized coloured tiles with a tap-to-reveal eye toggle; revealed chips jump to that
  card. It draws from `v.known`/`v.miss` (+ the revision queue), which every answered
  question updates in any mode — knowledge display only; the gate still moves only on a
  graded check. It never reads or writes `luMastered`/`missedWords`.
- **Three modes share one 4-option multiple-choice screen** (`state.vocCheck.mode`):
  `practice` — replayable, pays a coin + karma per correct answer, but scores nothing and
  neither locks nor unlocks anything; `check` — the graded run that applies the gate;
  `revise` — only the words the last check missed.
- Flow: study a set of **`VOC_SET` (50)** words → **Check what you've learned** (one
  meaning MCQ per word) →
  `VOC_PASS` (**0.8**) or better unlocks the next set of NEW words. Below it, the missed
  words go to `revise[deck]` and `vocNewSet` refuses to serve new words, diverting to a
  revision round instead. A word leaves the queue the first time it is answered correctly
  in a revision round, so the loop always terminates.
- Passing with a few wrong still progresses; those go to `carry[deck]` and are seeded into
  the next set rather than dropped. `seen[deck]` keeps new sets genuinely new.
- **The check must never touch spelling progress.** It does not call `markMastered`,
  `addMiss` or `gainXp`, so a vocabulary session cannot move the spelling stage, spelling
  XP or the Bee Band. If you add scoring to vocab, keep that separation — there is a
  headless test that snapshots `lists`/`xp`/`band`/`luMastered`/`missed` around a full
  vocab session and asserts it is byte-identical.

## Privacy / COPPA
- `privacy.html` is the app's **COPPA online notice** (16 CFR Part 312). It is linked
  "clearly and prominently" from four places — keep all four working: the **home screen
  footer**, the **onboarding name/age step** (the point of collection), **Settings**
  (account card), and the **Parent Zone** (privacy card).
- The policy's claims are load-bearing facts about the codebase: **no analytics/trackers,
  no external scripts, no accounts, nothing transmitted** — child name/age/progress live
  in localStorage only. The headless suite greps index.html for external scripts and
  tracker strings; if you add any network feature, update `privacy.html` FIRST (and its
  effective date), and re-check COPPA notice/consent duties before shipping.
- Hosting IPs (GitHub Pages / raw.githubusercontent) are disclosed in the policy under
  COPPA's "support for internal operations" exception.
- Before any **commercial launch**: the policy must carry the operator's full legal name,
  mailing address and phone (placeholder noted in §1), and if real payments are added the
  purchase flow must stay parent-only (behind the PIN) with notice/consent revisited.

## Trust fixes — the FIX-BEE brief's "Fix first" (2 Oct 2026)
- **There are NO default accounts.** `auth.js` seeded `admin / admin`, and signing in with it
  opened a console that could set any child's plan — a default credential is a door everyone
  already holds the key to. The seed is gone; `purge()` deletes any `seeded`/admin account a
  device still carries and ends a session signed into one. The support console (`viewAdmin`)
  is a **testing tool behind the grown-up PIN** (Settings → Testing tools → Support console);
  the "🛡️ Admin console" button is off the parent's account card. `isAdmin()` is always false.
  Guard: `tests/no-default-login.cjs` (11 common pairs, a legacy device, the console's gate).
- **The grown-up PIN is mandatory in front of plans, purchases, the parent zone and the
  testing tools.** `pinGate(next,label)` with no PIN asks a grown-up to CHOOSE one (typed
  twice, a mismatch starts over) and then carries on; `pinGate(next,label,true)` is the old
  soft rule, used only by Settings, which also holds a child's own sound and text size. There
  is no "remove PIN" any more, only change (old PIN, then the new one twice; the old one stands
  until the new one is confirmed). **The plan sheet is guarded where it is DRAWN** — the top of
  the overlay block in `render()` — not at its eight openers: `showTiers`/`showPaywall` cannot
  render until a PIN pass sets `_planOk`, which clears when the sheet closes. A pass made on the
  same tick (`_pinPass`, set around the gated callback) counts, so a gated opener asks once.
  The dialog says the PIN is a deterrent, not a lock. Guard: `tests/pin-mandatory.cjs` (four
  ways in, including writing `state.showTiers` directly).
- **A word is never "often misspelled" as itself.** 4,845 records carried `m === w` (97 in the
  boot shard — "army" printed `Often misspelled "army"`). The field was REMOVED rather than
  guessed at: no claim beats a false one. Only those fields changed — every other field of all
  185,933 records was compared and is byte-identical. `realMiss(w)` guards both render sites.
- **Quotations credited to a whole people are gone, and quotes now need sources.** 124 quotes
  credited to "Native American proverb", a tribe's "proverb", "African/Latin American/Middle
  Eastern proverb", or "Chief Seattle" were removed, with the 10 trivia questions built on them
  (trivia-data.js `byLevel` updated). Those are the classic misattribution genres — "the rain
  falls on the just and the unjust" is Matthew 5:45; the Seattle lines are generally traced to a
  1971 screenplay. **None of the ~5,000 quotes had a source**, and sourcing them is research,
  not a find-and-replace — so `tests/data-lint.cjs` holds a RATCHET (`UNSOURCED_MAX`): the count
  of unsourced quotes may only fall. Give a quote `src:"<citation>"` or remove it, and lower the
  ceiling in the same commit. Never fill `src` from memory. Watch substring traps in these
  regexes: "hopi" matches "hoping" — the first run removed a Harriet Tubman question for it.
  The printed books (`book-champion` themes SB_QUOTES) pick this up on their next rebuild.

## Accounts & cloud backup (Supabase)
- **Four files, and three of them do nothing until two values are pasted in.**
  `sb-config.js` holds the project URL + anon key (blank = the app is exactly as it was:
  offline, no account, zero requests). `auth.js` is the local scaffold; `supabase-auth.js`
  re-backs `window.SB_AUTH` with real auth when configured; `supabase-sync.js` is the
  backup layer. **No SDK, no CDN script tag** — Supabase's auth and REST APIs are plain
  HTTP and `fetch` is the correct client for a no-build app. `supabase-schema.sql` is the
  whole database; paste it into the SQL editor.
- **`supabase-sync.js` is registered in `boot-lazy.js` (`sync` / group `cloud`), never in
  index.html.** It is last on the idle queue: a child must reach a word without waiting on
  anything that talks to a network, and a family that never makes an account should never
  pay for the file. Every entry point goes through `app.cloudNeed(cb)` because a parent can
  open the card before the file lands.
- **A child's real name and age NEVER leave the device**, and that is enforced twice over.
  `shred()` is an **allow-list** (`PROGRESS_KEYS`) so a field added to the child object next
  year is not silently uploaded, and the schema has **no column** for either — a column that
  does not exist cannot be filled in by a careless commit. `rebuild()` deletes both again on
  the way back, so a legacy blob cannot smuggle them in. There is a headless assertion that
  greps the serialized `shred()` output for the name and the age.
- **`children.display_name` is derived from the AVATAR, not from `c.name`.** The app has one
  name field and its onboarding asks for "first name or nickname", so most families type the
  real one; a column called display_name is a standing invitation to put it there. `label()`
  answers that invitation with "Fox"/"Panda". Restore tells spellers apart on avatar + level
  + date, and asks the parent for the name and age **on the device**.
- **Three gates, all of which must be true before one byte moves**: configured
  (`SB_CLOUD_ON`), signed in (`SB_AUTH.token()`), and **consented** (`SB_SYNC.consented()`).
  Consent is a screen, not a switch — it is the one moment a parent decides something about
  their child leaves the device — reached only from the Parent Zone behind the PIN, and it is
  recorded both locally and on `accounts.consent_at` so it survives a wiped device.
  Withdrawing it **deletes** what was uploaded; it does not merely stop uploading.
- `save()` calls `SB_SYNC.queue()` last and wrapped: save() fires on nearly every
  interaction, so the push is coalesced (4s) and can never break the local write above it.
- **Conflicts are last-write-wins per child, deliberately.** Merging two divergent progress
  blobs invents a history neither device had. `fetchAll()` therefore never touches local
  state — it returns candidates and the restore sheet decides.
- **Deleting a speller exists now** (`askDelSpeller` → `delSpeller`, two taps, in the Parent
  Zone). It has to: COPPA gives a parent the right to delete, and `privacy.html` has always
  claimed the app offered one. It deletes the cloud row too.
- **`privacy.html` is updated BEFORE any network feature ships, with a new effective date.**
  The Aug 2026 rewrite fixed a policy that had gone self-contradictory — half of it described
  cloud backup while §3 still said "we operate no server that could receive it" and §8 still
  warned the password was only scrambled locally. If you touch sync, re-read the whole policy
  for claims that the change has just made false; they are load-bearing.

## Trivia: levels, sharding, and the authoring pipeline
- **Five levels, one band per speller.** `ttBand(c)` (app3.js) picks 1–5: base from age
  (≤8→1, ≤10→2, ≤12→3, ≤14→4, else 5), shifted by spelling `heroLevel`, then nudged by
  recent per-band accuracy (`c.trivia.bands[lv]={r,d}`, fed by `ttBandRecord` from
  `grade()` in trivia.js). `c.ttLvSel` 1–5 pins a level manually; 0 = automatic.
  `STV.autoLv()` defers to the same function, so training and Arcade always agree.
- **The bank is sharded by level and lazy-loaded.** `trivia-data.js` is a ~4KB index
  (themes, `byLevel` counts, loader). Questions live in `trivia-q1.js`…`trivia-q5.js`,
  injected by `SB_TRIVIA.need(lv, cb)`; the 2.2MB generated word bank
  (`trivia-words.js`) loads as a prerequisite of the first fetch and is **not** in
  index.html. Never add it back — that was 3.5MB of boot payload.
  `SB_TRIVIA_ONLOAD` clears `_ttCache` and re-renders as shards arrive.
- **Any new screen that reads questions must gate on its level first** — call
  `ttNeed(lv, cb)` and render a waiting state, or the deck comes back empty.
- **Canonical data is `trivia-all.json`** (not shipped). Pipeline:
  author `out-<theme>.json` files → `merge.js` (schema/dedup/banned-phrasing checks,
  assigns ids, writes trivia-all.json) → `shard.js` (writes the core + five shards).
  Both scripts live with the session scratchpad; re-run `shard.js` after any merge.
- **Question shape:** `{th, lv, ty:'mc'|'tf', q, c:[…], f, id}` with **`c[0]` always the
  correct answer** (the UI shuffles). `mc` has 4 choices, `tf` has 2.
- **House style for questions:** never ask "which language gave us X" — make the root
  meaning or word breakdown the question and put the source language in `f`. lv4 is
  Millionaire-upper-ladder grade; lv5 is quiz-final grade and at least half of it is
  *breadcrumb* style (2–3 independently-true clues from different angles, hardest first,
  converging on one hard-to-guess answer). Never clue with the answer's most famous
  fact — that belongs in `f`.

## The games rebuild (4 Oct 2026, games spec "bee-games-spec") — READ BEFORE TOUCHING ANY GAME
Owner decisions: one in, one out (the card count never goes up — `GAMES-LEDGER.md`, T16); hubs are
**Spelling Gym · Word Lore · Hive Mind** (`SB_HUB_NAMES`; never type a hub name); Hive Mind pays like
Word Lore; "Ready for Hard?" after two rounds ≥80% (`SB_LEVEL.OFFER_UP`); Grand Prix power-ups are a
DETERMINISTIC position table (nothing random); the Cup's fourth track is **Spice Bazaar**; definitions
are NOT filtered on format in games. The Play tab is `SB_PLAY_CARDS` in three doors — Compete: Mock
Spelling Bee · Train: Spelling Gym, Word Lore, Hive Mind, Daily Bee · Play: Bee Grand Prix, Type Blaster,
Honeycomb Run, Daily Buzz, Word Forge (hidden until its table is signed off: `SB_FORGE.signedOff || devUnlock`).
Sound Paths waits for regenerated IPA + an owner-reviewed alignment table; its reserved slot went to Daily
Buzz on 5 Oct, so it comes in only by naming a card that goes out.
Gone: Bizzillionaire (→ Word Lore's Ladder), Beat the Buzzer / Magic Squares /
Word Quiz spelling rounds (→ Spelling Gym), Bee Trivia (→ Word Lore + Hive Mind), Spell Scene (→ Type
Blaster), Word Snake, Unscramble Stars, Memory Match, the Spelling Duel (→ Family Bee night), Advanced
Mock Rounds (→ Mock Bee · Champ; `advGo('mock')` opens it).
- **One word door**: every game draws through `nextWords(child, n, {purpose, tier, origin, key, …})`
  (gate · drill · contest · review · daily · lore · forge · paths) and `kidSafe(w, child)` (`kid-safe.js`,
  the data list; themes Drugs & Pharmacy / War & Weaponry / Diseases & Symptoms are 11-15 only).
  `tests/word-door.cjs` (`tests/lib/js-scan.cjs`) fails on any other corpus read.
- **Levels**: `SB_LEVEL` (get/set/after/chip/resolve/upButton) in the household, store step v9→v10;
  50%+ keeps, under 50% drops one (floor Easy) with a kind line; call `SB_LEVEL.after(key, pct)` ONCE
  per round. Bests: `SB_BESTS` (step v10→v11) under the ledger keys (`gym/<mode>`, `lore/<mode>`, `hive/<mode>`).
- **Coins** (§6): `payG` per right answer; `contest` only behind a pass mark/podium (`tests/pay-path.cjs`);
  `stop` for Spelling Gym squares only; `mastery` only from the later-day record. No `Math.random()` in
  any reward/grade/power-up/encounter path (`tests/no-random-rewards.cjs`) — Mock Bee rivals use a
  seeded per-bee `rnd()`, the Atlas moth comes every 3rd return, the duel rival is a Mock Bee speller.
  Finish-card coins must equal the ledger change (`tests/lib/coins.cjs`). Bots: `tests/games-bots.mjs`
  + a driver per game in `tests/bots/<key>.mjs` (a driver file replaces the built-in one).
- **The engine kit** (saga2.js, lazy `arcade` group): `sgLoop` (fixed 1/120 step), `SGUI.clock`
  (timed text modes — textContent in place, never `render` each second), `SGUI.miss`/`missQ` (the one
  miss card; holds every clock; Enter/tap continues), `SGUI.keys` (touch keyboard; A–Z four rows below
  480px so keys stay ≥40px), `SGUI.stage` (`.sb-stage`, NEVER `.sg-stage` — Spotlight Simon's class),
  `SB_HUB` + `app.hubMode` + `SB_HUB_OPEN`, `SB_PLATE(name)` → `app-art/stage/<name>-day|night.webp`
  (painted by `tools/art/gen.py`; no lettering, no people; every stage wears the paper grain so no region
  is a flat fill). T14/T15 helper: `tests/lib/stage-check.cjs`. Hubs wrap their render in
  `SB_LAZY.need('arcade', …)`. An overlay gets an address with `data-route` + `SB_SHELL.sync()`.
- **Mock Bee** (`mockbee.js`): eight-minute cap (rivals/rounds by band), Finish now / Watch the rest,
  the Pronouncer's Chair in every turn (fixed order, masked answers, 3 s each, empty buttons hidden),
  Champ, Family Bee night (names never stored; only the profile child paid). `MOCKBEE.rivals()` is the cast.
  `tests/mockbee-sim.cjs` (fake clock), `mockbee-stage.cjs`. **It is LAZY now** (boot-lazy `mockbee` group,
  after `saga2`; no script tag): the merged games put first load over its ratchet, and the bee is not on the
  first screen. Every door goes through `app.mbOpen(mode)` / `app.openQuest`, which `lazyNeed('mockbee')` first;
  the Play card and Home read `MOCKBEE.stats()` when it is loaded and `SB_STORE.getJSON('mockbee')` until then.
  A test that calls into `MOCKBEE` waits on `SB_LAZY.need('mockbee')` first.
- **Grand Prix**: deterministic per seed — `window._race.bot({…})` + `fast(secs)` runs a race in ~0.3 s;
  GP1/GP2/GP12 calibrate with it; re-run `tests/gp-race.cjs` after touching `CFG.rival`, `GP_CAST`, `pull`
  or lap lengths (laps are §2.6 × 1.2 so a Medium race is 3–4 min). Headless always drops draw distance to
  70 (`_race.pinDraw(100)` in scale tests). The Cup is `GP_CUP` (Meadow · Sunset · City · Bazaar).
  Ghost lap: device key `gpGhost`. A finish-card coin number carries `data-gp-coins`.
- **THE GRAND PRIX WAS REBUILT INSIDE (23 Dec 2026)** — owner: "improve it 100x … it is not the best and it glitches". The rules,
  power-ups, words, stars, coins and hooks are unchanged; the picture, the rivals, the grid and the finish are new. Guard:
  **`tests/gp-smooth.cjs`** (browser, ~45 s; `GP_ONLY=<n>` for one part; its breaks are in its header). What it was, and the rule:
  - **The camera rides `CAMZ` BEHIND the kart.** It used to sit ON the kart while the kart was drawn at the bottom of the screen, so a
    rival level with you on screen was 21 bands (0.45 s) ahead in the race, and every box, slick and overtake landed after it had gone by.
    Anything placed on the road is placed by `z` from the kart; never draw something at the kart's line by hand.
  - **Every band read is `% N`** (`segs[floor((pos%trackLen)/segLen)%N]`): the unwrapped one gave lap 2 no bend push at all.
  - **Physics steps at 1/120 s, the picture is drawn BETWEEN steps** (`keep()`, `render(alpha)`): pos, x, camera, yaw and rivals. A new moving
    thing needs a kept value, or it judders. Bands are snapped to whole device pixels, and so is the shake: part of one opens a hairline between all of them.
  - **`drawDist` decides only the FINE detail** (tufts, the worn line), and moves half a band a frame. Rivals, boxes and landmarks fade by their
    own distance; tied to it they blinked out and back 16 times in 40 s.
  - **The HUD is built once** (`HUD`, `put1`, `slide`): a race makes no nodes (it made 1,820 in 40 s). Messages are `ban(text, kind, ms, priority)`, never `flash()`.
  - **A file landing never redraws under a running arcade game**: `render()` returns on a SOFT redraw while `_arcHandle` is set, and `arcadeClose` pays it.
  - **Rivals drive** (`moveRivals`): accelerate, pick a lane, go round each other, a slick and you, and nudge side to side. Behind you they press by
    1%, ahead they ease by 2%, and the tow does not stack on that, so an earned lead holds (GP3). Paces are `CFG.rival`: re-run gp-race.
  - **A right word is not a stop**: the card goes, the race comes back through 1.1 s of slow motion, no second countdown. A miss still holds, then counts in.
  - **The finish is seen**: `finish()` works everything out on the line, `coast()` rolls on 2.6 s, then the card. At once for a bot, reduced motion or a hidden tab.
  - **A slow device gets fewer pixels, not fewer frames**: after five slow seconds the canvas drops to 70% once, behind a closing word card.
  - Hills are to look at only (`HILL`); landmarks and tufts come from their own seeded stream, so a track's boxes and bends did not move.
  - **WHAT THE RACE KNOWS, THE ROAD SHOWS** (24 Dec 2026, owner: "i cannot see oil police or power ups on the road"). `drawBand` reads a band's own
    `haz` and `box`, and the rebuilt road shipped without the line that puts them there: every race test asked the race and none asked the picture.
    Guard **`tests/gp-items.cjs`** (all 16 tracks have oil, police and boxes; each one is found in the canvas's pixels). Kinds are dealt in turn, a
    police car every fourth hazard (rolled, Easy's Sunny Meadow had none); places are still the seed's. Each has a drawn stand-in, and `sgTex` asks
    again for a picture that was lost.
- **Spelling Gym** (`gym.js`, lazy `gym`; `#/gym[/<mode>]`) — the Word Gym TAB is `#/practice` only.
  Word Doctor discharges only on a later day (`c.gym.doc`). `spelling-gym.cjs`, `gym-clock.cjs`, `gym-source.cjs`.
- **Word Lore / Hive Mind** (`lore.js`, lazy `quizhubs`, `SB_QHUB`): distractors share the part of speech
  (and theme); Origins fixes its language set per round so chance is 25%; pay only from 6/10. `lore-hubs.cjs`.
- **Daily Bee** (`games-daily.js`, lazy `daily`, `#/daily`, `c.dbee`): the same word per date and age band;
  shapes as well as colour; always ends on the word; pays 1 when solved; its share is squares only. `daily-bee.cjs`.
- **Type Blaster** commits the whole word and repaints a grey world (`blaster-grey`/`-color`); **Honeycomb
  Run** is four word gates to the hive; game timers read frame real time capped at 0.25 s.
- **A stage drawn inside a game's own host must call `SGUI.stageFit()` after it draws**: the kit refits only when `#root`'s children change.
- **The deploy's data gate** now includes the games' node checks (word-door, pay-path, no-random-rewards,
  sfx-kinds, games-ledger, bests-migration, gp-rules, mockbee-sim, gym-source, forge-data).

## Audit v4 (4 Oct 2026) — what changed, and the rules that came with it
Owner decisions this round: struck/slur words deleted and medical/faith glosses rewritten kindly;
a fast DATA gate on deploys; paid continents are ONE quiet line; the Practice tab is the **Word
Gym**; the Grand Prix plays **upright** on a phone; Home's journey card is a "You are here" Atlas card.
- **Words**: to strike a word add it to `CORE_STRIKE` and the words-patch remove list, run
  `node tools/strike-served.cjs`, then `node tools/build-feed.cjs`, and add it to
  `tests/struck-words.cjs` (@check — shards, sentences, lore, synonyms, alternates, sounds, stop
  pools, voice index, search source, feed, word of the hour, chapter lists, journeys, quiz and
  trivia options). A word awaiting a decision goes in `SB_WORDS_HELD` (words-patch.js): out of the
  feed and the word of the hour until decided. Store files are edited only through
  `tools/word-stores.cjs` (refuses any line that does not round-trip). Clips of deleted words stay
  in voice/w. Two Word Journeys (L56 euphemism treadmill, L18) name insults to TEACH them and are
  exempt. The Advanced Pack's seven struck words are held at seven.
- **Glosses**: `SB_GLOSS_OK` (words-patch.js) is the one cleanliness test (feed build + word of the
  hour). `tools/clean-glosses.cjs` (served shards, chapter word meanings, trivia meaning options)
  turns "(law) …" into "in law, …", drops "is …" fragments, backticks and "; - Author" credits.
  Guard `tests/gloss-clean.cjs` is a ratchet. The word of the hour draws only `wohFit()` words.
- **Counts**: `SB_COUNT` / `countTxt` / `factFill` are the only source of a printed count; never type
  a count into copy (use `{key}` tokens in SB_FAQ / SB_COMPARE). LIBRARY and VOICE are both
  "over 125,000" — the voice claim counts library words with a clip (126,192 since 24 Dec 2026, printed no higher than the library's own figure), NOT manifest keys (the manifest
  holds ~4,600 struck words no child can reach). worlds4.js lands after app3's first render, so a
  world count read at first paint is 5, not 8. Guard `tests/one-count.cjs` (@check); word-bank.cjs
  holds the floors to the live data.
- **Search finds places** (`placeIndex`/`headerSuggest`/`openPlace`): regions, stops, games, chapters,
  tools; a place opens through its tap opener, so locks and the PIN hold. `header-places.cjs` (slow).
- **Addresses to gated screens go through the DOOR map** in family-shell.js `applyRoute`
  (#/quotes, #/vocab, #/typing, #/ipatrain, #/trivtrain, #/adv) — never straight to setNav.
- **The PIN is a salted SHA-256 record** (store.js `pinMake`/`pinCheck`, step v8→v9; backups carry
  the record). Tests may still seed plain digits — the migration takes them.
- **My Feed**: the session is per VISIT (`c.feed.vis`), not per day; "why" lines come from the real
  signal; the build drops cards whose gloss fails `SB_GLOSS_OK`.
- **Daily Buzz is a screen**, not an overlay — since 5 Oct its own: nav `dailybuzz`, `#/buzz`, `viewDailyBuzz` + `SB_DAILY_BUZZ.mount` (`#/daily` is Daily Bee).
- **Home's first screen**: the pictures it showed are remembered in device key `homeArt` and
  preloaded by a second read-only IIFE in the parse-time script; boot-lazy fetches `trail` at
  DOMContentLoaded when Home was drawn (inside boot-lazy `state` is the loader's own). The hello waits
  for `SB_LAZY.ready('trail')`. Guard `home-first-paint.cjs` (throttled, not @check). (Since P1.13 step 3 neither:
  Home reads the road from trail-home.js at first paint and fetches no Atlas file — the app3 split section above.)
- **Phone**: 44px minimum targets (`a11y.css` §6; exempt and stated in `tests/touch-targets.cjs`:
  the family top bar, Daily Buzz keys, Atlas medallions, inline links). `mobile-layout`'s overflow
  check compares against the REQUESTED width (an overflowing page widens its own innerWidth).
- **Announcements**: one polite `#sb-live` on `<body>`; mark a prompt with `data-live-prompt`
  (`tests/live-prompts.cjs`). A region inside `#root` is rebuilt every render and never announced.
- **Home's journey card is "You are here"** (owner: "HOME screen should take to world atlas and show
  kids where they are"): `homeHereCard` (app3) on `SB_TRAIL_HERE(crs)` (trail-home.js since P1.13 step 3; it was trail.js) — the World Atlas
  overview painting (`atlas-map.jpg`, 113 KB, chosen over the 0.6–1 MB region panoramas for the
  first-load budget) cropped round the child's region, their avatar on its pin, walked regions
  starred, "Stop n of N" from `SB_TRAIL_NEXT().stop/.stops` (stops + checkpoints, the board's own
  count), one Continue. The training-journey card left Home (it lives in the Word Gym).
  **Continue (`goNext`) opens the Atlas on the child's stop** (`app.trailHere`: region, camera on the
  avatar, stop selected, its card open, no moth); the drawer, `#/continue` and `?from=hive` share it.
  Setup and placement still go straight INTO the stop through `app.goStep`. `mwClamp` keeps an owed
  homing (`_mwHome`) until layout is real; `.atlas-pop.rider` lifts the card clear of the avatar.
  Guards: `home-here.cjs` (@check), `home-continue.cjs`, `one-count.cjs` §5, `home-first-paint.cjs`
  (the card's map and avatar are already loaded the moment it paints). The family's shell-check REF
  still describes the old two-card row — and since 10 Oct 2026 Home HAS two cards again (homeSecondCard), so
  feed-screen allows nothing.
- **Word Gym**: key `coach`, route `#/practice` — since 10 Oct 2026 not a tab at all but Word Atlas's second sub-nav
  (Atlas | Gym); `#/gym` is the Spelling Gym. `tests/word-gym.cjs`.
- **Grand Prix upright** (supersedes "ON A PHONE THE GRAND PRIX RACES SIDEWAYS"): road full width,
  62% of the play area; Steer Left / Brake / Steer Right in the thumb zone BELOW the road; spelling
  card at the top; turning the phone re-lays out the same race, releases held inputs, and waits for an
  open spelling card. Sideways/tablet/desktop unchanged. `tests/gp-landscape.cjs`.
- **Paid continents** (supersedes the "Locked continents" bullet below): one quiet line, "More
  continents come with the Advanced Pack" — words only since 10 Oct 2026; the door is one quiet line in the Parent
  Zone (`advParentLine`).
- **Tests wait on state, never on a sleep** (`tests/lib/wait.cjs`: `booted`, `until`, `raceTime`,
  `still`); measure colour with transitions off; any free port, never a fixed one;
  `node tests/lib/run.cjs --cpu 4 --repeat 3 <names>` finds a sleep before a loaded machine does;
  `--node-only` is the deploy's data gate. console-clean has a 900s budget. A Mock Bee timer
  belongs to the bee that set it. **Found, 10 Oct 2026 (P0.18): the reload below is Playwright's
  OFF-THE-RECORD storage.** A throwaway context keeps localStorage in memory, and under a busy machine
  a reload there sometimes starts the new document on an EMPTY storage (init script sees 0 keys where
  the page left 5). pin-mandatory §6 in a loop beside six busy processes: off-the-record 3/48 reloads
  empty, forced onto one renderer 2/24 (not a process swap), a persistent profile 0/72.
  `pin-mandatory` now reloads in `chromium.launchPersistentContext` and asserts the reloaded page
  starts on the storage it left. **The old "Open" note — "under load a reload straight after boot can lose
  the page's fresh localStorage (the seed marker too)" (store-seam, medals, hive-activity, family-topbar,
  levels, daily-bee: each failed once that way and passed alone) — was the browser handing the reloaded
  document EMPTY storage, not the app (a Storage hook saw no clear), most often off the record.** Fixed
  13 Oct 2026: EVERY test that reloads, or leaves a page and comes back,
  does it in a persistent profile (a fresh temp dir, `ctx.pages()[0] || await ctx.newPage()`, closed and
  removed at the end; a shared helper takes `persist: true` for only the block that reloads) — seventeen
  tests — and `tests/reload-profiles.cjs` (@check, node) fails any reload, `waitForNavigation`, or
  away-and-back goto traced to `newContext(`/`newPage({`. Not a complete cure everywhere: family-topbar's
  reload beside six busy loops at 4x still came back empty 2 of 30 on disk (0 of 20 off the record), so a
  reload test should also say what storage the new page started on, as pin-mandatory and trust-v2 do.
  **Every reload goes through `reloadSettled(page)`** (tests/lib/wait.cjs, 13 Oct, P3's last full run: pin-mandatory's
  reload came back on 0 keys on disk): it first waits — 8 s at most — until a SECOND page of the profile
  (`tests/lib/storage-probe.html`, same origin) sees every key the page holds, then reloads. It is a wait, never a witness
  (once in six runs its probe saw only the seeded keys while the reload started on all five), so no test asserts on it.
  The probe runs the context's init scripts: one that seeds on what it does not find in a NEW tab (feed-screen keys on
  sessionStorage) must skip `storage-probe.html`, and reloadSettled THROWS if the page hears the probe write storage
  (proved: feed-screen without its skip → "wrote storage 3×"). `reload-profiles` reads `reloadSettled(x)` as a reload of x.
  **The cause, measured (13 Oct, after P3 runs 6–7 failed trust-v2's hello):** in this headless Chromium about one boot
  in eight of a FRESH profile ends with the page's storage LINK BROKEN — the setup script's writes reach the browser,
  then every write the app makes (from its first save at ~200 ms on, even one made seconds later) stays in that
  renderer and never reaches the browser; a second page never sees it, a same-process reload does. 6 of 30 boots cold,
  3 of 30 on a pre-warmed profile, 0 of 60 on a bare page, so something in the app's boot triggers it (no storage-ish
  API in boot explains it — open). `reloadSettled` returning false is that state. **A reload test that must not be
  fooled by it treats `reloadSettled() === false` as "this attempt proves nothing" and starts again in a fresh profile**
  (trust-v2's hello walk: three attempts, the checks judge the last, the output says so; proved — a hello picker that
  always repeats fails on attempt 1). Never retry on an app check failing with the link confirmed.
  **And `reloadSettled` REPAIRS a broken link before it reloads** (run 8 hit it in store-seam): when the browser never
  converges, it copies the page's storage — every key at its exact value, and removes what the page does not hold —
  into the browser through the probe tab (whose link works), prints a `note reloadSettled: … carried` line, and still
  returns false. Measured: 3 of 3 broken boots repaired (the browser then held exactly the page's storage). The test's
  own storage is the truth it made; the copy only stands in for a link the browser dropped.
- **A BACKGROUND REDRAW KEEPS THE KEYBOARD FOCUS** (14 Oct; found by kudos in runs 6 and 8). `render()` rebuilds #root, so
  a file landing (boot-lazy `softRender`) used to drop a keyboard user's focus to `<body>`. softRender now marks its redraw
  `window.SB_RENDER_SOFT = 1`, and render() puts the focus back on the same control (the nth `[data-act]` with the same
  `data-act` and `data-arg`, `preventScroll`). ONLY a soft redraw: a redraw the child caused is left as it was — a button
  keeping the focus after its own click would act twice on the drills' global Enter. Guard: **`tests/focus-keep.cjs`**
  (proved: restore removed → 2 fail; restore on every redraw → 1 fails; boot-lazy not marking → 2 fail). kudos' desktop
  press still waits for rendering to go quiet first.
- **A redraw nobody asked for waits for the finger (25 Dec 2026).** A file landing, or a note's time running out, between finger down and finger up
  replaced the button being pressed and the browser threw the tap away. `SB_PRESSED()` (boot-lazy) says a press is on; softRender and
  `scheduleToast` wait for it. Any NEW timer that calls render() by itself must ask it too. Guard: `tests/press-kept.cjs`.
  In a test, press with `.tap()` / `.click()` / `.press('Enter')` alone: a `scrollIntoViewIfNeeded()` first throws when a file lands and redraws.
- **THE RELOAD SEAL — an erase or a restore can never be undone by its own reload** (store.js, 13 Oct; found by P3's full
  run 5, backup-restore: an erase, the app's reload, and the OLD household on screen — its first save would have written it
  back over the erase, a COPPA deletion quietly undone). `bkHaltAndReload` calls `SB_STORE.sealReload()`: it writes a
  one-time seal (`bkSeal` = `sb_bk_seal`) LAST and reloads with `?bk=<seal>`. `sealCheck` runs first thing in store.js: a
  document that arrives with `?bk=` and cannot see that seal is reading older storage — it HOLDS (`rset`/`rdel` refuse, so
  nothing stale is saved; `SB_STORE.held()`) and reloads again to the address as it ARRIVED, `?bkt=` counting, backing off
  40 ms × try, at most `SEAL_TRIES` (12); one that sees it (or runs out) deletes it and strips both from the address before
  any other script reads it. `?demo` reloads plainly. Guard: **`tests/reload-seal.cjs`** (browser: a stale arrival holds,
  writes nothing, retries and leaves the household and route as they were; a sealed arrival is one document; the real
  Erase reloads through `?bk=` and lands clean). Proved by breaking: no hold → 1 fails; `rset` ignoring HOLD → 1 fails
  (and showed the stale page saving `sb_saas_v2` four times — the bug was real); the seal kept → 2 fail; erase reloading
  plainly → 1 fails. Any new flow that writes storage and then reloads goes through `sealReload()`, never `location.reload()`.

## Road to 4.5, P0 — landing and parent truth, child data, wallet, Hive minutes (10 Oct 2026)
- **The opening page types no count** (P0.21/P0.22). Beyond the Audit v4 set, SB_COUNT now also reads
  `regions`, `mbRivals`/`mbSpellers`, `gpPowers` (SB_FACTS, held to trail-data.js / mockbee.js BANDS /
  saga2.js PWSVG), `books`/`companions` (SB_SHELF), `graded` (SB_TIERS.regional words), `tiers`,
  `freeWorlds`, `worldPrice` (BZ_AVATARS). factFill also fills plan tokens `{free.words}` `{beginner.mo}`
  `{regional.yr}` from SB_TIERS, and a plan blurb (pricing.js) says `{words}` (`tierBlurb`). The rule a
  parent is told comes from one place: `sbRule()` / `worldRuleTxt()` / `tierNames()` / `sbWorldsFor(id)`
  (asks `BZ_AVATARS.worldOpen` — a paid plan IS the family plan and opens every world). Three claims were
  false and are gone: "eleven spellers" (fields are 4/6/8 rivals by age band), the Spelling Duel (left in
  the games rebuild — the row is Family Bee night), "Hats" (money buys a grown-up's plan). The crawler
  copy in index.html (table, FAQ, JSON-LD) must say WORD FOR WORD what the rendered page says —
  `one-count` compares them. Guard: `tests/one-count.cjs` (proved by breaking: 16 typed or wrong figures, 16 fails).
- **No "still being built" banner on the public landing at launch** — only in testing mode
  (`state.devUnlock`). `trust-v2` §2 holds both halves.
- **The Parent Zone plan card states today's rule** (P0.23): free = `worldRuleTxt()` + the avatar prices;
  paid = "<plan> · family plan", every world. Its button opens the plan sheet (`openTiers`, SB_TIERS).
  The old "Go Premium" page ("$59/yr", "4 worlds", "never with coins") is deleted: `showPaywall` (a
  locked list, `goPaywall`) now draws the same plan sheet behind the same PIN guard, and `closeTiers`
  clears both flags. `tierEntRows` reads worlds from the engine too. Guard: `trust-v2` §15.
- **A child is an age BAND on every grown-up screen** (P0.24): "Ages 8–10" (`ageBandOf(c).n`), never
  "Age 9" — `c.age` is only the midpoint kept for old readers. Guards: `onboarding-age`, `trust-v2` §15.
- **Wallet history is one line per SESSION** (P0.31): consecutive coins of one kind from one app in one
  Bee session (`ledgerSession` — the first `c.activity` entry to close after the coin) fold into
  "+13 from 13 right answers · Spelling Gym · Word Doctor"; a 20-minute gap, another session or any line
  between them splits. Bee's render only — BZ_WALLET.ledger is read, never changed. Guard: `wallet-coins` §9.
- **A one-minute drill reaches the Hive** (P0.32/P0.33): family-shell.js shadows the drop-in's count
  (same events, tick and idle rules) and on `visibilitychange`→hidden / `pagehide` stops the tracker and
  writes the leftover rounded to the nearest minute in the drop-in's shape; a fresh tracker starts at
  the next real input (a returned-to tab is not a touch). The drop-in is untouched. Guard:
  `tests/hive-minutes.cjs` (page.clock; real typing; a real pagehide; ?demo writes nothing).
- **The activity port cites its upstream by sha256** of the vendored original (P0.28);
  `family-dropins` fails when the vendored file and the citation part.
- **Run tests in a fresh worktree with the main checkout's node_modules on NODE_PATH**
  (`NODE_PATH=/opt/node22/lib/node_modules:<main>/spellbound-app/node_modules`): without esbuild,
  `first-load` serves unminified JS and fails its ratchet by ~230 KB for no reason in the code.

## P0, 10 Oct 2026 ("road to 4.5" P0.17–P0.20, P0.25) — the suite green, the deploy's record, five phone fixes
- **The deploy refuses a tree the WHOLE suite has not passed.** `tests/lib/run.cjs`, run with no names and no
  `--check/--node-only/--browser-only/--root`, writes `tests/build/last-full.json` {commit, tree, dirty, stable,
  passed, failed, failedTests, total, at, secs}. `tree` is the git tree of spellbound-app AS TESTED (a run on
  uncommitted files names the tree they become once committed, through a throwaway index). Both deploy scripts,
  step 0a, refuse unless `tests/lib/full-record.cjs <tree>` is silent: missing, red, unstable (files changed
  mid-run) or another tree's record all stop the deploy before anything is copied. A dirty spellbound-app is
  refused outright, no override. **`DEPLOY_ACCEPT_RED=1` is for emergencies only**: it publishes past a missing
  or red record in red letters, appends the reason to `tests/build/deploy-overrides.log` and writes it into the
  gh-pages commit. `DEPLOY_GATE_ONLY=1` stops after the gate ("would this deploy go?"). The 4 Oct fast data gate
  still runs. So the order is: commit → `npm test` (~100 min) → deploy. `node tests/lib/full-record.cjs` with no
  argument answers for HEAD. Guard: `tests/deploy-gate.cjs` (@check, node — the real runner and both real
  scripts in a throwaway repo with no remote; proved by breaking the runner's scope, its dirty-tree hash, each
  script's gate and the gate's place: 9 and 8 fail).
- **A new screen starts at its top** (`_screenTop()` after every render in app3): the key is the SCREEN
  (screen · nav · coach mode/tab · a game on), never the state, so a re-render never moves the page and a new
  screen always opens at its top. The practice drill opened from the foot of a concept chapter, the Champ
  Challenge from the Word Gym's dock, and a dock list all opened with their header and progress bar scrolled
  off a phone. `selectList`/`startJourney` scroll up too (same screen, new cards on top).
- **A hub tile's share of a phone is its floor, not its ceiling** (saga2.css `@container sgstage`): Word Lore's
  seven tiles were held to a quarter of the play area and the promise was cut to a 5px sliver under the chip.
  Tiles grow to their words, art steps down with the row count (`20cqh / --rp`), an odd last tile takes the
  whole row, and the grid scrolls (`safe center`) if a text size needs more. Lore's art is a span round the
  SVG, so `.sg-hub-art>.qz-art` scales it (lore.js) — without it a smaller box centre-cropped the icon.
- **A gym mode's name is never cut on a phone**: the title may take two balanced lines, and the HUD centre is
  `min(58cqw, 100cqw − 160px)` so each stat keeps its 64px (at 360 the left stat sat under Back).
- **An analogy option stays in its button**: the word is its own shrinkable span (`.anl-ow`, wraps as a last
  resort) and below 560px the options stack one to a row, like Word Lore's ("establishment" crossed its button).
- **The Atlas stop card refits when the BOARD changes size**, not only when the camera moves (`popWatch`, a
  ResizeObserver, trail.js): a panorama is as wide as its painting, the first fit was made against the sliver
  drawn before it loaded, and stop 1 (camera at 0) never scrolled to refit — the audit's "Junkyard stop card
  162–485". Reproduced over http with the painting held back 1.5 s.
- **The engine kit's loop runs a slow frame in full** (sgLoop, saga2.js): up to the 0.25 s clip (30 steps), and
  nothing is carried past one step. The spec's body said "at most 12 a frame" and carried the rest, so frames
  over 100ms ran behind the wall clock (the race at 93% under 8×, 73% under 16× — GP7 red on a loaded machine)
  and the backlog was paid back up to 6× fast afterwards. A deliberate departure from the spec's text, made for
  the spec's own stated aim (real time on a slow phone). Guard: `engine-kit.cjs` (hand-cranked frames).
  Consequence worth knowing: under an 8× throttle gp-handling's in-page driver gets one decision per ~150ms frame
  and its "steering into the bend" check runs wide; at the suite's 4× stress level everything passes.
- **pin-mandatory's "a second boot migrates nothing"** (red in the audit's run, 1 of 3 in a repeat here) was
  the off-the-record reload artefact in the Audit v4 "Tests wait on state" note — found and measured there;
  its reload now runs in a persistent profile (0/72 empty) and says what storage the reloaded page found.
- **`raceTime` (tests/lib/wait.cjs) waits on the race's own clock** (`_race.state().raceT`). It counted frames at
  a 50ms clamp left from the race's old loop, so on slow frames "0.7 s of race" was up to twice that and the kart
  reached the next bend — gp-handling's "(left the straight!)" in the audit's full run, reproduced at 8×.
- **Contrast** (a11y-axe green in light, white and dusk with an EMPTY `KNOWN`): Practice's path chips sit on a
  darker `ink` of the path colour (#6446E0 / #0E7C6B, white 6.0 / 5.1:1); the Library's Trivia chip is #A35C0C
  (5.1:1, was 3.4 under its halo); the Quote of the hour kicker wears `--treasure-deep` (dusk 5.8:1, was 1.7).
  **axe never fails text on a gradient** (it files it "incomplete"), which is how that kicker passed: a11y-axe
  now measures gradient-backed text against every stop (`gradient-contrast`, same KNOWN ratchet), loads the
  quotes before it reads Home (the card is a shimmer until then), and waits on each screen instead of sleeping.
  The audit's "Library colour-contrast in light and white" did not reproduce on this build at any width or wait.
- **`mobile-layout`'s sideways check has NO pixel of slack** (`v > W`): with `> W + 1` the audit's 391px #/vocab
  on a 390 phone could never have failed it. (391 did not reproduce on this build — every world, look, text size
  and vocab tab measured 390 — so the fix is the guard: #/vocab is now read turned over and on Practise and Check
  too, and a 1px overflow there fails.) P0.17's five screens are held there
  at 390 and 360 (each proved by putting its fault back): every hub tile's words inside it, every gym title whole
  and clear of the stats, the four longest analogy words in their buttons, three drill doors opening at their
  top, and the Junkyard card on screen once its painting lands.

## Road to 4.5, P1 — the word-band model (10 Oct 2026; the scale itself was replaced on 24 Dec: "Six steps of word difficulty", first above)
Brief rows P1.1–P1.6 and P1.11. Owner decision, still standing: **the model lives INSIDE `nextWords` — there is no second door.**
- **`wordband.js` (`SB_BAND`) is a BOOT script** (before app3); **`wordband-data.js` is LAZY** (boot-lazy `wordband`, ~100 KB gz): every game's group (arcade, gym,
  quizhubs, mockbee, daily, analogy) and `feed` bring it. Never put it in index.html (first-load). Until it lands `SB_BAND.of(record)` answers with a careful guess,
  never step 1. The child's region comes from `SB_TRAIL_ROAD.nodes` (the board's own road).
- **Inside the door** (app3 `nwPool`): the corpus comes by band (`nwBandSlice`, on word-door's allow-list as the door), the
  child's own words and a theme's words are banded too (themes widen downward to 10), **review is not banded** (a word is
  due because it was met), nor are Word Forge's and Sound Paths' own cited tables (purposes `forge` / `paths`). `nwDaily` (Daily Bee) is per WORD band and date — the band's own words (same for every child of
  that band); its pool is memoised per band. Champ Dictation's hard list (gym.js `champDraw`) keeps the level's steps and falls back to
  the door when the window is empty (always on Easy). Analogies: Against the Clock (Auto) and the Mock Analogy Bee (its
  level) ask only items whose every word is in the window (`bandIds`); the stops and level checks are the tab's course and
  are not banded — nor are the Atlas's own stop lists (owner: the Atlas does not change).
- **Word of the hour** (P1.6): `wohPool(b)` = wohFit words (the kid-gloss rule stays) of 5–13 letters, kid-safe at 8, on the child's own step EXACTLY;
  `settled('woh|'+b, hour)`. It waits (cardHold) for `SB_TRAIL` (the Atlas floor), and before the word file lands it draws from the generated seed (curriculum-data `woh`).
- **My Feed** (P1.5): every card about a word carries `wb` (its word's step; analogy/sound cards the highest of theirs), cut by build-feed from the shipped file and in the
  index (`KEYS`). `bee-feed.js` keeps word cards at or below the child's step (widening down when fewer than 60), never above, and ranks the child's own step first; the session
  signature carries it. Levels are still the Atlas regions (P1.11, `feed-content` holds the counts).
- **Guard: `tests/word-band.cjs`** (node, `@check`, ~1 min; its header lists what it holds and its breaks). `tests/next-words.cjs` holds the door in a browser.

## Road to 4.5, P1 — Today, miss tips, skill gates (10 Oct 2026)
Brief rows P1.16–P1.21 (the rubric's F1, B4, B9, E5, W2, G4). The rules a later session must keep:
- **Today's ten** (P1.16, `today.js`, lazy group `today` = today.js + sents + coachRules; nav `today`, route `#/today`, opener
  `app.openToday`): ONE session a day, TEN words, about five minutes, the words DUE first — `homeDueWords(c)` (a word missed on
  an earlier day, or a slipped `c.mast` record whose gap is over: the same "due" as My Feed's `dueOf` and Home's mistakes deck)
  drawn through `nextWords(c, n, {purpose:'review', filter: due})`, then the child's level through `nextWords(…, {purpose:'drill',
  level:'medium'})` (band ±1; agent A's band model plugs in behind the door). **Every word through nextWords** — word-door holds it.
  One typed try a word: right = `logBand` + `markMastered` + `clearMiss` + `gainXp` + ONE `addCoins('answer')`; wrong = `addMiss`
  and the shared miss panel HOLDS until Next. **Nothing is paid for finishing** (no stop/contest). The day lives on the child as
  `c.today {d, ws, i, res, coins, done, st, typed}` — built once a day, resumed at its word (Home says "Carry on"), and it ENDS on
  a finish card listing the words right and the words to practise; `logActivity('today', …)` writes the parent log and the good
  day. While a word is asked: the meaning is `maskTxt`-masked, the sentence only spoken, the header search off (`drillLive`,
  family-shell `inDrill`). Keys Enter / 1 hear / 2 slowly / 3 sentence; every one is also a button. 'today' counts as practise time.
- **Home's today ribbon** (P1.17, app3 `homeToday`, CSS in index.html `.sb-today`/`.sb-td-*`): one line — the ring (opens the Coach),
  Today's ten (Start / Carry on / See it, from `c.today`), My Feed (from `c.feed.day`/`paid`; gone when the feed is off). It is
  **row 2's THIRD child** drawn first (`order:-1`, both columns) so the shell's `.sb-home-r2 > :nth-child(1|2)` and home-here's
  second-card selector still find the two journey cards; on a phone it sits under Continue (`order:2`). Outlines only:
  **Continue stays the one filled button**, and Continue stays above the fold at 390×844.
- **The first-day card** (P1.18, same slot, `firstDay(c)`: `kid.fr` is today, or a record with no set-up day and nothing on it)
  has ONE button, **Start → `goNext`** — exactly where Continue goes — so day one has one way in. The ribbon and Today's ten start on
  day two (a new child can still open `#/today`). If you change this, keep ONE Start and keep it outlined.
- **The miss tip names the mistake, not the word** (P1.19, `SB_MISS_ERR(typed, word, {hom, isWord})` in **coach-rules.js** — lazy,
  idle-loaded, so the first screen pays nothing): an edit-distance read of the attempt names its TYPE — final-e, no-final-e,
  drop-e / keep-e (+suffix), y-i / keep-y, whole-ly, ful, silent (a pattern table of silent letters), dbl-miss / dbl-extra /
  dbl-shift / dbl-suffix / dbl-prefix (doubles by collapse, not alignment), the look-alike endings (-able/-ible, -ance/-ence, -tion/
  -sion/-cian, -er/-or/-ar, -ary/-ery, -ous, -le/-el/-al, -cede/-ceed), ph, ch-k, y-i-sound, soft-c/-g, ck, tch, dge, wh, ture, one
  sound spelled another way, vowel / vowel-team / vowel-miss / vowel-extra, swap, ieei, hom, and one letter missing/extra/changed —
  each with a tip built from the child's own letters. **A rule that names a stem ("hope + ing") asks `isWord` first**; the endings
  need a stem of 3+ letters (giant is not gi + ant). No rule → null, and missWhy's concept-family tip speaks (also until the
  rulebook lands; the panel redraws when it does). The panel carries `data-err` (the type) beside `data-why` (the family, now the
  type's family when one matched). Guard: **`tests/miss-tips.cjs`** (node, data gate: a 65-row table — 43 of them misspellings the
  library itself records in `m` — and every one of the ~49,000 recorded misspellings: ≥85% named (90.3% today), Greek only on
  ph/ch/y, ie/ei only on ie/ei, doubles only on doubles, final-e only on an e-word, no "undefined", deterministic) and
  answer-feedback (the practice card's comitee → dbl-miss). Never add a tip that is true of the word but not of the mistake.
- **Quiz clocks count FIRST-TRY rights only** (P1.20 — Word Lore's and Hive Mind's clock in lore.js, the Analogies' clock in
  analogy.js): a miss costs 2 s, holds, and the question COMES BACK three questions on, options turned (`againQ` / one `~` a
  return), and again while it is still missed — **three returns at most**; a comeback is practice — not asked, not right, never
  paid — and says "Back again — practice, it does not score". The finish says "N right first try". Returning only ONCE bounded
  a guesser at a seventh of a perfect minute and measured ~12% at 3 s a question — too near the 15% gate to hold; three returns
  put a uniform guesser at ~8% (probe: 1.4–1.6 first-try rights a minute against a perfect 18). Do not cut the returns back.
- **The skill gate is measured per game** (`tests/games-bots.mjs` T2b): the random bot's SCORE as a share of the perfect bot's,
  printed for every game in a summary table, and held to **≤ 15%** for every typed game and every quiz clock (drivers declare
  `clock`, `pace` — game seconds a bot spends per question, taken off the game's own clock so the round ends on ITS clock — and
  `randomRounds`). New driver `tests/bots/anl-clock.mjs` (opens the gated tab as a tester). Measured 10 Oct at pace 3 s, the random
  bot over 8 minutes, page seeded (`games-bots.mjs clock`), the P0 clocks → these: Analogies 16.0% → 8.3%, Hive Mind 14.6% →
  6.9%, Word Lore 16.7% → 10.4% (the full harness: 8.3%, 11.1%, 9.0%; every T1/T2/T2b green).
  **Fixed rounds of four options** (Meanings, Roots, Idioms, Hive Classic, Squares) stay held to CHANCE by T2 — 25% of perfect is
  what four options are; getting them under 15% needs a scoring decision (formula scoring, more options or a two-step item) that
  is the owner's, not a test's. Squares is first-try already: one pick a cell, a missed cell (`st` 2) can never be picked again,
  and every cell has four options (probed: 216 cells). A 5/9 on one board is luck, not a leak: at chance it happens 4.9% of
  the time. **The harness seeds the PAGE's Math.random as well as the bots** (boards, question order and option order are
  presentation draws), so the same build is the same run and a red T2 is reproducible, not a coin toss. The clocks' random bot
  plays EIGHT minutes (one minute is ~7 guesses; its share of a perfect minute swings ±6 points, eight average it to ±2); the
  fixed rounds keep the one round T1/T2 were written for. Never move a ceiling; if a gate is luck-bound, grow the sample on
  principle and say why. Note T1's "6 of 10 pays" is itself beatable by luck 2% of the time per round — a product rule, not
  the harness's to change.
  **"The same build is the same run" was not true until 15 Oct 2026** (full run 17: lore/clock 39/112 against a 33% ceiling,
  19/94 alone a minute later; every one of 576 clock questions had four options, slots spread — the sample moved, nothing
  leaked). Three instrument faults, all fixed in the harness: the random bot's xorshift started from a small seed and picked
  option 0 FIRST in every round (seeds are mixed now — 25.0% a slot); the page was seeded once at load while the app draws
  frame decoration from the same Math.random, so a round's questions depended on the machine's pace (`window.__botReseed()`
  now restarts the generator, and the hub drivers call it in the same synchronous step as the opener and Start, with
  everything that call waits on loaded first); and a clock ran in real time between answers as well as losing PACE (it is now
  held between answers and set to exactly what the bot spent). Proved: every T1/T2/T2b line identical quiet and beside four
  busy loops. A driver whose questions use Math.random must reseed AT its draw the same way, or its T2 is a coin toss again.
  anl/clock draws from the date and a counter, not Math.random, and still runs its clock in real time (±1 question at the end).
- **`SGUI.held` counts the miss cards still ON THE PAGE** (saga2.js `_missOpen`), not a bare counter: a card taken away with its
  game (Back, `arcadeClose`) while it was up used to hold every `SGUI.clock` in the app still for good — Word Lore's clock never
  ended — and its key trap swallowed keys app-wide. The full bot harness found it (a Honeycomb round left with its card up, then
  Word Lore's clock ran 160 questions). Guard: `tests/engine-kit.cjs` (a card removed with its host holds nothing).
  **A card comes back after its stage is redrawn ONLY when the game asks** (`SGUI.miss(…, {stays:true})`, Word Forge alone,
  13 Oct): Forge redraws its stage around an open card, so the card re-attaches to the stage with the same `data-sb-stage`.
  Re-attaching every card made the Spelling Gym's NEXT round inherit the old round's card (spelling-gym T13 hung past 600 s).
  Guard: engine-kit (a new round never inherits the old card; `stays` gets it back; Continue still lets go).
- **Grand Prix stars are won by words as well as place** (P1.21, `gpStars(place, right, met)` in saga2.js's rules block): the
  LOWER of the place's stars (1st 3 · 2nd 2 · 3rd 1) and the words' (90%+ 3 · 60%+ 2 · 30%+ 1); **0/6 (and 1/6, or no box met)
  earns no star at any place**. Guards: `gp-rules.cjs` GP7 (the table, run from the real block) and `gp-race.cjs` GP7 live (20
  races with every box missed: 0 stars and 0 drawn on the card even on the podium; every word Clean: the place decides).
- **First load did not grow**: the ribbon and card are drawn in code (no picture, no new boot file); today.js and the classifier
  are lazy; the dead `streamers()`, `atlasWorld()`, `journeyArtSVG()` and `conceptBigCard()` and the unused `.sb-home-tiles` rule
  were deleted to pay for them (app3+index+boot-lazy+family-shell minified-gzip: −342 B against the P0 build).

## Owner sweep fixes (3 Oct 2026) — fourteen bugs, each with its guard

- **Miss panel**: no toast shows while a visible `.sb-miss` is on screen (`_toastVsMiss`, after
  every `render()` and `_paintToast()`). Near-miss copy ("So close…") is the panel's `head`
  (`nearHead()`), never a toast. Guard: `tests/answer-feedback.cjs`.
- **Routing**: a popstate with no state is a NEW address — it drops every layer (`dropLayers`
  in family-shell.js: PIN, tiers/paywall, drawer, wallet, menus, word/quote/list/deck pop-ups,
  auth/cloud, celebrate, `.avc-ov`) and applies the route; Back still closes one layer first.
  **A new overlay flag goes in `dropLayers`**, or a typed address will open under it.
  Guard: `tests/hash-nav.cjs`.
- **Continue**: `goNext` always waits for the whole `atlas` lazy group (`lazyNeed('atlas', …)`),
  never just `trail-data.js` — the concept course decides whether a stop has a lesson, and
  without it Home said `#/stop/u2` while `#/continue` said `#/concepts/1`. Guard: `home-continue`.
- **Word Journeys open to every child**: `journeyOpen(n)` is the one rule (`SB_ENT.has('journeys')`,
  testing unlock, or a tale earned via `loreCount`). Plan locks are per lesson, a quiet
  `lockChip`, never a price.
- **PIN dialog takes the keyboard**: digits (top row + numpad, matched by `e.code` too),
  Backspace/Delete, Escape; handled keys never reach what is underneath. `[data-pin-dlg]`
  marks it. Guard: `pin-mandatory`.
- **Mock Bee**: a rival whose face is the child's wears its `alt` (`faceOf`). `ANN_HAVE` lists
  the recorded announcer lines and must match `voice/ann/` — the bee never asks for an
  unrecorded one — and the announcer is silent off the mockbee screen. Guards:
  `mockbee-faces` (@check), `console-clean` (≈4 min, not @check; fails on ANY console error
  except the documented local `voice/w/` 404s).
- **Landing**: the header is one line down to 340px (`.sb-lnav*`). Its screenshots use
  `data-lsrc` + `landShots()` (IntersectionObserver, 600px margin) — never a plain `src`, or
  they land in the first-load budget. Guards: `one-row`, `first-load`.
- **`#root` zoom (1.09, or the text-size setting)**: `vw` inside `#root` overflows a phone, so
  size modals `min(Npx,100%)` of their overlay. On-screen rects include the zoom, layout
  offsets do not; container queries measure in zoomed CSS px.
- **Atlas on a narrow board**: markers only, plus a key of 44px region buttons under the board
  (`atlasKey`). Narrow is per board by container query (Honey ≤609, Advanced ≤799, Ultra ≤619px
  of board, measured with every label on), with a 640px media fallback. **Stop popovers** are
  slid into the visible window by `popFit()` (after the camera settles, on pan and resize), the
  pointer counter-shifted so it still points at the stop. Guard: `tests/atlas-layout.cjs` (@check).
- **Moth ambush**: never on a child's first visit to a region (`tr(c).ambV`); the board draws
  first and the moth arrives 1.6s later only if the child is still there with nothing open;
  ✕, Escape, Run away and the backdrop all dismiss it. Guards: `atlas-alive`, `atlas-layout`.
- **Locked continents**: "Comes with the Advanced Pack" + **Show a grown-up** (`atlasAdvDoor` →
  `ultraUpsell` → PIN) + **Look at the map** (`state.atlasPeek`). Never the words "ask a
  grown-up" (FIX-BEE v2 T3, `trust-v2`).
- **World decoration lives behind the app**: anything `position:fixed` in a world sits at
  `z-index:0` (the Race Zone countdown once sat at 70 over Home); card marks are `z-index:-1`
  inside `[data-theme] .sb-card{isolation:isolate}`, so no prop paints over a control.
  Guard: `tests/world-decor.cjs` (@check, all 8 worlds, light + dusk, 1280 + 390).
- **Measure colour with transitions off**: `family-check` once saw zero primaries on a phone Home
  that had one — Continue carries `transition: all` and was caught mid-fade on a loaded machine.
- **Deploys run only the node tests** (the data gate, see "Tests run from one command" above): the
  browser guards above are run here, one at a time, before a commit.

## The road to 4.5 (10 Oct 2026) — the owner's calls on the brief's conflicts
The family v5 brief (`bee-chat-brief-4.5.md`) is the plan. Where it reversed an earlier owner decision, the owner chose:
- **Daily Buzz stays its own card** (not merged into Daily Bee). **Hive Mind stays as it is** (general trivia kept); Mock
  Analogy Bee is an owner exception in GAMES-LEDGER, not entered against Hive Mind.
- **No hats or props on avatars** (accessories were deleted 30 Sep, and deities stay with respectful cards): the 20–60 coin
  sinks are card frames, name plates, backgrounds and Grand Prix kart/trail skins — never a word, a game or a level.
- **Onboarding keeps one decision per step**: placement (ages 10+) is its OWN step and only recommends a start stop; buddy and
  world stay separate steps, with the first free world preselected. The Atlas route, stops, order and unlocks do not change.
- Out of scope, as the brief says: the Story Spine in any form, the Hive Post, server entitlements and checkout.

## The Analogies tab (9 Oct 2026, owner: "a separate analogies tab next to the word gym … treat this like word atlas … lessons and words based on that lessons … practice sessions leading to mastery of the level" — "mock analogy bee … shrinking mock spelling bee banner to half" — "against the clock")
- **SUPERSEDED 10 Oct 2026** ("The road to 4.5" above): six tabs, Analogies right after Word Atlas, and ONLY in tester
  mode until the content is released (the analogy gate); the 7-tab allowance and the phone label shrink are gone.
  (Was: seven tabs, Analogies after Word Gym, icon `navIcon('analogy')`, a bridge.)
- **`analogy.js` + `analogy-data.js`, lazy group `analogy`** (never first load): `#/analogies[/<region|stop>[/learn|/words]]`,
  `#/analogies/clock`, `#/anlbee`. Openers `app.openAnalogies` / `app.openAnlBee` live in app3 so the Play card stands live.
- **The Analogy Atlas**: four regions by Bee level band (Twin Ponds 1–2 · Orchard Hill 3–4 · Workshop Valley 5–6 · Bridge
  Peaks 7–9), a stop per lesson, a **level check** per region. A stop is Learn → Meet the words → Practice (relation first:
  name the link from three plain sentences, then answer) → Check (7/8 passes, opens the next stop). The level check opens when
  every stop is passed; passing it **walks** the region and opens the next; passing again on **another day, on items not seen
  before**, is **mastery** (one `mastery` coin) — the only thing the tab calls mastered. Pay: `answer` from the sixth right,
  `contest` once a day per region on a pass. Progress lives on the child at `c.anl` (`stops`, `regs`, `seen`, `bee`).
- **Each region is a painted map** (owner, 9 Oct: "background graphics sucks"): `app-art/anl-{ponds,orchard,workshop,peaks}.jpg`,
  with its road traced in `ART` (analogy.js). The code-drawn scene stays only as the fallback for a region not in `ART`.
  The map script reads the key from **`GKEY`** (env) or `/root/.gkey` — the key FILE does not survive a container reset.
  `python3 voice/pipeline/analogy-maps.py --all` then `--jpeg` writes `app-art/anl-{ponds,orchard,workshop,peaks}.jpg`
  (16:9, the board's own shape). Then, per region, add `ART[<region>] = {img, road}` in analogy.js: `road` is ~12 points
  **traced along the painted band by eye** in the board's 1600×900 space (the Atlas's ACT_MAP rule — regenerate a map,
  re-trace it). A region in `ART` shows its painting, its stops ride its own road, and the drawn scenery is not used.
  `tests/analogy-data.cjs` fails if a named painting is missing from app-art (the deploy's asset check cannot see it).
- **The data is cut, never typed**: `node tools/analogy/build-app.cjs` (~2.5 min) from `tools/analogy/lessons.json` (nine
  lessons with their bridges, traps and hand-written stems; four regions; ~450 hand-written seed rows: everyday opposites,
  degree ladders, parts, materials, uses, doers, word families) plus the engine (`tools/analogy/`, README there). What ships:
  seed rows; synonyms only when each word lists the other; antonyms from un-/in-/dis- or "not X" evidence (no -ing pairs);
  categories only when the definition names them (shape/building/fruit/food/game/sport only from seeds); word families;
  agents from level 5. **`reviewed:false`** — the seeds and the lessons were written by Claude and are a DRAFT; the owner put the
  tab live before a person read them. `tests/analogy-data.cjs` (node, data gate) holds every word to the library and the
  strike lists, one answer per item, and level checks to items no stop uses.
- **Learn is step by step** (owner, 10 Oct 2026: "the UI is primitive and it's not step by step learning"): `lessonView` is
  an eight-step walk — the idea → say the link → name one yourself → how to spot it → the trap → build an analogy a part
  at a time → try one → ready — drawn as word tiles joined by a drawn link (`pairHTML`), never monospace `A : B :: C : D`.
  The asking steps hold Next until done; a wrong pick says why and lets the child on (nothing scored or paid). → / ← /
  Enter / 1–3, and every control is a button. Options come from the lesson's own stems by hash (`nameOpts`, `tryOpts`).
- **Link Finder** (owner, 10 Oct: "analogy tool in the library … a full page stretch thin banner under the book series"):
  `.lib-anlband` under `libShelf()` in the Library opens nav `anltool`, `#/links`, `#/links/<word>`, `#/links/link/<lesson>`
  (`app.openAnlTool`, same lazy group). Type a word → its links grouped by kind, each pair as tiles with its sentence; tap
  the other word to walk on; "Make an analogy from this link" builds one (stem from the lesson's bank, wrong answers from
  other pairs of the same link, all by hash). Browse the nine links when nothing is typed. Nothing scored or paid.
- **Wrong answers are recipes, never chance**: `a` an associate of C from Bee's word map, `o:<rel>` tied to C another way, `s`
  the right kind of answer for another pair, `f` the answer's word family. A miss HOLDS and says which, in plain words.
- **Never the answer in plain sight**: no definition on screen while a question is open; the bridge step words every option the
  same way (`PLAIN`), so the true sentence cannot be spotted by its polish. Option order, stems and rivals are hashes.
- **Mock Analogy Bee** (`#/anlbee`, Play card `mockAnalogy`, half banner beside Mock Spelling Bee in Compete; GAMES-LEDGER count
  11, status "added (owner)"): seven rivals from Mock Bee's cast (never the child's own face), round one sits nobody down, a miss
  after that sits you down, the analogies climb a level every two rounds; only a podium pays `contest`. **Against the Clock**
  (analogies) lives in the tab: 60 s, a wrong pick costs 2 s and the clock holds while the miss is up; pays like Lore's clock.
- Guards: `tests/analogies.cjs` (browser: tab place, map, lesson, words, relation-first practice, no leak, held miss, stop/level/
  mastery across two days, clock, bee, half banners, phone bar), `tests/analogy-data.cjs`, `arcade-hub.cjs` (half banners).

## Gender-identity words and meanings are deleted (8 Oct 2026, owner: "for trans remove the meaning … we dont want such words or meanings… audit the entire word list" — "dont just block the words… delete them")
- **39 records deleted from every store, the 130k library file included** — transgender, transgenderism,
  transsexual(s), transsexuality, transvestite(s), cissexual(ity), bigender(ed), agendered, ambigender(ed),
  genderfluid, intergender, multigender(ed), nongender(ed), ungender(ed), antigender, postgenderism,
  nontransgender(ed), nontranssexual, antitranssexual, transfeminism, transfolk, transman, transwoman, kathoey,
  sexship, nonfemale, androgynously, and three whose definitions named "gender identities" (omnisexual,
  omnisexuality, nonheteronormative) — with their lore, alternate senses, voice-index and French-voice entries and
  **39 clips in `voice/w/`**. All are in CORE_STRIKE so a corpus import cannot serve one again.
- **`trans` stays with only its first sense**: "across, beyond or through; on the far side of something"
  (app3 CORE_FIX + words-patch DEF + both banks at rest). The `travesties` lore lost "to cross-dress".
- `SB_UNSAFE_RE` refuses the family by headword AND by definition ("gender identity", "assigned at birth",
  "recorded for them at birth", non-binary…), never `gender` alone (the grammar word) or `trans` alone.
  **Kept on purpose**: gender/genders (grammar), engender, androgynous/androgyny (appearance), hermaphroditic
  (botany), unisex, the "-person" words (chairperson, snowperson…).
- **Sexual-orientation words are deleted too** (asked the same day; the owner chose "Delete them all"): 58 more
  records — lesbian(s), lesbianism, homosexual(s), homosexuality, homophobia, homophobic, heterosexual(s), bisexual(s),
  gays, gayness, gaydar, gayborhood, homonormative, heteronormative, Polari and their forms — plus their lore,
  synonyms, alternates, voice and French-voice entries and clips (and the orphan voice keys celesbian, nonbisexual).
  **Kept with their everyday sense only**: `gay` (cheerful — words-patch DEF had been serving "…also, attracted to
  people of the same sex" over a clean file), `straight` (the SERVED copy said "a heterosexual person"; CORE_FIX now),
  `queer` (strange, odd), `pouf(s)` (a footstool), `dike` (an embankment, now at rest too); `out`/`outing`/`fairy`/
  `pansies`/`beard` lost those senses in SB_ALT; `excommunicate(d)` were re-sentenced (the served sentence was "The gay
  priest was excommunicated when he married his partner", also in trivia-words.js). Trivia: t29006 (answer Polari)
  deleted, `byLevel` 5 → 6871; t28959's Polari foil → Shelta; t9973's fact no longer says "bisexual flowers".
  **Kept on purpose**: asexual/ambisexual (biology — `\bbisexual` in the filter spares it), sapphic (a verse form),
  sappho and Lesbos, homophone(s), homophilous. `word-bank.cjs` CORE is now 126,454.
- Guard: `tests/no-gender-identity.cjs` (@check, node — both decisions: headwords, the meaning in every shipped
  text, trans and the kept words' senses, the filter and its spare list, clips; proved on the commit before each:
  12 fail, then 16 fail; filter additions removed: 2 fail). `struck-words.cjs` DELETED + REWRITTEN carry the decision too; `word-bank.cjs` CORE 126,512.

## Nazi vocabulary is deleted (3 Oct 2026, owner: "remove words like nazi nazism nazis" — "delete these words from the repo")
- **32 records deleted from every store** — the Nazi family (nazi/nazis/nazism/naziism/nazify…,
  denazify, nazidom, Naziland, Nazilike) and the words whose MEANING is Nazism: hitler, hitlerian,
  goebbels, Goebbelsian, speer(s), gestapo(s), Wehrmacht, kapo, anschluss, reich, Reichskanzler,
  falange, falangist, swastika(s), gammadion, aryan(s), Aryanize — from both shards, the sentence
  file, the 130k library, lore, synonyms, alternates, the voice index, the homophone/pronunciation
  data, an Atlas stop pool, and **35 clips in `voice/w/`** (they stay on `main`, which voice-cdn
  streams from, until this branch merges — nothing requests them now). `blacklisted` and `emigrate`
  were re-sentenced; four trivia facts lost the mention (Krebs, Meitner, Szent-Györgyi, Quisling) and
  two questions that existed only for it were deleted (`byLevel` 5 → 6872); the eponyms book's
  Quisling line was rewritten in the source and in book-17.
- **Kept on purpose**: holocaust (its general sense), Reichstag, Ashkenazi(m), monazite, nadir's
  Arabic *nazir*, the Nazirites, Iran "land of the Aryans" and the *ariana* lore (Indo-Iranian, not
  Nazi), Steve Reich, and `speer` as the recorded misspelling of *spear*. **swastika went** because
  its only definition here was the Nazi one — it is sacred in Hindu, Jain and Buddhist practice, and
  if it comes back it comes back with that meaning, written by a person.
- `SB_UNSAFE_RE` refuses the family by headword AND definition, so the library cannot bring one
  back; `\bnazi(?!r)` spares nazir/Nazirite and Ashkenazi has no word boundary. The QC ledgers
  (`qc-*-fixes.json`) still name them — they are the record of the deletion, not content.
  Guard: `tests/no-nazi-words.cjs` (@check, node, 6s; proved by putting the boot shard, a trivia
  shard and the regex back). `word-bank.cjs` CORE is now 126,562.
- **`books/mkbooks.js` crashes in `comicOpener`** (`co1.id` undefined — a co-star avatar lookup,
  not the words) since the v2 avatar re-tiering, so `deploy-books-repo.sh` cannot rebuild today.
  The book-17 line was published by patching the live file. Fix mkbooks before the next rebuild.

## The Arcade's competition game
- **Spelling Quest is gone** (`quest.js` deleted, its `sq*` actions with it). Its slot is
  the **Mock Spelling Bee** (`mockbee.js`, `window.MOCKBEE`, nav `'mockbee'`): eleven
  spellers, a drawn number, one word a round, miss and you sit down. Ten rivals each have
  an age, a `lvl` they are comfortable at, `nerve`, a `spec` origin and a `tell`; whether
  one gets a word is `BASE + spec + (lvl - hardness)*SPREAD - press*(1-nerve)*PRESS`, so
  the round does the killing, not the bot. **Round one eliminates nobody** because the
  announcer says so; an all-miss round runs again; the **final two play full championship
  rules** (a miss does not end it — the rival must take that word AND the next, and
  fumbling either puts the other speller back on their feet), and after three further
  segments it goes to sudden death so the bee always terminates.
- **It runs in the Scripps shape: SEGMENTS, not a flat ladder of rounds.** Every segment is
  the same three parts, in this order — `spell` (oral, one word each), `vocab` (a four-way
  meaning question), `lightning` (the 90-second spell-off, everybody at once, lowest score
  out). `roundAt(n, liveN)` derives the part from `n % 3` and the stage from `n / 3`, and
  the stage ALSO jumps when the field collapses, because calling it "Quarterfinals" while
  three people fight for a title reads as a bug. Stages: Preliminaries → Quarterfinals →
  Semifinals → Finals.
- **The meaning round reuses the app's own question.** `vocQuestion()` wraps
  `vocBuildCheck()` from app3 — the same 4-option question the Vocabulary section asks, so
  the child meets what they practised and there is one implementation. The bee widens the
  DISTRACTOR POOL itself rather than changing that shared function: `gameWordsD()` is
  scoped to the child's band (~180 words at level four), and three level-four definitions
  against a championship word give the answer away on register alone. `vocPool()` prefers
  `SB_VOCAB26` (997 words, all with definitions — the actual national vocabulary list).
  **A meaning answered right must never call `logBand` or `markMastered`** — knowing a
  meaning is not spelling a word, and the Vocabulary section has a headless test pinning
  that separation down.
- **Rivals have a `voc` skill distinct from `skill`.** Authored per speller, because that
  is the whole point of the round: Dax can spell words he could not define, Theo asks for
  the definition every time and remembers it. Reusing `skill` would make the vocabulary
  round a repeat of the spelling one instead of something that reorders the field.
- **The spell-off ranks, it does not merely eliminate**, so it is the round that breaks a
  tie between two spellers who never miss. Rivals are simulated at the bell rather than
  animated — eleven progress bars ticking at once is noise, and the child has ninety
  seconds of their own to spend. It takes exactly one speller, and takes nobody when only
  two are left: the last two are decided on words, not on a race.
- **The bee keeps its own word list.** `corpusSlice` by `y` band puts dictionary tail on a
  championship stage (`abidingness` is a y-5 word). `beeList()` takes the ~4,650 words the
  library tags as real competition words (`nt` — the finals lists and the Primary/Junior/
  Advanced/Senior tiers), ranks them once, and each round takes a percentile window: pie →
  hobbit → dogma → oregano → melee → dhole → harmattan → benthamite. It rebuilds when the
  corpus grows under it, like every other memoised pool.

## flash() must never rebuild the app while a game is on screen
- `flash()` called `render()`, which rebuilds the whole app DOM from ~1MB of template
  strings — and `scheduleToast` called it AGAIN 2.2s later when the toast cleared. The
  arcade games run in their own fullscreen overlay appended to `<body>` and flash
  constantly (every lap, hazard, power-up, fizzled box), so every message cost two full
  app rebuilds under a game trying to hold 60fps. **Measured in the Grand Prix: 12 root
  rebuilds and a p99 frame of 33.4ms over five seconds; with the fix, 0 rebuilds and a
  p99 of 16.8ms.** `_gameOverlayUp()` detects `.arc-play` / `.bz-play` / `.sg-hud` and
  `_paintToast()` writes the toast straight into the DOM instead. This is what "it's very
  laggy" was, and it is the same bug as a missed item box (below).
- **A pickup test must be SWEPT, not sampled.** The Grand Prix asked "is the box inside a
  1.6-segment window THIS frame?" — a point test against a fixed window, and therefore
  frame-rate dependent. At 60fps the kart covers 0.77 segments a frame and gets two
  chances; a 100ms hitch carries it 4.6 segments and straight past. It now asks "did we
  CROSS the box between the last frame and this one?", which holds however long the frame
  took, with a wrap case for the start/finish line.
- **Grand Prix steering was halved in an earlier pass and overshot.** At 1.1 a full road
  crossing took 1.8 SECONDS of holding, which is what "it's just self-driving" describes.
  2.2 crosses in 0.9s and a tap still only nudges.
- **THE KART GOES STRAIGHT; THE ROAD TURNS AWAY UNDER IT — and it took three passes to
  make that true on screen.** Pass one: `centri` — the drift the whole mechanic depends
  on — was declared and NEVER USED, curves were softened 30%, and the kart was on rails.
  Pass two applied it as `curve * (v/maxV)² * dt * centri` — "centrifugal force" — which
  was wrong physics for this feel: at half throttle v² pulls with a QUARTER strength,
  imperceptible at real playing speeds, so it still read as self-steering. The truth is
  a kart holding its heading slides across a turning road at **v × curvature — LINEAR**:
  `curve * (v/maxV) * dt * centri`. Flat out the hardest bend (5) takes 77% of the wheel;
  half throttle now pulls a felt 39% instead of 19%.
  **And the CAMERA follows the KART, not the road** (`camX=playerX*roadW`, kart drawn at
  `Wd/2`): with the camera welded to the road's centreline, correct physics still showed
  up as the KART sliding sideways — "the car is steering on its own". From the chase
  camera the kart never moves; bends and steering pan the world under it. Guard:
  `tests/arcade-geometry.js` (linear model, v² absent, drift-to-steer ratios) and the
  headless drive in the scratchpad's `gpdrive.cjs` (no-hands runs off the outside;
  full lock beats the bend).
- **SUPERSEDED 30 Sep — THE PUSH HAS NO MEMORY, AND IT IS STRONG.** The story above swung
  twice more. A slide WITH memory (2.4s half-life) replaced the linear model to stop a weak
  push pendulumming across the alternating bends; it carried each bend's push onto the next
  straight instead. Measured: an unsteered kart moved **0.17 road-half-widths a second on
  straights**, a kart parked in the grass kept being shoved, a counter-steer at a standstill
  lost to the stored slide for most of a second — "the car is veering in all random
  directions". A lagging camera (FOLLOW 0.55 / 0.30s) added a glide after every input. Now:
  `push = curve × (v/maxV)² × CFG.pull`, applied as it is; nothing accumulates. **The cure
  for the pendulum was strength, not memory** — `pull` (easy .33 / medium .46 / hard .52 /
  champ .57) puts a hands-off kart on the grass at the first bend on medium (4.7s), and
  squared-in-v makes the brake the answer (champ's tightest bend is 130% of the wheel flat
  out, inside it at 70% speed). A 300ms-reaction child spends 5.9 / 6.4 / 7.7 / 11% of a
  race on the grass (was 9.6 / 13.5 / 16.7 / 20.4). Camera 0.85 / 0.08s. Calm mode scales
  pull ×0.7. **Input is what is HELD** — a Map of live inputs, last pressed wins, ended by
  pointerup, pointercancel (a touch the browser claims — nothing listened, the wheel stuck
  full over) or lost capture, and cleared on blur and when a spell card opens; the canvas
  has `touch-action:none`. Guards: `tests/gp-handling.cjs` (live: the straight after a bend
  does not move you, a parked kart is not shoved, hands-off leaves a curve-4 bend, steering
  into it holds, roll Left→Right, cancelled touch, two thumbs, blur) and
  `tests/arcade-geometry.js` (static). The numbers come from
  `tools/game-bench/gp-handling-sim.js` (`--memory` replays the old model) — re-derive after
  touching pull, steering, the brake or SECTORS; don't guess.
- **THE KARTS ARE DRAWN, NOT PASTED (30 Sep, "the kart graphics look cheap").** They were
  five 300px painted sprites. What made them cheap was not the painting: the Classic sprite
  had a helmeted driver PAINTED IN and the avatar was stuck on top of the helmet (two
  drivers); steering ROTATED the whole card (a sticker tilting, not a kart turning); nothing
  moved; and the Cruiser was painted three-quarter-on, not tail-on. `SB_KART_ART` (saga2.js,
  above `beeGrandPrix`) draws a kart from parts in a 100-unit space: it **yaws** (the flank
  and the hub of the far tyre come into view, the nose swings), rolls against the corner,
  bounces on its springs, rolls its treads with road speed, lights its **brake lamps** (keep
  them INBOARD — at ±27 units the nearer tyre hid them), flames on boost, and seats the
  driver: **the avatar is drawn BEFORE the seat back and the tub**, so the kart holds them.
  Five styles keep the menu's names (Classic/Racer/Rocket/Buggy/Cruiser); rivals get a style
  and their own colour. **Front tyres were tried and removed** — they read as ears sticking
  out of the driver's head; the turn shows in the flank and hubs. Gradients are built once per
  context+style in unit space, so a kart costs paths, not gradient construction (the tyre
  shading gradients per frame cost a visible p99; cached, 60fps held). Scale: every kart is
  `KART_W` = 0.38 of the road half-width, player and rivals alike. Screen-space puffs (exhaust,
  verge dust, brake smoke) are soft radial sprites, one per colour. **On a phone the brake
  stacks above Steer Right** (`@media (max-width:640px)` in saga2.css): mid-steer the kart
  leads the camera by ~40px and drove UNDER a brake sitting beside the arrow — measured while
  steering, because parked it never touched. The picker thumbnails are `SB_KART_ART.thumb()`,
  the same drawing (the webp sprites stay only as its fallback). Guards: `tests/gp-kart.cjs`
  (yaw, lamp pixels off/on, dust, thumbnails, no clash mid-steer) and `tests/arcade-geometry.js`.
- **ON A PHONE THE GRAND PRIX RACES SIDEWAYS (1 Oct).** A phone = coarse pointer and a short
  side under 560px (tablets race either way up). Held upright, the engine does not build the
  race at all — `gpTurnFirst` shows "Turn your phone sideways" and starts it on rotation; a
  race turned upright mid-lap PAUSES under the same card (`paused` gates `update` and the
  countdown, inputs are let go) and resumes on a one-second countdown. Sideways the canvas
  is ~2:1 and the full height, with a 96px **gutter each side for the thumbs**: Steer Left in
  the left gutter, Brake stacked over Steer Right in the right one — no control is ever on the
  road. The HUD floats over the sky, the arcade bar shrinks to a strip (index.html media
  query), and the spelling card sits at the TOP because the keyboard takes the bottom half.
  Because a race that waited for the phone to turn has no click left to skip its how-to, the
  arcade passes `autoGo` and the engine starts on the countdown itself. **No champion pick:**
  the Grand Prix menu is `noHero` — the driver is the speller's own buddy (`c.avatar`), and a
  stale saved menu pick is ignored. Guard: `tests/gp-landscape.cjs` (touch-emulated phone,
  upright → turned → upright → turned; fails 8 of 11 with the old behaviour put back).
- **THE KART IS SIZED ANALYTICALLY, NEVER FROM A ROAD BAND (2 Oct, "the car is shaking").**
  Its width came from `_nearW`, the width of whichever road band happened to be nearest the
  bottom of the screen — a sawtooth that jumped 9.8px every time a band scrolled past, so the
  whole kart pulsed at speed. Now `hwAt(y)` is the road's half-width at any screen line,
  straight from the projection (`((y-horizonY)*2/(camH*Ht))*roadW*Wd/2`), and the kart is
  `KART_W` of that at its own fixed line: 0.00px over 90 frames flat out. The springs were
  smoothed the same day (two slow sines, not a 23Hz shudder; the shake is kept for the grass).
  **Rivals are interpolated INSIDE their band** in camera space — they used to snap to the
  band's near edge, freeze for 2–4 frames and hop 7px. **A band's `_vis` is only true for the
  frame that set it** (`seg._vf===_frameN`): the near loop clears only the bands it visits,
  so after any jump the bands left behind kept `_vis=true` and old screen coordinates and drew
  rivals, oil and boxes where they used to be.
- **THE WORLD IS MEASURED IN KART HEIGHTS (2 Oct, "the trees are too small").** Every size is
  in road half-widths (kart 0.38 wide, ~0.44 tall) and `tests/gp-world.cjs` holds each kind of
  prop to a band of kart heights: tree 2.2–4.5, a police car 1–1.4× a kart's width, a marker
  post ~0.5× its height, a tower 10–20, and so on (`H` in the test). The on-road sizes are
  named constants (`COP_W` `OIL_W` `BOX_W` `POST_H`) because they were literals, and the cop
  was a toy at 0.55 of a kart. **Nothing stands on the verge**: `put()` pushes any prop whose
  painted footprint would reach inside 1.46 road half-widths back out, so a wide boulder
  cannot overhang the rumble strip because its centre was placed correctly.
- **EACH WORLD IS FOUR PLACES, NOT ONE TILE (2 Oct, "too many trees and cacti… repetitive").**
  `GP_ZONES` gives meadow / sunset / city four zones each (orchard · farm · flowers · lake;
  cacti · boulders · canyon · ranch; downtown · avenue · park · bridge), shuffled one per track
  sector, never the same twice in a row, with the ground tint blended over 14 bands so a zone
  arrives rather than switches. A zone declares props by `gap` (in bands), `off`, `group`,
  `once` and `side`, plus strips (fence, rail), water (one side or both) and lamps. The test
  caps trees at 8 and cacti at 6 per 100 bands, and any zone not flagged `dense` at 12
  standing props — the canyon and the city blocks say `dense:1` because a wall of rock or
  buildings is the point of them. **The canyon is painted sandstone formations** (hoodoo,
  mesa, twin spires, arch), not a wall strip: the wall was flat bands with hairline seams and
  read as "poor graphics" the moment it was screenshotted. The wall-strip code is deleted.
- **SCENERY IS PAINTED ONCE AND BLITTED (`GPS`, saga2.js, above "PHONES RACE SIDEWAYS").**
  Each prop is painted into its own canvas at 90px per half-width with its origin at its foot
  (`tex(kind,v,world)` → `{cv,bw,bh,foot}`); distance draws a shrunk copy (`mipOf`) tinted to
  one of 16 pre-made haze steps (`tinted`), so a prop is exactly ONE `drawImage` however far
  away — the earlier fog-silhouette pass drew everything twice. Far props draw out to a
  per-kind range (`GP_FAR`: a butte 1800 units, a bush 350) and fade over their last 15%, which
  is what killed the see-through ghosts popping in at the draw-distance edge. Billboards carry
  **icons only, never lettering** (bee / star / heart / bolt) — this is a spelling app, and a
  painted sign that spells badly is a lesson. **Perf, measured honestly:** headless chromium
  draws the canvas in software, where big overlapping images cost far more than on a phone's
  GPU; a city with every prop removed measures the same as one with them, and the shipped and
  new builds sit within a few ms of each other there (~19–27ms). Do not tune against headless
  frame times alone. Guard: `tests/gp-world.cjs` — steady kart, rivals moving every frame, no
  ghosts after a half-lap jump, every kind in scale in every world, verge clearance, zone
  variety and density. Every check was watched to fail with its fault put back.
- **The far road is PROJECTED past drawDist, never patched.** drawDist segments end
  ~108px short of the horizon and 165px wide — a stump against the backdrop. A straight
  wedge to the vanishing point reads as a grey pyramid the moment the road curves. The
  fix carries on the real projection: keep accumulating the track's own curve past
  drawDist (six additions a segment) and draw a band only when it advances a whole
  pixel — the far ribbon bends with the track down to a sub-pixel sliver AT the horizon.
  Three rules keep it honest: the ribbon wears ONE fixed colour set — the AVERAGE of the light
  and dark bands (inheriting the last segment's ALTERNATING colours strobed the whole distance
  at speed) — and it is **fogged by the same `fogged(col, n)` as the near road, by segment
  distance** (the "two tone road", 30 Sep: the near road was fogged by n/drawDist to 82% sky at
  its last band and the ribbon not at all, so they met in a ~290-RGB seam straight across the
  screen; `tests/gp-handling.cjs` reads pixels either side of the join); its x subtracts
  the same `camX` the segment loop uses; and no grass bands out there (the ground
  gradient owns the far field — ~110 alpha polys a frame doubled p99). The backdrop
  painting is cropped strictly ABOVE the horizon with an opaque level ground below —
  every painting's own ground-line sits at a different height, so letting the picture
  run below the horizon made the ribbon ride up over its painted hills, "floating into
  the air". Road tip, ground edge and painting base all meet on one line.
- **Honeycomb movement is time-based, on requestAnimationFrame — and the bee GLIDES.**
  `step()` used `sp/60` per frame on a free-running `setInterval`; that was pass one of
  "it's jumping". Three more sources survived it: (1) an early turn TELEPORTED the bee
  up to 0.4 cells to the junction — now it turns at once and glides onto the new
  corridor diagonally at running speed (Pac-Man cornering); (2) the clock was
  `Date.now()`, whole milliseconds, so 60Hz deltas alternated 16/17ms — the loop now
  uses the sub-ms rAF timestamp, and keeps ticking while a spell card is open so
  closing one is not a 50ms lurch; (3) dt clamps at TWO frames (34ms), so a hitched
  frame is a shade of slowdown, never a multi-frame hop. Measured (scratchpad
  `mazedrive.cjs`): worst single-frame hop 0.4 → 0.11 cells; true speed varies only by
  the cornering diagonal (exactly √2). Guards in `tests/arcade-geometry.js`.
- **Each Atlas region's cache is its OWN object** (`TRE_KIT` in trail.js): a wild honeycomb
  in the Meadow, a buried amphora in the Forum, a pressed bookmark in the Library, a
  bottled charge in the Storm. Same mechanic, same gating, same payout — but the thing you
  find belongs to the place and the message names it instead of saying "Cache found". A
  region with no entry falls back to a plain cache: a wrong object is worse than a plain
  one.

## The two word-games must keep the WORD in front of the player
Both were play-tested as "it stopped being about spelling", and both had the same shape of
bug: the collectible that TRIGGERS a word was placed without regard to where the player
actually is. Guard for both: `tests/arcade-geometry.js`, which parses the real constants
out of saga2.js so a retune cannot quietly undo them.
- **Keep Flying — a pickup goes at the MIDPOINT of the line between two consecutive gaps.**
  Not at a random height (the original bug: honey flush against a pillar, spell it or
  crash) and not 170px past one tower at THAT tower's gap height either — which was my
  first fix, sounded right, and played badly. A flappy bee cannot hold a height: taking one
  meant threading gap N, HOLDING that line for a second, then climbing or diving to gap N+1
  at a different random height. Three precise manoeuvres for one word. The bee's real path
  is the line between the two gaps, so the pickup sits on it. That is why a pickup is placed
  when tower N+1 spawns, not tower N — only then are both ends known (`prevTower`).
  **And `prevTower` must be the LIVE tower object, never a snapshot.** It was `{x:o.x,mid}`
  taken at spawn time — but towers drift left every frame, so at the next spawn the stored
  x was still `Wd+30` and "the midpoint" `(Wd+30+Wd+30)/2` sat EXACTLY on the new tower's
  pillar: the pot-in-the-wall bug back a third time with the formula "correct". Hold the
  object and its x has drifted with the world when it is read. The geometry guard now pins
  `prevTower=o` and forbids `prevTower={x:`.
- **Everything a tower places MUST drift at `CFG.speed`.** Hearts were on `CFG.speed*0.8`
  while the geometry that placed them moved at 1x, so a heart laid on the lane slid off it.
  The comment above the placement code claimed "everything drifts at CFG.speed"; hearts did
  not, and the first test never checked the drift rate.
- **Honeycomb Run — moths do not breed.** A 16%-per-second spawn up to `CFG.moths+6`
  saturated EVERY difficulty at 8–11 chasers inside 38 seconds (easy 51 open cells / 8
  moths), which erased the tuned per-difficulty counts and turned the round into evasion.
  One late arrival at the halfway mark, once. And the flower — the only way to spell in that
  game — used to pick a uniformly random open cell every 9s, often the far corner past a
  moth; `placeFlower()` now puts it 2–6 cells from the BEE, never on a moth, re-seeded every
  3s. A timed-out round also needs `spelled>=2`, so a round spent dodging is not a round won.

## THE FLOOR: six unique words a minute, and `tests/word-rate.cjs` holds it
- **A spelling game has to ask for spelling, and five of them did not.** Measured over
  forty seconds of play, `beeGrandPrix`, `keepFlying`, `honeycombRun`, `wordHive` and
  `spotlightSimon` each asked for **zero** words. The three biggest engines in the arcade
  — 1,292 lines between them — were racing, flying and maze-running and never once put a
  word on screen; the word arrived only as a *reward* for driving well.
- **Unique, not total, and that distinction is the whole test.** `stageRhythm` scored 201
  words/minute by speaking ONE word 134 times. Counting asks rewards a game for nagging;
  counting distinct words rewards it for teaching. The test also fails any game that says
  eight or more asks with one distinct word.
- **Every engine now carries a word floor** — a `WORD_GAP` timer that advances the word
  whatever else is happening. **6 seconds, not 7**: at 7 the three arcade engines landed
  EXACTLY on 6/min, so the same build passed one run and failed the next.
- **Four instrument bugs in a row made games look worse than they are, and each one was
  the driver, not the game.** Keep the list, because the fifth will look just as
  convincing: (1) the "smart" bot scored below random, because engines render unsolved
  letters as `•` — *never leak the answer* defeats reading the answer off the DOM;
  (2) all scores read 0, because engines only report at their own 90s timeout;
  (3) the bot never typed anything, because the input-finding regex matched the *word*
  `input` and the games open on a how-to card nothing had dismissed; (4) "stageRhythm
  says one word 101×" was the driver mashing the **speaker** button four times a second.
  Then a fifth: (5) the start-card detector matched `/rbtn/`, and `sg-rbtn` is the shared
  skin every engine's SUBMIT wears — so it clicked spellShield's **Cast** every 300ms with
  an empty box, lost the game in four casts and restarted through the how-to. 1.5 words a
  minute for a game that asks every nine seconds.
- **The driver is an ORACLE, not a bot.** It is handed the target through the same `say()`
  hook that does the counting, types it into the visible input and submits. There is no
  skill in it and no variance from it — which is the line the three failed bot-scoring
  attempts crossed. Both alternatives were measured and both are worse: mashing submit on
  an empty box scores the bot's suicide rate, and leaving the card alone **stalls** the
  three arcade engines dead, because their spell card is MODAL and an unanswered one is a
  paused game.
- **It is a floor and only a floor.** A self-paced engine reads far above it (spellShield
  prints 123/min, which measures the driver's 300ms tick). Nothing here ranks games.

## SGUI — the screens around the game
- Every engine had grown its own start and end card or gone without: four dialects of the
  same two screens, stars drawn as the text glyphs `★☆`, and **none of them showed the
  words**. The result screen of a spelling game listed a score and a honey count and never
  told a child which words they had just learned or which one beat them.
- `SGUI` (saga2.js, beside `SGFX`) is the shared kit: `stars(n)` drawn and staggered,
  `ring(pct,secs)` a draining SVG that goes red and pulses at ≤3s, `howto(o)`,
  `result(o)` — **which takes the round's word log and prints it, right and wrong marked,
  each chip tappable to hear again** — `chev(d)`, and `bind(el)` to wire the chips.
- **An engine that keeps a round log must push to its OWN array.** `gpRound` was declared
  and pushed in `honeycombRun` while `beeGrandPrix.finish()` read it — a latent
  ReferenceError on the race's finish screen that no 40-second test reaches. The cause was
  a text-anchored edit landing on the first match in the file; the same class of mistake as
  the DOTALL regex that once deleted three engines. **Anchor on something inside the engine
  you mean, and count the matches before replacing.**
- **All eleven engines now end on `SGUI.result`, and `tests/result-screen.cjs` holds it.**
  Six had no result screen at all — whackAMoth, keepFlying, stageRhythm, unscrambleStars
  and spellScene called `done()` and handed the child back to the app's generic text card
  — and the five that did print a score and `★★☆` as glyphs listed no words. Each engine
  keeps its **own** round log (`hcRound`, `kfRound`, `gpRound`, `wmRound`, `snRound`,
  `ccRound`, `srRound`, `usRound`, `scRound`, `round`) and pushes `{w, ok}` when a word
  RESOLVES — completed, missed, or skipped by the word floor — never on every keystroke.
  Three engines (whackAMoth, unscrambleStars, spellScene) had **no `#sg-card` element at
  all**, so a perfectly correct `SGUI.result` call fell through to the `done()` fallback
  and looked exactly like the bug it was meant to fix. That is why the test mounts the
  engine rather than reading the source: it checks the card exists AND, by reading the
  engine's own `Function.prototype.toString`, that it calls `SGUI.result`.
- **The word floor resets when a word is actually presented.** It did not, so it fired
  every `WORD_GAP` seconds regardless and yanked the word away from a child who was
  working steadily — and the rate it measured was the timer's, not the game's. Every
  word-presenting function now sets `sinceWord=0` on the way in. combCatcher had no floor
  at all and now has one; moving on costs no heart, and the round still needs its full
  quota of real catches to be won.
- **Emoji and box-drawing glyphs are out of the HUDs**: `⬡` → drawn hexagons, `🦋🦋🦋` →
  a drawn swarm, `🛡` → drawn pips, `👾`/`🐝` → drawn fallbacks, `★☆` → `SGUI.stars`,
  `🏁` → `GP_FLAG()`, `◀ ▶` → `SGUI.chev()`. Every one of them is a different picture in a
  different font and several land as a flat monochrome box on Android — on controls a child
  holds down for a whole race.
- **A clue is only a clue if it can be read.** `.sg-cardmean` is authored for the light
  spell card and takes `--muted`; Spell Shield draws it inside `.sg-duel`, a near-black
  scrim, where it all but vanished. Check contrast whenever a shared card part moves onto
  a dark panel.
- **Bee Grand Prix's item box used to pause the race forever** — the one moment of spelling
  in a racing game was also the only moment with no clock on it. It carries `SGUI.ring` now
  (14/12/10/9s by difficulty); running out grades whatever is typed, which fizzles an empty
  box exactly like a wrong answer. No life and no place lost: standing still in a race
  already costs its own price.

## Adding a saga chapter
1. Append to `CH_META`: `{n, act, title, world, engine, opts, script}` (sequential `n`).
2. Add a `SB_SAGA_SCRIPT[script]` block (format above).
3. Ensure the `world` label resolves in `WMAP`/`SGART.plateForWorld` (else it falls back).
4. Reuse an engine (honeycombRun, keepFlying, beeGrandPrix, wordHive, whackAMoth,
   spellShield, spotlightSimon, unscrambleStars, wordSnake, combCatcher, stageRhythm,
   constellationConnect, typeBlaster, spellScene) or author a new one
   (keyboard+touch!). Words come from `pool(n)` by difficulty.
- **Status:** all six acts are built out (31 chapters). Future acts can use the spare
  `WORLD_ART` plates (dino, library, junkyard, siren, origami, elements, vibe, engine,
  greysea, strait, warfield, chakravyuha) — Vex still holds the Master Token.

## The saga is painted, and so are the games
- **Six painted act boards** (`app-art/saga-act1-6.jpg`, `voice/pipeline/saga-maps.py`) on
  the Atlas contract: an open band bottom-left → right → back left → top-right, scenery in
  the pockets. `SAGA_MAP` in saga2.js holds each act's route, **measured by eye against its
  own painting** in 0-100 space for x AND y; regenerating a board means re-tracing it.
  `map()` is the act picker (locked acts wear the grey Unspelling filter), `board(n)` is
  the painted board — chapters walked along the route by arc length, boss ringed red,
  finale violet, Bizzy riding the frontier pin. A tap selects, a second tap plays.
- **The dialogue, the difficulty dial and the game frame all wear the act's painting**, not
  the flat vector plate — you should not step off an oil painting onto a diagram.
- **`SGFX` is the shared canvas render kit** (saga2.js). Hexes, lit tiles, glowing orbs,
  sparks, rings, rising text, ambient motes, motion trails, screen shake, scrim+vignette.
  Fix how a pickup glows once and five games change. `drawWorld` prefers the **painted play
  field** (`app-art/sgw-<world>.jpg`, `voice/pipeline/saga-worlds.py`) and keeps the vector
  plate as fallback — a play field is composed open and low-contrast through the middle,
  detail at the top and bottom edges, a stop darker than daylight.
- Watch the temporal dead zone when adding kit state to an engine: `const motes=SGFX.motes(w,h)`
  placed above the `const BW=...` it reads throws at construction and kills the engine
  silently (the frame loop swallows render errors, but not that one).

## Home must not rewrite itself
- The word of the hour, the quote of the hour, the bee tip and the Atlas "next stop" all
  pick deterministically from data that **arrives in shards after boot**, so the first
  paint picked from a quarter of the library and a second later the card silently changed.
  `settled(key, period, pick)` pins a pick for its hour or day — allowed to come from a
  smaller pool, not allowed to change while the child is looking at it. `cardHold(label,h)`
  holds a card's space with a shimmer when its data has not landed at all, so the row
  cannot reflow. Any new home card that picks from lazy data needs both.

## Voice: the feedback → Kokoro rebuild loop
- Parent tests words in **Settings → Word voice tester** (walks the whole library in batches
  of 20), crosses wrong ones with "how it sounded", exports **`voice-flags.json`**.
- Rebuild with Kokoro (`kokoro-onnx==0.5.0`, voice `af_heart`) → overwrite
  `voice/w/<key>.mp3` where `key = word.replace(/[^a-z0-9]/g,'-')`. Model files
  (`kokoro-v1.0.int8.onnx`, `voices-v1.0.bin`) come from the thewh1teagle/kokoro-onnx GitHub
  release — **needs github.com allowlisted; not on PyPI.** Params & scripts in
  `VOICE-PIPELINE.md`. **Match the library: 0.95× for normal words, 1.0× for ultra-short.**
- After rebuild: add words to `SB_VOICE_REVIEW` (in `voice-review-lists.js` since 10 Oct 2026) and bump `SB_VOICE_VER`
  (still in `voice-review.js`); commit `voice/w/*.mp3` + both files.
- You cannot audition audio here — the parent's **Re-review tab** is the quality gate.
- **Model hosting:** the model files are attached to this repo's **`kokoro-model-v1`
  release** — fetch via the GitHub API asset endpoints (in scope for any session on this
  repo); no external allowlisting needed. `WV_BAD` is empty; keep it that way by
  rebuilding defective clips rather than blocklisting.
- **Kokoro is deterministic:** re-synthesizing a flagged word with identical input text/
  speed reproduces the identical bad audio. When rebuilding a re-flagged word, change the
  input (e.g. drop the trailing "." or shift speed ±0.03) and verify the output actually
  differs (envelope correlation) before shipping — see `voice/pipeline/` QA scripts.

## Boot budget (`boot-lazy.js`) — read before adding a script tag
- **EVERY `<script src>` in index.html carries `defer`, and it must stay that way.** All 42
  were plain blocking, which made the parser stop and restart 42 times: DOMContentLoaded
  **2952ms**, first contentful paint **716ms**. Adding `defer` to all of them — not one byte
  less JS — gave DCL **792ms** and FCP **228ms**, a 3.5x improvement. Execution order is
  preserved for deferred classic scripts, so the icons -> app -> app3 -> trail chain is
  unaffected; only parsing stops being blocked.
  - **An inline script that CALLS into a deferred one must wait for `DOMContentLoaded`.**
    `try{SB_ICON_MOTION()}catch(e){}` ran at parse time, before any deferred script existed,
    and its own try/catch would have swallowed the failure and silently left icon motion off.
    Inline scripts that merely SET a global (`window.SB_ASSET_V`) are fine where they are —
    they run earlier, which is what their readers need.
  - Measure with the resource-timing harness, not by eye: `paints`, `domContentLoadedEventEnd`
    and per-resource transfer sizes. Note localhost serves uncompressed, so byte figures there
    are ~3-4x the gzipped reality on Pages; the parse/execute time is the honest part.
- Boot is **5.03MB across 42 files**; `words-data.js` alone is 2.3MB of it (46%) and `app3.js`
  1.0MB. The next real lever, if boot needs to get faster again, is a smaller first word
  shard (`voice/pipeline/words-shard.js`) and moving the saga/mockbee/advanced/trail cluster
  (~800KB, none of it needed for Home's first paint) into `boot-lazy` groups.
- The app boots in ~400ms on 4.7MB of critical JS. It used to be 1417ms on 31.9MB.
  **Do not add a data file to `index.html`.** Register it in `boot-lazy.js` (REG +
  IDLE order, and a GROUP if a feature needs it) and it arrives on an idle queue
  after first paint. Call `SB_LAZY.need('<group>', cb)` at the door of the feature.
- Deferred globals get an empty **stub** in boot-lazy so a bare `SB_CONCEPTS` cannot
  ReferenceError in the gap. **Never snapshot a deferred global into a `const`** —
  that freezes the stub (app.js used to do this with SB_CONCEPTS; it no longer does).
- Every load fires an `sb-lazy` event; app3's listener drops the pools memoised while
  the data was missing (`_catStatic`, `_wIdx`, `_wohPool`, `_wdb`, `_sndCache`,
  `_themeCache`, `state.conceptData`). Add yours there if you memoise from lazy data.
- The core library is **sharded**: `words-data.js` is the easiest 8,000 words,
  `words-data-2.js` the other 32,944 (idle). `words-patch.js` is now
  `SB_WORDS_PATCH()` so its QC pass re-runs over the second shard; the words-lore
  merge is re-entrant for the same reason. Regenerate with
  `voice/pipeline/words-shard.js` and `words-lore-split.js`.
- Avatars: full-size art is **WebP q=95** in `avatars/<id>.webp` (29.6MB of PNG -> 7.1MB,
  76% off, no visible loss — the encoder only touches outline-edge pixels and the app
  downscales a 384px source to <=150px anyway). `avatars/s/` holds 192px **PNG** thumbs
  (WebP measured ~2% LARGER at that size, so thumbs stay PNG). `avSrc` in avatars.js
  picks `.webp` above 96px and `s/<id>.png` at or below. `avatar-thumbs.py` reads the
  `.webp` source now and still writes PNG thumbs. Full-size PNGs are DELETED from the
  repo — regeneration works from the WebP. Convert new avatar art to WebP q=95 before
  committing, then run avatar-thumbs.py.
- **The book series** (`books/`, one generator: `books/mkbooks.js`, run from the repo
  root) is **19 numbered volumes plus 2 standalone companions / 1,707 pages**.
  Vols 1-10 build from `SB_CONCEPTS`, 11-16 from `SB_ADV_CONCEPTS`, and four are AUTHORED
  from their own chapter files: **14** (`books/southasia-chapters.js`), **17 "Named After
  Someone"** — the eponyms, `books/eponym-chapters.js`, every word pulled from the app's
  eponym-tagged library (`t:['eponyms']`, 731 words) and each carrying an `after` line
  naming the person it came from — and **18/19, the two Ultra volumes**
  (`books/ultra-chapters.js`, regenerate with `voice/pipeline/ultra-build.js`) built from
  the 36 champion techniques in `SB_ADV_TIPS`, twelve words each chosen to SUIT the
  technique. An authored volume sets `authored:true` and `src` to name its source.
- **A volume has THREE identities** and they no longer agree: `vol.n` is the series
  number printed on the cover, `slugOf(vol)` is the file name, `artOf(vol)` is the art
  prefix. The two collections left the series to become **companions** (`companion:true`,
  `book-similes.html` / `book-champion.html`, no number, their own shelf section under
  the numbered grid); the eponym volume is 17 but keeps the `b19` art it was generated
  with. `REG(vol)` is the maturity dial: 1 bright, 2 golden hour, 3 dusk (advanced),
  **4 = the two Ultra volumes**.
- **Word type in the practice hive scales with the headword** (`--wsz`, set per word from
  its length). A 45-letter word at the old flat 23pt was four inches of type in a
  three-inch column and took the whole spread with it.
- The shelf shows the REAL cover — masthead, kicker, title, tag and fact pills composed
  over the cover art in `cqw` units — not the naked illustration. Art slots live in
  `books/design-system/NANOBANANA-ALL.md`, generated by `voice/pipeline/book-art-gen.py`
  (`NB_MODEL=gemini-3.1-flash-image` when the pro image model is busy). **`NB_STYLE=mature`**
  swaps the house Ghibli style for a lighter graphic-novel register — hand-inked line,
  three or four flat inks, darks only where the drawing needs weight, generous negative
  space — for the advanced half of the library. Its first cut was a dark ensemble
  keyframe per volume and read as grim, busy and machine-made; the advanced **covers are
  subject-led** instead (the world map, the road, the microphone, the flat-lay kit) with
  no cast at all. Forbidding text takes more than saying "no text": the model reads that
  as "no title" and will still letter country names onto a map, so the rule enumerates
  labels, place names, signage, numbers and lettering on objects.
- **Cover type follows the art, measured not guessed.** `voice/pipeline/cover-ink.py`
  writes `books/art/cover-ink.json` from the luminance of each cover's top band; mkbooks
  reads it and flips the masthead, title, tagline and both scrims between white-on-dark
  and ink-on-light (`inkKit()` / `.bkc.on-light`). Re-run it whenever cover art changes.
  The tagline gets its own white chip on light covers — it sits mid-cover on top of the
  drawing, where a text shadow is not enough.
- **Four companions now**, not two: `book-similes`, `book-champion`, plus
  **`book-lines` "Lines Worth Keeping"** (poems, speeches, sonnets, haiku, limericks and
  long prose quotes, all public domain, printed whole, each carrying its own bee-worthy
  words; `books/poem-chapters.js`) and **`book-quiz` "The Long Quiz"** (275pp — a general round
  then a hyper-speciality round, twenty-five times; generals drawn at build time from the
  app bank at levels 3-5, specialities authored in `books/trivia-rounds.js`; four formats
  in rotation — MC, written answers with the key at the back, crossword, letter square).
  The trivia shards do **not** export an array: each calls `SB_TRIVIA._add(lv, [...])`, so
  a reader has to supply that method and collect what it is handed.
- **Everything printed in `book-lines` must be PUBLIC DOMAIN, and the book says so in
  its own preamble.** In practice: first published **1928 or earlier**, or a work of the
  US federal government (17 U.S.C. §105 — a sitting President's official address counts;
  a private citizen's speech does not, however famous). Three pieces shipped briefly and
  had to be pulled — Dylan Thomas 1951, the close of King's "I Have a Dream" 1963, and
  Churchill's "we shall fight on the beaches" 1940. Check the FIRST-PUBLICATION year, not
  the author's death; and audit with a one-liner over `p.y` before every release.
- **Art in `book-lines` is keyed per PIECE, on a slug of its title** (`pieceSlug()` in
  mkbooks.js, mirrored by `voice/pipeline/poem-art.py`). Never key it on position — adding
  one poem shifts every index after it and index-keyed art silently re-attaches to the
  wrong poem. A piece with no bespoke plate falls back to its themed one, so the art can
  be generated in batches without the book ever being broken in between. The Python side
  asks **node** to evaluate `poem-chapters.js` rather than regex-scraping it: a regex
  found 66 of 90 (the haiku put `t:` and `th:` on one line, the speeches on two) and the
  two slug lists drifted apart in silence.
- **Splicing pieces into `poem-chapters.js`: normalise to exactly ONE comma.** A removal
  leaves a trailing comma; the next splice adds another; `[a, , b]` is a **sparse array
  hole** that reads as `undefined` and crashes any `for...of` over the pieces. It hid
  through two integrity checks because they used `forEach`, which silently skips holes —
  count by index instead.
- **The image-generation quota is per-MODEL**, so `poem-art.py` runs its workers
  round-robined across three models rather than queueing on one. More *agents* would not
  help — they contend for the same quota. `NB_WORKERS` / `NB_MODELS` tune it.
- **Bulk verbatim poetry trips the output content filter**, intermittently and regardless
  of public-domain status — inside subagents too. Batches of ~5 pieces mostly get through
  and a retry of a blocked batch usually succeeds; batches of 15 never did. Author the
  poetry sections in small batches and expect to retry.
- **The part dividers are the artwork** (`sectionDivider()` + `voice/pipeline/section-art.py`,
  keyed `sc-<section>` on the section NAME, never its position). Two prompt traps, both
  paid for twice: "frontispiece in a fine hardback" gets read as an actual **framed plate**
  and comes back inside a painted gilt frame with a mount, and "keep the top third calm"
  gets read as an instruction to leave a **flat grey rectangle** there, which prints as a
  hard seam a third of the way down. Say both in the negative — no frame, no mount, no
  border, and one *continuous* scene that is merely quieter at the top.
- **Overscan to hide a painted edge belongs on a wrapper, not on the image.** A `transform`
  on a child still counts towards the parent's `scrollHeight` even under `overflow:hidden`,
  so `scale(1.045)` on the `<img>` made all eight dividers report 24px of overflow. Put the
  image in a `position:absolute; inset:0; overflow:hidden` frame and scale it inside that.
- **A CSS comment inside the mkbooks template literal must close on its own line.** Editing
  prose into a `/* … */` block and leaving the old `*/` behind closes the comment early;
  the remaining prose is then invalid CSS that silently swallows the *next* rule. That is
  what made `.sc-frame` above render as a `position:static` zero-height div.
- **The mascot avatars belong to the general volumes, not to the advanced companions.**
  `avatar(vol.av, …)` on a `book-lines` page — the how-it-works opener, the part openers,
  the margin pages — reads as a picture book to the twelve-year-old the volume is for. Same
  for `worldStrip()`: it is drawn in the app's soft anime register and it prints the folio
  unreadably on top of itself. Both are gone from that book; do not add them back.
- World art: `app-art/w-<world>-r<2|3>.jpg` (26 banners) is cut from the book series'
  strips by `voice/pipeline/app-banners.py`. The Word Atlas, the theme pages and the
  home Atlas tile all draw from it — one visual language with the books.

## The in-app book reader (`reader.js`) — the shelf opens HERE now
- A spine opens `SB_READER` (nav `'reader'`, lazy group `'reader'`), not the books site:
  living cards with tappable word chips (each opens the existing `state.wordCard` overlay
  with audio), a **Try-it** pop-up (4 meaning→word MCQs from that chapter's words, a coin
  per correct, deliberately NO spelling-progress writes), per-child per-chapter **notes**
  (`c.readerNotes`), read-ticks (`c.readerRead`) with a finish celebration, world ambience
  (`.atlas-amb` motifs) and the volume's mascot. No pill or line opens a printed volume
  (24 Dec 2026; they are not public until they are on sale).
- `VOLS` in reader.js mirrors mkbooks.js's volume plan (mkbooks stays the print
  authority): vols 1–10 filter `SB_CONCEPTS.chapters` by category, 11–13/15–16 slice
  `SB_ADV_CONCEPTS` (orthography slices 0-5/5-12/12+), 14 = `SB_SOUTHASIA`, 17 =
  `SB_EPONYMS`, 18/19 = `SB_ULTRA.mind/.method`, companions from `SB_FIG` / `SB_QUOTES`
  (themed by `q.c`) / `SB_POEMS`. **If mkbooks' volume plan changes, change VOLS too.**
  The three authored chapter files load lazily from `books/*.js` (they set window
  globals), so the gh-pages deploy MUST copy `books/eponym-chapters.js`,
  `books/ultra-chapters.js` and `books/poem-chapters.js` beside the redirect stubs.
- Cover art streams from the books site (`…/books/art/<prefix>-cover.jpg`, art prefixes
  quirky: 17→b19, 18→b20, 19→b21) with `onerror` hide — offline, the tinted band alone
  carries the header. Advanced volumes (11–19) gate on the Advanced Pack exactly like
  the Concepts library. The Long Quiz renders
  as an honest "this is a paper book" card (Arcade button) — do not fake it
  on screen. Guard: `tests/reader.cjs` (19 asserts, all 24 volumes resolve chapters).

## The store cut (Aug-31): 8 worlds, packs of 8
- **EIGHT worlds** on a strict 4x2 grid (`.wh-grid`): spellbound (the Hive — the free
  default) plus aurora / anime / science / avatar (app2.js `THEMES`) and godly / race /
  dino (pushed by worlds4.js). Spotlight (marquee), Serpent's Lair, Origami and Arcade
  (pixel) left the store; their scenes, ladders, CSS and music configs stay in the
  codebase as an archive — `archive/store-cut-2026-08.md` is the ledger and the revival
  manual. `FREE_THEMES=['spellbound']`; everything else is coins (Premium still includes
  aurora+anime). A boot migration in app3 (`GONEW`) refunds coin-bought removed worlds
  once, clears them from `unlockedThemes`, and re-homes a save whose theme was removed.
- **Avatar packs hold exactly EIGHT and render as ONE ROW** (`.bz-av-row` — the old `.av-row` has no markup: 4 columns by default, 8 via `@container (min-width:800px)` on `.bz-pack`, so 1024–1440 is one row of 8 and 360–900 is 4+4; `tests/one-row.cjs`). 18 packs / 142
  live avatars. Stage, Arcade and Wildhearts packs retired (popcorn→Vibe, rainbow→Turbo,
  hoppy+fawn→Critter, pegasus→Legends); Dino+Serpent merged into the Reptilian Pack;
  the Gods Pack split into European Gods (godseu) and Indian Gods (godsin) — the five
  gods outside both are archived. **The mechanism**: avatars.js applies a `MOVE` map
  (re-homes) and an `ARCH` set (75 retired ids) over the full 217-tuple roster;
  `SB_AVATARS.list` is the 142 LIVE avatars (store, drops, collection count) while
  `.all`/`.byId` still carry everyone — so owned retired avatars keep rendering, and so
  do the book/reader mascots and mock-bee rivals that use Stage Pack faces. Revive an
  avatar by deleting it from `ARCH`; Spelling Champions stays at 6 (real people).
- The splash `T` table in index.html carries only the eight; a stale saved theme falls
  back to the Hive there AND in the boot migration.

## The opening splash: ALL EIGHT worlds have bespoke load-ups (Aug-31)
- **The GATE (the autoplay answer)**: the splash paints the world and HOLDS on one
  glowing action button (world emoji + verb, index 6 of the `T` table — "Open the
  Hive", "Travel back 100 million years"); the episode credit/tagline are hidden
  during the hold (`.hold` class) so the button is the single CTA. At ~1s the gate
  **presses ITSELF** (`.pressed` — visible click + ring), then `startShow()` resets
  `born`, swaps `.hold`→`.kb` and calls `tune()` in one beat. A real tap before
  that starts it with guaranteed sound; if the auto-press's audio was blocked, the
  first tap during the show JOINS the cue at the elapsed clock (doesn't skip — the
  `!sched` branch), and the next tap skips. Reduced motion keeps the still card.
  CONSEQUENCE: any one-shot element's PARKED state must live in its BASE rule, not
  only in the `.kb` rule — the jaws park via base transforms for exactly this
  reason (during the hold, a `.kb`-only park leaves them covering the frame).
- Every world's splash lives ENTIRELY in the inline `<script>` after `<body>` in
  index.html (parse-time paint). Each has a marker class + staging branch + a CLOSE
  gesture + its own stinger mp3 in app-art: dino `w-dino` (jaws snap, dino-roar),
  spellbound `w-hive` (the SWARM streams home into the comb centre, dive into the
  cell that seals — the honey-drip curtain + landing trio were cut for simplicity,
  hive-buzz), aurora `w-aur` (aurora curtains fold,
  aurora-shimmer), anime `w-blade` (katana streak + diagonal shutters, blade-shing),
  science `w-lab` (liquid boil-over floods the frame, lab-zap), avatar `w-elem`
  (four orbs orbit + fuse, elements-fuse), godly `w-gods` (marble temple doors boom
  shut, gods-thunder), race `w-race` (light tree counts to GREEN, launch speed-wall,
  race-rev).
- **The audio clock**: `CLOSE` map (seconds) in that script — dino 6.6, spellbound
  6.9, aurora 6.75, anime 6.28, science 5.55, avatar 5.35, godly 5.45
  (gods-ascend — the doors were recut to the ascension), race 6.35 —
  the brand cue (brand-open.mp3) plays to CLOSE, then the world's stinger fires.
  Science/avatar close early ON PURPOSE: their stingers carry a build (bubbles,
  whooshes) that rides the visual before the payoff. Change a gesture's timing and
  the CLOSE map + `tests/worlds-splash.cjs` pins must move with it.
- The stingers are SYNTHESIZED (scratchpad stinggen.py lineage) — safe territory
  (bells, steel, thunder, engines), unlike creature roars which needed Veo. Lessons
  baked in: convolution reverb on everything (dry synth reads as arcade), RMS-matched
  wet mix, gentle soft-knee limiting (hot tanh reads as crushed), no naked sine tones.
- After ANY edit to the inline script: extract via the `<body>\n<script>` regex,
  `node --check`, confirm `document.body.appendChild(d);` survived. Guard:
  `tests/worlds-splash.cjs` (per-world class, staging census, stinger files, CLOSE
  pins).

## The Living Atlas — every Honey act is a living country (Aug-31)
- ALL NINE Honey acts ride four-plate PANORAMAS (`app-art/map-<act>-pano.jpg`,
  all 5234×768 / aspect 6.815 — plate 1 is the act's original map, plates 2-4
  are Gemini continuations, crossfade-stitched by scratchpad/atlasbuild.py).
  Everything lives in trail.js: the per-act `LIV` config table (meadow's entry
  IS the `MW` object), `lvCfg()` = config for `state.trailAct`, and the
  `LV`/`isMW` branch of viewAct. Per-act config: img, d (route: MW.d / RD_B /
  RD_C rhythms), t (cache spots), legEdge (shared `LEGS4`), themed legName,
  wander {g,name}, lms (1 landmark off-meadow), heroes (1 off-meadow), pokes
  (PK_A/PK_B), amb (which creature systems this country fields: butter / petals
  / birds / seeds / wisps / bees / water[] — meadow has all, library has dust
  and wisps, the strait gulls and water glints…).
- **Per-act progress buckets** (`mwP(c)` keys off `state.trailAct`): the meadow
  keeps its historical `tr(c).mw`; every other act lives in `tr(c).lv[actId]`.
  Landmark days, hero days, rv, pokes, wanderer must NEVER collide across acts.
  `mwSeed` salts with the act, so each country rolls its own daily gifts.
- **The reveal law** (unchanged, now everywhere): camera clamp, no fog, stops
  beyond the edge not rendered, signpost teases the act's OWN next leg,
  `mwUnroll` glides on a new leg. devUnlock peeks without spending.
- **KIT rounds speak the country's verbs** — `KIT_SKIN` per act reskins the
  three mechanics' copy (library shelves volumes, the forum sets mosaics, the
  storm charges sparks…); off-meadow the catch card fronts the act's `glyph`
  emoji instead of the butterfly SVG. Items carry their act in `it.a`
  (`kitItem(w, kind, act)`); `buildQuiz` injects kits for ANY act in `LIV`.
- **Landmarks + heroes off-meadow**: 1 landmark (side round, +12/day) and 1
  hero (1-word challenge, +5 first win/day) per act, art `lv-lm-<act>.svg` /
  `lv-hero-<act>.svg` (sprites keyed from a flat #1040A0 field — but a BLUE
  subject needs a magenta #E800E8 key, see the storm pine; interior key-colour
  holes must be zeroed too). `lm.art`/`lmArt()` replaced the old MW_LM_ART.
- **The wishing-well law extends to heroes**: `anch:1` on a hero rides a
  feature the painter already drew (halo + label, `.mw-hero.anch`, no sprite) —
  the strait's lighthouse is the exemplar; its sprite still fronts the result
  card via `img`. Never plant a sprite duplicate of a painted feature.
- **Each country fields its OWN cast** (`LV.amb`). The meadow's butterflies,
  worker bees and cherry petals belong to the meadow and must not appear
  anywhere else. Fourteen further systems exist, each a plain CSS animation
  driven by two custom properties (`--gd` duration, `--gl` delay), so the
  render code only ever picks a cast: `mw-page` (paper on the air — library,
  ulibrary, factory), `mw-leaf` (forum, roots, grandtrunk), `mw-rain` +
  `mw-bolt` (storm, greysea), `mw-glow` (spores/heat), `mw-steam`, `mw-spark`
  (forges), `mw-beam` (a sweeping lamp or spotlight), `mw-spin` (pinwheels —
  blades with GAPS, a filled disc reads as a blemish on the painting),
  `mw-conf` (the finish line), `mw-note` (the orchestra pit), `mw-pennant`,
  `mw-star` (the observatory). There is no boat system: the strait, the Grey
  Sea and the Far Shores all have boats PAINTED IN, and an emoji hull among
  them read as a toy — the wishing-well law applies to ambient life too, so
  those countries field gulls, water glints and a lamp instead. Scatter comes off the daily seed
  via the local `spread()` helper, so a country looks like itself without
  looking identical two days running. The flashing systems (bolt, rain, conf,
  page, leaf) must `display:none` under both motion guards, not merely stop —
  a bolt frozen mid-flash is a bright smear across the plate.
- **Pokes shed the country's own stuff** (`POKE_SKIN`, one entry per LIV key —
  all 20): gears in the junkyard, pages in the library, spray on the strait,
  and each names its own daily prize. Poking is the one thing a child can do
  on a board with no words attached, so it has to feel native.
- **The buried trove**: one poke per country hides a one-time +30 find, seeded
  by `mwFixed(c,'trove')` — the same hash as `mwSeed` but **without the date**,
  so it sits still until found instead of re-rolling each morning. Recorded at
  `mwP(c).tv`. It is the only find on the board that does not come back, which
  is what makes it worth hunting.
- **`mwEdge` decides by where the frontier ACTUALLY sits.** The frontier is not
  always inside the country being drawn; falling through to "the last stop"
  meant every country the child had not reached yet opened FULLY — whole road,
  every landmark, every hidden thing. Behind this country → show only the road
  in; past it → it has been walked and may show all of itself.
- **The fork pair stays Meadow-only** (`pair` absent elsewhere; `mwPairOpen`
  guards on it). The child's own avatar rides every LIV road.
  Guards: `tests/living-meadow.cjs` (the pilot, 55 asserts) +
  `tests/living-atlas.cjs` (all 8 new acts: panos, casts, per-act buckets,
  themed kit copy, the anchored hero, the windowed arrival off-meadow).
- **ALL TWENTY JOURNEYS ARE PANORAMIC** (Aug-31): the 9 Honey acts, the 6
  Advanced expeditions and the 5 Ultra landmarks each have their own
  `map-<id>-pano.jpg` (5234×768). Expedition and Ultra plates are the anime /
  Ghibli register of `voice/pipeline/act-maps.py` (dusk for expeditions, night
  for Ultra), built by scratchpad/advpano.py + advbuild.py.
  - `livKey()` is the ONE key for config and save bucket: `state.tq.jk` if a
    side round is in flight, else the Ultra slug when `trailView==='ultra'`,
    else `trailAct`. Ultra has no trailAct, and a quiz leaves the ultra view —
    without jk a champion's win banks against whatever act was last walked.
  - `livLayer(c, LV, edge, rv)` builds the whole living layer and is SHARED by
    `viewAct` and `viewUltraAct`; `livWords(c, n)` picks the side-play words —
    the current unit on the teaching roads, `uWordPick` (the hardest words in
    the library) on the Ultra road, where there are no units at all.
  - **Hidden treasures obey the reveal law**: the three caches (`LV.t`) and the
    three seeded secrets (`fogLayer(c, key, edge)`) are spread across the whole
    panorama, and anything past the earned bend is NOT RENDERED. Ultra's window
    reaches past the furthest OPEN stop, because its spine is non-linear (two
    stops stand open at once) — not merely past the last one cleared.
  - `uOpen` now honours devUnlock, so test mode opens all five landmarks.
  - Guard: `tests/living-advanced.cjs` (panos, casts, caches, the paying-champion
    reveal check, the jk bucket, and Back returning to the champions' road).
- **Splash skip bug fixed** (Aug-31): `sched` only flips once `brand.play()`'s
  promise RESOLVES, so a second tap arriving before that resolution fell into
  the "turn the sound on" branch again and the show refused to skip (~1 in 4).
  `soundTap` records synchronously that one tap has been spent there.

## The Champion's Expedition — bright boards, visible secrets (NO fog)
- The expedition layer (trail.js, `fogLayer`/`uSpots`/`uP`) puts three per-child seeded
  secrets on EVERY board — a word-wisp tap-gift (+8), a rival best-of-3 duel (+25), and a
  gate: the **Hidden Pass** on Ultra (its 3-word chain opens the NEXT landmark early) or
  the **Cartographer's Gate** on the teaching road (+20). Ultra also runs the non-linear
  spine: two open stops at once, 3-of-4 opens the next landmark, a stop is EARNED at 70%+
  in a real session (never on Train tap), and all four stops + all three secrets = the 🏅
  emblem. Guard: `tests/champion-expedition.cjs`.
- **The fog of war is DELETED and must not return.** It shipped for three days as a dark
  veil with scout-to-clear cells; the play-test verdict was immediate ("why is the map so
  dark and just a focal point?" — Ahana, with the parent asking for its removal). The
  boards stay bright; surprise lives in the visible markers, the chests, the ambush and
  the trivia — never in hiding the painting. `fogLayer` now returns only the marker layer.
- **Quiz items serve themselves** (`tqAutoSay`/`tqAutoNext` in trail.js): a spell item
  says its word 450ms after arriving, and an answered item advances itself — 1.1s on a
  right answer, 3.2s on a wrong one so the correct spelling can actually be read. The
  child was pressing the speaker button and then Enter twice per word. Guard:
  `tests/ux-826.cjs`.

## The 130,000-word library — core plus the championship shard
- **Since 10 Oct 2026 the page never fetches `words-full.js` or `words-hard.js`**: it reads the lettered chunks in
  `words-full/` through `library.js` (see "Road to 4.5, P1 — load weight" above). Everything below about the two
  files is still true of the SOURCE, which every tool and data test reads; "fetches" now means "SB_LIB.all() rebuilds".
- `words-full.js` holds the generated core (128,197 records, a JSON string).
  `words-hard.js` is the **championship shard**: 1,915 long, obscure and
  foreign-origin words the core never had, gathered field by field across 60
  subjects. `fullWords()` merges it via `mergeHard()` (idempotent — it stamps a
  non-enumerable `_hard` on the array), and `loadFullLibrary` fetches it right
  after the core. **Core + shard is 130,601 records; `safeWord` filtering takes
  what actually reaches a child to 127,900** — measured, not remembered. This
  line has read 130,030 since before the 5 Sep library sweep, which is exactly
  the drift the bank's own convention exists to survive: quote a round FLOOR
  ("over 128,000", never "128,491") and let `tests/word-bank.cjs` hold it. That
  test asserts the FILTERED count against a 125,000 floor and separately checks
  that no surface still offers a "130,000-word library" the bank cannot back —
  so the app's copy is already correct; only this line was stale.
- **Never put words-hard.js in index.html.** It rides the on-demand library
  path; the boot budget is 5.03MB across 42 files.
- Every shard record is checked three ways, by the generator AND again by the
  build: the definition never contains the word (no leaked spellings), the
  sentence always uses it, and both are safe for a ten-year-old.
- Each record is tagged `championship`, and a word joins a Theme Journey when
  the theme's id is in its `t` tags — so **The Championship Words** journey
  assembles itself with no classifier at all (`themes-data.js`, cluster `mind`,
  no `re` field).
- **`hardPool()` keys its cache on the library's LENGTH, not a boolean.** It
  used to rebuild only when the full library first arrived; the shard merges
  *after* that, so ~1,900 of the hardest words in the bank would never have
  reached the Ultra road or the Daily Buzz. 42 of them now sit in the pool's
  top 400.
- **The library count and the VOICE count are different numbers and must stay
  that way.** The shard ships no recorded clips: `wordClip()` returns null for
  a word outside the manifest and `deviceSpeak` falls back to device speech. So
  the library is offered as 130,000 while "Over 128,000 words spoken aloud",
  the neural-voice FAQ, the clip manifest and voice-cdn.js all stay at 128,000.
  Raising those would misdescribe what a parent is paying for. Guard:
  `tests/word-bank.cjs`, which checks the claim and the shard as a PAIR — the
  failure it exists to catch is claiming 130,000 without shipping the words.

## The research rig — there is NO hosted backend, and there must never be one
- "The backend" is a LOCAL rig, deliberately: privacy.html promises nothing is ever
  transmitted, and that claim is load-bearing. Three pieces:
  - **`telemetry.js` (`SB_TM`)** ships in index.html but records NOTHING until a
    grown-up arms **Settings → Testing tools → Research capture** (PIN-gated). Armed,
    it logs taps as viewport-% coordinates (heatmaps survive any screen size), the
    screen + `data-act` hit, 5s screen-time heartbeats, JS errors, session outcomes
    (`k:'sess'`) and the end-of-session 😍🙂😕 pulse (`k:'react'`, shown only while
    armed) — to localStorage `sb_tm_log`, capped 12k events, NO name/age/typed words.
    Export = `sb-research.json` from the same drawer.
  - **`backend.html` is the operator console and is NEVER DEPLOYED** — not to
    gh-pages, not anywhere. It runs from the repo, ingests dropped `sb-research.json`
    files (or the same-origin local log), and renders Overview / tap Heatmap /
    Screens / Actions (incl. dead taps) / Sessions / Reactions / Errors / Testing.
    `BK.load(json)` is the test hook. Do not add it to any deploy copy list.
  - **privacy.html §5 documents the capture** (opt-in, on-device, parent-erasable) —
    updated 30 Aug 2026 with the effective date moved, per the policy-first rule.
  Guard: `tests/telemetry.cjs` (unarmed silence, armed shapes, no-child-data export,
  console ingestion). Bug reports (`sb_bugs` + the 🐞 sidebar, `tests/bug-sidebar.cjs`)
  and voice flags are separate exports that ride the same philosophy.

## The Atlas is a journey on scenery, not a painting with pins
- **THE PAINTING RUNS NEAR FULL AND THE FOG MEANS SOMETHING.** (Reversed Aug 2026 after
  play-testing.) The map used to be held at `opacity:.6` / `saturate(.78)` — dusk `.5`,
  high-contrast `.34` — so the route and pins could read over it. Testers named exactly
  what that produced: regions "fading away", "an unwanted translucent layer", "weird fog"
  on art that is already painted misty. It was the right problem solved in the wrong
  place: dimming a whole picture to make two things on top of it legible.
  Now `opacity:.97 / saturate(1.08) contrast(1.05)` (dusk `.92`), and **legibility lives on
  the things that need it** — the route paths carry their own `drop-shadow(var(--rt-sh))`
  on the overview as well as the act board, and every `.atlas-pin` sits on a radial scrim
  ring (`::before`, theme-aware). **High contrast bolds the route rather than dimming the
  art** — taking the picture to 34% was the fog complaint applied hardest to the people
  who need it least.
  **Fog is reserved for a region you have NOT REACHED**, and it goes on the PIN
  (`.atlas-pin.locked`), not the board — a board is never wholly locked, its stops are.
- **`.atlas-board`'s own background is load-bearing.** It was a near-black `#241E33`, so
  lowering the image's opacity *darkened* the map instead of calming it. It is a paper tone
  now; only dusk keeps a dark ground.
- **Ambient motion is per REGION, keyed to what the place is** (`ACT_AMB` + `ambLayer()` in
  trail.js, `.atlas-amb` in index.html): bees over the Meadow, dust in the Library and the
  Forum, driven rain in the Storm, spores off the Root Kingdoms, spray on the Strait,
  sparks off the Junkyard. Pure CSS — two gradient layers drifting on long loops, nothing
  added to the boot budget and no video. It sits at `z-index:1`, BELOW the route and pins,
  takes no pointer, and **disappears entirely** under Reduce motion (`display:none`, not
  merely slower). A region with no `ACT_AMB` entry gets nothing: a wrong motif reads worse
  than none. Guard: `tests/atlas-contrast.cjs`.
- **Route ink is theme-tokened** (`--rt-guide` / `--rt-walk` / `--rt-sh` on `.atlas-board`).
  The strokes were white-on-dark, correct over a full-strength painting and the faintest
  marks on screen over a dimmed one. Light and white get a drawn-road brown; dusk keeps the
  original glow. Both the overview route and the act board read the same tokens.
- The advanced band's scrim dropped from a near-black wash to a light violet tint: over a
  42% painting the old weight just made mud.

## Concepts is ONE library
- `state.conceptData` = free `SB_CONCEPTS.chapters` **concat** `SB_ADV_CONCEPTS.chapters`.
  Advanced is always **appended**, never interleaved — concept narration is indexed by
  position (`voice/c<i>-<n>.mp3`), so inserting anything would remap every clip.
- `isConceptUnlocked` gates `ch.adv` on the Advanced Pack alone (no coin unlock).
- The hub is **shelves = families** (`conceptChapters()` groups by `catGroup`), and a
  shelf is either free or Advanced Pack, never both. The four advanced families are
  Bee day / Deep spelling / Far origins / Word building (`ADV_FAMS`).
- Word Journeys and the champion tip deck are "also here" covers in the same grid.

## Theme Journeys teach first
- A theme opens on its authored explanation (`theme-lore.js`, one entry per theme:
  idea / how to spot it / what trips people up) and then hands over to the coach and
  the vocabulary engine through Learn · Cards · Practice · Vocab tabs.
- Themes classify by meaning (`re` against the definition, or a baked `w.t` tag) OR by
  **origin** (`ore` against `w.o`) — the origin families and the seven eponym clusters
  use the latter. `tag` + `ore` together means two conditions ("an eponym whose name is
  French"). Every new theme needs a `theme-lore.js` entry.
- A theme with fewer than `THEME_MIN` (12) words says so and offers no level ladder.

## Verify (headless)
- `node -c app3.js && node -c saga2.js && node -c voice-review.js` after edits.
- Playwright: chromium at `/opt/pw-browsers/chromium-1194/chrome-linux/chrome`,
  `NODE_PATH=/opt/node22/lib/node_modules`, module `playwright`. Load
  `file://…/index.html`, drive engines via `window.SB_SAGA_ENGINES`, assert no pageerror.

## Ship

> ### TWO SITES, TWO SCRIPTS, AND ONE RULE THAT IS INVERTED BETWEEN THEM
>
> **Production** — `https://www.bizzingbee.com/` — ships with **`./deploy-prod.sh`**
> (this repo, branch `gh-pages`). It must carry **exactly** `CNAME=www.bizzingbee.com`.
>
> **Internal** — `https://aayuvis.github.io/bizzing-bee-staging/` — ships with
> **`./deploy-internal.sh`** (repo `aayuvis/bizzing-bee-staging`, branch `gh-pages`).
> It must carry **no `CNAME` at all**.
>
> **SHIP TO PRODUCTION BY DEFAULT.** (Owner's instruction, 30 Sep 2026: "please deploy
> any changes directly to bizzingbee.com".) The internal site is for looking at
> something before it is finished, not a holding pen for finished work — twice now a
> change was called done, deployed to internal only, and left the live site two builds
> behind while the summary said it was shipped. When work is complete and the tests are
> green, run `./deploy-prod.sh`. Deploy to internal INSTEAD only when the change is
> explicitly for review first.
>
> That inversion is the one thing that must never break, and each script asserts its
> own half before pushing. A `CNAME` naming the production domain on the internal repo
> silently STEALS the live site; a `CNAME` naming anything else there points the
> internal URL at a hostname with no DNS; and a production deploy that LOSES its
> `CNAME` unsets the custom domain and drops the live site to github.io with nothing
> anywhere reporting it. All three have a guard, because all three are silent.
>
> Neither script hand-picks files. They copy the whole tree by exclusion and then
> assert: index.html byte-identical to source, every referenced asset present, one
> `?v=` stamp throughout, under the ~250MB Pages budget, and (production) the 24 book
> redirect stubs still on the branch. Hand-picking is what shipped a new stamp over
> three uncopied files in Sep 2026.
>
> **`deploy-staging.sh` is retired.** It wrote `CNAME=staging.bizzing.app` — a hostname
> with no DNS — and rsync'd `--delete` while excluding all of `voice/`, so its first run
> would have killed the internal URL and wiped 903 bundled narration clips. Only
> `voice/w` is streamed; `voice/c*`, `voice/a*` and `voice/ann` are served same-origin.
>
> **History worth keeping:** production was deliberately taken offline on 6 Sep 2026 at
> the owner's request and restored on 10 Sep. The take-down worked by removing the
> `CNAME` (that file IS the domain) and the whole published build was preserved on
> **`gh-pages-holdback-20260906`** (`63f8c1c8b`). If it is ever taken down again, that
> is the pattern: preserve the tree on a branch first, and restore with a revert rather
> than a force-push — the git proxy here refuses ref deletion and may refuse force too.
> Taking the site down or putting it back is the owner's call, never an inference.

- **A WHOLE FOLDER OF SHIPPED ART CAN VANISH AND NOTHING REPORTS IT.** A stray
  `--exclude=./app-art/spines` in the deploy scripts dropped all 23 book spines from
  the published tree on 10 Sep 2026 and again on 27 Sep. The asset-reference step did
  not catch it because it greps `index.html` and `boot-lazy.js` for LITERAL paths, and
  the old shelf built `app-art/spines/<slug>.png` from `SB_SHELF` at render time — so
  there is no literal path anywhere to grep. The `<img>` carries `loading="eager"` and
  no `onerror`, so the Library's shelf simply showed 23 broken images. Both scripts now
  COUNT the art trees (`app-art`, `avatars`) against the source and refuse a deploy that
  ships fewer files. `voice/` and `books/` are deliberately partial and are not counted.
  The general rule: an exclusion in a deploy script is a claim that nothing ships from
  that path — check what references it before adding one.
  **Test the tree you pushed, not the folder you built it from**: the source always has the file.
- **The Pages site has a size budget, and blowing it is silent.** GitHub's "pages build and
  deployment" job aborts at a ten-minute deploy timeout, and when it does the site keeps
  serving the last good commit — the push succeeds, the build succeeds, nothing anywhere
  says the app did not update. It happened at 555MB: three shipped builds in a row never
  went live and a deleted game went on appearing in the Arcade for hours. Keep the site
  **under ~250MB**. If a deploy "did nothing", check the run's conclusion before you blame
  the browser (incognito showing the old build is the tell that it is not cache).
  Site weight today: **183MB** — voice 53MB, avatars 33MB, app-art 7.6MB. It was 256MB,
  over the line, until the books moved off it (below). (10 Oct 2026, P1.12/P1.14: the deploy copy measures ~194MB
  before minifying; the library ships as its chunks instead of words-full.js + words-hard.js — about the same
  weight — and app-art is 22.1MB of WebP instead of 31.0MB. The deploy now MIRRORS app-art/ and words-full/, so the
  24.5MB of replaced JPEG plates leave gh-pages on the next deploy: expect the live site near ~175MB.)
- **Every book image is `loading="lazy"`** — `lazyImgs()` in mkbooks.js stamps it at emit,
  one choke point for ~100 `<img>` per volume. Eager, a tapped spine downloaded every
  plate in the book at once, which read as "the shelf takes a long time to load". The
  newer generator draws mascots INLINE, so the deploy script's used-avatars grep can
  legitimately match nothing — it is wrapped `|| true` because `pipefail` + an empty grep
  killed the publish silently at "assembling". A session that publishes needs
  `aayuvis/bizzing-bee-books` attached with push access (add_repo), or the git proxy
  refuses the credential at the final push.
- **The books are NOT on this site any more.** They are published from
  `aayuvis/bizzing-bee-books` → https://aayuvis.github.io/bizzing-bee-books/ , by
  `books/deploy-books-repo.sh` run from `spellbound-app/`. This branch keeps 24 redirect
  stubs under `books/` so old links still land. Do not copy `books/*.html` or `books/art`
  onto gh-pages again — that is the 73MB that put the site over budget.
  The GENERATOR STAYS HERE: `mkbooks.js` reads ten app data files, volumes 1-16 are
  generated from app data, and `books/art` is 488 plates that cost real image quota and
  cannot be reproduced. Only the published output lives in the other repo, and a
  books-only session cannot rebuild anything.
  Publishing needs a session with BOTH repos as sources, or the git proxy refuses to
  inject a credential. The gh-pages commit there carries a `Built from <branch>@<sha>`
  trailer, and the script aborts if `mkbooks.js` lacks `sectionDivider`/`indexPages` —
  both because the books were published four times from a clone eight commits stale, and
  the script ran perfectly every time.
- **Book PDFs are not in git.** They were 214MB of files generated from HTML that is
  already complete; the shelf opens the HTML. Regenerate on demand; `.gitignore` keeps
  them out. Do not re-add them to the repo or to gh-pages.
- **Deleting a generated artifact does not un-commit it, and the repo grew to 3.4GB
  proving it.** The PDFs were removed and gitignored, and every version of every one of
  them stayed in history: **1.63GB across 197 blobs on paths no branch referenced**, plus
  188MB of `books/art` PNG intermediates from the same habit. They were purged with
  `git filter-repo --invert-paths` in Aug 2026 (all six branches rewritten and
  force-pushed; every branch's root tree SHA came out **identical**, so only commit SHAs
  moved). GitHub's reported size lags — its GC is asynchronous and can take days — but a
  fresh clone drops immediately, because a clone only ever sends reachable objects.
  The rule that follows: an artifact regenerated by a script belongs in `.gitignore`
  **before** its first commit, never after.
- **`gc.auto` is 0 in this repo's local config, so nothing is ever packed automatically.**
  That is deliberate — auto-gc pauses on a 130k-file working tree are painful — but it
  means loose objects accumulate forever, and a loose object gets zlib and **no delta**.
  455 versions of `app3.js` were each stored in full: 136,865 loose objects / 3.34GB,
  which is how `.git` came to be *larger* than the remote. Run `git gc` by hand every so
  often; it took 4.0GB → 2.9GB on its own, with no history change and nothing to push.
- **Shipped art is sized to how it is drawn, not to how it came out of the model.**
  `voice/pipeline/art-slim.py` (`--dry` measures first) holds the rule: full-size avatars
  384px RGBA, book plates 1400px at q78. The 640px avatars were ~360KB each and nothing
  ever painted one above about 200px. Re-run it after any art drop, then
  `voice/pipeline/avatar-thumbs.py`.
- **index.html declares itself uncacheable** (`no-store`) while every asset it points at
  carries a `?v=` stamp and caches forever. Without that, a browser holding an old
  document keeps requesting the old stamps and a shipped change stays invisible.
- Pages serves from **`gh-pages`** (app minus `voice/w`); the 128k word clips are served
  from `main` via `voice-cdn.js`. Leave mp3s on `main`; verify a raw voice URL returns 200.
  **`voice/c*`, `voice/a*` and `voice/ann/*` are bundled and served same-origin** — they are
  the `LOCAL` set in `voice-cdn.js` and excluding all of `voice/` silently kills 903 clips.
  (The 135 trivia recordings, `voice/tq*`, left the repo on 25 Dec 2026 with Bizzing Trivia.)
- **Never hand-pick the file list for a deploy.** "Update the changed app files onto
  `gh-pages`" is how this shipped for months and it failed silently in Sep 2026: a deploy
  copied `index.html` with a new `?v=` stamp but not three files it loads, so the site
  served **old bytes under a new stamp** — `voice-words.js` was 2,055 word clips short
  (every one of them fell back to speech synthesis), `SB_VOICE_VER` was a rebuild round
  stale, and `words-full.js` was a commit behind. Nothing reported it. `deploy-internal.sh`
  copies the whole tree by exclusion instead, and asserts source and deploy `index.html`
  are byte-identical.
- **`main` is not the deploy source, and assuming it is will revert the site.** As of Sep
  2026 `main` is 25 commits behind `claude/apply-bundle-push-p0sl6r`, which is what was
  actually published. Check what the live build was made from before deploying anything.
- **Cache busting (do BOTH every deploy):** bump the `?v=` stamp on every asset URL in
  `index.html` (one `sed -i 's/?v=OLD/?v=NEW/g'`) so devices never run stale JS, and bump
  `SB_VOICE_VER` in `voice-review.js` whenever voice clips changed.
- **`CNAME` is what makes a custom domain true.** Production is live and carries
  `www.bizzingbee.com`; the internal repo must carry none, and each deploy script asserts
  its own half (the inversion above). While the site was down in Sep 2026 the ABSENCE of
  the file was the take-down — which is the same mechanism read the other way.
  GitHub writes `CNAME` onto `gh-pages` when you set the custom domain in Settings.
  The deploy here is `git push -f origin HEAD:gh-pages` from a worktree, which replaces
  the whole branch — so a worktree without that file **silently unsets the domain** and
  the site falls back to the github.io URL with no error anywhere. `CNAME` therefore
  lives in the SOURCE `spellbound-app/` and is copied across on every deploy, exactly
  like `index.html`. Never delete it, and `git fetch` + reset the worktree to
  `origin/gh-pages` before deploying if anything may have changed the branch from the
  GitHub side.
- **Bump the stamp in the SOURCE `index.html`, not in the gh-pages worktree.** Bumping it
  only in the worktree leaves the branch a stamp behind, and the next deploy that copies
  `index.html` across silently reverts the stamp BACKWARDS — devices then keep serving the
  build they already have. It has happened once. Check with
  `diff <(sed s/OLD/S/g index.html) <(sed s/NEW/S/g /tmp/ghp8/index.html)`: the two must
  differ by nothing but the stamp.
- Commit trailer:
  ```
  Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01QWsiRQxQMXwKsQoppGtYWa
  ```

## Video production — a failed experiment, and its lessons (Aug 2026)
Two YouTube videos were built from in-app assets (`voice/pipeline/trailer/`) and both
were rejected — storyline, graphics and voice. The lessons are the point; do not repeat
the attempt with the same inputs.
- **TTS cannot perform.** Kokoro is a pronunciation voice; commentary/let's-play formats
  are mostly voice energy, and synthetic enthusiasm reads as uncanny. Any narrated video
  needs a HUMAN voice track first — write the script, let the user record it, build
  around it. Never ship TTS narration as entertainment.
- **Choreographed drama is fake drama.** Setbacks staged through debug hooks (toHaz/
  gateNow teleports), a "rule" that was never at risk, a comeback that couldn't fail —
  scripted stakes with no real uncertainty read hollow on sight. Real content needs real
  play (genuine winnable/losable runs) or genuinely authored narrative craft.
- **A screen recording is not footage.** The game reads well in hand; at 1080p passive
  viewing it is a fixed camera, small sprites and app chrome. Text overlays are not
  production value. If footage must come from the app, it needs a purpose-built
  cinematic mode (no HUD, dynamic camera), not a capture of the play surface.
- **QC the bar, not the storyboard.** Every check verified "frame X at time Y", never
  "would anyone watch this?" Judge a 15-second test cut against real videos in the
  genre BEFORE building the full length — and show the user that cut first.
- What survives: the capture/assembly tooling works (Playwright recordVideo drifts
  seconds past wall-clock — cut against extracted frames; clearBoxes() before racing
  segments; single-frame inputs into zoompan). Useful for QC reels and dev demos —
  not for audience-facing video.

### Narration: Gemini TTS (Aug 2026) — the "TTS can't perform" verdict was about Kokoro
- **Gemini TTS is a different class of tool** and is worth auditioning before writing off
  synthetic narration. `models/gemini-2.5-pro-preview-tts` (also `2.5-flash` and
  `3.1-flash-tts-preview`) takes a **style instruction prepended to the text** and ~30
  prebuilt voices. Same `/root/.gkey`, `x-goog-api-key` header,
  `generativelanguage.googleapis.com/v1beta/models/<m>:generateContent` with
  `responseModalities:["AUDIO"]` + `speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName`.
  The separate **Cloud TTS API (texttospeech.googleapis.com) 401s on this key** — it is not
  enabled; do not waste time on it.
- **It returns raw PCM, not a container**: `audio/L16;codec=pcm;rate=24000`, base64 in
  `inlineData`. Write a 44-byte WAV header yourself or every player rejects it.
- **The style prompt controls pace, and it is dangerously literal.** Asking for an
  "unhurried" documentary read produced **7.0s** for an eleven-word line — the user's first
  note was that it was too slow. Naming the pace explicitly and *forbidding* the failure
  mode ("natural, brisk conversational pace… do NOT slow down, do NOT add long dramatic
  pauses, do NOT sound solemn") brought the same line to **4.8s** with no loss of warmth.
  Prompt the tempo, don't fix it afterwards with `atempo`.
- Audition voices by generating **one identical line across a shortlist** and normalising
  them (`loudnorm=I=-16:TP=-1.5`) so the comparison is voice, not level.
