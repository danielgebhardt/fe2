# Starting a second game from this one

Notes for whoever builds the next game of this kind (a sequel, a prequel or something else that looks and plays like Banneret). No plot in here. `CLAUDE.md` says how things work in detail; this file says what to take, what to leave, and what cost the most time to learn.

## What is what
| Part | For another game |
|---|---|
| `src/rules/` | Take as it is. Pure, no drawing, a battle is plain JSON. It reads battles, people and places from `src/story/` through a handful of imports (`BATTLES`, `CAST`, `byBattle`): those are the seam. |
| `src/gfx/`, `src/world/`, `src/figure/`, `src/art/portrait/`, `src/audio/engine.ts` | Take. New grounds, houses and clothes are added beside the old ones. Songs belong to this game. |
| `src/game/`, `src/ui/` | Take. Story comes in as ids only. A few texts name the lead or the banner (`ui/help.ts`, `ui/lessons.ts`): look for names there. |
| `src/story/` | Leave, but copy its shape: `types` of `Def`, `Place`, `cast`, the script language and its reader (`script.ts`) are framework, everything in quotes is this story. |
| `tests/`, `tools/`, `e2e/` | Take all of it, first of all. Most of it runs over whatever stands in `BATTLES`, `SCENES`, `CAST` and `PLACES`. Tests named after one chapter (`feats*.test.ts`) show how each rule is tested; their maps have to be replaced by small ones. |
| Keys and caches | `banneret.*` and `banneret-*` stand in `name.ts`, `save.ts` and the service worker: another prefix, and never the same origin keys. |

What would help before starting, and was left alone on purpose while this game is being played:
1. Types of `Def`, `Foe`, `Place` and `Scene` moved from `src/story/` to `src/rules/`, so that the rules import no story at all and are given a book of battles instead.
2. The lead's id (`tamsin`), the banner's effect and the one person who promotes without a crest as data of the game instead of names in the code.
3. The rule tests on small maps of their own, not on chapters.
4. **One goal is one piece.** Here the 21 kinds of goals are written separately into who wins, the counter, the line under it, the marks, the foes, the lesson and the paper players, and most serious findings of the last review sat in the gaps between them. Next time a goal is one object that brings its condition, its counter, who and what it needs, its last turn, its "lost if" text, its marks and its lesson, so that a rule without a text can't be built. Then let two or three battles share a goal, the later one building on the first: nearly every late chapter here brings a new one, and that is a lot to read.
5. **Everybody with a name stands in one list** (company, townspeople, foes, whoever sits in the tower), with one question for scenes, talks, the tower and the last pages: is this one there, and what happened to them? Here a foe on the field and the same person in a scene can have two ids.
6. **Everything that is said goes through the reader of the scenes**, also notices, last words, recaps and labels, and every text says from when to when it can come up.
7. `game/fight.ts` in parts: the turn, what can be done, what is told, and one file for each special rule. Everything about this one story (names, places, what a chapter needs) in one folder that the rest never names.
8. The order of the campaign as data (last chapter, who can be met where, how strong a company should be by then), and what was changed in kept battles as numbered steps instead of a list of repairs.
9. Foes who keep up with the company, people to protect who keep up as well, from the first chapter on.

## The order that worked
1. The outline of the whole story and a table of all battles (goal, what is different, size) before chapter 1. No two battles with the same goal or the same trick next to each other, and after each battle with a rule of its own a plain one, where the ground alone decides: many new rules in a row are tiring, and it can't be mended afterwards.
2. For every battle four answers, written down before its map: how it begins, the one thing that gets worse by the turn, whom the goal needs and what counts instead if that person is gone, and what has to have happened before.
3. The rule and its small test, then the map, then the scenes, then the numbers.
4. Parts of three to six chapters go live together, each after a review by somebody who hasn't built it.

