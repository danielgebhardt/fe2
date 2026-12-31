/**
 * Who is who (SPOILERS): everybody with a name and every important thing, in what the story has told so far and never more.
 * `from` = the scene that tells it (or the first of several). In that scene stands a cue, `known <id>`, right behind the line after which nothing in the text is ahead of the story any more:
 * whoever taps a name while people talk reads only what has been said by then. `by` = only for the company that knows it: until chapter 13 the two know different things.
 */
import type { Game } from '../game/save.ts';
import { BATTLES } from './battles.ts';
import { nameOf } from './people.ts';

type Told = { from: string | string[]; text: string; by?: string };
export type Who = { id: string; thing?: string; told: Told[] };
export const WHO: Who[] = [
  {
    id: 'arlo',
    told: [
      { from: 'b0a', text: 'He was born in Estmark. When he was six, he was given to Vardal as a guest, for the Peace. He has lived at Krag Hall ever since.' },
      {
        from: 'b1a',
        by: 'arlo',
        text: 'He was born in Estmark, and has been a guest at Krag Hall in Vardal since he was six. Vardal says that Estmark has broken the Peace, and by its terms Arlo has to die for that. He has run away.',
      },
      {
        from: 'b3a',
        by: 'ragna',
        text: 'The son of the Hales of Estmark, a guest at Krag Hall in Vardal since he was six. For fourteen years Ragna never got closer to him than a hundred steps, but they write to each other four times a year.',
      },
    ],
  },
  {
    id: 'ragna',
    told: [
      {
        from: 'b0a',
        text: 'The daughter of Gunnar Krag of Vardal. She was given to Estmark as a guest when Arlo was given to Vardal. For fourteen years he only ever saw her from a hundred steps away.',
      },
      {
        from: 'b3a',
        by: 'ragna',
        text: 'The daughter of Gunnar Krag of Vardal. When she was six, she was given to Estmark as a guest, for the Peace. She grew up with the Hales on their farm, Larkmoor.',
      },
    ],
  },
  {
    id: 'gunnar',
    told: [
      {
        from: 'b0a',
        text: "The Lawspeaker of Vardal: he knows the law and says what it is. He is Ragna's and Stellan's father, and Arlo grew up in his house.",
      },
      {
        from: 'b1a',
        by: 'arlo',
        text: "The Lawspeaker of Vardal, and Ragna's and Stellan's father. He had given his word to kill the guest of his house if the Peace was broken. He has taken it back, and told Arlo to go to Josephine.",
      },
    ],
  },
  {
    id: 'stellan',
    told: [
      { from: 'b0a', text: "Gunnar's son, and as good as a brother to Arlo. They grew up in the same house." },
      { from: 'b0c', text: "Gunnar's son, and as good as a brother to Arlo. He pulled Arlo out of the water when the ice broke." },
      {
        from: 'b1c',
        by: 'arlo',
        text: "Gunnar's son, and as good as a brother to Arlo. He has given his own word to kill the guest of his house, although nobody made him.",
      },
    ],
  },
  {
    id: 'bodil',
    told: [
      {
        from: 'b0a',
        text: "The housekeeper of Krag Hall. She stood in the shield line when she was young. She was Ragna's nurse, and has looked after Arlo since the day after Ragna left.",
      },
    ],
  },
  {
    id: 'einar',
    told: [
      { from: 'b0a', text: 'A young man who looks after the horses at Krag Hall. He has lent Arlo his gloves.' },
      {
        from: 'b0c',
        text: 'He looked after the horses at Krag Hall and lent Arlo his gloves. He was killed on the ice on March 1, by men in the red coats of Estmark.',
      },
    ],
  },
  {
    id: 'josephine',
    told: [
      {
        from: 'b0a',
        text: 'The Peacemaker. She ended the Ice War with the Peace, and brought both children across the ice. She lives on Halfway and speaks for neither country.',
      },
      {
        from: 'b2a',
        by: 'arlo',
        text: 'The Peacemaker. She ended the Ice War with the Peace, and brought both children across the ice. She has offered Arlo a place on Halfway where nobody will find him.',
      },
      {
        from: 'b4a',
        by: 'ragna',
        text: "The Peacemaker. She ended the Ice War with the Peace, and brought both children across the ice. She has laid a button from Arlo's coat in front of the Three, and since then all of Estmark has believed that he is dead.",
      },
    ],
  },
  {
    id: 'siv',
    told: [
      {
        from: 'b1a',
        text: "A seal hunter who never says more than she has to. She helps Arlo because he once brought her mother a letter and read it to her, since her mother couldn't read.",
      },
    ],
  },
  { id: 'torsten', told: [{ from: 'b1a', text: 'The huntsman of Krag Hall. He believes in the word, and in nothing else.' }] },
  {
    id: 'tilda',
    told: [
      {
        from: 'b2a',
        text: 'A healer in Sildvik, and the ninth of nine daughters. She likes to talk, and she has never been able to keep a secret. She says so beforehand.',
      },
    ],
  },
  {
    id: 'egil',
    told: [
      {
        from: 'b2a',
        text: 'A big fisherman in Sildvik who laughs easily. He hid Arlo in his net loft. He never sets foot on the ice, not even where it would hold a horse.',
      },
    ],
  },
  {
    id: 'queen',
    thing: 'The Queen of Vardal',
    told: [
      { from: 'b0a', text: 'She rules Vardal.' },
      {
        from: 'b2a',
        by: 'arlo',
        text: 'She rules Vardal. On April 10 the clans meet on the Stone Field, and everybody thinks that she will give her word for war there.',
      },
    ],
  },
  {
    id: 'harriet',
    told: [
      { from: 'b3a', text: "Arlo's mother. She runs the farm Larkmoor in Estmark, and she raised Ragna." },
      {
        from: 'b4a',
        by: 'ragna',
        text: "Arlo's mother. She runs the farm Larkmoor in Estmark, and she raised Ragna. She signed the Peace, with the sentence in it that says that the guest has to die.",
      },
    ],
  },
  {
    id: 'lieutenant',
    thing: 'The silent lieutenant',
    told: [{ from: 'b0a', text: "She wears the white coat of the Strait Guard, carries Josephine's cups, and never says a word." }],
  },
  {
    id: 'guard',
    thing: 'The Strait Guard',
    told: [{ from: 'b0a', text: 'Men and women from both countries in white coats. They live on Halfway, and keep the peace on the ice and at sea.' }],
  },
  {
    id: 'leonard',
    thing: 'Leonard Hale',
    told: [
      {
        from: 'b3a',
        by: 'ragna',
        text: "Harriet's husband and Arlo's father. He died four years ago. Ragna wrote to Arlo about it, and he never said a word about it in his letters.",
      },
    ],
  },
  {
    id: 'morris',
    told: [{ from: 'b3a', text: 'The gardener of the Hales, and a soldier in the Ice War. He expects the worst, and is pleasantly surprised every day.' }],
  },
  {
    id: 'kestrel',
    told: [
      {
        from: 'b3a',
        text: 'A surgeon who was a foundling in the abbey of Saint Avis, where everybody is named after a bird. She keeps a list of who owes her a sensible decision.',
      },
    ],
  },
  {
    id: 'three',
    thing: 'The Three',
    told: [
      { from: 'b3a', text: 'Estmark has no king. Three people speak for it: Barnard Pike, Lady Cressida and Abbess Sparrow. All three have to sign a law.' },
    ],
  },
  {
    id: 'pike',
    told: [{ from: 'b3a', text: 'One of the Three who speak for Estmark, chosen by the city. A friendly man who always agrees with whoever spoke last.' }],
  },
  {
    id: 'cressida',
    told: [
      {
        from: 'b3a',
        text: 'One of the Three who speak for Estmark. She is always worried, and votes for whatever sounds safest. She never signs for anybody else.',
      },
    ],
  },
  {
    id: 'sparrow',
    told: [{ from: 'b3a', text: 'One of the Three who speak for Estmark, and the abbess of Saint Avis. She is very old, and she votes no on principle.' }],
  },
  {
    id: 'zeb',
    told: [
      {
        from: 'b4a',
        text: 'A boy who was found in the pantry of Larkmoor, with cake on his chin. He knows every kind of seal, and sees when somebody has opened a letter and closed it again.',
      },
    ],
  },
  {
    id: 'fern',
    told: [
      {
        from: ['b4t', 'b4u'],
        text: "A rider who has known Ragna since they were children, and does everything fast. She has been engaged to Linus for six years, because they can't agree on a date.",
      },
    ],
  },
  {
    id: 'octavia',
    told: [
      {
        from: 'b4d',
        text: 'An advocate from Calloway, the city of the Three. She argues both sides of every case so well that she never knows who was right.',
      },
    ],
  },
  {
    id: 'bolt',
    told: [{ from: 'b4b', text: 'Captain Rufus Bolt of the Volunteers, the new army of Estmark. He has a splendid uniform, and has never seen a battle.' }],
  },
  {
    id: 'peace',
    thing: 'The Peace of Halfway',
    told: [
      {
        from: 'b0a',
        text: 'It ended the Ice War fourteen years ago. Each country gave the other one a child as a guest: Estmark gave Arlo, and Vardal gave Ragna. If a country breaks the Peace, the guest whom it gave has to die.',
      },
      {
        from: 'b3a',
        by: 'ragna',
        text: 'It ended the Ice War fourteen years ago. Each country gave the other one a child as a guest: Estmark gave Arlo, and Vardal gave Ragna.',
      },
      {
        from: 'b4a',
        by: 'ragna',
        text: 'It ended the Ice War fourteen years ago. Each country gave the other one a child as a guest: Estmark gave Arlo, and Vardal gave Ragna. If a country breaks the Peace, the guest whom it gave has to die.',
      },
    ],
  },
  {
    id: 'thaw',
    thing: 'The Night of the Thaw',
    told: [
      { from: 'b0a', text: 'The night on which the Ice War ended. Both armies were camped on the ice when it broke, and nine thousand soldiers drowned.' },
    ],
  },
  { id: 'light', thing: 'The Light', told: [{ from: 'b0a', text: 'It burns in the lighthouse on Halfway, and both coasts can see it.' }] },
  {
    id: 'sunder',
    thing: 'The Sunder',
    told: [{ from: 'b0a', text: 'The strait between Vardal and Estmark. It is thirty miles wide, and in a hard winter it freezes from shore to shore.' }],
  },
  {
    id: 'word',
    thing: 'A word in Vardal',
    told: [
      {
        from: 'b1a',
        text: 'In Vardal what somebody has said before witnesses is law. A stone is laid for it, and it lies there until the word has been kept.',
      },
    ],
  },
  {
    id: 'letters',
    thing: 'The letters',
    told: [
      { from: 'b0a', text: 'Arlo and Ragna write to each other four times a year.' },
      {
        from: 'b2a',
        text: "Arlo and Ragna write to each other four times a year. Josephine's people collect the mail and see to it that the letters get across.",
      },
    ],
  },
];
/** the game whose people are talking now (the pages of a scene ask it), and which cues have been passed since it was opened: `b1a:arlo` */
export const playing: { g: Game | null; cues: Set<string> } = { g: null, cues: new Set() };
type Knows = Pick<Game, 'done' | 'next' | 'battle' | 'defeat'> & Partial<Pick<Game, 'troop'>>;
/** Whether a scene lies behind the player for certain. What is told in the middle of a battle by somebody who joins counts as soon as they stand on our side; the scene itself is played again if the game was closed in it. */
export function heard(g: Knows, scene: string, id = ''): boolean {
  const at = /^[a-z]+\d+/.exec(scene)![0],
    d = BATTLES[at]!;
  if (g.done.includes(at)) return true;
  if (scene === d.after) return false;
  if (g.next?.id === at && g.next.part === 'after') return true;
  if (![g.battle?.id, g.defeat?.id].includes(at)) return false;
  return scene === d.before || scene === d.opening || !!g.battle?.units.some((u) => u.id === id && u.side === 'player');
}
const told = (g: Knows, w: Who, t: Told): boolean =>
  (!t.by || t.by === g.troop) && [t.from].flat().some((scene) => heard(g, scene, w.id) || (g === playing.g && playing.cues.has(`${scene}:${w.id}`)));
/** what the company that is being played knows about somebody by now */
export const about = (g: Knows, w: Who): string | undefined => w.told.filter((t) => told(g, w, t)).at(-1)?.text;
export const titled = (w: Who) => w.thing ?? nameOf(w.id);
/** everybody and everything that has come up, those with a face first */
export const known = (g: Knows): Who[] => WHO.filter((w) => about(g, w)).sort((p, q) => Number(!!p.thing) - Number(!!q.thing));
