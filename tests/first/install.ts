/**
 * The first game's story (Banneret, fe f9872f7) in the place of this game's own: the checks that came along play its battles, so that every rule is still tried out.
 * Loaded by the test project "first", and in a browser or a tool with `VITE_FIRST=1`. Never part of the game.
 */
import { SITTERS } from '../../src/art/faces.ts';
import { ALWAYS, BEFORE, FATES, GONE, OTHERS, TOGETHER } from '../../src/story/after.ts';
import { BATTLES, enroll } from '../../src/story/battles.ts';
import { BOOK } from '../../src/rules/book.ts';
import { BONDS, CAST, SINCE } from '../../src/story/cast.ts';
import { BOSSES, LIKE, MOUNTS } from '../../src/story/looks.ts';
import { HARD, PACE, ROOM } from '../../src/story/pacing.ts';
import { PEOPLE } from '../../src/story/people.ts';
import { RECAP } from '../../src/story/recap.ts';
import { BEGINS, COMES, FIRST, LAND, PLACES, SEASONS, TO_COME, TROOPS, WHOLE } from '../../src/story/route.ts';
import { WHO } from '../../src/story/who.ts';
import { FOUND, SCENES, WOKEN } from '../../src/story/scenes.ts';
import * as after from './story/after.ts';
import * as battles from './story/battles.ts';
import * as cast from './story/cast.ts';
import * as faces from './story/faces.ts';
import * as leaders from './story/leaders.ts';
import * as looks from './story/looks.ts';
import * as pacing from './story/pacing.ts';
import * as people from './story/people.ts';
import * as recap from './story/recap.ts';
import * as route from './story/route.ts';
import * as scenes from './story/scenes.ts';
import * as later from './story/scenes5.ts';
import { TRIALS } from './story/trials.ts';

type Book = Record<string, unknown>;
const swap = (own: object, first: object) => {
    for (const k of Object.getOwnPropertyNames(own)) delete (own as Book)[k];
    Object.assign(own, first);
  },
  list = <T>(own: T[], first: T[]) => own.splice(0, own.length, ...first);
export function install() {
  BOOK.long = BOOK.evenings = BOOK.short = false;
  BOOK.carried = true;
  Object.assign(BEGINS, { season: 'green', name: 'Estmark', pass: [27, 6], steep: 'c4', ice: undefined });
  delete TO_COME.text;
  swap(TROOPS, {});
  delete FIRST.troop;
  swap(SINCE, {});
  swap(BATTLES, {});
  enroll(Object.values(battles.BATTLES), leaders.LEADERS, leaders.TOUGHER);
  // (asked for by name only: the checks that go through all battles leave them alone)
  for (const d of TRIALS) Object.defineProperty(BATTLES, d.id, { value: d, enumerable: false, configurable: true });
  swap(CAST, cast.CAST);
  swap(BONDS, cast.BONDS);
  swap(SCENES, scenes.SCENES);
  swap(FOUND, later.FOUND);
  swap(WOKEN, later.WOKEN);
  swap(BOSSES, looks.BOSSES);
  swap(MOUNTS, looks.MOUNTS);
  swap(LIKE, { host: 'percival' });
  swap(PEOPLE, people.PEOPLE);
  swap(SITTERS, faces.SITTERS);
  swap(RECAP, recap.RECAP);
  swap(PACE, pacing.PACE);
  swap(HARD, pacing.HARD);
  ROOM.from = pacing.PACE.c16![0];
  swap(FATES, after.FATES);
  swap(TOGETHER, after.TOGETHER);
  swap(GONE, after.GONE);
  swap(BEFORE, after.BEFORE);
  list(OTHERS, after.OTHERS);
  list(ALWAYS, after.ALWAYS);
  list(WHO, []); // (that game has no such page)
  list(LAND, route.LAND);
  list(PLACES, route.PLACES);
  list(WHOLE, route.WHOLE);
  list(SEASONS, route.SEASONS);
  swap(COMES, route.COMES);
  Object.assign(FIRST, route.FIRST);
}
install();
