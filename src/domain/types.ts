/**
 * Types for the challenge data files.
 *
 * Field names mirror the JSON files exactly (Spanish, snake_case) because the files
 * are the source of truth and are used unchanged. Everything we compute lives in
 * separate types with English camelCase names, so data and derived values never mix.
 */
import type { TZDate } from '@date-fns/tz';

export type StepType = 'hacer' | 'no hacer' | 'llevar';

export interface ProcedureStep {
  paso_id: string;
  titulo: string;
  texto_simple: string;
  /** Hours relative to the procedure start. Negative = before. May be fractional (−11.5). */
  desfase_horas: number;
  tipo: StepType;
  /** True when missing this step can cancel the procedure (R7). */
  critico: boolean;
}

export interface Procedure {
  procedimiento_id: string;
  nombre: string;
  especialidad_codigo: number;
  duracion_estimada_min: number;
  aviso: string;
  pasos: ProcedureStep[];
}

export interface ProceduresFile {
  aviso: string;
  procedimientos: Procedure[];
}

export interface Companion {
  nombre: string;
  parentesco: string;
}

export interface DemoPatient {
  paciente_id: string;
  tipo_identificador: number;
  codigo_cirugia: string;
  procedimiento_id: string;
  /** Wall-clock time in America/Santiago, without offset: "2027-01-12T08:30". */
  inicio: string;
  acompanante: Companion;
  pasos_marcados: string[];
}

export interface NursePatient {
  paciente_id: string;
  procedimiento_id: string;
  inicio: string;
  pasos_marcados: string[];
}

export interface PatientsFile {
  aviso: string;
  pacientes: DemoPatient[];
  lista_enfermera: {
    ahora: string;
    pacientes: NursePatient[];
  };
}

export interface ScheduleChange {
  paciente_id: string;
  nuevo_inicio: string;
  motivo: string;
}

export interface Address {
  tipo_via_codigo: number;
  nombre_via: string;
  numero: string;
  comuna_codigo: number;
  region_codigo: number;
}

export interface Facility {
  aviso: string;
  codigo_deis: number;
  nombre: string;
  region_codigo: number;
  comuna_codigo: number;
  direccion: Address;
  recepcion: string;
}

/* ---------- Derived types ---------- */

export interface ScheduledStep extends ProcedureStep {
  /** Exact instant of the step: start + desfase_horas, in elapsed hours (R1). */
  at: TZDate;
  /** The person marked the step as done. */
  isDone: boolean;
  /** The step's time has been reached relative to `now`. */
  isDue: boolean;
}

export interface Progress {
  done: number;
  total: number;
}
