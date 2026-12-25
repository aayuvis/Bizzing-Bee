# The word scale: how a word gets its step

Owner, 24 Dec 2026: "Check and validate the difficulty level of words, feels like lots of easy words in the hard category", then "Make changes as
proposed by the artifact and ensure that these changes are reflected across". Six steps replaced four rarity bands: rarity is not difficulty
(giraffe and zipper are rare in print and first-grade words; statute is common and a ninth-grade one).

**step = cut(grade + spelling) at 3 · 5.5 · 8 · 10.5 · 13**, then no higher than a sourced grade list allows (`formula.cjs`).

| step | | asked on |
|---|---|---|
| 1 | First words | Easy at 8–10 |
| 2 | Everyday | Medium at 8–10 · Easy at 11–13 |
| 3 | Stretch | Hard at 8–10 · Medium at 11–13 · Easy at 14–18 |
| 4 | Tricky | Champ at 8–10 · Hard at 11–13 · Medium at 14–18 |
| 5 | Expert | Champ at 8–10 and 11–13 · Hard at 14–18 |
| 6 | Championship | Champ at 11–13 and 14–18 |

## The ledger: `steps.tsv`

One row a word, lower case: `word TAB grade read TAB trap read TAB grade used TAB spelling part`. "-" = the word was not read, and its grade is the
model's. 21,671 words were read one by one against their card, by readers asked two questions and shown neither the old band nor any word list:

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

## Adding or changing a word

1. Answer the two questions for the sense the card shows. Row: the word, grade, trap, the same grade again as "grade used", and the trap's number from the
   line above as the spelling part. (`able 1 1 1 0.5`)
2. `node tools/wordband/build.cjs`: a served word or an analogy's word with no row stops it by name. Never give a word a row nobody read, and never edit
   `wordband-data.js`.
3. Then `build-curriculum` → `build-feed` → `build-placement`, and `node tests/word-band.cjs`.

A row for a word that is not served yet is allowed.

## What still reads the old rarity `y` (1–9), on purpose

The journey's stages and the order of a theme's stages, the "Word difficulty N of 9" dial and its ladder, and placement. They were outside the change the
owner approved. `y` keeps its own rules (tools/word-review/BANDS.md).

## Sources

- wordfreq 3.1.1, Robyn Speer, data CC BY-SA 4.0: the frequencies the model reads.
- `grade-map/grade-map.json`: England's statutory spelling lists and the Common Core's example words, each document cited there.
- The readings are this project's own. No school-grade word list with a licence that forbids it was used, and none may be: a list checked by eye while
  designing the scale is not in these rows.
