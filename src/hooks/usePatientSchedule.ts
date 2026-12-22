/**
 * Everything a patient screen needs, in one place:
 * procedure, effective start (with or without the simulated change), schedule, next step,
 * progress and the steps that changed.
 */
import { useMemo } from 'react';
import { getProcedure, getScheduleChange } from '../api';
import {
  buildSchedule,
  compareSchedules,
  getNextStep,
  getProgress,
  parseLocalDateTime,
  type DemoPatient,
  type Procedure,
  type Progress,
  type ScheduleChange,
  type ScheduledStep,
  type StepChange,
} from '../domain';
import type { TZDate } from '@date-fns/tz';
import { useClock } from '../state/ClockContext';
import { useDoneSteps } from '../state/DoneStepsContext';
import { useScheduleChange } from '../state/ScheduleChangeContext';
import { useScheduleChangeActions } from './useScheduleChangeActions';

export interface AppliedChange {
  change: ScheduleChange;
  stepChanges: StepChange[];
  /** Steps the change unmarked because their new time has not arrived (D12). */
  redoStepIds: readonly string[];
}

export interface PatientSchedule {
  procedure: Procedure;
  start: TZDate;
  schedule: ScheduledStep[];
  nextStep: ScheduledStep | null;
  progress: Progress;
  /** The simulated change available for this patient, applied or not. */
  availableChange: ScheduleChange | null;
  /** Present only when the change is applied. */
  appliedChange: AppliedChange | null;
  markDone: (stepId: string) => void;
  unmarkDone: (stepId: string) => void;
  applyChange: () => void;
  revertChange: () => void;
}

export function usePatientSchedule(patient: DemoPatient): PatientSchedule {
  const { now } = useClock();
  const doneSteps = useDoneSteps();
  const scheduleChange = useScheduleChange();
  const actions = useScheduleChangeActions();

  const procedure = getProcedure(patient.procedimiento_id);
  const availableChange = getScheduleChange(patient.paciente_id);
  const isApplied = availableChange !== null && scheduleChange.isChangeApplied(patient);
  const startText = isApplied ? availableChange.nuevo_inicio : patient.inicio;
  const doneStepIds = doneSteps.getDoneStepIds(patient);
  const redoStepIds = scheduleChange.getRedoStepIds(patient);

  return useMemo(() => {
    const schedule = buildSchedule(procedure, startText, doneStepIds, now);
    return {
      procedure,
      start: parseLocalDateTime(startText),
      schedule,
      nextStep: getNextStep(schedule),
      progress: getProgress(schedule),
      availableChange,
      appliedChange: isApplied
        ? {
            change: availableChange,
            stepChanges: compareSchedules(procedure, patient.inicio, availableChange.nuevo_inicio),
            redoStepIds,
          }
        : null,
      markDone: (stepId: string) => doneSteps.markDone(patient, stepId),
      unmarkDone: (stepId: string) => doneSteps.unmarkDone(patient, stepId),
      applyChange: () => actions.applyChange(patient),
      revertChange: () => actions.revertChange(patient),
    };
  }, [procedure, startText, doneStepIds, redoStepIds, now, availableChange, isApplied, patient, doneSteps, actions]);
}
