/** Who has what, all on one page: everybody's things and the wagon's. Tap a thing, then whoever should have it. The shop works the same way. */
import type { App } from '../game/app.ts';
import { add, button, edge, el, fades, quotes, type Kid } from './dom.ts';
import { faceOf, usesOf, weaponFacts } from './cards.ts';
import { itemIcon, kindIcon, sign } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';
import { armed, canDrink, canUse, cls, drink, isWeapon, item, promote, stat, suits } from '../rules/battle.ts';
import { rank } from '../rules/pace.ts';
import { buy, change, full, move, piles, ROOM, sell, snapshot, takeUp, worth, type Purse } from '../rules/supplies.ts';
import type { Battle, Carried, Unit } from '../rules/types.ts';
import { keepSettings, settings, type Order } from '../game/settings.ts';
import { ask } from './ask.ts';
import { an, BOOST, choosePath, precious, sheet, why } from './pages.ts';

type Bag = Unit | 'wagon';
const gold = (n: number) => n.toLocaleString('en-US');
type Look = { class?: string; n?: Kid; on: () => void };
function slot(c: Carried, o: Look) {
  const i = item(c),
    low = i.uses > 1 && c.uses <= Math.max(1, i.uses * 0.15),
    long = i.name.length;
  return el(
    'button',
    {
      type: 'button',
      class: `slot ${o.class ?? ''}`,
      'data-item': c.id,
      'aria-label': i.name,
      on: (e) => {
        e.stopPropagation();
        o.on();
      },
    },
    itemIcon(c.id),
    el('b', { class: o.n === undefined && low ? 'low' : typeof o.n === 'string' && o.n.length > 4 ? 'tight' : '' }, o.n ?? usesOf(c)),
    el('span', { class: long > 11 ? 'longer' : long > 8 ? 'long' : '' }, i.name),
  );
}
const empty = (open: boolean) => el('div', `slot none${open ? ' open' : ''}`);
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '±0');
const tone = (n: number) => (n > 0 ? 'upp' : n < 0 ? 'down' : 'dim');
/** what a thing would mean for somebody, in a few letters */
function gain(u: Unit, id: string): HTMLElement[] {
  const g = change(u, id);
  if (!g) return suits(u, item(id)) ? [] : [el('em', 'dim', "can't use")];
  if (g.bare) return [el('em', 'upp', `Atk ${stat(u, 'pow') + g.atk}`)];
  return [el('em', tone(g.atk), `Atk ${signed(g.atk)}`), ...(g.spd ? [el('em', tone(g.spd), `Spd ${signed(g.spd)}`)] : [])];
}
/** keeps a list where it was while it is drawn again */
const refill = (e: HTMLElement, ...kids: Node[]) => {
  const y = e.scrollTop;
  e.replaceChildren(...kids);
  e.scrollTop = y;
};
/** the parts of a full wagon */
const SORTS: [string, string[]][] = [
  ['swords', ['sword']],
  ['lances', ['lance']],
  ['axes', ['axe']],
  ['bows', ['bow']],
  ['magic', ['anima', 'light', 'dark']],
  ['staves', ['staff']],
  ['other', ['use', 'key']],
];
/** more people than fit on the screen: their faces stand above the list, to get to anybody at once */
const CROWD = 7;
/** the ways a large company can be listed, and what is said about it */
const ORDERS: Record<Order, [string, string]> = {
  joined: ['joined', 'Everybody stands in the order in which they joined.'],
  level: ['level', 'The most experienced come first.'],
  last: ['last', 'Whoever fought in the last battle comes first.'],
};
const listed = (units: Unit[], how: Order, last: string[]) =>
  [...units].sort((p, q) => (how === 'level' ? rank(q) - rank(p) : how === 'last' ? Number(last.includes(q.id)) - Number(last.includes(p.id)) : 0));
