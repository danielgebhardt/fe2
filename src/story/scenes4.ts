/** Scenes of chapters 18 to 20 and the side battles that open there (SPOILERS), in the language of script.ts. */
export const PART_D_SCENES: Record<string, string> = {
  c18a: `
bg : autumn dusk
song road
> The regent's letter came with a rider who had no weapon on him. He has waited beside the road for an hour, and he has fed his horse twice.
left lucan
right tamsin
lucan: "Miss Hale. You have called back a man of mine, and he is awake. Nobody has ever done that before, and I would like to know how."
lucan: "I shall be in Baron Pomfret's old dining room on Thursday. I will bring eight people, and none of them has sworn. Please bring eight as well."
lucan: "There will be pears. Aldous Veyne, Regent."
left rhosyn
rhosyn: It's a trap. He's got forty thousand soldiers, and he's offering us *pears*.
left garrick
garrick: I have been under his roof, my lady, in a way. I have never heard him tell a lie. That is not a compliment.
tamsin: I left home in June because I wanted to stand in front of him and ask him one question.
tamsin: I've got a lot more of them now.
left edda
edda: I'm coming along. Somebody has to say the rude things.
left garrick
right edda
garrick: It is tomorrow again, by the way. I promised to ask whether you are going home.
edda: Ask me tomorrow.
black
bg feast keep hall
song keep
> Somebody has scrubbed the floor and lit all the candles. At the end of the long table sits Aldous Veyne, the regent.
> He is a thin man in a gray coat, with a blanket over his knees.
left veyne
right tamsin
veyne: Miss Hale. Please forgive me if I don't get up. It takes me a long time, and then I have to do it all the other way round.
veyne: You look like your mother. She never sat down in my presence, either.
tamsin: The raiders in Larkmoor and Dunmere had brand new axes. Did you give them those?
> There is a soup plate in front of him, and he puts down his spoon beside it, very straight.
veyne: Yes.
veyne: A town that is afraid asks for protection. If I had sent soldiers first, they would have asked me why.
veyne: Three people died at Dunmere. Walter Pocock, Anne Pocock, and the night watchman. His name was Lamb. Would you like the others, too?
left crane
> The general stands at the door, where she has stood since they came in. She has turned her head.
crane(shock): ...The raiders were *ours?*
veyne: They were mine, Isaura. I ought to have told you. You never asked.
left veyne
right tamsin
tamsin(angry): *Why?*
veyne: Because I have seen three wars. After each of them I had the dead counted. The last one cost sixty thousand lives.
veyne: In the spring Lord Maule had a list with six thousand names on it, and a regent with a cough. He was only waiting for the harvest.
veyne: Somebody who has sworn to me can't be called up by Maule. So I took everybody who can hold a spear, before he could.
veyne: I am dying, as you know, and I have until the snow. If the First Banner is still torn then, forty thousand Sworn die with me.
veyne: I bet their lives that I would find your strip in time. A war would have cost more. It was the smaller number, Miss Hale. I still think so.
tamsin: And if you lose the bet?
veyne: I may. That's why I've asked you here, and that's why there are pears.
black
bg feast keep hall
> Nobody has touched the soup. Outside it has gotten dark.
left veyne
right tamsin
tamsin: There's a village at the end of the Salt Road. Do you know who's in charge there?
veyne: I know that there are two hundred and twelve villages. I don't know all of the...
tamsin: Nia. She's twelve. Your man with the list took everybody else.
tamsin: Thirty-one children and one pot. Every night she counted them, because she had heard somebody ought to. She was so *tired*.
veyne: That can't be right. I signed for a cook and a wagon in every one of those villages.
tamsin: Did you see them get there?
> He thinks about it. He seems to be going along a shelf in his head. He finds the paper, and reads it.
veyne(sad): ...The wagons went to the army. That was in July. I signed that as well.
veyne(sad): I didn't know that anybody was counting at night.
left emeric
emeric: Sir. What makes you think that the strip would save them? It says on the wall in the tomb that they all die with you.
right veyne
veyne: While the banner is torn, Mr. Quill. A whole banner needs nobody to hold it. The Sworn would be left as they are, and I could go in peace.
veyne: Provost Kerr has read that wall, and she has given it to me in writing. All that I need is the strip from Miss Hale's banner.
left tamsin
tamsin: Did *Kerr* read the wall to you?
veyne: She did.
tamsin: Did she read you all of it?
> He opens his mouth. It is the first time tonight that he doesn't have an answer ready.
> In the kitchen somebody drops a tray. Then the noise stops, much too suddenly.
left edda
edda: That was a lot of soup, and nobody swore.
`,
  c18b: `
alban: There he is! In the chair! Never mind the others!
veyne: Ah. That will be Maule's boy. He's early.
tamsin(shock): If the regent dies, the Sworn *all* die! Get around that chair! Everybody, around the chair!
`,
  c18c: `
bg feast keep night
song keep
> There are arrows in the paneling, and the soup is on the floor. The man in the gray coat still sits where he sat.
if saw:boss
> They have tied Sir Alban's hands with a napkin. He is sitting under the table, because that is where he fell.
else
> Sir Alban got as far as the kitchen garden. They found him in the rosemary, and they have tied his hands with a napkin.
fi
left alban
right veyne
alban(angry): You ought to be *dead!* My father has worked it all out!
veyne: I know. I've seen his figures. He has forgotten the widows. People always do.
veyne: Please find him a dry coat, somebody. He'll be staying with us for a while.
left tamsin
out alban
veyne: You could have stepped aside, Miss Hale. I would have been dead in a minute.
tamsin: And forty thousand people with you.
veyne: Yes. That is the number. ...Thank you.
veyne(sad): I'm afraid that it changes nothing. I still need the strip from your banner, and I still have to send my soldiers for it.
tamsin: I know.
veyne: You are supposed to be angry.
tamsin(sad): I am! I'm so angry that I can't feel my feet! I'd just rather be angry at somebody who's alive.
> He looks at her for some time. Then he pushes the bowl of pears across the table, and she takes one.
black
bg fort autumn night
song night
> General Crane walks them to the gate herself. She doesn't say a word until they are outside.
left crane
right tamsin
crane: Thirty-one children?
tamsin: Yes.
crane: I gave those food wagons their escort to the army. I remember it. They were in very good order.
crane: I didn't ask who the food was meant for. I believe I thought that somebody else must have asked.
if hurt:garrick
left garrick
garrick: You told me once why you haven't sworn, General. I was standing beside you, and I couldn't answer.
else
left garrick
garrick: You told me once why you haven't sworn, General. I was sitting on a horse beside you, and I couldn't answer.
fi
right crane
crane: Somebody has to be able to say no.
garrick: I would have liked to ask you then, so I ask you now. Have you ever said it?
> She looks at the gate, and then at the key in her hand.
crane(sad): ...Good night, Sir Garrick.
`,
  // ================================================================ Chapter 19
  c19a: `
bg . autumn mist
song pass
> The regent is holding Lord Maule's son Alban, and Lord Maule wants him back.
> He is marching on Calloway with every man he has, and he has taken the shortest way. It goes over Harrow Field.
left lucan
right tamsin
lucan(sad): I rode after Maule and told him he couldn't win. He said he knew that. He said it was a matter of principle.
tamsin: How many people has he got?
lucan: Two thousand. General Crane has nine. They'll meet here in an hour.
> There isn't much to see. It is a field with a road through it, and a great many small mounds of grass.
left finch
finch: Are those graves? They're so *straight*. You could play checkers on them.
right garrick
if hurt:garrick
> Garrick has come along on the wagon. He has not said anything since the last milestone.
else
> Garrick has gotten off his horse. He has not said anything since the last milestone.
fi
garrick: Those are Lady Rosamund's soldiers, from the war twelve years ago. They were buried where they stood.
garrick: I was lying over there, under my horse. I could only see their boots. They had begun to run, my lady. All of them. Anybody would have.
garrick(sad): And then the boots stood still. All at once, in one single line. They stayed like that until the evening.
left tamsin
tamsin: What did my mother say to them?
garrick: I don't know. My ears were full of mud. I asked her once. She got up and left the room.
left perpetua
right tamsin
perpetua: There's something you ought to see, child. It isn't a secret. It has stood on our shelf for twelve years, and anybody may read it.
> It is the burial book of Saint Avis. There are eight hundred names in it, all in the same handwriting, and Tamsin knows it well.
> After every name there are two words. "In line." "In line." "In line."
tamsin: That's Mother's writing. She wrote down all of the dead herself.
song grief
> She turns the pages faster. On the last one there is a name without the two words after it.
tamsin(shock): "Edmund Hale. The other way round."
tamsin(sad): ...That's my father. Ned. Everybody called him Ned.
perpetua: He lies at the end of the last row, by the hedge.
black
bg . autumn mist
> All the others lie with their heads to the south, one beside the other. Ned Hale lies with his to the north. He had already turned to go home.
left tamsin
right edda
tamsin: I was seven. They told me he'd been brave. Nobody ever told me he had been on his *way*.
tamsin: Eight hundred people don't stop running all at once, Edda. Not by themselves.
tamsin: I know what kind of word can do that. I shouted one at you, in the tomb.
edda(sad): Tam...
tamsin(sad): Mother called "Stand!" She was afraid that they would leave her there. And everybody who had a ribbon on her banner had to stand.
tamsin(sad): They couldn't run, and so they died. That's what she never forgave herself.
> Mother Perpetua looks straight ahead, and says nothing at all for quite a long time.
> She may never repeat what was told to her in confession. But she doesn't say no.
if won:s12
tamsin(sad): But the word didn't hold my father. He had no ribbon on her banner. He was just the driver.
else
tamsin(sad): But the word didn't hold my father. He had no ribbon on her banner. He told everybody that he'd forgotten to tie one on.
fi
black
bg . autumn mist
song foe
> There are horns in the north, and then drums. The ground has begun to hum.
left lucan
right tamsin
lucan: They're here. What do we do? We can't win this battle for Maule.
tamsin: We're not going to win it. But nobody is going to die in line on this field again. We'll get his people out.
`,
  c19b: `
maule: Hold the line! Nobody takes a step back! *Hold!*
tamsin(shock): Maule is telling them to stand. Here. He's really telling them to *stand*.
tamsin: Get in front of his people! And when they turn around, let them! *Let them run!*
`,
  c19t: `
left tamsin
right crane
crane: Stand aside, Lady Hale. My order is to go forward.
tamsin: No.
crane: I could walk around you.
tamsin: Yes. You could.
> The general looks at the field on the left, and at the field on the right. There is a lot of room on both sides.
crane: ...The order does not say how fast.
> She plants her lance in the grass, and leans on it like somebody who is waiting for a ferry.
`,
  c19c: `
bg . autumn dusk
song none
> The field is lost. The Sworn stand on it in a long gray row, and there is nobody in front of them any more.
left lucan
right tamsin
if saw:broken
lucan: I counted Maule's people on the bridge. It isn't everybody. But it's nearly everybody, Tamsin.
else
lucan(shock): I've counted Maule's people three times on the bridge. They're all there. Tamsin, they're *all* there!
fi
tamsin: Twelve years ago eight hundred people never got off this field.
left maule
maule: They ran.
tamsin: Yes.
maule: I told them to stand, and you told them to run, and they listened to *you*.
tamsin: I didn't tell them anything that they didn't want to do already, my lord.
> He sits down on the shaft of a cart. For the first time he looks like somebody who has a son.
maule(sad): ...I had them down as lost, you know. Two thousand. I had already crossed them off.
black
bg . autumn dusk
song foe
> On the other side of the river a man in a white cloak has brought the general a letter. She has taken off her gloves to read it.
left trent
right crane
trent: It's from the regent, General. "Pursue." That's all it says. He's been getting so short of breath.
> She reads it. It is one word, and she reads it twice.
crane: They're running away.
trent: Well, yes! That's the best time for it!
crane: I haven't seen anybody run away in a year. I had forgotten what it looks like. Some of them are helping each other.
> She folds the letter along the line where it was folded before.
crane: No.
trent(shock): I beg your pardon?
crane: The regent asked me once not to swear, because somebody has to be able to say no.
crane: I've carried that around with me like a medal. I've never used it.
crane: No, Trent. I won't hunt them down.
> It has gotten very quiet. Nine thousand people are looking straight ahead. She undoes the clasp of her cloak, and it falls into the grass.
trent(glad): Then I'll take your cloak, and your army, if you don't mind. I've always thought that gray would suit me.
out crane
trent: Now then. The regent wants that flag before the snow, and the girl is so fond of people. Where does she come from? Some village?
black
bg L autumn night
song home
> Far to the south, at the fire. Nobody is singing, but nobody has gone to bed, either.
left garrick
right tamsin
garrick: I have thought about Harrow Field all day. I followed your mother for eleven years after that, and I never knew what her banner had done.
tamsin(sad): She didn't know that it could, I think, until that day. That's why she wanted to burn it.
garrick: If I hadn't been under that horse, would I have stood? I'll never know. I find that I would like to.
> He takes his blue ribbon out of his pocket and ties it to her banner again.
> He has some trouble with the knot, but nobody helps him, because he hasn't asked.
garrick: There. If I run away one of these days, my lady, you will know that it was my own idea.
tamsin(glad): I'd be *so* proud of you.
left edda
right garrick
> He moves up a little on the log.
garrick: It is tomorrow, Edda. Are you going home?
edda: Tamsin told me to go to bed an hour ago, did you know that? And I thought about it, and I stayed up for one more log.
garrick: And?
edda: And it was a good log. ...Ask me tomorrow. My ribbons are all at home in that drawer, anyway.
`,
  // ================================================================ Chapter 20
  c20a: `
bg H autumn gold
song home
> Larkmoor in October. The geese are in the stubble, and there is smoke over every chimney. It all looks a little smaller than it did in June.
left rhosyn
right tamsin
rhosyn: I've seen the Sworn from above. Hollis Trent has got the command now, and he'll be here in an hour.
rhosyn: He has torches with him, and it isn't even dark.
rhosyn: And he's sent a garrison ahead, with its captain. They know their way around here. Nobody had to show them the bridge.
if hob
left hob
hob(shock): That's *our* garrison. That's Captain Fennimore! He comes to the shop on Fridays!
else
left edda
edda(shock): That's *our* garrison. That's Captain Fennimore! He taught me how to whistle!
fi
left dorrit
> A tall woman with flour up to her elbows comes down the street. She has a basket on each arm.
dorrit: Tamsin Hale! There you are! Have you had any breakfast? Any of you?
if tolly
left tolly
right dorrit
> Tolly has taken off his helmet. He is turning it around in his hands.
tolly: Hello, Mom.
> She puts down both of the baskets. Then she takes hold of his ears, the way one picks up a pot, and looks at him.
dorrit(sad): You're thin. ...You're *thin*, Tolly Birch, and you never wrote one word!
tolly(sad): I couldn't, Mom. I would have.
dorrit: I know, love. I know you would have.
else
> She looks along the row of people, and gets to the end of it, and looks along it again. Somebody has written to her. She knew it already.
dorrit(sad): He sent me a letter, you know. It was the first one that he ever wrote. It was all about the food.
fi
left finch
right tamsin
finch: Tamsin? There's somebody standing out on the road. Just one. She's got no horse and no cloak, and she's been there since last night.
black
bg : autumn gold
song keep
> The black-haired woman in front of the southern bridge has put down her shield, and her lance across it. There is an empty soup bowl beside them.
left crane
right tamsin
tamsin: General?
crane: Not any more. I am standing in front of a village. I believe that it is yours.
tamsin: By *yourself?*
crane: I had not made any other plans.
crane: Trent is coming here because I refused an order. That makes it my business. You don't have to thank me, and you don't have to trust me.
left edda
right crane
edda: The children think that you're a scarecrow, you know. There's a bet on whether you'll sneeze.
crane: ...I did. At about four in the morning.
edda(glad): I'll tell them.
`,
  c20b: `
trent(glad): What a pretty place! I'll need two men with torches for every house, please, and the rest of you just stay where you are.
trent: You there, and you! Quicker! I can't stand it when people dawdle.
crane: Trent always picks two of his people and makes them act twice. He has to look at them to do it.
tamsin: Get to the houses! If somebody stands on the doorstep, they can't light it!
`,
  c20t: `
left tamsin
right crane
tamsin: Did they teach you that? To stand in front of things?
crane: They taught me to stand behind them, and to point.
tamsin: And which one's better?
crane: ...One's back gets colder. I had not expected that I would like it.
tamsin: You could move a little to the left. Then I could stand here, too.
> The general moves a little to the left.
`,
  c20g: `
left garrick
right crane
garrick: The last time you gave me an order, you were in a hurry with it. "Hold the gate, and let nobody through."
crane: Yes.
garrick: You used to word them better. You always left something out that a man could use.
crane(sad): I had begun to notice that I did it. So I stopped. I told myself that it wasn't fair to the regent.
garrick: And to me?
crane: That was the part that I noticed later. ...I am sorry, Sir Garrick.
garrick: So was I, every day from June to October. Watch the left. They come from there.
`,
  c20c: `
bg H autumn dusk
song home
if saw:broken
> There is a smell of smoke over the village, and people are passing buckets. But it is still a village.
else
> Six houses, and six roofs. Somebody has already begun to complain about the state of the flower beds.
fi
if saw:struck:6
> At the bridge the garrison of Larkmoor lies in the grass, all six of them. Somebody has brought blankets, and now nobody knows what to do next.
left dorrit
right emeric
dorrit(sad): Billy Marrow owed me for eleven buns. I was going to shout at him about it.
emeric(sad): There are others like them, in the next garrison and in the one after that. Those can still be called back, by somebody who knows them.
dorrit: Is that what you did with my Tolly? *He* woke up.
else
if saw:struck:5
> At the bridge one man of the garrison of Larkmoor sits in the grass. The tin has gone out of his eyes, and he is looking around as if the light hurt him.
left dorrit
right emeric
emeric: It only lasts for an hour or two. When the next captain comes near, he'll get up, and he'll go. He won't be able to help it.
else
> At the bridge the garrison of Larkmoor sits in the grass. The tin has gone out of their eyes, and they are looking around as if the light hurt them.
left dorrit
right emeric
emeric: It only lasts for an hour or two. When the next captain comes near, they'll get up, and they'll go. They won't be able to help it.
fi
if tolly
dorrit: And what did you do with my Tolly? *He* stayed awake.
else
dorrit: And what did you do with my Tolly? *He* stayed awake. He wrote me a letter.
fi
fi
emeric: Somebody who knew him said his name, and gave him their own ribbon from the banner. One ribbon frees one person, and no more.
> She looks at him, and then at the pole. She unties her apron.
dorrit: How long does it have to hang up there?
emeric(shock): I... I don't think it matters, as long as you mean it.
> She ties one of the apron strings to the banner of House Hale, and stands in front of it with her chin up, and counts to ten. Then she takes it off again.
if saw:struck:6
dorrit: There. Now tell me who needs it.
else
dorrit: Billy Marrow! Come here! You owe me for eleven buns!
fi
black
bg H autumn night
song home
> They come out of every house. They bring shoelaces and hair ribbons, and one man brings the cord of his curtains.
if won:s7
> Barnaby Tallow gives everybody in the line a candle, and tells them how to hold it. Nobody has asked him.
fi
> There is a line in front of the pole that goes all the way to the well. They tie their ribbons on, and they take them off again.
if saw:struck:6
> Then they put the ribbons in their pockets, and stay where they are, and look up the road to the north.
else
if saw:struck:5
> Then they all go and get Billy Marrow. There are eleven people around him, and every one of them says his name.
else
if saw:struck:4
> Then they go and get somebody. "Peter. It's Aunt Joan, dear."
else
if saw:struck:3
> Then they go and get somebody. "Peter. It's Aunt Joan, dear." "Will Sedge, you big fool, come home."
else
> Then they go and get somebody. "Peter. It's Aunt Joan, dear." "Will Sedge, you big fool, come home." "Rob. Robin. It's me."
fi
fi
fi
fi
left tamsin
right edda
tamsin(shock): I'm not doing anything, Edda. I'm just holding the pole.
edda: I know. You're really good at it.
if saw:struck:0
> By midnight all of them are sitting in somebody's kitchen.
else
if saw:struck:6
> By midnight the bridge is empty. The six of them lie in the chapel, and people have taken ribbons there as well.
else
> By midnight the bridge is empty. There are some whom nobody can call any more. They lie in the chapel, and people have taken their ribbons there as well.
fi
fi
left rhosyn
right dorrit
rhosyn: One of the garrison is missing, the captain. Trent's riders put him across a saddle when they ran. He'll be Sworn again by now.
dorrit(sad): Fennimore. ...He isn't from here. I don't think there was anybody who'd have come for him.
dorrit: He bought two rolls every morning. In four years he never told me who the second one was for. I should have asked.
left crane
right tamsin
if saw:fell:crane
> Isaura Crane sits on the edge of the well. Her arm is in a sling, and she has a blanket around her. She doesn't seem to know what to do with either.
else
> Isaura Crane sits on the edge of the well. Somebody has put a blanket around her, and she looks as if she didn't know what to do with it.
fi
if comes:isaura
if saw:c11:struck:0|saw:c11:struck:1|saw:c11:struck:2|saw:c11:struck:3
if saw:c11:struck:0
crane: In August you walked through a column of mine while they were asleep. I had them counted in the morning. Nobody was missing.
else
crane: In August you walked through a column of mine while they slept. I had them counted. It was a small number. I have the names.
fi
crane: I thought about that more often than was good for me. One doesn't expect it from an enemy.
if saw:struck:4|saw:struck:5|saw:struck:6
crane: Today it was not a small number. I'll want to talk about that, too. But not tonight.
fi
else
if saw:c11:kept
crane: In August you walked through a column of mine while they slept. I know how many didn't get up again. I haven't forgiven that.
fi
if saw:struck:0
if saw:fell:fennimore
crane: I was watching you today. You went for the captain, and left the boys alone.
else
crane: I was watching you today. You walked around the boys at the bridge as if they were asleep. Not one of them was hurt.
fi
else
if saw:struck:3
crane: I was watching you today. Half of the boys at the bridge didn't get up again. The other half did, and I saw what it cost you.
else
crane: I was watching you today. Not all of the boys at the bridge got up again. But most of them did, and I saw what it cost you.
fi
fi
fi
crane: I would like to come along, if you have room for me. You should know that I have opinions now. There may be a lot of them.
tamsin(glad): You'll fit right in.
> She doesn't ask for a ribbon, and nobody offers her one.
else
crane: You have saved this village, and you have killed some of its sons. I count both. I always have.
if saw:c11:kept
crane: It was the same in August, on the West Road. They were asleep.
fi
tamsin(sad): I know. I count them, too.
crane: Yes. I believe that you do. ...I can stand beside you, Lady Hale. I don't think that I can follow you.
crane: You'll need somebody at the White Bridges who knows how they are guarded. I'll be there.
> She gives the blanket back, folded very neatly, and goes north on foot.
fi
black
bg H autumn night
> It is long past midnight, and the line in front of the pole is as long as ever. They aren't holding ribbons any more. They are holding pieces of paper.
left villager:joan:f2
right tamsin
villager:joan:f2: That's my sister's boy. He was taken from Thorley. He's got a scar here, and he answers to Mouse.
left villager:abel:m3
villager:abel:m3: My wife. She went in July. I can't write, but I can tell you what she's like, if you've got the time.
left lucan
lucan: They're asking who else can be called back, Tamsin. They want to know *where* their people are.
> Tamsin looks along the line. It goes past the well, and the bakery, and out onto the road. There are lanterns on the road.
tamsin: ...We've always said nobody can free an army.
right emeric
emeric: Nobody can. For each of the Sworn it takes somebody who knows them. We'd need...
emeric(shock): We'd need *everybody*.
black
bg H autumn morning
> In the morning there is a new ribbon at the very top of the pole. It is only a hair ribbon. It is green, and it has a small stain on it.
left tamsin
right edda
tamsin: That's from the drawer.
edda: It's the second-best one. The best one has got a hole in it.
edda: Garrick asked me again whether I'm going home. But I *am* home, and I'd rather go with you. So I tied it on. ...Don't you dare cry on it.
`,
  // ================================================================ Side battle 12
  s12a: `
bg L autumn night
song home
> There is nothing to do tonight, the fire is warm, and somebody has made the mistake of asking Garrick how he met Tamsin's mother.
left garrick
right edda
garrick: It was on this very hill, twenty years ago. There were eleven of us, and a cart.
garrick: And at the foot of it stood twenty robbers.
edda: Last week it was fifteen.
garrick: It was dark. There may have been thirty of them.
left finch
finch: How many people can one cart hold?
right garrick
garrick: It wasn't for us, it was for the logs. She had bought a load of firewood. She said that a hill is only half as good without it.
left perpetua
perpetua: Forty.
garrick(glad): Forty! Thank you, Mother. I knew that it was a good number.
left tamsin
right garrick
tamsin: She never told me about this.
garrick: She said that I always told it wrong. You may stop me if I do. ...So. It was a fine, clear morning.
`,
  s12b: `
rosamund: Good morning! That's far enough! This hill is taken.
harbottle: By *who?*
rosamund: By eleven people and a cart. Garrick, stand up straight. They're looking at us.
sirgarrick: I am standing up straight, my lady.
ned: I'm not really one of the eleven. I'm only here because of the horse.
`,
  s12c: `
bg L autumn night
song home
> The fire has burned down. Nobody has gone to get more wood.
left garrick
right edda
garrick: And so all forty of them went home, and one of them left his boots behind. That is exactly how it was.
edda: What about the horsemen?
garrick: There may have been two of them.
left finch
finch: What happened to the others? The two Cuthberts, and the lady with the bow?
right garrick
garrick(glad): The Cuthberts have an inn now, and they aren't speaking to each other. Meg is ninety. She still shoots at the mailman.
left tamsin
tamsin: And the driver? You always get so vague when you come to the driver.
garrick: Ah. He was only hired for the day. He was supposed to unload the wood and go home.
garrick: On the way down he tried to whistle, to calm the horse. It was the worst whistling that I have ever heard. The horse stopped and looked at him.
> Tamsin has put down her cup.
garrick: Your mother laughed so hard that she had to hold on to the cart. I had known her for a whole day, and I'd thought that she couldn't.
tamsin(sad): ...That was my father. And he was lacing his boots, wasn't he?
garrick: He was lacing his boots.
black
bg L autumn morning
> In the morning Garrick walks around on the top of the hill with a shovel. He counts his steps, and he gets it wrong twice.
left garrick
right tamsin
garrick: Your mother buried her sword up here when we left. She said that a hill ought to be paid for. I believe she only wanted an excuse to come back.
> The sword is wrapped in a horse blanket. It is a plain one, and somebody has scratched a very small cart into the pommel.
tamsin: Did she ever come back for it?
garrick(sad): No. There was always something. ...So you've come back for it. That will do.
`,
  // ================================================================ Side battle 13
  s13a: `
bg K autumn morning
song pass
> The Needles are a handful of rocks that stand around as if they had forgotten what for. Up there is an old stable for wyverns. Its door is open.
left rhosyn
right tamsin
rhosyn: That stable is ours. My wing lived there. I painted that door.
rhosyn(sad): Now they've given my riders to a captain called Stroud. He flies them in a straight line, and he spells their names wrong in the log. I've seen it.
if signe
left signe
signe: How many of them are up there?
else
left finch
finch: How many of them are up there?
fi
if won:c22
rhosyn: Four. Cadoc, Ifan and the two Pryces. The others were at the bridges.
else
rhosyn: Four. Cadoc, Ifan and the two Pryces. The others are in Calloway, and Mabyn, too.
fi
right tamsin
left rhosyn
tamsin: Then we'll wake them up. You know their names, all four of them.
if won:c22
rhosyn: I'd need four ribbons, and Mabyn has mine. And I can't very well catch them. They won't stop for me. They can't.
else
rhosyn: I'd need four ribbons, and I've got one. And I can't very well catch them. They won't stop for me. They can't.
fi
> Thimble has put his head on her shoulder from behind. He isn't supposed to do that. He weighs as much as a cow.
rhosyn: What? ...Oh, you clever, ugly boy.
tamsin: What did he say?
rhosyn(glad): The *riders* have sworn. Nobody asked the *wyverns*.
`,
  s13b: `
tamsin: Where is their captain?
rhosyn: He'll be along. He has to be the last one in the air, so that everybody sees him.
rhosyn: Don't strike those four! They're my wing! If I get right beside them, I can whistle, and their wyverns will take them home!
`,
  s13d: `
stroud: Unknown wing in the south. Keep the line. Bring them... down.
rhosyn|tamsin: There's their captain. If he falls, they'll *all* wake up!
`,
  s13c: `
bg K autumn gold
song home
> The stable is warm, and it smells of fish.
if saw:struck:0
> In the straw lie four wyverns. Under each of them lies a rider, with only the boots sticking out.
else
if saw:struck:1
> In the straw lie three wyverns. Under each of them lies a rider, with only the boots sticking out.
else
> In the straw lie two wyverns. Under each of them lies a rider, with only the boots sticking out.
fi
> There is an empty place in the straw, too. Thimble has looked at it, and then he has lain down in front of it.
fi
left edda
right rhosyn
edda: Are they... sitting on them?
rhosyn: Wyverns do that. When Ifan had a fever, he wanted to fly all the same. His wyvern sat on him for two days.
rhosyn: The riders will hear the next captain call, and they'll want to get up. And they won't get up. You try to argue with a wyvern.
left tamsin
tamsin: How long can they stay like that?
rhosyn: As long as somebody brings the fish. There's an old man down at the house who's already gone to buy some.
if saw:struck:0
> She goes from one to the next, and says something to each pair of boots. It takes her quite a while.
else
> She goes from one to the next, and says something to each pair of boots. Then she stands in front of the empty place, and she says something there, too.
fi
left rhosyn
rhosyn(sad): I should've thought of the wyverns the night that I left. I got as far as the riders' door. I never even went to the stable.
tamsin: You did today.
rhosyn: Yeah. ...He's going to be unbearable about this. Look at him.
> Thimble is asleep. He looks unbearable.
`,
  // ================================================================ Side battle 14
  s14a: `
bg ~ autumn gold
song tourney
> Larkmoor's bell is at the bottom of the pond. They sank it there before Trent came, so that he wouldn't get it.
left dorrit
right tamsin
dorrit: It was a very good plan. We rowed out at night, and we were *so* quiet. And now we want it back.
tamsin: So where's the trouble?
> Everybody looks at the pond. In the middle of it floats a goose. She is white, and she looks back.
left edda
right dorrit
edda: Oh no. Not *her*.
dorrit: She thinks it's an egg, love.
edda: She chased me up a tree when I was eight! I had to stay there until it got dark!
dorrit: She has gotten bigger since then. And she's got family.
left tamsin
right edda
tamsin: We've fought pirates, Edda. We've been in a tomb. I think we can handle a goose.
edda: You weren't up that tree.
> The goose opens her beak. It is a sound like a door in a very old castle. From the reeds on both sides somebody answers.
`,
  s14b: `
edda: She dives! Look at the rings on the water, that's where she'll come up again!
tamsin(shock): She's as big as a *calf!*
edda(angry): I *told* you!
`,
  s14c: `
bg ~ autumn gold
song home
> The bell hangs in its tower again. It sounds a little of pond. The goose has made a new nest right under it, and nobody has said a word against it.
left marsh
right edda
marsh: I looked in the attic for something else, and there was this bow. I've no idea how it got there.
edda: Dad. That's a poacher's bow.
marsh: Is it? ...I wouldn't know. I'm the gamekeeper.
edda: It's got your initials on it.
marsh: There are a lot of people with initials.
> She draws it, and lets it go again. It hums.
edda(glad): It goes as far as the old oak, doesn't it? You always knew how far it was to the old oak.
marsh: I paced it out. I was curious.
left tamsin
right marsh
marsh: You'll bring her back, won't you, Miss Hale? I'm not saying when. I only ask because I'd have supper ready.
tamsin: She goes where she wants to, Mr. Marsh. I just happen to be there, too, most of the time.
marsh(glad): That's what I always said about her mother.
`,
  'garrick+isaura:1': `
bg L green dusk
song home
left isaura
right garrick
isaura: I would like to know what I did wrong, Sir Garrick. In order, if possible.
garrick: That would take us until Sunday.
isaura: I have time.
garrick: ...You were polite. I could have hated somebody who shouted. I used to stand there and wish you would shout.
> She takes out a small book and writes it down.
`,
  'garrick+isaura:2': `
bg L green night
song home
left garrick
right isaura
garrick: What do you write in that book?
isaura: Orders. I give myself one every evening. Today's was "Ask somebody how they are, and wait for the answer."
garrick: And whom did you ask?
isaura: The horse.
garrick: How is he?
isaura: He has a stone in his left hind shoe. Nobody had noticed. ...It works, you see.
`,
  'garrick+isaura:3': `
bg L green dusk
song home
left isaura
right garrick
isaura: You carried her banner for twenty years, and you never asked her what had happened at Harrow Field?
garrick: I asked once. I saw her face, and I never asked again. I told myself that it was out of respect.
isaura: And what was it?
garrick(sad): I didn't want to have to do anything about it.
isaura: ...I have that sentence in my book. In my own handwriting, from July.
garrick: Then there are two of us. How about we make a rule of it? If one of us goes quiet, the other one asks.
isaura: Twice.
garrick(glad): Twice. Very well, General.
`,
  'isaura+tamsin:1': `
bg L green dusk
song home
left tamsin
right isaura
tamsin: Should I still call you General?
isaura: I don't command anybody. My mother called me Isa. It did not suit me.
tamsin: What do you *want* to be called?
isaura: ...I will have to think about it. Nobody has ever asked me anything so difficult before breakfast.
tamsin: It's evening.
isaura: I got up at four.
`,
  'isaura+tamsin:2': `
bg L green night
song home
left isaura
right tamsin
isaura: When you give an order, they argue with you. All of them. It took nine minutes this morning until somebody moved.
tamsin(sad): I know. I'm sorry. It must look terrible to you.
isaura: I've commanded forty thousand people, and it never took longer than one breath.
isaura: Yesterday Finch told you that your plan was stupid. It was, and you changed it. That was worth the nine minutes.
isaura: Nobody told me in a year. I must have had a stupid plan now and then. I would so much like to know which ones.
`,
  'isaura+tamsin:3': `
bg L green dusk
song home
left tamsin
right isaura
tamsin: If I ever say something, and everybody does it at once, and nobody argues... you'd notice, wouldn't you?
isaura: Yes. I know what it sounds like.
tamsin: Then that's your job. Tell me. Shout it, if you have to.
isaura: You want me to say no to you.
tamsin: I want to know that somebody will.
isaura: I was given that task once before, and I was very proud of it, and I didn't do it.
isaura: ...Your collar is crooked, and the watch on the north side is too thin. There. I have started.
tamsin(glad): You're good at this!
`,
  'isaura+rhosyn:1': `
bg L green dusk
song home
left rhosyn
right isaura
rhosyn: You signed the paper that said my wing had to swear.
isaura: Yes. It was the fourth of June. There were eleven names on it, and a twelfth was crossed out.
rhosyn: That was me.
isaura: I didn't send anybody after you until noon. I told them that I had mislaid the paper.
rhosyn: ...You *lost* a paper?
isaura: I have never lost a paper in my life.
`,
  'isaura+rhosyn:2': `
bg L green night
song home
left isaura
right rhosyn
isaura: Your animal is looking at me.
rhosyn: He does that. He's working out whether you're worth getting up for.
isaura: What should I do?
rhosyn: Don't salute, for a start.
> The former general of the Sworn puts out her hand, palm up. There is half a herring on it. She must have had it in her pocket for quite some time.
rhosyn(shock): You brought him a *fish?*
isaura: I asked the cook what he likes. I had prepared for this conversation.
`,
  'isaura+rhosyn:3': `
bg L green dusk
song home
left rhosyn
right isaura
rhosyn: I've been wanting to be angry at you, you know. I'd saved it all up. I had speeches.
isaura: I would listen to them.
rhosyn: That's just it! You would! You'd stand there and *listen*, and then you'd say I was right!
isaura: You would be.
rhosyn(sad): ...I told my wing too late. By a few hours. And I've hated you, because then I didn't have to look at that.
isaura: I noticed too late as well. By a year.
rhosyn: Thimble likes you. He's got terrible taste. Sit down, will you? You're making the place look like a parade.
`,
};
