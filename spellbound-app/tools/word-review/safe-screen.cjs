/* safe-screen.cjs — where a reader should look first for an unsafe example sentence (the word audit, 20 Dec 2026).

   Owner, 19 Dec 2026: the audit found unsafe sentences in front of children ("limply": a body hanging from a tree;
   "gave": a black eye) and the sweep was asked for first. A keyword list cannot judge a sentence — "the castle
   survived three sieges" and "the soldiers slaughtered the villagers" share a topic — so this list only SCREENS: a
   sentence that touches death, harm, violence, adult matters, drink and drugs, or a judgement of people, faiths or
   politics is a CANDIDATE.

   Recall, measured (20 Dec 2026): the screen flagged 6,877 of 45,075 served sentences, and about 7% of those needed
   rewriting; a random 1,500 of the other 38,198 were read in full, and 33 of them (2.2%) needed rewriting too ("He
   kicked the proverbial bucket.", "He belted his opponent.", "Some men dislike brainy women."). A screen that misses
   one unsafe sentence in fifty is not a gate, so EVERY served sentence was read, and tests/safe-sentences.cjs holds
   each one to a verdict in tools/word-review/safe-ledger.tsv (`word TAB shash TAB OK`, shash = the first 10 hex of
   the sha1 of the served sentence). A sentence changed by any tool or regeneration has a new hash and must be read
   again; the screen's groups are named in that failure, to say where to look first. The readers' guide is
   SAFE-GUIDE.md, the counts SAFE.md. Node only.                                                                 */
'use strict';
const crypto = require('crypto');

