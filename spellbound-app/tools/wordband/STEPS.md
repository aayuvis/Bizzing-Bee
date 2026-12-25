# The word scale: how a word gets its step

Owner, 24 Dec 2026: "Check and validate the difficulty level of words, feels like lots of easy words in the hard category", then "Make changes as
proposed by the artifact and ensure that these changes are reflected across". Six steps replaced four rarity bands: rarity is not difficulty
(giraffe and zipper are rare in print and first-grade words; statute is common and a ninth-grade one).

**step = cut(grade + spelling) at 3 · 5.5 · 8 · 10.5 · 13**, then **one step lower when the word is spelled as it sounds** (never below 2), then no higher
than a sourced grade list allows (`formula.cjs`).

The middle rule came that same evening, when the owner read the report: **"Omen is not hard"** and **"I still think there are too many words in champ
level"**. A spelling level asks for a spelling. *omen*, *midrib*, *packhorse* are learned late and written as they are said.

Every word also has a **kind**, from the trap reading below: 0 as it sounds · 1 one ordinary choice · 2 a real trap · **3 rare** (step 4 or later, met less
than about once in thirty million words, on no bee level's list, not one of the borrowed words). `SB_BAND.of(w)` is the step, `SB_BAND.kind(w)` the kind.

| step | | asked on |
|---|---|---|
| 1 | First words | Easy at 8–10 |
| 2 | Everyday | Medium at 8–10 · Easy at 11–13 |
| 3 | Stretch | Hard at 8–10 · Medium at 11–13 · Easy at 14–18 |
| 4 | Tricky | Champ at 8–10 · Hard at 11–13 · Medium at 14–18 |
| 5 | Expert | Champ at 11–13 · Hard at 14–18 |
| 6 | Championship | Champ at 14–18 |

**A level is one step.** Easy and Medium ask kinds 0 to 2, **Hard asks 1 and 2, Champ only 2**, and no level deals a rare word (the Library, Search and its
card still have it). That makes Champ a list a child can work through, about 2,100 to 2,500 words at each age, where it had been 18,600, 19,000 and 11,200.
A small theme that cannot fill a level borrows from the next step with the same need first (Champ above, the others below), then lets the need go, never the rare rule.

**An analogy asks for a meaning, not a spelling**, so analogy.js and add-more.cjs read `SB_BAND.mean(w)`, the step before the drop (*omen* is 3 there), and
their Champ still spans two steps. wordband-data.js carries it as `m`, for the analogies' own words only.

## The ledger: `steps.tsv`

One row a word, lower case, seven columns: `word TAB grade read TAB trap read TAB grade used TAB spelling part TAB trap used (0–3) TAB rare (r or -)`.
"-" under a reading = nobody read it, and that number is the model's. 21,671 words were read one by one against their card, by readers asked two questions and shown neither the old band nor any word list:

- **grade**: the US school grade in which most children first know what the word MEANS when they read or hear it, in the sense the card shows: 1 to 12,
  14 (college), 16 (specialists only). Judge the word, not how rare it is in print. A compound of two easy words that explains itself is easy.
- **trap**: how hard it is to SPELL for someone who hears it and knows it. 0 as it sounds (landmass, zipper) · 1 one ordinary choice (collapse, giraffe) ·
  2 a real trap: a doubled or silent letter, a hidden weak vowel, ie/ei, -ance/-ence (vestige) · 3 several, or a foreign pattern (palimpsest, bourgeois).

**grade used** is four fifths of the reader's and one fifth of the model's, or the model's alone. The model is a ridge regression with a
nearest-neighbour correction, fitted to the read words on: how often the word is met (wordfreq 3.1.1) and how often its stem or its parts are, the library's
own rarity, length, syllables, origin, part of speech, ending and bee level, and the spelling surprise below. On random words it had not seen: correlation .84
with the reader, within one step 89% of the time. A plain -s, -ed or -ing form that was not read is known with its base (at most .6 of a grade later).

**spelling part**, −1.6 to +3.5 grades: how surprising the letters are given the respelling (.4 × (bits − 6), at most 3.5), averaged with the trap
where one was read (0 → −.3 · 1 → .5 · 2 → 1.7 · 3 → 3).

**trap used** is the reader's, or for an unread word a second model's: gradient-boosted trees fitted to the 18,600 read words whose sounds are known, on
which letters the sounds do not give away, doubled and silent letters, weak vowels, ending, origin and frequency. Held-out AUC .88 for "any choice at all" and
.92 for "a real trap". At its cut, seven words in ten it calls a real trap are one by the reader too, and one in fifty is spelled as it sounds. The 3,600
unread words nearest that cut on Hard, and every unread word on a nine- or a twelve-year-old's Champ, were then looked through by eye and 656 set by hand (a
plain compound to 0, *certificates* to 1, *musically* to 1 as the readers have most -ically words); those rows carry a trap reading.

