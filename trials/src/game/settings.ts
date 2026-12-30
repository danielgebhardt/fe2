/** What the player has set, for all games together. */
import { KEY } from '../name.ts';
export type Order = 'joined' | 'level' | 'last';
export const settings = {
  /** fights from the side: all of them, only those the company starts, or none */ scenes: 'mine' as boolean | 'mine',
  speed: 1,
  autoEnd: true,
  lessons: true,
  music: 0.6,
  sound: 0.8,
  text: 1,
  /** fewer pictures a second, and no wind */ saver: false,
  /** how a large company is listed: as they joined, by level, or whoever fought last first */ order: 'joined' as Order,
  /** the tiles the foes reach are marked */ danger: false,
};
const k = `${KEY}.settings.v1`;
try {
  Object.assign(settings, JSON.parse(localStorage.getItem(k) ?? '{}'));
} catch {
  /* as it was */
}
export const keepSettings = () => {
  try {
    localStorage.setItem(k, JSON.stringify(settings));
  } catch {
    /* full or forbidden */
  }
};
