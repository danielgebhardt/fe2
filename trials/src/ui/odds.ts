/** how often a blow really lands, out of 100: two dice are averaged */
export function chance(hit: number): number {
  let n = 0;
  for (let i = 0; i < 100; i++) n += Math.max(0, Math.min(100, 2 * hit - i));
  return n / 100;
}
