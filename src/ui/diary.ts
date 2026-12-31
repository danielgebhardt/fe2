/** The battle diary: how every battle went, to look at and to copy. */
import type { App } from '../game/app.ts';
import type { Entry, Game } from '../game/save.ts';
import { BATTLES } from '../story/battles.ts';
import { CAST } from '../story/cast.ts';
import { sfx } from '../audio/sfx.ts';
import { button, el, quotes } from './dom.ts';
import { sheet } from './pages.ts';

const name = (id: string) => CAST[id]?.name ?? id,
  times = (n: number) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
/** a battle in a few plain lines */
export function lines(e: Entry): string[] {
  const d = BATTLES[e.id]!;
  return [
    `${e.turns} turns, ${e.went.length} people, level ${e.level} on average`,
    e.fell.length ? `Down at the end: ${e.fell.map(name).join(', ')}` : 'Nobody down at the end',
    ...(e.most ? [`${name(e.most[0])} brought down the most: ${e.most[1]}`] : []),
    ...(e.back || e.anew
      ? [
          [e.back ? `Went back a turn ${times(e.back)}` : '', e.anew ? `${e.back ? 'started' : 'Started'} over ${times(e.anew)}` : '']
            .filter(Boolean)
            .join(', '),
        ]
      : []),
    ...(d.blunt ? ['With blunted weapons'] : []),
  ];
}
/** the whole diary, without the name of any battle: whoever reads it elsewhere learns nothing of the story */
export const asText = (g: Game): string =>
  [
    `Battle diary, ${g.co.casual ? 'Casual' : 'Classic'}, ${Math.floor(g.seconds / 3600)}:${String(Math.floor(g.seconds / 60) % 60).padStart(2, '0')} played`,
    ...g.diary.map((e) => `${BATTLES[e.id]!.no}: ${lines(e).join('; ')}`),
  ].join('\n');
export function diaryPage(app: App, g: Game) {
  const note = el('p', 'dim', '\u00a0');
  sheet(
    app,
    'Battle diary',
    el(
      'div',
      'diary',
      ...(g.diary.length
        ? [...g.diary].reverse().map((e) => {
            const d = BATTLES[e.id]!;
            return el('div', 'day', el('b', {}, quotes(`${d.no}: ${d.name}`)), ...lines(e).map((t) => el('span', {}, quotes(t))));
          })
        : [el('p', 'dim', 'No battle has been won yet.')]),
      note,
    ),
    () => {},
    {
      foot: g.diary.length
        ? [
            button(
              'Copy it as text',
              () =>
                void navigator.clipboard.writeText(asText(g)).then(
                  () => {
                    sfx('join');
                    note.textContent = 'Copied. You can paste it into a message.';
                  },
                  () => (note.textContent = "This device doesn't let the game copy anything."),
                ),
              { class: 'main', id: 'copydiary' },
            ),
          ]
        : [],
    },
  );
}
