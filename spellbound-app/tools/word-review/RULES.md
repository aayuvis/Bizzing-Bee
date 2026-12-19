# The word list's rules — one per field, then the cross-checks (19 Dec 2026)

Owner: "check the 40k word list for all tags including meanings and ensure the word is not used in its own meaning
… first write rules for each tag and then check against those rules … use Merriam-Webster as a benchmark on meaning
and sentence … we cannot copy Merriam-Webster but can get as close as we can without triggering copyright".

Scope: the **served corpus**: `SB_DATA.nsf` after `words-patch.js`, with the sentences from `words-data-s.js` and the lore
(`r`, `h`) from `words-lore.js`, loaded exactly as the page loads it (`tools/feed-corpus.cjs`). That is 53,532 words.
The checker is `node tools/word-review/audit.cjs`. It writes `tools/word-review/audit.tsv` (one row per word and
broken rule) and prints the counts for each rule.

## The benchmark, and the line we do not cross

- **The benchmark is Merriam-Webster.** Scripps' official dictionary is Merriam-Webster, so a bee asks MW's questions.
  For a child of 8–15, the sense to match is **MW's Kids Definition**: the "Kids Definition" block on the word's
  merriam-webster.com page, whose senses run in everyday order. Where MW has no kids entry, use the first entry of
  MW's main dictionary.
  - **Read only.** The benchmark is read for a sample, at a polite rate, and cached in the session scratchpad.
  - **Never committed.** No MW text enters this repo, a test, a ledger or a commit.
  - **Full coverage needs a licence.** A whole-list comparison needs MW's licensed API (dictionaryapi.com). That
    choice belongs to the owner.
- **Facts may match MW; wording may not.** Copyright protects expression, not facts.
  - **Facts we match:** which sense is the main one, the part of speech, where the syllables break, which syllable
    is stressed, and the language a word came from. All of these should agree with MW.
  - **Wording stays ours (C1, C2).** The words that explain the meaning and the example sentence are written fresh
    in plain words for a child. They never copy, lightly reword, or follow MW's wording.

## Severity

- **BLOCK** — wrong, or harmful, in front of a child: the drill gives the answer away, the meaning is wrong, or the
  content is not kid-safe.
- **FIX** — wrong, but a child is not misled much: a bad syllable split, a misspelling that is a real word, an origin
  that disagrees with its tag.
- **STYLE** — the house style is broken: case, length, punctuation.

Each check is one of three kinds:

- **AUTO** — run over every word by `audit.cjs`.
- **MW** — compared against Merriam-Webster on the benchmark sample.
- **READ** — needs a reader's judgement; done on the sample, and over everything AUTO flags.

---

## `w` — the headword

| id | rule | kind | sev |
|---|---|---|---|
| W1 | Lowercase a–z only. A hyphen, apostrophe or space is allowed only where MW spells it that way. No capitals and no digits. | AUTO | BLOCK |
| W2 | Unique in the corpus. | AUTO | FIX |
| W3 | A real dictionary word that MW enters in lowercase. Never a person, place, brand or people (`blair`, `irving`, `delhi`). | AUTO (name-shaped meaning) + MW | BLOCK |
| W4 | A plain regular inflection (`acts`, `actions`) is not a separate spelling word when its base is in the corpus. Keep it only where the inflection changes the spelling (`ponies`, `stopped`, `mice`). | AUTO | FIX |

## `d` — the meaning (the card's definition; masked in a drill)

