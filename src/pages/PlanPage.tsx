import { usePatient } from '../components/PatientRoute';

/** Screen 3 (wireframe): full plan grouped by day. Built in phase 4. */
export function PlanPage() {
  const { codigo_cirugia } = usePatient();
  return (
    <>
      <h1>Tu plan completo</h1>
      <p className="text-secondary">Cirugía {codigo_cirugia}</p>
    </>
  );
}
