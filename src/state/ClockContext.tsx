/**
 * Injectable clock (decisions T2 and T12).
 * Order: `?ahora=` in the URL → demo bar → default demo time. "Usar hora real" switches to the system clock.
 * The default demo time is the reference time that comes with the nurse list in pacientes_demo.json.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { getNurseList } from '../api';
import { parseLocalDateTime } from '../domain';

export const DEFAULT_DEMO_NOW = getNurseList().ahora;
const REAL_TIME_TICK_MS = 30_000;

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
}

const systemTime = () => new Date();

export function ClockProvider({ children, initialNow, getSystemTime = systemTime }: ClockProviderProps) {
  const [simulatedNow, setSimulatedNowState] = useState<Date | null>(
    () => initialNow ?? readNowFromSearch(typeof window === 'undefined' ? '' : window.location.search) ?? parseLocalDateTime(DEFAULT_DEMO_NOW),
  );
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
