/** Numbers and lists as somebody would say them. Imports nothing, so that anybody can use it. */
export const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** one thing, both of two, or all of several: "A", "A and B", "A, B and C" */
export const list = (a: string[]): string => (a.length < 2 ? (a[0] ?? '') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
