import { usePatient } from '../components/PatientRoute';

/** Screens 2 and 4 (wireframe): next step, progress and date-change notice. Built in phase 4. */
export function HomePage() {
  const { codigo_cirugia } = usePatient();
  return (
    <>
      <h1>Tu siguiente paso</h1>
      <p className="text-secondary">Cirugía {codigo_cirugia}</p>
    </>
  );
}
