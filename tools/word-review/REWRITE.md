# The bands 1–4 rewrite — meanings and sentences in our own words

Owner, 20 Dec 2026, after the safety sweep (SAFE.md): **yes** to rewriting the meanings and sentences of bands 1–4
(REPORT.md §6 item 9). Copyright rule (owner): *"We cannot copy merriam Webster but can get as close as we can without
triggering copyright claiming."* Guide: **`WRITE-GUIDE.md`**. Guard: **`tests/rewrite-cards.cjs`** (@check, node; ten
breaks in its header).

| band | cards | status |
|---|---:|---|
| 1 | 3,200 read · 3,070 rewritten and served · 112 kept · 18 held back | **applied 20 Dec 2026** |
| 2 | 4,604 written and read twice | merge, validate, apply next |
| 3–4 | ~13,600 | writers next |

## How a card is rewritten

1. **A writer** reads the served card (meaning, sentence, part of speech, themes, respelling, misspelling) against
   WRITE-GUIDE.md and answers KEEP, or REWRITE with a fresh meaning and sentence for the word's MAIN sense, together, so
   they cannot disagree. No lookups: written as one would explain the word to a nine-year-old, never a dictionary's
   wording.
2. **A second reader** reads every rewrite: OK, FIX (with the corrected card) or FLAG (for a person).
3. **A dominant-sense pass** reads the batch once more with one question — *is this the sense a child meets first and
   most?* — and its FIX wins over both (42 cards in band 1: a real but secondary sense is not enough).
4. **Merge and validate** (session tools): the audit's own D and S rules, the D3 shape of each part of speech, no
   meaning opening "is …" (gloss-clean) and SB_GLOSS_OK accepting it, US words in sentences, no sentence used twice.
   A HARD fault is fixed by hand or the card is held back.
5. **`node tools/word-review/apply-rewrite.cjs`** (`--dry` first; idempotent) reads `rewrite.tsv`
   (`word ps d s themes why`, one row a word) and writes the shards (word-stores; words-extra.js as a literal), the
   boot sentence (words-data-s.js), one `definitions` + `sentences` row each in qc-corpus-fixes.json (so a regeneration
   re-applies them), the safe-ledger row (the sentence was read twice), and the theme-ledger row on the definition the
   page now serves. It refuses a cards.tsv word and a words-patch.js DEF/SENT word (those ledgers own the card).
   Then `node tools/theme-tags.cjs` and the rebuild order (wordband → curriculum → feed → placement; and
   `node tools/circuit/build-cases.cjs`, whose case data carries the meanings), then `theme-tags --check`.

**Never hand-edit a rewritten card in a shard**: change its rewrite.tsv row and re-run the applier.

## What band 1 taught (now in WRITE-GUIDE.md)

- **The dominant sense**, not a real one: settle, bass, perfect, lead.
- **Heteronyms keep the everyday sense.** Every heteronym card already has `SB_ALT_PRON` and shows both pronunciations
  with a second voice button, so a card never moves to the rarer sense to match its respelling; the respelling is the
  fault (RESPELLING LIST below).
- **A lowercase headword with an everyday sense of its own shows that sense** (march = walk in step, may = be allowed
  to, trinity = a group of three, afghans = blankets); a rare lowercase sense does not count (pacific stays the ocean,
  roman a person of Rome, catholic the church).
- **US words**: Mom, flashlight, sidewalk, truck, package, math, vacation, trash, cookie, soccer, allowance,
  apartment, faucet, cleats, line. Twenty-five British usages got past both readers in band 1 (pocket money, football,
  summer holidays, flat, tap, pavement) and were fixed by hand.
- **The shape of the part of speech** (D3): a verb, adjective or adverb is never "a/an/the …" and a noun never
  "to …"; 23 band 1 cards broke it ("the biggest of all") and were rewritten ("bigger than all the others").
- **No meaning opens "is …"**: five -s verbs did (belongs "is the property of someone") and gloss-clean caught them.

## Held back from band 1 (the served card stays)

- **Refused by the applier** (another ledger owns the card): words-patch DEF/SENT — begins, burger, colored, dumb,
  empty, fields, graham, marks, martin, nelson, off, sooner, straight, whites; cards.tsv — write; and lover, lovers
  (their sentences were dropped by the sweep). Note for the owner: words-patch's colored says "having colour" (British
  spelling) and marks is the school-scores sense.
