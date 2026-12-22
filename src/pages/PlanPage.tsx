import { useParams } from 'react-router';

/** Screen 3 (wireframe): full plan grouped by day. Built in phase 4. */
export function PlanPage() {
  const { code = '' } = useParams();
  return (
    <>
      <h1>Tu plan completo</h1>
      <p className="text-secondary">Cirugía {code}</p>
    </>
  );
}
