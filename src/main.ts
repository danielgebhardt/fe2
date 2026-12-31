import './style.css';
import { App } from './game/app.ts';
import { Fight } from './game/fight.ts';
import { Campaign } from './game/campaign.ts';
import { hero, start } from './rules/setup.ts';
import { BATTLES } from './story/battles.ts';
import { FIRST } from './story/route.ts';
import { CAST } from './story/cast.ts';
import { keeping, unkeptThere } from './ui/keeping.ts';
import { phone } from './ui/phone.ts';
import { GAME_NAME } from './name.ts';
import { keep, unsaved } from './game/save.ts';
import { button, el, quotes, show } from './ui/dom.ts';
if (import.meta.env.PROD && 'serviceWorker' in navigator) window.addEventListener('load', () => void navigator.serviceWorker.register('sw.js').catch(() => {}));
/** no picture without the graphics card: say so, in words that don't need it */
function begin(): App {
  try {
    return new App();
  } catch (e) {
    console.error(e);
    document.querySelector('#ui')!.replaceChildren(
      el(
        'div',
        'nogl',
        el('h1', {}, GAME_NAME),
        el(
          'p',
          {},
          quotes(
            "The game can't draw its picture, because the browser didn't give it the graphics card (WebGL 2). Closing other tabs or starting the browser again often helps.",
          ),
        ),
        button('Try again', () => location.reload(), { class: 'main', id: 'again' }),
      ),
    );
    throw e;
  }
}
const app = begin(),
  q = new URLSearchParams(location.search);
(window as unknown as { __bn: unknown }).__bn = { app };
phone(app);
// something nobody thought of: say so, and offer the way back to the last thing that was kept
let fell = false;
const oops = (e: unknown) => {
  console.error(e);
  if (fell || app.manual) return;
  fell = true;
  rescue();
};
/** In a battle whatever was going on has stopped for good, so there is no going on from here: only back to what was kept, or out of this battle if that is what doesn't work. */
function rescue() {
  const c = (window as unknown as { __bn: { game?: Campaign } }).__bn.game,
    g = c?.g,
    id = g?.battle?.id ?? c?.fight?.b.id,
    veil = show(app.ui, el('div', 'veil top'));
  const leave = (next: boolean) => () => {
    g!.next = next ? { id: id!, part: 'before', picked: g!.picked ?? null } : undefined;
    g!.battle = g!.round = g!.before = g!.defeat = undefined;
    if (keep(g!)) location.reload();
    else if (unsaved()) stuck(); // (opened again, the game would only be where it was)
  };
  // (whatever comes of it, this page says how it stands afterwards)
  const stuck = () => void unkeptThere().then(fill),
    fill = () =>
      veil.replaceChildren(
        el(
          'div',
          'ask',
          el(
            'p',
            {},
            quotes(
              unsaved()
                ? "Something went wrong, and your game isn't saved, because this browser won't let it be. If you load it again, everything since the last save is lost."
                : 'Something went wrong. Your game is safe: it was saved a moment ago.',
            ),
          ),
          el(
            'div',
            'keys col',
            button('Load it again', () => location.reload(), { class: 'main', id: 'reload' }),
            unsaved() ? button('Try to save it, or copy it', stuck, { id: 'unkept' }) : null,
            ...(g && id
              ? [button('Start the battle over', leave(true), { id: 'over' }), g.done.length ? button('Back to the map', leave(false), { id: 'tomap' }) : null]
              : [
                  button(
                    'Go on',
                    () => {
                      fell = false;
                      veil.remove();
                    },
                    { id: 'no' },
                  ),
                ]),
          ),
        ),
      );
  fill();
}
keeping(app);
window.addEventListener('error', (e) => oops(e.error ?? e.message));
window.addEventListener('unhandledrejection', (e) => oops(e.reason));
await Promise.all([document.fonts.load('600 20px "Grenze Gotisch"'), document.fonts.load('700 15px "Alegreya Sans"')]);
if ((window as unknown as { __manual?: boolean }).__manual) app.manual = true;
// (the first game's story in the place of this one's own, for the checks that came along; none of it is in the page that people get)
if (import.meta.env.DEV && import.meta.env.VITE_FIRST) await import('../tests/first/install.ts');
if (q.has('map')) await bench();
else if (import.meta.env.DEV && import.meta.env.VITE_FIRST && q.has('trials')) {
  const { Trials } = await import('../tests/first/page.ts'),
    t = new Trials(app);
  (window as unknown as { __bn: Record<string, unknown> }).__bn.game = t;
  void t.run();
} else {
  const c = new Campaign(app);
  (window as unknown as { __bn: Record<string, unknown> }).__bn.game = c;
  const at = q.get('done');
  if (at !== null) {
    const { trial } = await import('./game/trial.ts');
    void c.from(trial(at.split(',').filter(Boolean), q.get('next') ?? undefined));
  } else void c.run();
}
(window as unknown as { __bn: Record<string, unknown> }).__bn.ready = true;

/** one battle, fight or scene by itself, for looking at it: `?map=c3`, `&duel`, `&scene=p0a`, `&mid` */
async function bench() {
  const id = q.get('map') || FIRST.battle,
    co = { units: BATTLES[id]?.ask ? [] : Object.keys(CAST).map(hero), bonds: {}, ranks: {}, gold: 0, convoy: [], casual: false },
    b = start(id, co, null, 5);
  const f = new Fight(
    app,
    b,
    co,
    () => {},
    () => {},
  );
  (window as unknown as { __bn: Record<string, unknown> }).__bn.fight = f;
  if (q.has('duel')) {
    const { fight, forecast } = await import('./rules/battle.ts');
    const { duel } = await import('./game/duel.ts');
    (window as unknown as { __bn: Record<string, unknown> }).__bn.bout = async (x: string, y: string, g: string, w?: string, seed?: number, force?: string) => {
      const who = (n: string) => b.units.find((u) => u.id === n || u.name === n) ?? (CAST[n] ? hero(n) : null) ?? b.units.find((u) => u.side !== 'player')!,
        A = who(x),
        D = who(y);
      if (seed) b.seed = seed;
      const W = w ? { id: w, uses: 9 } : A.items[0]!;
      if (w) A.items.unshift(W);
      D.x = 0;
      D.y = 0;
      A.x = 0;
      A.y = (await import('./rules/data.ts')).ITEMS[W.id]!.range![1];
      const a = structuredClone(A),
        d = structuredClone(D),
        odds = forecast(b, A, W, D);
      const told = fight(b, A, W, D),
        first = told.blows[0]!;
      if (force) {
        first.hit = force !== 'miss';
        first.crit = force === 'crit';
        first.dmg = force === 'miss' ? 0 : Math.max(first.dmg, 6) * (force === 'crit' ? 3 : 1);
        first.hpD = force === 'miss' ? told.hpD0 : force === 'kill' ? 0 : Math.max(1, told.hpD0 - first.dmg);
        told.blows.length = 1;
        told.dead = force === 'kill' ? [D.id as never] : [];
      }
      void duel(app, f, { a, d, f: told, odds, ground: [g, g] });
    };
    app.stage.fade = 0;
  } else if (q.has('scene')) {
    const { talk } = await import('./game/talk.ts');
    void talk(app, q.get('scene')!);
  } else void f.run(!q.has('mid'));
}
