/** The pages between battles: who comes along, what they carry, who has become friends. */
import type { App } from '../game/app.ts';
import type { Game } from '../game/save.ts';
import { deserted, mayClimb, talked, talksOpen, wantedFor } from '../game/between.ts';
import { keep, lately, reunited } from '../game/save.ts';
import type { Battle, Carried, Unit } from '../rules/types.ts';
import type { Def } from '../story/battles.ts';
import { BATTLES } from '../story/battles.ts';
import { BOOK } from '../rules/book.ts';
import { BONDS, CAST } from '../story/cast.ts';
import { everyPlace, howAhead, hurt, joins, missing, outlook, seats, start } from '../rules/setup.ts';
import { advice } from './advice.ts';
import { equip, makesRoom, needy, remedies, worry } from '../rules/ready.ts';
import { briefly, harder } from '../rules/pace.ts';
import { suggest } from '../rules/suggest.ts';
import { snapshot } from '../rules/supplies.ts';
import { brings, RULES, type Rule } from '../rules/tower.ts';
import { armed, cls, item, staves } from '../rules/battle.ts';
import { FIRST, pressing, season, type Place } from '../story/route.ts';
import { itemIcon } from '../art/icons.ts';
import { blunted } from '../rules/stools.ts';
import { losing } from './battlemenu.ts';
import { button, el, hide, quotes, show } from './dom.ts';
import { unitPage, weaponFacts } from './cards.ts';
import { sheet } from './pages.ts';
import { suppliesPage } from './supplies.ts';
import { readKeys } from './help.ts';
import { settingsList } from './settings.ts';
import { notice } from './notes.ts';
import { sign } from '../art/icons.ts';
import { face } from '../art/faces.ts';
import { sfx } from '../audio/sfx.ts';
import { talk } from '../game/talk.ts';
import { fieldView } from '../game/lookout.ts';

