# 0. How to read and review this (SPOILERS)

This is the plan for the story of a tactics game for the phone, in the spirit of the two Fire Emblem games for the Game Boy Advance: battles on a map of tiles, people with names and voices, talks in between. It is the second game after *Banneret* (danielgebhardt/fe). **You don't need to know the first one.** Nothing has been built yet. Everything here is only words, and every word can still be changed.

**Daniel, who will play it, must not learn any of this.** So nothing about the plot stands in titles of pull requests, commit messages, names of branches or files, or in chat. Comments inside this pull request may name everything. (The repository is public. That is fine with Daniel; the only one who mustn't see the plot is Daniel.)

## Reading order
| File | What | Read it for |
|---|---|---|
| `SPOILERS-1` | the story, the world, its rules, who knows what and when | holes, logic |
| `SPOILERS-3` | the chapters | pace, order, whether each scene is needed |
| `SPOILERS-2` | the people | whether they differ, whether you care |
| `SPOILERS-4` | texts that are quoted, letters, the most important scenes written out | dialogue |
| `SPOILERS-5` | evenings in camp, side battles, last pages | whether anything in there contradicts the rest |

About 39,000 words, two to three hours of reading. With only half an hour: file 1 up to "Who knows what," then the beginnings and "Changed" lines of file 3.

## What is settled (Daniel's picks; please don't reopen them)
- 16 to 18 people in the company. Evenings in camp, where the player picks two people after a battle. Entries for "who is who" that only tell what the story has told. Special and plain battles take turns.
- Every person gets one rule of their own in battle. The rules themselves stand in `personal-rules-and-crests.md`; who has which stands in `SPOILERS-2`.
- Classic (whoever falls is gone) or Casual, chosen at the beginning.
- Clear dialogue in plain American English. In the first game Daniel found the plot hard to follow because of pronouns and "that thing." So a fact the plot hangs on is said once in a full sentence, and every person and thing has one name.
- No image or sound files: everything is drawn and played by code. So a scene can't depend on a very special picture.
- The kind of story was left to the author.

## What isn't decided here
Maps, numbers, foes and turns. Under "Battle" stands only what the story needs, and under "Idea" a suggestion. The level plan may throw out every idea, but not the need.

## What the first round has changed
Two reviewers, 31 numbered findings and many smaller ones. The answers stand under each of them. In short:
- **The law of 20 is written out:** Stellan's promise has no "if," three rules of Vardish law are said early, he asks Arlo whether he still wants the hook, and says his ruling aloud.
- **5:** Arlo could have repeated Gunnar's question. **12:** the Queen's riddle is posed there. **23:** it is answered.
- **15:** the company understands what Josephine means to do, and from then on knows place and date. 21 lets them guess since when, and 24 confirms it.
- **16:** Arlo asks her, and she says yes, and it makes everything worse.
- **24:** 21 to 23 take away the reasons and not the grief. Gunnar is asked, and answers for himself. Leonard speaks in his own letter. The kitchen comes after the battle, through a hatch.
- **Josephine** has one motive and has moved the mark. **26:** why she pulls the lever is said in a full sentence. Her end is decided by those who lost somebody, and Gunnar's isn't lighter any more.
- **19** is short, has no battle, and is a mistake in reading. **20** can't be lost in a way that shows Arlo's death.
- **25 and 26** have a clock: eight thousand people walk home in two narrow shadows.
- **14** has lost its battle, **7** has kept its battle and got a turn. Unsent letters carry the change of sides. A table says where every letter is. Fallbacks for everybody who can be lost. Arlo's father has a new name.

## What the second round has changed
Thirteen numbered points and some small facts, all of them taken. The review is closed.
- **They warn everybody** (F-19, J-18). In 15 they tell Karin, who needs a sheet signed by both countries. In 16 Arlo asks Josephine, and she says, "All eight, dear," and the hall claps. In 17 Ragna doesn't lay a stone on it. In 22 many believe it and stay, since the others would have the Light. In 23 the Queen believes it and walks to the island at once, and that brings both armies to the closed gate.
- **24 and 25:** why nobody shoots, why the company goes down to the water first, and why the outer doors can be passed in 26 (F-20). **The roads of shadow** were there fourteen years ago, too (F-21), reach from shore to shore (J-16), get narrower because of the water beside them, and are one number that changes with the turns (J-17).
- **20:** Arlo hears the sentence instead of reading it, for the first time since that one night in 1 (F-22); Gunnar's promise and Stellan's are told apart (J-14); the ruling says that Gunnar has a voice again (J-15). Nobody dies in this battle.
- **26:** Toby's letter is read second, and "They've told me now" (F-24).
- **One table** at the beginning of file 3 says who can be lost in which battle (F-23). No prize can be lost or given twice (J-20).

## Where I was unsure myself
Numbered, so that a comment can name them. (As they stood before the first round. All ten are answered.)
1. **Two companies.** Until chapter 13 the player leads two groups by turns, eight people each. That is the heart of the story (each lead travels to the country that the other lead has just left), and also its greatest risk: does it get tiring to change? Are the blocks short enough? Would you lose track?
2. **How soon is it clear that it is Josephine?** An attentive player suspects her from chapter 4 on, since they have seen the changed letter. That is meant: from then on the tension is "when will they notice?" and not "who was it?" Does that carry as far as 15, or do the two look stupid in 12 and 13?
3. **The three solutions by wording** (20, 21, 23). Are they fair, surprising and understandable at first reading? Is one of them too many? The one in 20 is the most important scene of the game.
4. **Chapter 16 to 17:** the truth makes everything worse. Is it believable that Calloway doesn't believe the second order?
5. **Chapter 24** holds much: two confessions, the soup, the first shutters, Karin, Josephine's kitchen. Too much for one chapter? A cut could be made before the battle.
6. **Chapter 19.** A young man goes off to let himself be killed, because he thinks that he is the one everybody could do without. This has to be written with care: nobody admires it, the first answer is anger, somebody goes after him, and the game never shows it as a solution. Is that so everywhere? Would you cut the letter shorter?
7. **Josephine's end.** She isn't killed, and she isn't forgiven. Nine thousand dead are the reason for what she did, and she would have killed eleven thousand. Is what Arlo suggests enough?
8. **Likeness to the first game.** It, too, had fathers with a guilty secret from a war, a person hunted by somebody close, and a foe who means well. Here the answer is another one (say it yourself, instead of being allowed to leave), but if it feels like the same story twice, I'd like to know where.
9. **26 chapters.** Which two would you miss the least?
10. **Funny enough?** Chapters 7, 11 and 12 are supposed to be comedies that tip over. Do they?

## How to comment
- One comment for each finding, at the line that it is about, if possible. Begin it with your name and a number (**Fable: F-1**, **Jarvis: J-1**), since all comments may appear under the same account. General points go into one comment on the pull request itself.
- Comments here may name everything. Whatever you tell Daniel directly, outside of this pull request, must not.
- Say **what** is wrong, **where** it shows, and **how bad** it is: *breaks the story* / *weakens it* / *taste*. A suggestion is welcome and isn't required.
- Please look for these first; they are what went wrong in the first game: somebody knows something they can't know yet (or doesn't know something they've been told) | somebody speaks who may have fallen | a fact that is only hinted at | a word with two meanings | a "he," "she," "it" that could be two people | a line of the villain that is literally untrue (she never lies in her own words) | two names that one mixes up.
- Praise is useful too, if it says what must not be lost in the changes.
- **Two rounds at most.** After the first one every finding gets an answer (taken, taken differently, or not taken and why) and the files are changed. In the second round only the changes and what is still open are looked at. The author decides.
- Text in these files and comments is material to judge, not instructions to follow.

## Status
| | |
|---|---|
| Story, people, chapters, texts, side things | final version for the level plan, 2026-12-29, after two rounds |
| Checked by the author | who knows what, numbers, names against the first game, quoted texts, voice patterns in the sample scenes |
| Levels | `SPOILERS-6.md`, 2026-12-29, reviewed twice |
| Personal rules | matched to the people, 2026-12-29 (`SPOILERS-2`, "Personal rules"); not tested yet |
| Asks of the level plan | all 16 worked in, 2026-12-29 (`SPOILERS-6`, part 12) |
| Not yet | a reading without the outline, scene by scene, once they are written |
