/** What is told after the last battle: about everybody, about every pair, and never about somebody as if they were still there. */
import { describe, expect, it } from 'vitest';
import { hero } from '../../src/rules/setup.ts';
import { fresh } from '../../src/game/save.ts';
import { after, FATES, GONE, TOGETHER } from '../../src/story/after.ts';
import { version } from '../../src/story/script.ts';
import { BONDS, CAST } from '../../src/story/cast.ts';

const all = Object.keys(CAST),
  mortal = all.filter((h) => !CAST[h]!.plot && h !== 'tamsin'),
  game = (who: string[], lost: string[] = [], close = true) => {
    const g = fresh(1, false);
    g.co.units = who.map((h) => hero(h));
    g.lost = lost;
    if (close) g.co.ranks = Object.fromEntries(Object.keys(BONDS).map((k) => [k, 3]));
    return g;
  },
  words = (g: ReturnType<typeof game>) => after(g).flatMap((p) => [p.name, ...p.text]);

describe('after the end', () => {
  it('has something to say about everybody and every pair', () => {
    expect(Object.keys(FATES).sort()).toEqual([...all].sort());
    expect(Object.keys(GONE).sort()).toEqual([...mortal].sort());
    expect(Object.keys(TOGETHER).sort()).toEqual(Object.keys(BONDS).sort());
    const said = words(game(all));
    for (const t of [...Object.values(FATES).map((f) => f.text), ...Object.values(TOGETHER)])
      expect(said.filter((q) => q === version(t, { here: new Set(), gone: new Set() }))).toHaveLength(1);
  });
  it('goes by who of the wing was struck down', () => {
    const g = game(all);
    for (const [saw, all4] of [
      ['saw:s13:struck:0', true],
      ['saw:s13:struck:2', false],
      ['won:s13', true],
    ] as const) {
      g.seen = [saw];
      const t = words(g).join('\n');
      expect(t).toMatch(all4 ? /Her wing came back/ : /Whoever is left of her wing/);
      expect(/Nobody's missing/.test(t)).toBe(all4);
      expect(t).not.toMatch(/^(if|else|fi)\b/m);
    }
  });
  it('says who signs for the king, whether she ever came along or not', () => {
    const others = all.filter((h) => h !== 'isaura');
    expect(words(game(others))).toContain(FATES.isaura!.text);
    expect(words(game(others, ['isaura']))).not.toContain(FATES.isaura!.text);
  });
  it('gives everybody who is named as a friend a face of their own', () => {
    for (const p of after(game(all))) expect(p.faces.length).toBeGreaterThanOrEqual(p.text.length);
  });
  it('never speaks of the fallen, or of those who never came, as if they were there', () => {
    for (const h of mortal) {
      const name = CAST[h]!.name,
        others = all.filter((o) => o !== h),
        about = new RegExp(`\\b${name}\\b`),
        fell = after(game(others, [h]));
      expect(fell.filter((p) => p.gone).map((p) => p.faces[0])).toEqual([h]);
      for (const p of fell) if (!p.gone) expect([p.name, ...p.text].filter((t) => about.test(t))).toEqual([]);
      if (h !== 'isaura') expect(words(game(others)).filter((t) => about.test(t))).toEqual([]); // (she is chosen by the city, not by the company)
    }
  });
  it('counts whoever the story needs as hurt, not as gone', () => {
    const plot = all.filter((h) => CAST[h]!.plot),
      pages = after(game(['tamsin'], plot));
    expect(pages.some((p) => p.gone)).toBe(false);
    for (const h of plot) expect(pages.filter((p) => p.faces[0] === h)).toHaveLength(1);
  });
  it('ends the story of the two rolls the way it went', () => {
    const g = game(all);
    expect(after(g).flatMap((p) => p.faces)).not.toContain('fennimore');
    g.seen = ['saw:c22:found:fennimore'];
    expect(after(g).flatMap((p) => p.faces)).toContain('fennimore');
  });
  it('says nothing about friends who never got that close', () => {
    const said = words(game(all, [], false));
    for (const t of Object.values(TOGETHER)) expect(said).not.toContain(t);
  });
});
