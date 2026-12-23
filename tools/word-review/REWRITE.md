# The bands 1–4 rewrite — meanings and sentences in our own words

Owner, 20 Dec 2026, after the safety sweep (SAFE.md): **yes** to rewriting the meanings and sentences of bands 1–4
(REPORT.md §6 item 9). Copyright rule (owner): *"We cannot copy merriam Webster but can get as close as we can without
triggering copyright claiming."* Guide: **`WRITE-GUIDE.md`**. Guard: **`tests/rewrite-cards.cjs`** (@check, node; ten
breaks in its header).

| band | cards | status |
|---|---:|---|
| 1 | 3,204 read · 3,074 rewritten and served · 112 kept · 18 held back; then 130 changed again by the overlap scan | **applied 20 Dec 2026** (130 + 4 on 21 Dec) |
| 2 | 4,666 read · 4,431 rewritten and served · 219 kept (32 of them flagged) · 16 held back | **applied 21 Dec 2026** |
| 3–4 | 13,613 read · 12,908 rewritten and served · 631 kept (72 flagged, ufos) · 74 held back | **applied 21 Dec 2026** |

20,413 cards in all carry a meaning and sentence written for this pass. The bands are each word's own band (`y`), not
the batch it was written in: the first band 2 batch held four band 1 words (yield, young, zebra, zones) and the last
about 110 band 3 words.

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

## What bands 2–4 taught (in WRITE-GUIDE.md where it is a rule)

- **A dominant-sense reader on every batch, not just the second reader.** Band 2's second readers let secondary senses
  stand under the guide's old "keep the old card's everyday sense" (instrument = a tool, furious = a storm, spoke = a
  wheel rod, tablets = clay, friction = a disagreement). The guide was tightened mid-band and a third reader asked only
  *is this the sense a child meets first and most?* — band 2 44 changes (with the end of band 1), bands 3–4 81 (five overruled: spearhead
  and sporty are about as common either way, "do not change to taste"; torments is a heteronym whose respelling is the
  noun; smelt and spelt as past tenses are British — the fish and the grain stay).
- **A writer copies more than it knows.** Second readers found old meanings kept word for word or lightly reworded (about
  50 in one band 2 batch). So every new meaning was scanned against the old one (the same, a run of five or more shared
  words, or Jaccard ≥ .6): 262 in band 2 and 554 in bands 3–4 went to a fixer — OK when the shared words are the plainest
  possible, otherwise fresh (band 2: 80 OK, 182 fresh; bands 3–4: 144 OK, 410 fresh).
