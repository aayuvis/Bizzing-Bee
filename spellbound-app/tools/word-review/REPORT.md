# Word list audit — 19 Dec 2026

The served list: **53,532 words** (`tools/feed-corpus.cjs` `load()`, exactly what the page serves). Rules:
[RULES.md](RULES.md). Automatic checks: `node tools/word-review/audit.cjs` (about 3 s; writes `audit.tsv`, not
committed). Benchmark: Merriam-Webster (the dictionary Scripps uses), on a **seeded sample of 450 words, 50 per
difficulty band**, fetched politely (one page every ~3 s). **No MW text is stored here or anywhere in the repo.** This
file records only the facts compared (entered or not, part of speech, syllable count, stress, divisions, origin
language) and the verdicts. Rates are weighted to the whole list by band size; ± is a 95% interval.

## 1. What the list is made of

| | sample | whole list (est.) |
|---|---:|---:|
| MW enters the headword itself | 73.6% ± 4.1 | ~39,400 |
| **an inflected form** (plural, -ed, -ing) MW gives only under its base | 21.6% | **11,860 counted** (base also served) |
| **a name** MW has only with a capital (russia, arabian, judas, greeks) | 4.4% ± 1.9 | **2,720 read** (1,406 names + 1,314 genus names) |
| not in MW's dictionary at all (aaronitic, slieveens, krasnozem…) | 2.6% (14 of 450; all in bands 7–9) | ~1,400 |
| in MW's Kids dictionary | band 1: 38/50 · band 5: 17/50 · band 9: 1/50 | |

Inflections by band: 826 · 1,576 · 2,284 · 2,736 · 2,033 · 1,561 · 707 · 119 · 18 (bands 1–9): a fifth of the
easy bands are "zones", "eggs", "takes", "ironed" — words a child learns by spelling "zone", "egg", "take", "iron".
Their meaning is the base's ("elected: select by a vote"), so they carry most of W4 (6,353 of 6,363) and a third of
the "word in its own meaning" findings.

