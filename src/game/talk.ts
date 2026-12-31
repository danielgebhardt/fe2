/**
 * People talking: over the map, or in a place of their own. A scene is a small play in lines:
 * `bg H green morning` (a place: letter of the ground, kind of country, light), `left edda` / `right garrick sad` (somebody comes in), `out edda` / `out all`,
 * `letter caption | line | {changed} line` (held up to be read; what somebody has changed is marked), `card arlo | title | when and where | what they want` (whose company it goes on with),
 * `known arlo` (from here on nothing in the next text about this one in `story/who.ts` is ahead of the story),
 * `> text` (told, not said), `edda(angry): text` (`*so*` is stressed), `hob|edda: text` (the first of them who is there), `song night`, `sfx door`, `wait 1`, `shake`, `black`.
 */
import type { App, Scene } from './app.ts';
import { button, el, hide, show, spoken } from '../ui/dom.ts';
import { picture, type Mood } from '../art/faces.ts';
import { playing } from '../story/who.ts';
import { isKnown, whoCard } from '../ui/who.ts';
import { nameOf } from '../story/people.ts';
import { SCENES } from '../story/scenes.ts';
import { linesFor } from '../story/script.ts';
import { arena, LINE, MIDDLE } from '../world/arena.ts';
import type { Field } from '../world/field.ts';
import { frame } from './duel.ts';
import { MOODS } from './moods.ts';
import { play } from '../audio/music.ts';
import { sfx, type Sound } from '../audio/sfx.ts';
import { settings } from './settings.ts';
import { hear, keepSaid } from './said.ts';
import { crossingCard, letterSheet, plainLetter } from '../ui/papers.ts';
import { DZ, Stage } from '../gfx/stage.ts';
export type Line = [who: string, text: string, mood?: Mood];
type Side = 'left' | 'right';
const MOOD_WORDS = new Set<Mood>(['plain', 'glad', 'sad', 'angry', 'shock', 'shut']);

/** the country behind a talk; it only drifts */
class Backdrop implements Scene {
  busy = false;
  t = 0;
  constructor(
    private app: App,
    private field: Field,
  ) {
    this.resize();
  }
  resize() {
    const s = this.app.stage;
    frame(s, 4.78);
    s.height += innerWidth > innerHeight ? 0.2 : 0.62;
  }
  step(dt: number) {
    this.t += dt;
    const s = this.app.stage;
    s.cx = MIDDLE + Math.sin(this.t * 0.09) * 0.5;
    this.field.step(s.time);
  }
}
class Speaker {
  box: HTMLDivElement;
  c: HTMLCanvasElement;
  mood: Mood = 'plain';
  talk = 0;
  blink = 0;
  next = 1 + Math.random() * 3;
  key = '';
  constructor(
    public id: string,
    public side: Side,
  ) {
    this.c = el('canvas', { width: 160, height: 160 });
    this.box = el('div', `who ${side}`, this.c);
    this.size();
    this.draw();
  }
  size() {
    const d = devicePixelRatio,
      wide = innerWidth > innerHeight,
      k = Math.max(1, Math.round(((wide ? innerHeight * 0.62 : Math.min(innerWidth * 0.7, 320)) * d) / 160));
    this.c.style.width = this.c.style.height = `${(160 * k) / d}px`;
  }
  draw() {
    const key = `${this.mood}${this.talk}${this.blink}`;
    if (key === this.key) return;
    this.key = key;
    const g = this.c.getContext('2d')!;
    g.clearRect(0, 0, 160, 160);
    g.drawImage(picture(this.id, this.mood, { talk: this.talk, blink: this.blink }), 0, 0);
  }
  step(dt: number, talking: boolean) {
    this.next -= dt;
    if (this.next < 0) {
      this.blink = this.blink ? 0 : 1;
      this.next = this.blink ? 0.12 : 1.6 + Math.random() * 3.4;
    }
    this.talk = talking ? [0.25, 0.75, 0, 0.5][Math.floor(performance.now() / 85) % 4]! : 0;
    this.draw();
  }
}

