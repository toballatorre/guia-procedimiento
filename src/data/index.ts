/**
 * Challenge data, copied unchanged from 04_prepara_procedimiento.
 * TypeScript infers `tipo` as string; the exact shape is checked in tests/unit/data.test.ts.
 */
import type { Facility, PatientsFile, ProceduresFile, ScheduleChange } from '../domain/types';
import proceduresJson from './procedimientos.json';
import patientsJson from './pacientes_demo.json';
import scheduleChangesJson from './cambios_simulados.json';
import facilityJson from './establecimiento.json';
import streetTypeCsv from './n231/tipo_via_v1.0.0.csv?raw';
import communeCsv from './n231/comuna_v1.0.0.csv?raw';
import regionCsv from './n231/region_v1.0.0.csv?raw';

export const proceduresFile = proceduresJson as ProceduresFile;
export const patientsFile = patientsJson as PatientsFile;
export const scheduleChanges = scheduleChangesJson as ScheduleChange[];
export const facility = facilityJson as Facility;

export const n231Csv = { streetType: streetTypeCsv, commune: communeCsv, region: regionCsv };
