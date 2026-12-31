/** What the screen says can hit somebody is never less than what does, in every battle. */
import { describe, expect, it } from 'vitest';
import { reunited, repair } from '../../src/game/save.ts';
import { WHOLE } from '../../src/story/route.ts';
import { foretold } from '../foretold.ts';
import { party } from '../parties.ts';

describe('What can hit me here?', () => {
  it('names everybody who then strikes, and never less than they take', { timeout: 120_000 }, () => {
    let blows = 0,
      full = 0;
    // (every other one with half a company)
    for (const [i, id] of WHOLE.entries()) {
      const g = repair(JSON.parse(JSON.stringify(party(id, i % 2 ? 'half' : 'plain'))), 1)!,
        r = foretold(id, reunited(g, id), i + 1);
      blows += r.blows;
      full += r.full;
    }
    expect(blows).toBeGreaterThan(300);
    expect(full).toBeGreaterThan(30);
  });
});