## Adding or changing a word

1. Answer the two questions for the sense the card shows. Row: the word, grade, trap, the same grade again as "grade used", and the trap's number from the
   line above as the spelling part, the trap once more, and `-` (or `r` if hardly anyone has met it). (`able 1 1 1 0.5 1 -`)
2. `node tools/wordband/build.cjs`: a served word or an analogy's word with no row stops it by name. Never give a word a row nobody read, and never edit
   `wordband-data.js`.
3. Then `node tools/wordband/laps.cjs` (the Atlas stops' word order) → `build-curriculum` → `build-feed` → `build-placement` → `tools/analogy/add-more.cjs`, and
   `node tests/word-band.cjs`, `node tests/word-dial.cjs`, `node tests/curriculum.cjs`, `node tests/placement.cjs`.

A row for a word that is not served yet is allowed.

## Everything that says how hard a word is reads the step

Owner, 24 Dec 2026: "Now test other features that rely on word hardness and ensure they have captured the new hardness scale". Moved that evening, from the old
rarity `y` (1–9), measured before and after:

| Feature | Before | Now |
|---|---|---|
| A child's word difficulty (what Auto plays) | a number of nine from rarity; rarity band 4 held steps 1 to 6 | the step they have proven, 1–6, same six names as the Library's chips |
| Default list, 20 stages | stage 1 averaged step 4.75 (iridescent, buoyant) | stage 1 is all step 1; no stage easier than the one before |
| The Bizzing Bee Journey | stages 1.25 to 2.83, not in order; the Library restarted at step 1 | 1 to 4.25 in order; the Library carries on from step 3 |
| Themes, eponyms, every other list | order agreed with the steps .64 | step first, then trickiness inside a step |
| Atlas stops | 27 of 127 had a set harder than the next one | every stop's five sets climb (2.0, 2.9, 3.7, 4.5, 5.4 on average) |
| Find my word difficulty | nine rarity bands | six steps, no rare word, no inflected form |
| First-visit placement | rarity 1 to 9, rare words among them | nine regions evenly from step 1 to a step-6 trap, no rare word |
| Advanced Pack's hardest list | began with rare words (Llanfairpwll…) | step-6 traps first |

`y` stays on the record as a rarity, for its own rules (tools/word-review/BANDS.md). **It decides no difficulty anywhere**, and `tests/word-dial.cjs` fails on code that
reads it for one. The exceptions it lists: the guess `SB_BAND.of` makes before the step file lands, and a tie between two words on one step.

## Sources

- wordfreq 3.1.1, Robyn Speer, data CC BY-SA 4.0: the frequencies the model reads.
- `grade-map/grade-map.json`: England's statutory spelling lists and the Common Core's example words, each document cited there.
- The readings are this project's own. No school-grade word list with a licence that forbids it was used, and none may be: a list checked by eye while
  designing the scale is not in these rows.