- **holocaust**: a named reviewer's word (editorial policy), never a writer's.
- **naked**: the bare-branches rewrite is fine, but the audit's UNSAFE screen blocks the word itself.

## For the owner (band 1)

- **Consider removing from the list**: murphy, prick, ass, blacks, bloody, breast, bust, hell, john, gross, inter,
  virgin, welsh (its lowercase verb is a slur; the card is now the language), stupid, gay (card kept "cheerful", the
  no-gender-identity rule stands), eric (in the list only as a name), gen, girlfriend, trans (words-patch owns it).
- **Names in the list**: parker, rex, rick, ben, brad, bob, cam, graham, henry, harry, hart, harper, homer, jimmy, josh,
  ken, khan, jay, jean, ruth, shaw, smith, carter, marc, troy, warner, ted, terry, turner, uber, vegas, trump; and
  brazil, berlin (now the lowercase brazilwood and carriage).
- **Read by a person**: faith words written from the inside (sin, soul, sacred, holy, heaven, gospel, idol, god,
  worship), peoples (jews, indians — now people from India), beef (many Hindu-heritage families), alcohol / beer.

## RESPELLING LIST (for the respellings pass, REPORT.md §6 item 5)

A respelling that names the rarer sense of a heteronym (the card keeps the everyday one): bass BAS → BAYS, perfect
per-FEHKT → PUR-fihkt, bow b-OW, subject suh-BJEHKT, tear TEHR, wind WEYEND, record ruh-KAWRD, lives LIHVZ, read REHD,
impact ih-MPAKT, import ih-MPAWRT, lead LEHD, export EH-kspawrt, concrete kuh-NKREET (and survey, suspect, transport:
stress "also heard"). Band 2 adds: accent, bows, convert, delegates, permits, produce, proceeds, offset, pas, primer,
suspects, sol, wound, addict(s), invalid, discount, escort, essays, faux (FAWKS → FOH), putting, recall, replay, refund,
separate, increase, imports, insult; malformed: ambush, attorney, bazaar, benign, dictionary, devotion, elite,
fireworks, fiery. No new voice clips (owner).

## Misspelling-field faults (the `m` column; for a later pass)

- **Crude — DONE (20 Dec 2026)**: the misspelling is SHOWN ("Often misspelled …" on the word and drill cards; the
  wrong spelling Spot the Error asks a child to find), and kid-safe screened only the word and its meaning. 122 (word,
  misspelling) pairs were obscene, sexual or a slur, or became one by a letter — served: country, countryman, cox, pub,
  pawn(s), prawns, spas, wonk, kicked, rapper(s), sexist, sects, cement, whop, carabiner, morone…; the library: come
  "cum", dix, bangkok, poorness… Each now carries ANOTHER misspelling (`misspell-fixes.tsv` → `apply-misspell.cjs`, every
  store that has `m`, then `library-chunks.cjs`); never empty, so trickiness and the curriculum do not move. Screen:
  `miss-screen.cjs` (kid-safe on the misspelling as a word, plus crude stems the ERROR brings in — cockpit's "cockpitt"
  is no new harm). Guard: `tests/misspell-safe.cjs` (@check; six breaks in its header).
- **Not letters**: sent "sент", and two band 2 words with Cyrillic letters.
- **A real word or a spelling variant, not a misspelling**: realised, recognise, colour, centre, favour, flavour,
  fibre, doughnut, foetus, and the homophones (deer/dear, steel/steal, site/sight …) — a homophone is a different word.
- **A note instead of a misspelling**: paying "(rarely misspelled)", email "e-mail (hyphen debate…)".

## Copyright

Written fresh, never from a lookup. A spread sample of band 1 (21 cards, every 150th row) was compared with
Merriam-Webster's matching sense (20 Dec 2026): the longest run of identical words was 2–4, nearly all generic ("for what
reason", "between Wednesday and Friday"). **One was too close and was rewritten**: hack kept MW's frame "to cut … with …
blows" with the modifiers swapped — now "to chop at something roughly, again and again". Three are light paraphrases of
the plainest possible idea and were kept (babies, perfect, spelling). Repeat the sample after each band. MW's licensed
API (REPORT.md §6 item 2) is still the only way to compare every card.
