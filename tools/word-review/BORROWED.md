# The harder words borrowed from the long list (24 Dec 2026)

Owner: "since we have a dearth of hard and harder words borrow from the ancillary long list that takes the total to 130k into the main list". Once the
six-step scale (tools/wordband/STEPS.md) said what is hard, steps 3 to 6 were short of good words for the age each is asked at.

**2,931 words are in** (tests/borrowed-words.cjs prints how many stand on each step: about 500 on 3, 790 on 4, 810 on 5, 830 on 6).

## How they were chosen

1. The long list holds 78,352 words the served list does not. Left out by rule: capitals, phrases, plain plurals and verb forms, words under four letters, and
   the very rare that no bee level names. 7,904 were left.
2. All 7,904 were READ, one by one. 3,802 were worth borrowing. Refused: 1,620 too technical (a drug, a gene, a mineral nobody outside the field meets), 820
   derived with nothing of their own to teach (bagless), 937 archaic, dialect or not to be trusted, 454 names and foreign words English has not taken in, 271
   not for children.
3. Of the 3,802, the 2,951 on step 3 or harder were kept (a step 6 word only when a bee level names it or a reader puts it at college, not specialist, level).
4. Each card was WRITTEN FRESH (meaning, sentence, respelling, origin, misspelling, themes) to WRITE-GUIDE.md and SAFE-GUIDE.md, and read again by a second
   reader. 16 were dropped there (a drink, violence, a slighting name for a person), two more by the app's own strike list (saturnalia, sully), and two whose other
   sense is an insult (mongrel, pouf; words-patch.js keeps the safe meaning for a child who looks one up).
5. Their steps were read with everyone else's (steps.tsv), so a few came down a step.

Nothing was copied from a dictionary, and nothing in the long list's own card was kept without being checked.

## The ledger and the tool

`borrowed.tsv` → `node tools/word-review/apply-borrowed.cjs` (`--dry` first). **It only adds.** Once a word is in it is an ordinary served word: its meaning
changes in `rewrite.tsv`, its sentence's safety in `sentences.tsv`, its themes in the theme ledger, its step in `steps.tsv`. To borrow another: read it for
its step first (STEPS.md), add its row, run the tool, then the usual rebuild order, and give it a recording.

## For the owner

Judgement calls among the dropped: counterterrorism, framboise, niggle. Kept after a second look: hausfrau, spermaceti, sunyata, cremains, tauromachian.
Respellings the readers were least sure of: gulmohur, schappe, septieme.
