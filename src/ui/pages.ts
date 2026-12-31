/** Pages over the map: what somebody carries, and the way to a new class. */
import { BOOK } from '../rules/book.ts';
import type { App } from '../game/app.ts';
import { button, el, hide, show, type Kid } from './dom.ts';
import { itemRow, weaponFacts } from './cards.ts';
import { sign } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';
import { armed, canDrink, canUse, climbs, cls, drink, isWeapon, item, KINDS, promote, trades } from '../rules/battle.ts';
import { capOf, CLASSES, type Item, type Kind, type Stat } from '../rules/data.ts';
import { CAST } from '../story/cast.ts';
import type { Battle, Carried, Unit } from '../rules/types.ts';
import { ask } from './ask.ts';

export function sheet(
  app: App,
  title: Kid,
  body: HTMLElement,
  back: () => void,
  o: { class?: string; foot?: Kid[]; /** above everything else, also above the questions about saving */ top?: boolean } = {},
) {
  const veil = show(app.ui, el('div', o.top ? 'veil top saving' : 'veil')),
    end = () => {
      hide(veil);
      back();
    };
  veil.append(
    el(
      'div',
      `page ${o.class ?? ''}`,
      el('header', {}, el('h2', {}, title), button(sign('close'), end, { class: 'x', sound: 'back', id: 'close' })),
      body,
      o.foot && el('div', 'keys', ...o.foot),
    ),
  );
  veil.addEventListener('click', (e) => {
    if (e.target === veil) end();
  });
  return { veil, end, close: () => hide(veil) };
}
/** made for one person, and never sold again */
export const precious = (i: Item) => !!i.only && !!CAST[i.only];
export const BOOST: Record<string, string> = {
  hp: 'health',
  pow: 'strength',
  skl: 'skill',
  spd: 'speed',
  lck: 'luck',
  def: 'defense',
  res: 'resistance',
  mov: 'movement',
  con: 'build',
};
export function itemsPage(
  app: App,
  b: Battle,
  u: Unit,
  on: {
    used: (say: { hp?: number; text?: string }) => void;
    /** another weapon in hand, or something thrown away: counts at once */ changed: () => void;
    back: () => void;
  },
) {
  const list = el('div', 'list'),
    info = el('div', 'info');
  let picked: Carried | null = null;
  const paint = () => {
    list.replaceChildren(
      ...u.items.map((c) =>
        itemRow(c, {
          u,
          picked: c === picked,
          first: isWeapon(item(c)) && canUse(u, item(c)) && u.items.find((q) => isWeapon(item(q)) && canUse(u, item(q))) === c,
          on: () => {
            sfx('tap');
            picked = c === picked ? null : c;
            paint();
          },
        }),
      ),
    );
    if (!picked) {
      info.replaceChildren(el('p', 'dim', 'Tap an item to see what it does.'));
      return;
    }
    const c = picked,
      i = item(c),
      keys: HTMLElement[] = [];
    if (isWeapon(i) || i.kind === 'staff') {
      if (u.items.indexOf(c) > 0 && armed(u) !== c)
        keys.push(
          button(
            'Take in hand',
            () => {
              u.items.splice(u.items.indexOf(c), 1);
              u.items.unshift(c);
              on.changed();
              picked = null;
              paint();
            },
            { off: !canUse(u, i), class: 'main' },
          ),
        );
    } else if (i.kind === 'use' && i.use !== 'sell' && i.use !== 'key' && i.use !== 'chest' && i.use !== 'door')
      keys.push(
        button(
          'Use',
          () => {
            if (!canDrink(u, i, b)) {
              info.querySelector('.why')?.remove();
              info.append(el('p', 'why', why(u, c)));
              return;
            }
            if (i.use === 'promote') {
              choosePath(app, u, (to) => {
                drink(b, u, c);
                promote(u, to);
                page.close();
                on.used({ text: `${u.name} is a ${cls(u).name} now.` });
              });
              return;
            }
            const r = drink(b, u, c);
            page.close();
            on.used(
              r.hp
                ? { hp: r.hp }
                : r.stat
                  ? { text: `${u.name}'s ${BOOST[r.stat]} went up by ${r.n}.` }
                  : { text: i.use === 'torch' ? `${u.name} lights a torch.` : `${u.name} feels better.` },
            );
          },
          { off: !canDrink(u, i, b), class: 'main', id: 'use' },
        ),
      );
    if (!precious(i))
      keys.push(
        button(
          'Throw away',
          () =>
            void ask(app, `Throw the ${i.name} away for good?`, 'Throw away', 'Keep it').then((ok) => {
              if (ok) {
                u.items.splice(u.items.indexOf(c), 1);
                on.changed();
                picked = null;
                paint();
              }
            }),
          {},
        ),
      );
    info.replaceChildren(el('p', {}, isWeapon(i) ? [el('b', {}, weaponFacts(u, c)), el('br'), i.text] : i.text), el('div', 'keys', ...keys));
  };
  const page = sheet(app, `${u.name}'s items`, el('div', {}, list, info), on.back);
  paint();
}
export const why = (u: Unit, c: Carried) => {
  const i = item(c);
  return !canUse(u, i)
    ? `${u.name} can't use this.`
    : i.use === 'heal'
      ? `${u.name} is in full health.`
      : i.use === 'cure'
        ? `${u.name} isn't poisoned.`
        : i.use === 'promote'
          ? {
              now: 'Not now.',
              done: `${u.name} has been promoted already.`,
              lead: `${u.name}'s time will come in another way.`,
              never: `${u.name} can't be promoted. There is no second class for ${an(cls(u).name.toLowerCase())}.`,
              level: `${u.name} has to reach level 10 first.`,
            }[climbs(u)]
          : i.use === 'boost'
            ? `${u.name}'s ${BOOST[i.stat!]} can't get any higher${cls(u).to?.some((k) => capOf(CLASSES[k]!)[i.stat as Stat] > u.stats[i.stat as Stat]) ? ' before a promotion' : ''}.`
            : 'Not now.';
};
/** which way to go at a promotion: what it brings, and also what it costs, before anybody says yes */
export function choosePath(app: App, u: Unit, pick: (to: string) => void) {
  const to = cls(u).to ?? [],
    body = el(
      'div',
      'paths',
      el(
        'p',
        'forgood',
        BOOK.long
          ? `This is for good. ${u.name} gets stronger at once and keeps their level.`
          : `This is for good. ${u.name} gets stronger at once, starts again at level 1, and learns less than half as fast from then on.`,
      ),
    );
  const s = sheet(app, `A new path for ${u.name}`, body, () => {});
  body.append(
    ...to.map((id) => {
      const c = CLASSES[id]!,
        g = c.gain!,
        { less, more } = trades(u.cls, id);
      const e = el(
        'button',
        { class: 'path', type: 'button' },
        el('h3', {}, c.name),
        el('p', {}, c.text),
        el(
          'div',
          'gains',
          ...Object.entries(g)
            .filter(([, n]) => n)
            .map(([k, n]) => el('span', {}, BOOST[k] === 'strength' && c.magic ? 'magic' : BOOST[k], el('b', {}, `+${n}`))),
        ),
        el(
          'p',
          'dim',
          `Moves ${c.move} · ${Object.keys(c.kinds)
            .map((k) => KINDS[k as Kind])
            .join(', ')}`,
        ),
        more.length ? el('p', 'better', `${u.name} ${and(more)}.`) : null,
        less.length ? el('p', 'worse', `${u.name} ${and(less)}.`) : null,
      );
      e.addEventListener('click', () => {
        sfx('pick');
        const lost = less.filter((q) => q.startsWith('can no longer'));
        void ask(app, `${u.name} becomes ${an(c.name)}?${lost.length ? ` ${u.name} ${and(lost)}.` : ''} This can't be taken back.`, 'Yes', 'Not yet').then(
          (ok) => {
            if (ok) {
              s.close();
              pick(id);
            }
          },
        );
      });
      return e;
    }),
  );
}
export const an = (s: string) => `${/^[AEIOU]/i.test(s) ? 'an' : 'a'} ${s}`;
const and = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
