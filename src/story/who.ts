/**
 * Who is who (SPOILERS): everybody with a name and every important thing, in what the story has told so far and never more.
 * `b2` = from the first scene of that battle on, `b2+` = once it is won and the scene after it has begun. `by` = only for the company that knows it: until chapter 13 the two know different things.
 */
import type { Game } from '../game/save.ts';
import { nameOf } from './people.ts';

type Told = { from: string; text: string; by?: string };
export type Who = { id: string; thing?: string; told: Told[] };
export const WHO: Who[] = [
  {
    id: 'arlo',
    told: [
      {
        from: 'b0',
        text: 'He was born into the Hale family of Estmark. When he was six, he was given to Vardal as a guest, for the Peace. He has lived at Krag Hall ever since.',
      },
      {
        from: 'b1',
        by: 'arlo',
        text: 'He was born into the Hale family of Estmark, and has been a guest at Krag Hall in Vardal since he was six. The Peace is broken, and by its terms he has to die for it. He has run away.',
      },
      {
        from: 'b3',
        by: 'ragna',
        text: 'The son of the Hales of Estmark, a guest at Krag Hall in Vardal since he was six. Ragna has never met him, but they write to each other four times a year.',
      },
    ],
  },
  {
    id: 'ragna',
    told: [
      {
        from: 'b0',
        text: 'The daughter of Gunnar Krag of Vardal. She was given to Estmark as a guest when Arlo was given to Vardal. He has only ever seen her from a hundred steps away.',
      },
      {
        from: 'b3',
        by: 'ragna',
        text: 'The daughter of Gunnar Krag of Vardal. When she was six, she was given to Estmark as a guest, for the Peace. She grew up with the Hales on their farm, Larkmoor.',
      },
    ],
  },
  {
    id: 'gunnar',
    told: [
      {
        from: 'b0',
        text: "The Lawspeaker of Vardal: he knows the law and says what it is. He is Ragna's and Stellan's father, and Arlo grew up in his house.",
      },
      {
        from: 'b1',
        by: 'arlo',
        text: "The Lawspeaker of Vardal, and Ragna's and Stellan's father. He turned his back so that Arlo could get away, and told him to go to Josephine.",
      },
    ],
  },
  {
    id: 'stellan',
    told: [
      { from: 'b0', text: "Gunnar's son, and as good as a brother to Arlo. They grew up in the same house." },
      { from: 'b0+', text: "Gunnar's son, and as good as a brother to Arlo. He pulled Arlo out of the water when the ice broke." },
      {
        from: 'b1+',
        by: 'arlo',
        text: "Gunnar's son, and as good as a brother to Arlo. He has given his word to kill the guest of his house. In Vardal nobody can take back their word.",
      },
    ],
  },
  {
    id: 'bodil',
    told: [
      {
        from: 'b0',
        text: "The housekeeper of Krag Hall. She stood in the shield line when she was young. She was Ragna's nurse, and has looked after Arlo since the day after Ragna left.",
      },
    ],
  },
  {
    id: 'einar',
    told: [
      { from: 'b0', text: 'A young man who looks after the horses at Krag Hall. He has lent Arlo his gloves.' },
      {
        from: 'b0+',
        text: 'He looked after the horses at Krag Hall and lent Arlo his gloves. He was killed on the ice on March 1, by men in the red coats of Estmark.',
      },
    ],
  },
  {
    id: 'josephine',
    told: [
      {
        from: 'b0',
        text: 'The Peacemaker. She ended the Ice War and brought both children across the ice. She lives on Halfway and speaks for neither country.',
      },
      {
        from: 'b2',
        by: 'arlo',
        text: 'The Peacemaker. She ended the Ice War and brought both children across the ice. She has offered Arlo a place on Halfway where nobody will find him.',
      },
      {
        from: 'b4',
        by: 'ragna',
        text: 'The Peacemaker. She ended the Ice War and brought both children across the ice. She has told Estmark what happened on the ice on March 1.',
      },
    ],
  },
  {
    id: 'siv',
    told: [
      {
        from: 'b1',
        text: "A seal hunter who never says more than she has to. She helps Arlo because he once carried a letter for her mother, who couldn't read.",
      },
    ],
  },
  {
    id: 'torsten',
    told: [{ from: 'b1', text: 'The huntsman of Krag Hall. He believes in the word, and in nothing else. He has never lost a trail.' }],
  },
  {
    id: 'tilda',
    told: [
      {
        from: 'b2',
        text: 'A healer in Sildvik, and the ninth of nine daughters. She likes to talk, and she has never been able to keep a secret. She says so beforehand.',
      },
    ],
  },
  {
    id: 'egil',
    told: [
      {
        from: 'b2',
        text: "A big fisherman in Sildvik who laughs easily. He was on the ice in the Ice War, and hasn't set foot on it since. He took Arlo in and hid him in his loft.",
      },
    ],
  },
  {
    id: 'queen',
    thing: 'The Queen of Vardal',
    told: [{ from: 'b1', text: 'She rules Vardal. In April the clans meet on the Stone Field, and she will give her word there for war or against it.' }],
  },
  {
    id: 'harriet',
    told: [
      { from: 'b3', text: "Arlo's mother. She runs the farm Larkmoor in Estmark, and she raised Ragna." },
      {
        from: 'b4+',
        text: "Arlo's mother. She runs the farm Larkmoor in Estmark, and she raised Ragna. She signed the Peace, with the sentence in it that says that the guest has to die.",
      },
    ],
  },
  {
    id: 'winnie',
    told: [{ from: 'b4', text: "Harriet's daughter, and Arlo's sister. She was born after he left. She has a long list of questions for him." }],
  },
  {
    id: 'lieutenant',
    thing: 'The silent lieutenant',
    told: [{ from: 'b0', text: "She wears the white coat of the Strait Guard, carries Josephine's cups, and never says a word." }],
  },
  {
    id: 'leonard',
    thing: 'Leonard Hale',
    told: [{ from: 'b3', by: 'ragna', text: "Harriet's husband and Arlo's father. He died four years ago. Arlo hasn't been told, as far as Ragna knows." }],
  },
  {
    id: 'morris',
    told: [{ from: 'b3', text: 'The gardener of the Hales, and a soldier in the Ice War. He expects the worst, and is pleasantly surprised every day.' }],
  },
  {
    id: 'kestrel',
    told: [
      {
        from: 'b3',
        text: 'A surgeon who was a foundling in the abbey of Saint Avis, where everybody is named after a bird. She keeps a list of who owes her a sensible decision.',
      },
    ],
  },
  {
    id: 'three',
    thing: 'The Three',
    told: [
      { from: 'b3', text: 'Estmark has no king. Three people speak for it: Barnard Pike, Lady Cressida and Abbess Sparrow. All three have to sign a law.' },
    ],
  },
  {
    id: 'pike',
    told: [{ from: 'b3', text: 'One of the Three who speak for Estmark, chosen by the city. A friendly man who always agrees with whoever spoke last.' }],
  },
  {
    id: 'cressida',
    told: [
      {
        from: 'b3',
        text: 'One of the Three who speak for Estmark. She is always worried, and votes for whatever sounds safest. She never signs for anybody else.',
      },
    ],
  },
  {
    id: 'sparrow',
    told: [
      {
        from: 'b3',
        text: 'One of the Three who speak for Estmark, and the abbess of Saint Avis. She is very old, and she votes no on principle.',
      },
    ],
  },
  {
    id: 'zeb',
    told: [{ from: 'b4', text: "A thief who opens letters so well that nobody notices, and puts them back. He knows every kind of seal. He can't read." }],
  },
  {
    id: 'fern',
    told: [
      {
        from: 'b4',
        text: "A rider from the country around Larkmoor who does everything fast. She has been engaged to Linus for six years, because they can't agree on a date.",
      },
    ],
  },
  {
    id: 'octavia',
    told: [
      { from: 'b4', text: 'An advocate from Calloway, the city of the Three. She argues both sides of every case so well that she never knows who was right.' },
    ],
  },
  {
    id: 'bolt',
    told: [{ from: 'b4', text: 'Captain Rufus Bolt of the Volunteers. He has a splendid uniform, and has never seen a battle.' }],
  },
  {
    id: 'peace',
    thing: 'The Peace of Halfway',
    told: [
      {
        from: 'b0',
        text: 'It ended the Ice War fourteen years ago. Each country gave the other one a child as a guest: Estmark gave Arlo, and Vardal gave Ragna.',
      },
      {
        from: 'b1',
        text: 'It ended the Ice War fourteen years ago. Each country gave the other one a child as a guest. If a country breaks the Peace, the guest whom it gave has to die.',
      },
      {
        from: 'b3',
        by: 'ragna',
        text: 'It ended the Ice War fourteen years ago. Each country gave the other one a child as a guest: Estmark gave Arlo, and Vardal gave Ragna.',
      },
      {
        from: 'b4',
        by: 'ragna',
        text: 'It ended the Ice War fourteen years ago. Each country gave the other one a child as a guest. If a country breaks the Peace, the guest whom it gave has to die.',
      },
    ],
  },
  {
    id: 'thaw',
    thing: 'The Night of the Thaw',
    told: [{ from: 'b0', text: 'The night on which the Ice War ended. Both armies were camped on the ice when it broke, and nine thousand soldiers drowned.' }],
  },
  { id: 'light', thing: 'The Light', told: [{ from: 'b0', text: 'It burns in the lighthouse on Halfway, and both coasts can see it.' }] },
  {
    id: 'sunder',
    thing: 'The Sunder',
    told: [{ from: 'b0', text: 'The strait between Vardal and Estmark. It is thirty miles wide, and in a hard winter it freezes from shore to shore.' }],
  },
  {
    id: 'word',
    thing: 'A word in Vardal',
    told: [
      {
        from: 'b1',
        text: 'In Vardal what somebody has said before witnesses is law. A stone is laid for it, and nobody can take their word back, not even the Queen.',
      },
    ],
  },
  {
    id: 'letters',
    thing: 'The letters',
    told: [{ from: 'b0', text: 'Arlo and Ragna write to each other four times a year. Josephine sees to it that the letters get across.' }],
  },
];
/** whether the story has come this far */
export function reached(g: Pick<Game, 'done' | 'next' | 'battle' | 'defeat'>, from: string): boolean {
  const id = from.replace('+', '');
  return g.done.includes(id) || (from.endsWith('+') ? g.next?.id === id && g.next.part === 'after' : [g.next?.id, g.battle?.id, g.defeat?.id].includes(id));
}
type Knows = Pick<Game, 'done' | 'next' | 'battle' | 'defeat' | 'troop'>;
/** what the company that is being played knows about somebody by now */
export const about = (g: Knows, w: Who): string | undefined => w.told.filter((t) => (!t.by || t.by === g.troop) && reached(g, t.from)).at(-1)?.text;
export const titled = (w: Who) => w.thing ?? nameOf(w.id);
/** everybody and everything that has come up, those with a face first */
export const known = (g: Knows): Who[] => WHO.filter((w) => about(g, w)).sort((p, q) => Number(!!p.thing) - Number(!!q.thing));
/** the game whose people are talking now: the pages of a scene ask it */
export const playing: { g: Game | null } = { g: null };
