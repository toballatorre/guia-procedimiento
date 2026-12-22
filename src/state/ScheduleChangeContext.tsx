/**
 * Whether the simulated date change (cambios_simulados.json) is applied for a patient (R3, HU5).
 * Saved under `scheduleChange:<code>` so the notice is still there when the app is reopened.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { DemoPatient } from '../domain';
import { getBrowserStorage, readJson, removeKey, writeJson, type KeyValueStorage } from './storage';

export const scheduleChangeKey = (code: string) => `scheduleChange:${code}`;

const isTrue = (value: unknown): value is true => value === true;

interface ScheduleChangeState {
  isChangeApplied: (patient: DemoPatient) => boolean;
  applyChange: (patient: DemoPatient) => void;
  revertChange: (patient: DemoPatient) => void;
}

const ScheduleChangeContext = createContext<ScheduleChangeState | null>(null);

interface ScheduleChangeProviderProps {
  children: ReactNode;
  storage?: KeyValueStorage | null;
}

export function ScheduleChangeProvider({ children, storage = getBrowserStorage() }: ScheduleChangeProviderProps) {
  const [applied, setApplied] = useState<Record<string, boolean>>({});

  const isChangeApplied = useCallback(
    (patient: DemoPatient) =>
      applied[patient.codigo_cirugia] ?? readJson(storage, scheduleChangeKey(patient.codigo_cirugia), isTrue) ?? false,
    [applied, storage],
  );

  const applyChange = useCallback(
    (patient: DemoPatient) => {
      writeJson(storage, scheduleChangeKey(patient.codigo_cirugia), true);
      setApplied((previous) => ({ ...previous, [patient.codigo_cirugia]: true }));
    },
    [storage],
  );

  const revertChange = useCallback(
    (patient: DemoPatient) => {
      removeKey(storage, scheduleChangeKey(patient.codigo_cirugia));
      setApplied((previous) => ({ ...previous, [patient.codigo_cirugia]: false }));
    },
    [storage],
  );

  const value = useMemo(() => ({ isChangeApplied, applyChange, revertChange }), [isChangeApplied, applyChange, revertChange]);
  return <ScheduleChangeContext.Provider value={value}>{children}</ScheduleChangeContext.Provider>;
}

export function useScheduleChange(): ScheduleChangeState {
  const context = useContext(ScheduleChangeContext);
  if (!context) throw new Error('useScheduleChange must be used inside <ScheduleChangeProvider>.');
  return context;
}
