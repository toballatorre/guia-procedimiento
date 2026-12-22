/**
 * Status of a step relative to `now`, in words the patient understands (decision 2 of the plan).
 * A "no hacer" step whose time has come is not late, it is in progress (fasting has started).
 */
import type { ScheduledStep } from './types';

export type StepStatus = 'done' | 'in-progress' | 'late' | 'upcoming';

export function getStepStatus(step: ScheduledStep): StepStatus {
  if (step.isDone) return 'done';
  if (!step.isDue) return 'upcoming';
  return step.tipo === 'no hacer' ? 'in-progress' : 'late';
}
