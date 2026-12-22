/**
 * Injectable clock (decisions T2 and T12).
 * Order: `?ahora=` in the URL → time saved for this tab → default demo time. "Usar hora real" switches to the system clock.
 * The default demo time is the reference time that comes with the nurse list in pacientes_demo.json.
 * The choice is saved in sessionStorage, so typing another URL or reloading keeps it while the tab is open
 * (a new tab starts again at the demo time, which keeps CA7 reproducible).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getNurseList } from '../api';
import { parseLocalDateTime, toLocalDateTimeString } from '../domain';
import { getSessionStorage, readJson, writeJson, type KeyValueStorage } from './storage';

export const DEFAULT_DEMO_NOW = getNurseList().ahora;
const REAL_TIME_TICK_MS = 30_000;
export const CLOCK_STORAGE_KEY = 'demoNow';
const REAL_TIME = 'real';

const isString = (value: unknown): value is string => typeof value === 'string';

/** Saved value: "real" or "YYYY-MM-DDTHH:mm". Undefined when nothing valid is saved. */
function readSavedNow(storage: KeyValueStorage | null): Date | null | undefined {
  const value = readJson(storage, CLOCK_STORAGE_KEY, isString);
  if (value === null) return undefined;
  if (value === REAL_TIME) return null;
  try {
    return parseLocalDateTime(value);
  } catch {
    return undefined;
  }
}

export interface Clock {
  now: Date;
  isSimulated: boolean;
  setSimulatedNow: (now: Date) => void;
  switchToRealTime: () => void;
}

const ClockContext = createContext<Clock | null>(null);

/** Reads `?ahora=2027-01-11T09:00`. Invalid values are ignored. */
export function readNowFromSearch(search: string): Date | null {
  const value = new URLSearchParams(search).get('ahora');
  if (!value) return null;
  try {
    return parseLocalDateTime(value);
  } catch {
    return null;
  }
}

interface ClockProviderProps {
  children: ReactNode;
  /** For tests. Defaults to `?ahora=` or the demo time. */
  initialNow?: Date;
  /** For tests: system clock. */
  getSystemTime?: () => Date;
  /** Where the chosen time is kept. Defaults to sessionStorage; `null` keeps it in memory only. */
  storage?: KeyValueStorage | null;
}

const systemTime = () => new Date();

function initialSimulatedNow(storage: KeyValueStorage | null): Date | null {
  const fromUrl = readNowFromSearch(typeof window === 'undefined' ? '' : window.location.search);
  if (fromUrl) return fromUrl;
  const saved = readSavedNow(storage);
  return saved === undefined ? parseLocalDateTime(DEFAULT_DEMO_NOW) : saved;
}

export function ClockProvider({ children, initialNow, getSystemTime = systemTime, storage = getSessionStorage() }: ClockProviderProps) {
  const [simulatedNow, setSimulatedNowState] = useState<Date | null>(() => initialNow ?? initialSimulatedNow(storage));
  const [systemNow, setSystemNow] = useState(getSystemTime);
  // Kept in a ref so a new function on every render does not restart the timer.
  const getSystemTimeRef = useRef(getSystemTime);
  getSystemTimeRef.current = getSystemTime;
  const isRealTime = simulatedNow === null;

  useEffect(() => {
    if (!isRealTime) return;
    setSystemNow(getSystemTimeRef.current());
    const id = window.setInterval(() => setSystemNow(getSystemTimeRef.current()), REAL_TIME_TICK_MS);
    return () => window.clearInterval(id);
  }, [isRealTime]);

  // Save the choice so a typed URL or a reload keeps it.
  useEffect(() => {
    if (simulatedNow === null) writeJson(storage, CLOCK_STORAGE_KEY, REAL_TIME);
    else writeJson(storage, CLOCK_STORAGE_KEY, toLocalDateTimeString(simulatedNow));
  }, [simulatedNow, storage]);

  const setSimulatedNow = useCallback((now: Date) => setSimulatedNowState(now), []);
  const switchToRealTime = useCallback(() => setSimulatedNowState(null), []);

  const value = useMemo<Clock>(
    () => ({
      now: simulatedNow ?? systemNow,
      isSimulated: simulatedNow !== null,
      setSimulatedNow,
      switchToRealTime,
    }),
    [simulatedNow, systemNow, setSimulatedNow, switchToRealTime],
  );

  return <ClockContext.Provider value={value}>{children}</ClockContext.Provider>;
}

export function useClock(): Clock {
  const clock = useContext(ClockContext);
  if (!clock) throw new Error('useClock must be used inside <ClockProvider>.');
  return clock;
}
