# The band rules (19 Dec 2026 word audit)

Owner, in order: "Keep the plural but put plural with simple s one band above the base word" · "And complex plurals 2
levels above" · "While at it check banding for all words".

A served record's `y` is its **band**: 1 = the commonest words … 9 = the rarest. It is the frequency input of the word
band (`tools/wordband/formula.cjs`: S = y + length + morphology → ages 8–9 / 10–11 / 12–13 / 14–15), and placement, the
curriculum and the feed read it. So a band that is wrong sends a word to the wrong age.

## The rules

| | rule | how it is checked | verdicts |
|---|---|---|---|
| R1 | every served record carries an integer band 1–9 | `tests/band-rules.cjs`, every record | — |
| R2 | the band agrees with how common the word is | every word 3+ bands from its frequency band, and every plural's base 2 off, was READ → `freq-bands.tsv` | FREQ · SET · KEEP · NAME |
| R3 | a plural sits above its base: **simple s +1, complex +2** (at most 9) | every served word spelled as a served base's -s form was READ → `plural-bands.tsv` | PLURAL · OWN · NOT |

**R3's scope.** "Simple s" is base + s (gloves ← glove). "Complex" is every other way a plural is made: + es after
s/x/z/ch/sh/o (boxes, potatoes), y → ies (babies), f/fe → ves (wolves, knives), and the irregular, Latin and Greek
plurals (children, mice, teeth, cacti, criteria, analyses). A verb's he/she/it form is spelled exactly as the plural is
(begins, fixes, carries) and takes the same rule — the spelling skill is the same one. A word that only LOOKS like a
plural keeps its own band (OWN): news, species, physics and the other -ics fields, sometimes and the other adverbs,
scissors, trousers, tweezers, pyjamas and the other garments and tools named in the plural, savings and the other
plural-only nouns, data and media as mass nouns, a genus. An OWN or NOT word keeps the band it had before 19 Dec (the
row's `was`) unless `freq-bands.tsv` gives it one. Past tenses and -ing forms are not plurals and are not moved by R3.

A complex plural's band is computed AFTER R2, from its base's corrected band, so a base that moved takes its plurals
with it. A true plural stays PLURAL even when it is commoner than its singular (knuckles, criteria): the owner's rule
puts the base first.

**R2's measure.** The repo held no frequency list, so the band was checked against wordfreq 3.1.1 (Robyn Speer et al.;
code Apache-2.0, data CC BY-SA 4.0 — cited, and nothing but the bands it informed is kept). Its Zipf value for each
served word was scaled to the corpus's OWN band sizes (the commonest 3,139 words are band 1, and so on), which gives
these lower edges: band 1 ≥ 4.35 · 2 ≥ 3.76 · 3 ≥ 3.29 · 4 ≥ 2.87 · 5 ≥ 2.43 · 6 ≥ 1.93 · 7 ≥ 1.42 · 8 below ·
9 absent. The bands already track it closely (median Zipf by band: 4.62, 3.83, 3.33, 2.95, 2.53, 2.13, 1.84, then
absent); 97% of the 45,404 words wordfreq knows sit within two bands of it (6,722 served words are not in it). Every word 3+ bands away, and every word absent from the list yet banded
5 or commoner, was READ, because wordfreq counts adult text and every sense and every name with the spelling together
("vegas", "donna", "bates"): FREQ takes the frequency band, SET is a band the reader chose for the CARD sense and a
child's reading, KEEP leaves a band that was right, NAME is a name (for the names pass). A plural is never given a
frequency band — R3 decides it. **Because R3 copies a base's band into its plural, a base two off is read too**: the
849 bases of a served plural that sat exactly two bands from their frequency band were READ the same way (358 FREQ,
185 SET, 302 KEEP, 4 NAME) — potato sat 4 against a frequency band of 2, and potatoes would have followed it to 6.

## Applying and holding

`node tools/word-review/apply-bands.cjs` (`--dry` first; idempotent) writes both ledgers into words-data.js,
words-data-2.js (word-stores, round-trip safe) and words-extra.js. Then rebuild: `tools/wordband/build.cjs` →
`build-curriculum` → `build-feed` → `build-placement`, and `theme-tags --check`. `tests/band-rules.cjs` (@check) holds
R1–R3 to every served word: a served -s form with no row fails it — read the word, write its row. Never hand-edit a
band in a shard: change the ledger row and re-run. A regeneration of the shards from the library undoes the bands;
re-run the tool after one.
