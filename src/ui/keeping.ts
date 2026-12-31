/** What the player is told about saving: that the game couldn't be kept, that another window has gone on with it, and what can be done about either. */
import type { App } from '../game/app.ts';
import { elsewhere, insist, keep, left, onClash, onTrouble, retry, unsaved, type Game } from '../game/save.ts';
import { keepSaid } from '../game/said.ts';
import { sign } from '../art/icons.ts';
import { sfx } from '../audio/sfx.ts';
import { button, el, hide, quotes, show } from './dom.ts';
import { sendOut } from './transfer.ts';

let app: App,
  mark: HTMLElement | null = null,
  /** closes the page about it that is open */ done: ((ok: boolean) => void) | null = null,
  /** the question about another window, as long as it stands */ asked: Promise<void> | null = null,
  quiet = false;

/** a question of its own above everything else */
function question(text: string, ...keys: HTMLElement[]) {
  const note = el('p', 'dim'),
    veil = show(app.ui, el('div', 'veil top saving', el('div', 'ask', el('p', {}, quotes(text)), note, el('div', 'keys col', ...keys))));
  note.hidden = true;
  return {
    veil,
    say: (t: string) => {
      sfx('warn');
      note.hidden = false;
      note.textContent = quotes(t);
    },
  };
}
const copyKey = () => button('Copy this game as text', () => void (unsaved() && sendOut(app, unsaved()!)), { id: 'copygame' });

/** The game isn't kept. `leave` = somebody is about to leave it: true if they may. */
function trouble(leave: boolean, /** instead of going on: something has gone wrong, and this only leads back there */ stuck = false): Promise<boolean> {
  done?.(false); // (never two of them: only the newest would close)
  return new Promise((r) => {
    const end = (ok: boolean) => {
      done = null;
      hide(q.veil);
      r(ok);
    };
    const again = button(
      'Try again',
      () => {
        if (!retry() && !asked) q.say("It still can't be saved.");
      },
      { class: 'main', id: 'tryagain' },
    );
    const q = leave
      ? question(
          "Your game isn't saved, because this browser won't let it be. If you leave now, everything since the last save is lost.",
          again,
          copyKey(),
          button(
            'Leave anyway',
            () => {
              end(true);
            },
            { id: 'anyway' },
          ),
          button('Stay', () => end(false), { id: 'no', sound: 'back' }),
        )
      : question(
          stuck
            ? "This browser won't let the game save. Perhaps there is no room left on this device. Until it can be saved, loading it again loses everything since the last save."
            : "This browser won't let the game save. Perhaps there is no room left on this device. You can go on playing, but until it can be saved, closing the game loses everything since the last save.",
          again,
          copyKey(),
          button(stuck ? 'Back' : 'Go on', () => end(false), { id: 'no', sound: 'back' }),
        );
    done = end;
  });
}
/** the same page, asked for */
export const unkept = () => {
  if (!done) void trouble(false);
};
/** and from the page that comes after an error */
export const unkeptThere = () => trouble(false, true);
/** in a menu: whether the game is saved. It is put right by itself when that changes. */
export const savedLine = () =>
  unsaved()
    ? el(
        'div',
        'saved not',
        el('p', {}, el('b', {}, quotes("Your game isn't saved.")), quotes(" This browser won't let it be.")),
        button('What can I do?', unkept, { id: 'unsaved-why' }),
      )
    : el(
        'div',
        'saved',
        sign('save'),
        el('p', {}, el('b', {}, 'Your game is saved.'), ' It saves by itself after everything you do, also in the middle of a battle.'),
      );
function paint() {
  const bad = !!unsaved();
  if (bad && !mark) mark = show(app.ui, button('Not saved', unkept, { class: 'unsaved', id: 'unsaved' }));
  else if (!bad && mark) {
    mark.remove();
    mark = null;
  }
  for (const e of document.querySelectorAll('.saved')) e.replaceWith(savedLine());
}
/** Whoever leaves a game goes through here: only what is kept may be left without a word. */
export async function leaving(g: Game): Promise<boolean> {
  const ok = await asks(g);
  if (ok) left();
  return ok;
}
async function asks(g: Game): Promise<boolean> {
  quiet = true;
  const ok = keep(g);
  quiet = false;
  if (ok) return true;
  if (asked) {
    await asked;
    return asks(g);
  }
  return trouble(true);
}
/** an older game in this window must not be written over a newer one from another; nothing but one of the two answers closes this, or Back would choose */
function clash() {
  asked ??= new Promise((r) => {
    const q = question(
      'This game was changed in another window. Load that one, or go on with the game in this window? If you go on here, the other one is set aside, and you can bring it back under "Load a game".',
      button('Load that one', () => location.reload(), { class: 'main', id: 'theirs' }),
      button(
        'Go on here',
        () => {
          if (!insist()) return q.say('There is no room on this device to set the other game aside, so nothing was replaced.');
          asked = null;
          hide(q.veil);
          r();
        },
        { id: 'mine' },
      ),
      copyKey(),
    );
  });
}
export function keeping(a: App) {
  app = a;
  window.addEventListener('storage', elsewhere);
  onClash(() => {
    clash();
    paint();
  });
  onTrouble((bad) => {
    paint();
    if (!bad) {
      done?.(true);
      keepSaid();
    } else if (!quiet) unkept();
  });
}
