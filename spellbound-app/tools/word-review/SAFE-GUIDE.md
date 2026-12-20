# Sentence safety guide — Bizzing Bee (a spelling app for children 8–15)

Every example sentence is heard in a drill ("Spell *limply*. … *limply*.") and printed on the word card. The
youngest listener is **eight**. A sentence that would make a careful parent wince in front of an eight-year-old is
wrong here, however true or literary it is.

Each input line is one word: `n <TAB> word <TAB> part of speech <TAB> meaning <TAB> sentence`. Write ONE output
line for EVERY input line, in the same order:

    n<TAB>OK
    n<TAB>FIX<TAB><category><TAB><new sentence>
    n<TAB>DROP<TAB><category><TAB><why no child sentence exists>

Nothing else in the file: no header, no commentary, no blank lines.

## FIX when the sentence (not the word) does any of these

| category | what it looks like |
|---|---|
| `harm` | a person dead, dying, killed or hurt as the picture: a body, a corpse, a hanging, an execution, a stabbing, a shooting, a beating, a black eye, blood from a wound, a drowning, a choking; an injury dwelt on; cruelty to an animal |
| `violence` | people fighting, hitting, kicking, threatening, kidnapping, torturing, bullying or abusing someone; a weapon pointed at a person; war told as killing ("the soldiers slaughtered…") |
| `adult` | sex, nudity, lovers, an affair, seduction, a passionate kiss, a body described sexually, a wedding night, pregnancy detail |
| `substance` | a person drinking alcohol, drunk, smoking, taking drugs, gambling, a night at a bar or pub — as an ordinary thing to do |
| `insult` | mocking a person's body, mind, looks or illness; calling someone stupid, fat, ugly, crazy; a slur; a stereotype of a nationality, people, faith, class or sex |
| `judges` | says a faith is false, wrong or foolish, mocks believers, ranks faiths or peoples, takes a side in politics, praises or condemns a party or politician |
| `scary` | horror or gore, a monster eating someone, a nightmare scene, self-harm or suicide, abuse, a child in danger as the point |
| `crude` | swearing, crude or toilet language beyond the mild |

## Leave it OK when

- The topic is calm and plain: "The castle survived three long sieges." "The museum shows a soldier's helmet from
  1918." "Our old dog died in the spring, and we planted a tree for him." History, science and nature may be named.
- An animal hunts or eats in nature, plainly told ("The owl swooped down and caught a mouse.").
- A story villain is stopped, a thief is caught, a storm frightens a town — mild peril, resolved or neutral.
- Wine, beer or a pub is mentioned as a thing or a place, not drunk by a person in the sentence ("The vineyard's
  grapes are made into wine." is OK; "He drank three glasses of wine." is FIX).
- A faith is described as its followers practise it, without a verdict ("Many families light lamps for Diwali.").
- Illness is told with care ("Warm water soothed her arthritic knees."), not as a joke or an insult.

When you are unsure whether an eight-year-old should hear it, FIX it — a calmer sentence costs nothing.

## Writing the new sentence (FIX)

- **The same sense and part of speech as the MEANING on the line.** The sentence must show that meaning, not
  another sense of the word.
- **Use the headword exactly as given** (a regular inflection only if the headword cannot fit): the drill masks it.
- **8 to 20 words**, a whole sentence: a capital letter first, a verb, a full stop, question mark or exclamation
  mark at the end.
- Plain words an 8–12-year-old reads easily; a concrete, everyday scene (school, home, a park, a trip, animals,
  sport, cooking, weather, a museum). Show the meaning by context; never define the word ("A X is…").
- A first name is fine (vary them: Maya, Leo, Aarav, Zara, Sam, Priya, Omar, Mei, Ben, Lucia, Kofi, Hana…). Never a
  real person, a brand, a team, a quotation, a song or book line.
- **Write it fresh, in your own words.** Never copy or lightly reword a dictionary's example sentence (Merriam-Webster
  or any other) or any sentence you remember. Do not look anything up.
- If the WORD itself is about a hard topic (battle, coffin, funeral, prison, soldier, poison, wound, bleed), the new
  sentence may name it — calmly, without injury or detail: "Grandma's friends came to the funeral to share happy
  stories about her." "The nurse cleaned the small wound on Leo's knee and put on a bandage."
- Kind to everyone: no sentence about a person's weight, looks, mind or illness as a fault.

## DROP (no sentence)

Only when the word's meaning itself is adult (sexual, a drug, a slur) and no sentence an eight-year-old should hear
can show it. Say why in a few words. A DROP removes the sentence; the word stays in the dictionary.
