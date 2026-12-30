/** The browser every check plays in: the one that is there already, or else Playwright's own. */
import { existsSync } from 'node:fs';
import { chromium, type Page } from 'playwright';
const HERE = '/opt/pw-browsers/chromium',
  GRAPHICS = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
/** where the game is served: `npm run dev`, or another copy of it (`PORT=5220`) */
export const PORT = process.env.PORT ?? '5210',
  HOME = `http://localhost:${PORT}`;
/** a page may take this long to open or to answer: GitHub's machine draws everything without a graphics card */
const PATIENCE = 120000;
export const launch = async (...more: string[]) => {
  const b = await chromium.launch({ executablePath: existsSync(HERE) ? HERE : undefined, args: [...GRAPHICS, ...more] }),
    open = b.newContext.bind(b);
  b.newContext = async (options) => {
    const c = await open(options);
    c.setDefaultTimeout(PATIENCE);
    return c;
  };
  return b;
};
/**
 * Gives the page another size and waits until the game has laid itself out for it: the size and the layout (`wide`, set by `App.fit`) come one after the other, on a slow machine with time for a tap in between,
 * which then lands where a button has just been. (A page that is opened after it needs nothing but `setViewportSize`.)
 */
export const reshape = async (p: Page, width: number, height: number) => {
  await p.setViewportSize({ width, height });
  await p.waitForFunction(
    ([w, h]) => innerWidth === w && innerHeight === h && document.documentElement.classList.contains('wide') === innerWidth > innerHeight * 1.05,
    [width, height],
  );
};
