/**
 * Whether the simulated date change (cambios_simulados.json) is applied for a patient (R3, HU5).
 * Saved under `scheduleChange:<code>` so the notice is still there when the app is reopened.
 * The steps unmarked by the change (decision D12) are saved under `redoSteps:<code>`, to tell the
 * person why and to mark them again if the change is reverted in the demo.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { DemoPatient } from '../domain';
import { getBrowserStorage, isStringArray, readJson, removeKey, writeJson, type KeyValueStorage } from './storage';

export const scheduleChangeKey = (code: string) => `scheduleChange:${code}`;
export const redoStepsKey = (code: string) => `redoSteps:${code}`;

const NO_STEPS: readonly string[] = [];

const isTrue = (value: unknown): value is true => value === true;

interface ScheduleChangeState {
  isChangeApplied: (patient: DemoPatient) => boolean;
  /** Steps the change unmarked because their new time has not arrived (D12). */
  getRedoStepIds: (patient: DemoPatient) => readonly string[];
  applyChange: (patient: DemoPatient, redoStepIds?: readonly string[]) => void;
  revertChange: (patient: DemoPatient) => void;
}

const ScheduleChangeContext = createContext<ScheduleChangeState | null>(null);

interface ScheduleChangeProviderProps {
  children: ReactNode;
  storage?: KeyValueStorage | null;
}

export function ScheduleChangeProvider({ children, storage = getBrowserStorage() }: ScheduleChangeProviderProps) {
  const [applied, setApplied] = useState<Record<string, boolean>>({});
  const [redo, setRedo] = useState<Record<string, readonly string[]>>({});

  const isChangeApplied = useCallback(
    (patient: DemoPatient) =>
      applied[patient.codigo_cirugia] ?? readJson(storage, scheduleChangeKey(patient.codigo_cirugia), isTrue) ?? false,
    [applied, storage],
  );

  const getRedoStepIds = useCallback(
    (patient: DemoPatient) =>
      redo[patient.codigo_cirugia] ?? readJson(storage, redoStepsKey(patient.codigo_cirugia), isStringArray) ?? NO_STEPS,
    [redo, storage],
  );

  const applyChange = useCallback(
    (patient: DemoPatient, redoStepIds: readonly string[] = NO_STEPS) => {
      const code = patient.codigo_cirugia;
      writeJson(storage, scheduleChangeKey(code), true);
      writeJson(storage, redoStepsKey(code), redoStepIds);
      setApplied((previous) => ({ ...previous, [code]: true }));
      setRedo((previous) => ({ ...previous, [code]: redoStepIds }));
    },
    [storage],
  );

  const revertChange = useCallback(
    (patient: DemoPatient) => {
      const code = patient.codigo_cirugia;
      removeKey(storage, scheduleChangeKey(code));
      removeKey(storage, redoStepsKey(code));
      setApplied((previous) => ({ ...previous, [code]: false }));
      setRedo((previous) => ({ ...previous, [code]: NO_STEPS }));
    },
    [storage],
  );

  const value = useMemo(
    () => ({ isChangeApplied, getRedoStepIds, applyChange, revertChange }),
    [isChangeApplied, getRedoStepIds, applyChange, revertChange],
  );
  return <ScheduleChangeContext.Provider value={value}>{children}</ScheduleChangeContext.Provider>;
}

export function useScheduleChange(): ScheduleChangeState {
  const context = useContext(ScheduleChangeContext);
  if (!context) throw new Error('useScheduleChange must be used inside <ScheduleChangeProvider>.');
  return context;
}
