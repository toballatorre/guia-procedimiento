/**
 * R1 and R2: schedule with exact times, next step and progress.
 */
import type { TZDate } from '@date-fns/tz';
import type { Procedure, Progress, ScheduledStep } from './types';
import { addElapsedHours, parseLocalDateTime } from './time';

/**
 * Computes the exact date and time of every step (R1).
 * Sorted by time; ties keep the JSON order (Array.prototype.sort is stable).
 */
export function buildSchedule(
  procedure: Procedure,
  start: string | TZDate,
  doneStepIds: readonly string[],
  now: Date,
): ScheduledStep[] {
  const startDate = typeof start === 'string' ? parseLocalDateTime(start) : start;
  const done = new Set(doneStepIds);

  return procedure.pasos
    .map((step) => {
      const at = addElapsedHours(startDate, step.desfase_horas);
      return {
        ...step,
        at,
        isDone: done.has(step.paso_id),
        isDue: now.getTime() >= at.getTime(),
      };
    })
    .sort((a, b) => a.at.getTime() - b.at.getTime());
}

/** First step not marked as done, in time order (R2). `null` when everything is done. */
export function getNextStep(schedule: readonly ScheduledStep[]): ScheduledStep | null {
  return schedule.find((step) => !step.isDone) ?? null;
}

/** How many steps are done out of the total (R2). */
export function getProgress(schedule: readonly ScheduledStep[]): Progress {
  return { done: schedule.filter((step) => step.isDone).length, total: schedule.length };
}
