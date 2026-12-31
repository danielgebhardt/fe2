/** A game as a piece of text, to take it to another device: packed, so that it fits into a message. */
import { ELDER, MARK } from '../name.ts';
import { repair, type Game } from './save.ts';

/** a game of the first Banneret: other people, other places */
export const elder = (text: string) => text.replace(/\s+/g, '').includes(ELDER);
const through = async (bytes: Uint8Array<ArrayBuffer>, by: CompressionStream | DecompressionStream) =>
  new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(by)).arrayBuffer());
export async function pack(g: Game): Promise<string> {
  let s = '';
  for (const b of await through(new TextEncoder().encode(JSON.stringify(g)), new CompressionStream('deflate-raw'))) s += String.fromCharCode(b);
  return `${MARK}${btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')}~`;
}
/** the game in a text, or null if there is none; line breaks and words that a messenger put around it don't matter */
export async function unpack(text: string): Promise<Game | null> {
  const code = text
    .replace(/\s+/g, '')
    .split(MARK)[1]
    ?.match(/^([\w-]+)~/)?.[1];
  if (!code) return null;
  try {
    const raw = Uint8Array.from(atob(code.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0));
    return repair(JSON.parse(new TextDecoder().decode(await through(raw, new DecompressionStream('deflate-raw')))), 1);
  } catch {
    return null;
  }
}
