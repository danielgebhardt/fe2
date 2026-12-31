/** The page of the test battles: which one, the battle itself, and what the player is asked afterwards. Kept in one place of its own (`fe2game.*`), after every step. */
import type { App } from '../../src/game/app.ts';
import { Fight } from '../../src/game/fight.ts';
import { play } from '../../src/audio/music.ts';
import { sfx } from '../../src/audio/sfx.ts';
import { KEY, GAME_NAME } from '../../src/name.ts';
import { turnLine, whyLost } from '../../src/rules/battle.ts';
import { start, type Company } from '../../src/rules/setup.ts';
import { count, isDown } from '../../src/rules/trials.ts';
import type { Battle } from '../../src/rules/types.ts';
import { BATTLES } from '../../src/story/battles.ts';
import { KNACKS } from '../../src/rules/knacks.ts';
import { TRIALS } from './story/trials.ts';
import { face } from '../../src/art/faces.ts';
import { button, el, hide, quotes, show } from '../../src/ui/dom.ts';
import { sheet } from '../../src/ui/pages.ts';
import { settingsList } from '../../src/ui/settings.ts';

/** what was won: turn, and how many were down */
type Result = { won: number; lost: number; turn?: number; down?: number };
type Kept = { v: 1; battle?: Battle; round?: Battle; before?: Battle; defeat?: string; done: Record<string, Result> };
const PLACE = `${KEY}.trials.v1`,
  /** a battle kept by an older version of a map can't go on: this number goes up when a map or a rule changes */ MAPS = 4;
export const nobody = (): Company => ({ units: [], bonds: {}, ranks: {}, gold: 0, convoy: [], casual: true, even: true });

const fresh = (): Kept => ({ v: 1, done: {} });
/** a kept battle that this version can go on with */
const good = (b?: Battle) =>
  b && BATTLES[b.id] && b.flags.maps === (MAPS as unknown as boolean) && b.units.length > 0 && b.rows.length === BATTLES[b.id]!.rows.length ? b : undefined;
export function read(): Kept {
  try {
    const k = JSON.parse(localStorage.getItem(PLACE) ?? 'null') as Kept | null;
    if (k?.v !== 1) return fresh();
    return { ...fresh(), ...k, battle: good(k.battle), round: good(k.round), before: good(k.before) };
  } catch {
    return fresh();
  }
}