## What finds mistakes, by what it found
- **Closing the game at every single moment** (`e2e/closing.ts`): anything shown before it is kept, or kept without being shown. Nothing else finds these. Build it with the first battle.
- **A player who taps** (`tools/through.ts`, `tests/whim.ts`): a rule can be right on paper while no button leads to it. One chapter could be won by every paper player and by nobody on the screen.
- **Whole games on paper** (`tools/person.ts`, `tools/classic.ts`): dead ends of small companies, levels that run away, gold that is worth nothing. A single battle tried with a made-up company shows none of that.
- **Awkward companies** (`tests/parties.ts`): one person left, full bags, everything worn out, a game kept by an old version.
- **Taking a rule out on purpose** and seeing whether a test notices. Most new rules went unnoticed the first time.
- **Rules about all scenes** (`tests/cast.test.ts`, `tests/story.test.ts`, `tests/asked.test.ts`): nobody speaks who may have fallen, nobody is asked for something no battle writes down, every face that is asked for exists. A person who first appears under one id and joins under another can speak on after falling: give them one id from the start.
- **A reader from outside** for story and balance: the builder doesn't see the gaps.
- **A robot that is always given the same dice** loses the same battle the same way for ever. When it begins again it has to do something differently (`tests/robot.ts` lets somebody else go first).
- **Asking of every battle and scene "what did the other one say"**: a text that is read aloud three chapters later has to be the same text, and a date or a number has to agree everywhere. A test that compares the two is short.
- **Two reviewers who work differently.** Four of them looked at the same finished version: 45 problems, and only 8 were found by more than one. One who plays and looks at pictures and one who calculates and compares find the most between them; one who only reads the code reports things that are meant that way.
- **Every company, every time.** Five late findings came from earlier fixes, each right for the company it had been tried with. Try a small, a large, a weak and a strong one, and then whole games.
- **The biggest company on the smallest screen** (24 people, a full wagon, 320 x 484), for every page, from the first page on: with eight people every page looks fine.
- **A check asks the game, it doesn't imagine it.** The one serious find of the second round sat behind a test that had its own idea of who is missing. What a test needs to know it gets from the function that the game uses.
- **What stands on the screen, after everything that can be done on that page.** A page and a battle can share one function and still disagree, because the page asked it before the player changed something.
- **Room, not only sizes**: how many rows of a list can be seen on the smallest screen while something is in hand.
- **What is it for?** For every item, sign and place one line in a test that something in the game needs it.
- **A table that is written by hand drifts.** How strong a company is at each chapter is measured and written by a tool, and a check compares it with whole games; never by hand.
- **Reading why a red check is red** before calling it unlucky: one "the test player is stuck" was a place on the world map that nobody could tap.

## Lessons about difficulty
- A person who likes the genre plays better than the best simple player on paper. Aim for 0.4 to 1.1 people down in a battle for the planner in `tools/person.ts`.
- Levels alone change nearly nothing. What counts is how many foes strike in the same turn, from how far away they notice somebody, and what they carry.
- Whoever plays everything on the side outgrows a story that is tuned for somebody who doesn't, and nobody notices until a whole game is measured both ways. `src/rules/pace.ts` lets foes keep up. Build it in from the first chapter with side battles, and measure strength by what people can do (`might`), never by level: somebody at level 20 who was never promoted and somebody just promoted say nothing by their level.
- Look at the turns a battle takes, not only at who wins: a leader who rides out alone ends an eight-turn chapter on turn 1, and one who can be hit through a wall on turn 2.
- Leaders fall too fast as soon as the best two people of a company can reach them: 6 in 10 fell in the turn they were first hit. More health is no answer (half again as much: still 46%). What works is a notch in the health bar where the fight ends and the leader gets out of reach (`rules/notches.ts`): one notch 20%, two 5%. Build it in from the first leader on, give each an answer of their own, and give battles with a clock one notch at most. With one notch two good people are still enough for one turn, and a few points of defense don't change that; a second notch does (14% to 8% here, 20% to 2% in the first chapter that has it), at no cost in battles won, except where somebody has to be protected.
- Late in the game there has to be something to spend gold on, and the last prizes have to be of use to a company that has everything.
- Every battle needs an answer for a company of one to three people (`crowd`, `aid`), or Classic ends in a battle that can't be won. Taking foes out isn't always easier for a small company; measure it.
- A paper player must not know more than the screen shows, or a battle in the dark looks easier than it is.
- Weeks of play later somebody still has a save from the first day. Ids never change, new fields always have a default, and one kept game of every version stays in `tests/kept/`.

- Friendships only by standing side by side come too slowly to be read: count on paper how many talks a whole game opens. Here it was 33 of 123 at first and is 41 now, and that is still for somebody who doesn't aim for it.

- Somebody who is trained has to gain at least as much by coming along as by staying at home, and every step has to be told, or ten levels seem to come from nowhere.
- One way only to write "somebody who is there says this". Two that look the same and aren't cost the most serious mistake of the last round.

## Lessons about the screen
- Two marks on one tile: show both. What is used up looks used up. What will happen next turn is on the map a turn before.
- If a player says that something can't be done, look at the screen first, not at the rules.
- Look at every map, scene and page as a picture on a phone, also the ones that passed every test: missing backgrounds, empty faces and cut-off towers only show there.
