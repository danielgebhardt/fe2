/** The story so far, in a few sentences (SPOILERS): what somebody needs to know who hasn't played for a while. Names only people the story can't lose. A new chapter needs a line here. */
import type { Game } from '../game/save.ts';
import { version } from './script.ts';

/** by the last battle of the story that was won */
export const RECAP: Record<string, string> = {};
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