export async function talk(
  app: App,
  what: string | Line[],
  over?: Scene,
  /** what the country looks like by now, for a talk that can come up at any time */ country = 'green',
): Promise<void> {
  const list = typeof what === 'string' ? linesFor(SCENES[what] ?? '') : what.map(([w, t, m]) => (t.startsWith('> ') ? t : `${w}${m ? `(${m})` : ''}: ${t}`));
  if (!list.length) return;
  hear('', '');
  const s = app.stage,
    box = show(app.ui, el('div', `stage${list.some((l) => l.startsWith('bg ')) ? '' : ' over'}`)),
    cast = el('div', 'cast'),
    here = new Map<string, Speaker>();
  box.append(cast);
  app.ui.classList.add('telling');
  const map = list.some((l) => l.startsWith('bg ')) ? s.leave() : null,
    before = app.scene;
  let skip = false,
    saying: Speaker | null = null,
    tapped: (() => void) | null = null;
  const go = () => {
      const t = tapped;
      tapped = null;
      t?.();
    },
    tap = () =>
      new Promise<void>((r) => {
        if (skip) r();
        else tapped = r;
      });
  box.addEventListener('click', go);
  const long = list.filter((l) => /^(>|[\w:]+(\(\w+\))?:)/.test(l)).length > 3;
  if (long)
    box.append(
      button(
        'Skip',
        () => {
          skip = true;
          go();
        },
        { class: 'skip', id: 'skip' },
      ),
    );
  let alive = true;
  const life = async () => {
    while (alive) {
      await new Promise((r) => setTimeout(r, 40));
      for (const p of here.values()) p.step(0.04, p === saying);
    }
  };
  void life();
  const seats = () => {
    for (const side of ['left', 'right'] as Side[]) {
      const l = [...here.values()].filter((p) => p.side === side);
      l.forEach((p, i) => p.box.classList.toggle('back', l.length > 1 && (saying && l.includes(saying) ? p !== saying : i < l.length - 1)));
    }
  };
  const enter = async (id: string, side?: Side, mood?: Mood) => {
    let p = here.get(id);
    if (p) {
      if (mood) p.mood = mood;
      return p;
    }
    const n = (q: Side) => [...here.values()].filter((x) => x.side === q).length;
    p = new Speaker(id, side ?? (n('left') <= n('right') ? 'left' : 'right'));
    if (mood) p.mood = mood;
    p.draw();
    here.set(id, p);
    cast.append(p.box);
    void p.box.offsetWidth;
    p.box.classList.add('in');
    seats();
    if (!skip) await pause(0.16);
    return p;
  };
  const leave = (p: Speaker) => {
    here.delete(p.id);
    p.box.classList.remove('in');
    setTimeout(() => p.box.remove(), 260);
    seats();
  };
  const pause = (t: number) => (skip ? Promise.resolve() : app.wait(t));
  /** the name of whoever is talking; a tap on it says who that is */
  const plate = (p: Speaker) => {
    const known = isKnown(playing.g, p.id),
      e = el('div', `tag ${p.side}${known ? ' ask' : ''}`, nameOf(p.id));
    if (known)
      e.addEventListener('click', (q) => {
        q.stopPropagation();
        whoCard(app, playing.g!, p.id);
      });
    return e;
  };
  const say = async (p: Speaker | null, text: string) => {
    saying = p;
    seats();
    for (const q of here.values()) q.box.classList.toggle('on', q === p);
    if (p) {
      p.box.classList.remove('hop');
      void p.box.offsetWidth;
      p.box.classList.add('hop');
    }
    const { text: t, nodes, upto } = spoken(text),
      sp = el('div', `speech${p ? '' : ' note'}`, p && plate(p), el('p', {}, ...nodes), el('i', 'more'));
    box.append(sp);
    void sp.offsetWidth;
    sp.classList.add('in');
    let n = 0,
      full = false;
    const all = tap().then(() => {
      full = true;
    });
    while (n < t.length && !full && !skip) {
      const c = t[n]!;
      n++;
      upto(n);
      if (n % 3 === 1 && /\w/.test(c)) sfx('talk');
      await app.wait((/[.?!\u2026]/.test(c) && n < t.length && t[n] === ' ' ? 0.2 : c === ',' ? 0.09 : 0.019) / settings.text);
    }
    upto(t.length);
    saying = null;
    sp.classList.add('done');
    if (full) await tap();
    else await all;
    if (!skip) sfx('tap');
    sp.remove();
  };
  /** something that is held up to be read, until a tap */
  const holdUp = async (e: HTMLElement) => {
    saying = null;
    for (const q of here.values()) q.box.classList.remove('on');
    box.append(e);
    void e.offsetWidth;
    e.classList.add('in');
    sfx('open');
    // (a tap that was meant for the line before doesn't put it away)
    await pause(0.35);
    await tap();
    e.classList.remove('in');
    await pause(0.16);
    e.remove();
  };
  let field: Field | null = null;
  for (const l of list) {
    const [k, ...r] = l.split(' ') as [string, ...string[]];
    if (k === '>') hear('', r.join(' '));
    else if (k === 'letter') hear('', plainLetter(r.join(' ')));
    else if (k === 'known') playing.cues.add(`${what as string}:${r[0]}`);
    else {
      const m = /^([\w:]+)(?:\(\w+\))?: (.*)$/.exec(l);
      if (m) hear(m[1]!, m[2]!);
    }
    if (k === 'known' || (skip && !/^(song|black)$/.test(k))) continue;
    if (k === 'bg') {
      if (field) {
        await app.fade(1, 0.25);
        for (const p of [...here.values()]) leave(p);
      } else if (s.fade < 1) await app.fade(1, 0.25);
      if (field) Stage.discard(s.leave());
      s.fresh(1);
      field = arena(
        s,
        r[0]!,
        (r[1] ?? 'green') === 'green' ? country : r[1]!,
        r[2] ?? 'day',
        Number(r[3] ?? [...(typeof what === 'string' ? what : 'talk')].reduce((n, q) => n * 5 + q.charCodeAt(0), 1) % 211),
      );
      s.mood = { ...(MOODS[r[2] ?? 'day'] ?? MOODS.day!), vignette: 0.18 };
      s.dirty();
      app.scene = new Backdrop(app, field);
      s.cx = MIDDLE;
      s.cy = LINE * DZ * Math.sin(s.pitch);
      await app.fade(0, 0.45);
    } else if (k === 'left' || k === 'right') await enter(r[0]!, k, r[1] as Mood);
    else if (k === 'out') {
      for (const p of [...here.values()]) if (r[0] === 'all' || r.includes(p.id)) leave(p);
      await pause(0.2);
    } else if (k === 'song') play(r[0] === 'none' ? null : r[0]!);
    else if (k === 'sfx') sfx(r[0] as Sound);
    else if (k === 'wait') await pause(Number(r[0]));
    else if (k === 'black') await app.fade(1, 0.4);
    else if (k === 'shake') {
      await app.tween(0.4, (q) => {
        s.shake = q >= 1 ? [0, 0] : [Math.round(Math.sin(q * 60) * 5 * (1 - q)), Math.round(Math.cos(q * 47) * 4 * (1 - q))];
      });
    } else if (k === 'letter') await holdUp(letterSheet(r.join(' ')));
    else if (k === 'card') await holdUp(crossingCard(r.join(' ')));
    else if (k === '>') await say(null, r.join(' '));
    else {
      const m = /^([\w:]+)(?:\((\w+)\))?: (.*)$/.exec(l);
      if (!m) throw new Error(`scene ${typeof what === 'string' ? what : ''}: ${l}`);
      const p = await enter(m[1]!, undefined, m[2] as Mood);
      if (!m[2]) p.mood = 'plain';
      else if (MOOD_WORDS.has(m[2] as Mood)) p.mood = m[2] as Mood;
      p.draw();
      await say(p, m[3]!);
    }
  }
  if (map) {
    await app.fade(1, 0.3);
    const was = s.leave();
    s.enter(map);
    Stage.discard(was);
    app.scene = over ?? before;
    app.scene?.resize?.();
    if (over) await app.fade(0, 0.3);
  }
  keepSaid();
  alive = false;
  hide(box);
  app.ui.classList.remove('telling');
}