- **The old sentences hold dictionary examples.** 736 band 2 and 3,108 band 3–4 sentences were carried over unchanged.
  Nearly all are the app's own little scenes (named children, already safety-read), but common words carried WordNet's
  own example sentences and a few stock dictionary examples ("Rain put a damper on our picnic plans", "a spanking new
  car"): 18 + 38 replaced. **Band 1 got the same scan afterwards**: 117 meanings and 16 sentences changed (130 cards).
- **US words, again**: a sports "match" is a game (defeated, rivalry, spirit, sung), sandpit → sandbox, telling-off,
  raver's "disco", prelim's "sports day", slash's day/month date order, smelled/spelled.
- **The lowercase rule needs an EVERYDAY lowercase sense**: afghans (blankets), danish (the pastry), lent (of lend) and
  march moved; catholic, pacific and roman did not (their lowercase senses are rare).
- **A new sentence is safety-read before it is served**: the sweep's screen flagged 1,683 of the new sentences and every
  one was read; four were rewritten (centrist, champagne, incompetent, heartless) and exorcism's corrected.
- **Facts get checked by the readers**: billion was "1 followed by 12 zeros" (the old British value), acre, crab's legs,
  atom, texans, lambert, mil, guerrillas, semesters.

## Held back from bands 2–4 (the served card stays)

- **Flagged by a second reader** (104: 32 in band 2, 72 in bands 3–4) — a
  name, a genus, a brand, slang or an adult word that needs the owner, not a better card: abby, bates, benjamin, benny,
  blanc, brent, bum, butt, damned, dexter, dong, drunken, ems, fay, franklin, freaking, gilbert, hays, hicks, hoover,
  ids, jihad, jonah, judas, nudes, panties, playboy, ritz, russ, sherlock, stoned, abbas, abbott; anas, apis, boobies,
  bos, bums, cervix, chen, comps, costa, degas, deranged, doped, drunks, fuji, gan, grimes, monte, nils, nude, pacs,
  pinus, pows, shag, smut, spank, sus, tammy, tipsy, topless, vas, wests, abies, airbus, alcoholics, bongs, chevy, cooter,
  dongs, gayer, gayest, gib, goonies, heathens, hominem, jordans, lepers, magdalen, malus, manis, meles, midgets, montes,
  moog, paps, pokies, poon, rebs, slags, strippers, strix, swinger, swingers, thorpe, ursus, uts, vitis, waring, welch.
- **ufos** (an acronym; owner's remove list), **holocaust** (a named reviewer's word), and every band 1 exclusion.
- **Refused by the applier** (80; an earlier fix owns the card): words-patch DEF (71) — autism, automatic, badger,
  burgers, chilly, gamer, insane, kissing, naughty, newton, technical, tells, thrift, aboriginal, acumen, autistic,
  crippled, cutest, drake, eddy, foil, heathen, hysterical, idle, knockout, lazar, loos, lunacy, lunatic, madman, maiden,
  maniac, nag, paranoid, pragmatic, protagonist, roomy, sax, scopes, sexton, spicer, wiener, apprehensive, audible,
  bondage, cartwright, committees, contradictory, cranberry, cuddling, doubtful, drakes, existential, forger, frightful,
  genet, glide, halcyon, holdup, humus, idolatry, immaculate, infidel, infidels, landau, lunatics, madmen, maniacs,
  marquis, slough, smuts; words-patch SENT — allegedly; cards.tsv — germ, constellation, wiper, eureka; the sweep
  dropped the sentence — downer, fatty, amour, pharisees. Several of these are on the owner lists below: the words-patch
  card is the one served, so a change to them is a words-patch row.
- **caste, brahmin, brahmins**: a named reviewer's words (editorial policy), like holocaust.
- **Caught by the node suite after the first apply, and held back** (the data was reset and re-applied without them):
  freaks, looney, loony, crippling, handicapped, maniacal — words on the stigma list, whose sentences were removed on
  purpose (tests/stigma.cjs: no served sentence carries one), and the rewrite had given each a sentence; **Nepal** — the
  new meaning ("a small country in Asia …") is a place named as such (data-lint §1b), so it waits for the names pass
  with argentine, chile and china. And two band 1 overlap-scan meanings held a part of their word (D1b): cover "goes
  over" → "goes on top of", devil "a spirit of evil" → "a powerful, wicked spirit".

## For the owner (bands 2–4)

- **Consider removing from the list** (beyond the flags above): bum, brat, cad, cocky, thug(s) (a coded slur), stoned,
  damned, deers, shag, skint, sods, spanked, thong(s), bondage, coked/cokes/coking, pukes, pushers, cognac, crotch, roms,
  crippled, venter, hazing, handicapped, lunatics, gonads, hags; names and places — russ, mccoy, beth, benjamin,
  spencer, timothy, toby, somerset, surrey, gilbert, franklin, reeves, weber, var, aam, clarence, daphne, britt, granger,
  hotspur, tripoli, sputnik, swede, siemens, spiegel, snoopy, kali, macs, maria, martins, mavis, molly, milos, levant,
  ironman, abigail, robles, rosa, salix, saran, shaolin, rutherford, macintosh, ceres, primus, thos.
- **Faith words, for a person who reads from the inside**: purgatory, resurrection, pharisees, infidel(s), heathens,
  ministerial, templars, kali, sacraments, exorcism, devil(s), jihad, trinity (now "a group of three", numbers),
  spiritual, ark (now "the flood-story boat, as told in the Bible and the Quran").
- **Peoples and politics**: aboriginal (the capitalised form is the respectful one), minorities, texans, tories,
  republicans, democrat, feminism/feminist, fascism/fascist, leftist, liberals, genders (grammar sense kept).
- **Diaspora readings**: mummy (now the Egyptian mummy; many Indian families say "Mummy"), innings (now baseball; cricket
  is the diaspora's), beef, alcohol words (whiskey, wine, rum, gin, champagne, cocktails, vodka).
- **Senses steered safe that a grown-up should glance at**: frisk, trauma(s), nukes, mace, groped (a flashlight),
  clubbing, booty, coke, bong, cartel, breasts, consummation, consensual.

## RESPELLING LIST (for the respellings pass, REPORT.md §6 item 5)

A respelling that names the rarer sense of a heteronym (the card keeps the everyday one): bass BAS → BAYS, perfect
per-FEHKT → PUR-fihkt, bow b-OW, subject suh-BJEHKT, tear TEHR, wind WEYEND, record ruh-KAWRD, lives LIHVZ, read REHD,
impact ih-MPAKT, import ih-MPAWRT, lead LEHD, export EH-kspawrt, concrete kuh-NKREET (and survey, suspect, transport:
stress "also heard"). Band 2 adds: accent, bows, convert, delegates, permits, produce, proceeds, offset, pas, primer,
suspects, sol, wound, addict(s), invalid, discount, escort, essays, faux (FAWKS → FOH), putting, recall, replay, refund,
separate, increase, imports, insult; malformed: ambush, attorney, bazaar, benign, dictionary, devotion, elite,
fireworks, fiery. No new voice clips (owner).

**Bands 3–4 add** — heteronym respellings naming the other sense: combine, consoles, consort, decrease, decoy, bowing, buffet, contracted,
duplicates, discounts, elaborate, egress, digested, deserter, incensed, interned, excise, forearm, hakim, misuse,
overwork, overflow, overlook, overrun, overturn, outright, pasty, primers, perfume, purport, rebound, recount,
recreate(d/ing), retake, rehash, rewrite, refunds, remake, replays, reprint, rerun(s), retort, router, transplant(s),
upgrade, upturn, undercut, uplift, implant(s), imprint, inserts, basses, alums, affiliate, chi, maria, midi, mowing, mus,
lima, junker, leaded, gyro, viola (veye-OH-luh → vee-OH-luh), expose, resume, dictate, bombard, mow. Wrong or malformed:
skier, societal, dinged, creme, dauphin, hough, mots, matric, leant, lough, ironclad, sowed, winder, wiry, geyser, doer,
cyan, dialogue, pinot, query, refuges, aluminium, actuary; letter by letter — apartheid, apocalypse, appreciation,
aspirin, assassin, atrium, balloon, beret, cursor, dessert, disappear, delegation, abscess, accessible, accommodate,
yacht, zucchini. **Raw ARPAbet a child can see** (exactly four): videophile, malware, quinoa ("K IY2 N OW1 AH0"), wiki
("W IH1 K IY2") → VIH-dee-oh-feyel, MAL-wehr, KEEN-wah, WIH-kee; the p field needs its own applier (rewrite.tsv carries
no respelling). No new voice clips (owner).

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

## Copyright — bands 2–4


A spread sample (25 cards, every 700th row of the merged bands 2–4) compared with Merriam-Webster's matching sense under a
stricter standard than band 1's (a shared FRAME or ORDER counts, not only a shared run): **5 too close and replaced** —
vaulted, plough, reload, sacraments, reel; 20 fine (stubby, dimes and squat are the plainest possible idea). The longest
shared run in the sample was 5 words.

## Copyright — the 100-card sample (22 Dec 2026)

Owner: "Run MW sample". 100 LIVE cards, spread by band (15 band 1, 22 band 2, 63 bands 3–4, none from the earlier
samples), each compared with EVERY sense and EVERY example sentence on its Merriam-Webster page (fetched once for the
comparison and kept only in the session scratchpad; nothing of MW's is in this repo). Longest shared run of words was
measured by script, then every pair was read under the bands 2–4 standard (a shared frame or order counts).
- **Sentences: clean.** No sentence shares more than 3 words in a row with any MW example (the 3s are collocations: "an
  unspoken rule", "the essence of", "the quality of").
- **Meanings: 26 rewritten.** 21 shared MW's frame — slice (7 words verbatim: "a thin flat piece cut from something"),
  essence ("… that make a thing what it is"), limelight (one word swapped), hooky, plop, unspoken, bundle, elsewhere,
  perky, triplet, lecture, prevalent, particle, dunked, convinces, whacked, quality, tuition, save, basal, shaved — and 5
  were the plainest possible idea but cost nothing to say differently (frequent, observant, appetite, fade, paragraph).
  Each new meaning was compared with the same page again: the longest shared run is now 2 words, no shared frame (perky's
  first rewrite still matched "being lively and cheerful" and was written again).
- **Kept as the plainest possible idea**: colts ("young male horses"), hospital, fun ("a good time …"), omits, all, adjutant,
  baronet, upholstery — the facts are the meaning, and the wording is ours.
- **What it says about the other ~20,300**: about one card in five converges on a dictionary's frame when written plain
  (20% in the bands 2–4 sample, 21% here; band 1's looser test found 1 in 21). That is the risk of writing plain
  definitions, not of copying — but a pattern of it across thousands of cards is what a claim would point at. The only way
  to check every card is MW's licensed API (REPORT.md §6 item 2); scraping 20,000 pages is not an option. Owner's call.