const RANK = ['–', 'C', 'B', 'A'];
/** the company as if it stood in a battle, for the rules that need one */
const asBattle = (g: Game): Battle => ({
  id: FIRST.battle,
  rows: ['.'],
  turn: 1,
  phase: 'player',
  units: g.co.units,
  gone: [],
  gold: g.co.gold,
  seed: 1,
  goal: { kind: 'rout' },
  flags: {},
  bonds: g.co.bonds,
  ranks: g.co.ranks,
  convoy: g.co.convoy,
  casual: g.co.casual,
  found: [],
});
export function friendsPage(app: App, g: Game, back: () => void) {
  const body = el('div', 'friends'),
    here = new Map(g.co.units.map((u) => [u.id, u]));
  const hurry = pressing(g.done);
  const paint = () => {
    const open = new Set(talksOpen(g).map((t) => t.key)),
      rows = Object.entries(BONDS)
        .filter(([k]) => k.split('+').every((id) => here.has(id)))
        .map(([k, at]) => ({ k, at, r: g.co.ranks[k] ?? 0, n: g.co.bonds[k] ?? 0 }))
        .sort((x, y) => Number(open.has(y.k)) - Number(open.has(x.k)) || y.r - x.r || y.n / y.at[Math.min(2, y.r)]! - x.n / x.at[Math.min(2, x.r)]!);
    body.replaceChildren(
      el(
        'p',
        'dim',
        !BOOK.evenings
          ? 'People who fight side by side grow close. Friends within three tiles of each other hit and dodge better.'
          : g.evenings && open.size
            ? `Choose two people who spend the evening together. ${g.evenings > 1 ? `You have ${g.evenings} evenings left.` : 'After each battle there is one evening.'} Friends within three tiles of each other hit and dodge better.`
            : 'After each battle there is one evening in camp, and you choose two people who spend it together. Friends within three tiles of each other hit and dodge better.',
      ),
      hurry ? el('p', 'dim', 'There is no time for a talk before the next battle.') : '',
      el(
        'div',
        'list pals',
        ...rows.map(({ k, at, r, n }) => {
          const [a, b] = k.split('+') as [string, string],
            ready = open.has(k),
            goal = at[Math.min(2, r)]!,
            was = r ? at[r - 1]! : 0,
            part = r >= 3 ? 1 : BOOK.evenings ? r / 3 : Math.max(0, Math.min(1, (n - was) / (goal - was)));
          const e = el(
            'button',
            { class: `row pair${ready ? ' ready' : ''}`, type: 'button' },
            el('div', 'mug', face(a)),
            el('div', 'mug flip', face(b)),
            el(
              'span',
              'label',
              el('b', {}, `${here.get(a)!.name} and ${here.get(b)!.name}`),
              el('div', 'heart', el('i', { style: `width:${part * 100}%` })),
              BOOK.evenings
                ? ready
                  ? el('small', {}, r ? 'They have more to say to each other' : 'They have never really talked')
                  : null
                : !ready && !hurry && r < 3 && part >= 0.4
                  ? el('small', {}, part >= 0.75 ? 'Almost ready to talk' : 'Getting closer')
                  : null,
            ),
            ready ? el('span', 'talkit', sign('talk'), 'Talk') : el('b', 'rk', RANK[r]!),
          );
          e.addEventListener('click', () => {
            if (!ready) {
              sfx('warn');
              void notice(
                app,
                r >= 3
                  ? `${here.get(a)!.name} and ${here.get(b)!.name} have told each other everything.`
                  : BOOK.evenings && !hurry
                    ? g.evenings
                      ? 'They have nothing to say to each other yet. That comes later in the story.'
                      : 'There is one evening after each battle, and this one has been spent.'
                    : hurry
                      ? 'There is no time for a talk before the next battle.'
                      : `${here.get(a)!.name} and ${here.get(b)!.name} need more time side by side first.`,
              );
              return;
            }
            sfx('open');
            const t = talksOpen(g).find((q) => q.key === k)!;
            page.veil.style.display = 'none';
            void (async () => {
              await app.fade(1, 0.25);
              await talk(app, `${k}:${t.rank}`, undefined, season(g.done));
              talked(g, t);
              keep(g);
              void app.fade(0, 0.3);
              page.veil.style.display = '';
              sfx('join');
              await notice(app, `${here.get(a)!.name} and ${here.get(b)!.name} are closer now: rank ${RANK[t.rank]}.`);
              if (BOOK.evenings && !talksOpen(g).length) page.end();
              else paint();
            })();
          });
          return e;
        }),
      ),
      rows.length ? '' : el('p', 'dim', 'Nobody here knows anybody else well yet.'),
    );
  };
  const page = sheet(app, BOOK.evenings && talksOpen(g).length ? 'An evening in camp' : 'Friends', body, back);
  paint();
}
/** everybody and what they carry, and the wagon; a tap on a face opens the page about that person */
export function companyPage(
  app: App,
  g: Game,
  back: () => void,
  /** who has a mark, and why: before a battle those who have been chosen for it, by its own rules; else whoever came along the last time */ needs = () =>
    needy(g.co.units, lately(g)),
) {
  const about = (u: Unit) => {
    const v = show(app.ui, el('div', 'veil')),
      end = () => hide(v),
      e = unitPage(asBattle(g), u);
    e.firstElementChild!.append(button(sign('close'), end, { class: 'x', sound: 'back', id: 'close' }));
    v.append(e);
    v.addEventListener('click', (q) => {
      if (q.target === v) end();
    });
  };
  suppliesPage(app, {
    title: 'Company',
    units: g.co.units,
    wagon: g.co.convoy,
    battle: asBattle(g),
    needs: () => new Map(needs().map((q) => [q.u.id, q.t])),
    last: lately(g),
    about,
    changed: () => keep(g),
    back: () => {
      keep(g);
      back();
    },
  });
}
/** the floors of the tower, one above the other: what the sign says, what can be won, and which one to climb to next */
export function towerPage(app: App, g: Game, p: Place, go: (id: string, picked: string[] | null) => void, back: () => void) {
  const won = (id: string) => g.done.includes(id),
    next = p.floors!.find((id) => !won(id));
  const row = (id: string, n: number) => {
    const d = BATTLES[id]!,
      left = deserted(g, id),
      wants = wantedFor(g, p, id),
      shut = wants.length > 0 || left,
      open = mayClimb(g, p, id),
      why = left
        ? 'Nobody is waiting up here any more.'
        : shut
          ? `This door opens after ${wants.map((q) => (BATTLES[q]!.no.startsWith('Chapter') ? BATTLES[q]!.no : `“${BATTLES[q]!.name}”`)).join(' and ')}.`
          : `Opens once floor ${n - 1} is won.`,
      prize = d.prize && item({ id: d.prize.item, uses: 1 });
    const e = el(
      'button',
      { type: 'button', class: `row floor${open ? '' : ' none'}${open && id === next ? ' ready' : ''}`, id: `floor${n}` },
      el('b', 'no', String(n)),
      el(
        'span',
        'label',
        el('b', {}, open ? quotes(d.name) : 'Closed'),
        el('small', {}, open ? quotes(RULES[d.rule!].sign) : why),
        open && prize ? el('span', 'win', itemIcon(prize.id), won(id) ? `${prize.name}: won` : prize.name) : null,
      ),
    );
    e.addEventListener('click', () => {
      if (!open) {
        sfx('warn');
        void notice(app, shut ? why : `This floor opens once floor ${n - 1} is won.`);
        return;
      }
      sfx('tap');
      page.close();
      prepare(
        app,
        g,
        d,
        (picked) => go(id, picked),
        () => towerPage(app, g, p, go, back),
      );
    });
    return e;
  };
  const page = sheet(
    app,
    quotes(p.name),
    el(
      'div',
      {},
      el(
        'p',
        'dim',
        'Blunted weapons: nobody gets hurt for good. A weapon can break up there, but afterwards you have everything back as it was. Every floor gives experience each time, and its prize once.',
      ),
      el('div', 'list floors', ...p.floors!.map((id, i) => row(id, i + 1)).reverse()),
    ),
    back,
  );
}
/** what in the wagon helps somebody who isn't ready; one more tap hands it over */
function remedyPage(app: App, g: Game, u: Unit, rule: Rule | undefined, given: (say: string, undo: () => void) => void, company: () => void) {
  const list = remedies(u, g.co.convoy, rule),
    outs = [...new Set(list.map((c) => makesRoom(u, c)).filter((c) => !!c))];
  const row = (c: Carried) => {
    const out = makesRoom(u, c);
    const e = el(
      'button',
      { type: 'button', class: 'row fix', 'data-item': c.id },
      itemIcon(c.id),
      el(
        'span',
        'label',
        el('b', {}, item(c).name),
        el('small', {}, quotes(weaponFacts(u, c))),
        out && outs.length > 1 ? el('small', {}, quotes(`The ${item(out).name} goes into the wagon`)) : null,
      ),
      el('span', 'uses', String(c.uses), el('small', {}, ' uses')),
    );
    e.addEventListener('click', () => {
      const back = snapshot([u.items, g.co.convoy]),
        gone = equip(u, g.co.convoy, c);
      sfx('pick');
      keep(g);
      page.close();
      given(`${u.name} has the ${item(c).name} now.${gone ? ` The ${item(gone).name} is in the wagon.` : ''}`, () => {
        back();
        keep(g);
      });
    });
    return e;
  };
  const page = sheet(
    app,
    `Something for ${u.name}`,
    el(
      'div',
      {},
      el(
        'p',
        'dim',
        quotes(
          list.length
            ? `In the wagon. Tap one, and ${u.name} has it in hand.${outs.length ? ` ${u.name}'s hands are full, so ${outs.length === 1 ? `the ${item(outs[0]!).name}` : 'what it takes the place of'} goes into the wagon.` : ''}`
            : 'Nothing in the wagon helps. Maybe somebody else can spare something, or a shop on the map has it.',
        ),
      ),
      el('div', 'list fixes', ...list.map(row)),
    ),
    () => {},
    {
      foot: [
        button(
          'Company',
          () => {
            page.close();
            company();
          },
          { id: 'fixcompany' },
        ),
      ],
    },
  );
}
/** who goes into a battle */
export function prepare(app: App, g: Game, d: Def, go: (picked: string[] | null) => void, back: () => void) {
  const later = joins(d),
    ill = hurt(d, g.co.units),
    all = d.guests ? [] : g.co.units.filter((u) => !later.has(u.id) && u.id !== ill),
    fixed = Object.values(d.start),
    mine = new Set(all.map((u) => u.id)),
    must = new Set(fixed.filter((id) => mine.has(id))),
    slots = seats(d, missing(d, g.co.units, g.lost)) + must.size,
    few = all.length > slots,
    full = everyPlace(d);
  const rule = d.rule,
    on = suggest(g, all, must, slots, rule);
  /** the choice is kept for the next time this page opens, and for the next battle */
  const note = () => {
    if (few) {
      g.last = [...on];
      g.known = [...new Set([...g.known, ...all.map((u) => u.id)])];
    }
  };
  const about = (u: Unit) => {
    const v = show(app.ui, el('div', 'veil')),
      end = () => hide(v),
      e = unitPage(asBattle(g), u);
    e.firstElementChild!.append(button(sign('close'), end, { class: 'x', sound: 'back', id: 'close' }));
    v.append(e);
    v.addEventListener('click', (q) => {
      if (q.target === v) end();
    });
  };
  /** what is wrong with those who are chosen; the page of the company marks the same ones when it is opened from here */
  const wrong = () =>
    all
      .filter((u) => on.has(u.id))
      .map((u) => ({ u, t: worry(u, rule) ?? '' }))
      .filter((q) => q.t);
  const called = (id: string) => all.find((u) => u.id === id)!.name;
  const no = (text: string) => {
    sfx('warn');
    void notice(app, text);
  };
  let said = '',
    undo: (() => void) | null = null,
    /** who should come although every place is taken: the next tap says who stays at home instead */
    comes: string | null = null,
    whole = false; // more than three warnings: all of them are shown
  /** the page in one line, right above the button: who comes, what is wrong, how strong the foes are */
  const sum = el('button', { type: 'button', class: 'sum', on: () => page.veil.querySelector('.page')!.scrollTo({ top: 0, behavior: 'smooth' }) });
  const body = el('div', 'prep'),
    help = (u: Unit) => {
      sfx('open');
      remedyPage(
        app,
        g,
        u,
        rule,
        (t, back) => {
          said = t;
          undo = () => {
            back();
            said = '';
            undo = null;
            sfx('back');
            paint();
          };
          paint();
        },
        () => companyPage(app, g, paint, wrong),
      );
    },
    paint = () => {
      const worries = wrong();
      // (asked every time: a promotion or a charm on the page of the company changes how strong they are)
      const { up, more, net, lead } = outlook(d, reunited(g, d.id), g.lost),
        ahead = up ? harder(net(), more, lead()) : '';
      // (on a small screen the button can be pressed before anybody has seen the top of the page)
      sum.replaceChildren(
        ...(comes
          ? [el('b', {}, `Who stays at home for ${called(comes)}?`)]
          : [
              el('span', {}, few ? `${on.size} of ${slots} come along` : d.guests ? 'Your company stays at home' : 'Everybody comes along'),
              worries.length ? el('span', 'low', `${worries.length} ${worries.length === 1 ? 'needs' : 'need'} something`) : null,
              ahead ? el('span', 'ahead', `Foes: ${briefly(net(), more, lead())}`) : null,
            ].filter((q) => q !== null)),
      );
      sum.className = `sum${comes ? ' asks' : ''}`;
      body.replaceChildren(
        el(
          'div',
          'goalbox',
          rule ? el('em', 'says', quotes(RULES[rule].sign)) : null,
          el('b', {}, d.goalText),
          d.how ? el('span', {}, quotes(howAhead(d, g.co.units, g.lost))) : null,
          d.split !== undefined ? el('span', {}, 'You choose who stands on which bank once you are there.') : null,
          ill
            ? el(
                'span',
                {},
                quotes(
                  d.friendly
                    ? `${CAST[ill]!.name} is up there already, and waits for you.`
                    : `${CAST[ill]!.name} can't come along this time. You'll see why before the battle begins.`,
                ),
              )
            : null,
          el('span', 'losing', quotes(losing(d))),
          // (asked of the battle itself: somebody may join as soon as it begins)
          d.blunt ? el('span', {}, quotes(blunted(d, start(d.id, reunited(g, d.id), few ? [...on] : null, 1, undefined, g.lost).stools)!)) : null,
          ahead ? el('span', { class: 'ahead' }, ahead) : null,
        ),
        ...advice(g, d).map((t) => el('div', 'news advice', el('span', {}, quotes(t)))),
        ...(said
          ? [
              el(
                'div',
                'news given',
                el('span', {}, quotes(said)),
                button([sign('back'), 'Undo'], () => undo?.(), { id: 'unfix' }),
              ),
            ]
          : []),
        ...(worries.length
          ? [
              el(
                'div',
                'worries',
                ...worries.slice(0, whole || worries.length === 4 ? 99 : 3).map((q) => {
                  const e = el('button', { type: 'button', class: 'worry', 'data-fix': q.u.id }, sign('danger'), el('span', {}, quotes(q.t!)), sign('next'));
                  e.addEventListener('click', () => help(q.u));
                  return e;
                }),
                !whole && worries.length > 4
                  ? button(
                      `Show ${worries.length - 3} more`,
                      () => {
                        whole = true;
                        paint();
                      },
                      { id: 'moreworries' },
                    )
                  : null,
              ),
            ]
          : []),
        el(
          'h3',
          {},
          d.guests
            ? 'Nobody has to come along'
            : few
              ? `Who comes along? ${on.size} of ${slots}${full ? ', and every place has to be filled' : ''}`
              : 'Everybody comes along',
        ),
        el(
          'div',
          'crowd',
          ...all.map((u) => {
            const w = armed(u) ?? staves(u)[0],
              low = w && w.uses <= Math.max(1, item(w).uses * 0.15);
            const e = el(
              'button',
              {
                type: 'button',
                'data-who': u.id,
                class: `head${on.has(u.id) ? ' on' : ''}${must.has(u.id) ? ' must' : ''}${comes === u.id ? ' comes' : comes && on.has(u.id) && !must.has(u.id) ? ' may' : ''}`,
              },
              worries.some((q) => q.u === u) ? el('i', 'bang', '!') : null,
              el('div', 'mug', face(u.id)),
              el('b', {}, u.name),
              el('small', {}, cls(u).name),
              el('small', 'has', `Lv ${u.level}`, w && !rule ? [itemIcon(w.id), el('i', low ? 'low' : '', String(w.uses))] : null),
              rule
                ? el(
                    'span',
                    'takes',
                    ...(brings(rule, u).length
                      ? brings(rule, u)
                          .slice(0, 4)
                          .map((c) => itemIcon(c.id))
                      : ['nothing']),
                  )
                : null,
            );
            holds(
              e,
              () => {
                sfx('open');
                about(u);
              },
              () => {
                if (!few) {
                  sfx('open');
                  about(u);
                  return;
                }
                if (must.has(u.id)) {
                  no(`${u.name} has to come along.`);
                  return;
                }
                if (on.has(u.id)) {
                  on.delete(u.id);
                  if (comes) on.add(comes);
                  comes = null;
                } else if (on.size < slots) on.add(u.id);
                else {
                  sfx('tap');
                  comes = comes === u.id ? null : u.id;
                  paint();
                  return;
                }
                sfx('tap');
                note();
                keep(g);
                paint();
              },
            );
            return e;
          }),
        ),
        el(
          'p',
          'dim hint',
          d.guests
            ? 'This is a story, and it is played by the people in it. Whatever happens to them, your company is as it was before.'
            : few
              ? 'Hold a finger on somebody to see more.'
              : 'Tap somebody to see more.',
        ),
      );
    };
  const look = () => {
    page.veil.style.display = 'none';
    fieldView(app, g, d, few ? [...on] : null, () => {
      page.veil.style.display = '';
    });
  };
  const page = sheet(app, d.name, body, back, {
    foot: [
      sum,
      button(
        'Company',
        () =>
          companyPage(
            app,
            g,
            () => {
              said = '';
              undo = null;
              paint();
            },
            wrong,
          ),
        { id: 'pcompany' },
      ),
      button('See the field', look, { id: 'field' }),
      button(
        [sign('attack'), 'To battle'],
        () => {
          if (comes) {
            no(`${called(comes)} has no place yet. Tap whoever stays at home instead, or tap ${called(comes)} again.`);
            return;
          }
          if (few && full && on.size < slots) {
            no(
              `This time every place has to be filled. ${slots - on.size === 1 ? 'One more person has' : `${slots - on.size} more people have`} to come along.`,
            );
            return;
          }
          page.close();
          note();
          go(few ? [...on] : null);
        },
        { class: 'red go', id: 'battle' },
      ),
    ],
  });
  paint();
}
/** a tap does one thing, a finger held down another */
function holds(e: HTMLElement, held: () => void, tap: () => void) {
  let t: ReturnType<typeof setTimeout> | undefined,
    was = false,
    x = 0,
    y = 0;
  const stop = () => {
    clearTimeout(t);
    t = undefined;
  };
  e.addEventListener('pointerdown', (q) => {
    was = false;
    x = q.clientX;
    y = q.clientY;
    stop();
    t = setTimeout(() => {
      was = true;
      held();
    }, 420);
  });
  e.addEventListener('pointermove', (q) => {
    if (Math.hypot(q.clientX - x, q.clientY - y) > 9) stop();
  });
  for (const k of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(k, stop);
  e.addEventListener('contextmenu', (q) => q.preventDefault());
  e.addEventListener('click', () => {
    stop();
    if (!was) tap();
    was = false;
  });
}
export function campMenu(app: App, g: Game, leave: () => void) {
  const h = Math.floor(g.seconds / 3600),
    m = Math.floor(g.seconds / 60) % 60;
  keep(g);
  const page = sheet(
    app,
    'Menu',
    el(
      'div',
      'bmenu',
      el(
        'p',
        'saved',
        sign('save'),
        el('span', {}, el('b', {}, 'Your game is saved.'), ' It saves by itself after everything you do, also in the middle of a battle.'),
      ),
      el(
        'div',
        'tally',
        el('span', {}, el('b', {}, g.done.length), 'battles won'),
        el('span', {}, el('b', {}, g.turns), 'turns'),
        el('span', {}, el('b', {}, `${h}:${String(m).padStart(2, '0')}`), 'played'),
      ),
      el('p', 'dim', g.co.casual ? 'Casual: whoever falls is back after the battle.' : 'Classic: whoever falls is gone for good.'),
      el('h3', {}, 'Read again'),
      readKeys(app, g),
      el('h3', {}, 'Settings'),
      settingsList(),
      el(
        'div',
        'keys',
        button(
          'Save and go to the title',
          () => {
            page.close();
            keep(g);
            leave();
          },
          { id: 'totitle' },
        ),
      ),
    ),
    () => {},
  );
}
export { BATTLES, CAST };
