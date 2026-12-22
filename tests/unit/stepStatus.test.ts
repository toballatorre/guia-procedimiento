/**
 * What: the status word of a step relative to `now`: Hecho, Ya empezó, Atrasado or nothing.
 * Why: a fasting step whose time has come is in progress, not late. Saying "Atrasado" there would
 *      tell an older patient they did something wrong when they are doing it right.
 * Covers: R2 · R4 · decision 2 of the implementation plan
 */
import { proceduresFile } from '../../src/data';
import { buildSchedule, findProcedure, getStepStatus, parseLocalDateTime } from '../../src/domain';

const proc01 = findProcedure(proceduresFile.procedimientos, 'PROC-01');
const at = parseLocalDateTime;

function status(stepId: string, now: string, done: string[] = []) {
  const step = buildSchedule(proc01, '2027-01-12T08:30', done, at(now)).find((s) => s.paso_id === stepId)!;
  return getStepStatus(step);
}

describe('step status', () => {
  it.each([
    ['S4 (no hacer) after 00:30 is in progress', 'S4', '2027-01-12T01:00', 'in-progress'],
    ['S4 (no hacer) before 00:30 is upcoming', 'S4', '2027-01-12T00:00', 'upcoming'],
    ['S5 (hacer) after 06:30 is late', 'S5', '2027-01-12T07:00', 'late'],
    ['S9 (llevar) after 05:30 is late', 'S9', '2027-01-12T06:00', 'late'],
    ['S5 (hacer) at exactly 06:30 is late', 'S5', '2027-01-12T06:30', 'late'],
  ])('%s', (_name, stepId, now, expected) => {
    expect(status(stepId, now)).toBe(expected);
  });

  it('a done step is done, even if its time has passed', () => {
    expect(status('S5', '2027-01-12T07:00', ['S5'])).toBe('done');
  });
});
