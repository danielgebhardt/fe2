/** Plays a battle by tapping, as a person would, with the choices of the player on paper. Run in the page by tools/through.ts. */
import { decide, inTurn, type Plan } from './sim.ts';
import { wise, type Pl } from '../tools/person.ts';
import type { Battle, Unit } from '../src/rules/types.ts';
type Fight = import('../src/game/fight.ts').Fight;
const shown = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].filter((e) => !e.closest('.out')).pop();
let stuck = 0,
  /** gets nowhere in this battle and begins it again */ anew = false,
  waited = 0,
  /** defeats; from the third battle on (or from the first one with `__careful`) the careful player taps instead of the simple one */ fell = 0,
  last = '';
export type View = { tile: (sx: number, sy: number) => [number, number]; field: { land: { height: (x: number, y: number) => number } } };
/** where on the screen a finger meets this tile: a little below the middle, or higher where the bank in front covers that (deep water) */
export function spot(stage: { screenAt: (x: number, y: number, h: number) => [number, number] }, view: View, x: number, y: number): [number, number] {
  const at = (f: number) => stage.screenAt(x + 0.5, y + f, view.field.land.height(x + 0.5, y + f)),
    f = [0.6, 0.45, 0.3, 0.15].find((q) => {
      const [i, j] = view.tile(...at(q));
      return i === x && j === y;
    });
  return at(f ?? 0.6);
}
/** the same move in the words of the simple player; what they have no word for is offered as a button and gets tapped by itself */
const simple = ({ act: a, ...p }: Pl): Plan => ({
  ...p,
  act:
    a.k === 'attack'
      ? { k: 'attack', w: a.w!, v: a.v! }
      : a.k === 'staff'
        ? { k: 'staff', c: a.w!, v: a.v! }
        : a.k === 'drink'
          ? { k: 'drink', c: a.w! }
          : a.k === 'feat'
            ? { k: 'feat', f: a.f! }
            : a.k === 'pick'
              ? { k: 'feat', f: { k: 'lift', v: a.v! } }
              : a.k === 'put'
                ? { k: 'feat', f: { k: 'set', x: a.at![0], y: a.at![1] } }
                : { k: 'wait' },
});
/** what the careful player of `tools/person.ts` would do */
export const careful = (b: Battle, u: Unit, pass: number): Plan => simple(wise(b, u, pass));
/** the buttons that do what a battle is about; both players who tap know them from here, so that a new word on a button is learned in one place */
const DEEDS = [
  'Read',
  'Knock',
  'Say the name',
  'Call',
  'Pull',
  'Behind it',
  'Seize',
  'Speak',
  'Silence it',
  'Stop the barge',
  'Escape',
  'Leave',
  'Talk',
  'Persuade',
  'Send home',
  'Whistle',
  'Let it roll',
  'Visit',
  'Open',
];
/** (a button may say more than its first word: "Call, 1 of 2") */
export const isDeed = (t: string) => DEEDS.includes(t) || /^(Call|Point of order)\b/.test(t);
/** the next tap; says what it did */
export function step(bn: { app: import('../src/game/app.ts').App; game: import('../src/game/campaign.ts').Campaign }): string {
  const veil = shown('.veil'),
    skip = shown('#skip'),
    stage = shown('.stage'),
    f = bn.game.fight as unknown as (Fight & Record<string, never>) | null,
    a = bn.game.atlas as unknown as { walking: boolean } | null;
  const did = (s: string) => {
    if (s === last && s !== '-') {
      if (++stuck > 60) return `STUCK ${s}`;
    } else stuck = 0;
    last = s;
    return s;
  };
  if (stage) {
    const l = stage.querySelector('.speech p')?.textContent ?? '';
    (window as unknown as { __said: Set<string> }).__said ??= new Set();
    if (l) (window as unknown as { __said: Set<string> }).__said.add(l);
    if (skip) skip.click();
    else stage.click();
    return did('talk');
  }
  if (veil && anew) {
    const yes = veil.querySelector<HTMLElement>('#yes');
    (yes ?? veil.querySelector<HTMLElement>('#again'))!.click();
    if (yes) {
      anew = false;
      fell++;
    }
    return yes ? 'ANEW' : did('begins again');
  }
  // (several people could be picked up: the one who was meant)
  const cards = veil && want?.act.k === 'feat' && want.act.f.k === 'lift' ? [...veil.querySelectorAll<HTMLElement>('.ask .list .unit')] : [];
  if (cards.length) {
    const name = want!.act.k === 'feat' && want!.act.f.k === 'lift' ? want!.act.f.v.name : '';
    (cards.find((e) => e.textContent!.includes(name)) ?? cards[0]!).click();
    return did('picks');
  }
  if (veil) {
    const b = veil.querySelector<HTMLElement>('#yes, #retry, #battle, .ask .btn.main');
    if (veil.querySelector('#retry')) {
      fell++;
      return 'LOST';
    }
    if (b) {
      b.click();
      return did(`button ${b.id}`);
    }
    if (veil.matches('.clear, .dim') || veil.querySelector('.levelup')) {
      veil.click();
      return did('news');
    }
    if (veil.querySelector('#close')) {
      veil.querySelector<HTMLElement>('#close')!.click();
      return did('close');
    }
    return did('veil?');
  }
  if (a && !a.walking) {
    const m = shown('#march');
    if (m) {
      m.click();
      return did('march');
    }
    // the button takes a moment to come, and what a battle brought is told first
    return bn.game.g?.next || ++waited < 200 ? '-' : 'MAP';
  }
  waited = 0;
  if (!f || f.busy) return '-';
  const F = f as unknown as {
      b: import('../src/rules/types.ts').Battle;
      state: string;
      tap: (x: number, y: number) => void;
      view: Fight['view'];
      def: Fight['def'];
    },
    b = F.b,
    S = bn.app.stage;
  const tile = (x: number, y: number) => {
    F.view.look(x, y, true);
    F.tap(...spot(S, F.view, x, y));
  };
  if (F.state === 'place') {
    shown('.dock .btn.main')!.click();
    return did('begin');
  }
  if (F.state === 'aim') {
    const A = (f as unknown as { aim: { d: { id: string }; list: { id: string }[] } }).aim,
      w = want;
    // (the player on paper sees in the dark, and at once what is lit from the tile somebody only thinks of going to; on the screen it is somebody else then, and a tap on whoever can't be struck would only put the forecast away)
    const v = w && w.act.k !== 'wait' && 'v' in w.act ? w.act.v : null;
    if (v && A.d.id !== v.id && A.list.some((q) => q.id === v.id)) tile(v.x, v.y);
    const go = shown('#go');
    if (!go) {
      // nobody to strike from here after all
      want = { ...w!, act: { k: 'wait' } };
      shown('#back')?.click();
      return did('no aim');
    }
    go.click();
    return did('go');
  }
  const act = (t: string) => [...document.querySelectorAll<HTMLElement>('.acts button:not(.off)')].find((e) => e.textContent!.trim() === t);
  if (F.state === 'menu') {
    const w = want!;
    const deed = [...document.querySelectorAll<HTMLElement>('.acts button:not(.off)')].find((q) => isDeed(q.textContent!.trim()));
    if (deed) {
      const t = deed.textContent!.trim();
      deed.click();
      return did(t);
    }
    // the rules say something can be done here, and there is no button for it (or one with a word this player doesn't know)
    if (w.act.k === 'feat' && !['hold', 'lift', 'set'].includes(w.act.f.k)) return `STUCK no button for "${w.act.f.k}" on ${b.id}`;
    const e =
      w.act.k === 'attack'
        ? (act('Attack') ?? act('Strike a sleeper'))
        : w.act.k === 'staff'
          ? act('Heal')
          : w.act.k === 'feat' && w.act.f.k === 'lift'
            ? act('Rescue')
            : w.act.k === 'feat' && w.act.f.k === 'set'
              ? act('Set down')
              : null;
    if (e) {
      e.click();
      return did(w.act.k);
    }
    act('Wait')!.click();
    return did(`wait ${who}`);
  }
  if (F.state === 'drop') {
    const w = want!;
    if (w.act.k === 'feat' && w.act.f.k === 'set') tile(w.act.f.x, w.act.f.y);
    else shown('#back')!.click();
    return did('sets down');
  }
  if (F.state === 'picked') {
    const b2 = shown('#back')!;
    b2.click();
    return did('back');
  }
  if (F.state === 'idle') {
    if (b.turn > 40) {
      anew = true;
      shown('#menu')!.click();
      return did(`gets nowhere, turn ${b.turn}`);
    }
    if (b.turn >= 3 && b.rows.some((r) => r.includes('D'))) {
      b.rows = b.rows.map((r) => r.replaceAll('D', 'i'));
      F.view.field.change(b.rows);
    }
    const open = b.units.filter((u) => u.side === 'player' && u.hp > 0 && !u.done && !u.carriedBy).sort(inTurn);
    if (!open.length) {
      shown('#end')?.click();
      return did('end');
    }
    // a battle begun again has the same dice, so after every further defeat somebody else goes first
    open.push(...open.splice(0, Math.max(0, fell - 2) % open.length));
    for (let pass = 0; pass < 3; pass++)
      for (const u of open) {
        const p = (fell < 2 && !(window as unknown as { __careful?: boolean }).__careful ? decide : careful)(b, u, pass);
        if (pass < 2 && p.s < 0) continue;
        want = p;
        who = u.id;
        if (p.act.k === 'drink') {
          p.act = { k: 'wait' };
        }
        tile(u.x, u.y);
        if (p.x === u.x && p.y === u.y) tile(u.x, u.y);
        else tile(p.x, p.y);
        return did(`move ${u.id} ${p.x},${p.y} ${p.act.k}`);
      }
  }
  return did(`? ${F.state}`);
}
let want: ReturnType<typeof decide> | null = null,
  who = '';
