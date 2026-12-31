/** Scenes of chapters 14 to 17, the side battles that open there and the upper floors of the tower (SPOILERS), in the language of script.ts. */
/** Emeric calls back his student: in the middle of the battle, or on the deck afterwards */
const BOOKMARK = `
left ambrosetin
right emeric
emeric: Ambrose. It's me. I'm sorry about this. ...I'm sorry about the pass as well.
> The young man doesn't look up. He holds a pen, and there is no ink in it, and he goes on writing.
ambrosetin: Forty-one. A woman, thirty, from Low Barton. One bundle. Forty-two...
emeric: This is my own ribbon from Lady Hale's banner. I know that it isn't much. It's only a bookmark.
> He ties it around the wrist that is writing. It is a bad knot, and he has to do it twice.
emeric: Ambrose Pell.
> The pen stops in the middle of a word.
left ambrose
song home
ambrose: ...That's the bookmark from volume four.
emeric: You *know* it?
ambrose: I made it. I cut it out of my own sleeve, because you always turned down the corners of the pages. It hurt to watch.
emeric(sad): I thought it came with the book.
ambrose(glad): But you *kept* it!
emeric: Ambrose, I'm so sorry. I'm so terribly...
ambrose: There are people under this deck, sir, and I have all their names.
ambrose: I couldn't stop writing, so I wrote very clearly. I thought that somebody might ask for them.
`;
export const PART_C_SCENES: Record<string, string> = {
  c14a: `
bg : green dusk
song road
> September. The first snow is two months away, and the company is still looking for a way to save the Sworn.
> The wheat is in on one side of the road and forgotten on the other. Tamsin's white horse has bitten everybody once, and Lucan twice.
left edda
right tamsin
edda: None of the regent's people are behind us. I've been looking for two weeks.
tamsin(glad): Maybe they've lost us.
edda: Or they know exactly where we are, and don't have to hurry.
sfx bell
> Far away in the south a bell rings. A nearer one answers it, and then one in the north, so faint that it could be a cow.
left finch
finch: That's wrong. It isn't anything o'clock.
left emeric
emeric: I've been writing the bells down. Every second hour, day and night, and always from the south to the north.
emeric: Do you remember Crow Pass? The captain of the Sworn fell, and they all woke up.
emeric: An hour or two later another captain took hold of them, and it started again.
tamsin: A captain can do that from a day's ride away. You told us. He doesn't even have to see them.
emeric: But how does the next captain *know* that he has to take over? I never understood that. No rider is that fast.
right linnet
linnet(shock): The captains ring a bell for it!
emeric: Yes, they do. "All is well here. Is all well where you are?" One tower asks the next, from Calloway to the sea.
left perpetua
right emeric
perpetua: I have rung a bell for thirty years, young man. What happens if one of the towers doesn't answer?
emeric: Then the captains to the left and right of it reach a bit farther. But if three of them fell silent in one night, side by side...
emeric(shock): ...the gap would be too wide. Nobody would be holding the Sworn in the north. All of them would wake up.
black
bg l green dusk
song keep
> The next town is Fenwick, and it has three towers. On a milestone in front of it sits an old woman with candle wax in her ears.
left ringer
right tamsin
ringer(angry): If you've come to tell me how late it is, I know! I can *hear* how late it is!
> She takes out the wax and looks at it.
ringer: Ruth Applegate. I rang those three for forty-one years.
ringer: Bread in the morning, when the loaves were done. Ferry in the evening, when the boat was in. And Fire twice in my whole life.
ringer(sad): Now somebody rings all three of them, day and night, and it doesn't mean a thing.
tamsin: Who rings them?
ringer: Captains of the Sworn. There's one in each tower, and they've forgotten their own names. They call each other the First, the Second and the Third.
ringer: One's got a spear, one's got spells and one's got a bow. If they stood side by side, you'd never get near them.
ringer: If you had something that could hurt one of them, the other two would get to you first.
ringer: But they don't stand side by side. They can't leave their bells.
left lucan
lucan: It'll be dark in an hour. We could be around the town and far away by midnight.
left edda
edda: Yes. We always go around.
> Tamsin gets down from her horse, and pulls her sleeve out of its teeth.
tamsin: No.
tamsin: We've been running since June. Every time somebody came up the road behind us, we packed our things. I'm tired of being what gets chased.
tamsin: Tonight *we're* what comes in the dark. We silence three bells in one night, and the whole north wakes up. Does anybody want to say no?
> Nobody does. Finch says that somebody would have to be very stupid to say no, and looks around to see whether anybody is.
left ringer
ringer: Leave the ropes whole, would you, dear? I'm going to need those again.
`,
  c14b: `
sfx bell
tamsin: All three bells are ringing. The captains have seen that we're here.
tamsin: Every bell that keeps ringing brings more soldiers, so we have to be quick.
tamsin: Let's split up and go for several towers at once!
`,
  c14c: `
bg l green night
> The last bell swings a few more times without its clapper. Then it hangs still.
left finch
right linnet
finch: I can hear my own ears.
sfx door
> At first nothing happens. Then a helmet falls on the stones somewhere, and one of the Sworn comes around the corner without it. His eyes are clear.
left cooper
song home
cooper: Excuse me. What town is this?
linnet: Fenwick.
cooper: Oh. That's a long way. ...I make barrels. Is it still July?
linnet(sad): It's September.
cooper(shock): Then the baby's here! Which way is north?
> She shows him. He walks a few steps, and says thank you, and then he runs.
> The Sworn are waking up in every street, and not only in Fenwick.
> On the hills in the north a window lights up, and then another one behind it. In the end nobody can tell the windows from the stars.
left perpetua
right emeric
perpetua: How long will they stay awake?
emeric: Until these bells ring again. There are captains enough up there, but not one of them knows tonight that he has to take over.
emeric(glad): Nobody between here and the mountains is being held. Nobody! I'd like to sit down for a moment.
black
bg : green morning
song road
> In the morning there are people on the road, and more of them every hour. One has a cheese with her, and one has brought a ladder.
left farmwife
right tamsin
farmwife: Are you the ones with the flag? We thought you'd be taller.
tamsin: I'm sorry. ...What can we do for you?
farmwife: No, no. What can we do for *you*? My son was one of the Sworn, and last night he walked in at the kitchen door. Tell us what you need.
> Tamsin looks behind her to see who is meant.
left edda
edda(glad): People used to shut the door when we came.
sfx bell
> A bell rings. Half of the company reaches for a weapon.
left ringer
ringer(glad): That's *Bread*, you geese! The loaves are done!
left lucan
lucan: They won't stay awake. In a week there'll be a new captain in that tower, and we'll be fifty miles away.
lucan: Somebody would have to guard every bell from here to the sea. I've counted them with Emeric. There are twenty-two.
tamsin: All these people...
lucan: ...have a ladder and a cheese.
lucan: Only the lords of the Marches have enough men, and they haven't agreed on anything since my grandmother's wedding.
lucan(sad): There's an old law. Any lord can call a moot, a meeting of all the lords, and then the others have to come. My father could have done it.
tamsin: Who's the lord of Ferrers now, Lucan?
lucan: I've been trying very hard not to think about that.
> He writes letters all afternoon. He signs the first one six times before he believes it.
left farmwife
farmwife: If you want people from the river at your moot, you'd better hurry. There aren't many left.
tamsin: Did the regent's people march them off to swear?
farmwife: Nobody has to march any more. They take people away on barges now. My sister's whole village went last week. They even took the dog.
> Tamsin looks for the river on the map, and then for the place that Lucan has marked with a cross.
right lucan
lucan: The moot is in two weeks.
left tamsin
tamsin: Good. Then we have two weeks to stop those barges.
`,
  c15a: `
bg bridge green morning
song road
> The Ash is wide and brown here. On this river the regent's barges take whole villages down to Calloway, to be sworn.
> On both sides runs a path for the horses that pull the barges up the river. Down the river they don't need any horses.
> In the reeds stands a man up to his belt in water. He has been there for a while, and he is angry.
left bargeman
right tamsin
bargeman(angry): That's my boat they're bringing down there! With my flowerpot on the roof!
tamsin: Whose boat was it before that?
bargeman: Mine! Eben Tull. I've carried turnips on her for thirty years. Then the regent's purser wrote on a piece of paper that she's his, and I had to steer.
bargeman(sad): Until I heard what they've got under the deck now. They're singing down there, so that the children sleep. I jumped off at the mill.
left edda
right bargeman
edda: How many people?
bargeman: Ninety to a boat. There are three boats today, and the purser is on the last one. Grool, he's called.
bargeman: He has it all written down. Who the people are, whose land they're from and what they're for.
bargeman: He takes their shoes, and their medicine. He says that the Sworn don't need any. Then he sells it all at the next landing.
left finch
finch(shock): Their *shoes*?
if wren
left wren
wren: What does he keep the money in?
bargeman: A purse as big as a cat. When he throws his men a coin out of it, they work for two. You should see it.
wren(glad): I'd like to.
else
bargeman: He keeps the money in a purse as big as a cat. When he throws his men a coin out of it, they work for two. You should see it.
fi
left lucan
lucan: Where is the next landing?
bargeman: There isn't one. After the bend it's straight down to Calloway.
bargeman: But you don't have to sink the barges. Each has a tiller at the back. Put it over as far as it goes, and she runs into the mud and stays there.
bargeman: And talk to the clerk, if you can. He's on the last boat with Grool. A boy with tin eyes.
bargeman: The clerk never says a word, and he's got the neatest writing I ever saw.
left emeric
emeric(shock): ...What do the tails on his letters look like? Do they go down in a curl, like this?
bargeman: That's it. Like a pig's.
black
bg : green morning
song keep
> The banner leans against a willow. Emeric stands in front of it and doesn't touch it.
left emeric
right linnet
linnet: That clerk is Ambrose, isn't he? The student who copied out all your lectures.
emeric: To call him back I have to give him my own ribbon.
emeric: And do you know what I tied on there in June? A *bookmark*. It's torn. I had nothing else in my pocket.
linnet: What did it mark?
emeric: The page that I was reading when they threw me out.
emeric(sad): It isn't worth anything, Linnet. It was in the book when I got it.
linnet: Take it along anyway.
> He unties the bookmark from the banner. Where it was, there is a very small gap.
`,
  c15b: `
bargeman: There she is! That's my flowerpot!
tamsin: And two more barges are coming behind her. Go along both banks, and get on board from the landings.
tamsin: Whoever gets a hand on the tiller stops the barge.
`,
  c15g: `
> The third barge comes around the bend. At the tiller stands a stout man in violet, who is counting something.
> Beside him sits somebody with a book on his knees.
if emeric
emeric(shock): That's Ambrose. ...He's gotten so thin.
fi
> The purser puts his hand into his purse, and everybody hears it on both banks. All his men look up at once.
`,
  c15t: `
${BOOKMARK}
ambrose: Which way is your friend with the flag? I'd like to be on that side now, please.
`,
  c15c: `
bg barge green day
song home
> Three barges lie in the mud, one behind the other. Eben Tull has gone to see about his flowerpot. It is still there.
if saw:heard:c15t
if saw:fell:ambrose
> Ambrose has a bandage around his head and a stick in his hand. He limps along the deck with his book and opens one hatch after the other.
else
> Ambrose walks along the deck with his book and opens one hatch after the other.
fi
else
if saw:fell:ambrose
> On the deck of the last one somebody is lying on a pile of sacks, with a bandage around his head.
> They have taken the book away from him, so he is writing on the sack. Then Emeric climbs aboard.
else
> On the deck of the last one somebody still sits and writes. Nobody has dared to take the book away from him. Then Emeric climbs aboard.
fi
${BOOKMARK}
if saw:fell:ambrose
> Emeric helps him up. He asks for his book first, and then for the way to the hatches. He opens one after the other, and says that his head has been worse.
else
> He walks along the deck with his book and opens one hatch after the other.
fi
fi
song road
> People come up into the light, and hold their hands over their eyes. Ambrose greets each of them by name. He gets every name right.
left edda
right tamsin
edda: You should see the last cabin. Shoes. Two hundred pairs, sorted by size, and there's a price on each of them.
tamsin(angry): Then we'll sort them again.
> It takes the whole afternoon. An old man finds his own shoes, and puts them on, and walks up and down on the grass. He can't stop doing it.
black
bg : green gold
song keep
> Lucan has been reading the purser's lists since lunch. He has read some of the pages twice.
left lucan
right ambrose
lucan: What does the last column mean?
ambrose: What they're for, my lord. "O" is for the oath. "L" is too old for the oath, but can still lift things.
lucan(angry): And this one? "Brandt. Sixty-one persons." "Maule. A hundred and four."
ambrose: Whose land they were taken from. He was very exact about that. He was afraid somebody might send him a bill.
lucan: The lords don't know. They think that their people are late with the harvest, or that they've run away.
left tamsin
right lucan
tamsin: Then somebody should read them these lists.
lucan: In front of everybody. At the moot. Name by name.
left bargeman
bargeman: Then you'll need people who were there. I know a few. And I know somebody with a boat.
black
bg : green dusk
song home
left emeric
right ambrose
emeric: You wrote that letter, Ambrose. The one that threw me out.
ambrose: Yes, sir. The provost told me what to put.
emeric: I'm not reproaching you! I'm only...
ambrose: I made a mistake in it on purpose. I never make mistakes. I thought that you'd see it, and that you'd know I didn't mean a word.
emeric(shock): The second "whereas".
ambrose(glad): You *saw* it!
emeric(sad): I thought you were tired.
> They both look at the river for a while.
emeric: And on Crow Pass I came at you... no. *You* came at me with a spear.
ambrose: I did, sir. I'm glad I missed. Are you hungry?
emeric: How can you simply... Don't you want to be angry with me first? I showed them where the tomb was!
ambrose: I've had three months to be angry, sir. There wasn't anything else to do in there. I'm finished with it.
> He takes the scissors and cuts a strip from his other sleeve, along the line of an ink stain. He gives it to Emeric.
ambrose: Here. You haven't got a ribbon on the banner any more, sir. This one isn't torn yet.
`,
  c16a: `
bg stones green gold
song road
> Kingsmoot is a ring of old stones on a hill. Lucan has called the lords here, because only they have enough men to guard the bells.
> The lords have come, and they have been talking since noon about who sits where.
left hugo
right thora
hugo: My grandfather leaned on that stone!
thora: Then it's crooked because of him. I'm sitting here, Hugo, and I'm not a light woman.
left lucan
right tamsin
lucan(shock): There are nine of them. I counted on five. ...What do I do with my hands?
tamsin: What did your father do with his?
lucan: He put them behind his back. I always thought it looked calm.
> He puts his hands behind his back and walks into the middle of the ring. Whoever stands behind him can see that he is holding on to himself.
lucan: I'm Lucan of Ferrers. My father is dead, and I've called this moot.
lucan: Somebody is taking your people away, my lords, and we know who, and how, and how many.
> It takes him a quarter of an hour. He leaves nothing out, not even the parts where he ran.
left maule
right lucan
maule: Good. Then we agree for once.
maule: One sick old man sits in Calloway, and he needs to be dead. I have four hundred riders. The rest of you may follow me.
left tamsin
right maule
tamsin: You can't kill him.
maule: Everybody can be killed, girl.
tamsin: If he dies, everybody who has sworn to him dies on the same day. That's what happened to the first king's army.
> It gets quiet between the stones.
maule: How many have sworn?
tamsin: Forty thousand.
maule: And how many people live in the Marches, from the mountains to the sea? Four hundred thousand. That's one in ten.
maule: I've had harvests that were worse.
tamsin(angry): They're *people*! A hundred and four of them are yours!
maule: Then I'll have paid my share. I can do sums, and so can you. I'm only the one who says it aloud.
> He gets on his horse. Three of the others look at the ground for a while, and then they ride after him.
black
bg stones green gold
song foe
left bargeman
right ambrose
bargeman: That leaves five lords. Read them your lists, son. That's what we've come for.
> Ambrose opens the book. He has got as far as the third name when somebody at the back of the crowd takes off his cloak. Under it he has a sword.
> Then another one does it, and another one. There are a lot of cloaks here for such a warm evening.
left edda
right tamsin
edda: Those aren't Sworn. And they're not looking at the banner.
tamsin(shock): They're looking at the *lords*.
`,
  c16b: `
tamsin: They want to kill the lords, and they'll go through us to get to them. Stand in between, and don't let up!
tamsin: And *talk* to them! They've never listened to anybody in their lives, but I think they're listening now.
`,
  c16r: `
> A rider in a white cloak comes down the road from the north, at a walk. He nods to the left and to the right, as if he had been invited.
left trent
trent: Good evening, my lords. All of you on one hill, and no wall around it! I can't tell you how much riding you have saved me.
right tamsin
tamsin: Who are you?
trent: Hollis Trent. I serve under General Crane. I'll come for your flag some other time, my dear.
trent: A flag needs bread and boats, and by tonight you won't know anybody who has any.
`,
  c16d1: `
right ottilie
> Dame Ottilie listens until the end. Nobody has done that here today.
ottilie: That was honest. Now I'd like to hear it from somebody else as well. I've known a lot of people who were honest and wrong.
`,
  c16d2: `
left perpetua
right ottilie
perpetua: Your younger one was with us at Saint Avis, Ottilie. For three days. He told us about your pear tree, and how he fell out of it.
ottilie(sad): ...Nobody ever told me that he could still talk.
perpetua: He talked the whole time, dear. I should have written to you. I've been ashamed of that for years.
`,
  c16d3: `
right ottilie
ottilie(angry): I've been hit by better men than you, and they had the manners to introduce themselves!
`,
  c16d4: `
right ottilie
ottilie: Very well. You aren't sure of yourselves, and you say so. The last man I followed was sure, and I buried two sons.
`,
  c16o1: `
right osgood
osgood: What was that? Sixty? Sixty *geese*?
> He gets told again, and louder.
osgood(sad): ...Oh. I thought they were all being rude to me. Nobody has come when I rang since July.
`,
  c16o2: `
left ambrose
right osgood
> Ambrose doesn't shout. He sits down on the grass and writes something on a sheet, in very large letters. Then he holds it up.
osgood: "Peter Finlay. Nell Finlay. Martin Rook..." That's my gardener. That's my gardener and his girls!
ambrose: There are three more sheets, my lord. I can hold them up as long as you like.
`,
  c16o3: `
right osgood
osgood(shock): Who threw that? This is a *moot*! We throw things after supper, and not before!
`,
  c16o4: `
right osgood
osgood: I'm seventy-eight, and I have voted against everything since I was thirty. Put me down for a yes. I'd like to know what that feels like.
`,
  c16y1: `
right cecily
cecily: You're asking *me*? People ask my uncle, as a rule. Then he tells me what I think.
`,
  c16y2: `
left tamsin
right cecily
tamsin: How long have you been the lady of Dale?
cecily: Since April. When somebody says "my lady", I still look behind me to see who's meant.
tamsin(glad): I did that two weeks ago! There was nobody there. It was awful.
cecily: ...And what did you do?
tamsin: I asked them what they needed. They'd been waiting for somebody to ask.
`,
  c16y3: `
right cecily
cecily(shock): He hit me! He really meant *me*!
> She sits up very straight in the saddle. It is the first time today that she has.
`,
  c16y4: `
right cecily
cecily: My uncle says we ought to wait and see. Then he can wait and see. I say yes.
cecily: Did I say that loud enough? ...*Yes!*
`,
  c16s1: `
right thora
thora: Fine words. I have a hundred boats up there, and not one of them ever caught a fish with fine words. But go on.
`,
  c16s2: `
left magnus
right thora
magnus: You won't remember me. Holt. I had a ferry on the Ash.
thora(angry): *Holt!* You bought a rope from me nine years ago, and I've never seen a penny!
magnus: No. My wife fell ill that spring. ...I've still got the rope, though. It's a good rope. It's held everything I ever tied to it.
thora: ...You could have written, you great fool.
`,
  c16s3: `
right thora
thora(angry): That was my *good coat*!
`,
  c16s4: `
right thora
thora: You'll get my boats, all hundred of them. But nobody sits down on the nets. I'm serious about the nets.
`,
  c16h1: `
right hugo
hugo: Thirty-three from my land? I was told they'd run away to the city! I've been furious with them all summer!
hugo(sad): ...I said some things about them. At table.
`,
  c16h2: `
left corbin
right hugo
corbin: Is that a Belmont gray? I'd give my left boot to ride her once!
hugo(glad): You've got an eye, boy! There are forty more like her at home. What do you want?
corbin: All forty. And you won't get all of them back.
hugo: ...Ha! People usually tell me that part afterwards.
`,
  c16h3: `
right hugo
hugo(angry): Not the horse! Hit *me*, you villain, and leave the horse alone!
`,
  c16h4: `
right hugo
hugo: Take the grays! And when you see the regent, tell him that he owes me thirty-three people. I want them back by name!
`,
  c16c: `
bg stones green dusk
song keep
> Tamsin climbs onto the flat stone in the middle. It is smaller than it looks.
> The fighting has stopped, and everybody is looking at her, and she can't remember how she wanted to begin.
right tamsin
tamsin: I'm not going to tell you that we'll win.
tamsin: I can't tell you how to save the Sworn, either. I don't know it yet.
tamsin: I only know that one person can call back one of the Sworn, with a name and a ribbon, because we've done it. Twice.
tamsin: Lord Maule can do sums. I can't argue with his numbers.
tamsin: But those numbers are people, and he'll never have to look at them. Ambrose has them in a book, and they've got names.
left ambrose
> So Ambrose reads. He reads for an hour. It gets dark, and somebody holds a lantern for him.
> Now and then one of the lords says "yes", quietly, as if it were their own name.
if saw:fell:ottilie
> Dame Ottilie is sitting on her shield. Somebody has put a bandage around her head, and she has told them that they did it badly.
fi
left ottilie
right tamsin
ottilie: You've told us what's right. I've heard that before, on another field. What does it *cost*, child?
tamsin(sad): Men to guard twenty-two bells, all winter, and some of them will be attacked.
tamsin(sad): Boats and flour, and you won't get them back. And if I'm wrong, it was for nothing.
> Dame Ottilie nods. She has waited for a long time for somebody to say a number.
ottilie: That's too much. ...Good. Then it's the truth. I'll take the first six bells.
if saw:lord:thora
if saw:fell:thora
> Thora Skerry has her arm in a sling. She raises the other one.
fi
left thora
thora: And the boats. I've said so already. Mind the nets!
else
if saw:fell:hugo
> Lord Hugo is lying on somebody's cloak, and only his hand can be seen.
fi
left hugo
hugo: And I'll send the wagons. You'll have your flour on Friday, if somebody helps me count it.
fi
left lucan
right tamsin
lucan: I have a vote as well. I had almost forgotten about it.
> He takes his hands from behind his back.
lucan: The people of Ferrers have sworn an oath to my house for three hundred years. I hereby release all of them from it.
lucan: Nobody will ever have to swear to a lord of Ferrers again.
lucan: If they'd like to stay anyway, I'd be glad. That's all.
if saw:fell:osgood
> Nobody has anything to say to that. In the end Lord Osgood wakes up under his blankets and claps, because he thinks that it's over.
else
> Nobody has anything to say to that. In the end Lord Osgood claps, because he thinks that it's over.
fi
black
bg L green night
song home
if saw:fell:ottilie
> Later, at the fire. Dame Ottilie has tied the bandage herself this time. She has brought her own chair, and somebody makes room for it.
else
> Later, at the fire. Dame Ottilie has brought her own chair, and somebody makes room for it.
fi
left ottilie
right edda
ottilie: I've sent my men to guard the bells. They don't need me for that. But I can hold a line, and I don't snore. I'd like to come with you.
edda: You asked Tamsin what it costs. Nobody ever does that.
ottilie(sad): I forgot to, once. ...Where do you need to go next?
left lucan
right tamsin
lucan: North. The boats are up there, and the flour comes from there, and every wagon has to go past the Old Watch.
lucan: The regent has put a garrison in. A small one. One old knight holds the gate, they say, and he hasn't let through as much as a hen.
> Tamsin has stopped eating.
tamsin: ...What does the old knight do when nobody comes?
lucan(sad): They say he walks along the wall in the evening, and counts the barricades.
tamsin(shock): That's Garrick.
`,
  // ================================================================ Chapter 17
  c17a: `
bg h autumn morning
song pass
> October. There is frost on the grass. Forty wagons of flour for the men at the bells stand behind the last hill before the Old Watch.
left finch
right tamsin
finch: I was up there all night. The regent has twenty men inside. They aren't Sworn, they're only paid. They play cards.
finch(sad): And Garrick is in there. He doesn't play cards.
tamsin: What does he do?
finch: He's put up barricades, in the very spots where we had ours.
finch: There are new locks on the side doors. In the evening he walks around and tries all of them.
finch: If I had to rob that place, I'd rob a different one.
if hurt:garrick
finch(sad): And he doesn't limp. That's what I didn't like. The leg bends the wrong way when he walks, and he doesn't limp.
fi
left lucan
lucan: There isn't another road for a wagon. If the flour stays here, there will be nothing to eat at twenty-two bells this winter.
right edda
edda(angry): Flour. You want to talk about *flour* now?
lucan(sad): I was trying not to talk about Garrick.
left tamsin
tamsin: Then I will. He's the best knight I know, and he won't go easy on us, because he isn't allowed to. Nobody goes near him alone.
left emeric
right tamsin
emeric: And once he is down, you can't be the one who calls him back, my lady. I'm sorry. I've looked at it from every side.
emeric: It takes somebody who gives him their own ribbon from the banner. You don't have one there. You only hold the pole.
tamsin(sad): I know. I've known it since the day we got Tolly back.
> Nobody says anything. Edda looks at the pole, all the way up, and then at the fort.
`,
  c17b: `
garricktin: This road is closed, my lady.
tamsin: Garrick! It's me!
garricktin(sad): I know who it is. I have been told: "Hold the gate, and let nobody through." General Crane was more careful with her words... this time.
garricktin: She didn't say I have to be quiet about it.
garricktin: So. More of my soldiers come up the western road on the third turn of the glass. The ones from the east come... later.
garricktin(shut): And the wood of the side doors is old. I have put it in my report. Nobody reads my reports.
edda(sad): He's telling us how to get in. He's *helping* us.
garricktin(sad): Please don't come at me one at a time. I have taught most of you. I know what you are going to do.
`,
  c17t: `
left tamsin
right garricktin
tamsin: It's cold up here. Haven't they given you a blanket?
garricktin: You have to ask for it. I can't... ask for things.
tamsin(sad): Are you in there? The whole time?
garricktin(shut): ...
garricktin: You are dropping your shoulder, my lady.
tamsin(sad): I know.
garricktin(sad): Then from the left. Quickly. Please.
`,
  c17c: `
bg fort autumn gold
song none
> He sits against the gatepost. His sword has fallen on the stones, and his hand is still reaching for it.
> He looks at the hand as if it belonged to somebody with bad manners.
left tamsin
right garricktin
garricktin: You should stand farther back, my lady. I have been told to hold it. I am still... holding it.
tamsin: Look up. Do you remember this ribbon? It's yours.
> She tips the pole until a faded blue ribbon hangs in front of his face.
garricktin(sad): Twenty years. ...I moved it up a little. So that you'd know I still could.
tamsin: Could you leave now?
garricktin(sad): No.
> His fingers have found the sword.
song grief
left edda
> Edda has untied her own ribbon from the top of the pole. It's only a hair ribbon, and it isn't even a good one any more.
edda: Your own ribbon can't get you out. It has to be one of ours, so you're getting mine.
edda: Give me your arm. No, the one with the sword in it, you stubborn man.
> He can't. So she takes it.
> She winds the ribbon around his wrist twice and makes a bow, because that is the only knot she can do with her hands shaking.
edda: When I was six, I fell into the mill pond. You came in after me in your armor. And then you told my mother that you had slipped.
edda(sad): Garrick Thorne. Come home.
> For a moment nothing happens. The hand lets go of the sword, one finger after the other.
> The tin goes out of his eyes slowly, like frost off a window.
out garricktin
right garrick sad
garrick: ...I *did* slip.
edda(glad): You did not!
garrick(sad): I was awake, you know. All the time. I heard every word I said.
garrick: I'd like to sit here for a moment, if nobody needs the gate.
if hurt:garrick
> He tries to stretch out his bad leg, and goes white in the face. Then he begins to laugh.
garrick(glad): It hurts! Do you know that nobody has asked that leg how it feels since the summer?
garrick: It won't carry me into another battle, my lady. I believe it's allowed to say so now.
fi
left tamsin
tamsin: Your collar is crooked.
garrick(shock): Is it?
> She straightens it. It takes her a long time.
song home
> Then she unties the blue ribbon from the banner and puts it into his hand.
tamsin: This one's yours. You don't have to tie it on again.
garrick: May I think about it for a few days? I haven't decided anything since June. I'd like to go about it slowly.
black
bg : autumn dusk
> In the evening the wagons go through the gate, one behind the other.
if hurt:garrick
> Garrick has been given a barrel to sit on, and a blanket. He had to ask for it. He counts the wagons.
else
> Garrick stands beside it with a blanket around his shoulders. He had to ask for it. He counts the wagons.
fi
left edda
right garrick
garrick: There is a gap at the top of that pole. Nobody tied a ribbon to it before you did.
edda: I know. That was my place. It's a strange feeling to have no ribbon there, like walking around without shoes. I could simply go home.
garrick: Are you going to?
edda: If I want to tie on a new one, I'd have to. My good ribbons are all in a drawer at home. ...I don't know yet. Ask me tomorrow.
garrick(glad): I will. One should always ask.
left lucan
lucan: Forty. That's all of them.
garrick: Forty-one, my lord. The last one is full of hens.
`,
  // ================================================================ Side battle 9
  s9a: `
bg : green morning
song home
> The best horses in the south come from Fallow Farm. This morning all the stable doors are open, and it is very quiet.
if corbin|wystan
if corbin&wystan
left corbin
right wystan
corbin: I've wanted to show you this all week! I've found you a good blanket!
wystan(shock): For me? You have?
corbin: She's four years old, she's brown, and she's got one white foot!
wystan: ...
wystan(shut): It's a horse.
corbin: It's her *name*! She was born in a snowstorm, and old Mrs. Fallow took the blanket off her own bed for her! Good Blanket!
else
left corbin|wystan
right tamsin
corbin|wystan: There's a mare here that's called Good Blanket. She was born in a snowstorm, and old Mrs. Fallow took the blanket off her own bed for her.
tamsin: Do you want to buy her?
corbin|wystan(sad): No. The two of us always wanted to come here and have a look at her. So I'm having a look.
fi
fi
left fallow
fallow: You're too late for that, sir. They came at four in the morning. They've got every one of my horses.
if saw:c22:found:jemfallow
fallow(sad): I had two sons who would've stopped them. My Jem only came home on Sunday. He can hardly hold a cup yet, and his brother is still at the coast.
else
if won:c22
fallow(sad): I had two sons who would've stopped them. I've been to Calloway for them, and I came home by myself.
else
fallow(sad): I had two sons who would've stopped them. They've gone to Calloway to swear. It's only for a week, they said.
fi
fi
right tamsin
tamsin: Which way did they ride?
fallow: Over the stream and to the gap in the north. There isn't another way out. And they won't get far in a hurry, my horses don't like strangers.
`,
  s9b: `
rudd: Riders, boys! On the left! Don't stop to fight, just keep going!
corbin|wystan|edda: That's Good Blanket! The one with the white foot! He's *sitting* on her!
`,
  s9c: `
bg H green gold
song home
> By the evening there are horses in the stable again. Good Blanket has come home by herself, and is eating the roses.
left fallow
right tamsin
fallow: I can't pay you what that's worth. But I've got these.
> She has brought two lances. One has a red band around it, and the other one has a blue one.
fallow: They're my boys'. One rides on the near side, and the other one on the far side. Each of them is nothing special. But nobody's ever beaten the pair.
if saw:c22:found:jemfallow
tamsin: Won't Jem want his?
fallow: He says he's never going to pick one up again. He wants to grow beans. Take them, dear.
else
tamsin: Don't you want to keep them until your sons come home?
fallow(sad): Lances get stiff if nobody uses them. So do people. Take them, dear.
fi
if corbin&wystan
left corbin
right wystan
corbin(glad): One for each of us! Which side do you want?
wystan: The one where I can see what you're doing.
corbin: And what do you say about Good Blanket?
wystan: She's a very fine horse, Corbin. ...For a moment I really did think it was a blanket.
else
if corbin|wystan
left corbin|wystan
corbin|wystan(sad): Nobody's ever beaten the pair. ...No. I don't suppose they have.
fi
> The mare with the white foot puts her head over the fence, and gets half an apple. After a while she gets the other half, too.
fi
`,
  // ================================================================ Side battle 10
  s10a: `
bg ~ green morning
song home
> The Ash is as low as it gets in a year. By the old landing at the willows a bare pole sticks out of the water.
left magnus
right edda
magnus: There! Do you see that?
edda: It's a stick, Magnus.
magnus: That's my ferry's *mast*! She's drifted eleven miles all by herself, and then she's stopped right in front of a winch! She always was a polite boat.
right tamsin
tamsin: You want to pull the ferry out.
magnus(sad): She's been lying down there in the dark since June. ...I know she's made of wood.
> A man in a very good hat comes down to the landing. He has a paper in his hand, and a lot of people behind him.
left crimp
crimp: Crimp, of the Bridge Company. That wreck belongs to us. We sank it.
right magnus
magnus(angry): She had my wife's name on her!
crimp: One ferry less, and four hundred more people a month have to pay at the bridge.
crimp: If you pull that ferry out, I'll have to sink it again, and that costs money.
right tamsin
tamsin: Magnus. How many people does it take to turn that winch?
magnus: Two, if they're stubborn.
`,
  s10b: `
magnus: One on each handle! And then just go around, and don't listen to the noise it makes!
crimp: Get them off my winch!
`,
  s10c: `
bg barge green gold
song home
> The ferry comes up very slowly, with a great deal of mud, and in the end all at once.
> There is a hole in her side and an eel in her cabin. On the stern it still says MARIG.
if magnus
left magnus
right edda
edda: Where's the rest of it?
magnus: There never was any more. My wife painted it, and then she had no paint left. She said everybody knew how it went on.
> He takes off his boots before he goes on board. The water runs out over his feet.
magnus(sad): Hello, old girl.
> Nobody says anything. The eel leaves.
right finch
finch: Can she still float?
magnus: She needs some boards, and some tar, and two weeks. I know a man downriver who'd do it for a song.
finch: Not for the one about the eel.
magnus(glad): *Especially* for the one about the eel.
else
left edda
right tamsin
edda: Magnus's wife painted that. She had no paint left for the rest, and she said everybody knew how it went on.
tamsin(sad): When did Magnus tell you?
edda(sad): This morning. He told everybody.
> They stand on the landing until the water has run out of her. Then somebody goes and gets a few boards.
fi
`,
  // ================================================================ Side battle 11
  s11a: `
bg C autumn dusk
song home
> The whole market square of Ferrers smells of roast goose. There is a light in every window of the hall.
left lucan
right tamsin
lucan: Somebody is using the good candles.
tamsin: Did you invite anybody?
lucan: That'll be my cousin Dorian. He came for my father's funeral, and he never left. He has written me a letter.
lucan: "Since nobody wants to be the lord of Ferrers any more, I have very kindly moved in."
right signe|edda
signe|edda: Can he do that?
lucan(shut): I said nobody has to swear to us. I didn't say he could have the goose.
right tamsin
lucan: Dorian has hired some swords. But the others in there are our own people.
lucan: The cook, and the footmen. He pays their wages now, so they'll do what he says.
lucan(sad): Agnes taught me how to read, with a cookbook. Please don't strike any of them. If I can talk to them, they'll go home.
`,
  s11b: `
dorian(glad): Lucan! You might have knocked! We've only just carved the goose!
lucan: Dorian. That's my father's chair.
dorian: I know! It's *dreadful!* How did he ever sit in it?
dorian: Throw them out, would you? But mind the carpet.
`,
  s11c: `
bg feast keep hall
song keep
left dorian
right lucan
dorian(angry): You can't throw me out! You're not the lord of anything! You've said so yourself, in front of everybody!
lucan: That's true.
if saw:broken
> He turns around. The whole household is standing at the kitchen door. Some of them are holding wet towels to their heads.
else
> He turns around. The whole household is standing at the kitchen door.
fi
lucan: So I can't decide it. You live here. Does he stay?
if saw:fell:agnes
> Agnes has come, too. She has a bandage around her arm, and a pan in the other hand.
fi
left agnes
agnes: He's never once said thank you for the soup, my lord.
> Dorian leaves through the kitchen. He takes a leg of the goose with him, and nobody minds.
out dorian
song home
> Then there is dinner, for forty people. Nobody sits down in the big chair. After a while a cat does.
agnes: I hid something from him, behind the flour. He wanted to hang it over the fireplace.
> It is a long, dark lance. The wood has gotten smooth where three hundred years of hands have held it.
right lucan sad
lucan: ...Thank you, Agnes.
agnes: You see? It isn't that hard. ...Sit down, child, and eat. You've gotten thin.
`,
  // ================================================================ Percival's tower, higher up
  t5a: `
bg i tower hall
song tourney
> Somebody has built more stairs. The new door has a doormat, and a small bell.
left pym
right tamsin
pym: You're late, dear, but so charmingly. Now. On my floor nobody hits back. It's rude.
tamsin: What does one do if one is hit?
pym: One says "how kind of you", and one waits for one's turn.
`,
  t5c: `
bg i tower hall
song home
left pym
right percival
pym: I taught manners at court for forty years. Which fork, and how low to bow. And who goes through a door first.
pym: This summer there were four of the Sworn at the door of the blue room. Each of them had been told to let the others go first.
percival: And then?
pym(sad): They stood there until Thursday. ...I had taught that for forty years, and I'd never seen it done so well.
`,
  t6a: `
bg i tower hall
song tourney
left mott
right tamsin
mott: Stop! Don't step on that one! Or on that one. That one's good. ...No, it isn't.
tamsin: Who built this floor?
mott(shut): Sir Percival did. All by himself. I'm a carpenter, and I had to promise him that I wouldn't help.
`,
  t6c: `
bg i tower hall
song home
left mott
right percival
mott: I've seen worse, sir. But I had to think for a while.
percival(glad): It held for nearly seven turns!
mott: The regent's people wanted me to build a house in Calloway, you know. For ten thousand Sworn. I asked them how many beds, and they said none.
mott(sad): "What do they do at night?" I asked. "They stand," they said. So I put my hammer in my bag, and went out for nails, and I haven't come back yet.
`,
  t7a: `
bg i tower hall
song tourney
left tulle
right tamsin
tulle(glad): Don't look yet! ...Now!
> Behind the curtain stands the company. It is the wrong height, and one of them has a pillow under his shirt.
tamsin(shock): Is that supposed to be *me*?
tulle: She has been practicing you for two weeks, my lady. She only gets the shoulder wrong.
edda: No. That's exactly how she does it.
`,
  t7c: `
bg i tower hall
song home
left tulle
right tamsin
tulle: I sewed for the court. Then an order came in, for gray sashes. Eleven thousand of them. All of them the same length.
tulle: I said: but people aren't all the same length! And the gentleman said: they will be.
tulle(sad): I made four of them. I put a different button inside every one, where nobody would see it.
tamsin: And here?
tulle(glad): Here I've had to let out a pair of pants for a man who is playing a *horse*. I've never been happier.
`,
  t8a: `
bg i tower hall
song tourney
left dobbs
right tamsin
dobbs: The top floor, my lady. After this one there really is only sky.
left percival
percival: It's me, I'm afraid! And here is my rule. Everybody may attack me once. Just once!
tamsin: Why only once?
percival: Because then you have to mean it. People have let me win since I was six, you see.
percival: I'm a very good fencer. Or perhaps I'm a terrible one. Nobody has ever told me.
percival(glad): So don't be nice to me. Please. I've got plenty of people who are nice to me.
`,
  t8c: `
bg i tower hall
song home
left percival
right tamsin
percival: Well? Honestly, now.
tamsin: I've got a bruise from here to here. I had to try twice as hard as I wanted to.
percival(shock): Then I'm... good?
tamsin(glad): You're really good, Sir Percival. You drop your left hand.
percival(glad): I drop my left hand! Dobbs! Did you hear that? I've got a *mistake!*
left dobbs
dobbs: I'll make a note of it, sir.
> Percival goes to the window. Down on the road people are walking north, with bundles and with lanterns.
left percival
percival(sad): They go by every day now. And I sit up here and I'm ill. It was very funny in June.
percival: I think that I might be well again by Thursday. ...Would you have any use for somebody who drops his left hand?
tamsin: What would become of the tower?
left dobbs
dobbs: I'll look after the tower, my lady. I've already packed Sir Percival's things. I packed them in July.
`,

  // ================================================================ friends: those who came late
  'ambrose+emeric:1': `
bg L green dusk
song home
left ambrose
right emeric
ambrose: May I ask you something, sir? In your lecture on old doors you said that they always open to the left.
emeric: They always do!
ambrose: On Tuesdays you said to the right. I wrote down both. The students from Tuesday kept getting stuck.
emeric(shock): Nobody ever told me!
ambrose: They thought that it had a deeper meaning, sir.
emeric: ...Did it?
ambrose(glad): Not that I could find.
`,
  'ambrose+emeric:2': `
bg L green night
song home
left emeric
right ambrose
emeric: I've written you an apology. It's eleven pages long. I didn't know where to stop.
ambrose: I've read it, sir. I corrected the spelling.
emeric: And?
ambrose: It's very good from page four on.
emeric(sad): You make it so easy, Ambrose. You've simply forgiven me. I'd got ready for something much worse.
ambrose: You may take as long as you like with your half of it, sir.
ambrose: But could you carry this pot while you do? It's your turn, and it's heavy.
emeric(glad): ...It *is* heavy. Thank you.
`,
  'ambrose+emeric:3': `
bg L green night
song home
left ambrose
right emeric
emeric: What are you writing there? Is it one of mine?
ambrose(shut): No, sir. It's nothing. It's one of... mine.
emeric(shock): Yours?
ambrose: I've copied out two hundred and fourteen books. I thought that I'd find out how one goes when you don't know the end.
emeric: What's it about?
ambrose: Doors, mostly. I'm afraid I disagree with you in the second chapter.
emeric(shock): With *me?* Where? Give me the pen!
> Ambrose gives him the pen. Emeric looks at it for a while.
emeric(glad): No. You talk, and I'll write it down. It's about time that I learned how to do that.
`,
  'ambrose+linnet:1': `
bg L green dusk
song home
left linnet
right ambrose
linnet: You there, Ink. Hold this bandage. Tighter.
ambrose: My name is Ambrose Pell, Sister.
linnet: I know. I've got forty people to look after. I call them by what's wrong with them.
ambrose: There's nothing wrong with ink.
linnet: You've got it in your eye. Hold still.
`,
  'ambrose+linnet:2': `
bg L green night
song home
left ambrose
right linnet
linnet: What's this list?
ambrose: Everybody you've patched up since I came along, with their names. I thought that you might like to have it.
linnet: There are sixty-two of them?
ambrose: Sixty-three. You left somebody out. You burned your own hand on Thursday.
linnet(sad): I don't forget their names, you know. I don't ask. Because if one of them doesn't get up again, then I'd have a name left over.
ambrose: I could keep them for you, Sister. I remember every name anyway. I've got the room.
linnet: ...Doesn't it get heavy?
ambrose: Yes. But it's never empty.
`,
  'ambrose+linnet:3': `
bg L green dusk
song home
left linnet
right ambrose
linnet: Wilkin. He has a broken collarbone and a dog named Bishop.
ambrose(shock): You asked him?
linnet: I asked him. Write it down, quickly, before I change my mind.
ambrose: I don't think that I have to. You'll remember the dog.
linnet: ...I will. I'll remember that dog until I'm eighty. This is all your fault.
ambrose(glad): Yes, Sister.
linnet(glad): Now sit down, Ambrose, and show me that eye.
`,
  'ambrose+tolly:1': `
bg L green night
song home
left tolly
right ambrose
tolly: Do you still wake up standing?
ambrose: Yes. You too?
tolly: Every couple of nights. I'm by the tent flap, and I've got my boots on, and I don't know who put them there.
ambrose: Which side of the tent?
tolly: Inside.
ambrose: I'm always outside. ...So if you're inside and I'm outside, one of us could wake the other one up.
tolly(glad): Or we could just leave the flap open.
`,
  'ambrose+tolly:2': `
bg L green dusk
song home
left ambrose
right tolly
tolly: You're good with letters. Can you show me how to write my name? I mean so that it looks like something.
ambrose: How do you write it now?
tolly: Fast, so nobody looks at it.
> Ambrose writes it down for him. Tolly tries it eleven times, with his tongue between his teeth.
ambrose: The second L has to be as tall as the first one. People always run out of courage there.
tolly: When they put me on their list, somebody else wrote it. He never even asked how you spell it.
ambrose: How *do* you spell it?
tolly(glad): Like this. ...Just like this. Look, that's me!
`,
  'ambrose+tolly:3': `
bg L green night
song home
left tolly
right ambrose
tolly: Can I tell you something bad? Sometimes I miss it. When you're... when they've got you, you're not afraid of anything.
ambrose: I miss it, too. In the mornings, mostly. It was so quiet.
tolly(shock): I thought I was the only one!
ambrose: I made a list of everything else that was quiet. Would you like to hear it?
ambrose: Soup. Being wrong about something. Somebody saying my name because they want something from me.
tolly: ...
tolly: Ambrose. Pass the bread, will you?
ambrose(glad): There. Do you see?
tolly(glad): Yeah. ...I'd still like the bread, though.
`,
  'lucan+ottilie:1': `
bg L green dusk
song home
left ottilie
right lucan
ottilie: Ferrers. Your father owed me a horse.
lucan(shock): I didn't know that. You'll have one, Dame Ottilie. As soon as I have one myself.
ottilie: He owed it to me for thirty years. I don't want the horse. I wanted to see what you'd say.
lucan: And what did I say?
ottilie: You said "as soon as". He always said "of course". I like yours better.
`,
  'lucan+ottilie:2': `
bg L green night
song home
left lucan
right ottilie
lucan: How does one know what a thing will cost before one does it?
ottilie: One doesn't. One asks who is going to pay for it, and then one goes and looks at them.
lucan: At their faces?
ottilie: At their shoes. A face will tell you that it's fine.
lucan: And if I'm the one who pays?
ottilie: Then you're allowed to be brave. But find out first whether you really are the only one.
ottilie: We never are, boy. Somebody always has to do our washing afterwards.
`,
  'lucan+ottilie:3': `
bg L green dusk
song home
left ottilie
right lucan
ottilie: What's this?
lucan: One horse, brown, to be picked up at Ferrers. I've signed it.
ottilie: I told you that I didn't want it.
lucan: I know. But it's the oldest thing on my father's list, and I'd so like to cross something off.
ottilie: You look just like him when you're being stubborn.
lucan(shock): Everybody always says I look like my mother.
ottilie(glad): Only when you're quiet. ...Very well. I'll come for it in person, and I'll stay for supper. You'd better have cake.
lucan(glad): I'll put it on the list.
`,
  'garrick+ottilie:1': `
bg L green dusk
song home
left ottilie
right garrick
ottilie: You've grown old, Thorne.
garrick: So have you, Dame Ottilie.
ottilie: I've always been old. It saves time.
garrick: The last time that we sat at one table, you threw a chair at me.
ottilie: It was a stool, and you'd said the word "glorious".
garrick: I have never said it since.
ottilie(glad): Then it was worth the stool.
`,
  'garrick+ottilie:2': `
bg L green night
song home
left garrick
right ottilie
garrick: I met your younger son once. It was on the road to Harrow Field. I never told you, because I didn't know how to begin.
ottilie: ...Begin in the middle.
garrick: He gave me half of his bread. It had onions in it.
ottilie(sad): Nicol hated onions.
garrick: I thought as much. He was very generous with them. ...He was out of step, too, the whole way up the hill.
ottilie(glad): He was! He always was! He walked like a duck!
ottilie(sad): Twelve years, and nearly everybody only tells me how brave he was. As if I hadn't known that. Tell me the rest. Tell me about the bread.
`,
  'garrick+ottilie:3': `
bg L green dusk
song home
left ottilie
right garrick
ottilie: What will you do when nobody needs you at a gate any more?
garrick: I don't know. I've had a horse and a tent for thirty-six years. I have never owned a window.
ottilie: I've got forty of them. One is in a room that nobody has slept in for a while. It sticks.
garrick(shock): Dame Ottilie. Is that...
ottilie: I'm not proposing to you, Thorne. I'm telling you that I've got a window that sticks.
garrick: ...I could have a look at it.
ottilie(glad): Bring your own bread. I'll do the onions.
`,
  'ottilie+percival:1': `
bg L green dusk
song home
left percival
right ottilie
percival(glad): Dame Ottilie! You came to my tourney once! You went home after the first round!
ottilie: You'd lost the first round, and then they gave you the cup.
percival(sad): ...You noticed that?
ottilie: Everybody noticed, boy. I was only the one who left.
percival(glad): But that's wonderful! All these years I thought that nobody had noticed!
`,
  'ottilie+percival:2': `
bg L green dusk
song home
left ottilie
right percival
ottilie: You drop your left hand because you want to wave with it.
percival(shock): I do! I like to see whether everybody is having a good time.
ottilie: Nobody out here is having a good time. There are people who'd like to hit you, and people who'd hate to see it. Look at the second kind.
percival: And then the hand stays up?
ottilie: Try it.
> He tries it. He looks over at the campfire, where they are arguing about the last potato. The hand stays up.
percival(glad): Oh! ...Oh, that's much better than waving.
`,
  'ottilie+percival:3': `
bg L green night
song home
left percival
right ottilie
percival: This is the cup. The one from back then. I'd like to give it to whoever really won it. Do you remember who that was?
ottilie: A butcher from Lower Fenwick. I rode home with him, and I asked him why he'd let you win.
percival: What did he say?
ottilie: That he had four children, and that you owned the field.
percival(sad): ...How far is Lower Fenwick?
ottilie: Two days. I'll come along, as soon as we can get away. I'd like to see his face.
percival: Do you think he'll fight me again? For real?
ottilie(glad): I think that he's been waiting for you to ask.
`,
  'corbin+percival:1': `
bg L green dusk
song home
left corbin
right percival
corbin: Sir Percival! Is it true that you've got eleven swords?
percival(glad): Twelve! One is for soup. ...It's more of a ladle, really, but it has a very fine hilt.
corbin(shock): I want one.
percival: You shall have it! I've got a spare ladle!
corbin(glad): This is the best day of my life.
`,
  'corbin+percival:2': `
bg L green night
song home
left percival
right corbin
percival: You ride at them as if there were a prize for the first one there. I used to do that, too.
corbin: And? Did you get there first?
percival: Always! They made room for me. I found out later that they'd been told to.
corbin: Out here nobody makes room.
percival(sad): No. I was frightened to death today, Corbin. I'd never been frightened before. Nobody had ever told me what it's for.
corbin: What's it for?
percival: I believe that it's for looking behind you, to see who's there.
corbin: ...I've been told that for years. It took a lot fewer words.
`,
  'corbin+percival:3': `
bg L green dusk
song home
left corbin
right percival
corbin: I've got an idea. One of these days we'll have a tourney. A real one. Nobody lets anybody win.
percival(glad): With a rule on every sign!
corbin: Rule one: whoever gets there first has to wait for the others.
percival(shock): That's a terrible rule for a race!
corbin(glad): I know. I've been trying it out, and it's really hard. That's why it's a good one.
percival: And the prize?
corbin: ...The ladle?
> They shake hands on it. The ladle is kept in a velvet box from then on.
`,
  'hob+percival:1': `
bg L green dusk
song home
left hob
right percival
hob: Excuse me, sir. I have to count you.
percival(glad): Count away! What do I have to do?
hob: Nothing. You only have to be there.
percival: Is that all? And I'm worth a whole number?
hob: Everybody is, sir. The horses are separate.
percival: You know, I believe that's the nicest thing that anybody has said to me in a month.
`,
  'hob+percival:2': `
bg L green night
song home
left percival
right hob
percival: What did you do before all this, Hob?
hob: Candles. My father makes them. We used to send four boxes up to Fairlawn every winter.
percival(glad): The yellow ones! They smell of honey! Those are *yours?*
hob: I did the wicks.
percival: I've read all my books by those. I must have looked at your wicks a thousand times, and I never thought that they were by somebody.
hob: ...I never thought they were for somebody. We only had the address.
`,
  'hob+percival:3': `
bg L green night
song home
left hob
right percival
percival(sad): Hob. When you've counted, and the number is right... what do you do then?
hob: Then I go to sleep.
percival: I've been lying awake. I've never had people before. I had guests. One doesn't count guests. They go home.
hob: You can do the left side of the camp, if you like. I'll do the right. Then we tell each other.
> They go around the camp. It takes Percival a long time, because he wishes everybody a good night.
percival(glad): All there!
hob(glad): All there. ...You forgot one, sir.
percival(shock): Who?
hob: You.
`,
  'garrick+tamsin:3': `
bg L green night
song home
left tamsin
right garrick
tamsin: You're holding the pole wrong.
garrick(shock): I have carried that pole for twenty years.
tamsin: And it always leans to the left. I've been meaning to say it since I was six.
garrick: That is the shoulder that your mother used to tap when she wanted me to stop. I suppose I left room for her hand.
tamsin: ...
> She stands on his left side and taps the shoulder, once.
garrick: Yes, my lady?
tamsin(glad): Nothing. I just wanted to see if it still works.
garrick(glad): It does. ...It does.
`,
  'garrick+magnus:2': `
bg L green night
song home
left garrick
right magnus
garrick: You sing on the water. I have often heard it. Who is it for?
magnus: It's so that the other boats can hear where I am.
garrick: There were no other boats today.
magnus(sad): No. There haven't been for a good while. I still leave a bit of room after every verse, in case she comes in.
garrick: I still ride on the right. Lady Rosamund liked to have the left side free.
magnus: Yours was a lady with a banner, and mine sold eels.
garrick: I don't believe that it makes a difference.
magnus: It doesn't. But the eels were very good.
`,
  'garrick+magnus:3': `
bg L green dusk
song home
left magnus
right garrick
magnus: Here. I've cut you a stick.
garrick: I don't need a stick.
magnus: Neither do I. I've cut myself one, too. Now we're two gentlemen out for a walk.
garrick: ...It is a good stick.
magnus: You lean on it a little on the way up, and on the way down you hit things with it.
garrick(glad): What kind of things?
magnus(glad): Thistles, mostly. At our age you should choose your enemies.
> They are gone for an hour. There isn't a thistle left between the camp and the road.
`,
};
