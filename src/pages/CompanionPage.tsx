import { useParams } from 'react-router';

/** Screens 5 and 6 (wireframe): simple view and sharing for the companion. Built in phase 4. */
export function CompanionPage() {
  const { code = '' } = useParams();
  return (
    <>
      <h1>Lo que necesitas para acompañar a tu familiar</h1>
      <p className="text-secondary">Cirugía {code}</p>
    </>
  );
}
