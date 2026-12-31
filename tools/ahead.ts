import '../e2e/story.ts';
import type { Page } from 'playwright';

/** The company of `?done=` is a poor one: from chapter 5 on the simple player needs better weapons and `levels` more, as real players have by then */
export const ahead = (p: Page, levels: number) =>
  p.evaluate(async (n) => {
    const { cls, gain, promote } = (await import('/src/rules/battle.ts' as string)) as typeof import('../src/rules/battle.ts'),
      { ITEMS } = (await import('/src/rules/data.ts' as string)) as typeof import('../src/rules/data.ts'),
      g = (window as never as { __bn: { game: { g: import('../src/game/save.ts').Game } } }).__bn.game.g;
    // from chapter 18 on nobody is in their first class any more
    if (g.done.includes('c17')) for (const u of g.co.units) if (!u.lead && cls(u).tier === 1 && cls(u).to?.length) promote(u, cls(u).to![0]!);
    for (const u of g.co.units) {
      for (let i = 0; i < n; i++) gain({ seed: 77 + i } as import('../src/rules/types.ts').Battle, u, 100);
      u.items = u.items.map((c) => {
        const id = c.id.replace(/^iron/, 'steel').replace(/^steel/, g.done.includes('c17') ? 'silver' : 'steel');
        return id !== c.id && ITEMS[id] ? { ...c, id, uses: ITEMS[id]!.uses } : c;
      });
    }
  }, levels);