Names in lowercase break a rule the list already has ("Proper nouns are out of the word corpus"): data-lint's
capital-letter check cannot see a name stored as `russia`. **Read, not guessed — [names.tsv](names.tsv)**: 3,197
candidates (WordNet has the word only with a capital: 2,955; or our own sentence capitalises it; or the meaning reads
like a place or a person) were each read: **NAME 1,406** (saturn, micronesia, avestan, muscovy, cheviot, weimaraner,
english, japan, zen) · **TAXON 1,314** (a genus or family: lilium, lepas, merops — WordNet's "type genus of …";
**these STAY**: 1,007 of them are on the ledger's `restored` list — "a spelling bee does ask genus, family and order
names. Do NOT re-strike these", 5 Sep — and the other 307 are the same kind of word) ·
WORD 286 (stays: bushido, fauve, brie, delphic, procrustean) · FIXDEF 191 (stays, but its meaning or sentence uses the
name: "china" as the country, "hippo" sentence about the city, "asclepias" as a genus). Only NAME leaves; the band
counts 56 · 95 · 179 · 175 · 294 · 359 · 376 · 535 · 651 were NAME + TAXON and are re-counted when the removal is
applied. Three NAME rows are on the `restored` list too (gus, thos, harijan) and are not struck without the owner —
harijan is a caste term, which the proper-noun rule removes and the restore protects. WordNet's capitals caught 15
of the 18 names the MW sample found; the readers
decided what WordNet and MW disagree on by how a careful writer would set the word mid-sentence. Two the readers
flagged for a child's app whatever happens: `harijan` (a caste term, widely considered offensive) and `baboo`.

## 2. Field by field, against MW

| field | rule | agrees with MW | the misses |
|---|---|---:|---|
| part of speech | PS3 | 90.4% ± 3.3 first entry · 94.9% any entry | (a) the label contradicts its own meaning — 55 words labelled noun with an adjective's meaning (dental, facial, federal, medical, free); (b) an -ed/-ing form labelled verb where its use is an adjective (burnt, established, hooked); (c) a minor sense chosen (generic = a wine blend) |
| syllable count (`p`) | P | 84.9% ± 4.0 | 870 respellings (1.6%) are split into single SOUNDS, not syllables: `b-l-AH-k`, `m-uh-s-k-EE-t-oh`, `f-aw-r-m-A-l-d-uh-h-ay-d`. Part of the rest is MW printing a partial pronunciation for a run-on entry |
| stress (`p`) | P4 | **97.2% ± 2.2** | good |
| syllables (`sy`) | SY1 | 45.7% ± 5.7 count · 29.0% ± 5.1 MW's divisions | `sy` is a phonetic transcription for ~33,000 words (`aboard` → `ah.bao.rd`), not a division of the spelling. Regenerate from a hyphenation of the spelling |
| origin (`o`) | O3 | 75.3% ± 6.0 | ours names a language MW's etymology does not (hymn "French", musical "Greek" where MW gives Latin), or a guess where MW says imitative / a shortening |
| meaning (`d`) | D2 | see §3 | |
| sentence (`s`) | S2 | see §3 | |

## 3. Meaning and sentence (a reader, word by word, against MW's first entry)

324 sampled words MW enters themselves (inflections and names are counted in §1), each read by a reader against
MW's first entry, then spot-checked by hand. Weighted to the whole list:

| | rate | the kind of miss |
|---|---:|---|
| meaning is not the MAIN sense | **11.5% ± 3.5** (wrong outright 2.7%) | capital = money (the sentence is about letters); can = a container; stole = a scarf; generic = a wine blend; quiche calls cheese a vegetable; circular: resonant "characterized by resonance", omission "the act of omitting" |
| meaning not readable for a child of 8–12 | **41.8% ± 5.4** | WordNet style: "(usually …)" asides, semicolon chains, "of or relating to", "pleasing by delicacy or grace" — in every band (band 1: 17 of 41) |
| sentence missing | 11.2% ± 3.4 | |
| sentence in ANOTHER sense than the meaning | 6.9% ± 2.8 | feedback (a system's loop, the sentence is comments on work), definition (muscle tone), laver (a tennis player) |
| sentence a fragment | 2.8% ± 1.8 | WordNet examples: "Fig. 7…", a line with no verb |
| sentence unsafe or wrong | 0.8% ± 1.0 | limply: a body hanging from a tree; gave: a black eye; "a bacteria" |
| **any of these** | **57.5% ± 5.4** | |

The meaning and the sentence often come from different sources — the meaning a WordNet gloss of one sense, the sentence
written later for another — which is how capital, generic and feedback disagree with themselves.

## 4. Copyright (C1, C2)

24 of 436 meanings (5.5%) share a run of five words with MW's definitions — whole list ~2,900. About half are
generic phrases with no other wording ("the front part of the", "ability to read and write"). The rest are distinctive
glosses our WordNet-sourced meanings share with MW ("pleasing by delicacy or grace", "granular preparation of cassava
starch", "that neither slips nor jams"). WordNet's licence covers its own text, but the rule here is to be close to MW
in FACT and never in wording, so every distinctive shared run is rewritten. Sentences: 1 of 436 (impartially, a WordNet
example). A full check needs MW's text for every word: that is MW's licensed API (dictionaryapi.com), the owner's call.
Nothing was bulk-fetched.

## 5. The automatic checks (all 53,532 words)

6,809 words have a BLOCK finding; 5,037 of them are not inflections. "The word in its own meaning": D1 (the word or
an inflection of it) 1,525 · D1s (its stem) 3,636 — **3,538 outside the inflections**, by band 112 · 229 · 354 · 452 ·
644 · 614 · 547 · 385 · 201. Full counts per rule: `node tools/word-review/audit.cjs`.

## 6. The fixes, in order

**Owner's calls first, because they change what is rewritten:**

1. **The inflections (11,860).** Recommendation: take REGULAR inflections out of the served list (they stay in the
   130k library, so search still finds them) and keep the IRREGULAR ones whose spelling the base does not give
   (misled, seamen, slain, indices). A child learns "zones" by spelling "zone". This changes the curriculum (the
   default stages, the Journey ladder, themes, the feed, placement — each regenerated by its own tool) and is ~22% of
   the list, so it is a decision, not a fix. Keep them, and each needs its own meaning ("more than one zone"), its
   own sentence and the base's part of speech.
   **OWNER, 19 Dec 2026: KEEP THEM.** First "Keep the plural but put plural with simple s one band above the base
   word", "And complex plurals 2 levels above", "While at it check banding for all words" — applied (a5cabd64b) — and
   then, seeing children, teeth, feet and men pushed out of the youngest band: **"Words should be in their bands
   irrespective of their status and singular or plural."** So a plural is banded as any word. **DONE**
   (`tools/word-review/BANDS.md`, the rules and what was tried; `apply-bands.cjs`; `tests/band-rules.cjs`):
   - **The +1/+2 rule is withdrawn.** It counted the ending twice (the age-band formula already adds a morphology term
     to the frequency band) and copied every wrong base into its plural; 5,201 plurals carried a band not their own. A
     floor ("never commoner than its base") was measured and not taken: it raised 979 plurals and got the big ones
     wrong (fumes, tonnes, kilos, shenanigans, throes, vegas). Every plural is back at its own band.
   - 7,906 served -s forms are recorded in `plural-bands.tsv` (6,518 base + s, 1,164 complex, 210 words of their own —
     news, species, the -ics fields, scissors, trousers, savings — and 14 no inflection at all), with the band each had.
   - **Every word's band checked** against wordfreq 3.1.1 (CC BY-SA 4.0, cited): 97% of the words it knows sit within
     two bands. READ into `freq-bands.tsv` (2,119 rows): the 1,223 that sat 3+ bands off, the 849 plural bases two off
     (read while the withdrawn rule was copying them; the corrections stand), the 46 plurals 3+ off, and surroundings.
     778 take the frequency band, 828 a band set for the card sense and a child, 505 keep theirs (a name, a brand,
     adult prose: donna, corolla, acetylcholine; limulus and the other names-review TAXON words), 8 are names for the
     names pass (illuminati, knickerbocker, marseille, Seychelles, taoiseach, and argentine, chile, china, whose cards
     define the country or the people). **1,301 moved commoner** (serious 5 → 1, jellyfish 7 → 2, tortoise 6 → 2,
     squirrel 5 → 2, banana 4 → 1, seagulls 7 → 2, colleagues 5 → 2), **305 rarer** (visagiste 4 → 9, kerfuffle 3 → 6,
     and names in disguise: silva, vega → 9, maxwell → 8). Those are the only bands that changed. The age bands went
     from 6,071 / 6,677 / 11,534 / 27,845 to 6,174 / 6,862 / 11,682 / 27,409.
   - **The word of the hour never shows an inflection** (decided with this): a plural, he/she form, past tense or -ing
     form whose card is its base's ("premiers" with "premier"'s meaning) is out of every band's pool (app3 `wohInfl`).
     word-band's hour check now holds the band rule over the whole pool; its old "the audit's six are never drawn"
     clause passed only because the sampled hours missed premiers (band 2) and microbial (band 3).
   - **The 64 cards that showed a rare sense are rewritten** (owner, 19 Dec: "For the words that show only rare meaning
     add the common meaning and reclassify in bands"). Each now gives the word children know — settle "to make a new home
     in a place and stay there" (was a bench), lettuce the leafy vegetable (was money), collect "to gather" (was a church
     prayer), torpedo the underwater weapon (was a hired gunman), florin an old Italian gold coin (named the wrong
     country), delicious, write, recognize, subscribe, germ, fossa, phylum, placenta, embryo, tattoo, wrench, mocha,
     solitaire, chartreuse, eureka … — with a part of speech and a sentence for that sense, and its subject themes re-read
     (lettuce Money → Fruits, Veg & Spices; fossa Human Body → Animals; torpedo Law → War). Written fresh, no MW text.
     `cards.tsv` → `apply-cards.cjs` (shards, boot sentences, qc-corpus-fixes.json for a regeneration, the theme ledger);
     guard `tests/card-fixes.cjs`. **Bands reclassified for the new sense**: 63 already sat at the common word's band
     (lettuce 6 → 2, settle 4 → 2, collect 3 → 1, write 3 → 1, torpedo 5 → 3); embryo, kept at 5 while its card was the
     botany sense, is now 4. Every meaning and sentence passes audit.cjs's D and S rules.
     **untouchable**'s card shows the caste sense — a person should read it (not one of the 64). The base readers also flagged words to look at beyond the
     band: kink (adult sense), hick (a slur), julep (a drink), chara (its plural is the Indian word for cannabis resin),
     nob, psi; and silva, vega, maxwell, tesla, which are in practice names with an obscure common-noun card.
2. **MW's licensed API** (dictionaryapi.com) for a full comparison of all words, not a sample — the only way to run C1
   on every rewrite. Without it, rewrites are written fresh in plain words (never a paraphrase of a gloss), which keeps
   a five-word run with MW unlikely, and a fresh sample is checked after each pass.

**Then, mechanical (rules the list already has):**

3. Names out: the 1,403 NAME rows of names.tsv not on the ledger's `restored` list, into the `qc-corpus-fixes.json`
   ledger as the last proper-noun pass was, then data-lint learns names.tsv so a name cannot come back in lowercase. The
   TAXON rows stay (the 5 Sep restore); the 191 FIXDEF rows go to the writing pass.
   **DONE 19 Dec 2026: 1,382 struck** (`tools/strike-names.cjs`; 128 from words-data.js, 1,254 from words-data-2.js,
   their boot sentences, 113 Atlas stop-pool tokens, 1,339 theme-ledger rows). Two earlier decisions held 21 rows back,
   because the earlier tests pin them: the **days and months** (19 rows, now `CALENDAR`): the 5 Sep sweep kept
   Wednesday and data-lint pins it, and striking only the lower-case february while capitalised January stayed would
   have taken half the calendar; and **mongol, mongols** (now `WORD`): the 10 Oct stigma audit keeps the people's
   name as a word a game may ask, apart from the slur, and tests/stigma.cjs pins it. data-lint §1c now holds the
   ledger both ways: no NAME row is served, and every TAXON / CALENDAR / WORD / FIXDEF row still is.
4. Part of speech: the 55 adjectives labelled nouns, and the -ed/-ing forms used as adjectives.
5. The 870 respellings split into single sounds, regrouped into syllables (stress kept on its syllable — stress is
   97% right).
6. `sy` regenerated from a hyphenation of the SPELLING, checked against MW's divisions on the sample. Until then the
   word card and the drill card stop showing a `sy` that is not the word's own letters (app3-library.js, app3-gym.js).
7. Unsafe sentences: the kid-safe sweep extended to what this sample found (a body, a hanging, a black eye).
   **DONE 20 Dec 2026: every served sentence was read** (`SAFE.md`, guide `SAFE-GUIDE.md`, guard
   `tests/safe-sentences.cjs`). A keyword screen missed 2.2% of the unflagged sentences, so all 45,075 were read, the
   rewrites and drops read again, and every sentence naming a faith or a people read a third time: 1,496 rewritten,
   27 dropped, 43,552 kept. Each served sentence has a row in `safe-ledger.tsv` for its exact text; a changed or new
   sentence fails the test until someone reads it.

**Then the writing pass (our own words, kid level):**

8. The word in its own meaning: 3,538 outside the inflections.
9. Main sense, readability and the sentence: ~57% of the entered words have one of these (§3), ~22,000 by estimate.
   Bands 1–4 first (~8,000 after inflections and names leave), because that is what children meet first. A reader
   writes the meaning and the sentence TOGETHER for the main sense, so they can no longer disagree; every rewrite
   passes audit.cjs (no D1, no unsafe word, a whole sentence) before it lands, and a new MW sample is read after each
   band.
   **OWNER, 20 Dec 2026: yes. BAND 1 DONE** (`REWRITE.md`, guide `WRITE-GUIDE.md`, `apply-rewrite.cjs`, guard
   `tests/rewrite-cards.cjs`): 3,200 cards read; 3,070 rewritten by a writer, read by a second reader and a
   dominant-sense reader, and served; 112 kept; 18 held back (another ledger owns them, holocaust for a named reviewer,
   naked). Band 2 (4,604) is written and read twice; bands 3–4 next.
10. A guard: the AUTO rules that reach zero become a data test (data-lint), so the list cannot drift back.
