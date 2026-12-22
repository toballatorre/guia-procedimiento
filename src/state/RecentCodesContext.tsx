/**
 * Surgery codes opened on this device, most recent first, so the person (or a companion who
 * follows more than one surgery) can open them again without typing. Saved under `recentCodes`.
 * Only codes are kept: they are fictional, and the list can be cleared item by item.
 */
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { getBrowserStorage, isStringArray, readJson, writeJson, type KeyValueStorage } from './storage';

export const RECENT_CODES_KEY = 'recentCodes';
export const MAX_RECENT_CODES = 5;

interface RecentCodes {
  codes: readonly string[];
  addCode: (code: string) => void;
  removeCode: (code: string) => void;
}

const RecentCodesContext = createContext<RecentCodes | null>(null);

interface RecentCodesProviderProps {
  children: ReactNode;
  storage?: KeyValueStorage | null;
}

export function RecentCodesProvider({ children, storage = getBrowserStorage() }: RecentCodesProviderProps) {
  const [codes, setCodes] = useState<readonly string[]>(() => readJson(storage, RECENT_CODES_KEY, isStringArray) ?? []);

  const save = useCallback(
    (change: (current: readonly string[]) => readonly string[]) =>
      setCodes((current) => {
        const next = change(current);
        if (next === current) return current;
        writeJson(storage, RECENT_CODES_KEY, next);
        return next;
      }),
    [storage],
  );

  const addCode = useCallback(
    (code: string) =>
      save((current) => (current[0] === code ? current : [code, ...current.filter((c) => c !== code)].slice(0, MAX_RECENT_CODES))),
    [save],
  );

  const removeCode = useCallback((code: string) => save((current) => current.filter((c) => c !== code)), [save]);

  const value = useMemo(() => ({ codes, addCode, removeCode }), [codes, addCode, removeCode]);
  return <RecentCodesContext.Provider value={value}>{children}</RecentCodesContext.Provider>;
}

export function useRecentCodes(): RecentCodes {
  const context = useContext(RecentCodesContext);
  if (!context) throw new Error('useRecentCodes must be used inside <RecentCodesProvider>.');
  return context;
}
