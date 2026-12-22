/**
 * Steps each patient marked as done (HU3).
 * Starts from `pasos_marcados` in the data and saves every change under `doneSteps:<code>`.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { DemoPatient } from '../domain';
import { getBrowserStorage, isStringArray, readJson, writeJson, type KeyValueStorage } from './storage';

export const doneStepsKey = (code: string) => `doneSteps:${code}`;

interface DoneSteps {
  getDoneStepIds: (patient: DemoPatient) => readonly string[];
  markDone: (patient: DemoPatient, stepId: string) => void;
  unmarkDone: (patient: DemoPatient, stepId: string) => void;
}

const DoneStepsContext = createContext<DoneSteps | null>(null);

interface DoneStepsProviderProps {
  children: ReactNode;
  /** For tests. Defaults to localStorage. */
  storage?: KeyValueStorage | null;
}

export function DoneStepsProvider({ children, storage = getBrowserStorage() }: DoneStepsProviderProps) {
  // Only patients whose marks changed in this session (or were loaded) live here.
  const [byCode, setByCode] = useState<Record<string, readonly string[]>>({});

  const getDoneStepIds = useCallback(
    (patient: DemoPatient) =>
      byCode[patient.codigo_cirugia] ??
      readJson(storage, doneStepsKey(patient.codigo_cirugia), isStringArray) ??
      patient.pasos_marcados,
    [byCode, storage],
  );

  const update = useCallback(
    (patient: DemoPatient, change: (ids: readonly string[]) => readonly string[]) => {
      const code = patient.codigo_cirugia;
      setByCode((previous) => {
        const current = previous[code] ?? readJson(storage, doneStepsKey(code), isStringArray) ?? patient.pasos_marcados;
        const next = change(current);
        writeJson(storage, doneStepsKey(code), next);
        return { ...previous, [code]: next };
      });
    },
    [storage],
  );

  const markDone = useCallback(
    (patient: DemoPatient, stepId: string) => update(patient, (ids) => (ids.includes(stepId) ? ids : [...ids, stepId])),
    [update],
  );

  const unmarkDone = useCallback(
    (patient: DemoPatient, stepId: string) => update(patient, (ids) => ids.filter((id) => id !== stepId)),
    [update],
  );

  const value = useMemo(() => ({ getDoneStepIds, markDone, unmarkDone }), [getDoneStepIds, markDone, unmarkDone]);
  return <DoneStepsContext.Provider value={value}>{children}</DoneStepsContext.Provider>;
}

export function useDoneSteps(): DoneSteps {
  const context = useContext(DoneStepsContext);
  if (!context) throw new Error('useDoneSteps must be used inside <DoneStepsProvider>.');
  return context;
}
