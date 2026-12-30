/** Short news during a battle: what somebody got, what they learned, how they grew. */
import type { App } from '../game/app.ts';
import { button, el, hide, quotes, show, type Kid } from './dom.ts';
import { faceOf, powName, STAT_NAME } from './cards.ts';
import { sfx } from '../audio/sfx.ts';
import { cls } from '../rules/battle.ts';
import { STATS } from '../rules/data.ts';
import type { LevelUp } from '../rules/battle.ts';
import type { Battle, News, Unit } from '../rules/types.ts';
import { itemIcon } from '../art/icons.ts';

/** stays until it is tapped, or for as long as it takes to read */
const until = (app: App, e: HTMLElement, s: number) =>
  new Promise<void>((r) => {
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      r();
    };
    e.addEventListener('click', end);
    void app.wait(s).then(end);
  });
export async function notice(app: App, what: Kid | Kid[]) {
  const kids = (Array.isArray(what) ? what : [what]).map((k) => (typeof k === 'string' ? quotes(k) : k)),
    veil = show(app.ui, el('div', 'veil clear')),
    box = show(veil, el('div', 'notice', el('span', {}, kids)));
  // whatever brings something, or takes a while to read, waits for a tap
  const n = kids.filter((k) => typeof k === 'string').join('').length,
    stay = n > 60 || kids.some((k) => k instanceof Node);
  if (stay) box.append(el('i', 'more'));
  await until(app, veil, stay ? Infinity : 1.1 + n * 0.035);
  hide(box);
  hide(veil);
  await app.wait(0.12);
}
export async function gained(app: App, u: Unit, n: number, /** what they had before */ before: number) {
  if (n <= 0 || u.hp <= 0) return;
  const bar = el('i', { style: `width:${before}%` }),
    num = el('b', {}, before),
    veil = show(app.ui, el('div', 'veil clear')),
    box = show(veil, el('div', 'expbox', el('span', {}, 'EXP'), el('div', 'xpbar', bar), num));
  await app.wait(0.18);
  let last = before;
  const T = Math.min(0.75, 0.2 + n * 0.012);
  await app.tween(T, (k) => {
    const v = Math.round(before + n * k);
    if (v !== last && v % 3 === 0) sfx('exp');
    last = v;
    bar.style.width = `${v > 100 ? v - 100 : v}%`;
    num.textContent = String(v >= 100 ? v - 100 : v);
  });
  await until(app, veil, 0.4);
  hide(box);
  hide(veil);
  await app.wait(0.1);
}
/** the last level there is for now: what was learned is put aside */
export async function putAside(app: App, u: Unit, n: number) {
  if (u.hp <= 0) return;
  const all = u.stored ?? n,
    num = el('b', {}, all - n),
    veil = show(app.ui, el('div', 'veil clear')),
    box = show(veil, el('div', 'expbox aside', el('span', {}, 'EXP saved up'), num));
  await app.wait(0.18);
  let last = all - n;
  await app.tween(Math.min(0.75, 0.2 + n * 0.012), (k) => {
    const v = Math.round(all - n + n * k);
    if (v !== last && v % 3 === 0) sfx('exp');
    last = v;
    num.textContent = String(v);
  });
  await until(app, veil, 0.4);
  hide(box);
  hide(veil);
  await app.wait(0.1);
}
export async function levelUp(app: App, u: Unit, up: LevelUp) {
  const rows = STATS.map((s) => {
    const g = up.gains[s] ?? 0;
    return el('div', 'grow', el('span', {}, s === 'pow' ? powName(u) : STAT_NAME[s]), el('b', {}, u.stats[s] - g), el('em', {}, g ? `+${g}` : ''));
  }).filter((_, i) => STATS[i] !== 'con' || up.gains.con);
  const veil = show(app.ui, el('div', 'veil dim')),
    lv = el('b', {}, up.level - 1),
    box = show(
      veil,
      el(
        'div',
        'levelup',
        el(
          'div',
          'top',
          el('div', 'mug big', faceOf(u)),
          el('div', {}, el('span', 'cap', 'Level up'), el('h2', {}, u.name), el('p', {}, cls(u).name, ' · Level ', lv)),
        ),
        el('div', 'grid', ...rows),
      ),
    );
  sfx('level');
  await app.wait(0.45);
  lv.textContent = String(up.level);
  lv.classList.add('pop');
  await app.wait(0.3);
  const gains = STATS.filter((s) => up.gains[s]);
  for (const s of gains) {
    const i = STATS.indexOf(s),
      r = rows[i];
    if (!r) continue;
    r.classList.add('up');
    r.querySelector('b')!.textContent = String(u.stats[s]);
    sfx('exp');
    await app.wait(0.16);
  }
  await until(app, veil, 6);
  hide(box);
  hide(veil);
  await app.wait(0.15);
}
/** what happened to the company while the others moved, all in one place */
export function reportPage(app: App, b: Battle, list: News[]): Promise<void> {
  const rows = list
    .map((n) => {
      const u = b.units.find((v) => v.id === n.who);
      if (!u) return null;
      const ups = STATS.filter((s) => n.gains?.[s]).map((s) => el('em', {}, `${s === 'pow' ? powName(u) : STAT_NAME[s]} +${n.gains![s]}`));
      return el(
        'div',
        'told-row',
        el('div', 'mug', faceOf(u)),
        el('div', {}, n.level ? [el('b', {}, `${u.name} is level ${n.level} now`), el('span', 'ups', ...ups)] : el('span', {}, quotes(n.text ?? ''))),
        n.item ? itemIcon(n.item) : null,
      );
    })
    .filter((e) => e !== null);
  if (!rows.length) return Promise.resolve();
  sfx(list.some((n) => n.level) ? 'level' : 'open');
  app.wake();
  return new Promise((r) => {
    const veil = show(app.ui, el('div', 'veil')),
      end = () => {
        hide(veil);
        r();
      };
    veil.append(
      el(
        'div',
        'ask report',
        el('h3', {}, 'During their turn'),
        el('div', 'list', ...rows),
        el('div', 'keys', button('Go on', end, { class: 'main', id: 'goon' })),
      ),
    );
  });
}
