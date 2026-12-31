/** The faces of a hunting dog and of a goose, for the cards. */
import type { Ramp } from '../../gfx/palette.ts';
import { brush, oval, Pen, shape } from './pen.ts';

export function houndFace(coat: Ramp, pale: Ramp, collar: Ramp): HTMLCanvasElement {
  const p = new Pen(),
    ear = (s: 1 | -1) => {
      const x = (v: number) => 80 + s * v;
      p.form(shape(`${x(15)},47 ${x(30)},46 ${x(39)},62 ${x(40)},84 ${x(33)},96 ${x(26)},88 ${x(24)},70`), coat, { t: 2, sh: [2, 3] });
      p.line(
        brush([[x(29), 56] as [number, number], [x(33), 70], [x(32), 86]], (t) => 0.9 * Math.sin(t * 3)),
        coat,
        1,
        0.5,
      );
    };
  // shoulders, neck, collar
  p.form(shape('28,160! 34,132 52,116 80,110 108,116 126,132 132,160!'), coat, { t: 3, sh: [6, 4], li: [3, 4] });
  p.form(shape('66,112 80,108 94,112 98,140 90,160! 70,160! 62,140'), pale, { t: 3, sh: [4, 2] });
  p.form(shape('55,104! 80,114 105,104! 107,116! 80,127 53,116!'), collar, { t: 3, sh: [2, 3], li: [1, 2] });
  p.form(oval(80, 125, 4.6, 5), 'gold', { t: 3, sh: [1.5, 1.5], li: [1, 1] });
  // skull
  p.form(shape('80,38 97,41 108,54 107,72 100,88 90,102 80,105 70,102 60,88 53,72 52,54 63,41'), coat, { t: 3, sh: [4, 4], li: [3, 3] });
  p.fill(shape('80,42 84,54 85,68 80,72 75,68 76,54'), pale, 3);
  // muzzle
  p.form(shape('80,66 90,70 96,82 95,95 87,103 80,105 73,103 65,95 64,82 70,70'), pale, { t: 4, sh: [3, 3], shade: 3 });
  p.form(shape('72,74 80,71 88,74 87,81 80,86 73,81'), 'black', { t: 2, sh: [2, 2], li: [2, 2], light: 4 });
  p.line(
    brush([[80, 86] as [number, number], [80, 92]], () => 0.6),
    'black',
    1,
    0.9,
  );
  p.line(
    brush([[68, 94] as [number, number], [74, 97], [80, 92], [86, 97], [92, 94]], () => 0.5),
    'black',
    1,
    0.9,
  );
  for (const s of [-1, 1]) {
    for (const [x, y] of [
      [9, 88],
      [12, 91],
      [8, 92],
    ] as const)
      p.fill(oval(80 + s * x, y, 0.7, 0.7), 'black', 2);
    // eyes under heavy brows
    p.fill(oval(80 + s * 14.5, 65, 5, 4.4), 'black', 0);
    p.fill(oval(80 + s * 14.2, 65, 3.6, 3.6), 'gold', 2);
    p.fill(oval(80 + s * 14, 65, 2.1, 2.4), 'black', 0);
    p.fill(oval(80 + s * 14 - 1.2, 63.6, 1, 1), 'white', 5);
    p.line(
      brush([[80 + s * 8, 61] as [number, number], [80 + s * 14, 58.5], [80 + s * 21, 62]], (t) => 1.2 * Math.sin(t * 3)),
      coat,
      1,
      0.9,
    );
  }
  ear(-1);
  ear(1);
  return p.done();
}

/** seen a little from the side, as she looks at somebody who has come too near */
export function gooseFace(coat: Ramp, gray: Ramp): HTMLCanvasElement {
  const p = new Pen();
  // breast and folded wing
  p.form(shape('18,160! 22,132 42,116 70,112 104,118 122,136 128,160!'), coat, { t: 3, sh: [6, 5], li: [3, 4] });
  p.form(shape('14,160! 18,138 34,124 52,130 60,146 60,160!'), gray, { t: 3, sh: [4, 4], li: [2, 3] });
  // the neck, straight up
  p.form(shape('58,120 62,98 62,78 60,62 78,52 94,62 93,82 96,102 104,124 82,130'), coat, { t: 3, sh: [6, 2], li: [3, 2] });
  // the head
  p.form(shape('76,30 92,32 102,44 102,58 94,68 80,72 66,68 58,56 60,40'), coat, { t: 3, sh: [4, 5], li: [3, 3] });
  // the beak, half open
  p.form(shape('96,60 112,64 126,70 130,74 122,76 108,74 95,70'), 'orange', { t: 3, sh: [1, 2], shade: 1 });
  p.form(shape('96,42 110,46 126,54 136,62! 128,65 112,63 95,64 92,53'), 'orange', { t: 3, sh: [2, 3], li: [2, 2], light: 4 });
  p.fill(oval(112, 52, 2, 1.1), 'black', 1);
  // an eye that has seen you, and a brow that doesn't approve
  p.fill(oval(85, 48, 5.2, 5), 'orange', 2);
  p.fill(oval(85.4, 48, 4, 4), 'black', 0);
  p.fill(oval(84, 46.4, 1.2, 1.2), 'white', 5);
  p.line(
    brush([[73, 40] as [number, number], [82, 41], [92, 46]], (t) => 1.6 * Math.sin(t * 3)),
    gray,
    1,
    0.9,
  );
  return p.done();
}

/** a crate of books, as it waits to be carried out */
export function crateFace(): HTMLCanvasElement {
  const p = new Pen();
  // the books on top
  p.form(shape('40,52! 58,48! 60,72! 42,74!'), 'crimson', { t: 3, sh: [3, 2] });
  p.form(shape('58,42! 78,40! 79,72! 60,72!'), 'navy', { t: 3, sh: [3, 2] });
  p.form(shape('79,50! 98,46! 100,72! 80,72!'), 'green', { t: 3, sh: [3, 2] });
  p.form(shape('99,54! 116,56! 114,74! 100,72!'), 'gold', { t: 3, sh: [3, 2] });
  // the box: boards, battens, a rope
  p.form(shape('26,72! 134,72! 130,150! 30,150!'), 'wood', { t: 3, sh: [6, 4], li: [2, 3] });
  for (const y of [90, 110, 130]) p.fill(shape(`28,${y}! 132,${y}! 132,${y + 1.4}! 28,${y + 1.4}!`), 'wood', 1);
  for (const x of [28, 118]) p.form(shape(`${x},70! ${x + 14},70! ${x + 13},152! ${x + 1},152!`), 'timber', { t: 3, sh: [3, 2] });
  p.form(shape('74,68! 86,68! 85,152! 75,152!'), 'linen', { t: 3, sh: [2, 2] });
  p.form(shape('66,98 80,92 94,98 90,110 80,106 70,110'), 'linen', { t: 3, sh: [2, 2] });
  return p.done();
}
