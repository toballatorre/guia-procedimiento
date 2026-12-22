/**
 * What: the acceptance criteria CA1, CA2, CA3 and CA7 from the brief.
 * Why: these are the exact cases the jury checks. Expected values are read straight from
 *      ejemplos_aceptacion.json, so the test can never drift from the official answer.
 * Covers: R1, R3, R7 · CA1, CA2, CA3, CA7
 */
import examples from '../../src/data/ejemplos_aceptacion.json';
import { patientsFile, proceduresFile } from '../../src/data';
import {
  buildSchedule,
  compareSchedules,
  findProcedure,
  formatStepTime,
  getPatientsNeedingHelp,
  parseLocalDateTime,
  toLocalDateTimeString,
} from '../../src/domain';

const procedures = proceduresFile.procedimientos;
const patient = patientsFile.pacientes.find((p) => p.paciente_id === examples.CA1.paciente_id)!;
const procedure = findProcedure(procedures, patient.procedimiento_id);
// Before the whole schedule, so no step is due yet.
const now = parseLocalDateTime('2026-12-16T09:00');

function stepById(id: string) {
  return buildSchedule(procedure, examples.CA1.inicio, patient.pasos_marcados, now).find((s) => s.paso_id === id)!;
}

describe('CA1: last meal 8 hours before', () => {
  it('PAC-061 uses the example start time', () => {
    expect(patient.inicio).toBe(examples.CA1.inicio);
  });

  it('S4 lands on the expected time', () => {
    expect(toLocalDateTimeString(stepById('S4').at)).toBe(examples.CA1.esperado);
  });

  it('reads «Desde las 00:30 del martes 12 de enero»', () => {
    const s4 = stepById('S4');
    expect(formatStepTime(s4.tipo, s4.at)).toBe('Desde las 00:30 del martes 12 de enero');
  });
});

describe('CA2: arrive at the center 2 hours before', () => {
  it('S5 lands at 06:30', () => {
    expect(toLocalDateTimeString(stepById('S5').at)).toBe(examples.CA2.esperado);
  });

  it('reads «A las 06:30 del martes 12 de enero»', () => {
    const s5 = stepById('S5');
    expect(formatStepTime(s5.tipo, s5.at)).toBe('A las 06:30 del martes 12 de enero');
  });
});

describe('CA3: surgery moved to 2027-01-13 10:00', () => {
  const changes = compareSchedules(procedure, examples.CA1.inicio, examples.CA3.cambio.nuevo_inicio);

  it.each([
    ['S4', examples.CA3.esperado['S4 Última comida']],
    ['S5', examples.CA3.esperado['S5 Llegar al centro']],
  ])('%s shows the previous and the new value', (id, expected) => {
    const change = changes.find((c) => c.paso_id === id)!;
    expect(toLocalDateTimeString(change.before)).toBe(expected.antes);
    expect(toLocalDateTimeString(change.after)).toBe(expected.despues);
  });

  it('recomputes every time in the schedule', () => {
    expect(changes).toHaveLength(procedure.pasos.length);
  });
});

describe('CA7: nurse "needs help" list', () => {
  const nurseList = patientsFile.lista_enfermera;
  const nurseNow = parseLocalDateTime(examples.CA7.ahora);

  it('the list time matches the example', () => {
    expect(nurseList.ahora).toBe(examples.CA7.ahora);
  });

  it('lists exactly the expected patients', () => {
    const alerts = getPatientsNeedingHelp(nurseList.pacientes, procedures, nurseNow);
    expect(alerts.map((a) => a.paciente_id).sort()).toEqual([...examples.CA7.esperado_necesita_ayuda].sort());
  });

  it('PAC-063 is listed for unmarked critical step S1, 23.5 hours ahead', () => {
    const alerts = getPatientsNeedingHelp(nurseList.pacientes, procedures, nurseNow);
    const pac063 = alerts.find((a) => a.paciente_id === 'PAC-063')!;
    expect(pac063.hoursLeft).toBe(23.5);
    expect(pac063.missingCriticalSteps.map((s) => s.paso_id)).toEqual(['S1']);
  });
});
