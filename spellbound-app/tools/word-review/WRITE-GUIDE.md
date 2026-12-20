# Card writing guide — Bizzing Bee (a spelling app for children 8–15)

The owner, 20 Dec 2026: rewrite the meaning and the sentence of the commonest cards, bands 1–4, first. A card is what
a child sees for a word: its **meaning** (masked in a drill: the word itself is blanked out of it) and its **example
sentence** (read aloud in a drill: "Spell *beans*. … *beans*."). The audit found 57% of cards had something wrong:
the meaning was a rare sense ("capital" = money), a dictionary gloss no child can read ("of or relating to…",
"characterized by", a chain of senses joined by ";"), the word inside its own meaning ("omission: the act of
omitting"), a sentence in another sense or missing or a fragment. The rules are tools/word-review/RULES.md; this is
how to apply them, card by card.

Each input line is one card:

    n <TAB> word <TAB> part of speech <TAB> meaning <TAB> sentence (or -) <TAB> subject themes (or -) <TAB> misspelling (or -)

Write ONE output line for EVERY input line, in the same order:

    n<TAB>KEEP
    n<TAB>REWRITE<TAB>part of speech<TAB>meaning<TAB>sentence<TAB>themes

Nothing else: no header, no commentary, no blank lines. In a REWRITE every field is filled; copy a part that was
already right exactly as it was.

## KEEP only when ALL of these hold

- The meaning is the word's **main, everyday sense** — the one a children's dictionary would list first, the one an
  eight-year-old meets in a book or at school. Not a narrow, technical, old, regional, slang or name sense.
- It is **one plain meaning**: ≤ 100 characters, no ";", no brackets, no "e.g.", no "especially", no "of or relating
  to", no "characterized by", no "any of various", no Latin family names, no word harder than the word it explains.
- It **never uses the word**, an inflection of it, its stem, or its own parts (a meaning of `afternoon` may not say
  "noon"; `agreed` may not say "agreement"; `beans` may not say "bean").
- It starts with a lowercase letter and has no full stop at the end.
- The part of speech is right for that sense, and the meaning has that shape (below).
- The sentence exists, is a whole sentence of 8–20 words (a capital, a verb, an end mark), uses the word **in that
  same sense**, and is safe for an eight-year-old (tools/word-review/SAFE-GUIDE.md).

Anything else: REWRITE. Expect to rewrite most cards with an old dictionary-style meaning.

## Writing the meaning

- **Write it fresh, in your own words**, as you would explain the word to a nine-year-old. Never copy or lightly
  reword any dictionary's definition (Merriam-Webster or any other), and never reuse the old meaning's distinctive
  phrasing. Do not look anything up.
- The shape follows the part of speech:
  - noun: a thing — "a soft, round fruit with fuzzy skin", "the feeling of being very happy", "someone who …"
  - verb (base form): an action, starting "to" — "to make something clean by rubbing it"
  - verb, past form (`-ed`, irregular past): what was done — "chose someone by voting for them"
  - verb, `-s` form: what someone does — "moves quickly on foot"
  - verb, `-ing` form: doing it — "moving quickly on foot"
  - adjective: a quality — "full of light and easy to see", "having a lot of energy"
  - adverb: a manner — "in a careful way", "very quickly"
  - plural noun (`zones`, `beans`): the meaning is plural too — "areas kept for one special use"
- A plural or other inflection is defined on its own terms and **never names its base word** (`zones` may not say
  "zone"; `elected` may not say "elect").
- Keep it short: most good meanings are 4–12 words.
- **Never open a meaning with "a", "an" or "the" for a verb, an adjective or an adverb** (that glosses it as a thing:
  biggest is "bigger than all the others", not "the biggest of all"; are is "used with we, you, they …"), and never
  open a noun with "to". **Never open with "is" or "are"**: an -s verb says what it does ("gives off flames and heat",
  not "is on fire"). The guard fails all of these.
- If the old meaning was a rare sense, write the main sense — and say so in the themes (below).
- A capitalised headword (a month, a day, a language, a planet, a breed, a scale: `April`, `Arabic`, `Mars`,
  `Celsius`) keeps its capital in the sentence, and its meaning says plainly what it is ("the fourth month of the
  year"). Never define it by a person's name or a story about one.
- A meaning that is a put-down, a slur, an adult sense or a verdict on a faith or a people is never the main sense
  for this list: write the plain everyday sense if there is one ("a lover of books": someone who enjoys something
  very much). If there is none, still REWRITE, and make the meaning as plain and respectful as the word allows.

## Writing the sentence

- Shows the meaning by context; never defines the word ("A zone is…").
- Uses the headword **exactly as given** (the drill masks it), in the same sense and part of speech as your meaning.
- 8–20 words; plain words; a concrete, everyday scene — school, home, a park, a trip, animals, sport, food, weather,
  a museum, a garden. Vary first names (Maya, Leo, Aarav, Zara, Sam, Priya, Omar, Mei, Ben, Lucia, Kofi, Hana, Noah,
  Amara, Diego, Yuki…). Never a real person, brand, team, place name as the point, quotation, song or book line.
- Safe for an eight-year-old (SAFE-GUIDE.md): no harm, violence, adult matters, drink or drugs, put-downs, or
  judging a faith, a people or a politics.
- Never contains the misspelling given on the line.
- Write it fresh; never a dictionary's example sentence or one you remember.

## Themes

The last input field lists the subject themes the card carries now (ids, comma-separated, or `-`).

- If your meaning is the **same sense** as the old one, copy the themes exactly.
- If it is a **different sense** (the old card showed a rare sense), give the subject themes that fit your new
  meaning, from this list only, comma-separated, or `-` for none. Keep a theme only when the word's main meaning is
  squarely about it; when unsure, leave it out.

  body · disease · pharmacy · animals · birds · insects · marine · botany · flowers · chemistry · astronomy ·
  weather · minerals · physics · ecology · landforms · nations · waterways · maps · farming · culinary · dishes ·
  spices (fruits, vegetables, spices) · fabrics · buildings · household · music · stage · painting · poetry · myth ·
  religion · festivals · law · politics · economy · jobs · character · emotions · kinship · war · ancient · royalty ·
  seafaring · sports · vehicles · tools · logic · numbers · wordwords (words about words and language) · time ·
  colors

  `flowers` is the "Trees & Flowers" theme: trees, shrubs, flowering plants and timber all belong in it (elm, fir and
  cedar are right there).

## Learned on band 1 (read before you start)

- **Which sense.** The main sense is the one a child MEETS most, in school books and everyday talk, not a
  dictionary's first entry. When the old card already shows one of the everyday senses (hard: firm OR difficult;
  great: large OR very good), keep that sense and only rewrite the wording. Change the sense only when the old one
  is rare, technical, old, a name, slang or unsafe — **or secondary**: when one sense clearly dominates in a child's
  books and talk, the card shows that one even if the old card's sense is real (learned on band 2: instrument = a
  musical instrument, not a tool; furious = very angry, not a furious storm; spoke = past of speak, not a wheel rod;
  tablets = touch-screen computers, not clay slabs; friction = the rubbing force, not disagreement). Keep the old
  sense only when it is about as common as any other (heel of a foot or a shoe; globe the earth or the map).
