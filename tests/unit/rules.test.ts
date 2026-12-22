/**
 * What: edge cases of the date rules that the challenge data does not include.
 * Why: the data has no fractional offsets near midnight, no DST change and no patient exactly
 *      24 hours away. These are the bugs that would only show up in production (or at the demo).
 * Covers: R1 (fractional offsets, DST in April and September 2027, sorting),
 *         R2 (next step, ties, all done), R7 (24-hour boundary, urgency order)
 */
import { proceduresFile } from '../../src/data';
import {
  addElapsedHours,
  buildSchedule,
  findProcedure,
  getNextStep,
  getPatientsNeedingHelp,
  getProgress,
  parseLocalDateTime,
  toLocalDateTimeString,
} from '../../src/domain';

const procedures = proceduresFile.procedimientos;
const proc01 = findProcedure(procedures, 'PROC-01');
const proc03 = findProcedure(procedures, 'PROC-03');
const at = parseLocalDateTime;

describe('R1: computing times', () => {
  it('a fractional offset (−11.5 h) gives 21:00 the day before', () => {
    expect(toLocalDateTimeString(addElapsedHours(at('2027-01-12T08:30'), -11.5))).toBe('2027-01-11T21:00');
  });

  it('counts elapsed hours across the 2027-04-04 DST change', () => {
    // 12 real hours before Sunday 08:30 is Saturday 21:30 (clocks go back at 00:00).
    expect(toLocalDateTimeString(addElapsedHours(at('2027-04-04T08:30'), -12))).toBe('2027-04-03T21:30');
  });

  it('counts elapsed hours across the 2027-09-05 DST change', () => {
    // On September 5 at 00:00 clocks jump to 01:00.
    expect(toLocalDateTimeString(addElapsedHours(at('2027-09-05T08:00'), -8))).toBe('2027-09-04T23:00');
  });

  it('rejects other date formats', () => {
    expect(() => at('12-01-2027 08:30')).toThrow(/format/);
  });

  it('rejects a time that does not exist because of DST', () => {
    expect(() => at('2027-09-05T00:30')).toThrow(/does not exist/);
  });

  it('sorts by time and keeps JSON order on ties', () => {
    const schedule = buildSchedule(proc01, '2027-01-12T08:30', [], at('2027-01-01T00:00'));
    expect(schedule.map((s) => s.paso_id)).toEqual(['S1', 'S2', 'S3', 'S4', 'S9', 'S5', 'S6']);
  });
});

describe('R2: next step and progress', () => {
  const now = at('2027-01-11T09:00');

  it('is the first unmarked step, even if its time has passed', () => {
    const next = getNextStep(buildSchedule(proc01, '2027-01-12T08:30', [], now))!;
    expect(next.paso_id).toBe('S1');
    expect(next.isDue).toBe(true);
  });

  it('skips marked steps', () => {
    const next = getNextStep(buildSchedule(proc01, '2027-01-12T08:30', ['S1', 'S2'], now))!;
    expect(next.paso_id).toBe('S3');
    expect(next.isDue).toBe(false);
  });

  it('on a time tie, the step listed first in the JSON comes first', () => {
    const schedule = buildSchedule(proc01, '2027-01-12T08:30', ['S1', 'S2', 'S3', 'S4', 'S9'], now);
    expect(getNextStep(schedule)!.paso_id).toBe('S5');
  });

  it('returns no next step when everything is done', () => {
    const all = proc01.pasos.map((s) => s.paso_id);
    const schedule = buildSchedule(proc01, '2027-01-12T08:30', all, now);
    expect(getNextStep(schedule)).toBeNull();
    expect(getProgress(schedule)).toEqual({ done: 7, total: 7 });
  });

  it('ignores marked ids that are not in the procedure', () => {
    const schedule = buildSchedule(proc01, '2027-01-12T08:30', ['S1', 'S99'], now);
    expect(getProgress(schedule)).toEqual({ done: 1, total: 7 });
  });
});

describe('R7: 24-hour window', () => {
  const patient = { paciente_id: 'X', procedimiento_id: 'PROC-03', inicio: '2027-01-12T07:30', pasos_marcados: [] };

  it.each([
    ['exactly 24 hours ahead: not listed', '2027-01-11T07:30', false],
    ['23 hours 59 minutes ahead: listed', '2027-01-11T07:31', true],
    ['at surgery time: not listed', '2027-01-12T07:30', false],
    ['after surgery: not listed', '2027-01-12T09:00', false],
  ])('%s', (_name, now, listed) => {
    expect(getPatientsNeedingHelp([patient], procedures, at(now)).length > 0).toBe(listed);
  });

  it('is not listed when every critical step is marked', () => {
    const critical = proc03.pasos.filter((s) => s.critico).map((s) => s.paso_id);
    const alerts = getPatientsNeedingHelp([{ ...patient, pasos_marcados: critical }], procedures, at('2027-01-11T09:00'));
    expect(alerts).toEqual([]);
  });

  it('sorts by urgency: fewest hours left first', () => {
    const other = { ...patient, paciente_id: 'Y', inicio: '2027-01-11T14:00' };
    const alerts = getPatientsNeedingHelp([patient, other], procedures, at('2027-01-11T09:00'));
    expect(alerts.map((a) => a.paciente_id)).toEqual(['Y', 'X']);
  });

  it('throws when the procedure does not exist', () => {
    expect(() =>
      getPatientsNeedingHelp([{ ...patient, procedimiento_id: 'PROC-99' }], procedures, at('2027-01-11T09:00')),
    ).toThrow(/PROC-99/);
  });
});
