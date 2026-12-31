/** The menu during a battle, in three parts: how it stands, who is here, settings. */
import { leadName } from '../story/lead.ts';
import { blunted, list, neededNames } from '../rules/stools.ts';
import type { Fight } from '../game/fight.ts';
import { button, el } from './dom.ts';
import { sheet } from './pages.ts';
import { ask } from './ask.ts';
import { savedLine } from './keeping.ts';
import { unsaved } from '../game/save.ts';
import { readKeys } from './help.ts';
import { settingsList } from './settings.ts';
import { unitCard, unitPage } from './cards.ts';
import { sfx } from '../audio/sfx.ts';
import { bare } from '../rules/battle.ts';
import { aided } from '../rules/setup.ts';
import { howOf, type Def } from '../story/battles.ts';
import type { Unit } from '../rules/types.ts';

/** how it is lost: always said, also where another text explains how the battle works */
export const losing = (d: Def) => d.lose ?? `Lost if ${list(neededNames(d, leadName()), 'or')} falls.`;
const PARTS = [
  ['goal', 'Goal'],
  ['people', 'People'],
  ['settings', 'Settings'],
] as const;
let last: (typeof PARTS)[number][0] = 'goal';
export function battleMenu(f: Fight, part: typeof last = 'goal') {
  const b = f.b,
    d = f.def,
    alive = (s: string) => b.units.filter((u) => u.side === s && u.hp > 0 && !(s === 'enemy' && (u.carriedBy || f.hides(u)))),
    dawn = f.dawn(),
    eve = f.eve(),
    fresh = !!dawn && JSON.stringify(dawn) === JSON.stringify(b);
  const back = (why: 'round' | 'before' | 'again' | 'map' | 'title', text: string, yes: string) =>
    void ask(f.app, text, yes, 'Stay here').then((ok) => {
      if (ok) {
        page.close();
        f.leave(why);
      }
    });
  const goal = () => [
    unsaved() ? savedLine() : null,
    el(
      'div',
      'goalbox',
      el('b', {}, (f.b.read !== undefined && d.thenText) || d.goalText),
      d.how ? el('span', {}, howOf(d, b)) : null,
      aided(d, b) ? el('span', {}, aided(d, b)!) : null,
      el('span', 'losing', losing(d)),
      d.blunt ? el('span', {}, blunted(d, b.stools)!) : null,
    ),
    el(
      'div',
      'tally',
      el('span', {}, el('b', {}, b.turn), 'turn'),
      el('span', 'p', el('b', {}, alive('player').length), 'yours'),
      alive('ally').length ? el('span', 'a', el('b', {}, alive('ally').length), 'allies') : null,
      el('span', 'e', el('b', {}, alive('enemy').length), 'foes'),
      el('span', {}, el('b', {}, b.gold.toLocaleString('en-US')), 'gold'),
    ),
    el(
      'div',
      'keys col',
      button(
        'Save and leave',
        () => {
          page.close();
          f.leave('title');
        },
        { id: 'leave' },
      ),
      f.early && f.canChoose
        ? button(
            'Back to the map to bring others',
            () => {
              page.close();
              f.leave('map');
            },
            { id: 'others' },
          )
        : null,
    ),
    ...(f.early
      ? []
      : [
          el('h3', {}, 'Made a mistake?'),
          el(
            'div',
            'keys col',
            dawn
              ? button(
                  `Back to the start of turn ${b.turn}`,
                  () => {
                    if (!fresh) back('round', `Go back to how everything stood when turn ${b.turn} began? Whatever you did since then is undone.`, 'Go back');
                  },
                  { id: 'round', off: fresh },
                )
              : null,
            eve
              ? button(
                  `Back to the start of turn ${eve.turn}`,
                  () =>
                    back(
                      'before',
                      `Go back to how everything stood when turn ${eve.turn} began? Whatever has happened since then is undone, on both sides.`,
                      'Go back',
                    ),
                  { id: 'before' },
                )
              : null,
            f.canChoose && bare(b)
              ? button('Back to the map for other weapons', () => back('map', 'Go back to the map? This battle begins anew when you come back.', 'Go back'), {
                  id: 'rearm',
                })
              : null,
            button('Start the battle over', () => back('again', 'Begin this battle again from the first turn?', 'Start over'), { id: 'again' }),
          ),
          el('h3', {}, 'Read again'),
          readKeys(f.app, null),
          dawn && fresh ? el('p', 'dim', "You haven't done anything yet this turn.") : null,
        ]),
  ];
  const card = (u: Unit) => {
    const c = unitCard(u);
    c.classList.toggle('spent', u.side === 'player' && u.done);
    c.addEventListener('click', () => {
      sfx('open');
      const v = f.page(
        unitPage(
          b,
          u,
          u.carriedBy
            ? null
            : el(
                'div',
                'keys',
                button(
                  'Show on the map',
                  () => {
                    v.remove();
                    page.close();
                    f.find(u);
                  },
                  { class: 'main', id: 'find' },
                ),
              ),
        ),
      );
    });
    return c;
  };
  const people = () =>
    (
      [
        ['player', 'Your people'],
        ['ally', 'Allies'],
        ['enemy', 'Foes'],
      ] as const
    ).flatMap(([s, t]) => {
      const list = alive(s).sort((p, q) => Number(q.boss ?? false) - Number(p.boss ?? false));
      return list.length ? [el('h3', {}, `${t} (${list.length})`), el('div', 'list cards', ...list.map(card))] : [];
    });
  const tabs = el('div', 'tabs three'),
    body = el('div', 'bmenu'),
    paint = () => {
      tabs.replaceChildren(
        ...PARTS.map(([id, name]) =>
          el(
            'button',
            {
              type: 'button',
              class: id === last ? 'on' : '',
              id: `part-${id}`,
              on: () => {
                if (id === last) return;
                sfx('tap');
                last = id;
                paint();
              },
            },
            name,
          ),
        ),
      );
      body.replaceChildren(...(last === 'goal' ? goal() : last === 'people' ? people() : [settingsList()]).filter((e) => !!e));
    };
  last = part;
  paint();
  const page = sheet(f.app, d.name, el('div', {}, tabs, body), () => {}, { class: 'parts' });
}
