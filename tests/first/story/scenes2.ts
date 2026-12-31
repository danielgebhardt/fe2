/** Scenes from chapter 10 on and the side battles that open there (SPOILERS), in the language of script.ts. */
/** After chapter 13: something only those can say who had left and came back. Rhosyn goes with them only if nobody of the first three is there to lead them (`parts` in `route.ts`), and any of them may have fallen since. */
const home13 = (back: string, none = '') => {
  const say = (who: string) => back.trim().replaceAll('WHO', who),
    six = 'corbin|magnus|signe|wystan|wren|ysmay';
  return `if saw:c13:went:rhosyn\n${say('wystan|wren|ysmay|rhosyn')}\nelse\nif ${six}\n${say(six)}\nelse\n${none.trim()}\nfi\nfi`;
};
export const LATER_SCENES: Record<string, string> = {
  c10a: `
bg : green morning
song road
> Four days on small roads. Nobody else uses them now. Edda's left boot has a hole in it, and Tamsin is sitting on the grass with one of her own in her lap.
left edda
right tamsin
edda: What are you doing with your mouth?
tamsin: Whistling.
edda: That isn't whistling. That's a kettle somebody forgot.
tamsin(glad): That's how my father did it! He couldn't whistle at all. He only ever tried when he was lacing his boots.
tamsin: Every morning, on the bottom stair. It was always the same tune, and it never once turned into one.
edda: What was it supposed to be?
tamsin(sad): I never asked. I thought there'd be time.
edda: ...
edda(glad): Do it again. Your laces are crooked, too.
black
bg ~ green dusk
song night
> Stillwater. The lake is black and flat. On the shore stand the tents of the Royal College, and a stair leads down into the ground.
left emeric
right lucan
emeric: They built a dam around the old door, and pumps. In April I asked them for a lantern and two days.
lucan: There's a lamp in the big tent, and nobody is in it.
emeric: That's Provost Kerr's tent. She runs the college. She wouldn't leave a lamp burning. She charges students for the oil.
left tamsin
> On the desk lies an account book, very tidy. Every line has a date.
tamsin: "Thirtieth of May. The doctor gives the regent until about the first snow. Nobody is to know that he is dying."
right emeric
emeric(shock): The regent is *dying*?
tamsin: "Sixth of June. By order of the regent, everybody of fifteen and over is to be called up and sworn." That's the next line.
emeric: One week later.
tamsin: Why would somebody who's dying need more soldiers?
> Between the pages lies a letter. Emeric picks it up, and then he doesn't read it. He only looks at it.
> Under it is a loose sheet, written in a hurry. It is a copy of something, and it stops in the middle of a line.
emeric(shock): That's from a wall! She found writing down there, and she never told anybody. This sheet I *am* keeping.
> He folds it into his coat, and puts the account book under his arm.
tamsin: And the letter? What is it?
emeric(sad): It's the letter that threw me out. They always have a student write them. It's very neat. Look at the tails on the letters.
tamsin: You know who wrote it.
emeric(sad): ...Ambrose. He copied out all my lectures. I used to tell him that he could be a little less careful.
black
`,
  c10b: `
tamsin: It's so dark. I can't even see the end of the stair.
edda: Hold up the torch. ...Tamsin. There are people sitting over there.
tamsin: Hello?
edda: They've got moss on them.
tamsin(sad): The king's army. Emeric said they never left. I thought that was just how people say it.
edda: Somebody has lit a fire in there, and it can't have been one of these soldiers. It must be Provost Kerr.
edda: She can see us, and we can't see her. Let's stay close to the fires, where it's light.
`,
  c10w: `
> Behind the chair the whole wall is covered with writing. It isn't neat. The letters get smaller toward the bottom, where somebody ran out of wall.
tamsin: "I am Hale. I was his daughter, and I never swore." That's the king's daughter. She wrote this herself.
tamsin: "He was afraid, that was all. When he was dying, he held on to the cloth, and he said: Stay with me."
tamsin(shock): "And they sat down. All of them, where they stood. I went from one to the next for nine days, and I called them, and nobody got up."
> She reads the next line twice.
tamsin: "The last word it heard, it keeps. And made whole, it will say it again."
tamsin: The banner will say it again? Say *what* again?
tamsin: "It will be the same for everybody who swears on this cloth. On the day its bearer dies, they will sit down as well."
tamsin(shock): But the regent is dying. If he dies, then all of the Sworn... all of them die, too.
tamsin: "I got back only Wat the groom, because I called him by his name and gave him what was..." The stone is broken there.
> She has to put her hand on the wall before she can read on.
tamsin: "I have cut out the middle. That is the place where it can be undone."
tamsin: "Put the loose end back, with nobody's ribbon on it. Four at the corners who are bound by nothing. Then pull. I have nobody left to..."
tamsin: And then there's no more wall.
sfx door
> Far below something gives way. The dead in the first row have water around their feet.
`,
  c10c: `
bg i tomb tomb
song tomb
> The last of the company climbs into the gray light. Behind them the water comes up the gallery, without any hurry.
left emeric
right edda
emeric(shock): The account book! I put it down on the ledge, to hold the torch! It's got both the dates in it, and nobody will believe us without them!
edda: I see it. It's twenty steps.
left tamsin
tamsin: Edda, no.
edda(glad): I'm fast.
> She runs. Then there is a sound like a big door, and at the end of the gallery the whole wall leans in.
tamsin(shock): *Stop!*
black
bg i tomb tomb
> Edda stops.
> She stops in the middle of a step, with one foot in the air. Where she would have been, a block as big as a cart falls into the water.
left eddatin
> She doesn't look at it. She doesn't look at anything. For one breath her eyes shine like tin.
right tamsin
tamsin(shock): ...Edda?
left edda
edda(shock): ...
edda(shock): I didn't stop.
tamsin: You're all right. You're all right.
edda(shock): Tamsin. *I* didn't stop.
black
bg ~ green night
song grief
> On the shore everybody is wringing out their socks. Emeric has a pencil ready.
left emeric
right tamsin
emeric: What did it say? All of it, please, from the beginning.
tamsin: When the first king died, everybody who had sworn on his banner sat down, and never got up again.
tamsin: And it says it will be the same every time. Whoever holds the First Banner takes all of them along when he dies.
emeric(shock): But the regent only has until the first snow...
left lucan
lucan(shock): There are forty thousand of them.
tamsin(sad): When he dies, all of them die.
lucan: So that's why he needs the strip from your banner. He must think that they'll live if the First Banner is whole again.
> Emeric writes down every word. When she gets to the nine days, his pencil stops for a moment.
tamsin: There was more. The strip is the place where it can be undone. And there was something about a groom, but it was broken off.
tamsin: And then a part about corners, and a loose end. I didn't understand it, but I can say it to you word for word.
> She does, and he writes it down, and looks at it, and shakes his head.
left emeric
emeric: Was that everything?
> Tamsin looks across the fire. Edda is looking back.
tamsin: ...Yes. That was everything.
black
bg ~ green night
> Later, down by the water.
left edda
right tamsin
tamsin(sad): I'm so sorry. I only wanted you to...
edda: Don't tell me you're sorry. Tell me you won't.
tamsin(sad): I don't know how I did it. I was afraid, and it just...
edda: I heard you. I wanted to keep running, and my legs belonged to somebody else. I could feel my own hair ribbon, up there on your banner. It was *warm*.
tamsin(sad): The strip. It's a piece of the First Banner. So it can do what the First Banner does.
edda: And I've got a ribbon tied to it.
edda: You saved my life. I know that. I'd be under that rock. It's still the worst thing that ever happened to me.
tamsin(sad): ...
edda: Everybody in that camp has a ribbon on it. You could do it to any of them. Tell the others. Or I will.
tamsin: Tomorrow.
edda: Tomorrow.
black
`,
  c12a: `
bg : green day
song road
> South again, to the river. Tamsin still hasn't told the others what her banner did to Edda in the tomb.
> There used to be a bridge here. Somebody has taken it apart and stacked the planks beside the road, sorted by length.
left lucan
right tamsin
lucan: That's Hollis Trent's work. He's General Crane's second. He never burns a bridge. He puts it away tidily, so that he can use it later.
tamsin: Is he here?
lucan: No, Trent never stays. But his two sergeants will be guarding the ford, a mile down the river. There's a gate on either side of it.
left edda
edda: Then we don't go to the ford. There's a ferry, look. It's a raft and a rope, and nobody's guarding it because nobody's stupid enough to use it.
> The rope goes over at noon. By three o'clock half of the company stands on the far side, wet to the knees and very pleased with itself.
> Then the wind gets up. For the last trip somebody has to stand in the river with the rope, and let go of it at exactly the right moment.
left wystan|hob|lucan
right tamsin
wystan|hob|lucan: I've got the rope! Tell me when to let go!
> The river pulls. The rope is as tight as a string on a fiddle. Everybody looks at Tamsin.
> She only has to shout "Now!" She has shouted things like that a thousand times.
tamsin(shock): ...
> She looks at her banner. Everybody's ribbon hangs there. The last time she shouted a word because she was afraid, it took hold of Edda's legs.
wystan|hob|lucan(shock): Tamsin? *Now?*
tamsin(shock): I can't...
sfx hit
shake
black
bg ~ green day
song grief
> Tamsin is silent for two breaths, or three. That is too long. The rope tears, and throws the man who was holding it against the post.
if perpetua
left perpetua
right tamsin
perpetua: He's breathing. He hit his head, and the rope has taken most of the skin off his hands. He'll live, but he won't be holding a weapon today.
else
left linnet
right tamsin
linnet: He's breathing. He hit his head, and the rope has torn his hands open.
linnet: He'll live. But he can't hold a weapon, and he mustn't try to be brave.
fi
tamsin(sad): He asked me when to let go. He looked right at me, and I didn't say a word.
left edda
edda(shut): I saw it. And I know why you didn't.
sfx charge
left rhosyn
rhosyn: That horn was one of Trent's. Half of us are over there and half of us are here, and the raft is on its way to the sea.
tamsin: Then we go to the ford after all, both halves of us, one on each side of the river.
rhosyn: We have to. We can only move him on a cart, and the ford is the only place where a cart can get across.
black
`,
  c12b: `
edda(shock): Tamsin! Can you hear me?
tamsin: Barely!
edda: There's a gate in the way over here!
tamsin: There's one here, too! And there's a lever! I can't see what it's for!
edda: ...Pull it, and I'll tell you!
tamsin: Rhosyn says that the two sergeants at the ford have never been apart in twenty years!
edda: Then whoever is left alone will be furious! Let's bring them both down at about the same time! It's only *polite!*
tamsin: But not too fast! If both sides run ahead, nobody can help anybody! One side goes, and the other one holds!
`,
  c12c: `
bg ~ green dusk
song grief
> The cart goes over the ford at sunset. The water comes up to the axles, and everybody walks beside it with one hand on the boards.
left wystan|hob|lucan
right tamsin
tamsin(sad): You asked me when to let go of the rope, and I didn't say anything.
wystan|hob|lucan: It's all right. I should have let go by myself.
tamsin: No. You should have been able to rely on me.
wystan|hob|lucan(sad): ...What happened? You always know what to say.
> Tamsin tries to answer. Edda puts down the bucket that she is carrying.
black
bg L green night
song grief
> They've made camp above the river. Nobody has started to sing. They all sit there and wait for something, without knowing what.
left edda
right tamsin
edda: I said that I would tell them if you didn't.
tamsin(sad): I know.
edda: I'm not doing it to hurt you.
tamsin: I know that, too.
> So Edda stands up and tells them what happened in the king's tomb. She was running, and Tamsin shouted "Stop!", and Edda's legs obeyed.
left edda
right lucan
edda: I didn't decide to stop. That's what I need you all to understand. Tamsin was frightened for me, and my legs weren't mine any more.
lucan(shock): Because your ribbon is on her banner.
edda: Yes. There's a strip of the First Banner in it. It can do to us what the regent's banner does to the Sworn.
edda: It always could. It only needed enough of our ribbons.
if signe
left signe
signe(angry): I tell *everybody* that you can't keep a secret. I say it's why we like you. How long have you known?
right tamsin
tamsin: Since the tomb.
signe: That's *weeks*.
tamsin(sad): Yes.
fi
right tamsin
tamsin: Today at the raft I was afraid that it would happen again if I shouted. So I said nothing, and that was worse.
tamsin: I don't know any more what I'm allowed to say to you.
if corbin
left corbin
> Corbin gets up. He walks over to the pole, and for once he doesn't hurry.
corbin: The red ribbon's mine. I tied it on from the saddle, so it's a rotten knot.
corbin: I'm not angry. I want that written down somewhere. I left home because my father only had to look at me and I'd sit. Never again, I said.
corbin(sad): So I'm taking my ribbon off. I'd like to know which of my good ideas were really mine.
else
if magnus
left magnus
> Magnus gets up. He walks over to the pole and looks for his knot. It's a sailor's knot, and the best one on there.
magnus: I've had captains. Good ones and bad ones. I could always get off at the next port.
magnus(sad): So I'm taking my ribbon off, lass. I'd like to stand on a quay for a bit, just to see if I can.
else
if signe
> Signe walks over to the pole. She has already got her gloves off.
signe(sad): Butter goes where I point him. I've never once asked him what he thinks about it.
signe(sad): I'm taking my ribbon off, and I'm going to think about that somewhere else.
else
left rhosyn
> Rhosyn walks over to the pole. Everybody makes room for her.
rhosyn(sad): I left my own wing so that nobody could hold me with an oath. I can't let another banner do it. I'm taking my ribbon off. I'm sorry.
fi
fi
fi
> The ribbon hangs rather high. Tamsin looks at it for a moment. Then she pulls the pole out of the ground and tips it forward, so that it's easier to reach.
if corbin
corbin(shock): You could make me stay, couldn't you? With one word.
tamsin: I think so. Yes.
corbin: And you're holding the pole down for me.
tamsin(sad): Your ribbon's at a stupid height.
fi
> The knot comes undone. Then somebody else unties a ribbon, and then the next one does.
> It takes a long time, and Tamsin holds the pole still for all of them.
black
bg L green night
> Those who have taken their ribbons off leave the same night, on the road to the south. Nobody makes a speech.
if wystan
> The cart goes with them. The first town on that road has a surgeon in it. Wystan holds up one bandaged hand, and it isn't quite a wave.
fi
left nadira|linnet
right finch
finch: They're coming back, though. Aren't they? They took the good frying pan.
nadira|linnet: ...
finch(sad): People come back for a frying pan.
black
bg L green night
song home
> Later. The fire is much too big for those who are left. Then somebody begins to play, not very loudly, on the other side of it.
left jory
right edda
edda: Who are *you*?
jory: Jory. I was on your raft this afternoon. I'd paid for both ways.
edda: That song's forbidden. In Calloway you get a month for it.
jory: I got two. I wrote it.
right tamsin
jory: They said that my song made people cry in the street, and that it held up the traffic.
jory(sad): Now there are nine hundred Sworn marching down the West Road, and not one of them is humming. I couldn't bear it.
tamsin(sad): I'm not good company tonight.
jory: No. But it's quiet here, and you're all still awake. That's more of an audience than I've had since May.
> He plays it to the end. Nobody asks him to stop. Then Tamsin counts who is still there, and gets it right the first time.
black
`,
  c13a: `
bg , green morning
song home
> Two days later. Those who took their ribbons off are still gone.
> The others have camped on a hill with sheep on it, and for the first time in a week somebody has made a real breakfast.
left finch
right linnet
finch: Nine. There are still nine ribbons on the banner. I've counted them twice.
linnet: One of those is the string that holds the banner to the pole, Finch.
finch: It's tied on. It counts.
if hob
left hob
right tamsin
> Hob has given his ribbon to Tolly. Now he has a new piece of wick in his hand. He has carried it around for days, in four different pockets.
hob: This is my new ribbon. It's from the last candle I made before I left home. It isn't a good one. It was leaning.
tamsin: Hob, you heard what my banner can do to people. You don't have to tie anything to it.
hob: I know I don't. That's what took me so long. I wanted to be sure that it was me who wanted to.
fi
if nadira
left nadira
right tamsin
> Nadira finishes her egg. She folds her napkin. Then she takes a sheet of paper out of her sleeve, rolls it up tightly, and gets to her feet.
nadira: I said that I would not tie anything to that flag.
tamsin: I remember.
nadira: This is the last page of my contract. "Either side may leave after breakfast."
> She ties it to the pole with a piece of yellow thread. She takes her time, and she pulls the knot tight.
tamsin(shock): But that's the page with the way out on it. You need that one.
nadira: No. *You* need it. When you are frightened for us, you will have this page in front of your nose. It says that any of us may leave.
nadira(glad): And it is after breakfast, and here I am. Read it often.
else
left edda
right tamsin
> Edda gets up. She unties her own hair ribbon from the pole, and Tamsin stops breathing.
edda: Don't look like that. My ribbon was too low. I tied it on in a hurry.
> She ties it on again, a little farther up.
edda: The first time, I didn't know what your banner could do to me. Now I know, and I'm tying my ribbon on anyway.
edda: I want you to know the difference.
tamsin(sad): I do.
fi
sfx growl
song foe
> Below the hill, all the sheep turn their heads at the same time.
left lucan
right rhosyn|perpetua
lucan: Dogs. That's a hunting pack.
rhosyn|perpetua: Then it's Brannoc. He finds people who have run away from the levy. He's never brought back an empty rope.
left lucan
right tamsin
lucan: They say he doesn't look for footprints at all. His dogs want somebody who's bleeding, and then they don't care about anybody else.
tamsin: Can we get off this hill before they're here?
lucan: No. But it's a good hill.
black
`,
  c13b: `
edda: He's all the way down there by the road, and he isn't even running.
tamsin: Everybody stays close. Nobody goes into those trees alone. ...I mean, I'd be glad if nobody did.
edda: You can say it like an order. I'll tell you if I mind.
tamsin: Stay together!
edda: I don't mind.
`,
  c13r: `
if corbin|magnus|signe|rhosyn|wystan|wren|ysmay
> Somebody is singing on the south road. It is loud, and it is terrible.
tamsin(shock): That's the one about the goose. I know who that is!
corbin|magnus|signe|rhosyn|wystan|wren|ysmay(glad): "...and the goose said NO, sir, the goose said NO!" Good morning! Are we late?
tamsin(shock): You came *back*?
corbin|magnus|signe|rhosyn|wystan|wren|ysmay: We got as far as the first inn. We had a very bad stew, and nobody said a word, and then we all looked at the door.
corbin|magnus|signe|rhosyn|wystan|wren|ysmay: Nobody told us to come back. That was the nice part.
tamsin: Come up here! Quickly! It's safer on the hill!
corbin|magnus|signe|rhosyn|wystan|wren|ysmay: No!
tamsin(shock): ...What?
corbin|magnus|signe|rhosyn|wystan|wren|ysmay: The hunters have all got their backs to us! We can get at them from down here!
> Tamsin wants to order them up the hill, and everybody can see it. She holds on to the pole with both hands.
tamsin(shut): ...
tamsin(sad): I hate it! It's a good idea! Go on!
if edda|finch|linnet|lucan|emeric
edda|finch|linnet|lucan|emeric: Then I'm going down to the edge, so that they aren't alone down there.
tamsin(shock): No! *You* stay up here with...
> One ribbon lifts on the pole, and there is no wind. Whoever it belongs to has stopped in the middle of a step.
edda|finch|linnet|lucan|emeric(shock): Tamsin. You're holding me. I said I'm going.
> It is very quiet. Tamsin is more afraid than she was a moment ago. She breathes out, and the ribbon hangs down again.
tamsin(sad): ...You said so. I heard you. Go.
else
> The ribbons that are left on the pole lift a little, and there is no wind. Tamsin sees it. She breathes out, and they hang down again.
tamsin(sad): ...No. I'm not going to order anybody up here.
fi
fi
`,
  c13c: `
bg , green gold
song home
> The hunters have gone, and so have most of the dogs. One of them has stayed. It is lying on Finch's feet and pretending that it lives here.
left edda
right tamsin
if saw:back
edda: You turned quite white up there.
tamsin: They were down on the *road*, Edda, with nothing behind them. I'd have given anything to have them up here with me.
edda: And you didn't order them to come.
tamsin: No. I had the word ready, and I didn't say it. I've never done anything so awful that was right.
else
edda: You keep looking at the road.
tamsin(sad): I thought I heard somebody singing.
fi
black
bg , green dusk
song home
> In the evening everybody sits around one fire. It takes a while to find room for them all.
right tamsin
tamsin: I'm going to tell you everything now. All of it, from the wall in the tomb onwards. It's going to take some time, and some of it is about me.
> She tells them. When the first king died, everybody who had sworn on his banner died with him. The regent holds that banner now, and he is dying.
> When he does, forty thousand Sworn will die, too. The doctor gives him until the first snow.
> And she tells them about the strip of the First Banner in her own banner. It made Edda stop, and it felt easy.
left perpetua|linnet
perpetua|linnet: Thank you. That can't have been a nice secret to carry around.
left lucan
lucan: Until the first snow. ...That's not even three months.
tamsin: I don't know yet how we can save them. I only know we can't do it with an order.
${home13(`
left WHO
WHO: All right. Give me that pole for a moment.
> Tamsin tips the pole forward again. This time the ribbon goes back on.
WHO: I've tied it with a bow, see? No knot. One pull and it's off. I'd like everybody's ribbon to be like that.
`)}
left finch
finch: Mine's got a knot, and I'm *keeping* the knot. If I ever want to leave, I'll cut it. I've got a knife.
black
bg , green dusk
song keep
> Lucan has been looking at the banner for some time.
left lucan
right tamsin
lucan: You know you aren't a banneret at all, don't you? By law, I mean. That flag has tails. It's a knight's flag.
tamsin: Garrick just put it into my hand.
lucan: A king has to cut the tails off with his sword, in front of an army. Then the flag is square, and you're a banneret, and you may lead people under it.
left edda
edda: We haven't got a king.
lucan: No. I've been trying to remember whether it really says "king". I think it says, "by those with the right to give it."
> There is a silence. Then Edda goes and gets the scissors that she cuts everybody's hair with.
left emeric
emeric: Wait! Let me look. ...The tails are ordinary linen. The strip of the First Banner is up here. You can cut *there*, and there.
> So they do it. Everybody holds the cloth by the edge, all the way around, and Edda cuts. It isn't very straight.
left edda
right tamsin
edda: There. Now you're a banneret, and *we* made you one. No court, and nobody's sword.
tamsin(sad): I can't promise you that I'll never be afraid again. I'm afraid of something every morning before I've got my boots on.
tamsin: But I can promise you this. Anybody can say no to me, in the middle of a battle or at breakfast, and I'll live with it.
${home13(
  `
left WHO
WHO(glad): We know. We've just tried it out!
`,
  `
left finch
finch(glad): I do that *all* the time.
`,
)}
> Everybody laughs, and Tamsin laughs longest. Then she has to go and look at the sheep for a while.
${home13(
  `
left WHO
right tamsin
WHO: Oh, and there's a horse. He was standing behind that inn. He bites, and nobody could ride him, so they gave him to us. He's white.
tamsin(shock): For me?
WHO: Well, a banneret *rides*. You don't have to take him.
`,
  `
left finch
right tamsin
finch: There's a white horse down on the road, all by himself. He's got a rope from some inn around his neck, and he bites.
tamsin(shock): Whose is he?
finch: Nobody's, now. A banneret *rides*, you know. You don't have to take him.
`,
)}
tamsin(glad): No. I don't, do I?
> She takes him. He bites her twice, and after that they get along.
black
`,
  // ================================================================ on the side
  s8a: `
bg i keep hall
song road
> Penny Cross. At the crossroads stands a long house with a sign over the door: "Blades for hire. Ask inside. Wipe your boots."
left orrin
right tamsin
orrin: Good day! Do you need a caravan guarded, a wedding, or a bridge?
if nadira
left nadira
right orrin
nadira: A man. He is tall, he has a yellow sash, and he laughs too much. I saw him through the window.
orrin: That'll be Idris Sool. He came two weeks ago without a coin in his pocket. He's looking for his sister.
nadira(shut): She has been found.
orrin: Then I'm happy for him! But he's signed on here. We gave him a bed and a pair of boots, and he gave us his name.
nadira: Show me the contract.
> She reads it standing up. She reads the first page twice, and the second page twice. Then she turns it over.
nadira(shock): "The house may keep him for as long as it pleases." This is on the *back*.
orrin: That's the last page. He didn't turn it over. They hardly ever do.
else
left orrin
right tamsin
tamsin: We only wanted to water the horses. Why is that man over there waving at us?
orrin: That's Idris Sool. He came two weeks ago without a coin in his pocket. He waves at everybody. He's looking for his sister.
tamsin(sad): ...Sool?
orrin: You know her? It won't help him much. He's signed on here for as long as the house pleases. It's on the last page. He didn't turn it over.
tamsin: Pomfret did that, too, with his guards. Is *everybody* doing it now?
fi
left orrin
right tamsin
tamsin: How does somebody get out of a contract like that?
orrin: By our house rule. The contract has three pages. You take them one by one, from whoever has got hold of the page.
tamsin: And the people who aren't holding a page?
orrin(glad): Don't bother with them! But we throw the contract around, and we throw well. It's this or cards, my dear, and nobody here can play cards.
black
`,
  s8b: `
orrin: The last page comes last! Blunt side for friends, sharp side for customers! Are you all ready?
edda: Which side do *we* get?
orrin: You haven't paid for anything yet, love!
tamsin: Look at who has the paper. We don't have to fight the rest of them.
idris: Good luck! I have to be against you! It's in the contract!
`,
  s8t: `
nadira: Idris.
idris(shock): *Nadira!* You are thin! You are holding your sword too low! I have come to bring you home!
nadira: You came two thousand miles, and you signed a paper without turning it over.
idris: It was a very short paper!
nadira: What did our grandmother say about the back of a page?
idris(sad): ...That it is where they keep the knife.
nadira: Stand behind me. You are on my side now.
idris: But I have given them my word until...
nadira: Idris. I am going to get your word back. Hold this egg.
idris(glad): You brought an *egg*?
`,
  s8u: `
tamsin: Are you Idris Sool? Would you mind not hitting me?
idris: I would like that! But I have signed something, and I think there was more of it than I saw.
tamsin: We're getting it back for you. You could help us, if you want to. You don't have to.
idris: Why would you do this for me? You don't know me.
tamsin: No. But I know the name Sool. I'll tell you what I know about your sister afterwards. All of it.
idris(shock): You have *met* her?
> He steps over a bench and stands beside her. Three of his friends in the hall clap politely.
`,
  s8c: `
bg i keep hall
song home
> Mistress Orrin smooths out the paper on a table. It has two boot marks on it and a bite. Then she tears it across.
left orrin
right tamsin
orrin: That's that. There's soup, if anybody can still chew. You'd be surprised how often we lose, and what it does for business.
tamsin: Would you take that last page out? Out of all your contracts?
orrin: Then anybody could leave.
tamsin: And whoever stays would want to be here.
orrin: ...I'd have to buy better boots for them. Hm. I'll think about it. Eat your soup.
if saw:fell:idris
> Next to her Idris Sool holds a cold spoon to the bump on his head. He has asked twice if the spoon is in the contract.
fi
if idris|new:idris|saw:fell:idris
if nadira
black
bg i keep hall
left idris
right nadira
idris: Mother cries on every feast day. Your room is as you left it. I have saved up for two horses.
nadira: You have no horses.
idris: I had them until Tuesday. Come home, Nadira. You have sent enough money. The roof is paid for. It has been paid for since the spring.
nadira(shock): ...Since the spring?
idris: I wrote it down. Every coin. We don't need you to be here any more.
> Nadira doesn't say anything for some time. She looks across the hall. Somebody over there is trying to eat soup with a fork.
nadira: I tied a page to that banner. It was the last page of my contract, the one that lets me go.
idris: Then you can't go?
nadira: I can go after any breakfast. ...I find that I want to see tomorrow's.
idris: Hm.
idris(glad): Then I will wait until you have finished your breakfast. How long can that take?
else
if new:nadira
black
bg i keep hall
left idris
right tamsin
idris: You know my sister's name. I saw it in your face.
tamsin: I met her in the spring. She was guarding a cellar for a man who didn't deserve her. We were on different sides of the door.
idris(shock): Is she well?
tamsin(sad): I don't know what became of her. I've got her contract. Somebody had left the last page of it lying on the floor.
idris: ...Then she has read it. That is good. That is very like her.
idris: I have a book here. I wrote down every coin that she sent us. I want to show her that the roof is paid for.
tamsin: Then come with us. We get around a lot, and we ask everybody for their name. You can leave whenever you like.
idris(glad): That is a good contract. She would say so, too.
else
if saw:heard:s8t
black
bg i keep hall
song grief
left idris
right tamsin
> Idris is still holding the egg.
tamsin(sad): Idris. I'm so sorry.
idris(sad): I talked to her for as long as it takes to cross a room. She told me that I sign things too fast.
idris: I never told her that the roof is paid for. I wrote down every coin that she sent us. The book is in my coat.
tamsin: Do you want me to take you to her?
idris: Yes. I will read it to her. And then I would like to stay for a while with people who knew her. Is that possible?
tamsin: For as long as you like. And not one day longer.
idris: That is a good contract. ...She would have turned it over first.
else
black
bg i keep hall
song grief
left idris
right tamsin
tamsin(sad): Idris. Your sister's name was Nadira.
idris: ..."Was"?
tamsin(sad): She guarded a cellar for a man who didn't deserve her. She told me she should have read the last page. She isn't alive any more. I'm sorry.
idris: ...
idris(sad): I have a book here. I wrote down every coin that she sent us. I wanted to show her that the roof is paid for.
tamsin: Do you want me to take you to her?
idris: Yes. And then I would like to stay for a while with somebody who knew her name. Is that possible?
tamsin: For as long as you like. And not one day longer.
idris: That is a good contract. ...She would have liked it.
fi
fi
fi
else
black
bg i keep hall
song grief
> Nobody eats the soup. Idris Sool had a book in his coat. He has written down every coin that his sister ever sent home.
if nadira
left nadira
right tamsin
nadira(sad): He came two thousand miles to tell me that the roof is paid for.
tamsin(sad): I'm so sorry.
nadira: He was not very good at contracts. He was good at everything else. ...I will write to our mother. I will use words this time.
else
left orrin
right tamsin
if new:nadira
tamsin(sad): He was looking for his sister. If I ever meet her again, this book is hers.
orrin: And until then?
tamsin: Until then I'll carry it. Somebody ought to know that the roof is paid for.
else
if saw:heard:s8t
tamsin(sad): He'd found her. They had one short talk, in the middle of all this, and she gave him an egg to hold.
orrin: And now both of them?
tamsin(sad): Both of them. I'd like to put the two names side by side somewhere. They should stay together.
else
tamsin(sad): He was looking for his sister. I knew her. I was going to tell him afterwards.
orrin: Then he never heard it?
tamsin(sad): No. I'd like to put the two names side by side somewhere. They should be together at least there.
fi
fi
fi
fi
black
`,
  s6a: `
bg mere marsh mist
song mist
> The Meres. The road ends here, and so does everything else.
> On a post hangs a paper: "Wanted, one witch. Ten gold. Signed, the mill, the bakery and the school."
left emeric
right tamsin
emeric: Ysmay Thrupp. I wrote to her once, from the college. She knows more about old oaths than anybody I ever read.
tamsin: What did she write back?
emeric: "Mind your own business." It was the best letter I got that year.
right tranter
left tamsin
tranter: You're here for the witch, too? There's a line. It's ten gold for all of us, so I'd rather you went home.
tamsin: What has she done?
tranter: Sells curses. Four coins each. My cousin had one put on her neighbor.
tamsin: And what happened to the neighbor?
tranter: Nothing! That's fraud, that is.
left emeric
emeric: You want to hang a woman because her curses *don't* work?
tranter: It's the principle.
> He walks off into the mist, and you can hear thirty boots go after him.
black
`,
  s6b: `
emeric: I can't see my own feet.
tamsin: Then neither can they. Stay close to the lights.
emeric: Everybody here says that the witch doesn't live here. They all point in the same direction while they say it.
`,
  s6t: `
emeric: Mistress Thrupp? Emeric Quill. I wrote to you.
ysmay: The one with the long sentences.
emeric: There are people with ropes behind me. I really think you should come with us.
ysmay: They come every other year, boy. They shout, they fall into the bog, I fish them out, and they buy a cream for their feet.
emeric(sad): This year they're being paid.
ysmay: ...By whom?
emeric: By the school.
ysmay(sad): I taught half of them to read.
ysmay: Hold this. And this. Don't open that one. No, not *that* one, either.
`,
  s6u: `
tamsin: Are you the witch?
ysmay: Do I look like a witch?
tamsin: ...A little.
ysmay: Good. It took me years. What do you want? Love is six coins, and revenge is four.
tamsin: I want you to come with us. There are people with ropes in the mist.
ysmay: That's a banner you've got there.
ysmay: It isn't an ordinary one, either. My cat just left the room.
tamsin(sad): I know. I don't like it much myself.
ysmay: Hm. That's the first sensible thing I ever heard anybody say about one. Let me get my coat.
`,
  s6c: `
bg mere marsh mist
song home
> The mist lifts a little. Eleven witch hunters are sitting in a bog up to their belts, and somebody is pulling them out one by one.
left ysmay
right tranter
ysmay: Other hand, Hodge. That one is the wrong hand. You were always bad at that.
tranter(sad): ...Thank you, Miss Thrupp.
ysmay: That'll be two coins for the foot cream.
left tamsin
right ysmay
tamsin: They wanted to *hang* you.
ysmay: They wanted ten gold. The rope was somebody else's idea. It nearly always is.
left emeric
emeric: Do any of your curses work?
ysmay: People come to me because they want to hurt somebody. I take four coins, I mumble a bit, and they go home and feel better.
ysmay: Nobody gets hurt. That's a very good curse, if you ask me.
emeric: But could you?
ysmay(sad): I've got one that does what it says. I've used it once in my life.
ysmay: He got exactly what he'd asked for. We don't write to each other.
right tamsin
left ysmay
tamsin: Why would you come with us?
ysmay: That oath of the regent's is a real curse, and he's putting it on the whole country. I've been selling fake ones for twenty years. I take it personally.
tamsin(glad): There's soup, too.
black
`,
  // ================================================================ Friends
  'emeric+ysmay:1': `
bg L green dusk
song home
left ysmay
right emeric
ysmay: You're standing in my light, boy.
emeric: I'm sorry! I only wanted to see how you do it. You've been stirring that for an hour, and it's... what is it?
ysmay: Soup.
emeric: You said a word over it.
ysmay: I said "onions." I'm out of onions.
emeric(sad): ...I wrote it down.
ysmay: Of course you did. Go and get me some onions, and you may write that down, too.
`,
  'emeric+ysmay:2': `
bg L green night
song home
left emeric
right ysmay
emeric: At the college they told us that a curse is a kind of oath. Somebody else swears it for you.
ysmay: That's not bad. Who said it?
emeric: I did. Nobody else thought it was good.
ysmay: And how do you get out of an oath that somebody else swore for you?
if won:c11
emeric: Somebody who knows you has to give up something for you. I've seen it, and I still can't say why it works.
else
emeric(sad): I don't know. That's what I've been looking for the whole time.
fi
ysmay: I had a woman once who thought she was cursed. For eleven years. I'd never laid a word on her. She'd heard it from a neighbor.
ysmay: I told her I had taken it off. She cried so hard that the cat came to look.
emeric: So you lied to her.
ysmay: I gave her four coins back. It's the only time I ever did. What do you think got her out of it?
emeric: ...That somebody bothered to come and get her?
ysmay: You can write that one down.
`,
  'emeric+ysmay:3': `
bg L green dusk
song home
left ysmay
right emeric
ysmay: You've got that look again. As if somebody had set your books on fire, and you'd brought the match.
emeric(sad): I did bring the match. I showed the regent where to dig. I was proud of it.
ysmay: I know. You tell everybody in the first ten minutes. It's like a bell on a cat.
emeric: I think people should know who they're talking to.
ysmay: Hm. The one time I did a real one, I was twenty-six. He'd begged me for it. There was somebody he wanted to forget, and it worked.
ysmay: I sat outside his window for a week after that. He was quite cheerful. I've never seen anything so awful.
emeric: What did you do afterwards?
ysmay: I made up my mind to be bad at it. I've worked very hard at that.
emeric(glad): You're the best bad witch I've ever read about.
ysmay(glad): And you're a clever boy who did one stupid thing. It isn't a whole person, that. It's one page.
`,
  'nadira+ysmay:1': `
bg L green dusk
song home
left nadira
right ysmay
nadira: You sell a thing that does not work.
ysmay: Four coins. Five if there's chanting.
nadira: Where I come from, one loses a hand for that.
ysmay: Did I ever tell anybody that it works? Read the sign.
nadira: "Curses. No refunds." ...It doesn't say that they work.
ysmay: It doesn't.
nadira(glad): I would like to see your other signs.
`,
  'nadira+ysmay:2': `
bg L green night
song home
left ysmay
right nadira
ysmay: Out with it. You've walked past my tent three times.
nadira: I am not here to buy. I am here for a price.
ysmay: On whom?
nadira: Nobody. I would like to know what it costs to be taken off a list.
if won:s8
nadira: My brother wrote down every coin I ever sent home. He thought I did it because I had to.
ysmay: And did you?
nadira(sad): ...In the first year.
if idris
ysmay: Then tell him so. He's sitting over there. That'll be two coins.
else
ysmay: And after that you wanted to. There, now you've told somebody. That'll be two coins.
fi
else
nadira: My brother writes down every coin I have ever sent home. He thinks I do it because I must.
ysmay: And do you?
nadira(sad): ...I did in the first year.
ysmay: Then tell him so. That'll be two coins.
fi
nadira: That was not magic. That was advice.
ysmay: Advice costs more. I gave you a discount.
`,
  'nadira+ysmay:3': `
bg L green dusk
song home
left nadira
right ysmay
nadira: I have drawn up a paper for you. You work without one. It hurts me to look at it.
ysmay: "The witch owes nobody a curse. She may say no, and she need not say why." I like that. What's this at the bottom?
nadira: "If she is chased by people with ropes, the undersigned will stand in the door."
ysmay: And what do you get for it?
nadira: Soup, on Thursdays. It's in the second paragraph.
ysmay(sad): Nobody ever stood in my door before. They mostly stood in front of it.
nadira: It has a way out. Four weeks' notice, on either side.
ysmay(glad): Then I'd better see to it that the soup stays good.
`,
  // ================================================================ chapter 11
  c11a: `
bg : green dusk
song road
> Two days west of the lake. The hay is in, and the fields are empty. Tamsin has walked beside Edda since breakfast, and neither of them has said much.
left edda
right tamsin
edda: You said you'd tell them tomorrow. It's tomorrow.
tamsin: I know.
edda: You said it yesterday, too. They all have a ribbon on your banner, Tamsin. They should know that it can hold them.
tamsin(sad): I had the words all ready at lunch. Then Finch told the one about the bishop and the eel, and everybody was laughing.
edda: He tells it every day. You'll just have to talk louder than the eel.
sfx march
> Then they hear it. It isn't loud. It is a great many boots, and all of them come down at the same time.
left rhosyn
rhosyn(shut): Down. Into the ditch, everybody. No fire.
right lucan
lucan: That's the West Road. It goes to Calloway.
rhosyn: I flew over it at noon. It's full of Sworn, from one end to the other. They march all night, they don't stop, and they don't talk.
left emeric
emeric: They're asleep! Look at the feet. Somebody has told them to walk, and then the captain went on ahead, and nobody has told them anything since.
lucan: Can we go around?
rhosyn: In two days, maybe. If nobody sees us in between.
left tamsin
tamsin: And if we walk through the middle?
rhosyn: ...The ones on horses and the ones with lanterns are awake. The others won't even look at you.
black
`,
  c11b: `
edda: Their eyes are open.
if finch
finch: That one's got no shoes on.
fi
tamsin: Don't touch them, and don't fight right next to them. The noise would wake them up, and then they'd have to fight us.
edda: And if we have to strike one of them?
tamsin: Then we have to look at who it was. I mean that. Every single time.
edda: The road is moving, so watch it for a while first. There are gaps. It's like getting onto the ferry at Thorley, only nobody shouts at you.
`,
  c11c: `
bg : green night
song grief
> The company lies in the ditch on the far side. Behind them the last of the column goes by.
if saw:struck:0
> Nobody was left behind on that road.
else
> Not all of them go by. Somebody lies on the road back there, and the others step over them without looking down.
fi
if hob
left hob
right tamsin
hob: Two hundred and eleven. Two hundred and twelve. Two hundred and...
hob(shock): That's Tolly.
tamsin: Who?
hob: Tolly Birch! From the bakery! He bought a candle every Friday, and he always carried it home under his hat!
right edda
edda(shock): ...That's his ears. Hob, that's really him.
> Hob climbs out of the ditch. He walks along beside the boy, because the boy doesn't stop.
left tollytin
right hob
hob: Tolly. It's Hob. From the shop.
> The boy blinks. He walks on.
hob: I've got a candle for you. It must be Friday somewhere.
> Hob puts it into the boy's hand. The fingers don't close. The candle falls on the road, and the next pair of boots walks over it.
left emeric
emeric: The groom on the wall! Hale got one man back! "I called him by his name and gave him what was..." And then the stone was broken.
emeric: What was *his*, I thought. Something that belonged to him.
hob(sad): But the candle was his. He always takes the short ones.
emeric: Then she didn't give him something of his. She gave him something of...
> Hob looks at Tamsin's banner. His own ribbon hangs there, near the top: the piece of candle wick from the evening before Dunmere.
hob: Something of *hers*. "What was mine."
> It took him three tries to tie it. It takes him three tries to untie it.
> Then he ties his ribbon around the boy's wrist, and walks beside him, and says it once more.
left tollytin
hob: Tolly Birch.
> All the boots on the road come down at the same time, except for two.
left tolly
tolly(shock): ...Hob?
tolly: Why is it dark? It was just... I was just...
hob(glad): There you are.
tolly(sad): I could hear everything. The whole time. There was a fly on my nose in June, and I couldn't do anything about it.
hob: Do you want to scratch it now?
> He does. It takes him quite a while, and nobody says anything.
else
left edda
right tamsin
edda: Two hundred and eleven. Two hundred and twelve. Somebody has to, now that...
edda(shock): Tamsin. That's Tolly.
tamsin: Who?
edda: Tolly Birch! From the bakery at home! Look at the ears! He bought a candle from Hob every Friday, and he carried it home under his hat!
> Edda climbs out of the ditch. She walks along beside the boy, because the boy doesn't stop.
left tollytin
right edda
edda: Tolly. It's Edda. You threw a bun at me once.
> The boy blinks. He walks on.
edda: Come on. I've got one of Hob's candles here. I was going to keep it.
> She puts it into the boy's hand. The fingers don't close. The candle falls on the road, and the next pair of boots walks over it.
left emeric
emeric: The groom on the wall! Hale got one man back! "I called him by his name and gave him what was..." And then the stone was broken.
emeric: What was *his*, I thought. Something that belonged to him.
edda(sad): Nothing here is his. They took it all away from him.
emeric: Then she didn't give him something of his. She gave him something of...
> Edda looks at Tamsin's banner. Her own ribbon hangs there, right at the top. It was the first one.
edda: Something of *hers*. "What was mine."
> She unties it. She does it quickly, as if somebody could still say no.
> Then she ties her ribbon around the boy's wrist, and walks beside him, and says it once more.
left tollytin
edda: Tolly Birch.
> All the boots on the road come down at the same time, except for two.
left tolly
tolly(shock): ...Edda Marsh?
tolly: Why is it dark? It was just... I was just...
edda(glad): There you are.
tolly(sad): I could hear everything. The whole time. There was a fly on my nose in June, and I couldn't do anything about it.
edda: Then scratch it, you idiot.
> He does. It takes him quite a while, and nobody says anything.
fi
black
bg : green night
> The others have climbed out of the ditch as well. Each of them runs along beside somebody.
left linnet
right finch
linnet: What's your name? Please. Just tell me what you're called!
finch: He won't. None of them will! Tamsin, *you* say something!
left emeric
right tamsin
emeric: It doesn't work for a stranger. You have to know them, and call them by their name.
emeric: And you have to give them your own ribbon, one that hung on the banner.
emeric: I think you give them your place. You're off the banner, and they're free.
tamsin(shock): So one ribbon frees one person.
emeric: Yes. Only one.
tamsin(sad): There are nine hundred people on this road.
> Nobody answers. The boots get quieter, and then there is only the road.
black
bg L green night
> By the fire, much later. Rhosyn has been out with her wyvern, and Tamsin has waited up for her.
left rhosyn
right tamsin
tamsin: I promised I'd tell you before anybody else. I couldn't. You weren't there, and it just happened. But I'm telling you before I go to bed.
rhosyn(shut): Then tell me.
> Tamsin tells her about the name and the ribbon. It doesn't take long.
rhosyn: So I can free one person with my ribbon.
tamsin: Yes.
rhosyn: I had eleven riders.
tamsin(sad): I know.
> Rhosyn asks for a pencil. She writes eleven names on the back of a map. She doesn't have to think about any of them.
rhosyn(sad): Mabyn sings when she flies. She's terrible at it. ...I need you to know that, in case I'm not there when you find her.
black
bg L green morning
left tolly
right edda
> In the morning the new boy eats six eggs. Then he sees the pole, and a gap in the row of ribbons.
if hob
tolly: There's a gap. Is that where this was? The thing on my wrist?
edda: That was Hob's ribbon. He gave it to you.
tolly(sad): He has to have it back, then. Or he isn't one of you anymore.
edda: Ask him.
left hob
hob: I'm thinking about which one to take next. It shouldn't be the same one again. That one's yours.
hob: Did anybody count the eggs?
else
tolly: There's a gap. Is that where yours was? The one on my wrist?
edda: That's right. It's your ribbon now.
tolly(sad): You have to have it back, then. Or you aren't one of them anymore.
edda(glad): I've got a drawer full of them at home, and one in my pocket. This one's been waiting for its turn since I was nine.
> She ties it to the pole, at the very top, where the other one was. It is a little brighter than the rest.
fi
black
`,
  s7a: `
bg : green morning
song home
> The road through Bee Hollow. A wagon stands in the middle of it, with forty boxes on top. An old man in an apron walks around it and talks.
left barnaby
barnaby: ...and I said to her, a tall candle goes on *top*, any child knows that, you don't put a tall candle on the *bottom*...
if hob
right hob
hob(glad): Dad?
barnaby: Oh, there he is. You've gotten thin. Has he gotten thin? He's gotten thin.
hob: I weigh the same, Dad. I'm wearing armor. I weigh more.
barnaby: I wrote to him that I'd come by with the winter candles. Did he tell you? He didn't tell you. He never does, until it's too late.
right tamsin
tamsin: He only said there'd be something slow.
else
right tamsin
tamsin(shock): Mr. Tallow.
barnaby: Miss Hale. You've gotten thin.
tamsin(sad): Mr. Tallow, I'm so sorry about Hob. I should have come myself. I...
barnaby: You wrote. It was a good letter. It had some spots on it.
barnaby: ...I counted these boxes this morning. Then I counted them again. Somebody has to do that now, and I'm not as good at it as he was.
fi
left barnaby
if won:c20
barnaby: Every house in Larkmoor is full of guests now. They've come from everywhere, and all of them want a light.
else
barnaby: Half the houses in Larkmoor have nobody left who can cut a wick. All of the young ones are gone.
fi
barnaby: The nights get long, miss. I'm not having them sit in the dark.
right edda
edda: There are robbers in the hollow. Everybody says so.
barnaby: For *candles*?
edda: You've put a lock on every box, Mr. Tallow.
barnaby: Well, of course I have. They're good candles.
left tamsin
tamsin: We'll walk with you, up to the end of the trees. How fast does the wagon go?
> The old man looks at the pony. The pony looks at the grass.
if hob
right hob
hob: It doesn't.
else
right edda
edda: ...Slowly. Got it.
fi
black
`,
  s7b: `
if edda
edda: It's quiet. I don't like it. There should be birds.
fi
if hob
hob: There should be bees.
fi
barnaby: Come along, Buttercup! Hup! She was a racehorse, you know. Nobody believes me.
`,
  s7c: `
bg : green morning
song home
> At the end of the trees the road is wide and white. The old man counts his boxes. Then he counts them again.
left barnaby
if hob
right hob
barnaby: Forty.
hob: Forty.
barnaby: Good.
> They stand next to each other for a while. They have the same ears.
barnaby: The Birch boy told me what you did with that wick.
hob: It was only a wick, Dad.
barnaby: I've made wicks for forty-one years. Nobody ever came home on one before.
> He pulls something out from under the boxes. It is a door. It has a brass bell on it, and a little sign: "Closed."
barnaby: I took it off its hinges when I left. It did no good there, with nobody in the shop. I thought it would make a good shield for somebody.
hob(sad): ...You always said to close it properly.
barnaby: Well. Do that, then. When you're home.
else
right tamsin
barnaby: Forty.
tamsin: I got forty, too.
> He nods. He pulls something out from under the boxes. It is a door. It has a brass bell on it, and a little sign: "Closed."
barnaby: I took it off its hinges when I left. It did no good there, with nobody in the shop. I thought it would make a good shield for somebody.
tamsin(sad): He'd have liked that.
barnaby: He'd have said it's too heavy. And then he'd have carried it.
fi
> The wagon rolls away to the south, no faster than before. For a long time they can still hear him talking to the pony.
black
`,
  // ---------------------------------------------------------------- friends
  'hob+tolly:1': `
bg L green dusk
song home
left tolly
right hob
tolly: Can I ask you something? How do you get into all that?
hob: The armor? You start with the left leg. If you start with the right leg you fall over.
tolly: Is that true?
hob: It's true for me.
tolly: I fell over with both of them. They gave us one morning to practice.
hob: Then come by tomorrow. I'll hold you up. You only have to do the leg.
`,
  'hob+tolly:2': `
bg L green night
song home
left hob
right tolly
hob: Why under the hat, Tolly?
tolly: What?
hob: The candle. Every Friday, for three years. I always wanted to know. My father thinks you were eating them.
tolly: It was for Granny. She likes to read at night, and Mom said it's a waste, with her eyes.
tolly: So I carried it past Mom under the hat.
hob: Your mother is very tall.
tolly(sad): She knew, didn't she?
hob(glad): She paid for them. She came in on Thursdays.
`,
  'hob+tolly:3': `
bg L green night
song home
left tolly
right hob
> The boy turns the piece of wick around his wrist. He does that when he thinks nobody is looking.
tolly: I keep thinking that I should give it back.
hob: No, you don't. You keep thinking that you'll lose it.
tolly(sad): What if I go to sleep one night, and I'm back there?
hob: Then I'll come and say it again.
tolly: What if you're asleep?
hob: I'm a very light sleeper. Well, I'm not. But I count everybody at midnight, and I start with you.
tolly: ...Every night?
hob: You come before me in the alphabet. It's only fair.
`,
  'edda+tolly:1': `
bg L green morning
song home
left edda
right tolly
edda: You threw a bun at me once.
tolly(shock): I was nine!
edda: It was a hot one. It was a *raisin* one.
tolly: You'd called me Ears!
edda: ...Everybody called you Ears.
tolly: But you were the one I wanted to stop.
edda(glad): Well. It worked. I had a mark for a week, and I never said it again. Do you want to learn how to throw something with a point on it?
`,
  'edda+tolly:2': `
bg L green dusk
song home
left tolly
right edda
tolly: What was it like when we'd all gone? In Larkmoor?
edda: Quiet. You marched off on the Monday. On Tuesday there was nobody to argue with at the well.
edda: Your mother baked for all of you, all week. Forty loaves every day. I don't think she could stop.
tolly(sad): What did she do with them?
edda: She gave them to anybody who came by. She put raisins in them. She never puts raisins in the plain ones.
tolly: ...She does that when she's upset.
edda: I know. We ate all of them, Tolly. I thought you should know that. Nothing was left over.
`,
  'edda+tolly:3': `
bg L green night
song home
left edda
right tolly
edda: I was somebody else's legs once. For one breath.
tolly: What?
edda: I ran, and somebody wanted me to stop, and I stopped. I haven't told many people what it felt like.
tolly: Like wearing somebody else's coat. And they're still in it.
edda(shock): ...Yes. Exactly like that.
tolly: I had it for three months.
edda(sad): How do you stand it?
tolly: I do silly things on purpose. I hop. I put my left shoe on the right foot. Nobody would ever order that, so then I know it's me.
> A while later two people hop around the camp in the dark. Nobody asks them why.
`,
  'finch+tolly:1': `
bg L green morning
song home
left finch
right tolly
finch: Is it true that you were asleep for three months?
tolly: I wasn't asleep. I just wasn't in charge.
finch: Did you have to wash?
tolly: ...They told us to walk through a river once.
finch(glad): That's the best thing I ever heard. Don't tell Linnet I said that.
`,
  'finch+tolly:2': `
bg L green dusk
song home
left tolly
right finch
tolly: You were on the list, weren't you? For the summer.
finch: For being fifteen. It's not much to be on a list for.
tolly: I was glad when they called me up. I thought I'd get a horse.
finch: Did you get one?
tolly: I got a spoon with a number on it.
finch: ...Do you still have it?
> He does. Finch looks at it for a long time. Then he reaches into his sleeve and gives back the other things that he has taken from the boy's bag this week.
`,
  'finch+tolly:3': `
bg L green night
song home
left finch
right tolly
finch: I've got a plan. We dig a hole here, and we put your spoon in, and I say some words. I know a lot of words. I grew up in an abbey.
tolly: Why?
finch: Because you eat with your hands, and you keep looking at it.
tolly(sad): ...What sort of words?
finch: "Here lies number four hundred and six. He was never very good at it. He is survived by Tolly."
tolly(glad): That's terrible.
finch: I can do it in Latin.
tolly: No. Say that one again. And then let's go and steal a good spoon.
`,

  'jory+magnus:1': `
bg L green dusk
song home
left magnus
right jory
magnus: Do you know "The Widow of the Weir"?
jory: I know four versions of it.
magnus: There's only the one. She drowns him.
jory: In the second one she sells him.
magnus(shock): For how much?
jory: It doesn't say. That's the sad part.
magnus(glad): ...Play me that one, boy.
`,
  'jory+magnus:2': `
bg L green night
song home
left jory
right magnus
jory: You hum when you're splitting wood. It's always the same eight bars, and then you stop.
magnus: Do I?
jory: What comes after them?
magnus: My wife knew. I had the low part, and she had the rest of it. We used to do it on the crossing, so that folk wouldn't look at the water.
jory: ...Hum me the low part.
> Magnus hums it. Jory listens with his eyes shut. Then he takes his pipe apart, and puts it together again, and doesn't play.
jory: I can hear where she'd have been. I'm not going to put anything there.
magnus(sad): No. Thank you.
`,
  'jory+magnus:3': `
bg L green dusk
song home
left magnus
right jory
magnus: I've been thinking about that song. It had a line in it about a lantern.
jory: You remembered the words?
magnus: One line. "Leave the lantern, love, I know the stones." She sang that whenever I was late.
jory(sad): That's better than anything I've ever written.
magnus: Then write the rest. Not hers. Yours. I'd like folk to have something to look at that isn't the water.
jory: It'll take me years.
magnus(glad): I'm a ferryman, son. I don't mind going back and forth.
`,
  'corbin+jory:1': `
bg L green dusk
song home
left corbin
right jory
corbin: Write one about me!
jory: What have you done?
corbin: I've charged a fort! I've charged two forts! I charged a windmill, but I thought there was somebody in it.
jory: Nothing rhymes with "windmill".
corbin: ...I could charge something else.
jory(glad): Something short, if you can. A barn would be good.
`,
  'corbin+jory:2': `
bg L green night
song home
left jory
right corbin
jory: It's finished. "The Ballad of Corbin Vale." Eleven verses.
corbin(glad): Eleven! What happens in the end?
jory: You die on a hill at sunset, holding the flag.
corbin: ...Oh.
jory: They always end like that. People pay more.
corbin(sad): What's in verse ten?
jory: You eat an egg.
corbin: Couldn't it stop there?
`,
  'corbin+jory:3': `
bg L green dusk
song home
left corbin
right jory
jory: I've played it in public. The one with the egg.
corbin: Did anybody cry?
jory: No. They laughed at the windmill, and at the egg they all went quiet, and then a big man in the front said, "Good. Let him have it."
corbin(shock): He said that?
jory: I've written thirty songs where the hero dies. Nobody ever told me they were glad about one of them.
corbin(glad): Is there a twelfth verse?
jory: Not yet. You'll have to do something. Take your time.
`,
  'jory+ysmay:1': `
bg L green dusk
song home
left ysmay
right jory
ysmay: Stop that. You've put a curse in it.
jory: It's a lullaby.
ysmay: There's a fifth in the third bar, and it doesn't go anywhere. That's how you call something up.
jory: What does it call up?
ysmay: ...Mice, mostly.
> In the morning somebody has eaten through three sacks of flour. Neither of them says a word about it.
`,
  'jory+ysmay:2': `
bg L green night
song home
left jory
right ysmay
jory: People say you sell curses that don't work.
ysmay: People say you got two months for a song.
jory: Mine worked. That was the trouble with it.
ysmay(glad): Ha. Mine never do, and I've never been in jail. Think about that, young man.
jory: Why do they buy them, then?
ysmay: They come in shaking. I ask who it's for and I write it all down very slowly. By the end they've mostly stopped shaking. Four coins.
jory: ...That's what a song is.
ysmay: Yours are too cheap, then.
`,
  'jory+ysmay:3': `
bg L green night
song home
left ysmay
right jory
ysmay: I had one once that worked. A real one. I was younger than you.
jory: What did it do?
ysmay(sad): It made a man forget somebody. He'd asked me for it. He was so unhappy that I thought it was a kindness.
ysmay(sad): He came by the week after and asked me why there were two cups on his table.
jory: ...
ysmay: Never make a sad thing go away. That's my advice, and it's free of charge. Give it a tune, or a bowl of soup. But leave it where it is.
jory: I'll play you the forbidden one, if you like.
ysmay: Go on, then. Slowly. I know somebody who has two cups.
`,
  'idris+nadira:1': `
bg L green dusk
song home
left idris
right nadira
idris: You have a bow on your sword. What does it mean?
nadira: Finch put it there. I am waiting to see whether it means something.
idris: At home you cut a man's hat in half because he touched that sword.
nadira: It was a small hat.
idris(glad): And you talk with your mouth full now! Who are you? What have they done with my sister?
nadira(shut): Eat your soup, Idris.
`,
  'idris+nadira:2': `
bg L green night
song home
left nadira
right idris
nadira: Why did you really come? You could have written.
idris: I did write. Four letters. You answered with money.
nadira(shock): ...I thought that you needed the money.
idris(sad): We did. The first year. After that I used to shake the envelope, and only coins came out.
nadira: I am not good at letters. I sit there, and I read what I have written, and I find the mistakes in it.
idris: So send me one with mistakes!
> The next day there is a sheet of paper on his blanket. It says: "I am well. The food is bad. I missed you." One word has been crossed out three times.
`,
  'idris+nadira:3': `
bg L green dusk
song home
left idris
right nadira
idris: I have thought about it. I'm not taking you home.
nadira: You never were.
idris: No. But I have stopped trying. I wanted to tell you, so that you can stop waiting for it.
nadira: ...I packed my bag twice. Did you know that? Once for you and once for mother.
idris: And?
nadira(sad): And both times it was breakfast, and someone gave me the good cup.
idris(glad): Then I'll write to her that you are not lost. You have moved.
nadira: Write that I'll visit.
idris: When?
nadira(glad): I will send her a contract.
`,
  'idris+wren:1': `
bg L green dusk
song home
left wren
right idris
wren: You're missing your purse.
idris: No, no. It's in your left pocket.
wren(shock): ...You noticed?
idris: On Monday. I have put two more coins into it since then. You looked hungry.
wren: That isn't how this *works*!
`,
  'idris+wren:2': `
bg L green night
song home
left idris
right wren
idris: I've heard about the thirty-six purses. You never put your name on a single one.
wren: They'd only have asked where they came from.
idris: Each of them was wrapped in a clean cloth. Nobody does that with money that is for themselves.
wren: People here talk too much.
idris(sad): My sister sent money home as well. I was the one who opened the packets. For six years.
idris: Do you know what I asked? I asked whether she was warm.
wren: ...
wren(sad): I stole the cloths, too, if you must know.
`,
  'idris+wren:3': `
bg L green dusk
song home
left wren
right idris
wren: The little ones at Saint Avis still get a purse every month. This time I've written something. Don't laugh.
idris: "This is from me. I'm warm. Wren."
wren: Is it too long?
if nadira
idris(glad): It's the best letter I have ever read. My sister needs three days for less.
else
idris(glad): It's the best letter I have ever read. My sister needed three days for less.
fi
wren: I could just put it down at the gate and go. That's how I always did it.
if nadira
idris: You could wait behind the wall until somebody opens it. That's the part I always wanted to show to Nadira.
else
idris(sad): You could wait behind the wall until somebody opens it. That's the part I always wanted to show to my sister.
fi
wren: What part?
idris: The face.
`,
  'idris+wystan:1': `
bg L green dusk
song home
left idris
right wystan
idris: You are called Wystan! You don't talk, everybody says. I can talk for two people. We should walk together.
wystan: ...
idris: Good! So, I was born in a house with a blue door...
> Four hours later they come back. Idris has no voice left. Wystan looks well rested.
wystan: It was the blue door.
idris(glad): He was *listening*!
`,
  'idris+wystan:2': `
bg L green night
song home
left wystan
right idris
wystan: You didn't laugh today.
idris: I did! I laughed twice.
wystan: Not with your shoulders.
idris(sad): ...It's my father's day. We cook too much on it, and everybody tells a story about him. I didn't want to trouble anybody.
> Wystan gets up. He comes back with the big pot, and with far too many onions.
wystan: Go on. I've got all night.
`,
  'idris+wystan:3': `
bg L green dusk
song home
left idris
right wystan
idris: I've noticed something. You are always between them. Whoever the arrow would hit, that's where you're standing.
wystan: Somebody has to.
if nadira
idris: Yes. I have a sister. I did it for years. And do you know what she told me? "Idris, I can't see anything. You're in the way."
else
idris(sad): Yes. I had a sister. I did it for years. And do you know what she told me? "Idris, I can't see anything. You're in the way."
fi
wystan: ...
wystan: What did you do?
if nadira
idris: I went one step to the side. Now I stand *next* to her. It's worse! You see everything that's coming.
else
idris: I went one step to the side. After that I stood *next* to her. It was worse! You see everything that's coming.
fi
wystan(glad): Show me where you put your feet.
`,
};
