/** The whole game from the title to the last battle there is: who comes next, what is told, what is kept. */
import type { App, Scene } from './app.ts';
import { Atlas, expectCountry } from './atlas.ts';
import { Fight, type Outcome } from './fight.ts';
import { frame } from './duel.ts';
import { MOODS } from './moods.ts';
import { talk } from './talk.ts';
import {
  aside,
  damaged,
  erase,
  fresh,
  enter,
  home,
  keep,
  load,
  mended,
  welcome,
  newest,
  plays,
  raw,
  reunited,
  settle,
  settled,
  SLOTS,
  told,
  turnTo,
  type Game,
  RING,
} from './save.ts';
import { bringIn, sendOut, sendRaw } from '../ui/transfer.ts';
import { recall } from './said.ts';
import { afterPages } from '../ui/after.ts';
import { recapPage } from '../ui/help.ts';
import { atHome } from '../story/script.ts';
import { risen, whyLost } from '../rules/battle.ts';
import { ITEMS } from '../rules/data.ts';
import { hero } from '../rules/setup.ts';
import { BATTLES } from '../story/battles.ts';
import { CAST } from '../story/cast.ts';
import type { Battle } from '../rules/types.ts';
import { byBattle, finished, last, nextOf, place, season, TO_COME, TROOPS } from '../story/route.ts';
import { BOOK } from '../rules/book.ts';
import { talksOpen } from './between.ts';
import { friendsPage } from '../ui/camp.ts';
import { playing } from '../story/who.ts';
import { nameOf } from '../story/people.ts';
import { button, el, hide, quotes, show } from '../ui/dom.ts';
import { sheet } from '../ui/pages.ts';
import { ask } from '../ui/ask.ts';
import { leaving } from '../ui/keeping.ts';
import { notice } from '../ui/notes.ts';
import { settingsList } from '../ui/settings.ts';
import { itemIcon, sign } from '../art/icons.ts';
import { face } from '../art/faces.ts';
import { play } from '../audio/music.ts';
import { sfx } from '../audio/sfx.ts';
import { GAME_NAME } from '../name.ts';
import { arena, LINE, MIDDLE } from '../world/arena.ts';
import type { Field } from '../world/field.ts';
import { Stage } from '../gfx/stage.ts';
import { Figure } from '../figure/figure.ts';
import { pose } from '../figure/rig.ts';
import { lookOf } from '../story/looks.ts';
import { DZ } from '../gfx/stage.ts';

