/** Two things that are held up in the middle of a scene: a letter, and the card that says whose company the story goes on with, and where. */
import { el, quotes } from './dom.ts';
import { nameOf } from '../story/people.ts';
import { face } from '../art/faces.ts';

/** the parts of a line of a scene: `caption | line | line` */
export const partsOf = (t: string) => t.split('|').map((q) => q.trim());
/** a letter as one text, for the page with what was said: the marks stay in it, since people talk about them (`marked`) */
export const letterText = (t: string) => partsOf(t).slice(1).join(' ').replaceAll('*', '');
/** a text with `{…}` in it: what stands there is marked */
export const marked = (t: string): HTMLElement[] =>
  quotes(t)
    .split(/(\{[^}]*\})/)
    .filter(Boolean)
    .map((q) => (q.startsWith('{') ? el('mark', {}, q.slice(1, -1)) : el('span', {}, q)));
/** A letter. What stands in `{…}` was changed by somebody on the way, and is marked, every time. */
export function letterSheet(t: string): HTMLElement {
  const [caption = '', ...lines] = partsOf(t);
  return el('div', 'letter', el('small', {}, quotes(caption)), ...lines.map((l) => el('p', {}, ...marked(l))));
}
/** the strait, drawn small, and where the two companies are */
function strait(now: string): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg',
    s = document.createElementNS(NS, 'svg'),
    add = (tag: string, o: Record<string, string | number>) => {
      const e = document.createElementNS(NS, tag);
      for (const [k, v] of Object.entries(o)) e.setAttribute(k, String(v));
      s.append(e);
    };
  s.setAttribute('viewBox', '0 0 240 130');
  add('rect', { width: 240, height: 130, fill: '#5d86a6' });
  add('path', { d: 'M0 0H240V34C214 45 196 30 170 41S124 33 98 44 44 34 0 47Z', fill: '#e8edf2', stroke: '#8ea3b8', 'stroke-width': 2 });
  add('path', { d: 'M0 130H240V88C210 80 190 95 160 87S112 96 84 86 34 95 0 83Z', fill: '#9cb473', stroke: '#6b8450', 'stroke-width': 2 });
  add('path', { d: 'M114 68l5-6 7 1 4 6-6 4h-8z', fill: '#b9b3a6', stroke: '#544a52' });
  add('path', { d: 'M121 62v-9', stroke: '#fff4c4', 'stroke-width': 3 });
  for (const [id, y] of [
    ['arlo', 18],
    ['ragna', 110],
  ] as const) {
    const on = id === now;
    add('path', {
      d: `M112 ${y - 9}h18v9c0 7-5 10-9 12-4-2-9-5-9-12z`,
      fill: id === 'arlo' ? '#3d6fc0' : '#4d9a4a',
      stroke: on ? '#ffe9a8' : '#2a1c2e',
      'stroke-width': on ? 3 : 1.5,
      opacity: on ? 1 : 0.55,
    });
  }
  return s;
}
/** `card <lead> | title | when and where | what the lead wants` */
export function crossingCard(t: string): HTMLElement {
  const [lead = '', title = '', where = '', wants = ''] = partsOf(t);
  return el(
    'div',
    'letter crossing',
    el('h2', {}, quotes(title)),
    strait(lead) as never,
    el('div', 'whose', face(lead), el('span', {}, el('b', {}, quotes(`${nameOf(lead)}'s company`)), el('small', {}, quotes(where)))),
    el('p', {}, quotes(wants)),
  );
}
