# Every sentence a child hears was read (20 Dec 2026)

The word audit (REPORT.md §6, item 7) found example sentences no eight-year-old should hear in a drill: *limply* ("The
body was hanging limply from the tree."), *gave* (a black eye). Every sentence the app serves is spoken in a drill
("Spell *limply* … *limply*.") and printed on the word card, so this pass read **all 45,075 of them**, not a sample.
The guide the readers worked to is `SAFE-GUIDE.md`; the guard is `tests/safe-sentences.cjs`.

## Why every sentence, not the flagged ones

`safe-screen.cjs` is a keyword screen (harm, violence, adult, substance, insult, faith/politics, scary, crude). It
flagged 6,877 of the 45,075; about 7 in 100 of those needed rewriting. Then its recall was measured: a random 1,500
it did **not** flag were read, and **33 of them (2.2%) needed rewriting** — "He kicked the proverbial bucket.", "He
belted his opponent.", "Some men dislike brainy women." At 2.2% of the unflagged 38,000, about 840 unsafe sentences
would have stayed. So the screen only says where a reader should look first, and every sentence was read.

## How it was read

1. **First readers**: 40 batches over the whole served corpus, each line `word, part of speech, meaning, sentence`,
   each answered `OK`, `FIX <category> <new sentence>` or `DROP <category> <why>`. Every FIX was checked mechanically
   before it was taken: it uses the headword or a regular inflection, it is whole (a capital, an end mark, 8–20 words
   asked, 6–28 allowed), it never carries the record's recorded misspelling, and the served sentence had not changed
   since it was read.
2. **Second readers** read every FIX and DROP again (1,482) against the same guide, and could rewrite a weak fix,
   drop one with no child sentence, or restore a sentence. 56 changes: 48 rewritten again, 8 dropped.
3. **Faith and peoples readers** read again every OK sentence that names a faith, a people, a nationality or the
   supernatural (770) — the guide's `judges` and `insult` rows are where one reader's "plain description" is another
   family's verdict. 41 changes: 37 rewritten (the jinn words told as Muslims believe them, not as a lamp genie;
   *pagans*, *natives*, *heretics*, *warlike* without the colonial or missionary voice; *cruse* placed in the Hanukkah
   tradition rather than "the Bible story"; *pillar* without "science eroded the pillars of superstition"), 4 dropped.
4. Applied by `apply-sentences.cjs` from `sentences.tsv` (`word TAB sentence|- TAB why`): the shards' `s`, the boot
   sentence (words-data-s.js, in boot order), words-extra.js, and one `sentences` or `sentencesDeleted` row in
   qc-corpus-fixes.json so a regeneration re-applies it. Words owned by `cards.tsv` and words-patch's SENT table are
   refused (none were touched).

## What changed

| | |
|---|---:|
| sentences read | 45,075 |
| OK as served | 43,552 |
| rewritten | 1,496 |
| dropped (the card keeps its meaning, no sentence) | 27 |

By category (first readers' FIX + DROP): harm 372 · insult 274 · substance 238 · violence 209 · adult 150 · scary 129
· judges 105 · crude 5. Examples of the rewrite, not the word:

- *limply*: a body hanging from a tree → a wet towel hanging limply over a chair after a long swim.
- *gave*: "She gave him a black eye." → Grandma's warm soup gave Sam the energy to finish his homework.
- *proverbial*: "He kicked the proverbial bucket." → Leo was the proverbial early bird at swim practice.
- *brainy*: "Some men dislike brainy women." → our brainy cousin Mei and the newspaper's hardest puzzle.
- *accused*: spousal abuse → a pretend trial in class about a missing cookie (the second reader's rewrite).
- *amputated*: kept true and kind — Uncle Ben races with a running blade after a serious illness.

**Dropped** (no sentence an eight-year-old should hear shows the word; the card keeps its meaning): nudes, drunks,
boozed, wined, boobies, downer, fatty, amour, welch, abortionist, alky, carnality, pinko, quat, harijan (first
readers); lover, lovers, jilt, heathen, religiosity, papoose, idolaters, electrocutions (second readers); pharisee,
pharisees, idolater, untouchable (faith readers: the first three name a faith's people or another faith's worship as
an insult; untouchable's card is the caste sense).

## The ledger, and the test

`safe-ledger.tsv` is one row per served sentence: `word TAB shash TAB OK`, shash = the first 10 hex of the sha1 of the
exact sentence. `tests/safe-sentences.cjs` (@check) fails on any served sentence without a row for THAT sentence — a
sentence added or changed by any tool, regeneration or hand edit is unread until a person reads it and writes its
row. It also holds sentences.tsv served as written, kept once in qc-corpus-fixes.json, no stale ledger row, and the
sentence rules (S1, S3, S8) on every new sentence. **Never write a ledger row for a sentence nobody read.**

## For the owner

- **harijan**: its sentence is dropped (caste); the word itself is a NAME row on `restored` waiting for the names
  decision. **untouchable**'s card still shows the caste sense.
- **papoose**: the sentence is dropped; whether the headword stays is a call (it is a borrowed word many Native
  American people find offensive).
- **pharisee, pharisees, idolater**: sentences dropped; each card's meaning is the insult sense (a hypocrite; a
  worshipper of idols). Whether these headwords stay in a children's list is a call.
- **lover, lovers, jilt**: now sentence-less. The bands 1–4 rewrite may give *lover* a child-facing sense ("a lover of
  books") and a sentence for it.

## Found on the way, for the meaning pass (not safety)

The readers noted sentences that are safe but wrong, and meanings with a slur in them. These go to the bands 1–4
rewrite, which rewrites meaning and sentence together:

- Meanings: bahuvrihi (a "redskin" example), geophagy and geophagia ("primitive tribes"), chopstick ("oriental
  tableware"), tussah / tusseh / tusser / tussur ("oriental moth").
- Meanings the faith readers flagged: spiritual(s) ("originated by Blacks"), tribe(s) ("usually preliterate"),
  shaman(s) ("sorcery"), lamas ("Lamaism"), joss ("idol"), tabu ("a prejudice"), ethnology ("races"), mosque ("a
  Muslim temple"), brahmins / brahminical (caste rank), voodoo ("superstitiously"), thunderbird and brahmanda
  ("mythology" for a living belief), kabbala ("occult"), potlatch, calumet, haoma, nonbeliever, guru(s) (no Sikh
  Gurus), the jinn words ("Koran").
- Wrong-sense sentences: callas, capuchin, caboose, mademoiselle (the fish), ischia, catgut, frisking, hippo; a
  sentence that misses its headword (bod); factual errors (a battle sentence giving Grant Chickamauga; "colonized
  Africa in the 17th century"; cruse's "Bible story"); real people and brands in sentences (Gates, Mozart, NASA,
  Amelia Earhart); fragments and over-long sentences (epilate).