export class Trials {
  kept = read();
  fight: Fight | null = null;
  /** told once: the browser doesn't keep anything */
  private full = false;
  constructor(public app: App) {}
  private keep() {
    try {
      localStorage.setItem(PLACE, JSON.stringify(this.kept));
    } catch {
      this.full = true;
    }
  }
  async run() {
    for (;;) {
      if (this.kept.defeat && this.kept.round) {
        await this.lost();
        continue;
      }
      await this.battle(await this.list());
    }
  }
  /** the first page; answers with the battle to play, or nothing for the one that is already going on */
  private list(): Promise<string | null> {
    const app = this.app;
    play('title');
    app.stage.fade = 1;
    return new Promise((done) => {
      const box = show(app.ui, el('div', 'trials')),
        go = (id: string | null) => {
          sfx('tap');
          hide(box);
          done(id);
        },
        on = this.kept.battle;
      const again = (id: string) => {
        if (!on) return go(id);
        void this.ask(
          `${BATTLES[on.id]!.name} is still going on. Begin ${on.id === id ? 'it again' : `${BATTLES[id]!.name} and give the other one up`}?`,
          'Begin',
          'Not yet',
        ).then((ok) => ok && go(id));
      };
      box.append(
        el(
          'div',
          'inner',
          el('h1', {}, GAME_NAME),
          el(
            'p',
            {},
            quotes(
              "Four small battles to try new rules in. They belong to no story, and they don't touch your Banneret game. Play them in any order, as often as you like. The new one is on top.",
            ),
          ),
          on
            ? button(el('span', {}, el('b', {}, `Go on with ${BATTLES[on.id]!.name}`), el('small', {}, turnLine(on))), () => go(null), {
                class: 'main tall',
                id: 'continue',
              })
            : null,
          ...TRIALS.filter((d) => !d.shelved).map((d) => {
            const r = this.kept.done[d.id];
            return el(
              'button',
              { type: 'button', class: 'trial', id: `play-${d.id}`, on: () => again(d.id) },
              el('b', 'no', d.no.replace(/\D/g, '')),
              el(
                'span',
                'label',
                el('b', {}, d.name),
                el('small', {}, quotes(d.goalText)),
                r ? el('small', 'been', r.won ? `Won on turn ${r.turn}, ${r.down ? `${r.down} down` : 'nobody down'}` : 'Not won yet') : null,
              ),
            );
          }),
          button('Settings', () => void sheet(app, 'Settings', settingsList(), () => {}), { id: 'settings' }),
          this.full ? el('p', 'dim', quotes("This browser doesn't let the page keep anything. A battle is gone when you close it.")) : null,
        ),
      );
    });
  }
  private ask(text: string, yes: string, no: string): Promise<boolean> {
    return new Promise((r) => {
      const veil = show(this.app.ui, el('div', 'veil')),
        end = (v: boolean) => {
          hide(veil);
          r(v);
        };
      veil.append(
        el(
          'div',
          'ask',
          el('p', {}, quotes(text)),
          el(
            'div',
            'keys',
            button(no, () => end(false), { id: 'no' }),
            button(yes, () => end(true), { class: 'main', id: 'yes' }),
          ),
        ),
      );
    });
  }
  /** what it is about, before it begins */
  private before(id: string): Promise<void> {
    const d = BATTLES[id]!;
    return new Promise((r) => {
      const veil = show(this.app.ui, el('div', 'veil'));
      veil.append(
        el(
          'div',
          'ask brief',
          el('b', 'name', d.name),
          el('p', {}, quotes(d.goalText)),
          // (where everybody's rule stands below, that says it all)
          Object.values(d.guests!).some((g) => g.knack) ? null : el('p', 'small', quotes(d.how!)),
          el('p', 'small', quotes(d.lose!)),
          // who has which rule, before anybody has to look for it
          el(
            'div',
            'owns',
            ...Object.entries(d.guests!)
              .filter(([, g]) => g.knack)
              .map(([id, g]) => el('div', 'own', el('div', 'mug', face(g.face ?? id)), el('div', {}, el('b', {}, g.name), el('span', {}, KNACKS[g.knack!])))),
          ),
          el(
            'div',
            'keys',
            button('Begin', () => (hide(veil), r()), { class: 'main', id: 'yes' }),
          ),
        ),
      );
    });
  }
  private async battle(id: string | null): Promise<void> {
    const k = this.kept,
      resume = id === null;
    let b: Battle;
    if (resume) b = k.battle!;
    else {
      await this.before(id);
      b = start(id, nobody(), null, (Math.random() * 2 ** 31) | 0);
      b.flags.maps = MAPS as unknown as boolean;
      k.battle = b;
      k.round = k.before = k.defeat = undefined;
      this.keep();
    }
    return new Promise((done) => {
      const f = (this.fight = new Fight(
        this.app,
        b,
        nobody(),
        (o) => {
          this.fight = null;
          if (!o.won) return done(); // (`run` asks what now)
          const r = k.done[o.b.id],
            now = { won: (r?.won ?? 0) + 1, lost: r?.lost ?? 0, turn: o.b.turn, down: isDown(o.b) };
          k.done[o.b.id] = now;
          k.battle = k.round = k.before = undefined;
          this.keep();
          void this.after(o.b).then(done);
        },
        (q, dawn) => {
          k.battle = q;
          if (dawn) {
            k.before = k.round?.id === q.id && k.round.turn === q.turn - 1 ? k.round : undefined;
            k.round = structuredClone(q);
          } else if (k.round?.turn === q.turn && !q.untold) delete k.round.untold;
          this.keep();
        },
      ));
      f.onLost = () => {
        if (k.defeat) return;
        k.defeat = whyLost(b);
        const r = (k.done[b.id] ??= { won: 0, lost: 0 });
        r.lost++;
        k.battle = undefined;
        this.keep();
      };
      f.dawn = () => k.round;
      f.eve = () => k.before;
      f.onLeave = (why) => {
        this.fight = null;
        if (why === 'round' || why === 'before') {
          this.back(why === 'round' ? k.round! : k.before!);
          void this.battle(null).then(done);
        } else if (why === 'again') void this.battle(b.id).then(done);
        else {
          if (why === 'title') k.battle = f.b;
          this.keep();
          done();
        }
      };
      void f.run(!resume);
    });
  }
  private back(round: Battle) {
    const k = this.kept;
    if (round === k.before) k.before = undefined;
    k.round = round;
    k.battle = structuredClone(round);
    k.defeat = undefined;
    this.keep();
  }
  private lost(): Promise<void> {
    const k = this.kept,
      id = k.round!.id;
    this.app.stage.fade = 1;
    return new Promise((done) => {
      const veil = show(this.app.ui, el('div', 'veil')),
        end = (f: () => void) => () => {
          hide(veil);
          f();
        },
        over = () => {
          k.defeat = k.round = k.before = undefined;
          this.keep();
        };
      veil.append(
        el(
          'div',
          'ask',
          el('p', {}, quotes(k.defeat!)),
          el(
            'div',
            'keys col',
            button(
              `Back to the start of turn ${k.round!.turn}`,
              end(() => {
                this.back(k.round!);
                void this.battle(null).then(done);
              }),
              { class: 'main', id: 'round' },
            ),
            button(
              'Start the battle over',
              end(() => {
                over();
                void this.battle(id).then(done);
              }),
              { id: 'retry' },
            ),
            button(
              'Back to the list',
              end(() => void this.asked(id).then(() => (over(), done()))),
              { id: 'totitle' },
            ),
          ),
        ),
      );
    });
  }
  /** it has been won */
  private async after(b: Battle) {
    const n = isDown(b);
    this.app.stage.fade = 1;
    await this.asked(
      b.id,
      `Won on turn ${b.turn}, with ${n ? `${n} ${n === 1 ? 'person' : 'people'} down` : 'nobody down'}.${b.goal.kind === 'ferry' ? ` ${count(b)}.` : ''}`,
    );
  }
  /** what matters about this battle, for whoever tries it out */
  private asked(id: string, how?: string): Promise<void> {
    const d = BATTLES[id]!;
    return new Promise((r) => {
      const veil = show(this.app.ui, el('div', 'veil'));
      veil.append(
        el(
          'div',
          'ask brief',
          el('b', 'name', d.name),
          how ? el('p', {}, how) : null,
          el('p', 'small', 'What would help to know, in the chat, whenever you like:'),
          ...d.ask!.map((q) => el('p', {}, quotes(q))),
          el(
            'div',
            'keys',
            button('Back to the list', () => (hide(veil), r()), { class: 'main', id: 'yes' }),
          ),
        ),
      );
    });
  }
}
