/** The panels that say something about a person, a weapon, a tile or a fight to come. */
import { provoked } from '../rules/unwilling.ts';
import { KNACKS } from '../rules/knacks.ts';
import { BATTLES } from '../story/battles.ts';
import { LAMP } from '../rules/dark.ts';
import { WARM } from '../rules/names.ts';
import { floorOf, marks } from '../rules/notches.ts';
import { COUNT } from '../rules/words.ts';
import { add, el, quotes, type Kid } from './dom.ts';
import { chance } from './odds.ts';
import { sfx } from '../audio/sfx.ts';
import { itemIcon, kindIcon, sign } from '../art/icons.ts';
import { face } from '../art/faces.ts';
import {
  aid,
  armed,
  canUse,
  cls,
  doorLeft,
  isWeapon,
  item,
  key,
  metBoss,
  movement,
  RAGE,
  reach,
  speed,
  stat,
  terrain,
  toll,
  type Forecast,
  stores,
} from '../rules/battle.ts';
import { BOOK } from '../rules/book.ts';
import { capOf, CLASSES, rankOf, STATS, type Kind, type Stat, type Terrain } from '../rules/data.ts';
import type { Battle, Carried, Unit } from '../rules/types.ts';

export const STAT_NAME: Record<Stat, string> = {
  hp: 'Health',
  pow: 'Strength',
  skl: 'Skill',
  spd: 'Speed',
  lck: 'Luck',
  def: 'Defense',
  res: 'Resistance',
  con: 'Build',
};
export const STAT_SHORT: Record<Stat, string> = { hp: 'HP', pow: 'Str', skl: 'Skl', spd: 'Spd', lck: 'Lck', def: 'Def', res: 'Res', con: 'Bld' };
/** what a number is for */
const STAT_WHAT: Record<Stat, string> = {
  hp: 'How much somebody can take.',
  pow: 'Added to the might of the weapon: each point is one more damage.',
  skl: 'Each point adds 2 to Hit, and every second one adds 1 to Crit.',
  spd: 'Each point adds 2 to Avoid. Whoever is faster by 4 or more strikes twice.',
  lck: "Adds to Avoid and a little to Hit, and makes a foe's critical blow less likely.",
  def: 'Taken off the damage of every blow from a weapon.',
  res: 'Taken off the damage of every blow from magic.',
  con: 'How heavy a weapon can be before it costs speed, and how heavy a friend can be to be carried.',
};
const SUM_WHAT: Record<string, string> = {
  Attack: "Strength or magic together with the weapon in hand. The other side's Defense or Resistance is taken off.",
  Hit: "The chance to hit out of 100, before the other side's Avoid is taken off.",
  Avoid: "Taken off the other side's Hit. Good ground adds to it.",
  Crit: "The chance of a blow with three times the damage, before the other side's Luck is taken off.",
  Move: 'How many tiles of open ground somebody can walk in a turn.',
};
export const powName = (u: Unit) => (cls(u).magic ? 'Magic' : 'Strength');
export const KIND_NAME: Record<Kind, string> = {
  sword: 'Sword',
  lance: 'Lance',
  axe: 'Axe',
  bow: 'Bow',
  anima: 'Elements',
  light: 'Light',
  dark: 'Dark',
  staff: 'Staff',
};

