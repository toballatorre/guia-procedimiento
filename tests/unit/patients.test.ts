/**
 * What: finding a demo patient by surgery code.
 * Why: older users type lowercase, extra spaces or spaces around the dash. The code must still work,
 *      and codes that do not exist (or a patient id typed by mistake) must find nobody.
 * Covers: HU1
 */
import { patientsFile } from '../../src/data';
import { findPatientByCode, normalizeSurgeryCode } from '../../src/domain';

const patients = patientsFile.pacientes;

describe('finding a patient by surgery code', () => {
  it.each([
    ['CIR-4821', 'PAC-061'],
    ['cir-4821', 'PAC-061'],
    ['  CIR - 5530 ', 'PAC-062'],
    ['CIR-6107', 'PAC-064'],
  ])('%s → %s', (code, id) => {
    expect(findPatientByCode(patients, code)?.paciente_id).toBe(id);
  });

  it.each(['', 'CIR-0000', 'PAC-061', '4821'])('«%s» finds nobody', (code) => {
    expect(findPatientByCode(patients, code)).toBeNull();
  });

  it('normalizes spaces and case', () => {
    expect(normalizeSurgeryCode(' cir 4821 ')).toBe('CIR4821');
  });
});