| id | rule | kind | sev |
|---|---|---|---|
| D1 | **The word is never used in its own meaning**: not the headword, an inflection of it (`act` → `acts`, `acting`, `acted`), or a word on its stem (`ability` in `inability`; `absolute` defining `absolutely`). MW defines without the headword, and the drill masks the meaning, so the word in it leaks the answer or reads as a blank. | AUTO | BLOCK |
| D1b | A compound's own parts are not used to define it (`aboard` ← "board", `blackboard` ← "board"). | AUTO | FIX |
| D2 | **It gives the MAIN sense**: the first sense of MW's Kids Definition for the word's main part of speech. It is never a narrow, technical, old, regional or slang sense (`above` = "an earlier section of a written text" is MW's third entry). | MW + READ; AUTO flags labelled senses | BLOCK |
| D3 | It agrees with `ps`. A noun is glossed as a thing ("a…", "the…", "something that…"), a verb as an action ("to…"), an adjective as a quality, an adverb as a manner. A verb gloss never starts "a/an/the"; a noun gloss never starts "to". | AUTO | FIX |
| D4 | **One meaning.** No chain of senses joined by ";" or "; also,". No sense labels in brackets ("(baseball)", "(archaic)"). No "e.g." lists. No "used informally as intensifiers". | AUTO | FIX |
| D5 | Short and plain: ≤ 100 characters, with no word in it harder than the word it explains. | AUTO (length) + READ | STYLE |
| D6 | Not a name or a taxonomy: never "Tony Blair, who…", "a genus of…", "any of various…". | AUTO | BLOCK |
| D7 | Kid-safe: no sexual or graphic content. Disease, drug and weapon words stay in the gated themes. | AUTO (word list) + READ | BLOCK |
| D8 | Clean text: no markup, doubled spaces, unmatched brackets or quotes, or trailing comma or semicolon. **House style** is a lowercase start and no closing full stop, as MW does it. | AUTO | STYLE |
| D9 | Not a stock gloss shared by three or more different words. | AUTO | FIX |

## `ps` — part of speech

| id | rule | kind | sev |
|---|---|---|---|
| PS1 | It is one of MW's labels: noun, verb, adjective, adverb, pronoun, preposition, conjunction, interjection, plural noun, abbreviation, prefix or suffix. "other", "adjective/verb" and the like are not labels. | AUTO | FIX |
| PS2 | It is the part of speech of the sense in `d` and in `s` (one sense, one label). | AUTO (D3) + READ | FIX |
| PS3 | It is MW Kids' first entry for the word, its everyday use (`above` adverb, not noun; `abroad` adverb, not adjective). | MW | BLOCK |

## `s` — the example sentence (heard in a drill, masked on screen)

| id | rule | kind | sev |
|---|---|---|---|
| S1 | It uses the headword itself, or a regular inflection of it, so the drill can mask it. | AUTO | BLOCK |
| S2 | **It uses the word in the SAME sense and part of speech as `d`.** | READ (+ MW sense) | BLOCK |
| S3 | A whole sentence: a capital first, an end mark, a verb, and 6–28 words. Never a fragment ("Their second homer with Bob Allison aboard."). | AUTO | FIX |
| S4 | Invented, not quoted. Generic first names are fine (Sofia, Marcus). Never a real person's full name, a team, a brand or a citation. Never MW's own example sentence (C2). | AUTO (two-capital name pattern) + MW | FIX |
| S5 | Kid-safe, and judges no faith, people or politics. | AUTO (word list) + READ | BLOCK |
| S6 | It shows the meaning by context and does not define the word ("An ability is the power…"). | READ | STYLE |
| S7 | Not shared word for word with another headword's sentence. | AUTO | FIX |
| S8 | It never contains the misspelling `m`. | AUTO | FIX |

## `p` — the respelling (the app's pronunciation key; IPA is derived from it)

| id | rule | kind | sev |
|---|---|---|---|
| P1 | Format: syllables joined by hyphens, letters and `'` only, and exactly one primary-stressed syllable in CAPITALS. A one-syllable word is all capitals. | AUTO | FIX |
| P2 | It has the same number of syllables as `sy` (±1 for a reduced middle vowel). | AUTO | FIX |
| P3 | Syllables split where speech splits them. A stressed short vowel closes its syllable (`AK-sess`, not `A-ksehs`). No syllable starts with a cluster English never starts with (`ks`, `kt`, `ps` before a vowel, `ng`). | AUTO | FIX |
| P4 | The stressed syllable is MW's primary stress. | MW | FIX |
| P5 | It agrees with the recorded clip. A clip that disagrees is a voice fix, not a respelling fix. | READ (voice review) | FIX |

## `sy` — syllables (shown on the word card)

| id | rule | kind | sev |
|---|---|---|---|
| SY1 | **It is the word's own spelling, divided**: take out the dots and you get `w` exactly. Never a phonetic string (`aboard` → "ah.bao.rd" is wrong; "a.board" is right). | AUTO | FIX |
| SY2 | Every syllable has a vowel letter (a e i o u y). | AUTO | FIX |
| SY3 | The divisions are MW's end-of-line divisions (`abil·i·ty`). | MW | STYLE |

## `m` — the "often misspelled" form

| id | rule | kind | sev |
|---|---|---|---|
| M1 | Not the word itself (data-lint already holds this), and lowercase a–z. | AUTO | BLOCK |
| M2 | Not another real word, or a variant spelling of this one (`colour` is not a misspelling of `color`). A real word teaches a wrong pair. | AUTO | FIX |
| M3 | A plausible slip: 1–3 edits from the word (a doubled or undoubled letter, a vowel swap, a silent letter dropped). | AUTO | STYLE |

## `o` — language of origin (the bee's "language of origin" question)

| id | rule | kind | sev |
|---|---|---|---|
| O1 | One of a controlled list of language names, one name per language ("Norse"/"Old Norse", "English"/"Old English" and "French"/"Old French"/"Anglo-Norman" are kept apart only where MW keeps them apart). | AUTO | FIX |
| O2 | It agrees with the word's origin tag in `t` (`Latin` ↔ `olatin`, `Old English` ↔ `ooldeng`…). | AUTO | FIX |
| O3 | It is a language MW's etymology for the word names. | MW | FIX |

## `r` / `h` — etymology line and memory hook (words-lore.js)

| id | rule | kind | sev |
|---|---|---|---|
| R1 | The etymology names the same donor language as `o`. | AUTO | FIX |
| R2 | No invented forms. Every root it quotes is a real root of this word. | MW + READ | BLOCK |
| H1 | The hook is about this word's spelling, and is true. | READ | FIX |

## `y`, `bp`, `nt`, `t` — the numbers and the tags

| id | rule | kind | sev |
|---|---|---|---|
| Y1 | `y` (difficulty band) is an integer 1–9. | AUTO | FIX |
| BP1 | `bp` (bee probability) is an integer 0–100. | AUTO | FIX |
| NT1 | `nt` (which bee list it came from) uses only the known values: Primary, Junior, Senior, Open, Advanced, Mixed, Closed, "North South Finals", "<Language> origin", joined by " \| ". | AUTO | STYLE |
| T1 | Subject-theme tags come only from `tools/theme-review/ledger.tsv`. This is already guarded by `tests/theme-tags.cjs`. | (guarded) | — |
| T2 | Every tag is a known theme or origin id, and a word has at most one origin tag. | AUTO | FIX |
| T3 | `eponyms` is carried only by a word named after a person. | READ | FIX |

## Cross-field

| id | rule | kind | sev |
|---|---|---|---|
| X1 | One sense across the record: `d`, `ps`, `s` and `p` describe the same sense of the word (a homograph's `p` matches its `d`). | READ | BLOCK |
| X2 | The meaning never contains the misspelling `m`. | AUTO | FIX |

## Copyright (applies to everything we write)

| id | rule | kind | sev |
|---|---|---|---|
| C1 | A meaning we write shares no run of five or more words with any of MW's definitions of that word. Exception: a headword-free phrase so short and generic that it has no other wording ("a person who"). | MW (checked on every rewrite) | BLOCK |
| C2 | A sentence we write shares no run of five or more words with MW's example sentences for that word. | MW | BLOCK |
| C3 | No MW text is stored in the repo. Only the facts (sense chosen, part of speech, syllable breaks, stress, language) and the verdict are recorded. | process | BLOCK |
