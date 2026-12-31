/** The people who can fight for Tamsin: numbers, belongings and looks. */
import { type Kind, type Stats } from '../rules/data.ts';
import type { Carried } from '../rules/types.ts';
import type { Look } from '../figure/body.ts';
import type { Tool, ToolLook } from '../figure/parts.ts';

export type Hero = {
  id: string;
  name: string;
  full: string;
  cls: string;
  level: number;
  stats: Stats;
  grow: Stats;
  wexp: Partial<Record<Kind, number>>;
  items: Carried[];
  text: string;
  look: Look;
  lead?: boolean;
  /** the story needs them: whoever falls in Classic is too badly hurt to fight again, but lives */ plot?: boolean;
  /** last words, and what is said by whoever will be back */ dies?: string;
  hurts?: string;
  tool?: Partial<Record<Kind, [Tool, ToolLook]>>;
  /** what is different when they come back after a long time */ again?: Partial<Pick<Hero, 'cls' | 'level' | 'stats' | 'wexp' | 'items'>>;
};
export const CAST: Record<string, Hero> = {};
/** how fast two people grow close: C, B and A at these numbers */
export const BONDS: Record<string, [number, number, number]> = {};