export function hpBar(hp: number, max: number, o: { after?: number; /** where a leader's notches are (`rules/notches.ts`) */ marks?: number[] } = {}) {
  const p = (n: number) => `${Math.max(0, Math.min(100, (n / max) * 100))}%`,
    low = hp / max <= 0.34;
  return el(
    'div',
    { class: `hpbar${low ? ' low' : ''}` },
    el('i', { style: `width:${p(hp)}` }),
    o.after !== undefined && o.after < hp && el('b', { style: `left:${p(o.after)};width:${((hp - Math.max(0, o.after)) / max) * 100}%` }),
    ...(o.marks ?? []).map((n) => el('u', { style: `left:${p(n)}` })),
  );
}
/** how many uses are left, as it stands beside a thing */
export const usesOf = (c: Carried) => (item(c).lasting ? '∞' : String(c.uses));
export const faceOf = (u: Unit) => face(u.face ?? u.look ?? `${u.sworn ? 'sworn' : u.side}:${u.cls}:${u.id}`);
/** the short card: who it is, how they are, what they hold */
export function unitCard(u: Unit, o: { note?: Kid; /** the battle they are in */ b?: Battle } = {}) {
  const w = armed(u) ?? u.items[0];
  if (cls(u).thing)
    return el(
      'div',
      `card unit thing ${u.side}`,
      el('div', 'mug', faceOf(u)),
      el('div', 'who', el('div', 'line', el('b', 'name', u.name)), el('div', 'line note', o.note ?? cls(u).text)),
    );
  return el(
    'div',
    `card unit ${u.side}`,
    el('div', 'mug', faceOf(u)),
    el(
      'div',
      'who',
      el('div', 'line', el('b', 'name', u.name), el('span', 'cls', cls(u).name), el('span', 'lv', `Lv ${u.level}`)),
      el(
        'div',
        'line',
        el('span', 'hp', el('small', {}, 'HP'), el('b', {}, u.hp), el('small', {}, `/${u.stats.hp}`)),
        hpBar(u.hp, u.stats.hp, { marks: marks(u) }),
      ),
      o.note
        ? el('div', 'line note', o.note)
        : el(
            'div',
            'line gear',
            w
              ? [itemIcon(w.id), el('span', {}, item(w).name), u.side !== 'enemy' && el('small', {}, usesOf(w))]
              : el('span', {}, cls(u).plays ? 'A pipe' : 'Unarmed'),
            ...(u.status ?? []).map((s) =>
              el('em', `st ${s.kind}`, { poison: 'Poisoned', sleep: 'Asleep', silence: 'Silenced', ward: 'Warded', torch: 'Carries a light' }[s.kind]),
            ),
            u.rage && el('em', 'st poison', `Alone for ${u.rage} turn${u.rage > 1 ? 's' : ''}: Strength +${u.rage * RAGE.pow}, Speed +${u.rage * RAGE.spd}`),
            u.guarded && el('em', 'st', 'On guard: blows do half'),
            u.idle && el('em', 'st', u.idle === 'back' ? 'Looks the other way' : 'Lowered spear'),
            u.called && el('em', 'st poison', 'Called up'),
            u.stirs && u.boss && o.b && u.stirs > o.b.turn && el('em', 'st', 'Waits there'),
            u.carries && el('em', 'st', 'Carrying'),
            u.iron && el('em', 'st', "Can't be hurt"),
            o.b && u.home && u.side === 'enemy' && el('em', 'st', `Belongs to ${BATTLES[o.b.id]?.house?.of ?? 'the household'}`),
            o.b?.rule === 'once' && o.b.flags[`met:${u.id}`] && el('em', 'st', 'Has attacked the host'),
          ),
      u.knack && !o.note && el('div', 'line knack', KNACKS[u.knack]),
    ),
  );
}
export function groundCard(b: Battle, x: number, y: number, far?: string | null) {
  const t = terrain(b, x, y),
    no = t.cost.foot >= 99,
    been = b.flags[`seen:${x},${y}`],
    door = 'HV'.includes(b.rows[y]![x]!),
    slow = slowness(t);
  return el(
    'div',
    'card ground',
    el('b', 'name', t.name),
    BATTLES[b.id]?.works?.levers[`${x},${y}`] ? el('span', 'home', quotes(BATTLES[b.id]!.works!.levers[`${x},${y}`]!.text)) : null,
    door ? el('span', been ? 'been' : 'home', been ? 'Visited' : 'Not visited yet') : null,
    el(
      'span',
      'facts',
      BATTLES[b.id]?.plates?.[b.rows[y]![x]!]
        ? `Gate ${b.rows[y]![x]} stays open while one of yours stands here.`
        : 'DX'.includes(b.rows[y]![x]!)
          ? locked(b, x, y)
          : 'Yy'.includes(b.rows[y]![x]!)
            ? 'Whoever stands beside it can turn it.'
            : BATTLES[b.id]?.smoke && 'RU'.includes(b.rows[y]![x]!)
              ? 'Whoever ends your turn beside it puts it out. Foes who end theirs beside it light it again.'
              : 'RU'.includes(b.rows[y]![x]!)
                ? b.rows[y]![x] === 'R'
                  ? 'Whoever stands beside it can light it.'
                  : BATTLES[b.id]?.dark
                    ? `It lights everything within ${COUNT[LAMP]} tiles.`
                    : BATTLES[b.id]?.cold
                      ? `Whoever is within ${COUNT[WARM]} tiles stays warm.`
                      : 'It is burning.'
                : no
                  ? t.cost.fly < 99
                    ? 'Only fliers can cross'
                    : 'Nobody can cross'
                  : t.def || t.avo || t.heal
                    ? [
                        t.def ? el('span', {}, 'Defense ', el('b', {}, `+${t.def}`)) : null,
                        t.avo ? el('span', {}, 'Avoid ', el('b', {}, `+${t.avo}`)) : null,
                        t.heal ? el('span', {}, 'Heals ', el('b', {}, `${t.heal}%`)) : null,
                      ]
                    : 'No cover',
    ),
    slow ? el('span', 'slow', slow) : null,
    far ? el('span', 'far', far) : null,
  );
}
/** what opens it */
function locked(b: Battle, x: number, y: number) {
  if (b.rows[y]![x] === 'X') return 'Locked. A chest key or a lockpick opens it.';
  const n = doorLeft(b, x, y);
  return `Locked. A door key or a lockpick opens it, or ${n === 1 ? 'one more blow' : n === 2 ? 'two more blows' : 'three blows'} with a weapon.`;
}
/** how much movement slow ground takes; nothing for ground where everybody walks as usual, or nobody does */
export function slowness(t: Terrain): string {
  const { foot, armor, horse } = t.cost;
  if (foot >= 99 || (foot <= 1 && armor <= 1 && horse <= 1)) return '';
  const say = (n: number, how: string) => (n >= 99 ? null : `${n} ${how}`),
    no = [armor >= 99 && 'in armor', horse >= 99 && 'on a horse'].filter(Boolean).join(' or ');
  const parts =
    foot === armor && armor === horse
      ? [String(foot)]
      : armor === horse
        ? [say(foot, 'on foot'), say(armor, 'in armor or on a horse')]
        : foot === horse
          ? [say(foot, 'on foot or on a horse'), say(armor, 'in armor')]
          : [say(foot, 'on foot'), say(armor, 'in armor'), say(horse, 'on a horse')];
  return `Movement ${parts.filter(Boolean).join(', ')}${no ? `. Nobody can cross ${no}` : ''}`;
}
/** why somebody can't walk to a tile this turn */
export function tooFar(b: Battle, u: Unit, x: number, y: number): string | null {
  const have = movement(u) - u.spent,
    need = reach(b, u, { steps: 90 }).all.get(key(b, x, y))?.cost;
  return need === undefined
    ? `${u.name} can't get there.`
    : need > have
      ? `Too far for ${u.name}: that takes ${need} movement, and ${u.name} has ${have}.`
      : null;
}
/** what a weapon does, in one line of numbers */
export function weaponFacts(u: Unit | null, c: Carried): string {
  const i = item(c);
  if (i.kind === 'staff' || !isWeapon(i)) return i.text;
  const r = i.range!;
  return `Might ${i.mt} · Hit ${i.hit}${i.crit ? ` · Crit ${i.crit}` : ''} · Weight ${i.wt} · Range ${r[0] === r[1] ? r[0] : `${r[0]}–${r[1]}`}${u && !canUse(u, i) ? ` · Needs rank ${i.rank}` : ''}`;
}
export function itemRow(c: Carried, o: { u?: Unit; on?: () => void; picked?: boolean; right?: Kid; off?: boolean; first?: boolean } = {}) {
  const i = item(c),
    low = i.uses > 1 && c.uses <= Math.max(1, i.uses * 0.15);
  const e = el(
    'button',
    { class: `row item${o.picked ? ' picked' : ''}${o.off ? ' off' : ''}`, type: 'button' },
    itemIcon(c.id),
    el('span', 'label', i.name, o.first && el('em', 'st', 'in hand')),
    o.right ?? el('span', `uses${low ? ' low' : ''}`, usesOf(c), i.lasting ? null : el('small', {}, `/${i.uses}`)),
  );
  if (o.on)
    e.addEventListener('click', (q) => {
      q.stopPropagation();
      o.on!();
    });
  return e;
}
const arrow = (t: number) => (t ? el('i', { class: `tri ${t > 0 ? 'good' : 'bad'}` }, t > 0 ? '▲' : '▼') : null);
const about = (hit: number) => {
  const c = chance(hit);
  return c > 99 && hit < 100 ? 'over 99' : c < 1 && hit > 0 ? 'under 1' : String(Math.round(c));
};
const truly = (d: Unit, D: Forecast['a'], a: Unit, A: Forecast['a']) =>
  `Two dice are averaged, so good chances are better than they look. Out of 100 blows, ${[A.can ? `${a.name} lands ${about(A.hit)}` : '', D.can ? `${d.name} lands ${about(D.hit)}` : ''].filter(Boolean).join(' and ')}.`;
