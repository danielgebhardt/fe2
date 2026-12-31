/** The first part (SPOILERS): what is said in the prologue and in chapters 1 to 4, and in the first evenings in camp. The small language of these plays is explained in `game/talk.ts`. */
export const PART_ONE_SCENES: Record<string, string> = {
  // ================================================================ Prologue
  b0a: `
bg kitchen loft dusk
song home
> Krag Hall, on the coast of Vardal. It is the first of March, and it is still dark.
left arlo
right bodil
bodil: Sit. Eat. Nobody walks across the ice on an empty stomach.
arlo: Thank you, Bodil. It's wonderful.
sfx door
left stellan
stellan: It's salt with fish in it.
bodil(angry): You be quiet. And look at the floor! Feet!
stellan(glad): Fourteen years. Every morning he says that it's wonderful, and every morning I get told about my feet.
> Arlo has lived in this house since he was six. His own country, Estmark, gave him to Vardal, so that there would be peace between the two.
> Vardal gave a child as well, on the same day: a girl named Ragna, from this very house. She lives with Arlo's parents.
known arlo
known bodil
known stellan
> Today both of them are going home.
right gunnar
gunnar: It is time.
arlo: Yes, sir. I'm ready.
> He gets up a little too fast. His bowl slides off the table, and breaks.
arlo(shock): I'm so sorry! That was careless. I'll...
bodil: It doesn't matter, dear.
stellan: It doesn't matter.
gunnar: It does not matter.
> Everybody is on their feet, picking up the pieces, before he can bend down.
> Stellan broke one last week. He is still carrying wood for it.
arlo: ...Thank you. That's very kind.
> By the door hang three coats on three hooks. Arlo's coat lies on a chair, folded.
bg krag snow snowdusk
left arlo
right einar
einar: The sledges are ready. It's three hours across the ice. Where are your gloves?
arlo: At the very bottom of my bag. It's no trouble. My hands are hardly cold at all.
einar: Take mine. Send them back.
arlo: With the first letter. Thank you, Einar.
einar(glad): This summer I'm going to learn to swim. Stellan says that he'll teach me, and that I'm going to hate it.
known einar
out einar
right gunnar
> Gunnar Krag is the Lawspeaker of Vardal. He knows every promise in the country by heart, word for word.
known gunnar
> The first of March is the day of the Peace, and he says it aloud, as he does every year.
gunnar: "Each country gives the other a child, to live as a guest in the other's house until the children are grown."
gunnar: "The guest shall want for nothing, and shall not be made one of the house, for the guest goes home at the end."
gunnar: "If a country breaks this peace, the guest whom it gave shall die by the hand of the house where the guest lives."
> He says the third sentence like the other two. Einar is already harnessing the horses.
bg ice floe morning
song field
> The strait between Vardal and Estmark is called the Sunder. In a hard winter it freezes from shore to shore, and people can walk across.
known sunder
> In the middle lies the small island of Halfway, with a lighthouse. The Light is burning, although it is morning, in honor of the day.
known light
> The Queen of Vardal has come from the north, and the three rulers of Estmark have come from the south.
known queen
> Today they want to sign a new treaty, the Long Peace. It lies on a table between them. It takes the place of the old Peace, and it doesn't ask for any guests. That is why both of them may go home.
left arlo
right stellan
stellan: So that is my little sister. When I saw her last, she was as tall as that sledge. In all the other years the families had to stay at home on this day.
> A hundred steps away stands a girl in a green coat. That is Ragna. Arlo has never been closer to her than this.
> On this day the two guests are shown to their own countries, every year. In fourteen years they have never spoken. They write to each other four times a year.
known ragna
known letters
> When either of them says "the other one," they mean this one person. There is nobody else in the world to whom the same thing has happened.
> Ragna bows, very politely. Arlo sticks out his tongue.
stellan(shock): Did you just stick your tongue out at my *sister?*
arlo: Yes. She likes it.
> Over there, behind Ragna, his mother and father must be waiting for him. In every one of Ragna's letters there were greetings from his father.
out stellan
right bodil
arlo: Where is Josephine? Her chair is empty.
> Behind the chair stands a young lieutenant in a white coat, with a tray of cups. She doesn't say anything.
> She belongs to the Strait Guard. Those are people from both countries who live on Halfway, and keep the peace on the ice and at sea.
known lieutenant
known guard
bodil: Up there, in the lighthouse, dear. She said that this year both sides should be able to see her.
> Everybody knows Josephine Lamb. Fourteen years ago the two countries were at war. The Ice War ended in a single night, when the ice broke, and nine thousand soldiers drowned.
known thaw
> Afterwards Josephine went to both countries and made the Peace. She brought both children across the ice herself. Everybody calls her the Peacemaker.
known josephine
known peace
> High up in the lighthouse, at the window of the lamp room, somebody waves a white cloth.
gunnar: That is the sign. You may walk now, and so may Ragna.
arlo: Thank you for having me, sir.
> Gunnar nods. It takes him a long time to do it.
song none
> Arlo walks. Ragna walks, too. Fifty steps lie between them. Then twenty. Then fifteen.
> Eleven steps.
out all
left arlo
arlo: That's strange. It's getting *warm.*
> For a moment it is as warm on his face as in summer. Then the ice between the two of them breaks.
shake
> The table goes into the water, and so does the Long Peace. Nobody has signed it yet. Arlo falls in as well.
song siege
left stellan shock
stellan(shock): ARLO!
> Stellan jumps in after him. He pulls him out by the collar, and both of them lie on the ice and can hardly breathe.
> Men in the red coats of Estmark come running with drawn swords. They run across the ice as if it were a road.
right bodil angry
bodil(angry): Arlo! Get up, dear! Get behind me!
`,
  b0b: `
gunnar: Stand close together. They are coming one after the other, so let them come to us. Then there are always two of us against one of them.
arlo: I can stand in front, sir. It's no trouble.
bodil: You can stand beside me. And drink something if you're hurt. I packed it for the journey.
`,
  b0c: `
bg lead floe mist
song grief
> It is over. The ice is open for half a mile now. Smoke and fog lie over the water, and nobody can see the other side any more.
left arlo
right stellan
stellan: I've lived beside this ice for twenty-four years, and I fall down on it twice a day. Did you see those men run?
known stellan
stellan: None of them ever slipped.
arlo: None of them ever came at *me.*
left bodil
bodil: Stellan. Show me that hand.
> Two of his fingers are white, and he can't feel them. He was in the water longer than Arlo was.
arlo: Where's Einar? I still have his gloves.
> Nobody answers.
> Einar lies beside the sledges. He was nineteen years old. He looked after the horses, and he didn't have a sword.
known einar
> Arlo sits down beside him. He is still wearing the gloves.
wait 0.6
bg krag snow snowdusk
> In the evening everybody on the shore is saying the same thing. The men wore the coats of Estmark, and everybody saw it. Estmark has broken the Peace.
left arlo
right bodil
arlo: Estmark is my country. I don't know what to say to them.
bodil: You don't have to say anything, dear. You didn't do it. Come inside and eat.
left gunnar shut
> Gunnar, the Lawspeaker, is standing in front of the house. He is moving his lips, as he does when he goes over a promise word for word.
bodil: What is it?
gunnar(shut): Nothing. Take the boy inside. It is cold.
`,
  // ================================================================ 1
  b1a: `
bg room loft hall
song night
> Krag Hall, in the night after the first of March. The house is quiet. Arlo is awake. His bag stands beside the bed, packed for a journey that didn't happen.
left arlo
sfx door
right gunnar shut
> The door opens. It is Gunnar, and he has a sword in his hand. He sits down on the edge of the bed.
arlo: Sir? Is it about Ragna? Has anybody heard from the other shore?
gunnar(shut): No.
> For a long time he says nothing else. Arlo waits. He knows that you have to wait with Gunnar.
gunnar: Fourteen years ago I laid a stone in front of this house. You know what I said.
arlo: I know all of them, sir. I sat under the table.
gunnar: Say it.
arlo: "If Estmark breaks the Peace, the guest of this house dies by the..."
> He stops.
gunnar(shut): "...dies by the hand of this house." That is my word. I gave it because the Peace asks for it.
arlo(shock): ...Oh.
gunnar(shut): This morning Estmark broke the Peace.
arlo: Yes. I see.
> The snow slides off the roof. Somewhere in the house Stellan is coughing. He was in the water, too.
arlo: Would you rather do it outside, sir? Because of the floor. Bodil has only just...
> Gunnar makes a sound. In fourteen years Arlo has never heard him make a sound like that.
gunnar(sad): I have not broken my word in sixty-one years.
arlo: I know, sir. I wouldn't want to be the reason.
gunnar(sad): There is a boat below the hill. It goes to Halfway, to Josephine. She will know what to do.
arlo(shock): But sir, the stone!
gunnar(sad): Put on your coat, Arlo. It is cold.
bg krag snow night
song night
> In Vardal a promise is a stone. Whoever gives their word lays one in front of the house, and there it stays until the word has been kept.
> The whole house is awake, and stands at the windows. Gunnar walks out into the snow to the cairn, the heap where the stones lie. He picks up his own, and takes it off.
> Nobody alive has ever seen anybody do that.
known gunnar
known word
left arlo
right bodil
bodil(angry): Don't stand there, dear! Here's bread, and here's your bag. I'm coming with you.
arlo: But you live here, Bodil. And there are your knees...
bodil: I was told to look after you. Nobody has told me to stop.
left siv
> A woman with a bow is standing at the back door. That is Siv. She hunts seals on the ice, and she hardly ever says anything.
siv: Not the boat. Watched.
arlo: Who is watching it?
siv: Torsten. And two dogs.
> Torsten is the huntsman of Krag Hall. He believes that a word has to be kept, whatever it says.
known torsten
bodil: And the word was given for this whole house. So everybody who lives here has to stop you, Arlo, whether they like it or not.
siv: Hill path. I'll come along.
known arlo
arlo: Siv, you really don't have to.
siv: You brought Mother her letter.
> Nine years ago Arlo carried a letter up the hill to Siv's mother. She couldn't read, so he read it to her, too.
known siv
`,
  b1b: `
bodil: Look at them. They've turned their backs, so that they don't have to see you. That's as much as they can do for you.
siv: Don't hit them. They'd turn.
arlo: I wouldn't dream of it.
bodil: Take the gap in the wall on the right, dear, and then the path up the hill. It's longer, but at the boat Torsten is waiting, and he means it.
`,
  b1c: `
bg ^ snow night
song night
> An hour later the three of them are on the hill above Krag Hall, where both ways meet again. They look back.
left arlo
right siv
siv: Somebody's coming out.
> It is Stellan, Gunnar's son. One of his hands is bandaged. He digs in the snow with the other one, until he finds the stone that his father dropped.
> He lays it back on the cairn. Then he speaks, loud enough to be heard up here.
right stellan shut
stellan(shut): My father gave this word, and my father took it back. I give it now, and it is mine.
stellan(shut): The guest of this house dies by the hand of this house.
out stellan
wait 0.5
right bodil sad
arlo: ...Can he do that?
bodil(sad): Whoever takes his stone off the cairn has broken his promise. That's the law, and nobody knows it better than Gunnar.
bodil(sad): And somebody of the same house may pick the stone up and lay it again, as his own promise. Nobody can be made to.
arlo: So nobody made him.
bodil(sad): No, dear. Now it's Stellan who has sworn to kill you. He'll come after us, and he'll bring Torsten.
known stellan
> Arlo looks down at the hall for a while.
arlo: He said it shorter than his father did.
bodil: He's cold. He was in the water.
arlo: Yes. I'm sure that's it.
> Stellan said "the guest." He has always called him Arlo.
siv: We go. Before it's light.
arlo: Gunnar told us to take the boat to Josephine.
siv: Torsten looks there first.
bodil: Then we'll walk along the coast until we find a boat that nobody is watching. And you eat something. Now.
`,
  // ================================================================ 2
  b2a: `
bg harbor thaw mist
song field
> One week later. Sildvik is a fishing village on the coast of Vardal, a hundred miles from Krag Hall. It smells of herring.
left arlo
right bodil
arlo: Good morning. We're only passing through. We'd be glad of a boat, if anybody has one.
> Everybody on the pier has recognized him. Nobody says so, because whoever said it would have to do something about it.
right tilda glad
tilda(glad): You're Arlo Hale! You're the guest from Krag Hall! Everybody is looking for you, and Stellan Krag has sworn to kill you, and you're standing here by the herring!
bodil(angry): Be quiet, girl!
tilda: I can't. I've tried. I'm Tilda, I'm the healer here, and I've never kept a secret in my life, I always say so beforehand.
known tilda
tilda: My cousin Lisbet told me one once. She lives in the mountains now.
siv: She comes with us.
bodil: Siv is right. If this one stays here, the whole coast will know by tonight.
tilda(glad): Oh, I'd *love* to! I'll get my bag. I'll only tell my aunt.
siv: No.
out all
left egil
right arlo
> A very large man is sitting in a boat beside the pier, and mending a net.
egil: You can sleep in my net loft. It's dry, and nobody ever looks for anybody up there. I'm Egil.
arlo: Thank you. That's very kind. Shall we walk across? The harbor is still frozen.
egil(shut): You walk. I'll row around.
> The ice in the harbor would still hold a horse. Egil takes the boat, where there is water, and never looks at the ice.
known egil
bg room loft gold
song home
> In the evening somebody knocks on the door of the loft.
left arlo
right josephine glad
josephine(glad): There you are, dear. Have you eaten?
> It is Josephine Lamb, the Peacemaker. Behind her stands the silent lieutenant in the white coat, and carries a cake.
arlo(shock): Ma'am! We were trying to get to you.
josephine: I know, dear. I've brought you a pair of gloves. They should be quite your size.
arlo: That's very kind of you. Thank you.
> He puts them into his bag. He goes on wearing Einar's.
arlo: Is Ragna all right, ma'am? If Vardal says that Estmark has broken the Peace, then I have to die. If Estmark says that Vardal has broken it, then it's her.
josephine: Nobody will lay a hand on Ragna while I can help it. Have some cake.
arlo: Have you seen the Queen?
josephine: I have, dear. She is mourning.
josephine: Come to Halfway with me. There's a room ready for you, with a fire in it. Nobody will find you there, and you could be asleep in a warm bed tonight.
known josephine
> It is cold in the loft. Bodil is asleep, sitting up, with her hands on her knees.
arlo: On April 10 the clans meet on the Stone Field, ma'am. Everybody thinks that the Queen will give her word for war there.
known queen
arlo: Once she has given it, nobody can stop the war. Not even she can.
arlo: I'd like to tell her before that what I saw. It got warm before the ice broke. And the men in the red coats never slipped. So perhaps they weren't from Estmark at all.
arlo: The Queen weighs every word. I believe that she would weigh that.
josephine: Leave the Queen to me, dear.
arlo: I'm sure that's right, ma'am. Thank you for the gloves.
out all
> In the night he writes to Ragna. It is his fifty-seventh letter to her.
letter Arlo's letter, as he wrote it | Dear Ragna, | I am alive, and I hope very much that you are, too. | Please tell everyone that you have heard from me. I believe it might help. | I am coming home to show them. I could be in Sandwick in the first week of May. | Could you meet me there? I know that this is a lot to ask. | Yours, Arlo
> Sandwick is a harbor in Estmark. He puts the letter into the mailbag on the pier. Josephine's people collect the mail there, as they have done for fourteen years.
known letters
> When Josephine knocks in the morning, the loft is empty. On a nail hangs a note. It says that he is very grateful for the offer, and that she shouldn't go to any trouble.
> The four of them don't get farther than the harbor.
`,
  b2b: `
bodil(angry): Hunters. That's Torsten, from Krag Hall, up there on the net loft. How did he find us?
tilda(shock): I only told my aunt! And the baker. And the baker's sister, but she's deaf in one ear!
arlo: Excuse me, gentlemen! Before we begin, do you belong to Krag Hall?
enemy:soldier:hunter1:Hunter: To Krag Hall? No. Torsten pays us by the day.
arlo: Then you can't be meant. It says, "by the hand of *this house.*" You aren't of that house.
> The hunters think about it. Four of them put away their bows, and go home.
torsten: *I* am of that house. It only takes one.
arlo: Yes. I was afraid of that.
siv: He never loses blood trails.
bodil: Siv means that he goes after whoever is bleeding. As long as Torsten is on his feet, he'll follow us to the Stone Field. So we have to bring him down here, all of us together.
`,
  b2c: `
bg harbor thaw mist
song field
> Torsten goes. He holds his arm, and he doesn't look back. The hunters who are left help each other up the road.
left arlo
right bodil
if siv
> Siv is crouching at the end of the pier. In the snow are the footprints of Josephine and the lieutenant, who left in the morning.
siv: Small feet. Spiked soles.
else
> At the end of the pier are the footprints of Josephine and the lieutenant, who left in the morning.
bodil: Small feet, and spikes under the soles. That's sensible.
fi
bodil: Everybody on Halfway has those on their boots. You couldn't walk on the ice there otherwise.
if egil
right egil
egil: The whole village has seen you come out of my loft. So I suppose I'm coming along. I can carry things.
arlo: I'm so sorry, Egil.
egil(glad): What for? I've been mending that net for a year. I don't like it.
fi
if tilda
right tilda
tilda: Where are we going? You don't have to tell me. It would be better if you didn't. But you can.
fi
arlo: To the Stone Field. It's a month from here on foot, if we stay away from the roads. The clans of Vardal meet there on April 10.
arlo: I have to speak to the Queen before she gives her word for war. She has to hear about the warm air, and about the men who never slipped.
bodil: Stellan will be there, too. And his word says that he has to kill you.
arlo: Yes. I've been thinking about what I'd say to him. I haven't got very far.
`,
  // ================================================================ 3
  b3a: `
black
song none
card ragna | The same morning. The other side. | March 1, the ice south of Halfway | Ragna is going home to her father's house. She doesn't know yet what is about to happen.
bg ice floe morning
song home
> Ragna Krag comes from Vardal. When she was six, her country gave her to Estmark, so that there would be peace. She has lived on the farm of the Hales ever since, in Larkmoor.
> Harriet Hale raised her. Harriet is Arlo's mother. Today Ragna is going home to Krag Hall, and Arlo is coming home to Larkmoor.
known ragna
known harriet
known peace
left ragna
right harriet
> Harriet does up a button on Ragna's coat. It was already done up.
ragna: My bag's been packed for a week! I've got a cheese in it that's as big as a sheep!
harriet: That's from the whole village. You'll share it.
harriet(shut): He'll be hungry.
ragna: Arlo? They'll have given him breakfast, Harriet!
harriet(shut): He'll be hungry.
right morris
morris: This ice won't hold. Lovely morning, though.
> Morris is the gardener of the Hales. He always expects the worst.
known morris
right kestrel
kestrel: If anybody falls in, I'll fish them out, and they'll owe me one sensible decision. Everybody here owes me one already.
> Kestrel is a surgeon from the abbey of Saint Avis. She has come in case anybody gets hurt.
known kestrel
out all
left pike glad
right cressida
> Estmark has no king. Three people speak for it, and nothing is law until all three have signed it. They are called the Three.
pike(glad): What a day! No more guests, no more fear! I've got a new pen for it!
cressida(sad): Has anybody measured how thick this ice is, Mr. Pike? I'd like to see the number before I stand on it.
right sparrow
sparrow: You *are* standing on it, child.
> Barnard Pike speaks for the city, and Lady Cressida for the lords. Abbess Sparrow of Saint Avis is eighty-one, and has voted no on nearly everything.
known three
known pike
known cressida
known sparrow
out all
left ragna
right kestrel
kestrel: There he is, over there in the blue coat. Aren't you going to wave at Arlo?
ragna(angry): No! I'm not speaking to him! Four years ago I had to write to him that his father had died. I sat up a whole night with that letter!
kestrel: And what did he write back?
ragna(angry): Something about a *seal!* It stole his fish! Not one word about Leonard! He never said a single word about it!
> Leonard Hale was Arlo's father, and Harriet's husband. He has been dead for four years.
known leonard
right harriet shut
harriet(shut): Perhaps he didn't know what to say, Ragna.
ragna(angry): Then he could have said *that!*
> A hundred steps away stands Arlo. She has never been closer to him than this. When she says "the other one," she means him.
known arlo
> She bows, very politely, as she does every year. He sticks out his tongue.
> For a moment she forgets that she is angry.
> In the window of the lamp room, high up in the lighthouse, somebody waves a white cloth. That is Josephine Lamb, the Peacemaker. Now they may walk.
song none
> Ragna walks faster than he does. Twenty steps. Fifteen. Eleven.
out all
left ragna
ragna: Why is it *warm?*
shake
> The ice breaks between them, from one end to the other. Arlo is standing there, and then he isn't.
ragna(shock): ARLO!
song siege
> Men in Vardish furs come running across the ice with drawn swords. They don't run toward her. They run toward the Three.
right harriet angry
harriet(angry): Ragna! Leave the water! We need you here!
`,
  b3b: `
harriet: The ice is breaking up, from the north to the south. We have to get the Three to the shore before it reaches us!
sparrow: You go ahead, children. I'm not very fast.
ragna: Then somebody carries you! You weigh about as much as my cheese!
morris: Those men in furs only want the Three. If we stand in their way, they have to come through us first.
`,
  b3c: `
bg lead floe mist
song grief
> The Three are safe on the shore. Behind them there is only water, with fog and smoke on it.
left ragna shock
ragna(shock): ARLO! *ARLO!*
> Nobody answers. She can't see the other side any more.
right harriet sad
if saw:down:harriet
> Harriet has tied a scarf around her leg. She limps to Ragna, takes her by the collar, and pulls her away from the edge.
else
> Harriet takes her by the collar, and pulls her away from the edge.
fi
ragna(shock): Somebody jumped in after him! I saw it!
harriet(sad): Come away from there, Ragna. I'm not going to lose two of you in one day.
out all
> People from the lighthouse have come across the ice to help. A small woman helps everybody up, one after the other, and asks whether they've eaten. It is Josephine, the Peacemaker.
> The ribbon from Ragna's axe has come off in the fight. It lies on the ice. Josephine picks it up, and puts it into her pocket.
left pike angry
right cressida shock
pike(angry): Those were Vardish furs! Everybody saw it! Vardal has broken the Peace!
cressida(shock): I'm not signing anything today. I'd like that written down.
right sparrow
sparrow: You saw *furs,* Barnard.
out all
if morris
left morris
morris: I've fallen down four times this morning, and I was only standing there. Those men ran. Not one of them slipped.
ragna: Who cares how they *ran,* Morris!
fi
if kestrel
left kestrel
kestrel: You're bleeding, Ragna.
ragna: I'm fine.
kestrel: You've got a cut on your arm, and you're shouting at the sea. Sit down.
fi
wait 0.4
> The journey back to Larkmoor takes ten days. Ragna doesn't unpack her bag when she gets there.
`,
  // ================================================================ 4
  b4a: `
bg H thaw morning
song field
> The end of March. Larkmoor, in Estmark. The first green is coming up between the sheep walls.
> Josephine, the Peacemaker, has been to see the Three. She laid a coat button in front of them, and said: "I have brought you his button. I took it from the ice myself. I am so sorry."
> Since then all of Estmark has believed that the Krags have killed Arlo Hale. People wear buttons on their coats for him.
known josephine
> Barnard Pike has stood up in Calloway, the capital, and said, "War!" A new army is being raised. They call themselves the Volunteers.
left ragna angry
right harriet shut
ragna(angry): There's a *cake* of him at the baker's, Harriet! With raisins for eyes! How can everybody be so sure that he's dead? Nobody has found him!
> Harriet is peeling potatoes. She has already peeled more than anybody can eat.
harriet(shut): I have to see to the sheep.
out harriet
if morris
right morris
morris(sad): It's because of the third sentence, I'd say.
else
if kestrel
right kestrel
kestrel(sad): It's because of the third sentence. At Saint Avis every child has to copy the Peace out by hand.
else
right winnie
winnie(sad): It's because of the third sentence. I found it in Father's papers.
> Winnie is Harriet's daughter. She is thirteen. She was born eight months after Arlo had gone.
fi
fi
ragna: What third sentence?
> The Peace has three sentences. Ragna has only ever been told about two of them.
morris|kestrel|winnie(sad): "If a country breaks this peace, the guest whom it gave shall die by the hand of the house where the guest lives."
ragna: ...
morris|kestrel|winnie(sad): Vardal says that Estmark broke the Peace. Then the guest whom Estmark gave has to die. That's Arlo. That's why everybody is sure.
ragna(shut): And *we* say that Vardal broke it.
morris|kestrel|winnie(sad): Yes.
ragna(shut): Then it's me. By the hand of the house where I live.
known peace
bg room loft gold
> Leonard's papers are in the chest under the stairs. She finds the Peace at the bottom. Two names stand under it: *Leonard Hale* and *Harriet Hale.*
left ragna angry
right harriet shock
ragna(angry): I would have been *killed?* In this *kitchen?*
harriet(shock): Nobody here ever meant that!
ragna(angry): You *signed* it!
harriet(sad): It was only paper, Ragna. They'd have taken him anyway.
known harriet
ragna(angry): I'm not a guest. I'm a hostage with a *bedroom!*
> Harriet doesn't answer. She has a potato in her hand, and she looks at it.
sfx door
out all
left ragna shut
right josephine
josephine: Have I come at a bad time, dear? I've brought a cake.
> It is Josephine. A carriage stands in the yard. Behind her a young lieutenant in a white coat carries the cake, and says nothing.
josephine: Here is a letter, dear.
letter The letter, as it arrives | Dear Ragna, | I am alive, and {quite safe, and I know} that you are, too. | Please tell {no one} that you have heard from me. I believe it might {do harm.} | {I am staying where I am until it is over. It is quite comfortable.} | Could you {do the same?} I know that this is a lot to ask. | Yours, Arlo
> You have seen how Arlo wrote this letter. The words that are marked aren't his. Ragna doesn't know that.
ragna(shock): He's *alive!*
josephine: I took you across myself, dear, when you were six. You had no gloves. Let me take you once more. There's a room ready for you on Halfway.
ragna: I'll... I'll think about it.
out josephine
right zeb
> Out of the pantry comes a thin boy with cake on his chin. Nobody knows how long he has been in there.
zeb: That letter's been opened. And closed again, really neatly. I know every kind of seal there is.
ragna: Who are *you?*
zeb: Zeb. I'm only here because of the cake.
known zeb
> Nobody listens to him, since he was in the pantry.
bg H thaw dusk
> Josephine and Harriet are drinking tea. Ragna has been asked not to tell anybody. So she tells everybody at once, at the top of her voice.
left ragna
right harriet
ragna(glad): ARLO'S ALIVE!
harriet(sad): Let me see it. ...I want it to be true, Ragna. I want it so much that I don't trust it.
ragna(shock): You don't believe it, either? *Nobody* believes it?
harriet(sad): People have been very kind to me this month. This is what kind people would write.
bg room loft hall
song night
left ragna
> Ragna writes her answer. It is her fifty-seventh letter to him.
letter Ragna's letter, as she wrote it | Arlo! DON'T YOU DARE stay where you are! | Nobody here believes I'm not lying, and there's a cake of you. | I'm coming to get you. I'll cross as soon as the ice lets me. | Wear something I can see! Ragna
> She gives it to the carriage, with the rest of the mail for Halfway. Then she climbs out of the window with her bag. She has never in her life left a place by the door.
bg H thaw night
left ragna
if morris
right morris
> Morris is standing in the yard with the horses. He is wearing his old armor.
morris: I thought it would be tonight. It'll rain.
else
if kestrel
right kestrel
> Kestrel is standing in the yard with the horses.
kestrel: Don't look at me like that. You'll need somebody who can sew.
else
right winnie
> Winnie is standing in the yard, in her nightshirt. She isn't allowed to come. She has saddled the horses all the same.
winnie: Will you ask him if he likes sheep? And will you write down what he says?
fi
fi
ragna: He says that he's staying where he is, and that's Krag Hall. So that's where I'm going! I'll go over there and fetch him, and then they can all *look* at him!
morris|kestrel|winnie: Until May the strait is full of ice, and only the boats of the Strait Guard can get through.
ragna: Then we'll wait at the coast! I'm not waiting in *there!*
right zeb
zeb: I'm coming, too. They've noticed about the cake.
`,
  b4b: `
bolt: Halt! I am Captain Rufus Bolt, of the Volunteers! Miss Krag, I am to take you into custody. It's for your own safety!
known bolt
ragna: Those are farm boys! That's Robin over there! I taught him how to milk!
bolt: I have here the roll of all the men who were too young for the last war. We only take those, so that nobody has to go twice. It was the Peacemaker's idea.
bolt: When I read out a name, that man steps forward and does his duty! Attention!
> Nine of them have lowered their spears. They stand in the road and out on the pastures, they are wearing buttons for Arlo, and they look at their boots.
zeb: Those there don't want to fight. Go around them, up the road and out. And be quick, because the longer he reads, the more of them have to join in.
ragna: And don't hurt them! They're from *here!*
`,
  b4t: `
fern: Ragna! I'm supposed to arrest you!
ragna|morris|kestrel|zeb: Are you going to, Fern?
fern(glad): I haven't decided! I've been sitting on this horse for an hour, not deciding!
> Fern has known Ragna since they were children. She has been engaged to Linus for six years, because the two of them can't agree on a date.
known fern
fern(sad): Linus has joined the Volunteers. He did it for Arlo's sake. He has never even *met* Arlo.
fern(angry): He's standing over there, with a button on. I told him not to, and he said that I can't forbid him. And I can't!
ragna|morris|kestrel|zeb: Then be angry on our side.
fern(angry): Yes! I think I will!
`,
  b4u: `
> A rider among the Volunteers has been turning her horse in circles. Now she comes across the field.
fern: Ragna! It's me! I'm supposed to arrest you, and I've decided that I won't!
> Fern has known Ragna since they were children. She has been engaged to Linus for six years, because the two of them can't agree on a date.
known fern
fern(angry): Linus is standing over there, with a button on. He has joined the Volunteers, and I told him not to. We're not speaking. So I'm on your side!
`,
  b4d: `
octavia: Excuse me! What is going on here? By what right is this lady being arrested?
bolt: Madam, this is a military matter!
octavia(glad): Oh, good. I'm an advocate. Octavia. I was only passing through, but I do have three objections.
known octavia
octavia: Bring me close to the captain. While I raise a point of order, he can't read out any names, and nobody else has to join in.
octavia: I have three of them, so choose well when I use them.
`,
  b4c: `
bg fold thaw smoke
song field
> Behind the last sheep wall nobody follows them any more. It has begun to rain.
left ragna
right fern
fern: He didn't even wave. Linus. I looked twice.
if saw:b4:struck:0
ragna: Nobody got hurt, Fern. Not one of them. He'll have seen that, too.
fi
right octavia
octavia: He had no right to do it. On the other hand, he did have more than twenty men. I'd like to come along, if I may. I want to see how this case ends.
ragna: It's not a *case!* It's Arlo!
octavia: Everything is a case, Miss Krag. That's why I sleep so badly.
right zeb
zeb: Nobody asked me, but somebody opens the mail from Halfway. Not only this letter. All of it, for years.
ragna: You were in the *pantry,* Zeb!
> Ragna looks back at Larkmoor. There is a light in the kitchen window.
ragna(shut): She's not coming after us.
if morris
right morris
morris: No. She'll think that you want to be let go. It's what people do here.
fi
ragna(shut): Fine.
> At the end of the road lies the harbor of Sandwick, and behind it the Sunder, full of drifting ice.
> As soon as a boat can get through, Ragna will cross to Vardal, and go to Krag Hall. She believes that Arlo is there.
> Arlo is on his way to the Stone Field, to speak to the Queen.
`,
  // ================================================================ evenings in camp
  'arlo+siv:1': `
bg L green night
song home
left arlo
right siv
> Siv is cleaning her bow. Arlo has been standing beside the fire for a while.
arlo: I didn't want to disturb you, but I wondered whether you might possibly have a needle, if it isn't any trouble.
siv: Too long.
arlo: I'm sorry. Would you perhaps have a needle?
siv: Still too long.
arlo: ...Do you have a needle?
siv: Shorter.
arlo: Needle?
> She gives him one.
arlo: Thank you very much, Siv. That's very...
siv: Arlo.
arlo: Thanks.
siv(glad): Good.
`,
  'arlo+siv:2': `
bg L green night
song home
left arlo
right siv
siv: There's soup. You want some?
arlo: I don't think that I could eat any more.
> He counts on his fingers. That was nine words.
siv: One word. Say no.
arlo: I'd rather...
siv: No.
arlo: I don't think that I...
siv: You don't want it.
arlo: No.
> It is quiet for a moment. He looks around, as if somebody might have been hurt.
arlo(shock): I said it.
siv: Nobody died.
arlo: What do I do now?
siv(glad): Nothing. That's the point.
`,
  'arlo+siv:3': `
bg L green night
song home
left siv
right arlo
> Siv has been looking at the fire for an hour. Arlo has been sitting beside her and hasn't said a word.
siv: What do you want?
arlo: Nothing, thank you. I'm perfectly...
> He stops. She isn't offering him anything. She is asking him.
arlo: Nobody has ever asked me that. Not like this.
siv: I know.
> It takes him a long time. She waits.
arlo(sad): I'd like to be missed. When I'm late, I mean. I'd like somebody to be angry that I'm late.
> Siv thinks about it. Then she gets up, and puts more wood on the fire.
siv: You were late today.
siv(angry): Don't do it again.
arlo(glad): ...No. I won't.
`,
  'siv+tilda:1': `
bg L green night
song home
left tilda
right siv
tilda: ...and that was my cousin Lisbet's *first* husband. The second one was a baker, and he was allergic to flour, but he only told her after the wedding, and then the goat got in...
> Tilda has been talking for an hour.
tilda: ...so I said, "Lisbet, you can't bury a goat in a wedding dress," and she said... Siv?
siv(shut): ...
tilda(shock): Siv? Are you asleep? *Sitting up?*
> Siv is asleep. She hasn't slept more than two hours a night since Krag Hall.
tilda: Well! I've put people to sleep with worse things.
> She puts a blanket around her. Then she goes on with the story, very quietly, so that Siv won't wake up.
`,
  'siv+tilda:2': `
bg kitchen loft night
song home
> At an inn beside the road. Tilda has a cold, and has lost her voice.
left siv
right tilda sad
tilda(sad): ...
> She points at the menu. She points at her throat. She points at Siv.
siv: No.
tilda(sad): ...
siv: ...Soup.
> Tilda shakes her head. She draws an onion in the air, and then something that could be a goat, and crosses the goat out.
siv: Onion soup. No goat.
> Tilda claps. She draws something large and round, with a smaller one on top of it.
siv: And a snowman.
tilda(angry): ...!
siv: Bread. With cheese.
> When the food has come, Tilda writes something on the table with her spoon. It says, *You talk very nicely.*
siv(shut): Never tell anybody.
> Both of them know that she will.
`,
  'siv+tilda:3': `
bg ^ green night
song night
left siv
right tilda
> The two of them have the first watch. The stars are out.
tilda: I'm going to be quiet now. I want to see what it's like. You do it all the time, and you always look as if there were something in it.
siv: Try.
wait 1
> One minute.
wait 1
> Two minutes. An owl calls. Tilda opens her mouth, and closes it again.
wait 1
> Three minutes.
tilda(shock): I can hear myself *breathe.*
siv: Yes.
tilda(sad): At home there were nine of us at the table. If you were quiet, they thought that you weren't there.
> Siv moves over a little, until their shoulders touch.
siv: I knew you were there.
> Tilda doesn't say anything for another whole minute. Nobody will ever believe her.
`,
  'kestrel+morris:1': `
bg L green night
song home
left kestrel
right morris
kestrel: Hold still. What's this one?
morris(glad): Ah. That's an arrow. Second week of the Ice War. It was a lovely clean shot.
kestrel: And this?
morris: That was a rake.
kestrel: This looks like a bite.
morris: It is a bite. That was a goose. She was in the right, mind you.
> Kestrel writes down a number.
kestrel: Twenty-three. I have never seen anybody so pleased with himself for being hit.
morris: I've been expecting the twenty-fourth for fourteen years. It hasn't come. You can't imagine how well I sleep.
kestrel: You owe me one sensible decision, for the shoulder. I keep a list.
morris: That's a long list you've got there.
kestrel: Nobody ever pays.
`,
  'kestrel+morris:2': `
bg L green night
song home
left morris
right kestrel
morris: I've brought you something. It isn't much. It'll probably break.
> He has a folding chair under his arm. He made it himself.
kestrel: What am I supposed to do with that?
morris: Sit on it.
kestrel: I don't have time to sit. There are two people with fever over there, and somebody has to boil the...
morris: I've boiled it. How long have you been on your feet?
kestrel: Since this morning.
morris: No, I mean, how long?
> Kestrel has to think about it.
kestrel(sad): Nine years.
> She sits down. The chair creaks. Both of them wait, but it holds.
morris(glad): Well, what do you know.
`,
  'kestrel+morris:3': `
bg L green night
song home
left kestrel
right morris
> Kestrel comes with her list. She has put a cross beside one of the names.
kestrel: Morris. I've come to collect. You owe me one sensible decision.
morris: I was afraid of that.
kestrel: In the next battle you stay at the back. You let somebody else be hit for once. That's all I want.
morris: At the back. Right. Behind whom?
kestrel: Behind *anybody.*
morris: That's only fair. A debt's a debt. I'll stay at the back.
> She looks at him for a while.
kestrel: You're going to stand in front of me with that shield again, aren't you?
morris: I expect so. Yes.
> Kestrel tears his page off the list. Then she unfolds the chair, and puts it down beside his.
kestrel(glad): Twenty-four. When it comes, I want to be close by.
`,
  'fern+octavia:1': `
bg L green night
song home
left octavia
right fern
octavia: Let's do this properly. On the left we write what speaks for marrying Linus, and on the right what speaks against it. Go on.
fern: He folds his socks.
octavia: For or against?
fern: I don't *know!* That's the problem!
> An hour later both sides of the sheet are full.
octavia: "He listens when I talk about horses." For. "He listens when I talk about horses, and then makes a list." Against. Twenty-two, and twenty-two.
fern(shock): It comes out *even?*
octavia: It nearly always does. It's a terrible thing to know.
fern: Six years, Octavia! And in March he goes and signs up with the Volunteers in one single afternoon!
octavia: Did he make a list for that?
fern(sad): ...Yes. He showed me. It was a really good list.
`,
  'fern+octavia:2': `
bg L green night
song home
left fern
right octavia
fern(glad): Now you!
octavia: Now I what?
fern: A list! On the left what you want, and on the right what you don't want. I'm writing. Go!
octavia: Well, one could say that a warm room is desirable. On the other hand...
fern: No other hand! What do *you* want?
octavia: I can tell you what speaks for it.
fern: For *what?*
> Octavia opens her mouth, and closes it again. That doesn't happen often.
octavia(sad): I've argued four hundred cases, Fern. In every one of them I could have stood on the other side. I'm never sure that I was right. Not once. I lie awake and count them.
> Fern looks at the sheet. The left side is empty. She writes something on it, and gives it to her.
octavia: "Sleep." ...That's a very short list.
fern: It's a start!
`,
  'fern+octavia:3': `
bg L green night
song home
left octavia
right fern
> Fern has both lists in her hand. The corners are worn, because she has read them so often.
fern: I've looked at it from every side. It still comes out even. It'll *always* come out even, won't it?
octavia: Yes. I've been meaning to tell you. If you write down enough reasons, they always do.
fern: Then what's it good for?
octavia: I have been asking myself that for eleven years.
> Fern holds the two sheets over the fire. She looks at Octavia.
octavia(shock): That's the only copy.
fern: I know!
> She lets go. They burn quickly.
fern(glad): I'm going to ask him the next time I see him. I'll just *ask* him, and then I'll see what I do! And you?
octavia: I'm going to lie down now, and I'm not going to count anything.
> Octavia sleeps until noon. Nobody wakes her. Fern has told them that it's the law.
`,
};