const GROUPS = {
  death: /\b(dead|deaths?|die[sd]?|dying|kill\w*|corpses?|carcass\w*|bod(y|ies)\b(?! of (water|work|knowledge|text|evidence|laws?|people|students|troops))|graves?|grave(yard|stone)s?|coffins?|funerals?|buri(ed|al)|burying|tomb\w*|mortal(ly)?|fatal(ly)?|perish\w*|drown\w*|suffocat\w*|strangl\w*|chok(e|ed|ing)|hang(ed|ing|s)?\b|hung\b|noose|gallows|execut\w*|slay\w*|slain|lifeless|limp(ly)?\b|cadaver\w*|skulls?|skeletons?|bleed\w*|bled\b|blood\w*|gor(e|y)\b|wound\w*|injur\w*|maim\w*|stab\w*|slash\w*|cut (his|her|their) throat|throat)/i,
  violence: /\b(murder\w*|assassin\w*|massacr\w*|slaughter\w*|tortur\w*|beat(en|ing|s)?\b(?! (the|a|an|his|her|their|our|my|your) (record|odds|heat|eggs?|drum|clock|traffic|deadline|rush|competition|team))|punch\w*|kick(ed|ing)? (him|her|them|me)|slap\w*|whip\w*|flog\w*|lash(ed|ing|es)?\b|thrash\w*|batter\w*|bruis\w*|black eye|assault\w*|attack\w*|fight\w*|fought|brawl\w*|violen\w*|brutal\w*|cruel\w*|abus\w*|kidnap\w*|hostage\w*|rape\w*|raping|terror\w*|bomb\w*|explo(de|ded|sion|sive)\w*|grenade\w*|guns?\b|gunfire|gunman|gunmen|shot\b|shoot\w*|rifles?|pistols?|revolvers?|bullets?|weapons?|knife|knives|daggers?|swords?|bayonet\w*|spears?|arrows? (in|into|through)|war\b|wars\b|warfare|battle\w*|soldiers?|troops|enem(y|ies)|invad\w*|invasion|conquer\w*|siege|victims?|wounded|casualt\w*|prisoners?|prison\w*|jail\w*|captiv\w*|slave\w*|enslav\w*|crimes?|criminal\w*|thie(f|ves)|steal\w*|stole\b|stolen|rob\w*|burglar\w*|loot\w*|vandal\w*|arson\w*|poison\w*|venom\w*|threat\w*|menac\w*|bully\w*|bulli\w*|scream\w*|horrif\w*|horror\w*|terrif\w*|gruesom\w*|grisly|ghastly|sinister|evil|wicked|villain\w*|monster\w*|demon\w*|devil\w*|satan\w*|hell\b|damn\w*|curse[ds]?\b|cursing|witch\w*|ghosts?|haunt\w*|nightmare\w*)/i,
  adult: /\b(sex\w*|naked|nude\w*|undress\w*|kiss\w*|lovers?|love affair|affairs?\b|romanc\w*|seduc\w*|flirt\w*|mistress\w*|harlot|prostitut\w*|brothel|bed with|in bed together|pregnan\w*|breasts?|bosom\w*|buttocks?|bottom\b|underwear|lingerie|bra\b|panties|erotic\w*|lust\w*|passion\w*|sensual\w*|marri(ed|age)|divorc\w*|wedding night|honeymoon|adulter\w*|virgin\w*|womb|genital\w*)/i,
  substance: /\b(drunk\w*|beers?|wines?|whisk(e)?y|vodka|gin\b|rum\b|brandy|liquor\w*|alcohol\w*|cocktails?|booze\w*|ale\b|lager|champagne|tipsy|hangover|intoxicat\w*|bar\b|bars\b|pubs?\b|tavern\w*|saloon\w*|smok(e|ed|er|ers|ing)\b|cigar\w*|cigarette\w*|tobacco|pipe\b|drugs?\b|drugged|narcotic\w*|cocaine|heroin|opium|marijuana|cannabis|weed\b|overdos\w*|pills?\b|addict\w*|gambl\w*|casino\w*|bets?\b|betting|wager\w*)/i,
  people: /\b(stupid\w*|idiot\w*|fool\w*|dumb\w*|ugly|fat\b|fatter|fattest|obese|skinny|lazy|crazy|insane|mad\b|madman|lunatic\w*|freak\w*|weird\w*|savage\w*|primitive|barbar\w*|uncivili[sz]ed|tribes?\b|natives?\b|race\b|races\b|racial\w*|racis\w*|black (man|men|woman|women|people|person)|white (man|men|woman|women|people|person)|negro\w*|jews?\b|jewish|muslims?|islam\w*|christian\w*|hindu\w*|buddhis\w*|sikh\w*|catholic\w*|protestant\w*|pagan\w*|heathen\w*|infidel\w*|heretic\w*|heresy|blasphem\w*|sins?\b|sinful|sinner\w*|god\b|gods\b|lord\b|jesus|christ\b|allah|bible|koran|quran|church\w*|mosque\w*|temple\w*|priest\w*|pray\w*|worship\w*|holy|sacred|religio\w*|faith\w*|believer\w*|cult\w*|politic\w*|democrat\w*|republican\w*|communis\w*|socialis\w*|fascis\w*|nazi\w*|hitler|dictator\w*|tyrant\w*|regime\w*|propaganda|elect(ion|ed)|vote[sd]?|voting|government\w*|president\w*|immigra\w*|foreigner\w*|alien\w*|refugee\w*|poor\b|poverty|beggar\w*|homeless|orphan\w*|widow\w*|servants?\b|maids?\b|master\b|mistress\b|disabl\w*|handicap\w*|blind\b|deaf\b|cripple\w*|lame\b|sick\w*|ill\b|illness\w*|diseas\w*|cancer\w*|tumou?r\w*|vomit\w*|puke\w*|diarrh\w*|feces|faeces|urin\w*|pee\b|poop\w*|fart\w*|snot|pus\b|maggot\w*|rot(ten|ting)?\b|stink\w*|disgust\w*|vile|filth\w*|shut up|hate\w*|hatred|despis\w*|scorn\w*|mock\w*|insult\w*|sneer\w*|spit\w*|spat\b|swear\w*|wench\w*|hussy|bitch\w*|bastard\w*|ass\b|arse\w*|crap\w*|piss\w*|shit\w*|fuck\w*)/i,
};

/* screen(sentence) → the groups it touches ([] = no reader needed) */
const screen = (s) => Object.keys(GROUPS).filter((k) => GROUPS[k].test(String(s || '')));
const shash = (s) => crypto.createHash('sha1').update(String(s), 'utf8').digest('hex').slice(0, 10);

module.exports = { GROUPS, screen, shash };