/** the fight to come, side by side: whoever attacks on the right, where the company also stands in the fight itself */
export function forecastCard(b: Battle, a: Unit, d: Unit, f: Forecast) {
  // a weapon that breaks doesn't strike again, whatever the speed
  const { a: lossA, d: lossD, back, blows, tries } = toll(f, a, d),
    breaks = f.a.can && !item(f.a.weapon!).lasting && f.a.weapon!.uses <= blows.a,
    // a miss wears nothing out: then one more blow may follow than the weapon has hits left
    again = (
      [
        ['a', a, f.a],
        ['d', d, f.d],
      ] as const
    ).filter(([k]) => tries[k] > blows[k]),
    most = (o: Forecast['a']) => (o === f.a ? blows.a : blows.d),
    foe = { ...f.d, can: f.d.can && back }; // whoever is sure to fall first has no blow to tell about
  const side = (u: Unit, o: Forecast['a'], loss: number, right: boolean) => {
    const w = o.weapon ?? armed(u);
    return el(
      'div',
      `fc ${u.side}${right ? ' right' : ''}`,
      el('div', 'mug', faceOf(u)),
      el('div', 'names', el('b', {}, u.name), el('span', 'wp', w ? [arrow(o.can ? o.tri : 0), itemIcon(w.id), el('span', {}, item(w).name)] : 'Unarmed')),
      el(
        'div',
        'health',
        el('b', {}, u.hp),
        loss ? [el('span', 'to', '→'), el('b', { class: u.hp - loss <= 0 ? 'zero' : loss < 0 ? 'upp' : '' }, Math.max(0, u.hp - loss))] : null,
      ),
      hpBar(u.hp, u.stats.hp, { after: u.hp - loss, marks: marks(u) }),
    );
  };
  const num = (o: Forecast['a'], k: 'dmg' | 'hit' | 'crit') =>
    !o.can ? '–' : k === 'dmg' ? [String(o.dmg), most(o) > 1 ? el('em', {}, `×${most(o)}`) : null, o.eff ? el('em', 'eff', '!') : null] : `${o[k]}`;
  const r = (label: string, k: 'dmg' | 'hit' | 'crit') =>
    el('div', 'cmp', el('b', { class: k }, num(foe, k)), el('span', {}, label), el('b', { class: k }, num(f.a, k)));
  return el(
    'div',
    'forecast',
    el(
      'div',
      'notes',
      d.iron ? el('p', 'warn', 'No weapon works on this one.') : null,
      metBoss(b, a, d)
        ? el('p', 'warn', `${a.name} has attacked ${d.name} once already. Another attack does nothing.`)
        : b.rule === 'once' && a.side === 'player' && d.boss
          ? el('p', 'warn', `${a.name} may attack ${d.name} only this one time.`)
          : null,
      breaks
        ? el(
            'p',
            'warn',
            f.a.weapon!.uses === 1
              ? `${item(f.a.weapon!).name}: the next hit breaks it.`
              : `${item(f.a.weapon!).name}: only ${f.a.weapon!.uses} hits are left.`,
          )
        : null,
      lossD > 0 && floorOf(d) && d.hp - lossD <= floorOf(d) ? el('p', 'warn', 'The fight ends at the notch.') : null,
      (() => {
        // (whoever looks away and is struck, and everybody near who sees it)
        const n = a.side === 'player' ? provoked(b, d).length : 0;
        return !n || !d.idle
          ? null
          : el(
              'p',
              'warn',
              d.idle === 'back'
                ? `This turns ${n === 1 ? `${d.name} around` : `${n} of them around`}. They fight from then on.`
                : `${d.name} doesn't want to fight. ${lossD >= d.hp ? 'It will be remembered.' : 'After this they will.'}`,
            );
      })(),
      f.a.why === 'third' ? el('p', 'warn good', "A third more damage: this foe isn't hurt yet.") : null,
      f.a.why === 'half' ? el('p', 'warn good', `Halved: the first attack on ${d.name} this turn.`) : null,
      d.guarded ? el('p', 'warn', `${d.name} is on guard: blows do half.`) : null,
      ...again.map(([k, u, o]) => el('p', 'warn', `${u.name} can strike up to ${tries[k]} times: a miss doesn't wear the ${item(o.weapon!).name} out.`)),
    ),
    el('div', 'sides', side(d, foe, lossD, false), side(a, f.a, lossA, true)),
    ((g) => asks(g, [[g.children[1] as HTMLElement, truly(d, foe, a, f.a)]]))(el('div', 'nums', r('Damage', 'dmg'), r('Hit %', 'hit'), r('Crit %', 'crit'))),
  );
}
const BEAT: Partial<Record<Kind, [string, string]>> = {
  sword: ['axes', 'lances'],
  axe: ['lances', 'swords'],
  lance: ['swords', 'axes'],
  anima: ['light', 'the dark'],
  light: ['the dark', 'the elements'],
  dark: ['the elements', 'light'],
};
/** all there is to know about a thing somebody carries */
export function thingFacts(u: Unit | null, c: Carried): Kid[] {
  const i = item(c),
    k = isWeapon(i) ? BEAT[i.kind as Kind] : undefined;
  return isWeapon(i)
    ? [
        el('b', {}, weaponFacts(u, c)),
        el('br'),
        i.text,
        k ? ` ${i.reverse ? `Better against ${k[1]}, worse against ${k[0]}.` : `Better against ${k[0]}, worse against ${k[1]}.`}` : null,
      ]
    : [i.text];
}
/** a tap on one of these opens a line about it below them, a second tap closes it */
function asks<T extends HTMLElement>(group: T, list: [HTMLElement, Kid | Kid[]][], inside = false): T {
  let open: HTMLElement | null = null;
  const line = el('p', 'told');
  for (const [e, what] of list) {
    e.classList.add('asks');
    e.addEventListener('click', (q) => {
      q.stopPropagation();
      sfx('tap');
      open?.classList.remove('asked');
      if (open === e) {
        open = null;
        line.remove();
        return;
      }
      open = e;
      e.classList.add('asked');
      line.replaceChildren();
      add(line, what);
      (inside ? e : group).after(line);
      line.scrollIntoView({ block: 'nearest' });
    });
  }
  return group;
}
/** the long page: everything about one person */
export function unitPage(b: Battle | null, u: Unit, extra?: Kid) {
  const c = cls(u),
    cap = capOf(c),
    // (on the long scale nobody gets to the limit, so there is nothing to mark)
    whole = BOOK.long ? 40 : 27,
    w = armed(u),
    wi = w && item(w),
    help = b ? aid(b, u) : null;
  const S = STATS.filter((s) => s !== 'hp').map((s) => {
    const v = stat(u, s),
      was = u.stats[s];
    return el(
      'div',
      'stat',
      el('span', {}, s === 'pow' ? powName(u) : STAT_NAME[s]),
      el('b', { class: v >= cap[s] ? 'max' : v < was ? 'down' : v > was ? 'upp' : '' }, v),
      el('div', 'bar', el('i', { style: `width:${Math.min(1, v / whole) * 100}%` }), BOOK.long ? null : el('u', { style: `left:${(cap[s] / whole) * 100}%` })),
    );
  });
  const n = (k: string, v: Kid) => el('div', 'big', el('b', {}, v), el('span', {}, k));
  const atk = wi ? stat(u, 'pow') + wi.mt! : null,
    hit = wi ? wi.hit! + stat(u, 'skl') * 2 + Math.floor(stat(u, 'lck') / 2) + (help?.hit ?? 0) : null;
  return el(
    'div',
    `page unitpage ${u.side}`,
    el(
      'header',
      {},
      el('div', 'mug big', faceOf(u)),
      el(
        'div',
        {},
        el('h2', {}, u.name),
        el('p', {}, `${c.name} · Level ${u.level}`),
        el(
          'div',
          'line',
          el('span', 'hp', el('small', {}, 'HP'), el('b', {}, u.hp), el('small', {}, `/${u.stats.hp}`)),
          hpBar(u.hp, u.stats.hp, { marks: marks(u) }),
        ),
        u.side === 'player' &&
          (stores(u)
            ? el('div', 'line xp', el('small', {}, `Experience saved up: ${u.stored ?? 0}`))
            : el('div', 'line xp', el('small', {}, `Experience ${u.exp}`), el('div', 'xpbar', el('i', { style: `width:${u.exp}%` })))),
      ),
    ),
    ((g) =>
      asks(
        g,
        [...g.children].map((e) => [e as HTMLElement, SUM_WHAT[e.lastElementChild!.textContent!] ?? '']),
      ))(
      el(
        'div',
        'bigs',
        n('Attack', atk ?? '–'),
        n('Hit', hit ?? '–'),
        n('Avoid', speed(u, wi) * 2 + stat(u, 'lck') + (help?.avo ?? 0)),
        n('Crit', wi ? wi.crit! + Math.floor(stat(u, 'skl') / 2) + (c.crit ?? 0) + (help?.crit ?? 0) : '–'),
        n('Move', movement(u)),
      ),
    ),
    asks(
      el('div', 'stats', ...S),
      S.map((e, i) => [e, STAT_WHAT[STATS.filter((s) => s !== 'hp')[i]!]]),
    ),
    el(
      'div',
      'ranks',
      ...(Object.entries(u.wexp) as [Kind, number][])
        .filter(([k]) => c.kinds[k] !== undefined)
        .map(([k, v]) => el('span', { class: 'rank', title: KIND_NAME[k] }, kindIcon(k), KIND_NAME[k], ' ', el('b', {}, rankOf(v) ?? '–'))),
    ),
    u.knack && [el('h3', {}, 'Personal rule'), el('p', 'knack', KNACKS[u.knack])],
    el('h3', {}, 'Carries'),
    ((rows) =>
      asks(
        el('div', 'list', ...(rows.length ? rows : [el('p', 'dim', 'Nothing')])),
        rows.map((e, i) => [e, thingFacts(u, u.items[i]!)]),
        true,
      ))(u.items.map((i) => itemRow(i, { u, first: i === w }))),
    el('p', 'dim about', CLASSES[u.cls]!.text),
    extra,
  );
}
export const act = (icon: string, label: string, on: () => void, o: { class?: string; off?: boolean } = {}) =>
  el(
    'button',
    {
      class: `act ${o.class ?? ''}${o.off ? ' off' : ''}`,
      type: 'button',
      on: (e) => {
        e.stopPropagation();
        on();
      },
    },
    sign(icon),
    el('span', {}, label),
  );
