/**
 * What: the injectable clock, done steps, the applied date change and the nurse list, through the
 *       same hooks the screens use.
 * Why: the domain tests prove the math; these prove the app wires it correctly: marks persist,
 *      storage failures do not crash, the demo clock starts where CA7 needs it, the chosen time
 *      survives a typed URL or a reload, and changing the date keeps the marks (decision T15).
 * Covers: R2, R3, R7 · HU3, HU5, HU6 · decisions T2, T12, T15
 */
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { getPatientByCode } from '../../src/api';
import { formatTimeAndDate, parseLocalDateTime, toLocalDateTimeString } from '../../src/domain';
import { useNurseAlerts } from '../../src/hooks/useNurseAlerts';
import { usePatientSchedule } from '../../src/hooks/usePatientSchedule';
import { AppProviders } from '../../src/state/AppProviders';
import { CLOCK_STORAGE_KEY, DEFAULT_DEMO_NOW, readNowFromSearch, useClock } from '../../src/state/ClockContext';
import { doneStepsKey } from '../../src/state/DoneStepsContext';
import { scheduleChangeKey } from '../../src/state/ScheduleChangeContext';
import type { KeyValueStorage } from '../../src/state/storage';

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

class BrokenStorage implements KeyValueStorage {
  getItem(): string | null {
    throw new Error('blocked');
  }
  setItem(): void {
    throw new Error('quota');
  }
  removeItem(): void {
    throw new Error('blocked');
  }
}

const pac061 = getPatientByCode('CIR-4821')!;

function wrapper(storage: KeyValueStorage | null, initialNow?: Date) {
  return ({ children }: { children: ReactNode }) => (
    <AppProviders storage={storage} initialNow={initialNow}>
      {children}
    </AppProviders>
  );
}

describe('clock', () => {
  it('starts at the demo time that comes with the nurse list', () => {
    const { result } = renderHook(() => useClock(), { wrapper: wrapper(null) });
    expect(DEFAULT_DEMO_NOW).toBe('2027-01-11T09:00');
    expect(toLocalDateTimeString(result.current.now)).toBe('2027-01-11T09:00');
    expect(result.current.isSimulated).toBe(true);
  });

  it('reads ?ahora= and ignores invalid values', () => {
    expect(toLocalDateTimeString(readNowFromSearch('?ahora=2027-01-12T00:00')!)).toBe('2027-01-12T00:00');
    expect(readNowFromSearch('?ahora=mañana')).toBeNull();
    expect(readNowFromSearch('')).toBeNull();
  });

  it('can be moved and switched to real time', () => {
    const { result } = renderHook(() => useClock(), { wrapper: wrapper(null) });
    act(() => result.current.setSimulatedNow(parseLocalDateTime('2027-01-12T05:00')));
    expect(formatTimeAndDate(result.current.now)).toBe('las 05:00 del martes 12 de enero');
    act(() => result.current.switchToRealTime());
    expect(result.current.isSimulated).toBe(false);
    expect(Math.abs(result.current.now.getTime() - Date.now())).toBeLessThan(5_000);
  });
});

describe('clock kept across URL changes', () => {
  it('saves the chosen time and restores it when the app is reopened', () => {
    const storage = new MemoryStorage();
    const first = renderHook(() => useClock(), { wrapper: wrapper(storage) });
    act(() => first.result.current.setSimulatedNow(parseLocalDateTime('2027-01-12T05:00')));
    expect(storage.data.get(CLOCK_STORAGE_KEY)).toBe('"2027-01-12T05:00"');
    first.unmount();
    const second = renderHook(() => useClock(), { wrapper: wrapper(storage) });
    expect(toLocalDateTimeString(second.result.current.now)).toBe('2027-01-12T05:00');
  });

  it('remembers real time too', () => {
    const storage = new MemoryStorage();
    storage.setItem(CLOCK_STORAGE_KEY, '"real"');
    const { result } = renderHook(() => useClock(), { wrapper: wrapper(storage) });
    expect(result.current.isSimulated).toBe(false);
  });

  it('ignores a corrupt saved time and starts at the demo time', () => {
    const storage = new MemoryStorage();
    storage.setItem(CLOCK_STORAGE_KEY, '"ayer"');
    const { result } = renderHook(() => useClock(), { wrapper: wrapper(storage) });
    expect(toLocalDateTimeString(result.current.now)).toBe(DEFAULT_DEMO_NOW);
  });
});

