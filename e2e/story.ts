/** Which story a check or a tool is about: this game's own, or with `VITE_FIRST=1` the first game's (`tests/first/`), whose battles still try out every rule that came along. */
// (in the page itself there is no `process`, and `main.ts` has seen to it)
if (typeof process !== 'undefined' && process.env.VITE_FIRST) await import('../tests/first/install.ts');
/** which story it is: this game's own has other people and battles, and fewer of them */
export const first = typeof process !== 'undefined' && !!process.env.VITE_FIRST;