/** the frozen strait in the evening: a lighthouse, and two people who stand a long way apart */
class TitleScene implements Scene {
  busy = false;
  t = 0;
  field: Field;
  private who: Figure[];
  constructor(private app: App) {
    const s = app.stage;
    s.fresh(0);
    this.field = arena(s, 'ice', 'floe', 'snowdusk', 8, 4);
    s.mood = { ...MOODS.snowdusk!, vignette: 0.2 };
    s.dirty();
    const up = (x: number, y: number) => this.field.land.height(x, y);
    this.who = Object.keys(TROOPS).map((id, i) => {
      const f = new Figure(s, lookOf(hero(id)), false, 1.3),
        x = MIDDLE + (i ? 1.5 : -1.5),
        y = 6.1;
      f.yaw = i ? -1.25 : 1.25;
      f.wind.set(6, 0.5, 0);
      f.at.set(x, up(x, y), y * DZ);
      f.pose = pose({ rh: [0.4, -0.7, 0.1], lh: [-0.4, -0.7, 0.1], head: [0, -0.02, 0] });
      for (let k = 0; k < 40; k++) f.update(1 / 30);
      return f;
    });
    app.scene = this;
    this.resize();
  }
  resize() {
    const s = this.app.stage;
    const wide = innerWidth > innerHeight;
    frame(s, wide ? 5.07 : 3.9);
    s.height += wide ? 1.05 : 0.62;
    this.aside = wide ? s.w / s.ppt / 2 - 1.9 : 0;
    s.cx = MIDDLE + this.aside;
  }
  private aside = 0;
  step(dt: number) {
    this.t += dt;
    this.app.stage.cx = MIDDLE + this.aside + Math.sin(this.t * 0.07) * 0.2;
    this.field.step(this.app.stage.time);
    this.who.forEach((f, i) => {
      f.gait.breath = Math.sin(this.t * 1.8 + i * 1.7) * 0.5 + 0.5;
      f.wind.x = 6 + Math.sin(this.t * 1.3 + i) * 3;
      f.update(dt);
    });
  }
  close() {
    const s = this.app.stage,
      was = s.leave();
    s.fresh(0);
    Stage.discard(was);
  }
}
export class Campaign {
  g: Game | null = null;
  fight: Fight | null = null;
  atlas: Atlas | null = null;
  constructor(public app: App) {
    expectCountry(app, newest()?.done ?? []);
    setInterval(() => {
      if (this.g && !document.hidden && !app.manual) this.g.seconds++;
    }, 1000);
    // a battle is kept after every step; on the map it is kept once more when the phone goes away, whatever page is open
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.g && this.atlas) keep(this.g);
    });
  }
  /** goes straight into a given game (for looking at things) */
  async from(g: Game) {
    this.g = g;
    await this.play(g);
    await this.run();
  }
  async run() {
    for (;;) {
      this.g = await this.title();
      await this.play(this.g);
      this.g = null;
    }
  }

  // ------------------------------------------------------------------ the first page
  private title(): Promise<Game> {
    const app = this.app,
      scene = new TitleScene(app);
    play('title');
    app.stage.fade = 1;
    void app.fade(0, 1);
    return new Promise((done) => {
      const box = show(app.ui, el('div', 'title')),
        keys = el('div', 'tkeys'),
        go = async (g: Game) => {
          hide(box);
          await app.fade(1, 0.5);
          scene.close();
          done(g);
        };
      const paint = () => {
        const last = newest(),
          any = !!last || SLOTS.some(damaged) || !!aside();
        keys.replaceChildren();
        if (last)
          keys.append(
            button(el('span', {}, el('b', {}, 'Continue'), el('small', {}, about(last))), () => void go(last), { class: 'main tall', id: 'continue' }),
          );
        keys.append(
          button('New game', () => (any ? this.books('new', go, paint) : this.mode(1, go)), { class: last ? '' : 'main tall', id: 'new' }),
          button('Load a game', () => this.books('load', go, paint), { id: 'load' }),
          button(
            'Settings',
            () => {
              sheet(app, 'Settings', settingsList(), () => {});
            },
            { id: 'settings' },
          ),
        );
      };
      paint();
      box.append(el('div', 'logo', el('i', 'pole'), el('h1', {}, GAME_NAME), el('p', {}, 'A tale of two shores')), keys);
    });
  }
  private books(why: 'new' | 'load', go: (g: Game) => void, changed: () => void, /** a game that was brought in and needs a slot */ bring?: Game) {
    const app = this.app,
      body = el('div', 'list'),
      row1 = (n: number) => {
        const g = load(n),
          bad = !g && damaged(n),
          e = el(
            'button',
            { class: `row book${g || bad ? '' : ' none'}`, type: 'button', id: `slot${n}` },
            el('b', 'no', String(n)),
            el(
              'span',
              'label',
              el('b', { class: bad ? 'bad' : '' }, g ? where(g) : bad ? "This game can't be read" : 'Empty'),
              g
                ? [el('small', {}, played(g)), el('small', {}, when(g))]
                : bad
                  ? el('small', {}, 'A copy of it is set aside before anything is written here.')
                  : null,
            ),
            g && (why === 'new' || bring) ? el('span', 'heads', ...g.co.units.slice(0, 4).map((u) => el('span', 'mug', face(u.id)))) : null,
          );
        e.addEventListener(
          'click',
          () =>
            void (async () => {
              if (why === 'load' && !bring) {
                if (g) {
                  page.close();
                  go(g);
                }
                return;
              }
              if (
                g &&
                !(await ask(
                  app,
                  `Slot ${n} already has a game (${where(g)}). Replace it? One replaced game is kept, and you can bring it back under \u201cLoad a game\u201d.`,
                  'Replace it',
                  'Keep it',
                ))
              )
                return;
              page.close();
              if (!bring) return this.mode(n, go);
              const kept = settle(bring, n);
              if (!kept) await this.full();
              changed();
              this.books('load', go, changed, kept ? undefined : bring);
            })(),
        );
        const row = el('div', 'bookrow', e);
        if (bad && why === 'load' && !bring) row.append(button(sign('save'), () => sendRaw(app, raw(n)!), { class: 'x', id: `send${n}` }));
        if (g && why === 'load' && !bring)
          row.append(
            button(sign('save'), () => void sendOut(app, g), { class: 'x', id: `send${n}` }),
            button(
              sign('close'),
              () =>
                void ask(app, `Erase the game in slot ${n} for good?`, 'Erase it', 'Keep it').then((ok) => {
                  if (ok) {
                    erase(n);
                    paint();
                    changed();
                  }
                }),
              { class: 'x', id: `erase${n}` },
            ),
          );
        return row;
      };
    const place = (g: Game) => {
      page.close();
      this.books('load', go, changed, g);
    };
    const paint = () => {
      const old = why === 'load' && !bring ? aside() : null,
        found = why === 'load' && !bring ? mended() : [];
      body.replaceChildren(
        ...SLOTS.map(row1),
        ...(why === 'load' && !bring
          ? [
              el('p', 'booknote', 'The first button beside a game copies it for another device, and the second one erases it.'),
              el(
                'div',
                'keys col',
                button('Bring in a game', () => bringIn(app, place), { id: 'bring' }),
                old
                  ? button(el('span', {}, el('b', {}, 'Bring back the replaced game'), el('small', {}, about(old))), () => place(old), {
                      id: 'aside',
                      class: 'two',
                    })
                  : null,
                ...found.map((q, i) =>
                  button(el('span', {}, el('b', {}, "Bring back a game that couldn't be read"), el('small', {}, about(q))), () => place(q), {
                    id: `mended${i}`,
                    class: 'two',
                  }),
                ),
              ),
            ]
          : []),
      );
    };
    const page = sheet(app, bring ? 'Which slot should it go to?' : why === 'new' ? 'Choose a slot' : 'Load a game', body, () => {});
    paint();
  }
  /** nothing is replaced as long as there is no room for both, the old game and the new one */
  private full() {
    return notice(
      this.app,
      "There is no room on this device, so nothing was saved and nothing was replaced. Erase a game you don't need, or copy it as text first.",
    );
  }
  private mode(slot: number, go: (g: Game) => void) {
    const pick = (casual: boolean) => {
      page.close();
      const g = fresh(slot, casual);
      if (settle(g, slot)) go(g);
      else if (raw(slot)) void this.full();
      else {
        keep(g); // where nothing can be kept at all it can still be played, and that is said
        go(g);
      }
    };
    const way = (name: string, text: string, casual: boolean, id: string) => {
      const e = el('button', { class: 'path', type: 'button', id }, el('h3', {}, name), el('p', {}, text));
      e.addEventListener('click', () => pick(casual));
      return e;
    };
    const page = sheet(
      this.app,
      'What if somebody falls?',
      el(
        'div',
        'paths',
        way('Classic', 'Whoever falls in battle is gone for the rest of the story.', false, 'classic'),
        way('Casual', 'Whoever falls sits out the battle and is back for the next one.', true, 'casual'),
        el('p', 'dim', "This can't be changed later. The battle is lost if whoever leads the company falls, either way."),
        el('p', 'dim', 'In some battles nobody means to kill anybody. Whoever falls there only sits down, in Classic as well.'),
      ),
      () => {},
    );
  }

  // ------------------------------------------------------------------ from battle to battle
  /** tells the scenes who is there and who is gone */
  private tell(g: Game, field = false) {
    atHome(...told(g, field));
    playing.g = g;
  }
  private async play(g: Game) {
    playing.cues.clear();
    plays(g);
    recall(g);
    expectCountry(this.app, g.done); // (another game than the newest one may be in another season)
    // (nothing of the game that was played before this one)
    this.heard = null;
    this.away = !!g.saved && Date.now() - g.saved > AWAY && !g.next && !this.app.manual;
    for (;;) {
      if (g.defeat) {
        const d = g.defeat;
        if ((await this.lost(g, d.id, d.picked, g.round, d.why)) === 'title' && (await leaving(g))) return;
        continue;
      }
      if (g.battle) {
        if ((await this.battle(g, true)) === 'title' && (await leaving(g))) return;
        continue;
      }
      if (g.next) {
        this.tell(g);
        const { id, part, picked } = g.next,
          d = BATTLES[id]!,
          p = byBattle(id);
        if (part === 'before') {
          turnTo(g, p.troop);
          this.tell(g);
          welcome(g, p.joins ?? [], hero);
          const heard = this.heard === id;
          this.heard = null;
          if (d.before && !g.done.includes(id) && !heard) await talk(this.app, d.before);
          if ((await this.battle(g, false, picked, heard)) === 'title' && (await leaving(g))) return;
          continue;
        }
        // (the country changes with the season: it is worked out while the scene is told)
        if (season([...g.done, id]) !== season(g.done)) expectCountry(this.app, [...g.done, id]);
        if (d.after) await talk(this.app, d.after);
        settled(g, id);
        keep(g);
        continue;
      }
      this.tell(g);
      const a = (this.atlas = new Atlas(this.app, g)),
        // (the map waits until everything has been told: a tap meant for a notice must not send anybody away)
        way = await a.choose(async () => {
          if (this.away) {
            this.away = false;
            await new Promise<void>((done) => recapPage(this.app, g, done));
          }
          await this.news(g);
        });
      if (way === 'other') {
        turnTo(
          g,
          Object.keys(TROOPS).find((t) => t !== g.troop),
        );
        keep(g);
      } else if (way !== 'title') {
        g.next = { id: way.go, part: 'before', picked: way.picked };
        keep(g);
      }
      await this.app.fade(1, 0.45);
      a.close();
      this.atlas = null;
      if (way === 'title' && (await leaving(g))) return;
    }
  }
  /** the game was closed for hours: the story so far comes first */
  private away = false;
  /** the scene before this battle has been seen a moment ago, and the player only went back to bring other people */
  private heard: string | null = null;
  private async news(g: Game) {
    if (!g.news) return;
    await this.app.wait(0.8);
    if (!g.news.told) await this.earned(g);
    if (!g.news.again) await this.evening(g);
    if (g.news.id === last() && !finished(g.done)) await notice(this.app, TO_COME.text!);
    else if (g.news.id === last()) {
      g.news = { id: g.news.id, told: true };
      keep(g);
      await new Promise<void>((done) => afterPages(this.app, g, done));
    }
    g.news = undefined;
    keep(g); // told to the end; whoever closes the game before that hears it again
  }
  /** two people spend the evening together, if there are any who have something to say */
  private async evening(g: Game) {
    if (BOOK.evenings && talksOpen(g).length) await new Promise<void>((done) => friendsPage(this.app, g, done));
  }
  /** what a battle has brought, one notice after the other */
  private async earned(g: Game) {
    const { id, came, gone: off, raised, ring, practiced, again } = g.news!;
    const d = BATTLES[id]!,
      p = byBattle(id);
    if (d.gold && !again) await notice(this.app, `The company earned ${d.gold.toLocaleString('en-US')} gold.`);
    if (d.prize && !again) await notice(this.app, [itemIcon(d.prize.item), d.prize.text]);
    if (d.extra && !again && g.seen.includes(`all:${id}`)) await notice(this.app, d.extra.text);
    if (came) await notice(this.app, `${nameOf(came)} is with the company now.`);
    if (off?.length) {
      const names = off.map(nameOf);
      await notice(
        this.app,
        `${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)} have` : `${names[0]} has`} gone their own way, with everything they were carrying.`,
      );
    }
    for (const u of g.co.units.filter((q) => raised?.includes(q.id))) {
      sfx('level');
      await notice(this.app, risen(u, hero(u.id).cls));
    }
    for (const h of ring ?? [])
      await notice(this.app, [
        itemIcon(RING),
        `${nameOf(h)} was promoted before this, so the company gives ${nameOf(h)} a ${ITEMS[RING]!.name}. It's in the wagon now.`,
      ]);
    const gone = again ? [] : (p.leaves ?? []).filter((h) => CAST[h]);
    for (const h of gone) await notice(this.app, `${nameOf(h)} is no longer with the company. The things they carried are in the wagon.`);
    if (practiced)
      await notice(
        this.app,
        `Whoever is far behind the others has practiced. ${practiced.length > 1 ? 'New levels' : 'New level'}: ${practiced.map(([h, l]) => `${nameOf(h)} ${l}`).join(', ')}.`,
      );
    if (p.goods && p.battle && !again) await notice(this.app, `The shops of ${place(p.id).name} are open to you now.`);
  }
  private battle(
    g: Game,
    resume: boolean,
    picked: string[] | null = null,
    /** what is said on the field first was heard a moment ago */ heard = false,
  ): Promise<'on' | 'title'> {
    this.tell(g, true);
    return new Promise((done) => {
      const id = resume ? g.battle!.id : g.next!.id,
        who = resume ? (g.picked ?? null) : picked,
        b = resume ? g.battle! : enter(g, id, who, (Math.random() * 2 ** 31) | 0);
      g.picked = who;
      g.next = g.defeat = undefined;
      if (!resume) g.round = g.before = undefined;
      // what to do now is asked again if the game is closed after this
      const fell = (q: Battle) => {
        g.battle = g.next = undefined;
        g.defeat = { id, picked: who, why: whyLost(q) };
        keep(g);
      };
      const over = async (o: Outcome) => {
        this.fight = null;
        g.battle = undefined;
        if (!o.won) {
          fell(o.b);
          done('on');
          return;
        }
        g.round = g.before = g.defeat = undefined;
        home(g, o.b);
        keep(g);
        done('on');
      };
      const f = (this.fight = new Fight(
        this.app,
        b,
        reunited(g, id),
        (o) => void over(o),
        (q, dawn) => {
          g.battle = q;
          g.defeat = undefined;
          if (dawn) {
            g.before = g.round?.id === q.id && g.round.turn === q.turn - 1 ? g.round : undefined;
            g.round = structuredClone(q);
          } else if (g.round?.turn === q.turn && !q.untold) delete g.round.untold; // (told once is enough, also for whoever starts the turn over)
          keep(g);
        },
      ));
      f.onLost = () => fell(b);
      f.dawn = () => g.round;
      f.eve = () => g.before;
      f.canChoose = g.done.length > 0;
      f.heard = heard;
      f.onLeave = (why, early) => {
        this.fight = null;
        if (why === 'title') {
          // (a battle that hasn't begun isn't kept as one that has: whoever stays or comes back gives people their places)
          if (early) {
            this.heard = id;
            g.battle = undefined;
            g.next = { id, part: 'before', picked: who };
          } else g.battle = f.b;
          done('title'); // (`leaving` keeps it)
        } else if (why === 'map') {
          this.heard = id;
          g.battle = g.next = g.round = g.before = undefined;
          keep(g);
          done('on');
        } else if (why === 'round' || why === 'before') void this.again(g, why === 'round' ? g.round! : g.before!).then(done);
        else {
          g.battle = undefined;
          tried(g, id, 'anew');
          g.next = { id, part: 'before', picked: who };
          void this.battle(g, false, who).then(done);
        }
      };
      void f.run(!resume);
    });
  }
  /** the battle goes on from where the player's turn began */
  private again(g: Game, round: Battle): Promise<'on' | 'title'> {
    tried(g, round.id, 'back');
    g.next = g.defeat = undefined;
    if (round === g.before) g.before = undefined;
    g.round = round;
    g.battle = structuredClone(round);
    keep(g);
    return this.battle(g, true);
  }
  private lost(g: Game, id: string, picked: string[] | null, round?: Battle, why = "This isn't how it was meant to end."): Promise<'on' | 'title'> {
    this.app.stage.fade = 1;
    return new Promise((done) => {
      const v = show(this.app.ui, el('div', 'veil')),
        end = (f: () => void) => {
          hide(v);
          f();
        };
      v.append(
        el(
          'div',
          'ask',
          el('p', {}, quotes(why)),
          el(
            'div',
            'keys col',
            round
              ? button(`Back to the start of turn ${round.turn}`, () => end(() => void this.again(g, round).then(done)), { class: 'main', id: 'round' })
              : (null as never),
            button(
              'Start the battle over',
              () =>
                end(() => {
                  tried(g, id, 'anew');
                  g.next = { id, part: 'before', picked };
                  void this.battle(g, false, picked).then(done);
                }),
              { class: round ? '' : 'main', id: 'retry' },
            ),
            g.done.length
              ? button(
                  'Back to the map',
                  () =>
                    end(() => {
                      g.defeat = g.round = g.before = undefined;
                      keep(g);
                      done('on');
                    }),
                  { id: 'tomap' },
                )
              : (null as never),
            button('Title', () => end(() => done('title')), { id: 'totitle' }),
          ),
        ),
      );
    });
  }
}
/** how often this battle was begun again, or a turn of it: for the diary */
function tried(g: Game, id: string, what: 'back' | 'anew') {
  if (g.tries?.id !== id) g.tries = { id, back: 0, anew: 0 };
  g.tries![what]++;
}
/** after this long the story so far is told on Continue */
const AWAY = 3 * 3600e3;
const where = (g: Game) => {
  const id = g.battle?.id ?? g.defeat?.id ?? g.next?.id ?? nextOf(g.done)?.battle;
  return id ? `${BATTLES[id]!.no}: ${BATTLES[id]!.name}` : 'The road so far';
};
const played = (g: Game) =>
  `${Math.floor(g.seconds / 3600)}:${String(Math.floor(g.seconds / 60) % 60).padStart(2, '0')}${g.co.casual ? ' · Casual' : ' · Classic'}`;
const when = (g: Game) =>
  g.saved ? `Last played ${new Date(g.saved).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}` : '';
const about = (g: Game) => `${where(g)} · ${played(g)}`;
export { Figure, itemIcon, LINE, DZ };