describe('done steps', () => {
  it('starts from pasos_marcados in the data', () => {
    const pac062 = getPatientByCode('CIR-5530')!;
    const { result } = renderHook(() => usePatientSchedule(pac062), { wrapper: wrapper(new MemoryStorage()) });
    expect(result.current.progress.done).toBe(1);
    expect(result.current.schedule.find((s) => s.paso_id === 'S2')!.isDone).toBe(true);
  });

  it('marks and unmarks, and saves to storage', () => {
    const storage = new MemoryStorage();
    const { result } = renderHook(() => usePatientSchedule(pac061), { wrapper: wrapper(storage) });
    expect(result.current.nextStep!.paso_id).toBe('S1');

    act(() => result.current.markDone('S1'));
    expect(result.current.nextStep!.paso_id).toBe('S2');
    expect(result.current.progress).toEqual({ done: 1, total: 7 });
    expect(JSON.parse(storage.getItem(doneStepsKey('CIR-4821'))!)).toEqual(['S1']);

    act(() => result.current.unmarkDone('S1'));
    expect(result.current.nextStep!.paso_id).toBe('S1');
    expect(JSON.parse(storage.getItem(doneStepsKey('CIR-4821'))!)).toEqual([]);
  });

  it('marking twice does not duplicate', () => {
    const { result } = renderHook(() => usePatientSchedule(pac061), { wrapper: wrapper(new MemoryStorage()) });
    act(() => result.current.markDone('S1'));
    act(() => result.current.markDone('S1'));
    expect(result.current.progress.done).toBe(1);
  });

  it('restores saved marks when the app is reopened', () => {
    const storage = new MemoryStorage();
    storage.setItem(doneStepsKey('CIR-4821'), JSON.stringify(['S1', 'S2']));
    const { result } = renderHook(() => usePatientSchedule(pac061), { wrapper: wrapper(storage) });
    expect(result.current.nextStep!.paso_id).toBe('S3');
  });

  it('ignores corrupt saved data', () => {
    const storage = new MemoryStorage();
    storage.setItem(doneStepsKey('CIR-4821'), '{not json');
    const { result } = renderHook(() => usePatientSchedule(pac061), { wrapper: wrapper(storage) });
    expect(result.current.progress.done).toBe(0);
  });

  it('keeps working in memory when storage is blocked', () => {
    const { result } = renderHook(() => usePatientSchedule(pac061), { wrapper: wrapper(new BrokenStorage()) });
    act(() => result.current.markDone('S1'));
    expect(result.current.progress.done).toBe(1);
  });
});

describe('schedule change (R3)', () => {
  it('is not applied by default', () => {
    const { result } = renderHook(() => usePatientSchedule(pac061), { wrapper: wrapper(new MemoryStorage()) });
    expect(result.current.availableChange?.nuevo_inicio).toBe('2027-01-13T10:00');
    expect(result.current.appliedChange).toBeNull();
    expect(toLocalDateTimeString(result.current.start)).toBe('2027-01-12T08:30');
  });

  it('recomputes the schedule and lists every changed step', () => {
    const storage = new MemoryStorage();
    const { result } = renderHook(() => usePatientSchedule(pac061), { wrapper: wrapper(storage) });
    act(() => result.current.applyChange());

    expect(toLocalDateTimeString(result.current.start)).toBe('2027-01-13T10:00');
    const s4 = result.current.schedule.find((s) => s.paso_id === 'S4')!;
    expect(toLocalDateTimeString(s4.at)).toBe('2027-01-13T02:00');
    expect(result.current.appliedChange!.stepChanges).toHaveLength(7);
    expect(result.current.appliedChange!.change.motivo).toBe('Cambio de pabellón');
    expect(storage.getItem(scheduleChangeKey('CIR-4821'))).toBe('true');

    act(() => result.current.revertChange());
    expect(result.current.appliedChange).toBeNull();
    expect(storage.getItem(scheduleChangeKey('CIR-4821'))).toBeNull();
  });

  it('keeps marks when the date changes (decision T15)', () => {
    const { result } = renderHook(() => usePatientSchedule(pac061), { wrapper: wrapper(new MemoryStorage()) });
    act(() => result.current.markDone('S1'));
    act(() => result.current.applyChange());
    expect(result.current.schedule.find((s) => s.paso_id === 'S1')!.isDone).toBe(true);
  });

  it('a patient without a simulated change has none', () => {
    const pac064 = getPatientByCode('CIR-6107')!;
    const { result } = renderHook(() => usePatientSchedule(pac064), { wrapper: wrapper(new MemoryStorage()) });
    expect(result.current.availableChange).toBeNull();
  });
});

describe('nurse alerts', () => {
  it('lists PAC-067, PAC-070 and PAC-063 at the demo time (CA7), most urgent first', () => {
    const { result } = renderHook(() => useNurseAlerts(), { wrapper: wrapper(null) });
    expect(result.current.alerts.map((a) => a.paciente_id)).toEqual(['PAC-067', 'PAC-070', 'PAC-063']);
  });

  it('follows the injected clock', () => {
    const { result } = renderHook(() => useNurseAlerts(), {
      wrapper: wrapper(null, parseLocalDateTime('2027-01-01T09:00')),
    });
    expect(result.current.alerts).toEqual([]);
  });
});
