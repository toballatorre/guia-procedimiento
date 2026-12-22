/**
 * R7: the nurse's "Necesita ayuda" list.
 * A patient is listed when surgery is less than 24 hours away (and has not started)
 * and at least one critical step is not marked, even if that step's time has not come yet.
 */
import type { TZDate } from '@date-fns/tz';
import type { NursePatient, Procedure, ProcedureStep } from './types';
import { hoursBetween, parseLocalDateTime } from './time';

export const HELP_WINDOW_HOURS = 24;

export interface HelpAlert {
  paciente_id: string;
  procedure: Procedure;
  start: TZDate;
  /** Hours left until surgery. */
  hoursLeft: number;
  missingCriticalSteps: ProcedureStep[];
}

export function findProcedure(procedures: readonly Procedure[], procedureId: string): Procedure {
  const procedure = procedures.find((p) => p.procedimiento_id === procedureId);
  if (!procedure) {
    throw new Error(`Procedure ${procedureId} not found in procedimientos.json.`);
  }
  return procedure;
}

/** Sorted by urgency: fewest hours left first. */
export function getPatientsNeedingHelp(
  patients: readonly NursePatient[],
  procedures: readonly Procedure[],
  now: Date,
): HelpAlert[] {
  const alerts: HelpAlert[] = [];

  for (const patient of patients) {
    const start = parseLocalDateTime(patient.inicio);
    const hoursLeft = hoursBetween(now, start);
    if (hoursLeft <= 0 || hoursLeft >= HELP_WINDOW_HOURS) continue;

    const procedure = findProcedure(procedures, patient.procedimiento_id);
    const done = new Set(patient.pasos_marcados);
    const missingCriticalSteps = procedure.pasos.filter((step) => step.critico && !done.has(step.paso_id));
    if (missingCriticalSteps.length === 0) continue;

    alerts.push({ paciente_id: patient.paciente_id, procedure, start, hoursLeft, missingCriticalSteps });
  }

  return alerts.sort((a, b) => a.hoursLeft - b.hoursLeft);
}
