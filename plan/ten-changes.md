# Banneret's second game: what to change

Written on December 29, 2026 for Daniel, who owns the game and plays it. "You" is always Daniel, and "I" is Opus, who wrote this.

The second game should look and play like Banneret, keep about two thirds of its code, and change ten things. The two biggest are a personal rule for everybody in the company and a promotion that no longer starts over at level 1. There is no plot on this page, and nothing from Banneret beyond chapter 12.

## What stays the same

About 34,000 of Banneret's 52,000 lines of code know nothing about its story and can be taken over. So can most of the 15,000 lines that check the game and play it for testing.

- **The look and the sound:** the painted 3D, the portraits, the fights from the side, the way songs are played. The songs themselves will be new.
- **How a battle works:** the two weapon triangles, striking twice when faster, weapons that wear out, rescuing, and thieves.
- **How it feels on the phone:** tap once to look and again to do, the danger tiles, the forecast, going back to the start of a turn, saving after every step, and playing offline.
- **Between battles:** the world map with side battles and shops, everybody's things on one page, and the warnings before a battle.
- **Classic or Casual**, chosen at New Game.

## Do it

Daniel said yes to all ten on December 29. The first two are planned in detail in [Personal rules and crests](personal-rules-and-crests.md). Small means under an hour of work, medium a few hours and large a day or more, with tests. These are estimates.

### 1. Everybody has one rule of their own

**You notice:** each person's card has one line that makes them different. For example, "May walk up to two tiles after helping somebody" or "The first foe who attacks them in each foes' turn does half the damage." You liked that every tower floor has a quirk, and this does the same for people. They are rules, not small bonuses.

**Cost:** large, and the riskiest item here, because every rule has to be right in the forecast and in the danger tiles too. So they are planned and tested before the first map, with spares for the ones that fail, and the game also works without them.

### 2. Promotion no longer starts over at level 1

**You notice:** levels run from 1 to 40, and a promoted person keeps their level. Crests come one at a time, so you decide who gets the next one. Whoever plays everything and saves up for the few that are for sale can promote everybody by the end.

In Banneret, waiting until level 20 is worth up to ten extra levels of growth, so waiting is nearly always right. Here waiting gains nothing. Promoted people learn as fast as everybody else.

**Cost:** medium, and it makes the game simpler. Starting over at level 1 caused at least four of the mistakes the reviewers found in Banneret.

### 3. A smaller company

**You notice:** about 16 to 18 people instead of 24. You get to know everybody, and fewer of them sit at home.

**Cost:** it saves work. Many of Banneret's hardest mistakes were about who might be missing from a scene, and long lists caused most of the trouble on small phones. In Classic there are fewer replacements, so the help for a shrunken company has to work from the start.

### 4. An evening in camp

**You notice:** after each battle you pick two people who spend the evening together, and their friendship grows. You decide who becomes friends, instead of it depending on who stood next to whom.

Banneret has 123 friends' talks, and an ordinary game shows only about 41 of them. Here fewer would be written and you would see most of them.

**Cost:** medium, low risk. One new page. The ranks and the talks work as before.

### 5. Who is who

**You notice:** tap a name while people talk and you read who that is, where you met them and whose side they are on. Important things get an entry as well. It only says what the story has already told you.

**Cost:** medium, low risk. Most of it is writing. It comes on top of the clearer dialogue you asked for, which applies from the first line on.

### 6. As demanding as chapters 5 and 9, from early on

**You notice:** battles that need planning start around chapter 3. Foes keep up with a strong company from the first side battle on, not from chapter 10. No battle ends with several turns in which nothing happens, as chapter 10 did.

**Cost:** small, low risk. The rule for it and the tools that measure it exist.

### 7. Special battles and plain ones take turns

**You notice:** less to read. After a battle with a rule of its own comes one that only the ground decides. A new rule comes back at least once with a twist, so learning it pays off.

**Cost:** it saves work. Banneret has 21 kinds of goals in 42 battles, and many of the serious mistakes were in how these goals were explained and counted. About 12 kinds would do. The details belong to the level plan.

