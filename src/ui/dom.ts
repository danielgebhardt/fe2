/** Small helpers for the panels, which are ordinary HTML above the picture. */
import { sfx, type Sound } from '../audio/sfx.ts';
export type Kid = Node | string | number | null | undefined | false;
type Props = Record<string, unknown> & { class?: string; on?: (e: MouseEvent) => void };
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, p: Props | string = {}, ...kids: (Kid | Kid[])[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag),
    q: Props = typeof p === 'string' ? { class: p } : p;
  for (const [k, v] of Object.entries(q)) {
    if (v === undefined || v === false || v === null) continue;
    if (k === 'class') e.className = String(v);
    else if (k === 'on') e.addEventListener('click', v as EventListener);
    else if (k === 'style') e.style.cssText = String(v);
    else if (k === 'html') e.innerHTML = String(v);
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  add(e, ...kids);
  return e;
}
export function add(e: Element, ...kids: (Kid | Kid[])[]) {
  for (const k of kids.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : String(k));
  return e;
}
/** a button that says what happens and makes a sound; `off` = grey, but it still answers a tap, so that it can say why not */
export const button = (label: Kid | Kid[], on: () => void, o: { class?: string; off?: boolean; id?: string; sound?: Sound } = {}) => {
  const b = el('button', { class: `btn ${o.class ?? ''}`, id: o.id, type: 'button', 'aria-disabled': o.off ? 'true' : undefined }, label as Kid);
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx(o.off ? 'warn' : (o.sound ?? 'tap'));
    on();
  });
  return b;
};
/** puts something on the screen; coming and going take a moment */
export function show<T extends HTMLElement>(parent: Element, e: T): T {
  parent.append(e);
  void e.offsetWidth;
  e.classList.add('in');
  return e;
}
export function hide(e: HTMLElement | null | undefined, now = false) {
  if (!e) return;
  e.classList.remove('in');
  e.classList.add('out');
  e.style.pointerEvents = 'none';
  if (now) e.remove();
  else setTimeout(() => e.remove(), 220);
}
/** another part of the game takes the screen over; what is said about saving stays, or a question would be gone without an answer */
export function clear(ui: Element, ...kids: Node[]) {
  for (const e of [...ui.children]) if (!e.matches('.saving, .unsaved')) e.remove();
  ui.prepend(...kids);
}
/** the straight quotes of a text as real ones */
export const quotes = (s: string) =>
  s
    .replace(/(^|[\s([])"/g, '$1\u201c')
    .replace(/"/g, '\u201d')
    .replace(/(^|[\s([\u201c])'/g, '$1\u2018')
    .replace(/'/g, '\u2019')
    .replace(/\.\.\./g, '\u2026');
/** a text with `*stressed*` words, as the pieces it is drawn in; `upto` shows the first letters and keeps the room for the rest */
export function spoken(text: string): { text: string; nodes: HTMLElement[]; upto: (n: number) => void } {
  const parts = quotes(text)
    .split('*')
    .map((t, i) => ({ t, on: document.createTextNode(''), rest: el('span', 'rest', t), slant: i % 2 === 1 }))
    .filter((p) => p.t);
  return {
    text: parts.map((p) => p.t).join(''),
    nodes: parts.map((p) => el(p.slant ? 'em' : 'span', {}, p.on, p.rest)),
    upto: (n) => {
      for (const p of parts) {
        const k = Math.max(0, Math.min(p.t.length, n));
        n -= p.t.length;
        if (p.on.data.length === k) continue;
        p.on.data = p.t.slice(0, k);
        p.rest.textContent = p.t.slice(k);
      }
    },
  };
}
/** a list that goes on fades out at that end */
export const edge = (e: HTMLElement) => {
  const left = e.scrollHeight - e.clientHeight - e.scrollTop;
  e.classList.toggle('above', e.scrollTop > 4);
  e.classList.toggle('below', left > 4);
};
export const fades = <T extends HTMLElement>(e: T): T => {
  e.classList.add('fades');
  e.addEventListener('scroll', () => edge(e), { passive: true });
  return e;
};