/** the buttons for the parts of a wagon; nothing if there is only one kind of thing in it */
const sortKeys = (kinds: string[], now: string, set: (n: string) => void) => {
  const sorts = SORTS.filter(([, k]) => kinds.some((q) => k.includes(q)));
  return sorts.length < 2
    ? []
    : [['all', []] as const, ...sorts].map(([n, k]) =>
        el(
          'button',
          {
            type: 'button',
            class: n === now ? 'on' : '',
            'aria-label': n,
            'data-sort': n,
            on: (e) => {
              e.stopPropagation();
              sfx('tap');
              set(n);
            },
          },
          n === 'all' ? 'All' : n === 'other' ? 'Other' : kindIcon(k[0]!),
        ),
      );
};
const sorted = (now: string, c: Carried) => now === 'all' || SORTS.find(([n]) => n === now)![1].includes(item(c).kind);
/** what was just tapped stays in sight when the foot of the page grows */
const inSight = (e: HTMLElement) => e.querySelector('.pick')?.scrollIntoView({ block: 'nearest' });

export type Supplies = {
  title: string;
  /** what a first step here means */ note?: string;
  units: Unit[];
  /** none during a battle */ wagon?: Carried[];
  /** during a battle only this one can give and take */ only?: Unit;
  /** using things and throwing them away, with what the rules need for it */ battle?: Battle;
  /** what is wrong with whose weapons, in a sentence */ needs?: () => Map<string, string>;
  /** who came along the last time: a large company can then be listed in another order */ last?: string[];
  /** the page about one person */ about?: (u: Unit, back: () => void) => void;
  /** after every step, to keep it */ changed?: (did: boolean) => void;
  back: () => void;
};
export function suppliesPage(app: App, o: Supplies) {
  let held: { c: Carried; at: Bag } | null = null,
    /** somebody whose hands are full, who has to give something back */ swap: Unit | null = null,
    said = '',
    undo: (() => void) | null = null,
    did = 0,
    fresh: Carried | null = null;
  /** whose things are looked for in the wagon */
  let eye: Unit | null = null,
    sort = 'all';
  /** many people, or a very small screen: a line for each, without the names of the things */
  const lean = o.units.length > CROWD || innerWidth < 380;
  let wide = false,
    needs = new Map<string, string>();
  const turned = !!o.last && o.units.length > CROWD,
    order = el('button', {
      type: 'button',
      class: 'order',
      id: 'order',
      'aria-label': 'Another order',
      on: () => {
        const all = (Object.keys(ORDERS) as Order[]).filter((q) => q !== 'last' || o.last!.length);
        settings.order = all[(all.indexOf(by()) + 1) % all.length]!;
        keepSettings();
        sfx('tap');
        told = ORDERS[settings.order][1];
        paint();
        told = '';
        team.scrollTop = rail.scrollLeft = 0;
        edge(team);
      },
    });
  /** (nobody has fought yet: then there is nothing to go by) */
  const by = (): Order => (settings.order === 'last' && !o.last?.length ? 'joined' : settings.order);
  /** said once, and nothing else is changed by it */
  let told = '';
  const mark = (u: Unit) => (needs.has(u.id) ? el('i', 'bang', '!') : null);
  const rail = el('div', 'rail'),
    team = fades(el('div', 'team')),
    info = el('div', 'held'),
    cart = el('div', 'cart'),
    body = el('div', `supplies${o.wagon ? '' : ' few'}${lean ? ' lean' : ''}`, rail, team, el('div', 'foot', info, o.wagon ? cart : null));
  const bag = (b: Bag) => (b === 'wagon' ? o.wagon! : b.items),
    name = (b: Bag) => (b === 'wagon' ? 'the wagon' : b.name);
  const allowed = (to: Bag) => !!held && held.at !== to && (!o.only || held.at === o.only || to === o.only);
  const step = (f: () => string) => {
    const back = snapshot([...o.units.map((u) => u.items), ...(o.wagon ? [o.wagon] : [])]),
      n = held?.c ?? null;
    said = f();
    did++;
    undo = () => {
      back();
      did--;
      said = '';
      undo = null;
      fresh = null;
      sfx('back');
      o.changed?.(did > 0);
      paint();
    };
    held = null;
    swap = null;
    fresh = n;
    sfx('pick');
    o.changed?.(did > 0);
    paint();
    fresh = null;
  };
  const give = (to: Bag) => {
    if (!held || !allowed(to)) {
      sfx('warn');
      return;
    }
    if (to !== 'wagon' && full(to)) {
      sfx('tap');
      swap = swap === to ? null : to;
      paint();
      return;
    }
    const { c, at } = held;
    step(() => {
      move(bag(at), c, bag(to));
      return to === 'wagon' ? `The ${item(c).name} is in the wagon.` : `${to.name} has the ${item(c).name} now.`;
    });
  };
  const pick = (c: Carried, at: Bag) => {
    // anywhere in the row gives what is held, also on one of their things
    if (held && allowed(at) && at !== swap) {
      give(at);
      return;
    }
    if (held && swap && at === swap) {
      const { c: mine, at: from } = held,
        u = swap;
      step(() => {
        move(bag(from), mine, u.items, c);
        return `${u.name} has the ${item(mine).name}, and the ${item(c).name} went to ${name(from)}.`;
      });
      return;
    }
    sfx('tap');
    said = '';
    undo = null;
    swap = null;
    held = held?.c === c ? null : { c, at };
    paint();
  };
  const row = (u: Unit) => {
    const can = allowed(u),
      mine = held?.at === u,
      hand = armed(u),
      tag = el('span', 'offer');
    if (can) add(tag, ...gain(u, held!.c.id), el('b', { class: 'give' }, full(u) ? 'Swap' : 'Give'));
    const things = el(
      'div',
      'slots',
      ...u.items.map((c) =>
        slot(c, {
          class: `${c === held?.c ? 'pick ' : ''}${c === hand ? 'hand ' : ''}${c === fresh ? 'fresh ' : ''}${suits(u, item(c)) ? '' : 'cant'}`,
          on: () => pick(c, u),
        }),
      ),
      ...Array.from({ length: Math.max(0, ROOM - u.items.length) }, (_, i) => empty(can && !i)),
    );
    const about = (q: MouseEvent) => {
      q.stopPropagation();
      if (can) give(u);
      else if (o.about) {
        sfx('open');
        o.about(u, paint);
      }
    };
    const e = el(
      'div',
      {
        // (whoever has been looked for by their face is shown with the names of everything they have)
        class: `man${lean && eye === u ? ' names' : ''}${mine ? ' from' : ''}${can ? ' can' : ''}${swap === u ? ' swap' : ''}`,
        'data-who': u.id,
        on: () => {
          if (can) give(u);
        },
      },
      el('button', { type: 'button', class: 'mug', 'aria-label': u.name, on: about }, faceOf(u), mark(u)),
      lean
        ? el(
            'div',
            { class: 'top', on: about },
            el('b', needs.has(u.id) ? 'low' : '', u.name),
            can ? tag : el('small', {}, `Lv ${u.level}`, needs.has(u.id) ? el('b', 'low', ' !') : null),
          )
        : el('div', 'top', el('b', {}, u.name), el('small', {}, `${cls(u).name} · Lv ${u.level}`), tag),
      things,
    );
    return e;
  };
  /** one small face: gives what is held, or goes to that person in the list */
  const small = (u: Unit) => {
    const can = allowed(u),
      g = can ? change(u, held!.c.id) : null,
      use = !held || suits(u, item(held.c.id)),
      up = g ? (g.bare ? 1 : g.atk) : 0;
    return el(
      'button',
      {
        type: 'button',
        class: `face1${!held && eye === u ? ' from' : ''}${can ? ' can' : ''}${use ? '' : ' no'}${held?.at === u ? ' from' : ''}${swap === u ? ' swap' : ''}`,
        'data-face': u.id,
        'aria-label': u.name,
        on: () => {
          if (can) {
            give(u);
            go(u);
          } else {
            sfx('tap');
            eye = eye === u ? null : u;
            paint();
            go(u, true);
          }
        },
      },
      el('div', 'mug', faceOf(u)),
      mark(u),
      up ? el('i', `tri ${up > 0 ? 'good' : 'bad'}`, up > 0 ? '▲' : '▼') : can && full(u) ? el('i', 'tri', '⇄') : null,
    );
  };
  const go = (u: Unit, flash = false) => {
    const e = team.querySelector<HTMLElement>(`[data-who="${u.id}"]`);
    if (!e) return;
    team.scrollTop = e.offsetTop - team.offsetTop - (team.clientHeight - e.offsetHeight) / 2;
    if (flash) e.classList.add('found');
    edge(team);
  };
  const paint = () => {
    needs = o.needs?.() ?? new Map();
    const people = turned ? listed(o.units, by(), o.last!) : o.units;
    refill(team, ...people.map(row));
    const crowd = o.units.length > CROWD || wide,
      x = rail.scrollLeft;
    rail.style.display = crowd ? '' : 'none';
    rail.replaceChildren(...(turned ? [order] : []), ...(crowd ? people.map(small) : []));
    order.replaceChildren(el('small', {}, 'By'), el('b', {}, ORDERS[by()][0]));
    rail.scrollLeft = x;
    if (o.wagon) {
      const full1 = piles(o.wagon),
        kinds = full1.map((q) => item(q[0]!).kind);
      if (!wide || !full1.some((q) => sorted(sort, q[0]!))) sort = 'all';
      const fits = (c: Carried) => !eye || !!held || canUse(eye, item(c)),
        p = full1.filter((q) => sorted(sort, q[0]!)).sort((x, y) => Number(fits(y[0]!)) - Number(fits(x[0]!))),
        can = allowed('wagon');
      let list = cart.querySelector<HTMLElement>('.slots');
      if (!list) {
        list = fades(el('div', 'slots'));
        cart.append(el('div', 'top'), el('div', 'sorts'), list);
        cart.addEventListener('click', () => {
          if (allowed('wagon')) give('wagon');
        });
      }
      if (full1.length <= 10) wide = false;
      body.classList.toggle('open', wide);
      body.classList.toggle('inhand', !!held);
      const all =
        full1.length > 10
          ? el(
              'button',
              {
                type: 'button',
                class: 'all',
                id: 'all',
                on: (e) => {
                  e.stopPropagation();
                  sfx('tap');
                  wide = !wide;
                  paint();
                },
              },
              wide ? 'Show less' : `Show all ${o.wagon.length}`,
            )
          : '';
      cart.classList.toggle('can', can);
      cart.firstElementChild!.replaceChildren(
        el('b', {}, 'Wagon'),
        el('small', {}, !full1.length ? 'Nothing in it' : eye && !held ? `for ${eye.name}` : ''),
        all,
        can ? el('span', 'offer', el('b', 'give', 'Put here')) : '',
      );
      cart.children[1]!.replaceChildren(
        ...(wide
          ? sortKeys(kinds, sort, (n) => {
              sort = n;
              if (held && held.at === 'wagon' && !sorted(n, held.c)) held = null; // (nothing stays in hand that can't be seen any more)
              list.scrollTop = 0;
              paint();
            })
          : []),
      );
      refill(
        list,
        ...p.map((q) =>
          slot(q[0]!, {
            class: `${fits(q[0]!) ? '' : 'cant '}${held?.at === 'wagon' && q.includes(held.c) ? 'pick ' : ''}${fresh && q.includes(fresh) ? 'fresh' : ''}`,
            n: q.length > 1 ? `×${q.length}` : undefined,
            on: () => pick(q[0]!, 'wagon'),
          }),
        ),
        ...Array.from({ length: Math.max(can ? 1 : 0, ROOM - p.length) }, (_, i) => empty(can && !i)),
      );
    }
    if (!held) {
      const [first] = needs.values(),
        wrong = eye ? needs.get(eye.id) : did ? undefined : first,
        others = eye ? 0 : needs.size - 1;
      info.className = 'held idle';
      info.replaceChildren(
        said || told
          ? el('p', {}, said || told)
          : wrong
            ? el('p', {}, el('b', 'low', quotes(wrong)), others ? ` ${others === 1 ? 'One other person has' : `${others} others have`} a red !, too.` : '')
            : el(
                'p',
                'dim',
                o.note && !did ? el('b', {}, `${o.note} `) : null,
                crowd
                  ? 'Tap an item, then whoever should have it. A face in the top row shows what everything is called.'
                  : 'Tap an item, then whoever should have it.',
              ),
        undo
          ? el(
              'div',
              'keys',
              button([sign('back'), 'Undo'], () => undo?.(), { id: 'undo' }),
            )
          : '',
      );
      edges();
      return;
    }
    const { c, at } = held,
      i = item(c),
      u = at === 'wagon' ? null : at,
      keys: HTMLElement[] = [];
    info.className = 'held';
    if (u && (isWeapon(i) || i.kind === 'staff') && canUse(u, i) && u.items.indexOf(c) > 0 && armed(u) !== c && (!o.only || u === o.only))
      keys.push(
        button(
          'Take in hand',
          () =>
            step(() => {
              takeUp(u, c);
              return `${u.name} has the ${i.name} in hand.`;
            }),
          { class: 'main', id: 'hand' },
        ),
      );
    if (u && o.battle && i.kind === 'use' && ['heal', 'cure', 'promote', 'boost'].includes(i.use!))
      keys.push(button('Use', () => void use(u, c), { off: !canDrink(u, i), class: 'main', id: 'use' }));
    if (o.wagon && u) keys.push(button('To the wagon', () => give('wagon'), { id: 'store' }));
    if (o.battle && !precious(i))
      keys.push(
        button(
          'Throw away',
          () =>
            void ask(app, `Throw the ${i.name} away for good?`, 'Throw away', 'Keep it').then((ok) => {
              if (ok)
                step(() => {
                  bag(at).splice(bag(at).indexOf(c), 1);
                  return `The ${i.name} is gone.`;
                });
            }),
          { id: 'toss' },
        ),
      );
    info.replaceChildren(
      el(
        'div',
        'line',
        itemIcon(c.id),
        el('b', {}, i.name),
        el('small', {}, `${i.lasting ? 'never wears out · ' : i.uses > 1 ? `${c.uses} of ${i.uses} uses · ` : ''}${u ? u.name : 'Wagon'}`),
      ),
      el(
        'p',
        {},
        swap
          ? el('b', 'upp', `${swap.name}'s hands are full. Tap what ${swap.name} should give back.`)
          : isWeapon(i)
            ? [el('b', {}, weaponFacts(u, c)), el('br'), i.text]
            : i.text,
      ),
      // (a guest's own things are only lent, whoever carries them)
      c.of && o.battle
        ? el('p', 'lent', `It belongs to ${o.battle.units.find((q) => q.id === c.of)?.name ?? 'a guest'}, who takes it home after the battle.`)
        : '',
      keys.length ? el('div', 'keys', ...keys) : '',
    );
    info.scrollTop = 0; // (its name first, also when more had been read about the last one)
    inSight(at === 'wagon' ? cart : team);
    edges();
  };
  const edges = () => {
    edge(team);
    const l = cart.querySelector<HTMLElement>('.slots');
    if (l) edge(l);
  };
  const use = async (u: Unit, c: Carried) => {
    const i = item(c),
      b = o.battle!;
    if (!canDrink(u, i)) {
      said = '';
      info.querySelector('.why')?.remove();
      info.querySelector('p')!.after(el('p', 'why', why(u, c)));
      return;
    }
    const done = (t: string) => {
      held = null;
      undo = null;
      said = t;
      did++;
      sfx('join');
      o.changed?.(did > 0);
      paint();
    };
    if (i.use === 'promote') {
      choosePath(app, u, (to) => {
        drink(b, u, c);
        promote(u, to);
        done(`${u.name} is a ${cls(u).name} now.`);
      });
      return;
    }
    if (i.use === 'boost' && !(await ask(app, `Use the ${i.name} on ${u.name}? It's gone afterwards.`, 'Use it', 'Not yet'))) return;
    const r = drink(b, u, c);
    done(r.stat ? `${u.name}'s ${BOOST[r.stat]} went up by ${r.n}.` : `${u.name} feels better.`);
  };
  sheet(app, o.title, body, o.back, { class: 'tall' });
  paint();
}

