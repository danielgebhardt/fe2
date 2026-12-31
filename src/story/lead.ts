/** Who leads the company that is being played: every text outside of the scenes that names them asks here. */
import { CAST } from './cast.ts';
import { FIRST } from './route.ts';
import { company } from './script.ts';

export const leadId = (): string =>
  Object.values(CAST).find((h) => h.lead && company.here.has(h.id))?.id ??
  FIRST.units.find((id) => CAST[id]?.lead) ??
  Object.values(CAST).find((h) => h.lead)?.id ??
  '';
export const leadName = (): string => CAST[leadId()]?.name ?? 'the leader';
