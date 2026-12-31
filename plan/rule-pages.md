# The 20 personal rules, exactly

This is step 3 of [the plan for personal rules](personal-rules-and-crests.md): what each rule means in every situation, before anybody writes code. "I" is Opus, who wrote this. No plot and no names.

The cards are what a player reads, **and the words on them stand here and nowhere else.** Every other plan only says in short what a rule is about. Everything else here is for whoever builds and tests the rules. Numbers for walking and ground are Banneret's.

## What holds for all of them

**Words**

- **Next to** means the four tiles that share a side. **Two tiles away** is counted like the reach of a weapon, so it includes the tiles next to somebody. Walls don't matter for either, just as staves reach through walls today.
- **A step** is what walking costs: a road takes one, a forest two on foot and three on a horse. Wherever a rule gives extra steps, the ground costs what it always costs.
- **A friend** is everybody who isn't a foe: the company, guests, and people of nobody's side. (For somebody of ours. In the two places where foes have rules there are no people of nobody's side, so nobody is a friend of both.) A rule only reaches friends who stand on the field and can be seen, not somebody who is carried, has left or has fallen. Somebody asleep can be helped, but helps nobody.
- **To attack** is to begin a fight with a foe. Breaking a door or a barricade isn't an attack, and neither is stealing.
- **To help** is to give health back or cure somebody with a staff, to pick somebody up or to put somebody down. Other staves, talking, trading things and opening something aren't helping, or somebody could do it every turn for the extra steps.
- **A deed** is anything somebody can do once a turn: attack, help, open, visit, talk, drink and so on. Where a card says "and then still attack or help" (5 and 8), any deed is allowed. Only a second swap, or picking up and putting down in the same turn, isn't.
- **The holder** is the person who has the rule.
- **Friend, foe and turn go by the holder's side.** "The foes' turn" is the turn of the other side, "a foe" somebody of the other side. In nearly every battle only the company has rules, so the pages below are written from its side. No code may ask "is this the player's side?" or "is it the enemy phase?" to decide whether a rule counts.

**When a rule counts**

1. Whether a rule applies to a fight is settled when the fight begins, from where everybody stands then, and stays that way until the fight is over. In a forecast, the attacker stands on the tile they would attack from.
2. A holder who is carried, asleep or out of the battle has no rule, and nobody gets help from them.
3. What is used up is kept in the battle itself and never on the person, or turn 3 of one battle is taken for turn 3 of the next. (The test battles keep it on the person and wipe it when a battle ends.) *Test:* a rule is used up on turn 3, and it is there again on turn 3 of the next battle. Going back a turn brings it back, and closing the game doesn't.
4. A forecast, the danger tiles and "What can hit me here?" never use anything up.
5. Foes choose their targets by the same forecast as the player, with all rules in it. They get no extra cunning: they don't send the weakest attacker first to use up rule 18.

**Damage, always in this order**

1. Can this weapon hurt this person at all? If something in the battle says no, it stays 0 and nothing below is asked.
2. The weapon, the strength, the triangle (rule 14), the defense and the ground (rule 16). Never below 0.
3. A third more (rule 17), rounded down.
4. Reductions, and only the strongest of them, rounded up once: half (rule 18), a quarter less (rule 12), or whatever the battle itself brings along.
5. A critical hit makes three times of what is left.
6. If the battle itself sets a limit, it counts now: a blow that can't strike the person down, or a leader who loses only a part of their health in one fight.
7. Only if the blow would still strike them down, rule 20 is asked.

Forecast, fight, danger numbers and the foes' choice go through the same seven steps.

**Speed** is always the speed that counts in a fight, after the weight of the weapon and with somebody on the shoulders.

Every blow is worked out by itself. So two blows of 9 that are halved do 5 and 5.

**Extra steps** (rules 2, 3 and 4)

- They come after a deed that was really done, once a turn, and they are up to two, no matter how far the holder has walked.
- Whoever rides uses the longer of the two: these two steps, or what is left of their own.
- With them the holder can only walk. No second deed, no swap, no leaving through an exit. The one exception is the crest of rule 4.
- "Extra steps" need somebody who still stands. Whoever falls in the fight they began doesn't walk.

**If anybody ever lets others act again,** what a personal rule gives on top (extra steps, a swap, picking up or putting down) doesn't come back in that turn. "Nobody gets a second turn" is about personal rules only and doesn't forbid such a class.

**On the screen**

- The card shows the rule in one sentence and, below it, what the crest adds, gray until there is a crest.
- A small sign stands beside the health of a holder whose rule can be used up (5, 8, 18, 19, 20). It is hollow when it is used up.
- A forecast names every personal rule that changes it, in a few words: "Halved: first attack". It names no others.
- When a holder of 6, 9, 10, 11, 12, 13 or 16 is chosen, the tiles or foes their rule reaches are marked.

**"What can hit me here?"**

1. It adds up every foe who could strike here in its next turn, each with the strongest attack it really has: from a tile it can stand on, with a weapon that reaches from there, and with no more blows than the weapon has left. Every blow lands and none is critical. Whoever acts twice counts twice.
2. **What protects somebody counts only as long as it can't fall.** That is one principle for everything of ours: a friend who stands in the way, a holder of 6 who stops foes, a holder of 12 beside you, and friends whose friendship makes you harder to hurt. If this same count says that they could fall in this turn, the number is worked out as if they weren't there, and that is asked again until nothing changes. A foe doesn't use a gap that only it could have made, unless it acts twice. When it is asked whether somebody of ours could fall, a foe with any chance of a critical hit counts three times: the sign for critical hits is about foes who can strike *you*, and nobody would see that one of them can open the way.
3. **The ground is taken as it will be when the foes move,** not as it is while you think: what the game shows beforehand (water, a floor that goes, a gate whose plate somebody is about to leave) has happened by then.
4. So it is a bound: often more than what happens, never less. The foes' pink tiles show the ways as they are now, so somebody can stand on a tile without pink and still have a number.
5. **Foes who have rules** walk with them, so 1, 2 and 9 are in their tiles already. What has to be used on purpose (5, 7, 8, or letting somebody act again) the game's side never uses.

*Test:* in fields put together by chance, with and without a wall with one gap in it, the foes' turn is really played, and nobody ever loses more than the number said. The tiles come from the game, never from the test. (`trials/` has points 1, 2 and 5; the critical hits in 2 and the ground in 3 come with the real game, each with a field on which it decides.)

*What was found last (Jarvis and Fable, 2026-12-30), a test each when the number is built for the real game, or a sentence that the thing isn't taken over from Banneret:*
- Whatever makes a foe stronger at the beginning of its turn is in the number already (in Banneret: the one who is left of two who always fought together).
- A floor on which standing beside a friend halves a blow, together with a weapon that is stronger beside its other half: both are tried, alone and side by side, and the worse one counts.
- Who moves first among the foes is asked of the one function that also moves them (`inOrder`), since whoever goes first leaves a tile.

*What the number doesn't know (Fable, 2026-12-31), and the words beside it say:* it is about the field **as it stands now**. An attack that still comes from this tile can bring more foes: whoever falls leaves room for the next one, and somebody who doesn't want to fight does once they are hit. In the opening's battles that made it higher after 1 attack in 20. Only what the attack does to the weapon in hand is in it. If the number is ever shown on the page where an attack is chosen (ask Daniel after the opening), it has to be worked out there for that very attack: with the foe fallen and not fallen, and roused. An attack that isn't chosen yet doesn't belong into the line: "No foe can hit this tile" beside people who don't want to fight is worth knowing.

## Words that changed

Nine cards say it more exactly now. The rules behind them are the ones that were agreed.

| # | Before | Now | Why |
| --- | --- | --- | --- |
| 1, crest | Fords and marshes, too | So does all other ground they can walk on | Sand, fields and deep snow slow people down as well. A list would never be complete |
| 2, 3, 4 | Two tiles | Two steps | A forest should cost here what it always costs |
| 5 | May trade places | May swap places | "Trade" is already the button for handing things over. The test battle said "swap" |
| 9 | A foe they hit … | When they attack and hit a foe, … | If they hit it while striking back, "its next turn" would be a long way off |
| 10 | Foes who fight hand to hand | Foes with a sword, a lance or an axe | Some axes and lances can be thrown |
| 14, crest | Whichever of their weapons is best | A weapon that beats the attacker's, if they carry one | "Best" could mean anything |
| 16 | A forest or fort | The ground | A hill protects exactly like a forest. Nobody would guess that it is left out |

## Moving and ground

### 1. Forests and hills cost only one step

**Crest:** So does all other ground they can walk on.

- **Counts:** for every step, also extra steps and riding on. The danger tiles know it.
- **Doesn't count:** ground the holder can't enter at all stays shut. Somebody the holder carries comes along at the holder's price. The ground still protects as always.
- **You see:** more blue tiles.
- **From the test battle (December 30, 2026):** it was hardly used, because the forest stood only along the edges. It needs levels where forest or hills lie on a way worth taking.
- **Example 1:** a rider with 7 steps crosses two forest tiles. That takes 6, and 1 is left. With the rule it takes 2, and 5 are left.
- **Example 2:** somebody on foot with 5 steps crosses two tiles of a ford. That takes 4, and 1 is left. With the crest 3 are left.
- **Mountains keep their price** without the crest, on the screen as in the words: the card says forests and hills. (The test battles counted them as hills until December 30, 2026.) With the crest they cost one step like all other ground the holder can walk on.
- **Test first:** with the crest, somebody on foot who gets onto mountains for one step, with a bow.

### 2. Walks past foes as if they weren't there

**Crest:** May walk up to two steps after attacking.

- **Counts:** walking and extra steps. The walk has to end on a free tile.
- **Doesn't count:** guards who watch certain tiles still notice the holder if the walk ends on one. Doors, walls and barricades stay shut.
- **In fog:** a foe nobody had seen doesn't stop the holder either. Whoever is in the light at the end of the walk is seen, as after any walk, and only then the walk can't be taken back. If the unseen foe stands on the last tile, the walk ends on the last free tile of the way that was walked, or where it began if there is none.
- **You see:** blue tiles behind the foes.
- **Example 1:** two foes close a bridge that is two tiles wide. The holder ends the walk behind them, if there are enough steps for it.
- **Example 2:** with the crest, after attacking: two tiles of road, or one of forest.
- **Test first:** every goal that is won by reaching a tile.

### 3. May walk up to two steps after helping somebody

**Crest:** Their staves reach one tile farther.

- **Counts:** a staff that gives somebody else health back or cures them, picking up, putting down.
- **Doesn't count:** drinking something oneself, trading things, talking.
- **The crest** holds for every staff, whatever its reach. Only the far end moves, by one.
- **You see:** after the deed the blue tiles again. "Wait" ends it.
- **Example 1:** the holder walks 5, heals somebody and walks 2 back, out of reach.
- **Example 2:** a holder on a horse who has 4 steps left after healing rides 4, not 6.

### 4. May walk up to two steps after beating a foe in their own turn

**Crest:** May then still open a chest or a door, or visit a house.

- **Counts:** the foe falls or gives up in a fight the holder began.
- **Doesn't count:** a foe who falls to somebody else, or to the holder while they strike back in the foes' turn.
- **The crest** is the only deed that is possible after extra steps. Key or lockpick are needed as always. It also works without walking. After it the turn is over.
- **You see:** the blue tiles again, with a gold mark on what could be opened.
- **Example 1:** beat the guard, walk one step, stand on the chest. The key turns next turn.
- **Example 2:** with the crest, the chest is open in the same turn.

### 5. May swap places with a friend next to them, and then still attack or help

**Crest:** With a friend up to two tiles away.

- **When:** once a turn, after the holder's walk and before their deed. It costs no steps. After it the holder can't walk any more, except by riding on after a deed.
- **It can be taken back,** together with the walk, until the holder has done their deed or waits. As always, that ends when the walk or the swap has shown somebody new. The friend's turn comes after the holder's is over.
- **With whom:** friends who stand on the field, finished or not, also the lead and guests. Whoever is being carried comes along with the person who carries them.
- **Not with:** foes, people who have to stay where they are, and anybody who couldn't end a walk on the holder's tile, or on whose tile the holder couldn't end one.
- **The crest** needs an open way of two tiles between them that both could walk, whatever it costs. A friend may stand on it, a foe may not. So nobody is swapped through a wall, a door or a line of foes.
- **Both move at the same moment.** Who is seen and who helps whom follows at once. Whatever can't be undone, such as reaching a goal or a scene, happens only when the holder has done their deed or waits. That is the same for rule 8.
- **The friend** keeps what they had: whoever hasn't acted still can, with all steps, from the new tile. Whoever has finished stays finished.
- **Goals:** a swap is like a walk. Whoever is brought onto a tile that counts by standing there counts. Whoever has to do something there needs a deed of their own.
- **Example 1:** the holder walks up to a hurt friend in the front row, swaps places and attacks the foe in front of them.
- **Example 2:** a friend with 5 steps is swapped forward first and then walks. On a road they get 6 tiles far, with the crest 7.
- **Test first:** what a friend gains is never more than two tiles a turn, since there is one holder and one swap. On slow ground two tiles can be worth up to 6 steps on foot or on a horse, so the tool for the earliest turn needs such a map.

### 6. Foes who walk or ride must stop when they come next to them

**Crest:** Foes who fly, too.

- **Counts:** a foe's walk ends on the first of the four tiles it enters. It may still attack from there. What is left of its steps is gone for this turn, also for riding on after an attack. So entering one of the four tiles costs all steps that are left.
- **If one of its own stands there,** it can't enter that tile, because it couldn't end its walk on it.
- **Only once in a row:** a foe that was stopped by the holder walks past them freely in the whole of its next turn, also from one of the four tiles to another. A sign beside the foe shows it. After that turn it can be stopped again. So nobody who runs can be held forever.
- **Doesn't count:** a foe who begins its turn on one of the four tiles may leave. If its way leads onto another of the four, it stops there, unless it was stopped the turn before.
- **Foes plan with it.** They look for a way around, and their danger tiles are the ones they can really reach. "What can hit me here?" counts on the stop only if the holder couldn't fall in this turn (see above).
- **People of nobody's side** walk past.
- **You see:** the four tiles are marked while the holder is chosen, and the foes' pink tiles shrink at once.
- **Example 1:** in a passage two tiles wide, the holder stands on one side. Whoever wants to pass on the other side stops beside them.
- **Example 2:** somebody who runs away has to pass the holder. They stop, and next turn they run on.
- **Test first:** passages two tiles wide, and foes who all wait in a row because no way is left.
- **On paper** it changes next to nothing where nobody plays for it (1.98 people down in a battle instead of 2.07). Its worth is in passages and against runners, so it needs maps for it.

## For the others

### 7. May give a friend next to them a healing drink from their own bag

**Crest:** Up to three tiles away.

- **Counts:** things that give health back when they are used, from the holder's bag. It takes one use of it and is the holder's deed.
- **Doesn't count:** anything that raises a number for good, cures something or lights the way.
- **For whom:** friends who are hurt. They keep their own deed.
- **Example 1:** a friend has 9 of 30 health. A Tonic gives 10, so 19.
- **Example 2:** with the crest, the friend stands three tiles away behind a wall. It works, like a staff.
- **Experience:** as much as for the smallest staff, and it brings the two closer like a staff does. Drinking something oneself still gives nothing. It takes the whole deed and costs a drink. In the tower drinks come back afterwards, so giving drinks on the same floor again and again is measured together with healing by staff.
- **If it wouldn't do anything,** it can't be chosen, and nothing is used up. That is so for somebody unhurt and wherever nobody can be healed.

### 8. May pick somebody up or put somebody down, and then still attack or help

**Crest:** They keep their full skill and speed while carrying.

- **When:** once a turn, after the walk and before the deed. Up or down, not both. After it the holder can't walk any more, except by riding on after a deed.
- **It can be taken back** like a swap (rule 5), until the holder has done their deed or waits. Whatever putting somebody down brings about happens only then: they have finished, and on an exit they leave.
- **Who can be carried** is decided as always: on foot only people who are lighter than the holder, on a horse or in the air nearly everybody, and the lead never. So the rule belongs to a rider or to somebody heavy. The matching has to check that the holder can carry at least half of the company: a table of everybody's build and weight, in both classes, is made before the first class gets its numbers, and a test reads it.
- **Whoever is put down** has finished their turn.
- **Without the crest** skill and speed are halved while carrying, as for everybody. That already counts in the fight that follows picking somebody up. After putting somebody down they are whole again.
- **Example 1:** the holder has 14 skill and 12 speed. They pick up somebody hurt and attack with 7 and 6.
- **Example 2:** with the crest they attack with 14 and 12.

### 9. When they attack and hit a foe, it walks only half as far in its next turn

**Crest:** Until then, that foe can't strike twice for being faster.

- **Counts:** one blow that lands and does damage is enough.
- **How far:** half of the steps it has in full, rounded down, at least 1. Somebody who can't walk at all still can't. It holds until the next foes' turn is over. Two hits don't add up, but a hit in your next turn begins it anew.
- **Doesn't count:** hits while striking back. Whoever never walks doesn't care.
- **The crest** begins with the next fight, not in the one that is going on. It holds for everybody the foe fights with.
- **You see:** a sign beside the foe, and its danger tiles shrink as soon as the hit has landed. The forecast says it beforehand.
- **Example 1:** a foe on foot with 5 steps walks 2. A rider with 7 rides 3.
- **Example 2:** a foe with 15 speed attacks somebody with 10. With the crest it strikes once.
- **For whom:** somebody with a bow, magic or a horse. A foe in the front row already stands beside somebody, and half its steps are enough to strike again. On paper the rule was worth nothing there (2.08 people down in a battle instead of 2.07).
- **Test first:** battles in which somebody must not get away.

### 10. Foes with a sword, a lance or an axe go for them first, if they can reach them

**Crest:** Foes with bows and magic, too.

- **Counts:** a foe who could attack the holder this turn, with a chance to hit and with damage. It picks the best tile and weapon against the holder, as it would against anybody.
- **Doesn't count:** leaders, foes with orders of their own (whoever came to plunder, to burn, to heal, to run or for a certain person), and foes who couldn't do the holder any damage. A foe who stands and waits until somebody is in reach still waits.
- **Which kind of foe** goes by the weapon it could use on the holder. Whoever can use both a sword and magic counts as one with a sword.
- **You see:** a sign over every foe who would come if nothing changes.
- **It is no promise for the others.** The way can be blocked by another foe, or the holder can fall. So the danger tiles and "What can hit me here?" still count every foe for everybody.
- **Example 1:** a foe could do 12 damage to somebody with a bow, or 4 to the holder. It goes for the holder.
- **Example 2:** the same foe couldn't hurt the holder at all. It goes for the person with the bow.
- **Test first:** a tough holder on a fort in every battle. If that is too much, it holds only for foes who begin their turn within three tiles of the holder. That can be drawn as a ring.
- **On paper** it is the strongest rule for one person so far: 1.81 people down in a battle instead of 2.07, and 1.65 with the crest. That is about as much as a crest's better numbers, and without a fort or a healer. So it is likely to need the ring.

### 11. Friends who begin the turn next to them get back a tenth of their health

**Crest:** Also friends two tiles away.

- **When:** at the start of the company's turn. First whoever wakes up this turn is awake, then everybody is healed at the same moment, by where they stand. People of nobody's side get it at the start of their own turn.
- **How much:** a tenth of the full health, rounded up. If a fort would give more, that counts instead. Never both.
- **Doesn't count:** the holder, whoever is carried, and places where nobody can be healed.
- **Example 1:** somebody with 34 health in full gets 4.
- **Example 2:** the same person on a fort gets 6 from the fort, and not 10.
- **Test first:** companies that stand still for some turns to heal. Every battle has something that arrives or runs out, and it has to cost more than this gives.

### 12. Friends next to them take a quarter less damage

**Crest:** Also friends two tiles away.

- **Counts:** every blow in a fight, no matter who began it and whose turn it is.
- **Doesn't count:** the holder, and damage outside a fight.
- **You see:** "A quarter less" in the forecast.
- **"What can hit me here?"** takes the quarter off only if the holder would survive everything that can hit them where they stand: every foe who could reach the holder, each with its strongest attack, by the same careful count. Otherwise the holder could fall first, and the later attacks would come in full. Then the full number is shown.
- **Example 1:** 13 becomes 10. Two blows of 13 become 20 instead of 26.
- **Example 2:** a friend attacks from a tile next to the holder. What strikes back at them does a quarter less. From one tile farther it doesn't.
- **Test first:** the crest reaches 12 tiles, so it could cover nearly everybody.

### 13. Their blows always land on a foe with less than half its health

**Crest:** The same for friends next to them.

- **Counts:** also when they strike back. Less than half is less, not exactly half, when the fight begins.
- **Doesn't count:** a foe who falls below half in the middle of the fight. A critical hit stays a matter of luck.
- **You see:** 100% in the forecast, and a sign over the foes it counts for.
- **Example 1:** a foe has 28 health in full. With 13 left every blow lands. With 14 it doesn't.
- **Example 2:** the first blow brings the foe from 20 to 10. The second one can still miss.

## In the fight

### 14. The weapon triangle never counts against them, whoever attacks

**Crest:** When attacked, they answer with a weapon that beats the attacker's, if they carry one.

- **Counts:** the foe loses its advantage, and the holder loses their disadvantage. If the triangle is in the holder's favor, it stays.
- **The crest:** if the weapon in hand reaches the foe and already beats its weapon, it stays. Otherwise the first weapon in the bag that reaches and beats it is taken. It has to be one they can use right now, and it must not be worse than the weapon in hand: on average they do at least as much damage in the fight and take no more. Damage, chance to hit and number of blows all count, exactly as the forecast shows them. What beats what is asked as it is in this battle, before the first half of the rule takes anything away. If there is no such weapon, everything is as without the crest. After the fight the bag is in its old order, without what has broken.
- **For whom:** bows have no part in the triangle, so the rule does nothing for an archer. The crest needs somebody who can use two kinds of weapon.
- **You decide with the order in the bag** which weapon is worn down first.
- **You see:** the weapon they would answer with, in the forecast and in "What can hit me here?".
- **Example 1:** the holder has a sword, the foe a lance. The foe would do 10 damage at 80%, the holder 8 at 60%. With the rule it is 9 at 65%, and 9 at 75%.
- **Example 2:** with the crest and an axe in the bag, the holder answers with the axe.

### 15. Nobody strikes them twice for being faster

**Crest:** They need only half the usual lead in speed to strike twice.

- **Counts:** in both turns. The usual lead is 4, so with the crest it is 2.
- **Doesn't count:** weapons that always strike twice still do.
- **Example 1:** the holder has 11 speed, the foe 16. The foe strikes once.
- **Example 2:** the holder has 14 speed, the foe 12. With the crest the holder strikes twice.

### 16. When they attack, the ground doesn't protect the foe

**Crest:** The same for friends next to them.

- **Counts:** what the foe's tile adds to its defense and takes from the chance to hit it, whatever the tile is.
- **Doesn't count:** when the holder is attacked. A fort still heals the foe. The holder's own tile protects them as always.
- **The crest** counts for a friend who attacks from a tile next to the holder.
- **Example 1:** a foe on a fort: 9 damage at 65%. With the rule 11 at 85%.
- **Example 2:** a foe on a throne: 8 at 50%. With the rule 11 at 80%.
- **Foes who fly** get nothing from the ground, so nothing changes.
- **Test first:** leaders on a throne or a gate. See the bar for leaders below.

### 17. When they attack a foe who isn't hurt yet, they do a third more damage

**Crest:** That foe can't strike twice for being faster in this fight.

- **Counts:** all of the holder's blows in this fight. Full health when the fight begins decides.
- **Doesn't count:** when the holder is attacked.
- **Example 1:** 12 becomes 16, and 7 becomes 9.
- **Example 2:** the holder strikes twice for 12. Both do 16, although the foe is hurt by the second.
- **Test first:** weapons that strike twice, against leaders.

### 18. The first foe who attacks them in each foes' turn does half the damage

**Crest:** That foe can't strike twice for being faster in this fight.

- **Counts:** all blows of that foe in that fight, each rounded up.
- **Used up** by the first attack that could do damage before it is halved and has any chance to hit, also if it misses, and also if something else halves it already (then it does nothing more, see the seven steps). Any other attack doesn't use it up: one that is stopped by the armor or by something in the battle, or that can't hit. So "does it use up the rule?" and "does the rule halve it?" are two questions. It is back when the next foes' turn begins.
- **You see:** the sign beside the holder, hollow after the first attack.
- **"What can hit me here?"** counts the worst case, in which the attack is halved that loses the least by it, blow by blow. An attack that would do 1 loses nothing. With the crest, the second blow that this foe loses counts as well. Each foe is asked twice for its worst: as the first attacker, with this rule, and as a later one, without it. The best tile and weapon can differ between the two. The number is the worst of all choices of who comes first.
- **Example 1:** a foe strikes twice for 9. That makes 5 and 5.
- **Example 2:** three foes would do 14, 10 and 8. The number on the screen is 14 + 10 + 4 = 28.
- **What the number means:** every foe who could come does come, every blow lands and none is critical. What it could be with critical hits stands right under it as a second number (after an outside review: the first one alone read like a promise), and the frame turns yellow where only a critical hit could be enough. It never leaves out a foe because there seem to be too few tiles to strike from: whoever falls to a blow back frees the tile for the next one. The screen has to say that, for everybody and not only here.
- **For a holder on the foes' side** it is the first attack of ours in our turn. The sign stands beside them, and the forecast says "Halved: first attack."

### 19. Once in each foes' turn they strike first when attacked

**Crest:** Every time.

- **Counts:** the holder's first blow moves to the front. It isn't an additional one. After that the fight goes on in the usual order.
- **Used up** by the first attack they can strike back at, also if their blow misses. An attack from out of reach doesn't use it up.
- **Doesn't count:** without a weapon that reaches the foe.
- **A weapon that always strikes twice** strikes once first, and the second time at its usual place.
- **Example 1:** the foe has 8 health, the holder does 9. If that first blow lands, the foe never strikes.
- **Example 2:** a foe with a bow attacks from two tiles, and the holder has a sword. The foe strikes as always, and the rule is still there for the next one.

### 20. Once in a battle, a blow that would strike them down leaves them with 1 health

**Crest:** That fight ends there.

- **Counts:** in both turns, for blows in a fight. It also holds if they have only 1 health.
- **Doesn't count:** damage outside a fight.
- **Without the crest** the fight goes on, and a second blow can strike them down.
- **The blow itself is an ordinary one.** It counts with the health it really took: with 7 health that is 6, also for a weapon that heals the one who strikes. The weapon wears, and nobody has fallen.
- **The crest** ends the fight for both sides after this blow, also for the holder's own next one. If the blow misses, the fight goes on and nothing is used up.
- **You see:** the forecast says "Would leave 1 health", and the sign is hollow for the rest of the battle once it is used.
- **"What can hit me here?"** shows the full sum and doesn't take the rule off (nor does it leave out whoever would come after the crest has ended a fight), since a second attack would come through.
- **Example 1:** the holder has 7 health and is struck for 12. They have 1.
- **Example 2:** the same foe strikes twice. Without the crest the second blow strikes them down.

### Spares

- **S1. When they attack without having walked, their bow reaches one tile farther. Crest:** also after up to two steps. Being carried, swapped or put down counts as having walked. Striking back has the usual reach. The danger they are in doesn't change, so a spare for the back row only.
- **S2. Once in each foes' turn they can strike back at a foe one tile beyond the far end of their weapon's reach. Crest:** every time. Used up like rule 19. If the weapon reaches anyway, it isn't used up.

The plan had no crest for the spares. These two are my suggestion.

## Where they meet

Nobody has two rules, and in nearly every battle foes have none. So two rules meet only if one holder stands near another, or if both had something to do with the same foe. The exceptions stand under "When both sides have rules."

### Help from somebody nearby, for somebody with a rule of their own

| Helper | Meets | What happens |
| --- | --- | --- |
| 12 (a quarter less) | 18 (half) | Only the half counts, as long as the holder of 12 stands. The other attacks are a quarter less. With 14, 10 and 8 the worst case is 11 + 8 + 4 = 23 |
| 12 | 20 | First a quarter off, then it is asked whether the blow would strike them down |
| 13, crest (always lands) | 17 | They never meet: a foe is either unhurt or below half |
| 13, crest | 19 | The first strike lands for certain |
| 16, crest (no ground) | 17 | First the ground goes, then a third more: 9, then 11, then 14 |
| 16, crest | 14 | Both count. They have nothing to do with each other |
| 11 (a tenth) | 20 | Somebody left with 1 health gets a tenth like everybody |
| 5 (swapping) | 6 | A swap isn't a foe's walk. Foes who are next to the holder of 6 afterwards may leave |
| 5 | S1 | Whoever was swapped has walked |
| 5 | 11, 12, 13, 16 | What counts is where everybody stands afterwards, so swapping first and attacking then can pay |
| 8 (carrying) | any helper | Whoever is carried helps nobody. Once put down they help again at once |
| 9, crest | 15, 17, 18 | All say that a foe can't strike twice. It counts once |
| 11, 12 | 10 | Whoever draws the foes also gets help. This is the strongest pair I found, so it is tested together, on a fort |
| 6 | 9 | A foe that is slowed also has to stop. It gets half its steps or as far as the holder of 6, whichever ends first |
| 6 | 10 | A foe who goes for the holder of 10 and passes the holder of 6 stops there. If it can't reach the one it wanted, it chooses again among those it can reach |

I found no other pair that touches the same thing.

### When both sides have rules

Only on one late floor of the tower and in the extra battles from the other side. Every rule works for its holder's side, exactly as on its page. These are the pairs in which that isn't clear by itself:

| One side | The other side | What happens |
| --- | --- | --- |
| 10 (go for them first) | people led by the player | Nothing. The rule tells the game's own people whom to go for, and never the player. The card is gray there and says so |
| 10 | who has to do something else | It is a wish and no order: what the battle tells somebody to do comes first (walk to a tile, go for one person, stay at a gate), then what they are allowed to strike at all, and only among those the holder |
| 10 | two holders, equally good to reach | The nearer one, and if they are equally near, the one who stands first in the list. "Foe" goes by the holder: where there are three sides, only people who may strike the holder are drawn |
| 6 (must stop) | people led by the player | The walk ends on the first of the four tiles, as for a foe. The blue tiles show it before the first step, and "stopped once in a row" counts for them, too |
| 6 | 2 (walks past foes) | 2 wins: whoever isn't there can't be stopped by anybody |
| 6 | 5 (swapping) | A swap isn't a walk, on either side |
| 6 | 3, 4 (two extra steps) | What a stop takes away is the rest of the walk. The two steps come after a deed and are there in full, but they end at once on the next of the four tiles, unless this foe has just been stopped ("once in a row") |
| 18 (first attack halved) | 17 (a third more) | First the third, then the half, in the order of the seven steps |
| 18 | 12, on the attacked side | Only the half, as always |
| 19 (strikes first) | 19 | It only counts for whoever is attacked. So the attacked one strikes first, and the attacker's own 19 has nothing to do |
| 19 | 14, crest (answers with a better weapon) | The weapon is chosen first, then who begins |
| 14 | 14 | Losing an advantage comes before keeping one. So between two holders the triangle counts for neither of them |
| 14, crest | 14 | The better weapon is looked for as on its page, before either 14 takes anything away. The attacker's 14 then cancels the advantage, so the other weapon is taken only if it does no worse than the one in hand |
| 13 (always lands), 16, 17 | 20 (left with 1 health) | 20 is asked last, whatever the blow was |
| 15 (never struck twice), or the crest of 9, 17 or 18 (that foe can't strike twice) | 15, crest (half the lead is enough) | "Can't" wins: nobody strikes twice for being faster there, with whatever lead |
| 9 (half the steps) | 1, 2, 3, 4 | Half of the steps on the card. What a rule gives on top comes afterwards, in full |
| 11 (a tenth back) | 11 | Each side at the start of its own turn |

"What can hit me here?" asks the rules of both sides. *Two tests:* each rule that changes a fight (9 and 12 to 20) is given to a foe once, and the same fight, with the same weapon and from the same tiles, is played with the sides exchanged; it has to come out the same, down to the dice. Each rule that changes a walk or the beginning of a turn (1, 2, 6, 9, 11) is given to a foe once, and the tiles and the healing have to be the same. 10 is one-sided on purpose and has a test of its own, and 3, 4, 5, 7 and 8 are used by the player only (3 and 4 count for a foe who has just helped or won a fight).

### What is there already

| Already there | What happens |
| --- | --- |
| Riding on | See "Extra steps". It is never added to them |
| Critical hits | Three times of what is left after all rules |
| Weapons that always strike twice | Stay as they are with 15, 17, 18 and the crest of 9 |
| Weapons that are strong against some foes | Are part of the first step, before any rule |
| Weapons that heal the one who strikes | Give back what the blow really took |
| A weapon on its last use | The crest of 14 can use it up. Then it is broken, like in any fight |
| Friendships | Count as always, together with 12, 13 and 16 |
| Sleeping people | Strike back at nobody. So 14, 19 and S2 do nothing for them |
| Stealing | Isn't an attack: no steps from 2 or 4, no third from 17 |

### The tower

Only the floors that are known by now. For every later one the same question gets asked when it is planned.

| Floor | What happens |
| --- | --- |
| Only weapons that strike from two tiles | 10 calls only those who can strike the holder there. The crest of 14 has fewer weapons to choose from |
| Nobody heals anybody | 7 and 11 do nothing, and the page before the floor says so. 3 still counts for picking up and putting down |
| The triangle is turned around | First it is turned around, then 14 takes away what is against the holder |
| Everybody brings one weapon or staff | The crest of 14 has nothing to choose from |
| Whoever lands a blow changes places with the one they hit | The change comes after the fight, so nothing changes in the middle of it. It isn't a walk: 6 stops nobody, and 2 and 4 count their two steps from the new tile |
| Weapons lie on the floor | Whatever was picked up counts like a weapon from the bag |

### The twelve goals

| Goal | Rules to try there | What to look at |
| --- | --- | --- |
| Beat everyone | 10, 12, 18 | One person who holds a passage alone |
| Bring down the leader | 13, 16, 17 | How many turns the leader lasts, with and without the rule |
| Get somebody to a place | 1, 2, 5 | The earliest turn it can be done |
| Hold out | 6, 10, 11, 12 | Whether a corner exists where nothing happens |
| Everybody gets away | 2, 3, 5, 8 | The earliest turn, and people left behind |
| See people across | 5, 6, 7, 12 | They are friends, so all help counts for them |
| Protect something | 6, 10 | A thing isn't a friend. 12 doesn't count for it |
| Fetch something | 2, 4, 8 | The earliest turn |
| Don't let them get away | 6, 9 | Whether one holder alone stops everybody |
| Win people over | 2, 5 | Talking is a deed, not help, so 3 gives nothing |
| Two people reach each other | 2, 5, 6 | A swap counts |
| Carry people to safety | 3, 8 | How many can be fetched in a turn |

### The bar for leaders

13, 16 and 17 all push the same way, and the crest of 15 does too, since its holder strikes twice with half the lead. A leader on a throne who takes 8 at 50% takes 14 at 80% from the holder of 17 beside the holder of 16 with a crest. That is nearly three times as much on average, and below half health every blow of 13 lands.

The level plan has the answer already: a leader's health bar has notches, and a fight ends at a notch, however hard the blow is. So the three rules together are worth one part of the bar in each fight and not more. **The bar for every leader who has to be beaten,** with the holders of 13, 16 and 17 and their crests in the company:

1. One fight never beats them.
2. The two strongest people alone don't usually beat them in one turn from full health.
3. A company that has prepared it well may. It mustn't be the usual way.

### How far somebody can come in one turn

- **On their own feet:** at most four tiles farther than without the rules. Two come from one swap (5 with a crest) and two from their own extra steps (2 with a crest).
- **Carried:** at most six. In Banneret a rider can already fetch somebody who has finished their turn and ride on with them, so that alone is a long way. New are the two extra steps of the one who is carried, before that, two for whoever carries them on foot (3), and two if the carrier is swapped forward (5).
- **On top of both:** rule 1 where the ground is slow, rule 2 where foes close the way, and a swap that crosses slow ground.

Whether somebody who is carried has arrived is up to the battle, and its page says so. Where it says nothing, they haven't, except through an exit: a carrier who leaves takes them along, as in Banneret. Whoever is put down has finished.

These numbers are for planning a map and no proof. For every battle that is won by reaching a tile, the earliest turn is worked out by a tool that really walks, carries and swaps with the holders of 1, 2, 3, 5 and 8.

### Three and more at once

These get a test of their own, since they are the likeliest to go wrong:

- 12, 18 and 20: a quarter, a half and the last blow.
- 6, 9 and 10: a slowed foe who has to stop and wants to go for somebody.
- 14, 15 and 19: another weapon, another speed, another order.
- 5 and 8 with somebody who rides on.
- 13 and 16 with a crest, when the attacker could choose between several tiles.

- Both sides with rules: 6 against 2, 18 against 17, 19 against 19, the crest of 15 against 15 and against the crest of 18.

In each one a forecast is asked twice before the fight, and nothing may have changed by asking: no charge, no tile, no dice.

## If a rule fails

People and rules are matched in the story plan. 6 and 9 are left over there, and 10 belongs to somebody who comes late. That fits what was measured: 9 is the likeliest to be worth nothing, 10 the likeliest to be too much, and 6 depends on the maps. So 6, 9 and 10 can fail without anybody noticing, and one more rule can. After that a new one has to be found.

All numbers from paper on this page are Fable's: Banneret's chapters 5 to 9, 960 battles for each line, with the rule on the toughest person and players who don't know about it. Somebody who plays for a rule gets more out of it.
