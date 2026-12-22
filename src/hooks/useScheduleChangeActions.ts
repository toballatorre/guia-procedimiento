/**
 * Applying and reverting the simulated date change, used by the patient screens and the demo panel.
 *
 * Decision D12: when the change is applied, a marked step whose new time has not arrived yet is
 * unmarked (for example, the fast now starts later), and the app says why. Reverting the change
 * marks those steps again, so the demo can be repeated.
 */
import { useCallback } from 'react';
import { getProcedure, getScheduleChange } from '../api';
import { compareSchedules, getStepsToRedo, type DemoPatient } from '../domain';
import { useClock } from '../state/ClockContext';
import { useDoneSteps } from '../state/DoneStepsContext';
import { useScheduleChange } from '../state/ScheduleChangeContext';

export function useScheduleChangeActions() {
  const { now } = useClock();
  const doneSteps = useDoneSteps();
  const scheduleChange = useScheduleChange();

  const applyChange = useCallback(
    (patient: DemoPatient) => {
      const change = getScheduleChange(patient.paciente_id);
      if (!change) return;
      const procedure = getProcedure(patient.procedimiento_id);
      const changes = compareSchedules(procedure, patient.inicio, change.nuevo_inicio);
      const redoStepIds = getStepsToRedo(changes, doneSteps.getDoneStepIds(patient), now);
      redoStepIds.forEach((stepId) => doneSteps.unmarkDone(patient, stepId));
      scheduleChange.applyChange(patient, redoStepIds);
    },
    [now, doneSteps, scheduleChange],
  );

  const revertChange = useCallback(
    (patient: DemoPatient) => {
      scheduleChange.getRedoStepIds(patient).forEach((stepId) => doneSteps.markDone(patient, stepId));
      scheduleChange.revertChange(patient);
    },
    [doneSteps, scheduleChange],
  );

  return { applyChange, revertChange };
}
