/** By which of two books of rules a story is played. This game has one scale of levels; the first game's battles, which are played as checks (`tests/first`), have the one they were written for. */
export const BOOK = {
  /** levels go from 1 to 40, and a crest changes nothing about a level. Without it: 1 to 20, and a promotion begins at 1 again */ long: true,
  /** after each battle two people spend the evening together, and that is how friends grow close. Without it: by standing side by side */ evenings: true,
};
/** nobody gets past this one */
export const TOP = () => (BOOK.long ? 40 : 20);
