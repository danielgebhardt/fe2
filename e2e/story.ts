/** Which story a check or a tool is about: this game's own, or with `VITE_FIRST=1` the first game's (`tests/first/`), whose battles still try out every rule that came along. */
if (process.env.VITE_FIRST) await import('../tests/first/install.ts');
export {};
