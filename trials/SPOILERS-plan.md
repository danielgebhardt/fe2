# The plan for chapters 7 to 26 (SPOILERS: Daniel plays without knowing any of this)

> All parts are built (2026-12-28): chapters 1 to 26, fifteen side battles, twelve floors, the pages after the end. The tables say what was planned; where the finished battle came out differently, the answers below them and `src/story/battles*.ts` count. The rules of the banners and who knows what when stand in `SPOILERS-story.md`, and they come first.

What happens and why stands in `SPOILERS-story.md`. This is the framework: battles, people, rewards, new rules, order of building.
Asked for by Daniel on 2026-12-26: 15 to 20 hours, more variety in missions, bigger maps, a dozen side battles more, a challenge tower, **no split path**. Daniel said yes to the structure the same day.

## Length
`npx tsx tools/length.ts` (fitted to Daniel's 59 minutes for prologue to chapter 2, give or take a quarter):
| | Hours |
|---|---|
| 15 side battles | 7.5 |
| Tower, 12 floors once each | 2.1 |
| **Story alone / everything** | **20 / 30** (17 / 24 planned) |

Sizes in the tables are people of ours, foes in all (with those who arrive later), and turns a person will take. They are what makes the length: a chapter of 12 people and 26 foes lasts about 40 minutes. Keep to 12 people as a rule; more make each turn long and not better. Three or four short chapters (13, 18, 23) stand between the long ones on purpose.
When a chapter is built its row in `PLAN` of the tool is replaced by the real battle (add the id to `ORDER`).

## The battles
Every chapter has a goal or a rule that the one before it didn't have. "New" = has to be built.
| No. | Name | Goal | What makes it different | Map | Ours / foes / turns |
|---|---|---|---|---|---|
| 7 | The Salt Road | Bring everyone to the end of the road | **New:** a pursuer who can't be beaten comes on from turn 4, two tiles nearer than yesterday; people leave the map one by one | 14 x 30, night, coast | 10 / 18 / 8 |
| 8 | Low Water | Get three carts of children across | **New:** the tide covers and uncovers the causeways every third turn (shown a turn ahead); allies who walk by themselves | 18 x 22, sand | 10 / 18 / 8 |
| 9 | Saint Avis | Let nobody reach the chapel door for 8 turns | **New:** place four barricades before the battle; foes who make for a tile and not for you | 18 x 20, abbey | 11 / 24 / 8 |
| 10 | The Drowned Tomb | Reach the king's chair, then get out | **New:** levers raise and lower the water; dark rooms, sight of 4 tiles, torches | 20 x 24, inside | 10 / 20 / 9 |
| 11 | The Column | Reach the far side unseen | **New:** sleepers (seated or grey, no health bar, never a target by default; a count of those struck down stands under the goal) who wake if one fights beside them, sentries whose view is drawn on the ground; fighting is the worse way | 22 x 24, night | 8 / 20 / 8 |
| 12 | Two Banks | Defeat Trent's two sergeants (this opens the ford for the wounded) | The company is split in two by the player, a river between; what one bank opens helps the other. One person was hurt in the scene before and can't be picked | 22 x 22 | 12 / 24 / 8 |
| 13 | Nine Ribbons | Hold the hill for 7 turns | A small company without half of its people, who come back on turn 5, on the road and not on the hill: their choice | 14 x 16 | 7 / 18 / 7 |
| 14 | Three Bells | Silence three bell towers | Three places in any order; each bell that still rings calls foes every second turn, so splitting up is worth it (goal `bells`) | 24 x 24, night, town | 12 / 30 / 9 |
| 15 | The Purser's Barges | Stop three barges | The goal moves: barges drift three tiles a turn with everybody on them, one steps aboard from landings, and a barge that lies still holds up the ones behind it (goal `boats`) | 18 x 26, river | 10 / 24 / 9 |
| 16 | Kingsmoot | Win over three of the five lords, then speak to all | Lords who fight nobody and are persuaded: two good words from two people, or one from the right person; one who has been hit listens better; the foes only want the lords (goal `moot`) | 21 x 22, standing stones | 10 / 26 / 8 |
| 17 | The Old Watch | Bring down the man in the fort | The fort of chapter 4 from outside: gate and side doors are locked and give way to three blows, two men take their places in front of him every other turn, reinforcements on turns 3 and 4, which he announces himself | 15 x 23 | 12 / 30 / 8 |
| 18 | Supper with the Regent | Keep the regent alive for 7 turns | Protecting the enemy; he sits in the middle and won't get up; three doors and a kitchen hatch | 16 x 20, hall | 8 / 20 / 7 |
| 19 | Harrow Field | Let twenty allies escape, then follow | A lost battle: a big allied line breaks, and one covers it; nobody has to be beaten | 24 x 28 | 13 / 34 / 8 |
| 20 | Larkmoor in October | Protect the village: at most two houses may burn | The prologue's ground, grown up; foes with torches; Crane fights as an ally | 20 x 24 | 12 / 28 / 8 |
| 21 | Up the Ash | Take the flagship | **New:** decks: boats are joined by planks that shift every other turn; whoever stands on a boat goes with it | 26 x 18, river | 11 / 24 / 8 |
| 22 | The White Bridges | Bring 12 of 20 townspeople to their own | **New:** a townsperson beside the right Sworn sets them free; two of the twelve are fixed (Nia and Maud, Rhosyn and Mabyn; if Rhosyn can't fight, anybody beside Mabyn brings on the scene and it counts); the pairs are shown by a thread; three bridges | 24 x 28, city | 13 / 30 / 9 |
| 23 | The King's Rooms | Bring the king to the hall | Dark, doors, guards with a view (from 11), and a boy of 10 who knows the secret passages | 20 x 22, palace | 9 / 22 / 8 |
| 24 | The Regent | Reach the chair while the regent still breathes (8 turns) | A race through a hall in three parts. His breath is shown and goes down by the turn; the goal says what happens if it runs out | 18 x 22 | 12 / 22 / 7 |
| 25 | Stay With Me | Call everyone back | **New:** all of ours who have a ribbon on the pole stand still from the start, and nobody is caught later. What grows with every turn is the snow: whoever stands in it too long is hurt by the cold, shown a turn ahead; whoever is their friend frees them by standing beside them. Friendships of the whole game count (one turn). Osric can wake anybody, in two turns, so nobody needs a friend to be saved. Being woken lasts a moment, and they use it to untie their ribbon | 20 x 20, square | 13 / 16 / 6 |
| 26 | The First Banner | Unravel it | Four corners to be held at once, each with a memory that is a danger on the ground around it and binds nobody; anybody can hold any corner; then Tamsin at the pole; the **whole** company comes, 14 at first and the rest on turn 3 | 20 x 26, snow | 14 / 26 / 9 |

Before a battle is built, four answers are written down for it, in both files alike (three of them were missing or different in 22, 24 and 25 when somebody outside looked on 2026-12-26):
1. **How it begins**: who is bound, frozen, hurt or away in the first turn, and by what.
2. **What gets worse by the turn**, one thing, and what stays as it is.
3. **Whom the goal needs**, by name, and what counts instead if that person can't take the field, falls in it, or was never met.
4. **What has to have happened before**, step by step, with the rule of the story it goes by. Then look for every other place in both files that tells of the same step.

The answers for part C, as it was built:
| | Begins | Gets worse by the turn | Whom the goal needs | What has to have happened before |
|---|---|---|---|---|
| 14 | everybody free to choose, three towers with a captain who never leaves the bell | each bell that still rings calls foes every second turn | anybody can silence a bell; Tamsin must live | rule 3 (a chain of captains), told in 5 and again here |
| 15 | three barges come one after the other; Emeric has just taken his bookmark off the pole | the barges get nearer to the bend, and one that is lost loses the battle | anybody can stop a barge. Ambrose is called back by Emeric, in the battle or in the scene afterwards, so nothing hangs on it | Emeric's letter of dismissal (chapter 5), rule 6 |
| 16 | five lords on the field who don't move | hired men go for the lords; Trent looks in and leaves by himself | three lords out of five: each has a person who needs one word only and can be won over by any two people without them. Ottilie comes along afterwards also if she was struck down (she wears a bandage) | the rolls from 15, the people of the barges |
| 17 | Garrick at the inner gate with tin in his eyes, the doors locked | two more men every other turn, and two troops | nobody by name. Edda gives away her ribbon in the scene, and she can't be gone | the two ribbons of 4, rule 6. If he fell before or in 4: `hurt:garrick`, he comes back in scenes only |

The answers for part D, as it was built:
| | Begins | Gets worse by the turn | Whom the goal needs | What has to have happened before |
|---|---|---|---|---|
| 18 | the regent sits at the table and neither fights nor is carried (`life`, `firm`); the first men are in the kitchen and at two doors | one more way in every turn from the second to the fifth | Veyne has to live, anybody can guard him. Those with a red ring (`hunts`) and Alban go for him alone, everybody else for the company | rule of the chair: forty thousand hang on Veyne, so his death would end the war in the worst way. Maule's grief for a son nobody had spoken of (16) |
| 19 | fourteen of Maule's people hold a line, and break after the first turn (`breaks`) | the road from the north fills up; Crane comes on two tiles after the line (`halt`) | eight of the fourteen get away. Crane can't be hurt, stands still within two tiles of anybody of the company, and only ever strikes at Maule's | Harrow Field from the talks with Garrick (17); Perpetua knows what was confessed, and doesn't say it |
| 20 | Larkmoor's own garrison at the bridge, asleep on its feet; Trent in the old fort | torches: one more pair of hands from west, north and east (turns 4, 5, 6) | Trent falls before a third house burns (`save`). A house somebody has visited or stands at is safe. Two of his people act twice each turn, named beforehand (`orders`), never those with torches. If Captain Fennimore falls, the garrison wakes | Crane has laid down her command after 19. She comes along (`trusts`) if at most three sleepers fell in 11, or at most three of the garrison here |

The answers for part E, as it was built:
| | Begins | Gets worse by the turn | Whom the goal needs | What has to have happened before |
|---|---|---|---|---|
| 21 | the company on its own boats, Pask on the flagship in the north | every second turn some planks go and others come (`planks`, blue corners a turn before); whoever stands on one that goes is wet and bruised | Tamsin on his place, once he is down | the lords' boats (16), the barge people (15), Kerr's sheet (10) |
| 22 | twelve people without weapons in the south, their twelve in the line; guards from Calloway in between | guards strike the people; the thirteenth turn is too late | eight pairs, Nia with Maud and somebody of ours with Mabyn among them (`must`). Rhosyn says Mabyn's name, or anybody if she isn't on the field; Nia and Mabyn can't be struck down | Rhosyn told Mabyn (7), Nia at the abbey (9), Fennimore and Dorrit (20) |
| 23 | the company behind the kitchens in the dark, sight of 4 | Thrale puts out one lamp a turn, always the nearest | Osric out by the kitchen or the stairs, on his own feet or carried, Tamsin alive. A lone Tamsin gets help (`aid`) | the king has been kept safe since he was four (18) |
| 24 | Roake beside the chair, who has come for Tamsin only (`quarry`) and shields whoever stands beside him | Veyne has eleven turns left, and that is all | Tamsin in front of the chair | the order in the desk (4, 18): the two pieces come together before he dies |
| 25 | everybody stands still but Tamsin, Osric, Rhosyn and Crane if they are there, and one who gets free alone: Nadira, or somebody instead of her (`held.or`) | the cold: two turns on one tile are free, then health, more each turn, never the last | everybody called back by the end of turn twelve, Edda last. A friend needs one word, others two; Osric can call anybody. Tamsin and Osric must live | Roake laid the cloth over the pole (24), rule 9 |
| 26 | half of the company on the square, the rest on turn 3 (`rest`) | nothing. Whoever guards a corner is up again after two turns | four people on four corners, anybody will do; Tamsin pulls. With fewer than four, helpers of the city hold corners (`aid`) | nobody hangs on the pole (25), rule 9 |

### Bosses: each asks for something else, none has a big pool of health
A hint before the battle, none during it, and a visible sign when something changes.
| No. | Who | What they do |
|---|---|---|
| 7 | Garrick (hunter), Captain Ulla Strand at the gate | He can be slowed by blocking the road, never beaten. She fights from behind a gate that opens every third turn |
| 8 | Commodore Pask, on a sloop | Out of reach at high water, aground at low |
| 9 | Justiciar Wenna Locke | Doesn't fight. Reads out a name each turn: that person is everybody's target |
| 10 | Provost Aldith Kerr, hexer | Stands in the light, strikes whoever stands in the dark |
| 11 | Captain Sorrel (may be left alone) | If he falls, everyone near him wakes, on nobody's side |
| 12 | Trent's sergeants, twins of a kind | Whoever is alone on a bank gets stronger by the turn |
| 13 | Brannoc, a hunter with dogs | Marks one person and follows the trail through forest |
| 14 | Three bell captains: First, Second, Third | Lance, magic, bow; each falls easily to what the other two are strong against |
| 15 | Purser Grool | Buys back his guards: throws gold, and foes nearby act twice. A thief can take his purse |
| 16 | Trent | Hits lords, not us. Leaves at half health |
| 17 | Garrick | Holds the gate, swaps lance and sword by who comes, gets a wall of two men back every other turn |
| 18 | Sir Alban Maule | Rushes the chair, never looks at anybody else |
| 19 | Crane | Comes on slowly over the whole field and stops whenever somebody of ours stands between her and those who run. Never pursues, and loses her command for it afterwards |
| 20 | Trent | Commands: each turn two of his people act a second time. Alone he is nothing |
| 21 | Pask again | Cuts planks |
| 22 | Captain Fennimore of Larkmoor, Sworn | Can't be beaten for good: Dorrit Birch, the baker of Larkmoor and Tolly's mother (met in 20), has to reach him |
| 23 | Chamberlain Thrale, hexer | Puts out lamps; is where the light went out last |
| 24 | Sir Anselm Roake | Takes the blows meant for the regent's guard; strongest while he stands next to one. Goes for Tamsin's banner and nobody else. Beaten, he still gets up in the scene afterwards |
| 25 | nobody | |
| 26 | The First Banner, a captain of cloth at each corner | Each corner plays back a word, as a danger on the ground that binds nobody: "Stand!" (whoever begins the turn there can't leave that turn), "Stop!" (whoever comes near has one step left), "Swear." (whoever ends a turn there alone turns their back on the others: no help from friends), "Stay with me" (hits nobody, heals the other three). Someone with an answer isn't touched by theirs (each corner has a list, see the table of the fallen in the story; the last on it is always there), and anybody else can hold it all the same. A captain comes back unless all four corners are held; then the pole has three turns bare |

## Side battles (all live)
Each belongs to one of the company, tells something about them, and gives a person or a weapon. Open until chapter 24, and never needed. If the person it belongs to has fallen, it stays closed (6, 8 and 13 can always be played).
They are played in any order, long after they opened: their scenes name no next place, no "tonight we leave", and no reason that a later chapter has settled, or have an `if won:…` for it. Nothing the story needs is told only here.
| Id | After | Name | Whose | Mission | Reward |
|---|---|---|---|---|---|
| s4 | 7 | Butter's Cliff | Signe | Open four pens before the poachers haul the gryphons off | Cliff Lance: light, strong against fliers |
| s5 | 9 | The Bird Who Flew | Finch, Linnet | Night: catch a thief before she is out of the town | **Wren**, rogue |
| s6 | 10 | The Witch of the Meres | Emeric | Marsh in fog: find her before the villagers do | **Ysmay**, hexer |
| s7 | 11 | Candles for Larkmoor | Hob | Escort a slow wagon past four ambushes | The Door: a shield worn as an item, turns arrows |
| s8 | 13 | The Last Page | Nadira | A hall of hired blades: take three pages of a contract that they throw to each other | **Idris**, mercenary |
| s9 | 14 | The Good Blanket | Corbin, Wystan | Horse thieves: ten riders make for a gap in the north, and no more than two may get away (goal `herd`) | Two lances, stronger side by side (`pair`) |
| s10 | 15 | The Marigold | Magnus | Turn a winch twelve times from two tiles until the ferry is up (goal `winch`) | Boat Hook: an axe that reaches two tiles |
| s11 | 16 | Dinner at Ferrers | Lucan | A cousin has taken the house: no more than two of the household may be struck down, and Lucan, Signe or a second person can send them home | Warden's Lance |
| s12 | 17 | Eleven People and a Cart | Garrick | Garrick tells it by the fire, and it is played as he tells it, twenty years ago: his old company of eleven (Rosamund, he, nine others, made up for this battle) against forty on a hill, with things to roll down it. Nobody of ours can be lost in a story. The sword is dug out afterwards, today | Rosamund's sword, for Tamsin |
| s13 | 18 | Thimble's Wing | Rhosyn | All fliers: talk down four of her old wing among the others | Wing Lance; each one saved comes to chapter 22. Mabyn isn't among them: she is met at the bridges by everybody |
| s14 | 20 | The Goose | Edda | Larkmoor sank its bell in the pond before Trent came, and needs it back. The goose lives there now, and is a boss | Poacher's Bow, three tiles |
| s15 | 21 | The Burning College | Emeric, Ambrose | Carry at least four of six crates of books out of the fire, past thieves who only don't want to be seen | Two rare spells, and Hale's own page: why she made the law. Nothing in it is needed |

## Sir Percival's Tower
Percival is "too ill" for an oath and lives in a ruined tower behind Fairlawn, with everybody else who would rather not go to Calloway. They have nothing to do, so they fight each other for pie. He greets the company as strangers if side battle 2 wasn't played.
- All twelve floors are live (`src/story/tower.ts`). The first eight: only far weapons, no healing, the triangle turned round, one weapon each; nobody strikes back, the floor falls away from the edges, one's own doubles, everybody may attack the host once; the last four: every blow lands, blows do half the damage beside a friend, the triangle counts three times, and two at a time come up the stairs. Whatever is taken up is given back unused.
- Twelve small floors (6 people, 10 foes, about 10 minutes): 1 to 4 open after chapter 9, 5 to 8 after 15 (and side battle 2, so that he is never met as a stranger after he has come along), 9 to 12 after 21. Blunted weapons (`friendly`): nobody is lost, in Classic either.
- Each floor has a rule of its own, on a sign at the door: only bows and magic; no healing; the triangle turned round; everybody has one weapon; the floor falls away; fight your own copies; and so on.
- A prize once per floor (crests, rings, rare weapons), experience every time. A floor can be fought again as often as one likes, so that people who fell behind can catch up. No battle of the story is tuned for it.
- Floor 8 is Percival himself: **he joins** (`host` on the field, `percival` in the company). It can be fought again while he is with the company, and he is up there and not among the six; once he has fallen for good nobody waits up there any more. Floor 12 has the best of the tower, two at a time.
- Whoever has been met in the tower stands in the crowd of chapter 22.

## Company: 24 at the end
| Who | Class | Level | Comes |
|---|---|---|---|
| Rhosyn Dacre | wyvern rider | 11 | 7, by talking to Signe or Tamsin; by herself afterwards if nobody did |
| Mother Perpetua | bishop | 1 (second class) | 9 |
| Tolly Birch | soldier | 4, grows best of all | 11 |
| Jory Larke | piper (**new class**: lets somebody act again; doesn't fight) | 8 | 12 |
| Ambrose Pell | monk | 12 | 15 |
| Dame Ottilie Brandt | general | 4 | 16, if spoken to; else after the battle |
| Garrick | paladin | 8 | 17 again. His old self was not kept when he left, so he returns by a new row; friendships are still in the save. If he fell before or in chapter 4 in Classic (`hurt:garrick`) he comes back in scenes only: the oath kept him going on a leg that was done for (said in 4, 6 and 7) |
| Isaura Crane | general | 9 | 20, by talking to Tamsin after she has taken her stand anyway, if one of two is true: at most three sleepers struck down in 11 (counted on the screen; she names the number), or at most three of Larkmoor's garrison killed in 20 (the goal says that they can be woken). If neither, she fights as an ally in 20 and 22 and goes her own way |
| Wren, Ysmay, Idris, Percival | rogue, hexer, mercenary, champion | 13, 13, 14, second class 6 | s5, s6, s8, tower 8 |

Nobody of the story can be missed. Those of the side battles can.
**Friends**: every newcomer gets three pairs, and every pair so far has its talks up to the third. New ones: Rhosyn with Signe, Tamsin, Hob. Perpetua with Linnet, Garrick, Magnus. Tolly with Hob, Edda, Finch. Jory with Magnus, Corbin, Ysmay. Ambrose with Emeric, Linnet, Tolly. Ottilie with Lucan, Garrick, Percival. Crane with Garrick, Tamsin, Rhosyn. Wren with Finch, Linnet, Idris. Idris with Nadira, Wystan, Wren. Ysmay with Emeric, Nadira, Jory. Percival with Corbin, Ottilie, Hob.
A living friend makes chapter 25 quicker for somebody, and is never needed: Osric wakes whoever has none.

## Growth
- About half a level per foe: who fights often is at 9 or 10 after chapter 6, promoted (level 10 or more) between chapters 9 and 14. From then on they learn at two fifths of the pace (`SETTLED` in `battle.ts`), because nearly all foes are in their second class by then and pay a lot: about one level a chapter with the story alone, a little more with everything.
  The best eight on average, as `npx tsx tools/levels.ts` measures it (the check on GitHub runs it; ten more in the second class, 30 is the last level): before chapter 10 about 12 (13 to 15 with everything), before 14 about 13 (15), before 17 about 17 (22), before 20 about 20 (25), and at the end about 24 (28 to 29). The last level is for the very end and for whoever does everything; give the tool a line in `PLAN` with every part that is built, and slow things down again if they run ahead. Foes reach level 20 around chapter 20: after that they get better by `plus`, weapons and rules. Since the full review (2026-12-28) they also keep up with a company that is ahead (`rules/pace.ts`), or whoever plays everything meets nobody who can hurt them after chapter 14.
- Newcomers come a little under the average of the best eight.
- **Crests**: one a chapter from 7 to 16, two each in 19 and 22, and in shops from chapter 9 on: 14 by the way, enough for a whole company with the tower.
- **Tamsin** is made a banneret at the end of chapter 13 without a crest. If a player has used one on her before, she gets a Ring of Might instead.
- Weapons: steel to 9, rank B and strong-against weapons to 13, silver from 14, rank A with a rule of their own from 18 (from side battles and the tower), one famous weapon for each kind by 24. Foes are in their second class one by one from 12, all captains from 14, half of everybody from 20.
- Gold: 3,000 to 6,000 a chapter, so that arming twelve people is possible and buying everything isn't.

## The country
The map of the world has its western half since chapter 9 (18 columns; saves keep the name of a place and not its position; `way` in `atlas.ts` has the pass at a fixed tile). Roads, river, fen and capital are drawn; the places come with their battles, at about:
Drowned Tomb (24,14, live), the Meres (10,13, live), West Road (16,16, live), Bee Hollow (17,28, live, side battle 7), Two Banks (14,19, live), Shepherds' Hill (12,22, live), Penny Cross (9,28, live, side battle 8), Fenwick with the bells (13,11), towpath (9,18), Kingsmoot (20,14), Harrow Field (17,9), the wide water of the Ash (8,19), Calloway on its island (4,18).
Old places are visited again: the Old Watch (17), Pomfret's Keep (18), Larkmoor (20). A place then needs more than one battle, which `PLACES` can't do yet.
Shops stay open. The year goes on: June, July (9, 10), August (11 to 13), September (14 to 16), October (17 to 20), November (21 to 23), first snow (24).

## Rules that had to be built (all done)
In `src/rules/`, pure and tested like the others, each shown on the map and in the forecast where it changes one:
1. More than one place or goal at once, goals about allies (reach, protect, escape one by one), turn limits, a goal that counts (7, 8, 9, 14, 16, 20, 22). `Goal` today knows rout, seize, boss, hold and escape by the leader.
2. Ground that changes by the turn or by a lever, shown a turn ahead (8, 10, 15, 21, 24).
3. People who walk by themselves with a place to go to; a third side that fights nobody (8, 16, 19, 22).
4. Done: dark and fog, sentries' view.
5. Done: two groups (12), people who are away for a time with everything they have (`parts`, `returns`; 13).
6. Setting somebody free by name (11, 15, 17, 22), standing still and being called (25), acting again (Jory, done), barricades before a battle (9), several battles at one place (17, 18, 20).
7. The tower: done.
A battle kept in the middle by an older version must open after each of these: a default for every new field, a kept game per part in `tests/save.test.ts`.

## Order of building
Each part is put live once it passes its checks, with side battles and friends' talks of the same part. Feedback from Daniel's play goes before the next part.
| Part | Contents | New rules |
|---|---|---|
| A | 7, 8, 9, s4, s5, tower 1 to 4, the wider map | 1, 2, 3, part of 6 and 4, 7 |
| B | 10 to 13, s6 to s8 | 4, 5, Jory, setting free |
| C (built) | 14 to 17, s9 to s11, tower 5 to 8 | bells, boats, lords, runners, a winch, a household |
| D (built) | 18 to 20, s12 to s14 | one life to guard, a line that breaks, a general who only halts, orders, torches, logs, a tale with people of its own, somebody who dives |
| E (built) | 21 to 26, s15, tower 9 to 12, the pages after the end | decks, people who look for each other, a guest who has to get out, a race, standing still and being called, the cold, four corners |

## What Daniel's play has taught so far
- Two marks on one tile: show both. What is used up must look used up. If something seems impossible, look at the screen and not only at the rules (fords).
- A first chapter that can't be saved everywhere is fine if nobody promises it.
- Bosses: variety and not health, a clue before and nothing during the battle (from the other games).
- An unwanted "wait" is easily tapped: every rule with one chance only (tide, planks, the race in 24) has to survive a mistake, by going back to the start of the turn or by enough room.
- Daniel knows how many chapters there are and what kinds of missions, and nothing else. Names of chapters, bosses and newcomers stay out of messages.
