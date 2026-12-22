/**
 * What: the data files have the shape the TypeScript types assume, and the N°231 address decodes.
 * Why: JSON imports are cast to our types without runtime checks (src/data/index.ts). If a file
 *      changed shape (a new step type, a missing procedure), this fails before the UI does.
 * Covers: R8 (local data) · N°231 address ("Suma si…" in the brief)
 */
import { facility, n231Csv, patientsFile, proceduresFile, scheduleChanges } from '../../src/data';
import { decodeAddress, findProcedure, parseCodeCsv, parseLocalDateTime } from '../../src/domain';

const procedures = proceduresFile.procedimientos;

describe('challenge data', () => {
  it('has 6 procedures with 6 to 9 steps, each with a valid type and critical flag', () => {
    expect(procedures).toHaveLength(6);
    for (const procedure of procedures) {
      expect(procedure.pasos.length).toBeGreaterThanOrEqual(6);
      expect(procedure.pasos.length).toBeLessThanOrEqual(9);
      for (const step of procedure.pasos) {
        expect(['hacer', 'no hacer', 'llevar']).toContain(step.tipo);
        expect(typeof step.critico).toBe('boolean');
        expect(step.desfase_horas).toBeLessThan(0);
      }
    }
  });

  it('every patient points to an existing procedure and has a valid date', () => {
    for (const p of [...patientsFile.pacientes, ...patientsFile.lista_enfermera.pacientes]) {
      expect(() => findProcedure(procedures, p.procedimiento_id)).not.toThrow();
      expect(() => parseLocalDateTime(p.inicio)).not.toThrow();
    }
  });

  it('every schedule change points to a demo patient', () => {
    const ids = patientsFile.pacientes.map((p) => p.paciente_id);
    for (const change of scheduleChanges) {
      expect(ids).toContain(change.paciente_id);
      expect(() => parseLocalDateTime(change.nuevo_inicio)).not.toThrow();
    }
  });
});

describe('Norma Técnica N°231', () => {
  const tables = {
    streetType: parseCodeCsv(n231Csv.streetType),
    commune: parseCodeCsv(n231Csv.commune),
    region: parseCodeCsv(n231Csv.region),
  };

  it('parses the official CSV files, dropping the BOM and header', () => {
    expect(tables.streetType.get(1)).toBe('Calle');
    expect(tables.region.size).toBe(16);
  });

  it('decodes the facility address', () => {
    const address = decodeAddress(facility.direccion, tables);
    expect(address.streetType).toBe('Avenida');
    expect(address.commune).toBe('Providencia');
    expect(address.region).toBe('Metropolitana de Santiago');
    expect(address.streetAndCommune).toBe('Avenida Ficticia 1234, Providencia');
  });

  it('prepends the street type when the name does not include it', () => {
    const address = decodeAddress({ ...facility.direccion, tipo_via_codigo: 1, nombre_via: 'Los Leones' }, tables);
    expect(address.streetAndCommune).toBe('Calle Los Leones 1234, Providencia');
  });

  it('throws when a code does not exist', () => {
    expect(() => decodeAddress({ ...facility.direccion, comuna_codigo: 1 }, tables)).toThrow(/commune/);
  });
});