- **Words spelled the same but SAID differently** (tear, lead, wind, close, closer, live, bow, read, minute, object,
  present, record, content, desert, wound, row, sow, bass, dove, does, invalid, refuse, produce, project, conduct,
  permit, subject, use, excuse, house…): the app plays ONE recording of the word and shows ONE respelling, and both
  follow the old card's sense. **Keep the old card's sense for these** (rewrite its wording if it needs it). Never
  move them to the sense that is pronounced the other way. If the old card's sense is rare or garbled, use the
  everyday sense. **The respelling on file sometimes names the OTHER sense** (bass BAS, tear TEHR, wind WEYEND,
  perfect per-FEHKT, subject suh-BJEHKT): the card shows both pronunciations with a second voice button, so keep the
  everyday sense anyway — never move a card to a rarer sense to match a respelling — and list the word in your report
  as "respelling names the other sense", so the respelling itself gets fixed.
- **US words, not only US spellings**: Mom (not Mum), flashlight (torch), sidewalk (pavement), truck (lorry),
  package (parcel), math (maths), vacation (holiday, for time off school), trash (rubbish), cookie (biscuit, the food), soccer (football, the game with a round ball; a soccer game, not a match), allowance (pocket money), apartment (flat), faucet (tap), cleats (football boots), line (queue).
  A British HEADWORD (grey, labour, metres, mum) is spelled as given in its own sentence.
- **A lowercase headword for a day, month, holiday, language or people** (monday, december, easter, welsh) may be
  written with its capital in the sentence ("Every Monday…"); that is correct, not an error. But when the lowercase
  spelling has a real EVERYDAY sense of its own, the card shows THAT sense, never the capitalised one (learned on
  band 2: afghans = the blankets, not the people; trojan = the computer program; trinity = a group of three; march =
  walk in step; may = be allowed to). A rare lowercase sense does not count: pacific stays the ocean, roman a person
  of Rome, catholic the church — not "calm", "upright type" or "broad in taste".
- **The misspelling check is by whole word.** Some misspellings are the start of the word itself (well/wel,
  pick/pic); a sentence using the word is fine. Only a separate word equal to the misspelling is wrong.
- **Faiths and peoples**: from the inside, as believers or members themselves would say it, never as a verdict.
  Gods of a living faith are religion, never "myth".
- **US spelling** in sentences (color, favorite, neighbor, gray), matching the headwords.
- Do not look anything up, and do not model your wording on any dictionary you remember: your own words, always.
