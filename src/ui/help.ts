/** What can be read again at any time: how things work, what was said, the story so far. */
import { leadName } from '../story/lead.ts';
import type { App } from '../game/app.ts';
import type { Game } from '../game/save.ts';
import { said } from '../game/said.ts';
import { nameOf } from '../story/people.ts';
import { afterPages } from './after.ts';
import { finished } from '../story/route.ts';
import { known as met, playing } from '../story/who.ts';
import { whoPage } from './who.ts';
import { diaryPage } from './diary.ts';
import { recap } from '../story/recap.ts';
import { sign } from '../art/icons.ts';
import { BOOK } from '../rules/book.ts';
import { marked } from './papers.ts';
import { again, known, LESSONS, wheel } from './teach.ts';
import { button, el, quotes, spoken, type Kid } from './dom.ts';
import { sheet } from './pages.ts';
import { sfx } from '../audio/sfx.ts';

const p = (...k: Kid[]) => el('p', {}, ...k.map((q) => (typeof q === 'string' ? quotes(q) : q))),
  b = (t: string) => el('b', {}, t);
type Topic = { id: string; sign: string; title: string; text: () => Kid[] };
/** always there; the lessons that have come up so far stand below them */
export const TOPICS: Topic[] = [
  {
    id: 'numbers',
    sign: 'fight',
    title: 'Numbers in a fight',
    text: () => [
      p(b('Damage'), ' is Strength or Magic and the might of the weapon, less the Defense or Resistance of the other side.'),
      p(
        b('Hit'),
        ' is worked out as in the old games: two dice from 0 to 99 are rolled, and their average has to be lower than the number. So good chances are better than they look, and bad ones are worse. 80 lands about 92 times in 100, and 20 only about 8 times.',
      ),
      p(b('Crit'), ' is the chance that a blow does three times as much.'),
      p(
        b('Speed'),
        " decides who strikes twice: whoever is faster by 4 or more. A weapon that is heavier than somebody's Build makes them slower by the difference.",
      ),
      p("Tap a number on somebody's page to read what it does."),
    ],
  },
  {
    id: 'weapons',
    sign: 'attack',
    title: 'Weapons and magic',
    text: () => [
      ...wheel(['sword', 'beats', 'axe'], ['axe', 'beats', 'lance'], ['lance', 'beats', 'sword']),
      ...wheel(['anima', 'beats', 'light'], ['light', 'beats', 'dark'], ['dark', 'beats', 'anima']),
      p(
        'The better weapon has 15 more Hit and 1 more might, and the worse one has as much less. A red ! beside the damage means that the weapon is made for this foe, and its might counts three times.',
      ),
      p('Bows only reach foes two or more tiles away, and they are deadly to whoever flies.'),
      p(
        b('Ranks'),
        ' go from E to S. Every fight with a kind of weapon and every use of a staff brings the next rank closer, and better weapons need a higher one.',
      ),
    ],
  },
  {
    id: 'near',
    sign: 'support',
    title: 'Near each other',
    text: () => [
      p(`Whoever stands within two tiles of ${leadName()} has 10 more Hit and 5 more Avoid.`),
      p(
        'Friends within three tiles help each other as well: 5 more Hit and 5 more Avoid for each rank, and some Crit. From rank B on they also hit harder and take less damage.',
      ),
      p(
        BOOK.evenings
          ? 'After a battle two people spend the evening in camp together. You choose who, and that is how they become friends.'
          : 'People grow close when they fight side by side, end their turns next to each other, or heal each other. Going into the same battle helps a little, too.',
      ),
    ],
  },
  {
    id: 'exp',
    sign: 'support',
    title: 'Experience and promotion',
    text: () => [
      p('A new level takes 100 experience. The stronger the foe, the more there is to learn, and whoever strikes the last blow learns the most.'),
      ...(BOOK.long
        ? [
            p('A promotion makes somebody stronger at once. They keep their level and go on learning as before. Nobody gets past level 40.'),
            p('Whoever stays far behind the others while they fight practices in the meantime, so nobody is left behind for good.'),
            p('Foes are somewhat better when your company is far ahead of the story. The page before a battle says how much.'),
          ]
        : [
            p(
              'Somebody of level 10 or higher can be promoted with a ',
              b("Knight's Crest"),
              '. They get stronger at once, and begin again at level 1. Only pipers have no second class.',
            ),
            p(
              'Nobody gets past level 20 in the same class. The one who leads has no use for a crest, so what they learn at level 20 is saved up and counts later.',
            ),
            p('After a promotion people learn less than half as fast, so those who joined late can still catch up.'),
            p(
              'From chapter 10 on, foes are somewhat better when your company is far ahead of the story, for example after many side battles. How far is told by your eight strongest people, also by those who stay at home. The page before a battle says how much better the foes are. From chapter 13 on, many leaders have up to three more defense and resistance on top of that, and some have a second notch.',
            ),
          ]),
    ],
  },
  {
    id: 'leaders',
    sign: 'fight',
    title: 'Leaders with a notch',
    text: () => [
      p('The health bar of some leaders has a notch in it, or two. No blow takes more than down to the next notch, however hard it is.'),
      p(
        'The fight ends there, and the leader answers at once: they fall back, trade places with one of their own, call others to their side, jump to another place and take another weapon, or raise their guard.',
      ),
      p('Whoever is on guard takes half the damage until their next turn begins. A notch works only once, and healing never brings it back.'),
    ],
  },
  {
    id: 'after',
    sign: 'next',
    title: 'Riders and thieves',
    text: () => [
      p('Most riders may use up the rest of their movement after they have acted. Tap a blue tile to ride on, or wait where they are.'),
      p(b('Stealing'), " works on a foe who isn't faster. A thief can take anything but weapons and staves, as long as there is room in their bag."),
      p('Doors open to a door key, a lockpick, or three blows with a weapon. Chests need a chest key or a lockpick.'),
    ],
  },
];
const fold = (t: Topic, open = false) => {
  const e = el('details', { class: 'topic', id: `help-${t.id}`, open }, el('summary', {}, sign(t.sign), quotes(t.title)), el('div', 'told-all', ...t.text()));
  for (const q of e.querySelectorAll('p')) for (const n of q.childNodes) if (n.nodeType === 3) n.textContent = quotes(n.textContent ?? '');
  return e;
};
export function helpPage(app: App, /** in a battle or on the map: people may be told everything once more */ more = true) {
  const met = Object.entries(LESSONS)
    .filter(([id]) => known(id))
    .map(([id, l]): Topic => ({ id, sign: l.sign, title: l.title, text: l.text }));
  const body = el(
    'div',
    'help',
    el('h3', {}, 'Good to know'),
    ...TOPICS.map((t) => fold(t)),
    met.length ? el('h3', {}, 'Tips you have seen') : null,
    ...met.map((t) => fold(t)),
    more && met.length
      ? el(
          'div',
          'keys',
          button(
            'Show all tips again as they come up',
            () => {
              again();
              page.close();
              helpPage(app, false);
            },
            { id: 'again' },
          ),
        )
      : null,
    more ? null : el('p', 'dim', 'Every tip comes up once more, the next time it matters.'),
  );
  body.addEventListener('click', (e) => {
    if ((e.target as Element).closest('summary')) sfx('tap');
  });
  const page = sheet(app, 'Help', body, () => {});
}
/** the last hundred lines or so, the newest at the foot */
export function saidPage(app: App) {
  const list = said(),
    body = el(
      'div',
      'said',
      ...(list.some((l) => l.text)
        ? list.map((l) =>
            !l.text
              ? el('hr')
              : l.who
                ? el('p', {}, el('b', {}, nameOf(l.who)), ' ', ...spoken(l.text).nodes.map((n) => plain(n)))
                : el('p', 'told-by', ...(l.text.includes('{') ? marked(l.text) : spoken(l.text).nodes.map((n) => plain(n)))),
          )
        : [el('p', 'dim', 'Nobody has said anything yet.')]),
    );
  const page = sheet(app, 'What was said', body, () => {});
  const e = page.veil.firstElementChild!;
  e.scrollTop = e.scrollHeight;
}
const plain = (n: HTMLElement) => el(n.tagName === 'EM' ? 'em' : 'span', {}, n.textContent);
export function recapPage(app: App, g: Game, back: () => void = () => {}) {
  const t = recap(g);
  if (!t) {
    back();
    return;
  }
  const page = sheet(app, 'The story so far', el('div', 'recap', p(t)), back, {
    foot: [button('What was said', () => saidPage(app), { id: 'said2' }), button('Go on', () => page.end(), { class: 'main', id: 'goon' })],
  });
}
const known2 = () => (playing.g ? met(playing.g) : []);
/** as they stand in both menus */
export const readKeys = (app: App, g: Game | null) =>
  el(
    'div',
    'keys three',
    button([sign('visit'), 'Help'], () => helpPage(app), { id: 'help' }),
    button([sign('talk'), 'What was said'], () => saidPage(app), { id: 'said' }),
    known2().length ? button('Who is who', () => whoPage(app, playing.g!), { id: 'who' }) : (null as never),
    g?.diary.length ? button('Battle diary', () => diaryPage(app, g), { id: 'diary' }) : (null as never),
    g && recap(g) ? button('Story so far', () => recapPage(app, g), { id: 'recap' }) : (null as never),
    g && finished(g.done) ? button('What became of them', () => afterPages(app, g), { id: 'after' }) : (null as never),
  );
