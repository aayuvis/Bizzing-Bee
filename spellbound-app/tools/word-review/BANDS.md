# The band rules (19 Dec 2026 word audit)

Owner, in order: "Keep the plural but put plural with simple s one band above the base word" · "And complex plurals 2
levels above" · "While at it check banding for all words" — then, the same day, after seeing the effect: **"Words should
be in their bands irrespective of their status and singular or plural."** The +1/+2 rule is withdrawn (below, "What was
tried"). The rules now:

A served record's `y` is its **band**: 1 = the commonest words … 9 = the rarest. It is the frequency input of the word
band (`tools/wordband/formula.cjs`: S = y + length + morphology → ages 8–9 / 10–11 / 12–13 / 14–15), and placement, the
curriculum and the feed read it. So a band that is wrong sends a word to the wrong age.

## The rules

| | rule | how it is checked | verdicts |
|---|---|---|---|
| R1 | every served record carries an integer band 1–9 | `tests/band-rules.cjs`, every record | — |
| R2 | the band agrees with how common the word is | every word 3+ bands from its frequency band — plurals included — and every plural's base 2 off, was READ → `freq-bands.tsv` | FREQ · SET · KEEP · NAME |
| R3 | **a plural is banded as any word: its own band** — never its base's plus a step | every served word spelled as a served base's -s form is recorded in `plural-bands.tsv` with the band it had | PLURAL · OWN · NOT |

**R3.** A plural, or a verb's he/she/it form (spelled the same way: begins, fixes, carries), carries its OWN band: the
band freq-bands.tsv gives it where the frequency check read it, else the band it had before 19 Dec (the row's `was`).
`plural-bands.tsv` records what every served -s form of a served base is — PLURAL (6,518 base + s; 1,164 complex: 192
-es, 345 -ies, 23 -ves, 604 irregular, Latin and Greek), OWN (210 words that only look like one: news, species, the -ics
fields, sometimes, scissors, trousers, tweezers, pyjamas, savings, data) or NOT (14: stamina, dive) — so the bands the
withdrawn rule moved could be put back, and a later rule about plurals has the list. A new -s form needs no row: R2
bands it like any word. The spelling step a plural adds is already in the age band: formula.cjs adds a morphology term
for every inflection layer.

**R2's measure.** The repo held no frequency list, so the band was checked against wordfreq 3.1.1 (Robyn Speer et al.;
code Apache-2.0, data CC BY-SA 4.0 — cited, and nothing but the bands it informed is kept). Its Zipf value for each
served word was scaled to the corpus's OWN band sizes (the commonest 3,139 words are band 1, and so on), which gives
these lower edges: band 1 ≥ 4.35 · 2 ≥ 3.76 · 3 ≥ 3.29 · 4 ≥ 2.87 · 5 ≥ 2.43 · 6 ≥ 1.93 · 7 ≥ 1.42 · 8 below ·
9 absent. The bands already track it closely (median Zipf by band: 4.62, 3.83, 3.33, 2.95, 2.53, 2.13, 1.84, then
absent); 97% of the 45,404 words wordfreq knows sit within two bands of it (6,722 served words are not in it). Every
word 3+ bands away, and every word absent from the list yet banded 6 or commoner (seven words), was READ, because wordfreq counts
adult text and every sense and every name with the spelling together ("vegas", "donna", "bates"): FREQ takes the
frequency band, SET is a band the reader chose for the CARD sense and a child's reading, KEEP leaves a band that was
right, NAME is a name (for the names pass). The 849 bases of a served plural that sat exactly two bands off were read
too (358 FREQ, 185 SET, 302 KEEP, 4 NAME), while the withdrawn rule was copying a base's band into its plural; those
corrections are real and stay (potato 4 → 2, tortoise 6 → 2). Then the 46 plurals 3+ off (colleagues, seagulls,
wheelchairs, grandchildren …), which the +1/+2 rule had kept out of the check. **2,119 rows: 778 FREQ, 828 SET, 505
KEEP, 8 NAME; 1,301 bands moved commoner, 305 rarer — and those are the only bands the audit changed.**

## What was tried, and why it was withdrawn

- **+1 for a simple s, +2 for a complex plural** (the morning's rule, applied in a5cabd64b): it counted the ending
  twice — `y` is the FREQUENCY input, and the age-band formula already adds a morphology term — so the commonest words
  of all moved out of band 1 (children, teeth, feet, men to ages 10–11 and 12–13), and every base banded wrong took its
  plural with it. 5,201 plurals carried a band that was not their own.
- **A floor, "never commoner than the base"** (measured, not applied): it raised 979 plurals, and its big moves were
  wrong wherever the plural is the commoner word (fumes 2 → 5, tonnes, kilos, shenanigans 4 → 7, throes, condolences)
  or the base is banded for a rare sense (vega → vegas 1 → 9, tapa "bark cloth" → tapas 3 → 7).

## Applying and holding

`node tools/word-review/apply-bands.cjs` (`--dry` first; idempotent) writes both ledgers into words-data.js,
words-data-2.js (word-stores, round-trip safe) and words-extra.js: R2's rows, then every plural-bands.tsv row with no
frequency row back to its `was`. Then rebuild: `tools/wordband/build.cjs` → `build-curriculum` → `build-feed` →
`build-placement`, and `theme-tags --check`. `tests/band-rules.cjs` (@check) holds R1–R3 to every served word. Never
hand-edit a band in a shard: change the ledger row and re-run. A regeneration of the shards from the library undoes the
bands; re-run the tool after one.

## The word of the hour

Not a band rule, decided with it (owner, 19 Dec): **an inflection is never the word of the hour** — a plural, he/she
form, past tense or -ing form whose card is its base word's (app3 `wohInfl`, the word door's own lemma test). The tile
showed "premiers" with the meaning of "premier". `tests/word-band.cjs` holds it over every band's whole pool.

## What the re-banding turned up elsewhere

Two node tests went red on the new bands with no change to their code. Both were measuring luck, and both were fixed
at the cause, never by moving a ceiling:

- **Mock Bee cut inside a tie.** The written round sorted by score, broke ties with a seeded draw, and cut the bottom
  third, so a perfect paper among other perfect ones could sit down. mockbee-sim's "the perfect speller finishes first"
  saw that only on the draws where it happened, which the new word bands produced and the old ones did not. Now a tie is
  never split at the cut (mockbee.js `endWritten`), and the sim reads every marked board. Without the rule, the board
  check fails on the pre-audit data too.
- **Placement's noise check was too small to measure its ceiling.** 1,080 runs gave ±0.29 points against a 1% ceiling
  the engine sits about 0.15 under. On 345,600 runs the new bands and the old ones measure the same rate: 0.835% and
  0.824%. It samples 54,000 runs now, against the same ceiling, and an engine that is really worse fails it (1.23%).
