import { PART_ONE_SCENES } from './scenes1.ts';
/**
 * Every scene of the story (SPOILERS), as small plays; the words are explained in game/talk.ts.
 * Lines of somebody who has fallen for good are left out by themselves, and in the middle of a battle those of everybody who isn't standing on the field.
 * `if magnus` ... `else` ... `fi` holds what only makes sense when they are along; `hob|edda: text` is said by the first of them who is there.
 * Whoever may be missing speaks and is spoken to only inside such an `if` (`tests/cast.test.ts`).
 */
export const SCENES: Record<string, string> = { ...PART_ONE_SCENES };
/** what somebody who is found (`meet`) says, and somebody who wakes up (`wake`) */
export const FOUND: Record<string, string> = {};
export const WOKEN: Record<string, string> = {};
