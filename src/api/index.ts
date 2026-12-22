/**
 * Simulated API (R8): the only module that reads the data files.
 *
 * It is synchronous because the JSON files ship inside the bundle (which also makes the app
 * work offline). Swapping it for a real API means making these functions async and adding
 * loading states in the screens; nothing else imports the data directly.
 */
import { facility, n231Csv, patientsFile, proceduresFile, scheduleChanges } from '../data';
import {
  decodeAddress,
  findPatientByCode,
  findProcedure,
  parseCodeCsv,
  type DecodedAddress,
  type DemoPatient,
  type Facility,
  type NursePatient,
  type Procedure,
  type ScheduleChange,
} from '../domain';

export function getPatientByCode(code: string): DemoPatient | null {
  return findPatientByCode(patientsFile.pacientes, code);
}

export function getProcedures(): readonly Procedure[] {
  return proceduresFile.procedimientos;
}

export function getProcedure(procedureId: string): Procedure {
  return findProcedure(proceduresFile.procedimientos, procedureId);
}

/** The simulated schedule change for a patient, if the data has one. */
export function getScheduleChange(patientId: string): ScheduleChange | null {
  return scheduleChanges.find((c) => c.paciente_id === patientId) ?? null;
}

export interface NurseList {
  /** Reference time that comes with the list ("2027-01-11T09:00"). */
  ahora: string;
  pacientes: readonly NursePatient[];
}

export function getNurseList(): NurseList {
  return patientsFile.lista_enfermera;
}

export function getFacility(): Facility {
  return facility;
}

let addressCache: DecodedAddress | null = null;

/** Facility address decoded with the official N°231 lists. */
export function getFacilityAddress(): DecodedAddress {
  addressCache ??= decodeAddress(facility.direccion, {
    streetType: parseCodeCsv(n231Csv.streetType),
    commune: parseCodeCsv(n231Csv.commune),
    region: parseCodeCsv(n231Csv.region),
  });
  return addressCache;
}
