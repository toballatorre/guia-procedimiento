/**
 * R3: when the surgery date changes, which steps changed and how.
 */
import type { TZDate } from '@date-fns/tz';
import type { Procedure } from './types';
import { addElapsedHours, parseLocalDateTime } from './time';

export interface StepChange {
  paso_id: string;
  titulo: string;
  before: TZDate;
  after: TZDate;
}

/**
 * Compares the schedule for the previous start with the one for the new start.
 * A step changed when its instant differs. Returned in order of the new time.
 */
export function compareSchedules(procedure: Procedure, previousStart: string, newStart: string): StepChange[] {
  const before = parseLocalDateTime(previousStart);
  const after = parseLocalDateTime(newStart);

  return procedure.pasos
    .map((step) => ({
      paso_id: step.paso_id,
      titulo: step.titulo,
      before: addElapsedHours(before, step.desfase_horas),
      after: addElapsedHours(after, step.desfase_horas),
    }))
    .filter((change) => change.before.getTime() !== change.after.getTime())
    .sort((a, b) => a.after.getTime() - b.after.getTime());
}
