/**
 * What became of everybody (SPOILERS): the pages after the last battle. A text may only name people the story can't lose (`plot` in `cast.ts`), and people of the towns;
 * what somebody does together with a friend stands in `TOGETHER` and is only read out if both are there and as close as they can get.
 */
import { version } from './script.ts';
import { pair } from '../rules/battle.ts';
import type { Game } from '../game/save.ts';
import { CAST } from './cast.ts';

type Fate = { as: string; text: string };
/** in the order in which they came along */
export const FATES: Record<string, Fate> = {
  tamsin: {
    as: 'Tamsin, Banneret of Larkmoor',
    text: 'She went home and ate breakfast. The bare pole stands beside the door of the hall, and people tie things to it when they feel like it, and take them off again. She still asks everybody. It takes forever, and she has never been sorry about it.',
  },
  garrick: {
    as: 'Garrick, who may sit down now',
    text: 'He never commanded anybody again. He mended the fence behind the hall, and then the one beside it. When people ask him what he did in the war, he says that he slept badly. When Tamsin asks him, he tells her.',
  },
  edda: {
    as: 'Edda, the best shot in Larkmoor',
    text: 'She said that she would stay until she no longer wanted to. She has a room with a window to the south, a drawer full of green hair ribbons, and a standing offer to tell the banneret when she is wrong. She uses it about twice a day.',
  },
  hob: {
    as: 'Hob Tallow, candle maker',
    text: 'He took over the shop, and he makes very good candles. Every evening at nine he goes around the village once and counts the windows. Nobody ever asked him to. If a window is dark, he knocks.',
  },
  corbin: {
    as: 'Corbin Vale, in no hurry',
    text: "He rode home to Dunmere, and stopped at every inn on the way, because he had promised himself to see where he was going for once. He carries the king's mail now. It is never late, and it always smells a little of egg.",
  },
  wystan: {
    as: 'Wystan Fell, captain of Dunmere',
    text: 'The garrison of Dunmere asked him to be its captain. He said that he would think about it, and they waited, since they knew him. The gate of Dunmere stands open during the day. He says that way you can see better who is coming.',
  },
  linnet: {
    as: 'Linnet, Sister of no house at all',
    text: 'She has a cart, a mule and a list of towns that have nobody who can bandage a hand. She stays until somebody there can. The list is getting shorter, and she drinks her tea while it is still hot, now and then.',
  },
  finch: {
    as: 'Finch, a lock and key man',
    text: 'He turned sixteen, and there was cake. He opens doors for people who have lost their keys, and he only looks around a little. In the cemetery of Saint Avis there are nine new stones with his words on them. People come from two valleys away to laugh there, and then they stay for a while.',
  },
  magnus: {
    as: 'Magnus Holt, ferryman',
    text: 'There is a ferry at the ford of Ashwater again. He goes back and forth, and he sings in the fog. Lately somebody on the other bank has begun to join in, badly, and he has never found out who it is. He hopes that he never will.',
  },
  nadira: {
    as: 'Nadira Sool, by her own wish',
    text: 'Her contract ran out in the spring. She read it one more time, put it into the stove, and stayed for breakfast. People bring her their papers from as far away as the coast, and she shows them the line that lets them out. If there is none, she writes one in.',
  },
  lucan: {
    as: 'Lucan, Lord of Ferrers',
    text: 'Twice a month he rides to Calloway and signs what he has read three times before. In Ferrers he had the gallery of his ancestors moved a little, to make room for a picture of the town. He has learned to cook four things. One of them is good.',
  },
  signe: {
    as: 'Signe Arvid, and Butter',
    text: 'She won back everything that she had ever lost in a bet, and lost it again the same evening. Butter has a nest on the roof of a very old castle, and no one there has dared to tell him that it is the chapel. Every child in the valley has been up there once.',
  },
  emeric: {
    as: 'Emeric Quill, who asks first',
    text: 'The college wanted to give him his chair back, and he asked for a table instead, a long one with benches. Anybody may sit down there and say what they need to know. On one day of each week he puts everything down and eats something.',
  },
  rhosyn: {
    as: 'Rhosyn Dacre, captain of her own wing',
    text: 'if saw:s13:struck:1|saw:s13:struck:2|saw:s13:struck:3|saw:s13:struck:4\nWhoever is left of her wing came back to her one by one, and each of them had something to say to her first.\nelse\nHer wing came back to her one by one, and each of them had something to say to her first.\nfi\n She stood there and let them say it. They fly along the coast now and look for ships in trouble. Mabyn sings while they do it. Thimble has learned to bear it.',
  },
  perpetua: {
    as: 'Mother Perpetua, who is resting',
    text: 'She signs for the king every second week, and she says no to about half of it. The bell of Saint Avis is rung by whoever happens to be awake. In the garden the turnips have never been so large. She has told heaven about them, in detail.',
  },
  wren: {
    as: 'Wren, by the front door',
    text: 'She went back to Saint Avis in the daytime, with a bag of money and a very straight face, and paid for one window. She has a room there. She is hardly ever in it, but she says goodbye now, and it is always the front door.',
  },
  ysmay: {
    as: 'Ysmay Thrupp, a very bad witch',
    text: 'Her curses still do nothing, and business has never been better. People sit down, tell her whom they would like to see covered in boils, drink a bowl of soup, and go home in a better mood. The cat approves of nobody, and sleeps on everybody.',
  },
  tolly: {
    as: 'Tolly Birch, baker',
    text: 'He gets up at three in the morning, because he wants to. The rolls are often crooked. He says that they are supposed to be. When somebody in Larkmoor wakes up at night and is not sure where he is, there is a light on at the bakery.',
  },
  jory: {
    as: 'Jory Larke, piper',
    text: 'The forbidden song was sung on the steps of the palace, by nine thousand people who mostly had the words wrong. Jory stood behind a pillar and listened. Afterwards an official came and wanted to know whether there was a second verse.',
  },
  idris: {
    as: 'Idris Sool, two thousand miles from home',
    text: 'He wrote to his mother that the roof was paid for, and that he had seen snow. Then he bought a mule and set out for home, by way of every place that anybody had told him about. By the last letter he has got as far as the first inn. He says that it is an excellent inn.',
  },
  ambrose: {
    as: 'Ambrose Pell, author',
    text: 'He wrote down the names of everybody who had sworn, all forty thousand, and where they went afterwards. It took him three years. Behind most of them it says "home." The book lies open in the hall of the college, and people come and turn the pages.',
  },
  ottilie: {
    as: 'Dame Ottilie Brandt, with forty windows',
    text: 'She had all the shutters in her house opened, also those in the two rooms on the south side. She asks what everything costs, as she always did, and the king has made her promise to sit in the front row and do it aloud.',
  },
  isaura: {
    as: 'Isaura Crane, who says no',
    text: 'The city of Calloway was to choose the third person who signs for the king, and it took nine weeks and a great deal of shouting. They chose her. She said no. They asked her why, and she told them, and it took an hour. Then they chose her again.',
  },
  percival: {
    as: 'Sir Percival Fairlawn, host',
    text: 'The tower is open every day but Monday. He loses about half of his fights there, honestly, and he writes down every one of them with a drawing. He has never been so happy in his life, or so blue about the ribs.',
  },
};
/** two people who have told each other everything */
export const TOGETHER: Record<string, string> = {
  'edda+tamsin': 'Edda has never listened to Tamsin again, exactly as she promised.',
  'garrick+tamsin':
    'When the two of them walk up the hill together, Tamsin goes on the left side. Now and then she taps his shoulder. He always stops, and there is always something to see.',
  'lucan+tamsin':
    'On every first of the month a list arrives from Ferrers. The first line is always whether Tamsin has eaten. She sends it back with a drawing of her lunch.',
  'hob+tamsin': "Hob has made Tamsin a second candle, so that she can look at the first one. She hasn't lit that one either.",
  'nadira+tamsin': 'Nadira still sees after every fight whether Tamsin is all right. There are no fights any more, so she does it after breakfast.',
  'corbin+wystan':
    "The blanket is still in one piece. Whoever comes to Dunmere can see it hanging out of the captain's window, beside two pairs of very old socks.",
  'finch+linnet':
    'He has the lamp lit when she comes home, and he pretends that he was awake anyway. She brings him the torn things from three towns, and the thimble is always in her pocket.',
  'hob+linnet': 'When the cart stands in Larkmoor, Hob counts her last. Then he sits down for a minute, and there is tea.',
  'edda+wystan':
    'There is an arrow over the fireplace that was never shot. The note is still in it. On long evenings Edda reads the others aloud, and Wystan goes out to see to the horses.',
  'hob+magnus': 'Once a year Hob comes down to the river, and they sing all nine verses. The horses are taken to the next village beforehand.',
  'finch+magnus':
    "In the summer Finch throws the rope for the ferry. He is paid in soup. A marigold turns up in the ferryman's hat every morning, and nobody has ever seen how.",
  'corbin+nadira': 'Nadira taught him to boil an egg in the end. It took him longer than the wrist.',
  'emeric+nadira':
    'The contract that they wrote together hangs over the long table. Forty-one people have signed at the bottom by now. All of them carry something.',
  'lucan+signe':
    'She never did leave Ferrers. When somebody asks whether they are married, he turns red and she says, "Since Tuesday." It has been Tuesday for years.',
  'emeric+linnet':
    'She sends him questions from the road, and he sends her answers, and a clean towel. In the meantime both of them have fallen asleep over the letters.',
  'edda+signe':
    'Twice a year somebody shoots the apple off the church tower of Larkmoor from the back of a gryphon. Edda says every time that she had her eyes open.',
  'rhosyn+signe':
    'They built the ledge bigger. Two riders live up there, one gryphon and one wyvern, and there are guests nearly every night. Nobody walks around in the dark any more.',
  'rhosyn+tamsin':
    'Tamsin went along when Rhosyn stood in front of her wing. Rhosyn had said no. She carried the pole that day, and Tamsin had to stand beside it.',
  'hob+rhosyn':
    'He still says eleven names every evening, after the horses. She says the twelfth, wherever she is:\nif saw:s13:struck:1|saw:s13:struck:2|saw:s13:struck:3|saw:s13:struck:4\n"One Hob. He\'s here."\nelse\n"One Hob. Nobody\'s missing."\nfi',
  'linnet+perpetua':
    'Every town on the list sends a turnip to Saint Avis at harvest time. Linnet put them up to it. Perpetua knows exactly who it was, and prays for her, a little ironically.',
  'magnus+perpetua': 'He has got beyond "Hello" by now. The eel is mentioned often.',
  'finch+wren': 'Each of them has a letter that the other one wrote. They are full of mistakes. They have been offered money for them, and refused.',
  'linnet+wren': 'When Wren goes away she wakes Linnet up first. She is made to take two sandwiches along, every time.',
  'emeric+ysmay': 'He put her into his book. It is one page, and it is the best one in it. She says that he left out the soup.',
  'nadira+ysmay': 'On Thursdays Nadira stands in the door of the shop. There have been no ropes so far, but the soup is good, and a contract is a contract.',
  'hob+tolly': 'At midnight Hob walks past the bakery and says a name, not very loudly. From inside somebody says, "Here."',
  'edda+tolly':
    'On the evening before the first snow two people hop once around the well of Larkmoor. By now the children do it, too, and nobody knows any more where the custom comes from.',
  'finch+tolly': 'Number four hundred and six has a stone of its own behind the bakery. It is very small, and there is a very good spoon carved on it.',
  'jory+magnus':
    'The song about the lantern took four years. It has a verse for each stone of the ford. When it is sung on the ferry, Magnus goes across once more than he needs to.',
  'corbin+jory': 'The song about the egg has nineteen verses now. All of them are true. Corbin insists on that, and does what he can.',
  'jory+ysmay': 'There are two cups on her table. Jory plays slowly, when he comes by, and neither of them tries to make it go away.',
  'idris+nadira':
    'She sent her mother a contract for a visit, in three copies. It was signed and came back with a cake. In the autumn she set out after him. She caught up with him at the second inn, and he laughed all the way home.',
  'idris+wren': 'Wherever he stops, he writes down what faces people make when they open a letter. He sends the best ones to Wren.',
  'idris+wystan':
    'Wystan stands one step to the side now, and next to people. The whole garrison of Dunmere has learned it from him, and he says who showed him.',
  'ambrose+emeric':
    'The second chapter was argued about for eleven years. When it was finally printed, there were two versions of it, side by side, and both of them had signed both.',
  'ambrose+linnet': 'She remembers the dog named Bishop, and he remembers everybody else. In the summer he drives the mule for her, and looks after his eyes.',
  'ambrose+tolly': 'He gets a loaf of bread from Larkmoor every week. There is a list of quiet things in it, on a piece of paper. It has got very long.',
  'lucan+ottilie':
    'She fetched the brown horse in person, and stayed for supper. There was cake. She has been back for the horse nine times now, and has forgotten it every time.',
  'garrick+ottilie':
    'The window does not stick any more. He says that he would like to keep an eye on it for a while. He brings his own bread, and she does the onions.',
  'ottilie+percival': 'They found the butcher of Lower Fenwick. He won in under a minute. All three of them talk about it as the best day of their lives.',
  'corbin+percival':
    'The race around Fairlawn is held every May. It has a rule on every signpost. Nobody has ever won it, and the ladle is polished once a year.',
  'hob+percival': 'In the tower the guests are counted at night, from both ends, and wished a good night by name. Both of them count each other.',
  'garrick+magnus': 'Two old gentlemen go for a walk with sticks along the Ash. There is not a thistle left between Ashwater and the sea.',
  'garrick+isaura': 'If one of them goes quiet, the other one asks. Twice. There is a rule about it, and she has it in writing.',
  'isaura+tamsin':
    'She writes to Tamsin on the first of every month. It is a list of things that Tamsin has done wrong. Tamsin reads it aloud at breakfast, and is usually in a good mood for the rest of the day.',
  'isaura+rhosyn':
    "Every now and then a wyvern lands in the courtyard of the palace, where that isn't allowed, and somebody shouts at the third regent for an hour. Then they have supper.",
};
/** those who didn't walk along, and what they are called */
export const OTHERS: [face: string, name: string, text: string][] = [
  [
    'pask',
    'Commodore Pask',
    'He has a desk at the landing of Calloway, and a very long book. It says who went home, on which boat, and at what minute. Whoever is looking for somebody goes to him first. He has asked for a second chair, because people sit down when he finds the name.',
  ],
  [
    'maule',
    'Lord Maule and his son',
    'He rode to Calloway without a single soldier and fetched his son home. They did not talk on the way. At the last inn the old man asked him what he thought about it all, and then he listened until it got light. It was the first time, and it was not the last.',
  ],
  [
    'locke',
    'Wenna Locke',
    "She has forty-four names on a list, and a room for each of them, in the house where her court used to be. Whoever has no home to go back to can live there. They may all come and go as they like. She writes it down, but she doesn't ask why.",
  ],
  [
    'kerr',
    'Aldith Kerr',
    "She came to a lecture of Emeric's and sat in the last row. Afterwards she asked him for the end of the line that she had left out, and he read it to her. She was quiet for a long time. Then she asked if she might wash the ink pots, and she has done it every day since.",
  ],
  [
    'pomfret',
    'Baron Pomfret',
    'He got his keep back, with a bill for everything that had been broken in it. He has rented it out for weddings. He counts the spoons himself, and it is said that he has cried twice.',
  ],
  [
    'osric',
    'Osric',
    'He has climbed every tree in the palace garden and fallen out of two of them. On his twelfth birthday he told the three who sign for him that he would like another year, if they could spare it. They argued about it, and he listened, and he was very pleased.',
  ],
  [
    'maud',
    'Maud and Nia',
    'The village at the end of the Salt Road has its lamps lit. Maud cooks for whoever comes by. There are thirty-one children there, and she counts them every evening, although Nia has already done it.',
  ],
  [
    'roake',
    'Anselm Roake',
    "He carries pots for the soup kitchen at the White Bridges. He doesn't sleep very well. The others there don't, either, and so there is always somebody to talk to at three in the morning.",
  ],
  [
    'veyne',
    'Aldous Veyne',
    'He was buried under a tree where children play and make a terrible noise. There was some argument about what should be on the stone. In the end it says: "He counted us. There were more."',
  ],
];
/** those who fell for good, in Classic: what is left of them */
export const GONE: Record<string, string> = {
  hob: 'The windows of Larkmoor are counted every evening at nine. The children take turns. They have been told to do it twice.',
  corbin: 'At every inn between Larkmoor and Dunmere there is a story about him and an egg. No two of them agree.',
  wystan: 'The gate of Dunmere stands open during the day. Nobody there wants to be the one who shuts it.',
  magnus: 'There is a lantern at the ford of Ashwater. Whoever crosses in the fog is asked to sing, however badly.',
  nadira: "Her last contract hangs framed in the hall. All that she had left to do is crossed out, in Tamsin's handwriting.",
  signe: 'Butter still comes to the roof of the church in the evening, and looks south. Somebody always has a fish for him.',
  wren: 'In Saint Avis a window has never been mended. They have put a lamp beside it, and they leave it open.',
  ysmay: 'On Thursdays there is soup in front of her door. Nobody knows who cooks it. The cat allows it.',
  tolly: 'His mother bakes one crooked roll every morning. It always goes first.',
  jory: 'His songs are sung wherever they used to be forbidden. Nearly everybody has the words wrong, and he would have hated it.',
  idris: 'A letter went two thousand miles, and a mother has it. It says how he laughed.',
  ottilie: 'All the shutters in her house are open. She left it to the town, with a list of what everything costs.',
  isaura: 'In the palace there is a chair that nobody sits down on. It is for whoever has to say no.',
  percival: 'The first floor of the tower is named after him. New guests are told that he was never ill a day in his life.',
};
export type Page = { faces: string[]; name: string; text: string[]; gone?: boolean };
/** page by page, for this company: first everybody who came along and is still there, then those who fell, and the others at the end */
export function after(g: Pick<Game, 'co' | 'lost' | 'away' | 'seen'>): Page[] {
  const order = Object.keys(FATES),
    // (some of it goes by what happened in a battle)
    who = { here: new Set(g.seen), gone: new Set<string>() },
    said = (t: string) => version(t, who),
    // whoever the story can't lose is only hurt, and gets well again
    there = new Set([...g.co.units.map((u) => u.id), ...g.away.map((u) => u.id), ...g.lost.filter((id) => CAST[id]?.plot)]),
    ties = (h: string) =>
      order
        .slice(order.indexOf(h) + 1)
        .filter((o) => there.has(o) && (g.co.ranks[pair(h, o)] ?? 0) >= 3 && TOGETHER[pair(h, o)])
        .map((o) => ({ o, text: TOGETHER[pair(h, o)]! })),
    bakery: Page = g.seen.includes('saw:c22:found:fennimore')
      ? {
          faces: ['dorrit', 'fennimore'],
          name: 'Dorrit Birch',
          text: [
            'She puts two rolls aside every morning. One is for a man who was a captain once and works in the mill now.',
            'The second one is for her. He sees to it that she sits down.',
          ],
        }
      : {
          faces: ['dorrit'],
          name: 'Dorrit Birch',
          text: ['She puts two rolls aside every morning, for whoever comes by and looks as if he had been standing for a long time.'],
        };
  return [
    ...order
      .filter((h) => there.has(h))
      .map((h): Page => {
        const close = ties(h);
        return { faces: [h, ...close.map((q) => q.o)], name: FATES[h]!.as, text: [FATES[h]!.text, ...close.map((q) => q.text)].map(said) };
      }),
    // the city chooses her, whether she ever came along or not
    ...(there.has('isaura') || g.lost.includes('isaura') ? [] : [{ faces: ['isaura'], name: FATES.isaura!.as, text: [FATES.isaura!.text] }]),
    ...order
      .filter((h) => !there.has(h) && g.lost.includes(h) && GONE[h])
      .map((h): Page => ({ faces: [h], name: CAST[h]!.name, text: [GONE[h]!], gone: true })),
    ...OTHERS.flatMap(([face, name, text]): Page[] => [...(face === 'roake' ? [bakery] : []), { faces: [face], name, text: [text] }]),
  ];
}
