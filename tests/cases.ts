/**
 * `e2e/closing.ts` plays each of these on every pull request: battle, company, dice.
 * No company that has lost people (`LOSERS`) in the first battle of a company: nobody can have fallen before it, and b3 can't be won by the lead alone (`tests/bare.test.ts` checks this).
 */
export const LOSERS = ['alone', 'half', 'others'];
export const CASES: string[] = 'b0:older:1 b1:plain:2 b2:full:3 b3:worn:4 b4:half:5 b2:worn:6 b1:others:11 b4:high:7 b3:full:8 b4:alone:9 b2:plain:10'.split(
  ' ',
);
