/** By which of two books of rules a story is played. This game has one scale of levels; the first game's battles, which are played as checks (`tests/first`), have the one they were written for. */
export const BOOK = {
  /** levels go from 1 to 40, and a crest changes nothing about a level. Without it: 1 to 20, and a promotion begins at 1 again */ long: true,
  /** after each battle two people spend the evening together, and that is how friends grow close. Without it: by standing side by side */ evenings: true,
  /** a company that has lost people is counted in every battle (`Battle.few`). Without it: only where there is a crowd, of which some then stay away */ short: true,
  /** the lead can be picked up and carried like anybody else */ carried: false,
};
/** nobody gets past this one */
export const TOP = () => (BOOK.long ? 40 : 20);
