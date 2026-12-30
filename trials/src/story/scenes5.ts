/** Scenes of chapters 21 to 26, the last side battle and the top of the tower (SPOILERS), in the language of script.ts. */
export const PART_E_SCENES: Record<string, string> = {
  c21a: `
bg ~ autumn mist
song road
> The Ash in November. For a week people have been coming down to the river, from every side, with bundles and with children.
> Nobody has ordered them to come. They want to call back their own people, who have sworn. All it takes is a ribbon and a name.
left lucan
right tamsin
lucan: I had forty boats promised, and I was very proud of it. There are a hundred and ninety down there. Two of them are bathtubs.
if won:s10
if magnus
left magnus
magnus(glad): And one's the *Marigold!* She only leaks on the left. Tell people to sit on the right.
left bargeman
bargeman: And I'm in the boat in front. Eben Tull, my lady, we've met. My daughter's in Calloway.
bargeman: I know every stone in this river, and most of them know me.
else
left bargeman
bargeman: Eben Tull, my lady. We've met. My daughter's in Calloway. I'm steering Magnus Holt's *Marigold*, right in front. I thought she ought to see this.
fi
else
left bargeman
bargeman: Eben Tull, my lady. We've met. My daughter's in Calloway, so I'll steer the first one. I know every stone in this river, and most of them know me.
fi
if won:s3
left philippa
philippa: I have eleven cousins on the river, and I've told all of them that the others are coming. Now nobody dares to stay at home.
fi
left bettany
if won:s1
bettany: I've baked for nine hundred. It isn't enough, it never is! Who's got a hand free? You there, with the bow!
else
bettany: Bettany's the name, I'm a baker. I've baked for nine hundred, and it isn't enough, it never is! Who's got a hand free? You there, with the bow!
fi
left finch
right edda
finch: There's a boy over there who's brought a shoelace. For his teacher. He says the teacher will know whose it is, because of the knot.
edda: Is it a good knot?
finch: It's *awful*.
black
bg ~ autumn mist
song grief
> Emeric has asked Tamsin to come to the end of the landing, where nobody else is. He has two sheets of paper, and he has put a stone on each of them.
left emeric
right tamsin
emeric: This is Provost Kerr's copy of the wall in the king's tomb. And this is what you read there, just as you told it to me that evening on the shore.
emeric: I've finally put the two side by side. "The last word it heard, it keeps." That's where Kerr's copy stops, in the middle of the line.
tamsin: And how does mine go on?
emeric(sad): "And made whole, it will say it again." If the strip goes back in, the First Banner says its last word once more, to everybody who's bound.
tamsin: The first king's last words... "Stay with me."
emeric: Yes. The regent thinks that a whole banner would leave the Sworn as they are. It wouldn't, Tamsin. They'd all sit down and die.
tamsin: So we never let him have the strip.
emeric: No. Only, the wall also says how the First Banner can be undone, for good, and the oath with it. "Put the loose end back."
emeric: The strip has the only loose end there is. It has to go back in, with nobody's ribbon left on it. Then somebody pulls that thread.
tamsin: And four people hold the corners, who aren't bound by anything.
emeric: And who have come all the same. ...But the moment the strip is back in, the banner speaks, and all the Sworn sit down.
tamsin: And until somebody pulls the thread?
emeric(sad): They sit. In the snow, probably.
> Out on the water somebody is teaching the bathtubs to stay in line.
tamsin: No. If anything goes wrong, they all die. I won't do that to them.
tamsin: We'll call them back by their names. All of them, if we have to.
emeric: There are forty thousand of them, my lady.
tamsin: Then it's a good thing that we've brought bathtubs.
`,
  c21b: `
pask: Enemy boats at seven minutes past the hour. Write that down. ...They're early. Write down that they were *early*.
if saw:c8:boss
pask: And I will need somebody else to hold the pen. My arm has not been right since the sands. That's been written down as well.
else
if saw:c8:kept
pask: It's the same people as at the sands. They went right past me there. I have written four pages about it.
else
pask: It's the same people as at the sands. I have written four pages about them.
fi
fi
bargeman|lucan: Pask has laid the whole fleet across, boat beside boat, and put planks between them. But he moves the planks. He can't leave anything alone.
tamsin: Then we'll walk to the other side. Watch the planks!
`,
  c21c: `
bg barge autumn gold
song home
> The fog has gone. The river fleet lies across the Ash like a street, and people are walking over it with their bundles and their hens.
left pask
right tamsin
pask: You've gotten water into the log.
tamsin: I'm sorry, Commodore.
> He is sitting on a coil of rope, very straight. The tin has gone from his eyes, and he is holding a wet book in both hands.
pask: I have written down every hour for eleven months. I wanted there to be a record. I thought that somebody would come and ask to see it.
tamsin: What does it say?
> He turns the pages. He has to turn quite a lot of them.
pask(sad): That everything was done on time.
left nadira|lucan
right pask
nadira|lucan: How many did you take up this river, Commodore? You must have written that down, too.
pask: Nineteen thousand, four hundred and six.
nadira|lucan: With their names?
pask: ...With their *names*. Of course with their names. What do you take me for?
> It is quiet on the deck for a moment. Then several people reach for the book at the same time.
left tamsin
right pask
tamsin(glad): Commodore, there are three thousand people behind me who'd like to know where somebody is.
pask: It is in order of arrival. They would have to stand in a line.
tamsin: They're *good* at that.
black
bg ~ autumn dusk
song road
> The landing at Calloway is a mile off. They can see the island now, and the towers, and the five white arches of the bridges.
left perpetua
right tamsin
perpetua: The commodore is still reading out his names. He has a good voice for it. I'd never have thought so.
tamsin: Mother? If somebody comes all this way tomorrow, and doesn't find the one they came for... What do I tell them?
perpetua: Nothing, child. You hold the pole down to them, so that they can take their ribbon home again.
left nadira|lucan
if nadira
nadira: And nobody may forget that. A ribbon on your banner must not hold anybody who only came for a day. I've told them so.
else
lucan: And nobody may forget that. A ribbon on your banner must not hold anybody who only came for a day. I've told everybody.
fi
black
bg ~ autumn night
song night
> Late that night a very small person is sitting under the canvas of the third boat, between two sacks of flour.
left finch
right nia
finch(shock): *Nia?* You were supposed to stay at the abbey!
nia: They've got a cook there now, and four sisters, and somebody who does the counting. I asked if they could do without me, and they said yes.
nia: I didn't know they'd say *yes*.
finch: So you stole a boat?
nia: I was invited. By a bathtub.
> She pulls her blanket up. She has a ribbon around her wrist. It is made of the string that a flour sack is tied with.
nia: I know somebody's name, too.
`,
  // ================================================================ Chapter 22
  c22a: `
bg bridge city mist
song keep
> Calloway, at sunrise. Three white bridges go across to the island, and at the far end of them stand the Sworn. They stand all the way up the hill.
left isaura!|garrick
right tamsin
if isaura
isaura: I have guarded these bridges for six years. The order says that nobody who carries a weapon is to be let across.
else
if new:isaura
isaura: Good morning, Lady Hale. I said that I would be here. I have guarded these bridges for six years.
isaura: The order says that nobody who carries a weapon is to be let across.
else
garrick: Isaura Crane guarded these bridges for six years. Her order still stands. Nobody who carries a weapon is to be let across.
fi
fi
tamsin: And if somebody doesn't carry one?
if isaura|new:isaura
isaura: Nobody has ever asked. It says nothing about that. ...I left it out, I think. I must have been in a good mood.
else
garrick: It says nothing about that. ...I think that she left it out. She must have been in a good mood.
fi
isaura!|garrick: Those who were taken in towns and villages will only stand there.
isaura!|garrick: But the guards behind them come from Calloway, and their captains have orders of their own.
left edda
right tamsin
edda: So we get everybody across, and keep the guards busy.
> Behind them the road is full of people, as far as the next hill. Nobody is talking.
> The ribbons make a noise, though. There are three thousand of them on the pole.
tamsin: I can hardly lift it.
edda: Well, don't look at *me*. I've got my own things to carry.
left rhosyn
right tamsin
rhosyn: Mabyn's up there. In the second row, with her wyvern. I stood in front of her door that night, and I never knocked.
if hurt:rhosyn
rhosyn(sad): And I can't even walk. Put me in the cart, right at the end of the bridge. If somebody gets to her, tell her who's sitting there.
else
rhosyn: I have to get to her. If the others don't like it, I'll go up there by myself.
tamsin: The others like it fine.
fi
left nia
right tamsin
nia: I'm coming, too. I'm small, so they'll miss me.
tamsin(shock): Nia! You can't...
nia: You said it has to be somebody who knows them. My mom's up there, and I'm the only one who knows her.
nia: The others only know she makes good dumplings.
> Tamsin opens her mouth, and closes it again. Then she holds the pole down, very low.
tamsin: Stay behind Edda.
nia: I'll stay behind *you*. She keeps running off.
`,
  c22b: `
isaura|garrick|edda|tamsin: There are the Sworn. Do you see that they look straight ahead? They've seen every one of us. They can't turn their heads.
> All along the bank people begin to call. It is not a battle cry. It's names, three thousand of them, all at once.
nia: MOM!
tamsin: Get these people across! Whoever reaches the one they came for can do the rest alone!
`,
  c22m: `
song grief
left nia
right maud
nia: Mom? It's me. It's Nia.
> The woman in the gray sash looks straight ahead. Her lips are moving, but there is no sound.
nia: There were thirty-one, and I counted them every night. All of them are there. Sam has lost a tooth, but it was one of the loose ones.
> She has to stand on her toes to reach the wrist. It is a very good knot. She has practiced it.
nia(sad): Maud Reeve. That's your name. You can stop now, if you want.
maud(shock): ...one. Two. Three...
maud(sad): Nia? How *tall* are you?
> Maud counts the children once more herself, out loud, with her face in the girl's hair. She gets to thirty-one, and then she says: "And you."
`,
  c22r: `
song grief
if rhosyn
left rhosyn
right mabyn
rhosyn: Mabyn. Mabyn Gower. It's me. I stood at your door that night, and I didn't knock.
> The young woman on the wyvern doesn't move. But her wyvern does. It lays its head on the stones, right in front of Thimble.
rhosyn(sad): I told myself I'd wake you in an hour. And then I was gone, and it was morning, and you were all standing in line.
rhosyn: Give me your hand. This ribbon is mine. It's yours now.
mabyn: ...I know. I heard your boots.
rhosyn(shock): What?
mabyn: You stood out there forever. I thought, she'll say it when she's ready. And then I went back to sleep. I could have opened the door, too, you know.
> Rhosyn sits down on the stones, just where she is. She has carried that for five months.
mabyn: Is it morning? ...Is there any breakfast?
else
left tamsin
right mabyn
tamsin: Mabyn Gower? Somebody is waiting for you, at the end of the bridge. She can't come to you herself today. She has sent the cart.
> The cart comes rattling over the stones, much too fast. A hand reaches out of it, with a ribbon.
> "Mabyn!" It is Rhosyn's voice. "It's me. I stood at your door that night, and I didn't knock."
mabyn: ...I know. I heard your boots. I thought, she'll say it when she's ready. And then I went back to sleep.
> It is quiet in the cart for a while. Then somebody in there begins to laugh, and it doesn't sound like laughing.
fi
`,
  c22c: `
bg : city gold
song home
> It is over by noon. There are people everywhere on the bridges, and most of them are holding on to somebody.
if saw:broken
> Not all of them. Some are sitting alone at the side, with a piece of paper in their hand.
else
> Up in the city the bells have begun to ring. It doesn't sound right, since nobody up there has ever done it before.
fi
if saw:found:fennimore
left dorrit
right fennimore
dorrit: I brought two rolls. I didn't know what else to bring. You always took two.
fennimore: The second one was for you, Mrs. Birch.
dorrit(shock): For *me?*
fennimore: You were on your feet from four in the morning, and I never once saw you eat. I wanted to give it to you. Then I always said, "Well, good day."
fennimore: ...I fed it to the ducks. For four years. I'm sorry.
> Dorrit Birch looks at him. Then she tears one of the rolls in two, and sits down.
fi
if saw:found:hew
left tulle
right villager:hew:m1
tulle: Look at that sash! It hangs down to your *knees!* I sewed four thousand of them, and I told them they needed sizes!
villager:hew:m1: Hello, Aunt Colette.
fi
black
bg : city dusk
if saw:boss
> Hollis Trent sits on the edge of a horse trough, with his hands tied.
> He tells everybody who goes by that he had given an *order*, and that people were *hugging*.
else
> Nobody has seen Hollis Trent since. There is a gray cloak lying in the street, and a goat is eating it.
fi
> In the afternoon those come who have found nobody. There aren't many. They stand in front of the pole, and none of them wants to be the first.
left villager:joan:f2
right tamsin
villager:joan:f2: They told me he isn't here. He's at the coast, they say. Or he was in the summer.
villager:joan:f2(sad): I've still got the ribbon up there, my lady. What do I do with it now?
> Tamsin holds the pole down until the end of it touches the stones.
tamsin: You take it with you, and you go to the coast. If I'm still allowed to, I'll come along.
> It takes until dark. One after another they untie their ribbons. In the end only those of the company are left, and the pole is so light that it feels wrong.
left maud
right nia
maud: Why have you got only one mitten?
nia: I gave the other one to Sam. He says that one is enough, if you change hands.
maud: Hm. ...And who does the counting here?
if hob
nia: They've got somebody. But he counts everything twice.
else
nia(sad): They had somebody. He counted everything twice. Now they all do it.
fi
maud(glad): That's how it's done.
black
bg : city night
song night
> The guards have gone up to the palace. Its gate is shut. There is a light in only one of the windows, very high up in the northwest.
left lucan
right tamsin
lucan: The city's ours, I think. I've been given the keys of a bank. I don't know what I'm supposed to do with them.
left isaura!|garrick
isaura!|garrick: That window belongs to the king. He is supposed to be asleep at eight.
tamsin: He's awake.
if isaura|new:isaura
isaura: Yes. He always is. I never wrote that in a report.
else
garrick: Yes. He always is. I stood down here often enough, and looked up at it.
fi
`,
  // ================================================================ Chapter 23
  c23a: `
bg : city night
song keep
> At midnight the company stands behind the palace kitchens. They have come for Osric, the king.
> The door is open. The cook has put a stone in it, and has gone home.
left isaura!|garrick
right tamsin
isaura!|garrick: Osric is ten. His parents died when he was four. Aldous Veyne has read to him every evening since then. He does all of the voices.
tamsin: What did they tell him?
isaura!|garrick: That everybody is very busy. His friends came to play on Sundays, and then their parents swore, and they swore, and nobody came any more.
if isaura|new:isaura
isaura(sad): He asked me about it once. I said that I would look into it.
left edda
right isaura
edda: Did you?
isaura: ...No.
fi
left nadira|lucan
right tamsin
nadira|lucan: Whoever speaks for the king speaks for the country. If the regent can't give an order any more, the boy can.
tamsin: He's *ten*. I'm not getting him because of what he can sign.
tamsin: I'm getting him because he's sitting up there, and he knows that something is wrong, and nobody will tell him what.
left finch
right tamsin
finch: I'll go first. I'm good with that kind of window.
black
bg i palace night
> It is dark in the palace, and very tidy. Every few steps a lamp burns in a bowl on the floor. The one at the far end goes out by itself.
> Then the next one.
`,
  c23b: `
thrale: There are *visitors*. At this hour. ...Please put out the lights. They will find it harder to disturb anybody.
if isaura|garrick|emeric
tamsin: Who was that?
isaura|garrick|emeric: The chamberlain. He has kept order in this house for thirty years. He begins with the lamps.
fi
tamsin: Stay close together! ...No, wait. I didn't say that. You know what I mean.
`,
  c23r: `
left tamsin
right osric
> Somebody has pushed a chest of drawers against the door from the inside. It takes a while until it is pushed away again.
osric: Are you here to kill me? Mr. Thrale said you would be.
tamsin: No. I'm Tamsin.
osric: I'm Osric. I have already packed.
> There is a bag beside him. In it are a pair of socks, a wooden horse with three legs, and the great seal of Estmark.
tamsin: Is that...?
osric: It's mine. You press it into the wax. Nobody has ever asked me for it, so I thought I'd better look after it.
osric: Is my uncle very ill? He isn't really my uncle. He's my uncle in every way except the real one.
tamsin(sad): Yes. He's very ill.
osric: He told me he had a cough. ...He always tells the truth when you ask him. So I didn't ask him again.
> He puts the horse back into the bag, very carefully, with its head on top.
osric: I'd like to see him now, please. I know a way. It's behind the carpets on the wall. I'm not allowed to know it.
`,
  c23c: `
bg i palace night
song night
> At the foot of the stairs they stop to get their breath back. Osric goes from one to the next, and holds out his hand to each of them.
left osric
right edda
osric: How do you do. What's your name?
edda: Edda. Edda Marsh. I shoot things.
osric: How do you do, Edda Marsh. ...And who is that?
if hob
left hob
hob: Hob Tallow, Your Majesty. Candles. If you ever need any.
fi
if tolly
left tolly
tolly: Tolly Birch. I was sworn, sir. I'm not any more. They came and fetched me.
fi
if garrick
left garrick
garrick: Garrick Thorne, Your Majesty. I knew your grandmother. She threw a shoe at me.
fi
left osric
right tamsin
tamsin: Do you do that with everybody?
osric: I used to know all of the guards. There were sixty-two. Then they got new eyes, and they didn't say anything when I said good morning.
osric: I still say it. I thought, perhaps they can hear me.
if ambrose|tolly
left ambrose|tolly
ambrose|tolly(sad): They can. ...They can, sir. You've got no idea how much they can.
else
left garrick
garrick(sad): They can, Your Majesty. I was one of them. I would have given an arm for a good morning.
fi
> Osric thinks about that for quite some time.
left osric
osric: Then it was right to say it.
black
bg i palace night
> At the top of the stairs there is a window. Something is moving behind the glass, slowly, from above to below.
> It takes Tamsin a moment to see what it is.
left tamsin
right emeric
tamsin(shock): It's snowing.
`,
  // ================================================================ Chapter 24
  c24a: `
bg i palace hall
song none
> The doctor gave the regent until about the first snow. By now it is lying on the windowsills, as thick as a finger.
left thrale
right tamsin
if saw:c23:boss
> Mr. Thrale has gone ahead of them, with a bandage around his head. He has not said a word.
> He stands in front of the last door, with a lamp in his hand.
else
> Mr. Thrale stands in front of the last door, with a lamp in his hand. He has given up putting them out.
fi
thrale: The regent has had himself carried into the hall. He said that he had an appointment with you. I've put a blanket on him, but he won't keep it.
osric: Mr. Thrale? Is my uncle afraid?
thrale(sad): ...I couldn't say, Your Majesty. He asked me what day it was, and I told him. He said, "Ah."
> The chamberlain gives the lamp to the boy. He has never let anybody carry one before.
left isaura!|garrick
right tamsin
isaura!|garrick: Sir Anselm Roake is in there. He was the first to swear, of all of them. Nobody made him do it. He had asked if he might.
tamsin(shock): He *asked?*
isaura!|garrick: He had not slept since the war. He sleeps very well now. He would do anything so that it stays like that.
isaura!|garrick: There is an order in the regent's desk, in case he can't speak any more.
isaura!|garrick: "The strip has to be back in the First Banner before I die." Roake knows it by heart.
left emeric
right tamsin
emeric: If the regent dies now, all the Sworn die with him. If Roake puts the strip into the First Banner, they all sit down as well.
tamsin: And if I get to the regent first?
emeric: Then he can still call Roake off. He's the only one they'd listen to.
left edda
edda: So it's a race. Against an old man who's sitting in a chair.
tamsin: Yes.
edda: I *hate* those.
`,
  c24b: `
veyne: Miss Hale. ...You find me... rather short of time.
roake: Don't speak, sir. I'll see to it. She only has to give me the pole.
tamsin: Get me to that chair! Never mind the others! *Just get me to the chair!*
`,
  c24c: `
bg i palace hall
song none
> The guards have stopped. All of them look at the chair. The snow makes no noise at all on the high windows.
left veyne
right tamsin
veyne: Sit down, Miss Hale. ...No? You're quite right. Your mother never did, either.
veyne: I haven't got the breath for a speech. So I shall just say what I have to offer. It is everything.
veyne: As long as I live, I can name a captain over all of them. I would like to name you.
veyne: One sentence, and forty thousand people put down their weapons and walk home. Tonight. You wouldn't even have to raise your voice.
> Nobody says anything. She has the sentence ready. It's a good one. It has eleven words, and it would work.
tamsin: And if I got it wrong?
veyne: They would do it all the same.
tamsin: And who'd tell me?
> She looks around the hall. There are a hundred people in it, and there isn't a sound. It would be so easy to like that.
tamsin(sad): ...No. I'm sorry. I'd be good at it. That's just it. I'd be so good at it.
left emeric
right veyne
> Emeric puts two sheets of paper on the blanket, one beside the other. He has to hold them there, because the regent's hands won't do it.
emeric: That's what Provost Kerr read to you, sir. She stopped in the middle of the line. And that's how it goes on.
veyne: "And made whole, it will say it again."
emeric: The first king's last words, to everybody who has sworn. If you mend the First Banner, they sit down and die, just as his army did.
> The regent reads the line a second time. He has never in his life been wrong about a number.
veyne(shock): All of them. Whole or torn. Whatever I do, it is... all of them.
veyne(sad): Forty thousand, two hundred and eleven. I had it down as the *smaller* number.
left osric
right veyne
osric: Uncle Aldous? I brought the lamp.
veyne(sad): Osric. You ought to be in bed.
osric: You said you had a cough.
veyne(sad): Yes. I did say that.
left tamsin
right veyne
tamsin: How long can you hold on? If somebody sits here with you?
veyne: Why?
tamsin: Because people are standing in line out there who know the Sworn by name. We called back hundreds of them yesterday.
tamsin: As long as you live, they live. We only need time. You don't have to do anything. Just breathe.
tamsin: I'll sit with you. Now I will.
> She pulls up a stool. It is much too low, and it wobbles. He looks at her for a while, as if she had told him a number that he didn't know.
veyne: ...Until the morning, perhaps. If somebody reads to me. I've always done all the reading.
veyne: Please tell Sir Anselm... that he doesn't have to...
> He has no more breath for the rest of it.
black
bg i palace hall
song foe
left roake
right tamsin
> Roake has seen that the regent wants to say something. He has come closer to hear it. And then he has stopped, two steps away.
roake: He's trying to give me an order.
tamsin: He's telling you that you don't have to do it any more!
roake: I can't hear it. I'm sorry. I'd rather not hear it.
> Something is hanging over his arm. It looks like an old blanket, very large and very gray. It is the First Banner.
roake(sad): You're all so tired. Look at you. It will be so quiet.
tamsin(shock): Sir Anselm, *don't*...
> He doesn't tear anything out of her hand. He only lays the First Banner over the top of her pole, as gently as if it were a child asleep.
> The strip touches the cloth that it was cut from, and the threads find each other by themselves.
black
> And in the whole country, in a voice that nobody alive has ever heard, somebody says: "Stay with me."
`,
  // ================================================================ Chapter 25
  c25a: `
black
song none
> It isn't loud. It's the voice of an old man who has been alone for a very long time.
> But everybody who has sworn can hear it, and they all sit down.
> At the coast a watchman sits down beside his lamp. On the bridges, forty people sit down in the middle of a step.
> In the hall of the palace a hundred guards do.
bg sitting snowcity morning
> The square in front of the palace. The company had run outside, to get away from the banner. It was a good idea, and it made no difference at all.
> Now it is getting light, and nobody has moved.
left tamsin
> Everybody with a ribbon on Tamsin's banner is standing still in the snow. They look straight ahead, and there is tin in their eyes.
> Nobody has even had time to be afraid.
tamsin(shock): Edda?
right edda
> Edda has one hand on her braid. She must have been about to say something.
tamsin(sad): Edda, please. *Please*. I didn't say it. It wasn't me!
> The First Banner lies over the whole square. It has grown together with hers, and it is so heavy that she can't lift the pole any more.
left rhosyn
right tamsin
rhosyn(sad): The banner didn't take me. I have no ribbon on it. I gave mine to Mabyn on the bridge, and I never tied on a new one.
left osric
osric: I haven't got a ribbon there, either. I wanted to ask you, and then there wasn't time.
if isaura
left isaura
isaura: Nor have I. Nobody offered me one. I find that I'm grateful for it now.
fi
> Between those who stand and those who sit a woman is walking. She has snow in her hair, and she touches one after another on the shoulder.
left maud
right tamsin
maud: Four hundred and six. Four hundred and seven... You mustn't stop when somebody talks to you, or you have to start again. Four hundred and eight.
tamsin: You were set free. Yesterday, on the bridge. It can't touch you.
maud: It can't touch any of us who were called back yesterday. We're all over the city, putting blankets on people. We know what it's like.
maud(sad): I sat in a line for five months, my lady. I heard every single word that anybody said to me. So don't you stand there and be quiet. *Talk* to them!
if rhosyn&nadira
left rhosyn
right nadira
rhosyn: Nadira! Nadira Sool! Your fire's gone out, and somebody has touched your *books!*
> For one breath the tin goes out of her eyes.
nadira(shock): ...*Who* has...
> Then it comes back.
else
left osric
right lucan
osric: How do you do, Lucan Ferrers. It's Osric. We met on the stairs.
> For one breath the tin goes out of Lucan's eyes.
lucan(shock): ...Your Majesty...
> Then it comes back.
fi
left tamsin
right osric
tamsin(shock): They can hear us. The banner lets go of them for a moment! Why does it let go?
osric: Because they tied their ribbons on themselves. I've looked at all of them. They're tied with a bow. You can untie a bow.
`,
  c25b: `
tamsin: Call them by their names! That wakes them for a moment, and in that moment they have to untie their ribbons *themselves!*
osric: I know all of them. I asked.
> At the edge of the square somebody is coming who isn't standing still. There are several. They wear Lord Maule's colors.
> They came to take the king, and nobody has told them that their lord has gone home. They are looking at the boy.
`,
  c25n: `
song home
left nadira
right tamsin
nadira(shock): Don't talk. I have about one breath. Where is my page, where... *there*.
> She has cold fingers, and she tied that page on with a merchant's knot. She undoes it with her teeth.
nadira: Last page. "Either side may leave after breakfast." It is after breakfast.
> And the tin is gone, and doesn't come back.
nadira: Well, there you are. I've been telling people for *years* that they ought to read what they tie themselves to. Who's next?
`,
  c25l: `
song home
left tamsin
right lucan
tamsin: Lucan! Listen! It's in the contract of every hired sword in the country. "Either side may leave after breakfast."
lucan(shock): After... breakfast. It's *after* breakfast...
> He finds the end of his ribbon, and pulls, and it comes off. The tin is gone, and doesn't come back.
lucan(sad): I've read so many of those, and I always thought it was a joke. ...Who's next? Quickly, who's next?
`,
  c25e: `
song grief
left tamsin
right edda
> Now there is only one left. It's a hair ribbon. It is green, and there is a small stain on it.
tamsin: Edda. Edda Marsh. It's me.
tamsin(sad): I said it in June, do you remember? On the first day. "Stay close to me, both of you." I thought you say that when you're brave.
tamsin(sad): I was just scared. I've been scared since June that you'd turn around and see that it's only me. You can go home, Edda. You really can.
> The snow falls on her braids, and on the hand, and on the bow.
edda: ...I know it's only you, you idiot.
> She reaches up. She doesn't even have to look. She has tied that knot every morning since she was six.
edda(sad): It was a good one.
> She puts it into Tamsin's hand. The pole is quite bare.
`,
  c25c: `
bg sitting snowcity snow
song none
> They stand in a circle around the pole, all of them, and stamp their feet. Nobody is bound to anything.
if hurt:garrick|hurt:linnet|hurt:finch|hurt:lucan|hurt:emeric|hurt:rhosyn|hurt:perpetua|hurt:ambrose
> They have also gone to their friends who lay hurt in the houses around the square, and have called them, too.
fi
> All over the square the Sworn sit in the snow, and wait.
left maud
right emeric
maud: How long can the Sworn stay like that? You're the one with the paper.
emeric(sad): The first king's army sat for nine days. Then it was over.
maud: Then don't stand around.
left emeric
right tamsin
emeric: The First Banner is whole now. It has given its one command, and it doesn't know another. And there isn't one ribbon left on the strip.
tamsin: "Put the loose end back, with nobody's ribbon on it."
emeric(shock): It's *done*, Tamsin! That's just what Hale asked for! We never wanted to do it, and it's done!
tamsin: Not everything. Four people have to hold the corners, and somebody has to pull the thread.
left veyne
right osric
> They have carried the regent's chair out onto the steps. He is still breathing. A lamp stands beside him, and somebody has put the blanket back.
osric: Shall I read to you, Uncle Aldous?
veyne: ...No, Osric. I think that they need you down there. I'll listen.
`,
  // ================================================================ Chapter 26
  c26a: `
bg $ snowcity snow
song none
> The First Banner covers the whole square now, from one side to the other. It is moving a little, like something that is asleep.
> In the middle of it one thread is standing up. It is blue.
left tamsin
right edda
tamsin: That's the loose end, where Hale cut the strip out. I have to pull that thread, while four people hold the corners.
tamsin: Then the banner comes undone, and all the Sworn are free.
tamsin: But it takes people who aren't bound by anything, and come all the same. So I can't ask you. I mean, I *can't*. It doesn't count if I...
> She stops. She leans the bare pole against the wall of a bakery.
tamsin: You're free. All of you. You've been fighting since June, and you haven't got a ribbon anywhere. Nobody could say one word if you went home.
tamsin(sad): I'd understand it. I just wanted to say that. Out loud.
> She turns around, so that nobody has to look at her. She looks at the cloth. Then she steps on it, all by herself.
> No. There are footsteps beside her, quite small ones.
left osric
osric: I'm coming too. The first king is my great-great-great-grandfather. There are a lot more greats, but I can't say them all.
> The cloth begins to move. Threads stand up out of it, and they have arms, and helmets. They remember being an army.
tamsin(shock): Oh, that's just *unfair*.
osric: They look sad.
> Then somebody clears a throat behind them.
song home
if hob
right hob
hob: One. Two. Three. Four...
tamsin: ...Hob?
hob: Don't stop me, or I'll have to start again. Five. Six. Edda's got her boots on the wrong feet, but I'll count her. Seven...
else
right edda
edda: One. Two. Three. Four...
tamsin: ...Edda? What are you doing?
edda: Somebody has to do it now. Five. Six. And Hob. I'm counting him, too, and I don't care what anybody says. Seven...
fi
tamsin(sad): I told you: go *home!*
edda: Yes. We heard you. We talked about it. Then we came.
tamsin: Take the corners! ...I mean...
edda: We *know* what you mean!
`,
  c26b: `
> The First Banner has no more orders to give. But it remembers old ones, and it says one of them at each of its four corners.
> One of the voices is Tamsin's own.
`,
  c26k1: `
if garrick|perpetua
left garrick|perpetua
> On this corner it is the voice of Tamsin's mother. It is hoarse, and very frightened. "Stand!" it says. "Stand! *Stand!*" The whole square can hear it.
if garrick
garrick: I am standing, my lady. I've stood here for twelve years.
garrick: I only want to tell you that two thousand people ran across your field this fall. It was the best thing that I ever saw.
garrick(sad): You don't have to call any more. Ned has turned around. He was on his way to you.
else
perpetua: I know, Rosamund. You told me. I've never said a word about it, and I won't now. ...It's all right, girl. You may sit down.
fi
else
> On this corner it is the voice of Tamsin's mother. "Stand!" it says. "Stand! *Stand!*" And somebody stands there, because they want to.
fi
`,
  c26k2: `
> On this corner it is Tamsin's own voice, and water is rushing behind it. "*Stop!*"
if edda
left edda
edda: Yes, I heard you. My foot was in the air. I've never been so angry with anybody in all my life.
edda: And I'd be dead. I've thought about it a lot. ...You can stop shouting, Tam.
if at:stop:edda
edda: I'm right here. I walked here by myself.
else
edda: I can hear you from over here. I'm not going anywhere, unless I want to.
fi
else
if linnet
left linnet
linnet: She'd be dead without you. And you've never said it again. We've all noticed. ...You can stop shouting now.
else
> Nobody answers it. It has been answered long ago, by somebody whose foot was in the air. After a while it stops by itself.
fi
fi
`,
  c26k3: `
> On this corner it is the regent's voice. He is very polite, and he sounds tired. "Swear," he says. "Please. It's the smaller number."
if tolly
left tolly
tolly: I did. I put my hand on it, and you said thank you. You looked me in the face. You were the only one who did.
tolly(sad): I'm not a number, sir. I'm from Larkmoor. My mom's got a bakery. ...I'm not going to swear.
if at:swear:tolly
tolly: But I'll hold this for a while.
else
tolly: Somebody else is holding this now, and nobody made them do it. Look.
fi
else
left maud
maud: I did. And then I was number eleven thousand and something. I've got a daughter. She counts, too, but she knows what they're called.
maud: No, thank you. Not this time.
fi
`,
  c26k4: `
> On this corner nobody is shouting. It is the voice of the first king, and he is talking very quietly. "Stay with me."
left osric
osric: I know. It's bad at night.
osric: I always thought they'd go away if I went to sleep. And then in the morning they were still there. Mostly.
if at:stay:osric
> He sits down beside the corner and takes hold of it, as if it were somebody's sleeve.
else
> He says it from where he is, not any louder than that. The voice has stopped, as if it were listening.
fi
osric: I'll stay a little. But then I have to go. You have to let people go, or they can't come back.
`,
  c26c: `
bg $ snowcity snow
song none
> There are four of them, one at each corner. They are out of breath, and none of them would let go for anything in the world. None of them has to be there.
left tamsin
> Tamsin kneels down in the middle of the cloth. The blue thread is as thin as a hair. She winds it around her hand.
right osric
osric: Can I say something to the first king?
tamsin: Yes. You do that.
> The boy puts his hand flat on the gray cloth.
osric: You can let go now. They stayed a really long time.
> She pulls.
black
song home
> The First Banner doesn't tear. It runs.
> Row after row comes undone, from one end of the square to the other, faster than anybody can look, and there is wool in the air like snow.
> And somewhere in the middle of it, somebody very old lets out his breath.
bg : snowcity snowdusk
> On the square a guard looks at his hands. A woman beside him gets up and holds on to a wall.
> Somebody asks what time it is. Somebody cries, and laughs.
> At the coast a watchman stands up, and lights his lamp. On the road to Thorley nine thousand people get to their feet, and look for the way home.
left roake
right maud
> Sir Anselm Roake sits in the snow. Nobody is guarding him.
roake(sad): I'm awake. ...And the war is all still there, in my head.
maud: Yes. It is. Come on, up with you. You can't sit there. There's soup, and I need somebody who can carry a pot.
black
bg i palace morning
song grief
> Aldous Veyne dies the next morning, awake, with the window open. There are people out there, and they are very loud.
left veyne
right osric
veyne: What are they doing?
osric: They're arguing. About a cart. ...Now they're singing. It isn't very good.
veyne: No. It's quite dreadful, isn't it? ...How many are there?
osric: I don't know, Uncle Aldous. All of them.
> The regent thinks about it. He seems to be doing a sum, and then he seems to stop.
veyne: Leave the window open.
black
bg : snowcity day
song road
> At noon the king comes out onto the steps. He has a bag over his shoulder, and he needs both hands for the seal.
left osric
right lucan
osric: I've written it myself. It's short. "Nobody can swear for anybody else. Nobody can be made to swear. If you swear, you can stop."
osric: And then it says "Osric." I pressed very hard.
lucan: That's... Your Majesty, that's the law of ribbons.
osric: Is there one already? Good. Then it'll be easier to remember.
osric: And I'd like to think about being king until I'm twelve.
osric: Somebody else would have to sign things until then. I thought, three people. So that they can argue.
left perpetua
right osric
perpetua: And who would that be, child?
osric: You, because you say no to everybody. And Lord Lucan, because he's always worried.
osric: And the city can pick the third one. I don't know that many people yet.
black
bg : snowcity day
> The Sworn are asked what they want to do now. It takes days. Most of them aren't used to it.
> Most of them march home, and sing. A few stay. One wants to know if there is a form for it.
if hob
left hob
right tamsin
hob: That's everybody. I counted twice. And then I counted those who aren't here any more, because I didn't want to leave anybody out.
if all
hob(glad): There aren't any. I mean, not from us. I counted that *three* times.
fi
else
left edda
right tamsin
edda: That's everybody. I counted twice, the way he did it. And then I counted those who aren't here any more. Hob first.
fi
black
bg : snow gold
song home
> They ride south in a thaw. The banneret of Larkmoor carries a bare pole across her saddle, and her collar is crooked.
> On the first evening, when she wants to lean it against a tree, there is a ribbon tied to it. It is green, and it has a small stain on it.
left tamsin
right edda
tamsin: You've put it back.
edda: It's a good pole. It looked so silly without one.
> The fire crackles. Somebody is telling a story about forty robbers and a cart.
tamsin: Stay close to me. ...If you like.
edda: Go on. Order me.
tamsin: ...No.
edda(glad): Good. Then I'll stay until I don't want to any more. I'll tell you when.
> She stays.
`,
  // ================================================================ Side battle 15
  s15a: `
bg : autumn smoke
song road
> The college of Calloway stands on a hill across the river. It has a famous library, and today it can be seen from very far away.
left emeric
right tamsin
emeric(shock): That's the *library!* Those are eleven thousand books! Somebody has lit it on purpose, there are fires at both ends!
if ambrose
left ambrose
ambrose: It's the proctor, sir. Mr. Vane. He kept the list of who has borrowed what for the regent. I expect that he doesn't want anybody to read it.
else
left lucan
lucan: There's a proctor there, called Vane. He told the regent who had read what. I expect that he'd rather nobody found out.
fi
right emeric
emeric(angry): He once fined me for *breathing* on a map!
left villager:porter:m3
right tamsin
villager:porter:m3: We packed six crates, my lady! The best ones! But they're still in there, and they're heavy, and Mr. Vane has let in some people who aren't students.
left edda
right emeric
edda: Which six are the best ones?
emeric: I'd have to... Give me an hour, and I could...
edda: Emeric. It's *burning*.
emeric(sad): All of them. All of them are the best ones.
`,
  s15b: `
vane: Mr. Quill! The library is closed! You still owe us four pennies!
emeric: That was in the *spring!*
tamsin: Get the crates out! And watch where it burns!
`,
  s15c: `
bg : autumn dusk
song home
if saw:broken
> The roof has come down. In the grass stand the crates that they could get out, and all around them people are sitting, black in the face.
else
> The roof has come down. In the grass stand six crates, and all around them people are sitting, black in the face, and grin.
fi
left emeric
right tamsin
emeric: This one is all cookbooks. Somebody packed the *cookbooks!*
tamsin: Is that bad?
emeric: No. It's... People would have wanted to know how they made soup.
> At the very bottom of the crate there is a sheet of parchment, folded small. It was used as a bookmark, beside the dumplings.
emeric(shock): That's her writing. That's the same hand as on the wall. That's *Hale*.
left tamsin
right emeric
tamsin: What does it say?
emeric: "I have tied the strip to a pole, and made the law of the ribbons. They think it's about loyalty. I had nobody left to help me, that's all."
emeric: "Somebody will carry it one day whom everybody can leave. I hope they are good company. I was not. I was always right."
> Tamsin reads the last line twice. Then she folds the sheet, along the old line, and gives it back to him.
tamsin: Put it back beside the dumplings. That's where she wanted it.
`,
  // ================================================================ The tower, floors 9 to 12
  t9a: `
bg i tower hall
song tourney
left dobbs
right tamsin
dobbs: We have built on a little, my lady. More and more people come. This gentleman arrived on Monday.
left perkin
perkin: Perkin, miss. I've been a guard for nine years, and I've never missed anybody. I can't help it. It's awful at parties.
perkin: So up here nobody misses. You won't, either. I thought that would be fair.
right edda
edda: What do you mean, at *parties?*
perkin(sad): We were throwing peas.
`,
  t9c: `
bg i tower hall
song home
left perkin
right edda
perkin: You ducked. Right at the end there. It didn't help, but you did it. Nobody bothers any more.
edda: I always duck. It's the principle.
perkin(glad): That was really nice of you.
left dobbs
dobbs: There is pie, Mr. Perkin. You may cut it. ...Yes, all of the pieces will be the same size. We know.
`,
  t10a: `
bg i tower hall
song tourney
left hermit
right tamsin
hermit: Stop there, please. That's close enough. No, a bit farther. There.
hermit: I lived on a rock in the sea for thirty years. Then they built a lighthouse on it, and a man moved in. He *whistled*.
tamsin: And now you live in a tower with forty people?
hermit: They've promised to stay one tile apart. Whoever stands beside somebody else up here only hits half as hard. I find that it helps.
`,
  t10c: `
bg i tower hall
song home
> They are having pie, with an empty chair between each two of them.
left hermit
right tamsin
hermit: You keep moving closer together. All of you. You don't even notice it.
tamsin: I'm sorry.
hermit: No, no. I was only thinking... that chair there. It's a bit far away, isn't it? You can hardly hear what people say from there.
> He moves his own chair over, by about the width of a hand. Then he looks quite surprised at himself.
`,
  t11a: `
bg i tower hall
song tourney
left tansy
right tamsin
tansy: Sit up straight, dears! Now, who can tell me the old rhyme? You there, with the untidy hair.
left finch
finch: Sword beats axe, axe beats lance, lance beats sword. *Everybody* knows that.
right tansy
tansy: Everybody knows it, and nobody does it! I was a nurse to three generals. All of them lost, and all of them ran at a lance with a sword.
tansy: So up here it counts three times. You will remember it afterwards, I promise you.
`,
  t11c: `
bg i tower hall
song home
left tansy
right tamsin
tansy(glad): Very nice! And who has forgotten it in the second room? ...I'm not looking at anybody.
> Quite a lot of people are looking at the ceiling.
left dobbs
dobbs: Miss Tansy, the general from the third floor would like to know if he has to go to bed, too.
tansy: At eight. As always.
`,
  t12a: `
bg i tower hall
song tourney
left dobbs
right tamsin
dobbs: The very top, my lady. This time I am sure. I've put the weathercock on it myself.
dobbs: You have beaten all of us, one at a time. So we have talked about it. We'd like to try it in twos.
left augusta
> An old lady in a very large hat is sitting beside the window. She has a cane between her knees, and a sword inside the cane.
augusta: Are you the person who told my nephew that he is healthy?
tamsin: ...Yes?
augusta: Fifty-eight years I have worked on that boy. A draft here, a cough there. He was *so* delicate. And now he runs about in the fresh air!
if percival
left percival
right augusta
percival(shock): *Aunt Augusta!* You climbed all those stairs! With your *heart!*
augusta: There is nothing wrong with my heart, Percival. There never was. Now go and stand over there with your friends.
fi
`,
  t12c: `
bg i tower gold
song home
> There is pie for everybody. Dobbs has cut it with a very old, very thin knife, and now he wraps the knife in a napkin.
left dobbs
right tamsin
dobbs: That belongs to you now, my lady. It has been sharpened every day for sixty years. There's nothing better in this house.
tamsin: What will you cut the pie with?
dobbs(glad): I had thought of a sword. We've got forty of them, and nobody seems to want one any more.
left augusta
augusta: You have worn me out, young woman. I'm eighty-one. I haven't been worn out since the old king's wedding.
augusta: ...I did it because I was afraid that he would go, you know. Everybody does. So I told him he was ill.
if percival
left percival
right augusta
percival: But I'd have come on Sundays, Aunt Augusta.
augusta(sad): Nobody ever told me about *Sundays*.
> He puts a piece of pie in front of her. It is the biggest one.
else
right tamsin
tamsin: He'd have come on Sundays.
augusta(sad): Nobody ever told me about *Sundays*.
fi
`,
};
/** what is told in chapter 22 when somebody has found the one they came for, by who was found; `scene:` plays one instead */
export const FOUND: Record<string, string> = {
  fennimore:
    "“Captain Fennimore? It's Dorrit. From the bakery. I've brought two.” She ties the apron string around his wrist, and he looks at the rolls, and then at her.",
  salla:
    "“Salla! It's your old dad! The flowerpot is still on the roof, I've watered it!” She throws her lance into the river, and then her arms around his neck.",
  jemfallow: "“Jem Fallow, you've got no scarf on.” She has brought one. She has brought two, and the second one is for his brother, who is at the coast.",
  pip: "“Pip! You left the sluice open in *June!*” says Farmer Croft, and holds him by both ears, and doesn't let go of them.",
  maud: 'scene:c22m',
  mabyn: 'scene:c22r',
  wilfred: "“Wilfred, love, it's Bettany. I've burned four loaves since you've been gone.” “...Only four?” says the archer. “It's been five *months*, Betty.”",
  hew: "“Hew Tulle! Stand up straight, I can't see your wrist!” He is nearly seven feet tall. She has to climb on a stone.",
  brother: 'The girl reads her list out loud. “Brown eyes. Snores. Owes me a rabbit.” “I do not snore,” says the tall soldier, and then he picks her up.',
  joanmott: "“Hetty. I've built you the shelf.” It takes her a while to answer. “*Straight?*” says Hetty Mott. “Nearly,” says Tobias.",
  millboy: "“That's him! He eats like a horse, and I want him back!” says the miller of Thorley, and has to blow his nose.",
  pupil: '“You never handed in your essay,” says the teacher. The young scholar has it in his pocket. He has had it there all the time.',
};
/** what the last one says who wakes somebody in chapter 25, and what they answer: by who was woken; `scene:` plays one instead */
export const WOKEN: Record<string, string> = {
  nadira: 'scene:c25n',
  edda: 'scene:c25e',
  hob: "“...forty-three. Forty-four. Did I miss anybody?” Hob pulls the wick off the pole. “Don't answer that. I'll count again.”",
  linnet: 'Linnet unties a strip of bandage. She has done that a thousand times, and her hands know the way without her. “Who is hurt?” she says.',
  finch: "“I could hear you the whole *time!*” Finch slips out of the knot like somebody who knows how. “It's like a cupboard. I hate cupboards!”",
  corbin: "Corbin tears it more than he unties it. “Never again,” he says. “Never, ever again. Where's my horse?”",
  wystan: 'Wystan undoes it slowly, and folds it, and puts it in his pocket. “I heard somebody say my name,” he says. “It was a nice way to say it.”',
  magnus: '“Knots!” says Magnus. “It thinks it can hold a ferryman with a *knot!*”',
  signe: '“I bet that I could do it with one hand,” says Signe. Her lips are blue. She does it with one hand.',
  emeric: 'Emeric needs both hands and all his teeth. “Remarkable,” he says. “Horrible! I have to write that down. Horrible!”',
  perpetua: 'Mother Perpetua unties the cord of her habit. “Nine hundred years old, and no manners,” she says. “Nobody tells *me* when to sit down.”',
  tolly: "“It's the same as before,” says Tolly, and shivers. “Only this time I could reach it. Mom'll be so mad that I haven't got a scarf.”",
  jory: 'Jory whistles two notes to see if it works. It works. The string of the pipe comes off the pole with the second one.',
  ambrose: 'Ambrose undoes the strip from his sleeve, very neatly. “Second time, sir,” he says to nobody in particular. “I am getting better at it.”',
  ottilie: 'Dame Ottilie unties a small black ribbon. “I am too old for that sort of thing,” she says, “and so is *it*.”',
  lucan: "Lucan finds the end and pulls. “I was just going to say something important,” he says. “It's gone. I think it was about lunch.”",
  garrick:
    '“I had wondered,” says Garrick, “whether I would stand if somebody called it out. Now I know. My knee has a great deal to say about it.” He unties the blue ribbon.',
  rhosyn: '“If anybody tells Thimble that I *sat still*,” says Rhosyn, and rips the ribbon off.',
  wren: 'Wren already has the knot open before the tin has gone from her eyes. “What?” she says. “I practiced.”',
  ysmay: '“That was a real curse,” says Ysmay Thrupp, quite impressed, and unties a bootlace. “I take my hat off. Where *is* my hat?”',
  idris:
    "if nadira\nIdris undoes it. “Two thousand miles,” he says, “and I still can't get my sister to put on a coat. Where is she?”\nelse\nIdris undoes it. “Two thousand miles,” he says, “and nobody told me about the snow.”\nfi",
  percival: "“Do you know,” says Sir Percival, “that was the first time that I was *really* ill.” He unties a napkin. “I didn't like it at all.”",
  isaura: 'Isaura Crane looks at the ribbon in her hand. “No,” she tells it, quite calmly. She has gotten good at it.',
};
