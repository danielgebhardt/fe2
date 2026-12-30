/**
 * Every scene of the story (SPOILERS), as small plays; the words are explained in game/talk.ts.
 * Lines of somebody who has fallen for good are left out by themselves, and in the middle of a battle those of everybody who isn't standing on the field.
 * `if magnus` ... `else` ... `fi` holds what only makes sense when they are along; `hob|edda: text` is said by the first of them who is there.
 * Whoever may be missing speaks and is spoken to only inside such an `if` (`tests/cast.test.ts`).
 */
import { LATER_SCENES } from './scenes2.ts';
import { PART_C_SCENES } from './scenes3.ts';
import { PART_D_SCENES } from './scenes4.ts';
import { PART_E_SCENES } from './scenes5.ts';
export const SCENES: Record<string, string> = {
  ...LATER_SCENES,
  ...PART_C_SCENES,
  ...PART_D_SCENES,
  ...PART_E_SCENES,
  // ================================================================ Prologue
  p0a: `
bg H green morning
song home
> Larkmoor, at the southern end of the Marches. The morning they leave for the Squires' Court.
left tamsin
right garrick
garrick: Your collar is crooked, my lady.
tamsin(glad): It has been crooked since I was six, Sir Garrick. You only notice on holidays.
garrick: The court makes you a squire on Friday. I would like Calloway to see a straight collar.
tamsin: It's a two-day ride. It will be crooked again by lunch.
garrick: Your mother's was never straight, either.
tamsin(sad): ...You never talk about her.
garrick: She died a year ago today. I thought I might start.
sfx door
right edda shock
edda(shock): Tamsin! There are men at the bridge, a whole gang, with axes! They've already taken the old fort!
tamsin(shock): Raiders? In Larkmoor? We have sheep and one bad inn!
edda: They haven't tried the inn yet. They're going from door to door.
garrick: Edda, ring the bell and get everyone up the hill.
tamsin: And who goes down the hill?
garrick(shut): Our garrison left for the capital on Monday. All of it. There is nobody else, my lady.
song none
> Garrick opens the long chest by the door and takes out a pole wrapped in oilcloth.
tamsin(shock): That's Mother's banner.
garrick: It is the banner of House Hale. As of this morning, that means you.
tamsin: I'm not even a squire yet!
garrick: A banner isn't a prize. It tells frightened people where to stand. The rest you can learn.
edda: Then somebody pick it up, please, because I'd like to stand somewhere.
song home
> It is the oldest law of the Marches: nobody can be ordered to follow a banner.
> People who want to follow one tie a ribbon to it. If they ever want to leave, they untie it, and nobody may stop them.
> Edda pulls the ribbon out of her hair and ties it to the pole.
edda(glad): There. Now I'm following you. It's only my hair ribbon, but it's a good one.
garrick: Mine has been on that pole for twenty years. I followed your mother, and now I follow you. Well, my lady?
tamsin: ...Stay close to me, both of you. And nobody tells the court about my collar.
`,
  p0b: `
garrick: The loud one in the fort gives the orders. When he falls, the others will run.
tamsin: Then let's go and visit him.
garrick: Slowly. Let them come to us, one at a time. I can wear them down, and you can finish what I leave.
edda: I'll shoot from behind you. If one of them gets right next to me, I can't do a thing about it.
`,
  p0c: `
bg H green morning
song home
left tamsin
right edda
edda(glad): They're running! One of them dropped a whole cheese!
tamsin: Is anybody hurt?
right garrick
garrick: Two broken arms and a burned shed. It could have been the whole town. Come and look at this.
> He holds up one of the raiders' axes. It is brand new. A small tower with an open gate is stamped into the steel.
tamsin: That's the regent's mark. It's on every coin.
garrick: It is on every weapon in his armory, too. Somebody handed these men good steel and told them our town would be empty.
edda(angry): But who knew it was empty? Only whoever called the garrison away.
tamsin: Dunmere is half a day up the road. If they were called away as well...
song none
edda(shock): Tamsin. Look north, over the trees.
> A thin line of smoke stands in the sky.
tamsin: ...Bring the cheese, Edda. We'll eat while we walk.
`,
  // ================================================================ Chapter 1
  c1a: `
bg : green smoke
song road
left tamsin
right hob
hob: Excuse me. My lady? I've been walking behind you since the mill.
tamsin: I know. You're carrying a door.
hob: It's a shield now. I'm Hob Tallow. We make the candles in Larkmoor. My father does, I mean. I mostly lift things.
left edda
edda: He lifted our cow once.
hob: She was stuck.
tamsin: Did your father send you after us?
hob: No. He cried a little. But this morning I counted everybody on the hill, twice, and nobody was missing. That was you.
hob: I'd like it to stay that way. So I thought I'd come along.
right garrick
garrick: Can you hold a line, son?
hob: I can hold a door, sir. Nobody has ever gotten past me at a door.
> Hob has no ribbon with him. He ties a piece of candle wick to the banner instead, and it takes him three tries.
tamsin(glad): Then you stand in front of me, Hob.
out all
bg H green smoke -5
song none
> Dunmere, the next morning.
left edda shock
right garrick
edda(shock): The town is burning, and there's nobody on the walls!
garrick: Eighty men are posted here. Today of all days there should be eighty.
left tamsin
tamsin: We can wonder about that later. One of them has a torch, and he's already at the village up the road!
garrick: Nobody could get there in time, my lady. But there is a second village on our side of the river, and he'll come for that one next.
tamsin: He won't get it.
garrick: Their leader has made himself comfortable in the fort. We'll need to throw him out and stand there ourselves.
tamsin: Then we stop the torch, and after that we take the fort. Come on!
`,
  c1join: `
corbin(glad): Ha! A banner! Wystan, I told you somebody would come!
wystan: You told me we would be dead by noon.
corbin: It's only eleven.
tamsin(shock): Who are you two?
wystan: Wystan Fell and Corbin Vale, of the Dunmere garrison. We're all that is left of it. The others had orders to leave.
corbin: So did we. I lit my pipe with mine.
wystan: We're with you, my lady. Point him at somebody before he picks for himself.
`,
  c1c: `
bg H green dusk
song home
left tamsin
if corbin|wystan
right corbin|wystan
if corbin
corbin: Eighty men marched out of here three days ago, my lady, and not one of them was singing.
corbin: You know something is wrong when soldiers don't sing.
else
wystan: Eighty men marched out of here three days ago, my lady, and not one of them was singing. Corbin noticed it first. He noticed that kind of thing.
fi
tamsin: Where did they go?
right wystan|corbin
wystan|corbin: To Calloway. Every garrison in the Marches has been called to the capital to swear a new oath to the regent.
left garrick
garrick: A soldier swears once. What was wrong with the old oath?
wystan|corbin: I asked the captain. He looked over his shoulder first, and then he said: "The old one can be broken. The new one can't."
else
right garrick
garrick: The gatekeeper saw them go, my lady. Eighty men, three days ago.
garrick: Every garrison in the Marches has been called to Calloway to swear a new oath to the regent.
tamsin: What was wrong with the old one?
garrick: The gatekeeper asked their captain. He looked over his shoulder first, and then he said: "The old one can be broken. The new one can't."
fi
tamsin: How would you even make an oath that nobody can break?
garrick(shut): ...
tamsin: Sir Garrick?
garrick: It is an old man's thought, my lady. Let me be sure of it first.
if corbin&wystan
corbin: Well, Wystan and I are deserters now. That's a hanging, isn't it?
wystan: In your case, two.
tamsin: Unless you two were under my banner before that order came. I'm terrible with dates.
corbin(glad): Oh, I like her.
> Each of them ties a strip of wool to the banner as his ribbon. Both strips come from the same horse blanket.
wystan: That was our good blanket.
corbin: I only cut my half.
else
if corbin|wystan
corbin|wystan: I'm a deserter now. That's a hanging, isn't it?
tamsin: Not if you were under my banner before that order came. I'm terrible with dates.
> Two strips of wool are tied to the banner as ribbons. They come from the same horse blanket. One of them is for a friend.
fi
fi
tamsin: They'll be watching the straight road to Calloway. We'll cross the river at Ashwater instead.
tamsin: I want to stand in front of the regent and ask him why my town was empty.
if hob
right hob
if all
hob: Everybody's here, my lady. I counted twice.
else
hob(sad): I counted twice, my lady. It came out wrong both times.
fi
fi
`,
  // ================================================================ Chapter 2
  c2a: `
bg bridge green day
song road
> Ashwater. The last bridge over the Ash before the sea.
left linnet
right finch
finch: I have a plan. I go across at night, I take back our donkey, and I set fire to the toll house.
linnet: No.
finch: I take back our donkey and I set fire to something small.
linnet: Finch, we have nine sick children at Saint Avis, and the medicine is on that donkey. We'll ask the captain once more. Politely.
finch(angry): You asked politely three times! First he took the coins, then the donkey, and now he wants a toll for standing here!
left tamsin
tamsin: Excuse me. Did you say a toll for standing?
finch: Who's asking?
linnet: He means good morning. I'm Sister Linnet, and this is Finch. We come from Saint Avis. Every foundling there is named after a bird.
finch: I look after her.
linnet(glad): Of course you do.
right corbin|wystan|garrick
corbin|wystan|garrick: My lady, I count a dozen of them on the far side, and their captain wears more iron than a horse could carry.
tamsin: Do they belong to the regent?
corbin|wystan|garrick: They wear his badge. They might have bought it.
tamsin: Sister, we're going to cross that bridge, and I don't plan to pay. If you two would like your donkey back, this is a good day for it.
finch(glad): Can we keep her? The lady with the flag?
> Anything will do for a ribbon. Finch ties a bootlace to the banner, and Linnet ties a clean bandage next to it.
linnet: If anyone is hurt, stay near me. And if I tell you to sit down, please sit down.
`,
  c2magnus: `
magnus(angry): If you've come about the toll, I have a boat hook and very little patience!
tamsin: We've come about the people who take the toll.
magnus: ...Is that so? Then come in, wipe your boots, and tell me what you need.
magnus: I ran the ferry here for fourteen years. They sank it, because people were using it instead of paying them.
magnus(sad): It was called the Marigold. That was my wife's name.
tamsin: I'm sorry.
magnus: Don't be sorry, girl. Hand me that axe over there. We'll go and explain it to them.
`,
  c2c: `
bg bridge green gold
song home
left finch
right linnet
finch(glad): The donkey's fine! She bit two of them!
linnet: And the medicine is all here. I can send it home with the miller's boy tonight.
if magnus
left magnus
if saw:fell:magnus
> Magnus has a wet cloth around his head. He says that it's only there because of the sun.
fi
magnus: Well, there's my ferry. You can see the mast when the water's low.
magnus: I could build a new one. But they'd only come back and sink that, too, wouldn't they? Somebody sent those men.
> Magnus ties a piece of wet rope to the banner.
magnus(glad): I sing when I'm nervous, by the way. You'll get used to it. My wife did.
fi
if new:magnus
> An old ferryman helps to clear the bridge.
> When he hears where they are going, he puts down his broom, picks up his axe, and ties a piece of wet rope to the banner.
left magnus
magnus: Magnus Holt. They sank my ferry last week. I sing when I'm nervous. You'll get used to it.
fi
right garrick
garrick: I found this in the captain's coat, my lady. It is an order, sealed by the regent.
garrick: "Hold the bridge. Let nobody go south who has seen the Sworn march."
tamsin: Who are the Sworn?
song none
linnet(shock): ...I may have seen them. Two nights ago, on the north road. I thought I had dreamed it.
linnet: It was a column of soldiers. They weren't talking. They didn't stop for the rain. And when the lightning came, their eyes shone. Like tin.
finch(sad): You didn't tell me that.
linnet: You would have wanted to go and look.
tamsin: Every garrison was called away to swear a new oath. If that's what the oath does to people...
tamsin: We won't stay on the big road. Who lives around here? Somebody must have seen more.
garrick: There is Baron Pomfret. He would sell his own grandmother, but he always knows the price of things.
`,
  // ================================================================ Chapter 3
  c3a: `
bg feast keep hall
song road
> Pomfret's Keep. The baron serves a very good dinner.
left tamsin
right pomfret
pomfret(glad): More wine, Lady Hale? No? Your dear mother never took any, either. You have her chin!
tamsin: Baron, what is happening in Calloway?
pomfret: Ah. The regent wants an end to all these quarrels.
pomfret: Every lord and every soldier swears one oath, and then nobody fights anybody, ever again. Isn't that nice?
tamsin: And the people who don't want to swear?
pomfret: They have been staying with me. In the cellar. It is quite a dry cellar.
tamsin(angry): You locked them up?
pomfret: I keep them safe, my dear, until they feel better about it. And now I'm afraid I must keep you, too. The letter was very clear.
sfx door
song none
> The doors close. There is one guard in front of the kitchen door, and she looks at the baron's guests with interest.
bg cellar keep hall
song keep
> The cellar, an hour later.
left finch
right tamsin
finch: So. That lock took me nine breaths. I'm a bit ashamed. It should have been five.
tamsin(glad): Finch, I take back everything I said about the pie you stole.
finch: What did you say about the pie?
finch: Never mind. Look, this book was hanging next to the keys. It's what the baron pays his guards, with all their contracts.
tamsin: ...And on the last page it says that he doesn't have to pay them at all.
left garrick
garrick: There are forty people down here, my lady. Farmers, a priest, half a garrison. None of them wanted to swear.
tamsin: Then we take them out through the front door. And I want to read that letter.
right linnet
linnet: Be careful with that guard at the kitchen. She brought the children water when nobody was looking. I don't think she likes it here.
`,
  c3nadira: `
nadira: Stop there, please. I'm paid to guard this door until midnight. It isn't personal.
tamsin: What's behind the door?
nadira: Onions, as far as I know.
tamsin: There were forty prisoners behind the other door. Did the baron tell you about them?
nadira: ...I saw children. He said their parents would come for them. The rest of the cellar was "storage".
tamsin: I've read the contract he gives his guards. On the last page he keeps the right to pay you nothing at all.
nadira(shock): There is a last page?
nadira(shut): ...
nadira: Nadira Sool. I came two thousand miles to work for an honest man, and I have been guarding onions.
nadira: I'll walk with you. But I'm not tying anything to that flag, no ribbon and no string. I have had enough of promises for one year.
tamsin: You don't have to. Nobody has to. That's the whole point of the ribbons.
`,
  c3c: `
bg S keep hall
song none
left tamsin
right garrick
> The baron's desk is full of bills. Under the bills lies a letter with the regent's seal.
tamsin: "The girl may go where she likes. What I need is the banner of House Hale, whole and unharmed. Bring it to me, and your debts are forgotten."
tamsin(shock): He wants the banner? It's a piece of old cloth on a stick!
garrick(shut): Yes. It is very old cloth.
tamsin(angry): Sir Garrick. You went quiet like that in Dunmere, too, when we talked about the oath. What do you know?
garrick(sad): I know that your mother was afraid of that banner.
tamsin(shock): Mother? She wasn't afraid of anything.
garrick: She did something with it once, in the war twelve years ago, and she never forgave herself. She never told me all of it.
garrick: She only told me to keep it in the chest, and never to give it to anyone who came asking.
tamsin: But you gave it to me.
garrick: There were axes in the street, my lady, and I am a sentimental old man. I have been sorry since.
if nadira
left nadira
nadira: I don't want to interrupt. There are riders on the south road with torches, a lot of them. They'll be here before the wine is cold.
else
left edda
edda(shock): There are riders on the south road with torches, a whole lot of them! They'll be here before the wine is cold!
fi
right corbin|wystan|linnet
corbin|wystan|linnet: The forty have scattered into the woods. We'd better do the same.
tamsin: Is there any place around here with a wall and a door?
garrick: There is the Old Watch, up the north road. Nobody has held it for a hundred years.
tamsin: Then it's about time.
`,
  // ================================================================ Chapter 4
  c4a: `
bg fort green night
song night
> The Old Watch. The wind goes in at one end and out at the other.
if hob
left hob
if all
hob: Everybody's in, my lady. I counted twice.
else
hob: That's everybody we've got, my lady. I counted twice.
fi
if magnus
right magnus
magnus: Do it again, boy. It helps you, and I like to listen to it.
fi
fi
right edda
edda: There are torches in the west, in the east, and up on the north road. They look pretty from up here.
left garrick
garrick: They will come in waves, and from more than one side. We don't have to beat them. We only have to be here in the morning.
right tamsin
tamsin: What happens in the morning?
garrick: Riders hate these hills. By daylight we can be gone, and they will have to lead their horses.
tamsin: Everyone, listen. You can all still leave. Take your ribbon off, go down the back way, and nobody will say a word about it.
> Nobody moves. After a while Edda pulls her ribbon a little tighter.
wystan|corbin|garrick: With respect, my lady, it's dark out there.
if hob
tamsin(glad): ...All right. Hob, you get a door.
hob(glad): Yes, my lady!
else
tamsin(glad): ...All right. Then everybody pick a door.
fi
`,
  c4join: `
signe(glad): Hello in there! Don't shoot, we're the nice ones! There's a lot of not so nice ones right behind us!
lucan: Signe, that is not how you ask for shelter.
lucan: I am Lucan Ferrers, of House Ferrers. I ask for shelter under your banner, by the old law.
tamsin: There's a battle in here, you know.
lucan: There is one out there as well, and out there we are two.
signe: He'd like to say please. They don't teach them that up there.
lucan(shut): ...Please.
tamsin: Then get inside, and take a wall!
`,
  c4vole: `
vole: Lady Hale! My name is Captain Hask. I have ridden two horses to death for that flag of yours, and I was fond of one of them!
vole: Hand it down here, and all of you may go home to bed.
tamsin: People keep telling me it's just an old piece of cloth!
vole: Then you won't miss it.
garrick|edda|hob|tamsin: Hold your places. She talks because she is late. It is almost morning.
`,
  c4c: `
bg fort green morning
song none
> The sky turns gray. Down on the road there is a new sound, and it is not horses.
left edda
right garrick
edda: Those aren't riders. They're on foot. They're all walking in step, and nobody is calling the step.
garrick: How many are there?
edda(shock): I can't see the end of them.
left linnet
linnet(shock): Those are the ones I saw. Look at their eyes.
right lucan
lucan(sad): The Sworn. Since they took the regent's oath they don't tire, and they don't stop.
lucan(sad): They took my father's house in one night. We have to go, now.
left tamsin
tamsin: The path behind the fort is wide enough for one person. How long do we need?
right garrick
garrick: Longer than we have.
song grief
garrick: This is a good gate. It is only wide enough for one, too.
tamsin(shock): No.
garrick: My lady. Tamsin. I carried that banner behind your mother for twenty years. I know what it looks like when somebody is meant to hold it.
if hurt:garrick
garrick: And this leg won't climb a mountain. But a man can lean on a good gate and hold it shut for a long time.
fi
tamsin(angry): I'm not ordering you to do this!
garrick(glad): No. That is the beauty of the old law. You can't. I could untie my ribbon and leave, and nobody would stop me.
> He unties his faded blue ribbon from the pole, looks at it, and ties it back on again, a little higher.
garrick: There. So that you know I still could. I am staying because I want to.
garrick: Straighten your collar. And don't let the regent have this banner. Whatever he promises you for it.
out garrick
tamsin(sad): ...
edda(sad): Tamsin. Come on. Please. Or it was for nothing.
black
bg h green day
> They climb until noon. For a long time they can hear the gate being held. Then they can't.
left tamsin sad
right lucan
lucan: I left my father in a gate like that. I have been running for six weeks.
lucan: I won't tell you that it gets better.
lucan: But Ferrers lies behind those mountains, and if anyone knows how to stop them, he was in my father's tower when I left.
tamsin(sad): What's his name?
if signe
right signe
signe: Emeric something. He's a scholar. He talked for a whole dinner and apologized to the soup.
else
lucan: Emeric Quill. He's a scholar. He talked for a whole dinner and apologized to the soup.
fi
tamsin: ...Then we'll go and find him.
if hob
left hob
if all
hob(sad): I counted. We're one short.
else
hob(sad): I counted. I keep leaving a place for him.
fi
fi
`,
  // ================================================================ Chapter 5
  c5a: `
bg h snow snow
song pass
> Crow Pass. It is June, and it is snowing.
if signe
left signe
right lucan
signe(glad): Smell that! That's real air. You people live at the bottom of a soup bowl.
lucan: Signe's gryphon is the only one here who agrees with her.
signe: Butter agrees with me about everything. It's why we get along.
left tamsin
tamsin: Your gryphon is called Butter?
signe: You haven't seen him with butter.
left edda
edda: I hate to interrupt the butter, but there's a man down there in a bathrobe, and there's an army behind him.
else
left tamsin
right lucan
lucan: I used to have lessons up here. My father thought the cold was good for the memory.
tamsin: And was it?
lucan: I remember the cold.
left edda
edda: I hate to interrupt, but there's a man down there in a bathrobe, and there's an army behind him.
fi
right lucan
lucan(shock): That's Quill! That is Emeric Quill!
left tamsin
tamsin: What's he doing?
if signe
right signe
signe: I think he's telling them he's sorry.
else
if edda
right edda
edda: I think he's telling them he's sorry.
else
right lucan
lucan: He's telling them he's sorry.
fi
fi
`,
  c5b: `
emeric(shock): Oh no. Oh, good! No, wait, are you with them? You don't have the eyes. Forgive me, I'm so sorry, HELP!
lucan|signe|tamsin: Master Quill! Stay where you are!
emeric: I'd love to! They won't let me!
tin(sad): Run... please... I can't... hold my arm back...
tamsin(shock): He's crying. He's crying, and he's still coming at us.
emeric: They know what they're doing! They can't stop! It's the oath, it's the... could we do this later, please?
`,
  c5c: `
bg h snow snowdusk
song grief
> When their captain falls, the tin goes out of the soldiers' eyes. One of them sits down in the snow and looks at his hands.
left emeric
right tamsin
emeric: They're awake. Their captain is gone, so nobody is giving them orders. It lasts an hour or two. Then another captain comes, and it starts again.
tamsin: What did the regent do to them?
emeric(shut): He had them swear their oath on a banner. It belonged to the first king, nine hundred years ago. We call it the First Banner.
emeric: Whoever swears on it has to obey. They know what they're doing, and they can't stop. That's how the first king ruled the whole country.
emeric: When he died, his army sat down where it stood and never got up again. So a law was made, to keep that from ever happening again.
emeric: Nobody can be ordered to follow a banner. You tie a ribbon to it yourself, and you can untie it again.
tamsin(shock): That's *our* law. That's why we have the ribbons.
left lucan
lucan: And now the regent has the First Banner.
emeric(sad): The regent has... been shown where it was. By a scholar who wanted to know if the story was true.
> Nobody says anything for a while.
emeric(sad): It was me. I thought he would put it in a museum.
tamsin: But he already has a banner. Why does he want mine?
emeric: The First Banner is torn. A strip is missing from the middle, and without it the oath is weak. That's why he needs all those captains.
emeric: The king's own daughter cut that strip out, and tied it to a pole of her own. Her name was Hale.
tamsin(shock): Hale. Like my family.
emeric: Your family is named after her. That strip is in *your* banner, my lady. If he gets it, I don't think the Sworn will ever wake up again.
> Everybody looks at the old cloth on Tamsin's pole.
emeric: May I see it? No. No, better not. I'm sorry. I'm so very sorry.
right signe|edda
signe|edda: So let's burn the strip, and he'll never get it!
emeric: You can't. People have tried. It doesn't burn.
left tamsin
tamsin: Then it stays with me, and he doesn't get it. Lucan, how far is your home?
lucan: Behind that ridge. Do you see the glow in the sky? That's the light on our tower.
lucan(sad): Nobody ever used to light it in the summer.
> Emeric stands around for a long time. Then he ties a torn bookmark to Tamsin's banner as his ribbon, and apologizes to it.
`,
  // ================================================================ Chapter 6
  c6a: `
bg C green dusk
song none
> Ferrers. Its walls have never been taken by force.
left lucan
right tamsin
lucan: That's my father, in front of the gate. He's been standing there since noon. He used to have trouble with his knee.
tamsin: Lucan, you don't have to be here for this.
lucan: Six weeks ago he told me to run, and I did. He swore that oath so the town would be left alone, and I never even said goodbye.
lucan: I would like to be here.
left emeric
emeric: Lord Ferrers is their captain now. If he falls, all the others will wake up, for a little while.
tamsin: And what happens to him?
emeric(shut): The orders all go through him. I don't know what that does to a person. I truly don't know.
right signe|finch
signe|finch: Then we hit him softly.
lucan: No. He'd never forgive us for that.
song siege
left edda
edda: There are archers in front of the bridge, and riders on the fields to both sides. I heard wings behind the hills, too. This is the biggest one yet.
right tamsin
tamsin: Then we stay together, and we go one step at a time. Slowly. Let them come to us.
edda: That sounded just like Garrick.
tamsin(sad): ...I know.
`,
  c6c: `
bg C green dusk
song grief
> One after another, the men on the wall put down their weapons. Some of them laugh. Most of them are crying.
left lucan
right ferrersawake
ferrersawake: Lucan. You got thin.
lucan(sad): Father. Don't talk.
ferrersawake: I've had six weeks of not talking. I want to say this once, with my own mouth. You did right to run.
lucan(sad): I left you here.
ferrersawake(glad): You came back with an army. A small one. Your mother would say it needs a bath.
> He holds out his hand, and it does exactly what he wants. He looks at that for a while.
out ferrersawake
black
bg C green night
song none
> At midnight the bells ring. Edda is the first one on the wall.
left edda
right tamsin
edda: There. On the far hill. They must have come while we were burying people.
> Torches, in perfectly straight rows, as far as anyone can see. In front of them stands a woman in black armor.
right crane
crane: Lady Hale. I am General Crane. I command the Sworn.
crane: I'm told that nobody on Crow Pass was left lying in the snow, neither yours nor mine. I thank you for that.
crane: I have not taken the oath myself. Somebody has to be able to say no. So nobody is making me say this. It is an honest offer.
crane: Give me your banner. In return this town keeps its walls and its lord, and we leave it in peace.
tamsin: And if I don't?
crane(sad): Then I'll send somebody down to ask you again. I would rather not. You know him.
song grief
> A man steps out of the first row. He wears a navy cape. He stands very straight.
if hurt:garrick
> He is standing on the bad leg. It bends in the wrong place, and he doesn't look down at it.
fi
tamsin(shock): Garrick!
> His eyes shine like tin.
garricktin(sad): My lady. The general has told me to bring her the banner.
garricktin(shut): She didn't... say when. I can give you... an hour. After that I will come, and I won't be able to... be slow about it.
tamsin(shock): Garrick, you don't have to do this! You can always leave! Just untie your ribbon!
garricktin(sad): This oath has no ribbon, my lady. There is nothing... to untie.
garricktin: ...Your collar is... straight. Look at that.
out garricktin
out crane
left lucan
lucan: The Salt Road. It leaves from the harbor side. We have to go now.
> Tamsin's banner moves, though there is no wind. For a moment every ribbon on it lifts and points at Garrick.
edda(shock): Tamsin? Why is it doing that?
tamsin(shut): I don't know. It has never done that before.
tamsin(angry): But I'm going to get him back. And then I'm going to take the regent's oath apart, thread by thread.
if hob
right hob
if all
hob: ...One short. But I know where he is now.
else
hob: ...He was always the first one I counted. At least I know where he is now.
fi
fi
black
`,
  // ================================================================ Chapter 7
  c7a: `
bg sea green night
song pass
> The Salt Road, a quarter of an hour later. The sea is on one side and the cliffs are on the other.
left lucan
right tamsin
lucan: It runs along the coast for nine miles, and then there's a wall with a gate. After the gate it's fishing villages all the way south.
tamsin: Who holds the gate?
lucan: Captain Strand. She taught me to sail when I was six. She'll have sworn by now. They all have.
left edda
edda: There's nobody behind us yet.
tamsin: Garrick said he would give us an hour.
edda: He also said he couldn't be slow about it. And he was talking slowly, Tamsin. Garrick never talks slowly.
tamsin(shock): ...He was giving us time. He even talked slowly to give us time.
left emeric
emeric: He has to obey the order. But he can choose his words, and he can choose how fast he goes if nobody told him.
emeric: It must cost him a great deal.
right finch
finch: What happens if we fight Garrick?
emeric(shut): He'll be told to win. And he'll do it. I have seen them walk on with... No. Please don't fight him.
left tamsin
tamsin: Nobody fights him. We walk. If he gets close, somebody stands in his way, and the rest of us keep walking.
if hob
right hob
hob: That's a door, my lady. I can be a door.
fi
`,
  c7b: `
edda|finch|hob|tamsin: I count two of them on the road, and more by the bridge. They don't even look this way. They're all looking at the sea.
lucan|emeric|tamsin: The gate goes up and down by itself, for the salt carts. If we stand in front of it at the right moment, we don't have to break anything.
tamsin: Then everybody gets to the other side, and everybody goes on to the end of the road. I'm not leaving anyone on this beach.
`,
  c7d: `
song grief
garricktin(sad): My lady. The hour is over.
tamsin(shock): Garrick...
garricktin(shut): The general said "Go down the road and get it." She didn't say... "Gallop." So I'm walking. I can't... make it any slower than this.
if hurt:garrick
garricktin(sad): The leg is no better. It just... isn't asked.
fi
garricktin: You should know that nothing you have will stop me. And I can't tell you to run. I tried. The words won't... come out.
tamsin(sad): You just told us.
garricktin(sad): ...So I did. Don't stand near me, my lady. I still never miss.
`,
  c7e: `
right rhosyn
rhosyn(angry): Thimble, no. Left. The other left.
> A wyvern comes in low over the water, and stops right above the surf. Its rider looks down at the banner for a long time.
rhosyn: I have orders to keep you on this side of the gate. That's what the paper says. It's a very clear paper.
rhosyn(shut): ...I haven't slept in four days. So I'm going to sit here and read it again.
if edda|finch|hob|corbin|linnet
edda|finch|hob|corbin|linnet: Is she going to attack us?
if signe
signe: With her reins hanging like that? She doesn't want to be here. Somebody should go over and talk to her.
else
lucan|emeric|wystan|magnus|nadira|tamsin: Not with her reins hanging like that. Somebody should go over and talk to her.
fi
else
if signe|lucan|emeric|wystan|magnus|nadira
signe|lucan|emeric|wystan|magnus|nadira: She won't attack us, not with her reins hanging like that. Somebody should go over and talk to her.
else
tamsin: She won't attack me, not with her reins hanging like that. I should go over and talk to her.
fi
fi
`,
  c7t: `
left tamsin
right rhosyn
tamsin: Your eyes aren't tin.
rhosyn: No. But the eyes of all my riders are. Eleven of them. We were supposed to swear the oath in the morning, all together.
rhosyn(shut): I left the night before. I told myself I would warn them. Then I was thirty miles away, and it was morning.
tamsin(sad): ...
rhosyn: So I came back and put the helmet on, and nobody asked. You'd be surprised how long you can hide in that army. Nobody looks at anybody.
tamsin: A man I love is walking down this road behind us, and I don't know how to get him back yet. But I'm going to find out.
rhosyn: And if you find out how to wake them up, you'll tell me?
tamsin: I'll tell you first.
rhosyn(glad): Hear that, Thimble? No, you don't get a say.
> She tears the paper in half and ties one strip of it to the banner.
`,
  c7s: `
left signe
right rhosyn
signe: Your wyvern's hungry.
rhosyn(shock): What?
signe: He's holding his head low and he keeps looking at my gryphon's saddlebag. When did he last eat?
rhosyn(sad): ...Yesterday. No. What day is it?
signe: Right. Here's a herring. Here's another. Now, are you going to fight us? Because I'd have to stop feeding him, and I'd feel awful.
rhosyn: My whole wing swore. Eleven riders. I left the night before, and I told them too late.
signe: Then you're on the wrong side of this beach. The people who left are over here. We've got a flag and everything.
rhosyn: Is it always like this with you?
signe(glad): No, usually Butter does the talking.
rhosyn: If your lady ever finds out how to wake somebody up for good, I want to be the first one she tells.
signe: She'll tell you. She can't keep a secret. It's why we like her.
> Rhosyn pulls a strip of leather off her reins and ties it to the banner.
`,
  c7v: `
left tamsin
right nia
nia: Are you the lady with the ribbons? You have to whisper. The babies are asleep.
tamsin: Where are your parents?
nia: They went to swear. A man came with a list. Everybody who's fifteen or older had to go. So now I'm the oldest. I'm twelve.
tamsin(shock): Everybody? How many of you are there?
nia: Thirty-one. I can cook soup. Only soup.
nia(sad): They said it's just for one day. That was three weeks ago.
> She holds out a white staff that is taller than she is.
nia: This was our healer's. She said somebody would need it. Do you need it?
`,
  c7c: `
bg sea green night
song none
if saw:awake
> Behind them the big gate is up, and it stays up. The soldiers are sitting on the steps of the wall and rubbing their eyes.
else
> Behind them the big gate comes down one more time. On the wall nobody turns to look.
fi
left edda
right tamsin
edda: Garrick has stopped. Look. He's standing at the last milestone, and he isn't coming any farther.
tamsin(shock): Why not?
left emeric
emeric: What did General Crane order, exactly? "Go down the road and get it." I believe this is... the end of the road.
> Far away, a man in a navy cape stands beside a white stone. After a while he raises one hand to his collar, and straightens it.
tamsin(sad): ...
edda: That clever old man.
song home
if new:rhosyn
right rhosyn
left tamsin
if saw:fell:rhosyn
rhosyn: You hit hard. Thimble has a bruise and I've got two, and he'd like an apology.
tamsin(sad): I'm sorry, Thimble.
fi
rhosyn: I read my orders again. They say to keep you on that side of the gate. You're on this side now, so I'm out of orders.
rhosyn(sad): My wing swore. Eleven riders. I left the night before, and I told them too late. I'd like to stop hiding.
tamsin: Then come with us. I have somebody to wake up, too. If I find out how it's done, I'll tell you first.
> She tears the paper in half and ties one strip of it to the banner.
else
if saw:fell:rhosyn
> Rhosyn has her arm in a sling, and Thimble has a bandage around his foot. He keeps trying to eat it.
fi
fi
left rhosyn
right lucan
rhosyn: So this is all of you? I thought there would be more. The general talks about you as if you were an army.
lucan: Why does the regent need every fisherman on the coast? He has thirty thousand soldiers.
rhosyn: He doesn't need them to fight. He thinks he's protecting them. Have you ever seen him? He's a small man with ink on his sleeves.
rhosyn: He rules because the king is ten years old and somebody has to. There used to be a war every five years, and he wants that to end.
rhosyn: So everybody who is fifteen or older has to swear. If nobody can disobey him, nobody can start a war. That's what he thinks.
left finch
finch(angry): Fifteen.
right tamsin
tamsin: Finch, how old are you?
finch: I'm small for my age.
left linnet
linnet(sad): He's fifteen. Since April.
song none
sfx door
> A row of lanterns comes down the beach. They are very close to the ground.
if hob
right hob
hob(shock): Those are children. Those are... twenty-nine, thirty, thirty-one. They've got their blankets with them.
else
right edda
edda(shock): Those are children. All of them. They've got their blankets with them.
fi
right nia
nia: I'm sorry. I couldn't make them stay in bed. They heard there's a lady who doesn't make anybody swear.
nia(sad): Can we come with you?
left tamsin
tamsin: ...Can any of you drive a cart?
black
`,
  c8a: `
bg sands green morning
song road
> Low Water, at the end of the coast road. The road goes straight into the sea.
left lucan
right tamsin
lucan: It comes out again on the other side. That's four miles of wet sand, twice a day. The rest of the time it's the bottom of the sea.
left linnet
linnet(glad): And over there is Saint Avis. You can see the bell tower when it's clear.
linnet(glad): They have forty beds and a big kitchen, and nobody there ever asks for a list.
right nia
nia: Do they have anything besides soup?
linnet: On Sundays.
left rhosyn
right tamsin
tamsin: Couldn't we go around, over the bridge at Ashwater?
rhosyn: Not with three carts. The regent's riders have been sitting on that bridge since you freed it.
rhosyn: I've been over it twice this morning.
rhosyn: There are soldiers on both of the dry humps out there, and a ship right beside the way across. That's Commodore Pask.
tamsin: Is he dangerous?
rhosyn: He's tidy. He writes down everything that happens to him, and he doesn't like it when things happen to him.
tamsin(sad): He won't shoot at a cart full of children.
rhosyn: No. He'll tell them to aim at the wheels. He's very correct. And then the children can walk home, to nobody.
if magnus
left magnus
magnus: The sea stays out for about as long as a slow lunch, and it comes back faster than a horse.
magnus: So we go from one hump to the next, and nobody stops to look at shells.
else
left lucan
lucan: The sea stays out for about as long as a slow lunch, and it comes back faster than a horse.
lucan: So we go from one hump to the next, and nobody stops to look at shells.
fi
left finch
finch: Three carts. Nia has eleven kids in hers, the twins have ten, and Joss has the ten littlest ones.
finch: The ponies know the way. They've carried fish across here all their lives.
song home
if hob
left hob
right nia
nia: Mr. Hob? Is somebody counting us?
hob: Thirty-one. I counted you at breakfast, and once more when you washed your faces.
nia: You have to count the ones who are asleep, too. People forget those.
hob: I counted those first.
nia(sad): ...All right. I did it every night. I'm only asking because I'm so tired.
hob(glad): Then you can sleep now, Nia. I've got it.
else
left edda
right nia
nia: Miss Edda? Is somebody counting us?
edda: ...Somebody used to. He was very good at it.
nia: You have to count the ones who are asleep, too. People forget those.
edda(sad): Thirty-one. I've got thirty-one. I'll do it again tonight, and you can sleep.
fi
`,
  c8b: `
lucan|edda|hob|tamsin: There. The sea is out.
rhosyn|magnus|corbin|edda|tamsin: Those ponies won't walk past somebody with an axe. If we clear the way in front of them, they'll do the rest by themselves.
tamsin: Then we go first. And nobody stays on the wet sand when the water comes back.
`,
  c8c: `
bg sea green day
song home
if saw:broken
> By noon the sea is back, and the road is gone. One cart lies out there on its side.
if hurt:rhosyn
> Its children ran back to the beach. A fisherman from this side has rowed out for them, twice, and then once more for a cat.
else
> Its children ran back to the beach, and Thimble has fetched every one of them, two at a time. The last flight was for a cat.
fi
else
if hurt:rhosyn
> By noon the sea is back, and the road is gone. A fisherman from this side has rowed out for everybody who missed a cart, and for one boot and a cat.
else
> By noon the sea is back, and the road is gone. Thimble has flown across four more times, for everybody who missed a cart, and for one boot and a cat.
fi
fi
if hob
left hob
right nia
hob: Twenty-nine, thirty, thirty-one.
nia: And the cat.
hob(glad): And the cat. I'll count them once more. The second time is just because it's nice.
else
left edda
right nia
edda: Twenty-nine, thirty, thirty-one.
nia: And the cat.
edda: And the cat. ...Again?
nia: Again.
fi
left rhosyn
right tamsin
rhosyn(shut): The regent's ships are leaving. All three of them, with every sail they have. They aren't even looking at us.
if saw:boss
rhosyn: They had to carry the commodore below. He was still telling somebody what to write down.
fi
tamsin: Isn't that good?
rhosyn: They're sailing south, to the abbey harbor. You don't send three ships for one flag. You send three ships if you want to carry a lot of people.
song none
left nia
right finch
nia: How old are you?
finch: Fifteen. Why?
nia: Then you should hide. When the man with the list came, he looked at our teeth. He said you can always tell by the teeth.
finch(shock): ...
left linnet
linnet: What time is it?
right lucan
lucan: Past noon. Why?
linnet(sad): Mother Perpetua rings the bell at noon. She has rung it every day of my life. She rang it when she had two broken fingers.
> Everybody stands still and listens. There is only the sea.
black
`,
  c9a: `
bg n green gold
song road
> Saint Avis, six hours after noon. Three gray ships lie in the harbor. The gate is shut, and somebody has pushed a cow against it from the inside.
left finch
right perpetua
finch: Mother! Mother Perpetua! It's me!
perpetua: We don't want any.
finch: It's *Finch*!
perpetua: I know who it is. I named you. Wipe your feet.
> The cow moves over.
left linnet
linnet(sad): You didn't ring the bell. I thought...
perpetua(glad): There you are, my girl. No, I didn't. I'm rather proud of that.
right tamsin
left perpetua
perpetua: A woman rode up this morning with a list, and now she has her ships here, too. She was very polite.
perpetua: The list says everybody who is fifteen or older has to gather in the yard when the noon bell rings.
tamsin: So you didn't ring it.
perpetua: So it isn't noon.
right lucan
lucan: And she just... accepted that?
perpetua: She checked the wording. She's a justiciar, dear. They're lost without the wording.
right locke
left tamsin
locke: Good evening. Justiciar Locke, of the regent's court. I'm sorry to talk through a fence.
locke: The harbor falls dry when it gets dark, and my ships have to be gone by then.
locke: I can't wait for a bell any longer. I have forty-four names. I'd like them to come out by themselves.
tamsin(angry): They're *children*.
locke: A dozen of them are fifteen or older. The others may stay and eat their supper. I'm not a monster. I have it in writing.
left finch
locke: Finch, of Saint Avis. Fifteen in April. Is that you?
finch(shock): ...
left linnet
linnet(angry): He's not here.
locke: He's standing next to you.
linnet(angry): He's *not here*.
locke: ...I see. I'll make a note of that.
black
`,
  c9b: `
perpetua: Everybody is in the chapel. The little ones think it's a game.
perpetua: That door has to stay shut until dark, and then the sea will send those ships home for me.
tamsin: We need something to block the ways in.
perpetua: Take the benches. They're ugly benches, and I've sat on them for fifty years.
if finch
if linnet
finch(sad): Linnet? If she reads out my name again...
linnet: Then you stay behind me. That's how it works. I'm older.
else
finch(sad): What if she reads out my name again?
tamsin: Then you stay behind me, and she can read it to my face.
fi
fi
`,
  c9c: `
bg n green dusk
song home
> It gets dark. The water runs out of the harbor, and the gray ships go with it, because they have to.
sfx bell
> Up in the tower, somebody rings the noon bell. It is a quarter past nine.
left perpetua
right lucan
lucan: Isn't it a little late for that?
perpetua(glad): It's noon when I ring it.
left finch
right perpetua
finch: She dropped her list. I'm on page two. It even has my birthday in it. "The ninth of April." How does she know that? *I* didn't know that.
perpetua: Because I wrote it into the book, dear. Every one of you came without a birthday, and it seemed unkind. So I gave you some.
finch(shock): You made it up?
perpetua: You came in a bread basket. You had two teeth. I did my best.
finch: Then maybe I'm not fifteen.
perpetua: Maybe not. How old would you like to be?
finch: ...
finch(glad): Fifteen. I've told everybody.
black
bg n green night
song grief
> Later. The children sleep in their own beds, and thirty-one others sleep in between. Tamsin sits on the chapel steps with the banner across her knees.
left perpetua
right tamsin
perpetua: Somebody sat there before you, with the same flag, and with the same look on her face. That was twelve years ago.
tamsin(shock): My mother was *here*?
perpetua: She came straight from Harrow Field, from the last battle of the war. She didn't want any soup.
perpetua: She asked me how a person gets rid of a banner. I told her to burn it, and she said she had tried.
tamsin(sad): She never told me she wanted to.
perpetua: No. She told me why, too. But she told me that in there, on her knees, and what I hear in there isn't mine to give away. Not even to you.
tamsin: Was it something bad?
perpetua: It was something sad, dear. People often mix those up.
tamsin: What did you say to her? About the banner?
perpetua: That I didn't know. I've thought about it for twelve years, and I still don't. But I would ask the man who had the First Banner.
tamsin: The first king? He has been dead for nine hundred years.
perpetua: Most of the people I ask for advice are dead. It's very restful.
left emeric
emeric: I... couldn't help listening. I'm sorry.
emeric: The first king has a tomb. It's under a lake, four days from here, and there's a wall in it that is covered with writing.
emeric: His daughter wrote it. Hale, who cut the strip out of the First Banner.
tamsin: What does it say?
emeric: Nobody knows. I asked the college for permission to read it, and they threw me out for it.
right perpetua
perpetua: Then it must be good.
left tamsin
tamsin: If anybody ever knew how to undo that oath, it was her. Then that's where we're going.
black
bg n green morning
song home
left linnet
right perpetua
linnet: Mother, why do you have a stick and a bag?
perpetua: I'm coming along. Sister Agnes can ring the bell. She has always wanted to.
linnet: You're sixty-seven!
perpetua: You'll have to speak up, dear.
linnet: You *heard* me!
perpetua(glad): Not a word.
black
`,
  // ================================================================ on the side
  s1a: `
bg mill green gold
song road
left tamsin
right miller
miller(angry): Seven of them! In my mill! They eat my bread, and then they write me a list of what's wrong with it!
tamsin: Are they raiders?
miller: A gang. Bettany leads it. She was the baker in Dunmere, before somebody burned down her oven.
left edda
edda: So they're robbers who bake.
miller: She says the mill was abandoned! I was at my sister's wedding!
edda: For how long?
miller: ...It was a long wedding.
tamsin: Then we'll ask them to leave. Loudly.
`,
  s1c: `
bg mill green gold
song home
left tamsin
right miller
miller: My mill! It's all in one piece! And they have... they've swept it. They fixed the sails!
left hob|edda
hob|edda(glad): There are rolls in the oven. You should try one. I tried four.
miller: ...Oh, that's good. That's very good. Where did she run to?
tamsin: Into the wheat, holding her foot.
miller: Hm. I can't use a robber. But I could use a baker.
> The miller walks into the wheat with a white towel and a jar of butter.
hob|edda: I would come out for butter.
`,
  s2a: `
bg : tourney gold
song tourney
> Fairlawn. There are flags everywhere, and you can smell pie from a mile away.
left tamsin
right herald
herald(glad): Welcome to the Tourney of Fairlawn! Blunted weapons only! No biting! Horses may enter, but they may not win!
tamsin: We really don't have time for this.
herald: The purse is three thousand gold.
tamsin: We have a little time for this.
right percival
if won:t1
percival(glad): Lady Hale! You've come to the tourney, too! I'm still terribly ill, of course. I've only climbed out of the window.
tamsin: Should you be fighting, then?
percival: Oh, it isn't much of a fight. Everybody around here lets me win, you know. I own the field. Promise me you'll hit me for real!
else
percival(glad): Is that a real banner? With real ribbons? Oh, this is splendid! Everybody around here lets me win, you know. I own the field.
percival: Promise me you'll hit me for real!
fi
if corbin|wystan
left corbin|wystan
corbin|wystan(glad): Sir, it would be an honor.
else
tamsin(glad): I'll do my best, Sir Percival.
fi
`,
  s2c: `
bg : tourney gold
song home
left percival
right tamsin
percival(glad): I can't feel my left side! What a day! You must all have pie!
tamsin(glad): You're bleeding on your trophy, Sir Percival.
if won:t1
percival: On *your* trophy, my dear! And if anybody in Calloway asks, I was in bed the whole time.
tamsin: And what do we say about the bump?
percival: That I was hit on the head. Don't you see? Now it's even *true!*
else
percival: On *your* trophy, my dear! Listen. They want me in Calloway for some oath or other. What do you make of it?
tamsin: ...Stay home. Lock the gate. Tell them you're ill.
percival: But I'm never ill.
tamsin: You could be hit on the head at a tourney.
percival(glad): Oh! Oh, that's very good. I can feel it coming on already.
fi
`,
  s3a: `
bg sea green day
song road
> Saltcellar Cove. No ship has called here for years, and the inn never runs out of anything.
left finch
right tamsin
finch: The barrels in the inn have wet bottoms. That means there's a cellar, and the cellar goes to the sea.
tamsin: So they're smugglers. That's none of our business.
finch: I read the labels. Half of it is medicine. There isn't a healer in the north who has any left, and down there it's stacked up to the ceiling.
tamsin: ...Now it's our business.
right philippa
philippa(glad): Good afternoon, dears! Can Aunt Philippa get you anything? Tea? A nice bit of fish?
finch(angry): Medicine.
philippa: Oh, what a shame. And you had such sweet faces.
sfx door
`,
  s3c: `
bg sea green dusk
song home
left finch
right philippa
philippa: Well! I haven't been hit that hard since my second husband. Take your boxes, boy. Business is business.
finch: Who did you steal them from?
philippa: Steal? The regent's quartermaster *sells* them, dear. He says the Sworn don't need any. They don't get sick. They don't get anything.
left tamsin
tamsin: What do they do when they're wounded?
philippa(sad): They keep walking, dear. I've stopped selling rope to those people. There are some things even I don't like to see.
philippa: The shop is open to you from now on. You'll get the family price. It's the same price, but I'll smile.
`,
  s4a: `
bg pens green gold
song road
> A cliff above the coast road, white with old feathers. High up on the rocks somebody is screaming, and doesn't seem to mean it.
left signe
right tamsin
signe(glad): Those are the young gryphons! They learn to fly here, every summer. Third ledge from the left. That's where Butter hatched, in my hat.
tamsin: In your hat?
signe: It was a bet. I was supposed to climb up and come back with an egg. I came back with Butter, so I lost.
left edda
edda: Have you ever won a bet, Signe?
right signe
signe: I don't see it that way.
> Then she sees the pens. There are four of them, made of new wood, and something brown is lying in each one.
signe(shock): ...No. No, no, no.
left crake
crake(glad): Good morning, dears! Please don't pet the merchandise. The regent pays six hundred a head. He has so many riders now, and they fall off so rarely.
signe(angry): They're two months old! They can't even fly!
crake: That's why they are so easy to pack. The haulers will be here any minute. What do you want for the fat one?
> Butter puts his head under his wing.
signe(angry): Tamsin. May I?
right tamsin
tamsin(angry): Please do.
`,
  s4p1: `
> The gate swings open. The young gryphon looks at the sky, and then at its own feet. Then it jumps, and forgets to come down again.
`,
  s4p2: `
> The young gryphon bites through the rope, bites the gate, and bites the banner.
> Then it is gone, and it is still holding a ribbon end that nobody needed.
`,
  s4p3: `
> The young gryphon doesn't want to come out. It takes a boot, a push, and a very rude noise. Then it is over the trees and doesn't look back.
`,
  s4p4: `
> The young gryphon runs three times around the pen and once into the fence.
> At the edge of the cliff it closes its eyes. A moment later it comes up again on the other side.
`,
  s4c: `
bg cliff green gold
song home
> The young gryphons sit on the cliff in a row and shout at each other. Every now and then one of them falls off, and remembers in the middle.
if saw:broken
> There is a gap in the row. Far down the road something small is calling from a cart, and all of them stop and listen until it is gone.
fi
if signe
left signe
right tamsin
signe(glad): Butter learned to fly like that, too. He fell off the stable roof for a week.
> A very big, very old gryphon lands next to Butter. She looks at the saddle, and at the braids in his feathers, and for a long time at his belly.
signe(shock): Oh. That's her. That's his mother. Butter, sit up straight!
tamsin: What is she doing?
signe: I think she's deciding if he eats enough.
> The old gryphon straightens one feather on his neck. Then she spreads her wings, and the grass lies flat, and she is gone.
signe(sad): ...I always thought she would want him back.
tamsin: What would you have done?
signe: I don't know. Asked him, I guess. He isn't tied to anything. I never could get him to wear a rope.
tamsin: And he stays?
signe(glad): It's the butter. I've never told him that other people have butter, too.
else
left edda
right tamsin
edda: Signe told me about this. They fall off, and they fall off, and then one day they don't.
> A very big, very old gryphon lands next to Butter. His saddle is empty. She looks at the braids in his feathers, and for a long time at him.
tamsin: Is that his mother?
edda(sad): I think so. She's deciding if he eats enough.
tamsin(sad): He can go with her, if he wants to. He isn't tied to anything.
> Butter takes a ribbon off the banner with his beak, very carefully. Then the two of them are gone, and the grass lies flat where they stood.
fi
> In the poachers' tent there is a rider's lance, long and light. Somebody has carved words into the shaft: "Coast Riders. If you find this, look up."
`,
  s5a: `
bg n green dusk
song home
left perpetua
right linnet
perpetua: Come here, you two. I want to show you something. It's in the flour. Nobody ever looks in the flour.
> A big jar, full of small purses. There are thirty-six of them.
perpetua: One comes every month. There is never a letter. But look at the knot.
left finch
finch(shock): That's a double hitch, tied left-handed. You only taught that to one person who was left-handed.
linnet: ...Wren.
finch: She said she'd write! She climbed out of the window, and she said she'd write!
right perpetua
perpetua: She can't spell, dear. She was ashamed of it. I should have noticed sooner.
left linnet
linnet: There's a stamp on this purse. "Tax house, Lantern Quay." Mother, this is *stolen*.
perpetua: Yes. She has robbed the regent every month for three years, and she sent it all home.
perpetua: But now that town is full of guards, and she's going to try it again tonight. I can count, too.
finch: Then we'll go and get her.
black
bg H green night
song night
left tamsin
right lucan
lucan: Guards on every corner, and they aren't even marching. They're just looking.
tamsin: Then nobody gets looked at. Finch, how will she run?
left finch
finch: To the water. She always runs to the water. There'll be a boat at the end of the pier.
black
`,
  s5b: `
if finch
finch: There! On the roof... no, she's down. She's on the high street already.
if linnet
linnet: She won't stop for a stranger. It has to be one of us two.
else
finch: She won't stop for a stranger. It has to be me.
fi
else
if linnet
linnet: There, on the high street! She won't stop for a stranger. It has to be me.
fi
fi
tamsin: Then the rest of us will stand in her way. And stay out of sight. If one guard sees us, all of them will come.
`,
  s5t: `
finch: You still run with your elbows out.
wren(shock): ...
wren(angry): Get out of my way, whoever you... Finch? You were *this* tall!
finch(glad): I'm fifteen. It's official. It was on a list.
wren(sad): I can't stop, Finch. I've got the whole tax house behind me.
finch: They aren't behind you. They're behind us. Come on. I know a woman with a cow in front of her gate.
wren: ...Is she still angry about the window?
finch: She had it fixed. Then she left it open.
`,
  s5l: `
linnet: Wren.
wren(shock): No. No, no. Not you. I had it all worked out, and you weren't in it.
linnet: You sent thirty-six purses.
wren: I don't know what you're talking about.
linnet: Mother Perpetua never spent any of it. Not one coin. She says the money is yours, for when you come home.
wren(sad): ...That money was for shoes. It was for the *little ones*. Do you know what I had to climb for it?
linnet: I do. I'm still angry with you. I'm going to be angry with you for at least a week. But you'll have to be there for it.
wren(sad): ...All right. A week.
`,
  s5c: `
bg sea green night
song home
> Two hours later, on the beach. Far away the guards of Lantern Quay are arresting a barrel.
left wren
right perpetua
wren(sad): Mother Perpetua. I, um. I left by the window.
perpetua: I noticed the draft.
wren: You should have spent the money. All of it was for you.
perpetua: I raised a hundred and nine children on turnips, dear. I didn't need money. I needed to know you weren't dead.
perpetua: So once a month I looked at the knot, and put it in the flour, and had a good evening.
wren(sad): ...
right finch
finch: You could have written "alive" on it. That's five letters.
wren: How many of them are "l"?
finch(glad): One. I'll show you.
left tamsin
right wren
tamsin: Most of the places I have to go don't want me in them. I could use somebody who can get into places.
wren: What does it pay?
tamsin: Soup.
wren(glad): ...I'll take it. But I'm keeping the boots.
black
`,
  // ================================================================ the tower
  t1a: `
bg ruin green gold
song tourney
> Behind Fairlawn stands an old tower without a roof. Somebody has put flower pots on what is left of it.
left tamsin
right percival
if won:s2
percival(glad): Lady Hale! Not so loud, please. I'm terribly ill. I was hit on the head, you know.
tamsin(glad): You look awful, Sir Percival.
percival(glad): Don't I? Now the king's own doctor couldn't make me go to Calloway!
else
percival(glad): Visitors! With a banner! Oh, splendid. Percival Fairlawn, of Fairlawn. I'm terribly ill, I'm afraid.
tamsin: You don't look ill.
percival: I was hit on the head. It comes and goes. It comes whenever somebody asks me to swear an oath.
fi
percival: And I'm not the only one. All sorts of people don't want to go to Calloway, so I've put them up in the tower.
percival: There's nothing at all to do here, so we fight each other for pie. Blunted weapons, and a new rule on every floor!
tamsin: What kind of rules?
percival(glad): Silly ones. Do come up!
black
`,
  t1c: `
bg i tower hall
song home
left quill
right percival
quill(glad): I taught archery in Pomfret for thirty years. Then they told me to teach it to people who don't blink.
quill(sad): You can't teach them anything. They're already perfect. It was the saddest class I ever had.
percival: So now he teaches my cook. We've all learned to duck.
`,
  t2a: `
bg i tower hall
song tourney
left wick
right tamsin
wick: No staves. No bottles. No "just a drop, Doctor." If you get hurt, sit down and think about it.
tamsin: Aren't you a healer?
wick(angry): I'm on *vacation*.
`,
  t2c: `
bg i tower hall
song home
left wick
right tamsin
wick: They bring the Sworn to a hospital in Calloway, you know. I worked there. Broken arms, burned hands. And not one of them ever said "ow."
wick(sad): Have you ever set the bone of somebody who cries, and thanks you, and gets up to march? I walked out of the door with my apron still on.
tamsin: I'm sorry.
wick: Up here they scream if they get a splinter. It's wonderful.
`,
  t3a: `
bg i tower hall
song tourney
left ebba
right tamsin
ebba(glad): Scissors. Ladles. Doors. All my life, everything has been made for the other hand.
ebba: So on my floor everything is made for me. Swords beat lances in here. Try to keep up!
`,
  t3c: `
bg i tower hall
song home
left ebba
right percival
ebba: Not bad. You only hit your own foot once.
percival: She was the best sword in the king's guard. They wanted her for the Sworn, and she told them she could only raise her left hand.
ebba(glad): It says "right hand" in the oath. They're still looking for a form.
`,
  t4a: `
bg i tower hall
song tourney
left dobbs
right tamsin
dobbs: Good evening, my lady. One thing each, please. A sword, a spoon, a staff. The rest stays with your coats.
tamsin: Why only one?
dobbs: I'm the one who polishes them afterwards.
`,
  t4c: `
bg i tower hall
song home
left dobbs
right percival
percival(glad): Dobbs, you were magnificent! You fell down the *whole* stairs!
dobbs: I noticed it on the way, sir.
percival: He isn't hiding from anybody, you know. He could go home whenever he likes.
dobbs: Somebody has to tell Sir Percival which day he is ill on.
> There are more floors above this one, but the stairs end in the sky. Percival says somebody is working on it. He seems to mean himself.
`,
  // ================================================================ Friends
  'edda+tamsin:1': `
bg L green dusk
song home
left tamsin
right edda
edda: Lady Hale, would you care for some of this burned rabbit?
tamsin: If you call me that again, I'll tell them all about the goose.
edda(shock): You promised you would never talk about the goose!
tamsin: You lost a fight to a goose, Edda. You're the best shot in Larkmoor.
edda: It had a plan. You could see it in its eyes.
tamsin(glad): ...Thank you. I needed that. They all look at me as if I knew where we're going.
edda: Do you?
tamsin: That way.
edda(glad): See? That's more than I knew.
`,
  'edda+tamsin:2': `
bg L green night
song home
left edda
right tamsin
edda: Can I ask you something stupid? You keep telling us we can all leave whenever we like. Do you want me to go?
tamsin(shock): No! Of course not!
edda: You look right at me when you say it.
tamsin(sad): I look at you because if you went, I would go, too. And then there'd be nobody left to hold the banner.
edda: ...That's the worst reason to be a leader I ever heard.
tamsin: I know.
edda: It's my hair ribbon, Tamsin. I've got a drawer full of them at home. I didn't tie it on for House Hale.
edda(glad): I tied it on for the girl who jumped in after me when the goose had me in the pond.
tamsin(glad): We both lost that fight.
`,
  'edda+tamsin:3': `
bg L green dusk
song home
left tamsin
right edda
edda: Your collar is crooked.
tamsin: It's always crooked. You tell me that every morning.
edda: It's evening. I forgot this morning. I was lying there, and I was sure I'd forgotten something important.
tamsin(glad): Was that it?
edda: Hold still. ...There. You look like somebody who knows what she's doing.
tamsin: Will you tell me when I don't? Not when everybody can hear it. But will you tell me?
edda: Tamsin, I told you in front of the whole village that your singing scares the hens.
tamsin: I mean it. Everybody here listens to me now. I need one person who doesn't.
edda(sad): ...That's the nicest thing you have ever asked me for.
edda(glad): All right. I promise I'll never listen to you again.
`,
  'garrick+tamsin:1': `
bg L green dusk
song home
left garrick
right tamsin
garrick: You drop your shoulder before you strike. I can see it from across the field, and so can they.
tamsin: Did Mother do that?
garrick: Your mother swung a sword like somebody beating a rug.
tamsin(shock): She did not!
garrick: She won because she always knew who was standing next to her. I never saw her look at the enemy first. She looked at us.
tamsin: ...What did she see?
garrick(glad): Mostly a young knight who dropped his shoulder. Again, please. From the left.
`,
  'garrick+tamsin:2': `
bg L green night
song home
left tamsin
right garrick
tamsin: You could have had your own banner. Everybody says so. Why did you carry hers?
garrick: I was asked that at every feast for twenty years. I always said it was my duty.
tamsin: And was it?
garrick: No. I was a proud young man, and I had just lost a battle I could have won, because I would not ask for help.
garrick: She came up the hill with nine people and a cart. She said: "You look like you could use a hand with that."
garrick(sad): It was the first time in my life that anyone had offered. One doesn't get over that so quickly.
tamsin(glad): You look like you could use a hand with that bandage.
garrick(glad): ...I believe I could, my lady.
`,
  'lucan+tamsin:1': `
bg L green dusk
song home
left lucan
right tamsin
lucan: Lady Hale. I have drawn up a list of improvements for the camp.
tamsin: There are twenty-six things on this list.
lucan: The first one is the smell.
tamsin: Number twelve says "less singing".
lucan: I grew up in a house where nobody made a sound at dinner. I can't sleep here. There's always somebody laughing.
tamsin: We could ask them to stop.
lucan(shut): ...No. Please take number twelve off the list.
`,
  'lucan+tamsin:2': `
bg L green night
song home
left tamsin
right lucan
tamsin: You're still up. You take the third watch every single night.
lucan: Someone has to.
tamsin: There are plenty of us, and we take turns. That was number four on your list.
lucan(sad): When I close my eyes, I hear my father telling me to run. So it's easier to be useful.
tamsin: I hear a gate.
lucan: ...
tamsin: Move over. Then we can be useful together.
> They sit and watch the road until it gets light. Nobody comes. It is the best watch either of them has had.
`,
  'lucan+tamsin:3': `
bg L green dusk
song home
left lucan
right tamsin
lucan: I have revised the list for the camp.
tamsin: There's only one thing on it.
lucan: The other twenty-five have been dealt with. Or I got used to them.
tamsin: "Number one. Ask Tamsin when she last ate."
lucan(shut): It's a matter of good order.
tamsin(glad): It was breakfast. Yesterday's breakfast, I think.
lucan: I suspected that. I've made soup. I have never made soup before, so I followed a book.
tamsin(shock): ...Lucan. What does the book say about salt?
lucan: "To taste." I didn't know whose, so I put in enough for everyone.
> She eats all of it. He watches her do it, and after a while he laughs out loud, for the first time since anybody has known him.
`,
  'hob+tamsin:1': `
bg L green dusk
song home
left hob
right tamsin
hob: I made you a candle, my lady. It's a small one. I had to use what was in the lamp.
tamsin(glad): It smells like Larkmoor.
hob: That's the sheep in it.
tamsin: Hob, why do you always count us twice?
hob: The first time I count to see if everyone's there. The second time is just because it's nice.
tamsin(sad): ...
hob(shock): Did I say something wrong?
tamsin(glad): No. No, Hob. Go on and count.
`,
  'hob+tamsin:2': `
bg L green night
song home
left tamsin
right hob
tamsin: Hob? You've been standing in front of that tree for an hour.
hob: I was practicing, my lady. In case I have to say no to somebody.
tamsin: To a tree?
hob: It's about the right size for the people who usually ask me to move.
tamsin(glad): And how is it going?
hob: I say, "No, thank you. I'm staying here." Then I feel bad for the tree.
tamsin(sad): You don't have to stand in front all the time, you know. I keep putting you there.
hob: You don't put me there. I walk there. It's quieter behind me than it is in front of me, and I like to think of everybody having it quiet.
tamsin: ...
hob: You can stand here too, if you want. There's room.
`,
  'hob+tamsin:3': `
bg L green dusk
song home
left hob
right tamsin
hob: I've got something for you, my lady. It's another candle.
tamsin: It has little lines on it. Are those the hours?
hob: Those are us. One line for everybody. It burns down one line every night, and then you know somebody was thinking of that person.
tamsin: Which one is me?
hob: The bottom one. That's the thick part. It has to hold up the others.
tamsin(sad): I don't always feel like the thick part, Hob.
hob: No. But a candle doesn't know it's holding anything up, either. It just stands there, and it works.
tamsin(glad): I don't think I can ever light this.
hob(shock): But it's a candle!
tamsin(glad): Then you'll have to make me another one, so I can look at this one.
`,
  'nadira+tamsin:1': `
bg L green dusk
song home
left nadira
right tamsin
nadira: I have written a contract. You will feed me, and I will hit your enemies. Either side may leave after breakfast.
tamsin: Why after breakfast?
nadira: One should never quit on an empty stomach.
tamsin: What's this at the bottom? "Banneret will stop asking if I'm all right."
nadira: You asked four times today.
tamsin: You had an arrow in your sleeve!
nadira: In my sleeve. It is a large sleeve. ...I'm not used to it, that's all.
tamsin: I'll sign everything but that one.
nadira(glad): Hm. You read to the end. Good.
`,
  'nadira+tamsin:2': `
bg L green night
song home
left nadira
right tamsin
nadira: You signed my contract with your whole name. Never do that. Now I know how to write it.
tamsin: What would you do with my name?
nadira: Nothing. That is what worries me. I had a very good plan for it, and I threw it away on Tuesday.
tamsin(shock): You had a plan?
nadira: I always have one. If they stop paying, I take the horse. If they lose, I leave by the kitchen. I had one for you, too.
tamsin: What did it say?
nadira: "She will ask me to do something wrong, and then I will go." I have been waiting for it. You are very slow.
tamsin(sad): What happens if I do ask?
nadira: Then I will tell you, and you will be ashamed, and we will have breakfast. ...I have rewritten it a little.
`,
  'nadira+tamsin:3': `
bg L green dusk
song home
left tamsin
right nadira
tamsin: You asked me something today.
nadira: I did not.
tamsin: After the fight. You walked all the way across the field, and you asked me if I was all right.
nadira(shut): I was checking on my employer. It is a matter of money.
tamsin(glad): I haven't paid you in weeks.
nadira: Then I was checking on my money.
tamsin: Nadira, you can leave after any breakfast you like. I mean that. I'd hate it, but I'd pack you a lunch.
nadira: ...I know. I read that line again every morning. "Either side may leave."
nadira(glad): It is a very good line. I read it, and I look at the road, and then I eat my breakfast.
`,
  'corbin+wystan:1': `
bg L green dusk
song home
left corbin
right wystan
corbin: You had the blanket yesterday.
wystan: You cut the blanket in half, Corbin. We each have half a blanket now. That was your whole idea.
corbin: Right. So I'm asking if I can borrow your half.
wystan: Then you would have a blanket, and I would have none.
corbin: And tomorrow we trade! It's just like it was before!
wystan(shut): ...
corbin(glad): You know I'm right.
wystan: All I know is I have been cold since I was nineteen years old.
`,
  'corbin+wystan:2': `
bg L green night
song home
left wystan
right corbin
wystan: You rode ahead again today. Forty yards.
corbin: And you were right behind me! You always are!
wystan: One day I won't be. My horse will stumble. I'll sneeze. What will you do then?
corbin: ...Die, I suppose. Heroically.
wystan(angry): And what do I do after that? Did you ever think about that part?
corbin(sad): ...
corbin: No. I never did.
wystan: Twenty yards, Corbin. That's all I'm asking for.
corbin: Ten. I'll give you ten, and my half of the blanket.
wystan(glad): ...It smells of you. Fine. Ten.
`,
  'corbin+wystan:3': `
bg L green dusk
song home
left wystan
right corbin
wystan: What is this?
corbin: It's a blanket.
wystan: It's a new blanket. It's a whole one. Where did you get the money for it?
corbin: I sold my spurs! I don't need them. The horse knows what I want, and he does it before I've made up my mind.
wystan(sad): Those spurs were from your father.
corbin: He gave them to me so I'd always ride out in front.
corbin: I thought about it, and I don't want to be out in front. It's boring up there. There's nobody to talk to.
wystan: ...
corbin: Say something. You always say something.
wystan(glad): It's a very good blanket. Give me your knife.
corbin(shock): You're not going to cut it in half!
wystan: No. I'm going to cut the old halves into two pairs of socks. This one stays whole.
`,
  'linnet+perpetua:1': `
bg L green dusk
song home
left perpetua
right linnet
perpetua: You're holding the staff like a broom.
linnet: You taught me on a broom, Mother.
perpetua: Did I? We must have been short of staffs.
linnet(glad): We were short of brooms, too. We had one. I healed with it in the morning and swept with it in the afternoon.
perpetua: And look at you now. That's a very good staff.
linnet: It isn't mine. It belongs to the wagon.
perpetua: Everything is somebody's, dear. Sit. Show me your hands. ...When did you last sleep?
linnet: I sleep.
perpetua: I'm deaf, not blind.
`,
  'linnet+perpetua:2': `
bg L green night
song home
left linnet
right perpetua
linnet: Can I ask you something? Did you know who I was? When I came?
perpetua: You were a wet blanket with a loud voice.
linnet: I mean, was there a note? Did somebody leave a name?
perpetua: ...There was a woman. She stood at the wall until I had picked you up. She was still there an hour later, in the rain.
linnet(shock): You never told me that.
perpetua(sad): You never asked. And I was afraid you would go and look for her, and you would find her. I'm a selfish old woman.
linnet: ...Was she crying?
perpetua: She was counting, I think. How long it took you to stop.
linnet(sad): How long did it take?
perpetua: Not long, dear. I'm sorry. You liked me right away.
`,
  'linnet+perpetua:3': `
bg L green dusk
song home
left perpetua
right linnet
perpetua: I've been thinking about the bell. I'd like you to have it one day.
linnet(shock): Mother! Don't talk like that!
perpetua: Like what? I'm not dying. My shoulder hurts. It's a heavy bell.
linnet: ...I don't know if I want it. My whole life I thought I did. And now I've seen towns without anybody who can bandage a hand.
perpetua: Good.
linnet: Good?
perpetua(glad): I rang that bell so people would know where to come back to. Not to make them stay. Somebody else can pull a rope. Go and find your towns.
linnet(sad): You'll be alone.
perpetua: With forty children? I haven't been alone since I was twenty-two. I'd love to try it.
`,
  'magnus+perpetua:1': `
bg L green dusk
song home
left magnus
right perpetua
magnus: I owe you an apology, Mother. I sang a song at supper, and I forgot you were sitting there.
perpetua: What song, dear?
magnus: ...The one about the bishop and the eel.
perpetua: I didn't hear a thing.
magnus(glad): Oh, thank goodness.
perpetua: The third verse is wrong, though. The eel gets married first.
`,
  'magnus+perpetua:2': `
bg L green night
song home
left perpetua
right magnus
perpetua: You sing when there's going to be a fight. You don't sing when there isn't.
magnus: You noticed that? I thought you were deaf.
perpetua: One hears more that way. People stop being careful.
magnus(sad): It started when I was a boy. Fog on the river. If you sing, the other boats know where you are.
perpetua: And are there other boats?
magnus: ...Not for a long time. I still sing, though. Just in case.
perpetua: Hm. Well, I'm here. I'm a small boat. But I'm here.
`,
  'magnus+perpetua:3': `
bg L green dusk
song home
left magnus
right perpetua
magnus: I tried to pray yesterday. I got as far as "Hello."
perpetua: That's further than most.
if won:s10
magnus: I didn't know what to say next. I've got half a ferry, no house, and a song about an eel.
else
magnus: I didn't know what to say next. I've got no ferry, no house, and a song about an eel.
fi
perpetua: Then say that.
magnus(glad): You think anybody up there wants to hear about the eel?
perpetua(glad): I've bored them with turnips for forty years. They'll weep with joy.
> They sing it together, all nine verses. By the fourth one, half of the camp has stopped pretending to sleep.
`,
  'finch+wren:1': `
bg L green dusk
song home
left wren
right finch
wren: Show me what you do with a lock.
finch: I push the pin up, and then I turn it.
wren: Which one first?
finch: ...The first one?
wren: You break a lot of picks, don't you?
finch: That's normal!
wren: It isn't. I've had this one for three years. Give me your hand. Close your eyes. No, really close them. ...Now. Do you feel that?
finch(shock): It *clicked*!
wren: That's what it says when you're nice to it.
`,
  'finch+wren:2': `
bg L green night
song home
left finch
right wren
finch: Why didn't you take me along?
wren: Out of the window?
finch: I was awake. I saw you put your boots on. I thought you'd say something.
wren(sad): You were twelve.
finch: You were fourteen!
wren: Exactly. I was fourteen, it was raining, and I had half a loaf of bread.
wren: I looked at you, and I thought: if he comes along, I'll have to eat a quarter of it.
finch: ...That's a terrible reason.
wren: I left you the other half. It was under your pillow.
finch(sad): That was *you*? I thought that was Linnet!
`,
  'finch+wren:3': `
bg L green dusk
song home
left wren
right finch
wren: I've got something for you. It's in your left boot.
finch: How did you know about my... Everybody knows about my left boot!
wren: Read it.
finch: "Dear Finch. I am alife. The soup is good. Your sister Wren."
wren: I wrote it by myself. It took me the whole evening.
finch(shock): ...You spelled "alive" wrong.
wren(angry): Oh, come *on*!
finch(glad): Don't change it. Don't you dare change it. I'm keeping it.
`,
  'linnet+wren:1': `
bg L green dusk
song home
left linnet
right wren
wren: Is it over yet? The week?
linnet: It's day two.
wren: You've washed my shirts. You've mended my cloak. You gave me your second blanket.
linnet: Yes.
wren: You're very bad at being angry.
linnet(angry): I put *salt* in your tea!
wren: ...I thought that was how you make it here.
`,
  'linnet+wren:2': `
bg L green night
song home
left wren
right linnet
wren: I looked in once, you know. Two winters ago. Through the kitchen window.
linnet(shock): You were *there*?
wren: It was snowing. You were cutting bread, and Finch was stealing it off the board as fast as you cut it.
wren: It was so warm in there that the glass was wet.
linnet(sad): Why didn't you knock?
wren: My hands were full.
linnet: Of what?
wren: ...That month's purse. I put it on the step. And then I couldn't think of anything else to say.
linnet(sad): You could have said "Is there any bread left?"
`,
  'linnet+wren:3': `
bg L green dusk
song home
left linnet
right wren
linnet: Wren? The week is over. It has been over for a while. I forgot to tell you.
wren(glad): I noticed. The tea got better.
linnet: I wasn't really angry about the window.
linnet: I was angry because I was nineteen, and I was supposed to look after everybody, and I counted the beds in the morning.
wren(sad): ...I'm sorry, Linnet.
linnet: I know. Listen. If you ever have to go again, then go. I won't stop you. But use the door. And wake me up.
wren: You'll make me take a sandwich.
linnet: I'll make you take two.
`,
  'finch+linnet:1': `
bg L green dusk
song home
left linnet
right finch
linnet: Finch, where did these apples come from?
finch: A tree.
linnet: Finch.
finch: A tree behind a wall. The wall was very low! It was practically inviting me!
linnet: Tomorrow you'll go back and leave two coins on that wall.
finch: We don't have two coins.
linnet: You do. They're in your left boot.
finch(shock): ...How do you always know?
linnet(glad): I taught you that hiding place. Hand me an apple.
`,
  'finch+linnet:2': `
bg L green night
song home
left finch
right linnet
finch: You can go home, you know. The medicine is home. I can take care of things here.
linnet: Can you?
finch: I'm fifteen! I'm practically old!
linnet: When you came to Saint Avis you were so small that they put you in a bread basket. I was seven. They told me you were my job.
finch(sad): I know. That's what I mean. I don't want to be your job.
linnet(sad): ...
linnet: Finch, I stopped being told to about fourteen years ago.
finch: ...Oh.
linnet(glad): Eat your soup, little bird.
`,
  'finch+linnet:3': `
bg L green dusk
song home
left finch
right linnet
finch: Close your eyes, and hold out your hand.
linnet: If this is a frog again...
finch: It isn't a frog. It isn't stolen, either. I *paid* for it. The man was so surprised, he counted the money three times.
linnet: A thimble?
finch: You always prick your finger when you mend my things. I thought, if you're going to do it anyway, it shouldn't hurt.
linnet(sad): ...Finch.
finch(shock): Don't cry! I can take it back! I don't even know how you take things back!
linnet(glad): Give me your sleeve, little bird. It's torn again.
finch: I can do it myself. You showed me how.
linnet: I know you can. Let me anyway. And you can tell me about your day.
`,
  'hob+linnet:1': `
bg L green dusk
song home
left linnet
right hob
linnet: Hold still. How long has this been in your arm?
hob: Since the fight before the last one, I think.
linnet(shock): The one *before* the last one? Why didn't you say anything?
hob: You were busy with people who were hurt.
linnet: Hob. You are one of the people.
hob(shock): ...Oh.
hob: I never counted it that way.
`,
  'hob+linnet:2': `
bg L green night
song home
left hob
right linnet
hob: I came to report something, Sister. I have a splinter.
linnet(glad): Hob! You came by yourself!
hob: You said I'm one of the people. So I thought about it, and I've been one of the people since Tuesday, and it hurts.
linnet: Let me see. ...That isn't a splinter. That's half an arrow.
hob: It's made of wood.
linnet: Sit down. Did this happen while you were standing in front of me?
hob: I was only standing there. You happened to be behind me.
linnet(sad): I happen to be behind you a lot, Hob. I had noticed that.
hob(shock): ...Oh. I thought I was being careful about it.
`,
  'hob+linnet:3': `
bg L green dusk
song home
left linnet
right hob
linnet: I've found out what your mistake is.
hob: Which one?
linnet: You count everybody twice, and you say it's because you like it.
linnet: But I watched you last night. You stopped before the end, and you went back to the beginning.
hob: I got to you, and you weren't asleep. So I thought I'd come around again later, when you were.
linnet: And I was waiting for you to finish, so I could go to sleep.
hob(shock): Then how long did we do that?
linnet(glad): It was getting light, Hob.
hob: ...I could start with you tomorrow. Then you'd be done first.
linnet: I'd like it better if you ended with me. Then you can sit down for a minute, and we'll have some tea.
hob(glad): I'd like that. I'll count faster.
`,
  'edda+wystan:1': `
bg L green dusk
song home
left wystan
right edda
edda: You fletch your own arrows? You don't even own a bow.
wystan: They aren't mine. I picked them up after the battle. Thirteen of your twenty can be used again.
edda: You walked around over there and counted my misses?
wystan: I counted your arrows. The misses were implied.
edda(angry): There was wind!
wystan: There was. I straightened the feathers, so it will bother you less.
edda: ...That's either very rude or very sweet.
wystan: I'm told it's a talent of mine.
`,
  'edda+wystan:2': `
bg L green night
song home
left edda
right wystan
edda: You left something in my quiver. There's a piece of paper around one of the arrows.
wystan: That's the good one. It flies half a hand to the left. I thought you should know.
edda: You wrote a *letter* about an arrow?
wystan: It's four lines long. It's a note.
edda: "It pulls to the left, but it wants to go straight. Be patient with it." ...Who are we talking about here, Wystan?
wystan(shut): The arrow.
edda(glad): I hit a man's hat with it today. At eighty yards. I aimed half a hand to the right, and I said something nice to it first.
wystan: What did you say?
edda: I said, "Somebody took a lot of trouble over you, so don't embarrass me."
wystan(glad): ...That should do it.
`,
  'edda+wystan:3': `
bg L green dusk
song home
left wystan
right edda
wystan: You had nineteen hits out of twenty today.
edda: And the last one?
wystan: I couldn't find it. I looked for an hour.
edda: It's here. I kept it. It's the one you wrote the note for.
wystan: You didn't shoot it? It's your best arrow.
edda: That's why. If I shoot it, it might break, and then I'd only have the ordinary ones you mend for me every single night.
wystan: They aren't ordinary. They all have notes. You never unrolled the others. They're under the feathers.
edda(shock): *All* of them? What do they say?
wystan(shut): Mostly things about the wind.
> Edda unrolls the first one. It isn't about the wind. She reads it twice, and then she moves over to make room by the fire.
`,
  'hob+magnus:1': `
bg L green dusk
song home
left magnus
right hob
magnus: "Oh, the river is wide and the river is cold..." Come on, boy, you know this one!
hob: I don't sing. I'm too loud. They asked me to stop at my own birthday.
magnus(glad): Too loud! I once sang a barge off a sandbar. Come on. From the belly.
hob: The river is... wide?
> Several birds leave the forest.
magnus(shock): ...By all the saints. Where have you been keeping that?
hob(glad): In the candle shop.
`,
  'hob+magnus:2': `
bg L green night
song home
left hob
right magnus
hob: Magnus? What do I do with my hands when I sing?
magnus: What do you do with them now?
hob: I hold my shield.
magnus: Then hold your shield. My wife used to hold a spoon. She said a song needs something to lean on.
hob: I tried it at the well this morning. Quietly. A woman came out and gave me an egg.
magnus(glad): That's how it starts, boy! First it's an egg, and before you know it somebody marries you.
hob(shock): I only wanted the egg!
magnus: That's what I said, too. We were married for eleven years. ...Come on. The verse about the lock keeper. From the belly.
`,
  'hob+magnus:3': `
bg L green dusk
song home
left magnus
right hob
magnus: You sang by yourself today. I heard you, all the way from the other end of the line.
hob: I'm sorry. It got foggy, and I couldn't see anybody. I couldn't count.
magnus: ...So you sang.
hob: You told us you do that on the river, so the other boats know where you are.
hob: And then Finch whistled, and somebody banged on a pot, and I knew everyone was there.
magnus(sad): I've been singing into that fog for six years, Hob. I never thought about what I'd do if somebody answered.
hob: What do you do?
magnus(glad): You go on to the next verse, I think. It's been a while. You'll have to give me the note.
> Hob gives him the note. Two horses run away. They come back for the refrain.
`,
  'finch+magnus:1': `
bg L green dusk
song home
left finch
right magnus
magnus: That's my purse you're holding.
finch: I was only checking if it was safe. It wasn't. You're welcome.
magnus: Did you look inside?
finch: There's no money in there! There's just a dried flower.
magnus(sad): Marigold. She used to put one in my pocket every spring, so I'd find my way home.
finch(sad): ...I'm sorry. Here.
magnus: You put it back more carefully than you took it. You'll be all right, boy.
`,
  'finch+magnus:2': `
bg L green night
song home
left magnus
right finch
magnus: You're awake. What's the matter?
finch: Nothing. How do you steer a ferry?
magnus: In the middle of the night?
finch: I was just thinking. If somebody can't steal any more, because he promised somebody he'd stop, then he has to know how to do something else.
magnus: Hm. Hold out your arm. That's the rudder. Now I'm the river, and I push. What do you do?
finch: I push back!
magnus: Then you've broken your rudder. You lean on it. The river does all the work, and you just tell it where you'd like to go. Politely.
finch: ...That's the same as picking a pocket.
magnus(glad): I'm going to pretend you said something else.
`,
  'finch+magnus:3': `
bg L green dusk
song home
left finch
right magnus
finch: Check your pockets.
magnus: Oh, no. What's missing?
finch(glad): Nothing! Check them!
magnus: There's my pipe. There's my purse, and it's still empty. There's... what's this?
finch: It's a marigold. A new one. A lady down the road has a pot of them in her window.
finch: I put it in there this morning, and you didn't notice it all day. That's my best work ever.
magnus(sad): ...
finch: You said she did that so you'd find your way home. I know it isn't the same. I just thought somebody should keep doing it.
magnus: Come here, boy. ...No, it isn't the same. It's a different flower, and a different thief.
if won:s10
magnus(glad): When she's afloat again I'll need somebody to throw the rope. It's hard work, and it pays in soup.
else
magnus(glad): When I have a boat again I'll need somebody to throw the rope. It's hard work, and it pays in soup.
fi
finch: How much soup?
`,
  'corbin+nadira:1': `
bg L green dusk
song home
left corbin
right nadira
corbin: How about a friendly bout? If I win, you tell me how you do that thing with your wrist.
nadira: And if I win?
corbin: You won't.
> It takes about as long as a sneeze.
corbin(shock): ...Do that again?
nadira: That was three times already. You didn't see the first two.
corbin(glad): I'm in love! With the wrist, I mean! With the wrist!
nadira: You are a very strange country.
`,
  'corbin+nadira:2': `
bg L green night
song home
left nadira
right corbin
nadira: You have been following me around for three days with a sword in your hand. In my country that means one of two things.
corbin: I want to learn the wrist!
nadira: Good. It was the less expensive one. Hold this egg.
corbin: Why?
nadira: Now draw your sword with the same hand. ...You see? You hold everything as if it wanted to run away.
corbin(shock): That was my supper!
nadira: Here is another one. I bought twelve. When there is an egg left at the end, we will talk about the wrist.
> There is no egg left at the end. She comes back the next evening with twelve more.
`,
  'corbin+nadira:3': `
bg L green dusk
song home
left corbin
right nadira
corbin(glad): Look! Look at this! Sword, egg, sword, egg! Nothing's broken!
nadira: Hm. Again. Slower.
corbin: You're smiling.
nadira: I have the sun in my eyes.
corbin: It's behind you. Will you show me the wrist now?
nadira: That was the wrist. You have been doing it since yesterday. I did not tell you, because you would have started to think about it.
corbin(shock): ...I can do the *wrist*?
nadira: My brother needed two years. He broke more eggs than you did. He laughed about every one of them, just like you.
if won:s8
if idris
corbin(shock): Idris did? He never said a word about eggs!
nadira: He is still ashamed of the carpet. ...Give me that one. I will boil it, and I will tell you about the carpet.
else
corbin(sad): You mean Idris.
nadira(sad): Yes. There was a carpet, and he never forgave himself for it. ...Give me that egg. I will boil it, and I will tell you about him.
fi
else
corbin: You never said you had a brother.
nadira(sad): No. I never said it to anyone here. ...Give me that egg. I will boil it, and I will tell you about him.
fi
`,
  'emeric+nadira:1': `
bg L green dusk
song home
left emeric
right nadira
emeric: Excuse me. Is that an actual southern service contract? With the river clause? I've only ever read about those!
nadira: You want to read my contract?
emeric: Could I? I'm sorry. It's just that nobody ever writes the exit into the first line! It's beautiful! It's the opposite of... well. Of my work.
nadira: Where I come from, a promise without a way out is not called a promise. It is called a rope.
emeric(sad): ...I wish I had met you a year ago.
nadira: A year ago I would have charged you for it.
`,
  'emeric+nadira:2': `
bg L green night
song home
left nadira
right emeric
nadira: You read my contract for two hours. What have you found?
emeric: I'm sorry. There's a mistake on the third page. "The hired sword shall leave with everything that is hers." But it never says what that is.
nadira: It is one bag. Why would they write that down?
emeric: Because it means only you can decide it! Nobody else can tell you what you may take along.
emeric: It's the best sentence in the whole thing, and I think it's an accident.
nadira: My grandmother wrote that page. Nothing she did was an accident.
emeric(shock): Your *grandmother* wrote it?
nadira: She couldn't write. She said it out loud, and a clerk had to sit there until he got it right. It took him a week.
emeric(glad): ...I would have given anything to be that clerk.
nadira: She would have eaten you alive.
`,
  'emeric+nadira:3': `
bg L green dusk
song home
left emeric
right nadira
emeric: I wrote something. It's a contract. Would you read it? You're the only one here who'd read it properly.
nadira: "Between Emeric Quill, and the thing he did." ...This is not a usual partner.
emeric: No. I know. Go on.
nadira: "He will carry it. He will not put it down when it's heavy, or when nobody is looking. He will try to mend what can be mended."
nadira: It has no way out.
emeric(sad): I couldn't think of one. I don't think I should have one.
nadira: Then it is a rope, and I told you what I think of ropes. Give me the pen.
> She writes for a while. Her letters are very small and very straight.
emeric: "On one day of each week he will put it down, and eat something, and let the others carry it." ...The others?
nadira: I signed at the bottom. There is room for more. Go and ask them.
`,
  'lucan+signe:1': `
bg L green dusk
song home
left signe
right lucan
signe: You're brushing him the wrong way.
lucan: I'm brushing him the way the book says.
signe: Butter hasn't read the book.
lucan: Why did you come with me, Signe? You lost a bet. One month, that was the agreement.
signe: Is it over? I don't have a calendar.
lucan: I gave you a calendar.
signe(glad): Butter ate it.
`,
  'lucan+signe:2': `
bg L green night
song home
left lucan
right signe
lucan: I looked up the bet. "The loser serves for one month, or until the winner smiles."
signe: ...You weren't supposed to look that up.
lucan: Who writes something like that?
signe: Your cook. The whole kitchen was in on it. They said they hadn't seen it since you were nine.
lucan(shock): The *whole* kitchen?
signe: The stable boys, too. There's a lot of money in that pot by now.
lucan(glad): ...That's ridiculous.
signe(shock): There! That was one! That was... oh.
signe(sad): Oh, no. I guess I have to go home now.
lucan(shut): I didn't smile. I'll swear to it, and you may tell the kitchen that.
`,
  'lucan+signe:3': `
bg L green dusk
song home
left signe
right lucan
signe: I've packed my things.
lucan(shock): You're leaving?
signe: I lost a bet, and I served my month. Then I served a few more, because I can't count. It's time I stopped being here because of a bet.
lucan: I see. That's... I understand. I'll have somebody saddle Butter.
signe: Lucan. I've packed my things, and I carried them once around the camp, and I came back in on the other side. Now I'm here because I want to be.
lucan(shut): ...You could have simply said that.
signe: I wanted to see your face!
lucan: And what did my face do?
signe(sad): It fell right off, you poor man.
lucan(glad): Then you may tell the kitchen they have won. You can tell them I smiled at you, too. I'm doing it now, and I don't intend to stop.
`,
  'emeric+linnet:1': `
bg L green dusk
song home
left linnet
right emeric
linnet: You haven't slept, Master Quill.
emeric: I'm sorry. Have I kept you awake? I'm sorry.
linnet: You say that fifty times a day. I've been counting. Who are you really saying it to?
emeric(shut): ...
if won:c15
emeric(sad): To Ambrose, I think. He came at me with a spear in the pass, and I'm the one who taught him to write down whatever he's told.
linnet: Have you said that to him?
emeric: ...No. I've said I'm sorry to the horses, twice.
linnet: Then don't tell me, and don't tell the horses. He's right over there.
else
emeric(sad): There was a young man in the pass. He had very neat handwriting. He used to copy out my lectures. He came at me with a spear.
linnet: Then don't tell me you're sorry. Tell me his name.
emeric: ...Ambrose. His name is Ambrose.
linnet: Good. We'll look for him.
fi
`,
  'emeric+linnet:2': `
bg L green night
song home
left emeric
right linnet
emeric: Sister, I've brought back your blanket. I'm s... Thank you for the blanket.
linnet(glad): You caught that one yourself.
emeric: I've been practicing. I've said it only nine times today. Two of those were to a chicken.
linnet: What did you do to the chicken?
emeric: I looked at it when I was hungry.
linnet: Here, hold this bandage. Put your finger on the knot. ...You have good hands for this. You don't pull.
emeric: I've only ever held books. They tear so easily.
linnet: So do people. Come back tomorrow. I have more work than hands, and I'd rather have you awake here than awake over there.
`,
  'emeric+linnet:3': `
bg L green dusk
song home
left linnet
right emeric
linnet: You fell asleep.
emeric(shock): I did? When?
linnet: This afternoon. You were rolling up a bandage, and you leaned on the wagon, and you snored. I put a sign on you that said "Do not touch."
emeric: I had a dream. I was in my old lecture room, and it was full of people. I couldn't remember what I was supposed to teach them.
linnet: What did you do?
emeric: I asked them what they needed. ...Somebody wanted a glass of water. So I went and got it.
linnet: That's what I do all day long, Emeric. There's no more to it.
emeric(glad): I read four hundred books, and it isn't in any of them.
linnet(glad): Then write it down. And then get some water. There's a line of people outside.
`,
  'edda+signe:1': `
bg L green dusk
song home
left edda
right signe
edda: What is it like up there?
signe: Cold, and loud, and there are bugs in your teeth.
edda: Oh.
signe(glad): And then you come out above the clouds, and there's nobody in the whole world but you and the sun, and you scream like a baby. Want to try?
edda(shock): Now? I'm afraid of ladders!
signe: That's fine. There's no ladder.
> Everyone in the camp hears Edda for the next few minutes, first from the left and then from the right.
edda(shock): AGAIN!
`,
  'edda+signe:2': `
bg L green night
song home
left signe
right edda
signe: You were up there for an hour with me today, and you didn't scream once.
edda: I was busy. I was looking for our house.
signe: That's a long way to look.
edda: I know. But you said you can see everything from up there. So I looked for the pond, and the mill, and the goose.
signe(sad): Did you find it?
edda(sad): There was some smoke. I think it was just clouds.
signe: When I left home I was so happy, I forgot to look back. I've been trying to remember for three years what it looks like from above.
edda: What do you do about it?
signe: I look at whatever is down there, and I pretend it's mine. It's a big help. Tonight I've got a very nice camp.
`,
  'edda+signe:3': `
bg L green dusk
song home
left edda
right signe
edda: I made something for Butter.
signe: It's a hat.
edda: It isn't a hat! It's a target cover. It goes over his ears, so he doesn't jump when I shoot from his back.
signe: You want to shoot from his *back*?
edda: I thought about it all night. You fly, I shoot, and we're gone before they've looked up.
signe: You're the woman who's afraid of ladders.
edda: I'm still afraid of ladders. A ladder doesn't come and catch you when you fall off it. He does. He did it twice.
signe(glad): Three times. You had your eyes shut for the second one.
edda(shock): There was a *third* one?
> Butter wears the hat for the rest of the evening. He looks very proud of it. Nobody dares to laugh.
`,
  'garrick+magnus:1': `
bg L green dusk
song home
left magnus
right garrick
magnus: You sit down like I do, old man. In three parts.
garrick: The knee is from Harrow Field. The back is from the bed at the last inn.
magnus: Ha! Do you ever think about stopping?
garrick: Every morning. Then somebody drops a spear, and I find I am already standing.
magnus: My wife would have called you a fool.
garrick: She sounds like a wise woman.
magnus(glad): She married me, so that's two of you I can't explain.
`,
  'rhosyn+signe:1': `
bg L green dusk
song home
left signe
right rhosyn
signe: Butter and Thimble shared a fish today.
rhosyn: Thimble took his half and then ate the other half.
signe: That's sharing where I come from.
rhosyn: He's never done that before. He doesn't like anybody. He bit a duke once.
signe(glad): Good for him! Which one?
rhosyn(glad): ...I wasn't allowed to laugh at the time. I've been saving it up for four years.
`,
  'rhosyn+signe:2': `
bg L green night
song home
left rhosyn
right signe
rhosyn: You sleep like a rock. I walked past you three times.
signe: And you walk past people instead of sleeping. Lie down, you giant fool.
if won:c22
rhosyn: When I lie down I still count them. Eleven names. I always stop at the same one. She's been found, and I stop at her all the same. Mabyn.
else
rhosyn: When I lie down I start to count them. Eleven names. I always stop at the same one. Her name is Mabyn, and she was nineteen.
fi
signe(sad): Tell me about her, then.
rhosyn: ...She always sang on patrol. Badly. The whole coast could hear us coming.
signe: What did she sing?
> Rhosyn has to think about it. Then she hums it, and Signe gets every note of it wrong on purpose. Rhosyn is asleep before the third verse.
`,
  'rhosyn+signe:3': `
bg L green night
song home
left signe
right rhosyn
signe: I've been thinking. You should see my mountains someday. There's a ledge that's big enough for two.
rhosyn: Two riders?
signe: Two riders, one gryphon, one wyvern. And the rest of your wing, if they'd like to come. We'd have to build a bigger ledge.
rhosyn(shock): ...You counted my wing.
signe: You say eleven names every night. There were twelve of you. You always leave yourself out.
rhosyn(sad): I didn't think anyone was listening.
signe(glad): Butter was. He tells me everything.
> Rhosyn doesn't walk around that night, or the night after it.
`,
  'rhosyn+tamsin:1': `
bg L green dusk
song home
left rhosyn
right tamsin
rhosyn: You haven't given me an order all day.
tamsin: I asked you to scout the road.
rhosyn: You asked. I waited around for the order, and then you were already talking to somebody else.
tamsin: That's how it works here. You can say no.
rhosyn: I've been a soldier for ten years. I don't think I know how that word goes.
tamsin: Try it. Rhosyn, would you like some more of the turnip soup?
rhosyn: ...No.
tamsin(glad): See? You're a natural.
`,
  'rhosyn+tamsin:2': `
bg L green night
song home
left tamsin
right rhosyn
tamsin: You left the night before the oath. How did you know?
rhosyn: I didn't know anything. We had a dress rehearsal. Three hundred of us said the words, and we all breathed in at the same time.
rhosyn(shut): It was the most beautiful thing I'd ever heard. I went outside and was sick behind the stables.
tamsin: And you never told anyone.
rhosyn: I told Thimble. I said, "I'll wake the others in an hour." Then I said it again an hour later. That's the whole story. I was scared, and it got light.
tamsin: I'm scared every morning. Edda says it's how she can tell I'm awake.
rhosyn(glad): ...I'll write that on my shield.
`,
  'rhosyn+tamsin:3': `
bg L green dusk
song home
left rhosyn
right tamsin
rhosyn: I have a report. Then I have something that isn't a report.
tamsin: Start with the second one.
if won:s13|won:c22
rhosyn: I'm going to see those of my wing who are awake. They might not want to know me. I'll go anyway, and stand there, and let them say it.
else
rhosyn: When my wing sees me again, they might not want to know me. I've decided I'll go anyway, and stand there, and let them say it.
fi
tamsin: Do you want company?
rhosyn: No.
rhosyn(glad): ...That was a real one. Did you hear it? I wanted to say no, and I said it.
tamsin(glad): I heard it. I'm coming anyway.
rhosyn: You can't do that. I said no!
tamsin: You can carry the banner that day, then. It's a law. I have to stand next to it.
`,
  'hob+rhosyn:1': `
bg L green dusk
song home
left hob
right rhosyn
hob: Excuse me, Captain. How do I count him? Your wyvern, I mean.
rhosyn: Count him?
hob: I count everybody at night. I never know what to do about the horses, so I do them separately.
hob: But he looked at me as if he wanted to be on the main list.
rhosyn: He looks at everyone like that. He's deciding what they taste like.
hob: Oh. So... the main list?
rhosyn(glad): The main list.
`,
  'hob+rhosyn:2': `
bg L green night
song home
left rhosyn
right hob
rhosyn: You went out in the rain to count us again. You had already done it twice.
hob: Somebody had moved. It was just Edda. She was getting a cookie.
rhosyn: I lost eleven people in one night, and I didn't count them once. I just didn't want to look.
if won:s13|won:c22
hob: ...I could count them for you. If you told me their names. Those who are awake, and the others, too.
rhosyn(sad): What good would that do?
hob: I don't know, Captain. But then somebody would notice, if one of them was missing.
else
hob: ...I could count them for you. If you told me their names. They wouldn't be here, but they'd be on the list.
rhosyn(sad): What good would that do?
hob: I don't know, Captain. But when they come back, I'll be able to say nobody's missing.
fi
`,
  'hob+rhosyn:3': `
bg L green night
song home
left hob
right rhosyn
hob: ...and Edda, and Finch, and Thimble. And then Mabyn, Cadoc, Ifan, both of the Pryces...
rhosyn: You learned them by heart.
hob: They come after the horses. It's a long list, but I've got a big head. My mother used to say there's a lot of room in there.
rhosyn: You left one out.
hob(shock): Did I? Who?
rhosyn(glad): Hob Tallow. You never count yourself. I've been listening for a week.
hob: ...I always think I'd notice.
if saw:s13:struck:1|saw:s13:struck:2|saw:s13:struck:3|saw:s13:struck:4
rhosyn: I'll do that one from now on. Every night. One Hob. He's here.
else
rhosyn: I'll do that one from now on. Every night. One Hob. Nobody's missing.
fi
`,
};
