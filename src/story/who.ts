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
    told: [{ from: 'b0', text: 'The cook at Krag Hall. She was a shield bearer in the Ice War, and she has looked after Arlo since he came.' }],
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
  { id: 'siv', told: [{ from: 'b1', text: 'A hunter at Krag Hall. She says very little. She has left the house to bring Arlo to safety.' }] },
  {
    id: 'torsten',
    told: [{ from: 'b1', text: "The Queen's hunter. He follows a trail until it ends, and he has never come home without what he was sent for." }],
  },
  { id: 'tilda', told: [{ from: 'b2', text: 'She rides with the mail along the coast of Vardal, knows everybody, and talks to all of them.' }] },
  {
    id: 'egil',
    told: [{ from: 'b2', text: 'He mends nets in Sildvik and gives lost people a place in his loft. In the Ice War he was a soldier.' }],
  },
  {
    id: 'queen',
    thing: 'The Queen of Vardal',
    told: [{ from: 'b1', text: 'She rules Vardal. In April the clans meet on the Stone Field, and she will give her word there for war or against it.' }],
  },
  { id: 'harriet', told: [{ from: 'b3', text: "Arlo's mother. She runs the farm Larkmoor in Estmark, and she raised Ragna." }] },
  {
    id: 'leonard',
    thing: 'Leonard Hale',
    told: [{ from: 'b3', by: 'ragna', text: "Harriet's husband and Arlo's father. He died four years ago. Arlo hasn't been told, as far as Ragna knows." }],
  },
  { id: 'morris', told: [{ from: 'b3', text: 'An old soldier who works on the farm Larkmoor. He expects the worst every day and carries a rope for it.' }] },
  {
    id: 'kestrel',
    told: [{ from: 'b3', text: 'A healer who grew up in the abbey of Saint Avis. She counts every wound, and remembers who got it by being foolish.' }],
  },
  {
    id: 'three',
    thing: 'The Three',
    told: [
      { from: 'b3', text: 'Estmark has no king. Three people speak for it: Barnard Pike, Lady Cressida and Abbess Sparrow. All three have to sign a law.' },
    ],
  },
  { id: 'pike', told: [{ from: 'b3', text: 'One of the Three who speak for Estmark. He is a loud man who is quick to be sure.' }] },
  { id: 'cressida', told: [{ from: 'b3', text: 'One of the Three who speak for Estmark. She counts votes, and money, and usually both.' }] },
  {
    id: 'sparrow',
    told: [
      {
        from: 'b3',
        text: 'One of the Three who speak for Estmark, and the head of the abbey of Saint Avis. She is very old and hears more than people think.',
      },
    ],
  },
  {
    id: 'zeb',
    told: [{ from: 'b4', text: "He has robbed mail coaches for years and knows every seal there is. He can't read, and he is a little sensitive about it." }],
  },
  {
    id: 'fern',
    told: [
      {
        from: 'b4',
        text: "She rides with the volunteers of Larkmoor and is Ragna's friend. She has been engaged to Linus for six years, and they have never agreed on a date.",
      },
    ],
  },
  { id: 'octavia', told: [{ from: 'b4', text: 'She is paid to object: in Estmark somebody has to speak against every law before it is signed.' }] },
  {
    id: 'bolt',
    told: [
      { from: 'b4', text: "Captain of the volunteers of Larkmoor. He owns a scar and tells everybody about it. He doesn't like what he has been sent to do." },
    ],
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