/** two or more people who stand side by side in a battle: the one whose turn it is gives and takes */
export const tradePage = (app: App, u: Unit, mates: Unit[], back: () => void, changed: (did: boolean) => void) =>
  suppliesPage(app, {
    title: 'Trade',
    units: [u, ...mates],
    only: u,
    back,
    changed,
    note: u.past !== 'busy' ? `After a trade ${u.name} can still act, but not walk any more this turn.` : undefined,
  });
/** a counter: tap what to buy, then who gets it. During a battle `people` is whoever stands there, and the wagon's things aren't for sale */
export function shopPage(
  app: App,
  purse: Purse,
  who: Unit | Unit[],
  wares: string[],
  back: () => void,
  /** something was bought or sold, or taken back (then maybe nothing is left of it): counts at once */ changed?: (did: boolean) => void,
  /** things there is only one of, until they are sold */ ones: { id: string; sold: () => boolean; mark: (sold: boolean) => void }[] = [],
) {
  const left = () => ones.filter((q) => !q.sold()),
    goods = () => [...left().map((q) => q.id), ...wares];
  const people = Array.isArray(who) ? who : [who],
    town = Array.isArray(who);
  let tab: 'buy' | 'sell' = 'buy',
    at: string | null = null,
    sold: { c: Carried; from: Carried[]; n: number } | null = null,
    said = '',
    undo: (() => void) | null = null,
    did = 0,
    last: Bag | null = null,
    seen: string | null = null,
    sort = 'all';
  const many = people.length > CROWD,
    rail = el('div', 'rail');
  const tabs = el('div', 'tabs'),
    list = fades(el('div', 'team')),
    foot = el('div', 'foot'),
    purseText = el('span', 'gold'),
    body = el('div', 'supplies counter', tabs, rail, list, foot);
  const step = (f: () => string) => {
    const b = snapshot([...people.map((u) => u.items), purse.convoy], purse);
    said = f();
    did++;
    undo = () => {
      b();
      did--;
      said = '';
      undo = null;
      last = null;
      sold = null;
      sfx('back');
      changed?.(did > 0);
      paint();
    };
    sfx('gold');
    changed?.(did > 0);
    paint();
    last = null;
  };
  const news = () => (said ? el('div', 'news', el('span', {}, said), undo ? button([sign('back'), 'Undo'], () => undo?.(), { id: 'undo' }) : null) : null);
  const buyFor = (to: Bag) => {
    if (!at) return;
    const id = at,
      i = item(id),
      one = left().find((q) => q.id === id);
    if (i.price > purse.gold) {
      sfx('warn');
      undo = null;
      said = "There isn't enough gold for that.";
      paint();
      return;
    }
    if (to !== 'wagon' && full(to)) {
      sfx('warn');
      undo = null;
      said = `${to.name}'s hands are full. The wagon has room.`;
      paint();
      return;
    }
    last = to;
    step(() => {
      buy(purse, id, to === 'wagon' ? purse.convoy : to.items);
      if (one) {
        one.mark(true);
        at = null;
      }
      return to === 'wagon' ? `The ${i.name} is in the wagon.` : `${to.name} has ${an(i.name)}.`;
    });
    if (one) {
      const back = undo!;
      undo = () => {
        one.mark(false);
        back();
      };
      paint();
    }
  };
  const buying = () => {
    refill(
      list,
      el(
        'div',
        'wares',
        ...goods().map((id) => {
          const i = item(id),
            one = left().some((q) => q.id === id),
            dear = i.price > purse.gold,
            own = [...people.flatMap((u) => u.items), ...purse.convoy].filter((c) => c.id === id).length;
          return el(
            'button',
            {
              type: 'button',
              class: `ware${one ? ' one' : ''}${id === at ? ' pick' : ''}${dear ? ' dear' : ''}`,
              'data-item': id,
              on: () => {
                sfx('tap');
                at = at === id ? null : id;
                said = '';
                undo = null;
                paint();
              },
            },
            itemIcon(id),
            el('span', {}, i.name),
            el('small', {}, el('b', {}, `${gold(i.price)} g`), one ? 'only one' : own && town ? `have ${own}` : ''),
          );
        }),
      ),
    );
    if (!at) {
      foot.replaceChildren(
        el(
          'div',
          'held idle',
          news() ??
            el(
              'p',
              'dim',
              town
                ? 'Tap something to see what it does and who can use it.'
                : did || people[0]!.past
                  ? 'Tap something to see what it does.'
                  : `Tap something to see what it does. After buying or selling ${people[0]!.name} can still act, but not walk any more this turn.`,
            ),
        ),
      );
      return;
    }
    const id = at,
      i = item(id),
      dear = i.price > purse.gold;
    const tile = (u: Unit) => {
      const g = gain(u, id),
        own = u.items.filter((c) => c.id === id),
        has = own.length,
        hand = isWeapon(i) ? armed(u) : undefined,
        low = hand && item(hand).kind === i.kind && hand.uses <= Math.max(5, item(hand).uses * 0.15) ? hand : null;
      return el(
        'button',
        {
          type: 'button',
          class: `buyer${suits(u, i) ? '' : ' no'}${full(u) || dear ? ' off' : ''}${last === u ? ' fresh' : ''}`,
          'data-who': u.id,
          on: () => buyFor(u),
        },
        el('div', 'mug', faceOf(u)),
        el('b', {}, u.name),
        ...(g.length ? g : [el('em', 'dim', has ? `has ${has}` : 'has none')]),
        low ? el('small', 'low', `${low.uses} ${low.uses === 1 ? 'use' : 'uses'} left`) : null,
        has && i.uses > 1 && !low
          ? el('small', {}, `has ${own.reduce((n, c) => n + c.uses, 0)} uses`)
          : el('small', full(u) ? 'low' : '', full(u) ? 'Full' : `${u.items.length} of ${ROOM}`),
      );
    };
    const inWagon = purse.convoy.filter((c) => c.id === id).length;
    // with many people, those who can use it come first
    const order = people.length > 12 ? [...people].sort((a, b) => Number(suits(b, i)) - Number(suits(a, i))) : people,
      y = foot.querySelector('.buyers')?.scrollTop ?? 0,
      buyers = fades(el('div', `buyers${people.length > 6 ? ' many' : ''}`, ...order.map(tile))),
      words = fades(el('p', {}, isWeapon(i) ? [el('b', {}, weaponFacts(null, { id, uses: i.uses })), el('br'), i.text] : i.text));
    foot.replaceChildren(
      el('div', 'held', el('div', 'line', itemIcon(id), el('b', {}, i.name), el('small', {}, i.uses > 1 ? `${i.uses} uses` : '')), words),
      news() ?? el('h3', dear ? 'low' : '', dear ? `You need ${gold(i.price - purse.gold)} more gold` : `Buy for ${gold(i.price)} gold: tap who gets it`),
      buyers,
      el(
        'button',
        { type: 'button', class: `tocart${dear ? ' off' : ''}${last === 'wagon' ? ' fresh' : ''}`, 'data-who': 'wagon', on: () => buyFor('wagon') },
        sign('convoy'),
        el('b', {}, 'Wagon'),
        el('small', {}, inWagon ? `has ${inWagon}` : 'has none'),
        el('span', 'offer', 'Put it here'),
      ),
    );
    if (seen === id) buyers.scrollTop = y;
    else foot.scrollTop = 0; // (its name first, also when somebody far down had been looked at)
    seen = id;
    edge(buyers);
    edge(words);
  };
  const selling = () => {
    const price = (c: Carried, from: Carried[], n = 1, k = '') =>
      slot(c, {
        class: `${k} ${sold?.c === c ? 'pick ' : ''}${worth(c) ? '' : 'cant'}`,
        // (what one of them brings, and how many there are)
        n: `${worth(c) ? gold(worth(c)) : '–'}${n > 1 ? ` ×${n}` : ''}`,
        on: () => {
          sfx('tap');
          said = '';
          undo = null;
          sold = sold?.c === c ? null : { c, from, n };
          paint();
          foot.scrollTop = 0; // (its name first, also when more had been read about the last one)
        },
      });
    const all = piles(purse.convoy),
      kinds = all.map((q) => item(q[0]!).kind),
      turn = (n: string) => {
        sort = n;
        if (sold?.from === purse.convoy && !sorted(n, sold.c)) sold = null; // (nothing can be sold that isn't in sight)
        paint();
      };
    if (all.length <= 10 || !all.some((q) => sorted(sort, q[0]!))) sort = 'all';
    refill(
      list,
      // (most of what is sold lies in the wagon, so it comes first, however many people there are)
      ...(town
        ? [
            el(
              'div',
              'cart',
              el('div', 'top', el('b', {}, 'Wagon'), el('small', {}, purse.convoy.length ? '' : 'Nothing in it')),
              el('div', 'sorts', ...(all.length > 10 ? sortKeys(kinds, sort, turn) : [])),
              el('div', 'slots', ...all.filter((q) => sorted(sort, q[0]!)).map((q) => price(q[0]!, purse.convoy, q.length))),
            ),
          ]
        : []),
      ...people.map((u) =>
        el(
          'div',
          { class: 'man priced', 'data-who': u.id },
          el('div', 'mug', faceOf(u)),
          el('div', 'top', el('b', {}, u.name), el('small', {}, `${cls(u).name} · Lv ${u.level}`)),
          el('div', 'slots', ...u.items.map((c) => price(c, u.items, 1, c === armed(u) ? 'hand' : ''))),
        ),
      ),
    );
    if (!sold) {
      foot.replaceChildren(el('div', 'held idle', news() ?? el('p', 'dim', 'Tap what you want to sell. The numbers are what the shop pays.')));
      return;
    }
    const { c, from, n } = sold,
      w = worth(c),
      i = item(c);
    foot.replaceChildren(
      el(
        'div',
        'held',
        el('div', 'line', itemIcon(c.id), el('b', {}, i.name), el('small', {}, i.uses > 1 ? `${c.uses} of ${i.uses} uses` : '')),
        el('p', {}, w ? i.text : c.of ? 'This is only lent. It goes home with its owner after the battle.' : "The shop doesn't buy this."),
        w
          ? el(
              'div',
              'keys',
              button(
                `Sell for ${gold(w)} gold`,
                () => {
                  step(() => {
                    sell(purse, c, from);
                    const more = n > 1 ? from.find((q) => q.id === c.id && q.uses === c.uses) : undefined;
                    sold = more ? { c: more, from, n: n - 1 } : null;
                    return `Sold the ${i.name} for ${gold(w)} gold.`;
                  });
                },
                { class: 'main', id: 'sell' },
              ),
              n > 1
                ? button(
                    `Sell all ${n} for ${gold(w * n)}`,
                    () =>
                      step(() => {
                        for (const q of from.filter((q) => q.id === c.id && q.uses === c.uses)) sell(purse, q, from);
                        sold = null;
                        return `Sold ${n} of ${i.name} for ${gold(w * n)} gold.`;
                      }),
                    { id: 'sellall' },
                  )
                : null,
            )
          : '',
      ),
      ...(said ? [news()!] : []),
    );
  };
  /** with many people their faces stand above the list, and the wagon before them */
  const jump = (to: string) => {
    sfx('tap');
    const e = list.querySelector<HTMLElement>(to);
    if (!e) return;
    list.scrollTop = e.offsetTop - list.offsetTop;
    e.classList.add('found');
    edge(list);
  };
  const paint = () => {
    const x = rail.scrollLeft,
      sells = many && tab === 'sell';
    rail.style.display = sells ? '' : 'none';
    rail.replaceChildren(
      ...(sells
        ? [
            ...(town
              ? [el('button', { type: 'button', class: 'order', 'aria-label': 'Wagon', 'data-face': 'wagon', on: () => jump('.cart') }, sign('convoy'))]
              : []),
            ...people.map((u) =>
              el(
                'button',
                { type: 'button', class: 'face1', 'data-face': u.id, 'aria-label': u.name, on: () => jump(`[data-who="${u.id}"]`) },
                el('div', 'mug', faceOf(u)),
              ),
            ),
          ]
        : []),
    );
    rail.scrollLeft = x;
    purseText.textContent = `${gold(purse.gold)} gold`;
    tabs.replaceChildren(
      ...(['buy', 'sell'] as const).map((t) =>
        el(
          'button',
          {
            class: t === tab ? 'on' : '',
            type: 'button',
            id: `tab${t}`,
            on: () => {
              if (t === tab) return;
              sfx('tap');
              tab = t;
              at = null;
              sold = null;
              said = '';
              undo = null;
              list.scrollTop = 0;
              paint();
            },
          },
          t === 'buy' ? 'Buy' : 'Sell',
        ),
      ),
      purseText,
    );
    if (tab === 'buy') buying();
    else selling();
    inSight(list);
    edge(list);
  };
  sheet(app, wares.some((g) => isWeapon(item(g))) ? 'Armory' : 'Shop', body, back, { class: 'tall' });
  paint();
}
