/** Copying a game out of this device, and bringing one in. */
import type { App } from '../game/app.ts';
import type { Game } from '../game/save.ts';
import { GAME_NAME } from '../name.ts';
import { elder, pack, unpack } from '../game/transfer.ts';
import { sfx } from '../audio/sfx.ts';
import { button, el } from './dom.ts';
import { sheet } from './pages.ts';

export const sendOut = async (app: App, g: Game) =>
  give(
    app,
    await pack(g),
    'Copy the text or save it as a file. On the other device, open the game, tap \u201cLoad a game\u201d and then \u201cBring in a game\u201d.',
  );
/** a game that can't be read, just as it is kept */
export const sendRaw = (app: App, text: string) =>
  give(app, text, "This game can't be read, but nothing of it has been thrown away. Save it as a file, and it may be possible to repair it.");
function give(app: App, text: string, how: string) {
  const box = el('textarea', { readonly: true, 'aria-label': 'The game as text' }),
    note = el('p', 'dim', '\u00a0');
  box.value = text;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      sfx('join');
      note.textContent = 'Copied.';
    } catch {
      box.focus();
      box.select();
      note.textContent = 'Press and hold the text to copy it.';
    }
  };
  const save = () => {
    const a = el('a', { download: `${GAME_NAME.toLowerCase().replaceAll(' ', '-')}.txt` });
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
    note.textContent = 'Saved with your downloads.';
  };
  sheet(app, 'Copy this game', el('div', 'carry', el('p', {}, how), box, note), () => {}, {
    top: true,
    foot: [button('Save as a file', save, { id: 'tofile' }), button('Copy the text', () => void copy(), { class: 'main', id: 'copy' })],
  });
}
export function bringIn(app: App, got: (g: Game) => void) {
  const box = el('textarea', { 'aria-label': 'The text of the game', placeholder: 'Paste the text here' }),
    note = el('p', 'dim', '\u00a0'),
    file = el('input', { type: 'file', accept: '.txt,text/plain', hidden: true });
  const take = async (s: string) => {
    const g = await unpack(s);
    if (g) {
      page.close();
      got(g);
      return;
    }
    sfx('warn');
    note.textContent = elder(s)
      ? 'That is a game of the first Banneret. It can only be opened there.'
      : 'That isn\u2019t a whole game. Make sure that all of the text was copied.';
  };
  file.addEventListener('change', () => {
    const f = file.files?.[0];
    file.value = '';
    if (f) void f.text().then(take);
  });
  const page = sheet(
    app,
    'Bring in a game',
    el('div', 'carry', el('p', {}, 'Paste the text from the other device, or choose the file you saved there.'), box, note, file),
    () => {},
    {
      foot: [
        button('Choose a file', () => file.click(), { id: 'fromfile' }),
        button('Use this text', () => void take(box.value), { class: 'main', id: 'use' }),
      ],
    },
  );
}
