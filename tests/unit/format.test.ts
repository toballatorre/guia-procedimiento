/**
 * What: the Spanish sentences the patient reads for dates and times.
 * Why: the brief asks for times in words ("Desde las 00:30 del martes 12 de enero"). Small details
 *      break easily when editing: "la 01:00" vs "las", "hoy" / "mañana" around midnight, plurals.
 * Covers: R4 · CA1 and CA2 wording · decision T13 (relative sentence instead of a clock)
 */
import {
  formatDayHeading,
  formatDuration,
  formatStepTime,
  formatStepTimeShort,
  formatDateAtTime,
  formatSurgeryWhen,
  formatTimeAndDate,
  parseLocalDateTime,
} from '../../src/domain';

const at = parseLocalDateTime;

describe('human-readable dates (Spanish UI copy)', () => {
  it('uses «la» for one o’clock', () => {
    expect(formatStepTime('no hacer', at('2027-01-12T01:00'))).toBe('Desde la 01:00 del martes 12 de enero');
  });

  it.each([
    ['no hacer', '2027-01-12T00:30', 'Desde las 00:30'],
    ['hacer', '2027-01-12T06:30', 'A las 06:30'],
    ['llevar', '2027-01-12T01:00', 'A la 01:00'],
  ] as const)('short time for %s at %s reads «%s»', (type, time, expected) => {
    expect(formatStepTimeShort(type, at(time))).toBe(expected);
  });

  it('date then time, for the change notice', () => {
    expect(formatDateAtTime(at('2027-01-13T10:00'))).toBe('el miércoles 13 de enero a las 10:00');
  });

  it('capitalizes day headings', () => {
    expect(formatDayHeading(at('2027-01-11T21:00'))).toBe('Lunes 11 de enero');
  });

  it('formats the nurse panel review time', () => {
    expect(`Revisado a ${formatTimeAndDate(at('2027-01-11T09:00'))}`).toBe('Revisado a las 09:00 del lunes 11 de enero');
  });

  it.each([
    ['2027-01-12T06:00', 'Tu cirugía es hoy a las 08:30'],
    ['2027-01-11T09:00', 'Tu cirugía es mañana a las 08:30'],
    ['2027-01-11T23:59', 'Tu cirugía es mañana a las 08:30'],
    ['2027-01-05T09:00', 'Tu cirugía es el martes 12 de enero a las 08:30'],
    ['2027-01-12T10:00', 'Tu cirugía fue el martes 12 de enero a las 08:30'],
  ])('at %s reads «%s»', (now, expected) => {
    expect(formatSurgeryWhen(at('2027-01-12T08:30'), at(now))).toBe(expected);
  });

  it.each([
    ['2027-01-11T09:00', '2027-01-12T08:30', '23 horas y 30 minutos'],
    ['2027-01-11T09:00', '2027-01-11T14:00', '5 horas'],
    ['2027-01-11T09:00', '2027-01-11T10:01', '1 hora y 1 minuto'],
    ['2027-01-11T09:00', '2027-01-11T09:45', '45 minutos'],
  ])('from %s to %s reads «%s»', (from, to, expected) => {
    expect(formatDuration(at(from), at(to))).toBe(expected);
  });
});