### 8. "What can hit me here?"

**You notice:** before you confirm a step, you see which foes can reach that tile and the most damage they could do together. Today you see that a tile is dangerous, but not how dangerous.

**Cost:** small to medium, low risk. The game already works out something like it when it places your people. It adds up **everybody who could come,** and that is what the number on the screen does as well: every foe who can reach a tile to strike from, each with the strongest attack it really has from such a tile, as if every blow lands. A foe who acts twice counts twice. So it is the most that ordinary hits can do, and never too little. A sign says when somebody could land a critical one, which comes on top. (The first plan counted only as many hand-to-hand fighters as there are free tiles around you. An outside reviewer saw on December 30, 2026 that this can call a deadly tile safe: a foe who falls to your blow back frees the tile, and the next one strikes from there.) **The same goes for our side:** whoever of ours stands in front of you and could fall by this very count is no wall for the foes who come after. So the number goes up as soon as a hurt friend is all that stands between you and them. It may be more than what then happens, and never less. If that number is far too high in crowded places, the page names the foes, so you can see who would have to stand where. The number itself never goes down for it.

**It is tested with one tile to strike from, two foes and somebody who beats the first one while striking back; with a hurt friend in a gap and three foes in front of them; and in hundreds of fields put together by chance, where nobody may ever lose more than the number said.** All three are in the test battles' code already (`harm` in `trials/src/rules/ai.ts`), with the tiles worked out by the game and never written by hand. It is built together with the personal rules that change it (12, 14, 18 and 20).

### 9. A battle diary

**You notice:** a page with every battle you have won: turns, who fell, how often you went back a turn, and who did the most. A button copies it as text, so you can paste it here instead of taking screenshots.

**Cost:** small, low risk. It lets me set the difficulty by how you really play. Nothing is sent by itself.

### 10. The tower again, and earlier

**You notice:** a tower with a quirk on every floor, open from about chapter 5 on instead of after chapter 9. Some of Banneret's quirks return on new maps, and others are new.

**Cost:** medium, low risk. The tower's own rules and pages are taken over, so the work is mostly maps.

## Maybe, once you have played the first part

- **A smith who improves one favorite weapon for a lot of gold.** It would give you something to spend late gold on. The risk is that one weapon then wins everything. Medium work.
- **A few foes who poison.** Banneret has the rule and the cures, but no foe uses it. Either two or three battles use it, or it is left out completely. Small work.
- **Two tower quirks at once, after the end.** Plenty to play for few new maps, but every pair of rules has to be tested. Medium work.

## No

- **A new engine or a new look.** You want it to look and feel like Banneret, and the drawing code is a large part of what can be reused.
- **A story that splits into two paths.** It means many more battles to build and test, and you would see only half of them in one game. You decided against it for Banneret. Tell me if you want it this time.
- **Several difficulty levels.** Each one has to be tuned and tested in every battle. Foes who keep up do most of the same job.
- **Random maps.** The ground is what makes your favorite battles work, and a random map can't be planned that way.
- **Building a base or gathering materials.** It takes time away from the battles.
- **A button that plays the battle for you.** Planning is the part you like.

## How it gets built faster and with fewer bugs

Nothing gets built yet. When it does, this order carries the least risk:

1. **Copy Banneret's code into its own repository.** Banneret isn't touched, so your saved game is safe. The price is that a later fix may have to be made in both games. It is best to start once you are through Banneret, or once it hardly changes any more.
2. **Tidy up while Banneret's battles are still inside.** All the existing checks and whole test games have to come out the same as before. Only then is the old story taken out.
3. **Make each goal one piece**, with its rule, its counter, its explanation and its test together. A goal without an explanation then can't be built.
4. **Keep one list of everybody with a name**, and one way to write "whoever is there says this". The most serious mistake of the second review round came from having two.
5. **Add the new rules from this page before the first map.** That covers personal rules, levels up to 40 and the evening in camp.
6. **Check every page on the smallest phone with a full company**, from the first day.
7. **You play the opening chapters first.** The rest follows in parts of three to six chapters, each reviewed by somebody who didn't build it.
