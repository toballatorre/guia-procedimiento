/**
 * Looking up a demo patient by surgery code (HU1).
 */
import type { DemoPatient } from './types';

/** "  cir 4821 " → "CIR4821"; "cir-4821" → "CIR-4821". Older users often type lowercase or spaces. */
export function normalizeSurgeryCode(input: string): string {
  return input.replace(/\s+/g, '').toUpperCase();
}

export function findPatientByCode(patients: readonly DemoPatient[], code: string): DemoPatient | null {
  const normalized = normalizeSurgeryCode(code);
  return patients.find((p) => normalizeSurgeryCode(p.codigo_cirugia) === normalized) ?? null;
}
