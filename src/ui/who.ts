/** Who is who: a list of everybody who has come up, and a card about whoever is talking. */
import type { App } from '../game/app.ts';
import type { Game } from '../game/save.ts';
import { face } from '../art/faces.ts';
import { about, known, titled, WHO, type Who } from '../story/who.ts';
import { sfx } from '../audio/sfx.ts';
import { el, quotes } from './dom.ts';
import { sheet } from './pages.ts';

const entry = (g: Game, w: Who) =>
  el('div', 'whois', w.thing ? null : el('div', 'mug', face(w.id)), el('span', {}, el('b', {}, quotes(titled(w))), el('small', {}, quotes(about(g, w)!))));
export function whoPage(app: App, g: Game) {
  const list = known(g),
    people = list.filter((w) => !w.thing),
    things = list.filter((w) => w.thing);
  sheet(
    app,
    'Who is who',
    el(
      'div',
      'whoswho',
      el('p', 'dim', 'It only says what the story has told so far. You can also tap a name while somebody is talking.'),
      ...people.map((w) => entry(g, w)),
      things.length ? el('h3', {}, 'And what is what') : null,
      ...things.map((w) => entry(g, w)),
    ),
    () => {},
  );
}
/** whether there is anything to say about somebody who is talking */
export const isKnown = (g: Game | null, id: string) => !!g && WHO.some((w) => w.id === id && !w.thing && about(g, w));
export function whoCard(app: App, g: Game, id: string) {
  const w = WHO.find((q) => q.id === id)!;
  sfx('open');
  // (people are talking behind it, and they stand above ordinary pages)
  sheet(app, titled(w), el('div', 'whoswho', entry(g, w)), () => {}, { class: 'small' }).veil.classList.add('over');
}
