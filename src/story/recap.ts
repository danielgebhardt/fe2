/** The story so far, in a few sentences (SPOILERS): what somebody needs to know who hasn't played for a while. Names only people the story can't lose. A new chapter needs a line here. */
import type { Game } from '../game/save.ts';
import { version } from './script.ts';

/** by the last battle of the story that was won */
export const RECAP: Record<string, string> = {
  b0: `Fourteen years ago the Peace of Halfway ended the war between Vardal and Estmark. Each country gave the other one a child as a guest: Estmark gave Arlo Hale, and Vardal gave Ragna Krag. On March 1 both were allowed to walk home across the frozen strait, and to meet in the middle for the first time. The ice broke between them, and men in the red coats of Estmark attacked the people of Vardal. Stellan pulled Arlo out of the water. Einar, who had lent Arlo his gloves, was killed.`,
  b1: `Vardal says that Estmark has broken the Peace. By its third sentence Arlo has to die for it, by the hand of the house where he is a guest. Gunnar Krag had to give his word that he would do it. Then he took it back, and turned his back, so that Arlo could get away from Krag Hall with Bodil and Siv. Now Stellan has given the same word himself. He is coming after Arlo, together with the huntsman Torsten.`,
  b2: `Arlo hid in the fishing village of Sildvik. Josephine Lamb, the Peacemaker, offered him a safe place on Halfway, and he turned it down. He wants to tell the Queen what he saw: it got warm before the ice broke, and the men in the red coats never slipped. She will speak to the clans of Vardal on the Stone Field on April 10. Arlo has written to Ragna that he is coming, and that they could meet in Sandwick in May. Then Torsten found him, and was beaten back at the harbor.`,
  b3: `The same morning, seen from the other side. Ragna was walking home to Vardal when the ice broke, and she saw Arlo go under. Men in the furs of Vardal attacked the Three who speak for Estmark, and Ragna's people brought all three of them to the shore. Now Estmark says that Vardal has broken the Peace. Everybody there believes that Arlo is dead. Ragna went back to Larkmoor, the farm of the Hales, where she grew up.`,
  b4: `Estmark is getting ready for war, because it believes that Arlo is dead. Ragna got a letter from him. Somebody has changed it: it says that he is staying where he is, and not a word about Sandwick. Nobody believes her that he is alive, and by the third sentence of the Peace she is the one who would have to die if Vardal broke it. She has left Larkmoor to fetch Arlo from Krag Hall, and has fought her way past the Volunteers who were sent to take her into custody.`,
};
export const recap = (g: Game): string | null => {
  const t =
    RECAP[
      Object.keys(RECAP)
        .reverse()
        .find((id) => g.done.includes(id)) ?? ''
    ];
  // (right after a battle what happened in it is only known as that)
  const saw = [...g.seen, ...(g.next?.part === 'after' ? (g.next.saw ?? []).map((q) => `saw:${g.next!.id}:${q}`) : [])];
  return t ? version(t, { here: new Set(saw), gone: new Set() }) : null;
};
