# Test battles

Small battles without a story, to try new rules on a phone before anything depends on them. They began as an untouched copy of [Banneret](https://github.com/danielgebhardt/fe) (92666eb) and share no saves and no caches with it: keys start with `fe2-trials.`, caches with `fe2-trials-`. Played at https://danielgebhardt.github.io/fe2/.

- Rules: `src/rules/trials.ts`. The battles: `src/story/trials.ts`. Their pages: `src/game/trials.ts` (raise `MAPS` when a map or a rule changes, or a battle kept from before goes on with the old one).
- Players on paper: `tests/trialplay.ts`; `npx tsx tools/trials.ts [games] [x5,x4,x2,x3] [planner]` tells how hard the battles are.
- Checks: `npm test`; `npx tsx e2e/trials.ts [x5,x4,x2,x3] [--size=412x892] [--close] [--seed=5] [--shots=<dir>]` plays them by taps and compares every step with the same battle on paper (needs `npm run dev`); `npx tsx e2e/phone.ts` after a build.
- Personal rules (`x5`): one rule for each person (`Unit.knack`), all in `src/rules/knacks.ts`, by the numbers of `../plan/rule-pages.md`; so far 1, 3, 5, 17 and 18. `WITHOUT=5,18 npx tsx tools/trials.ts 40 x5` measures without some of them. Tests: `tests/knacks.test.ts`, `npx tsx e2e/knacks.ts`.
- `x1` (two groups in smoke) is `shelved`: Daniel found it confusing, and `x4` (plates and gates) took its place. It isn't on the page any more; its rules and tests are still here.
- Whoever has to be chosen is shown on the map (`Fight.pointAt`), never by a page that covers them. Everybody who can be stands on a gold tile without danger stripes, and a tap on anybody else says why not (`npx tsx e2e/rope.ts`). Ground that sinks may never leave a piece nobody can walk to (`tests/trials.test.ts`, "the sand").
- Everything of the first game is still in here, so that its checks can tell when a new rule breaks an old one. `/?old` opens its first page on the dev server only. This folder is for trying things out; the second game begins with a tidied copy of its own.
- All text here is free of plot, names from the plans included. Keep it so.
