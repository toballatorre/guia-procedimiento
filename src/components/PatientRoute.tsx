import { Link, Navigate, Outlet, useLocation, useOutletContext, useParams } from 'react-router';
import { patientsFile } from '../data';
import { findPatientByCode, normalizeSurgeryCode, type DemoPatient } from '../domain';

interface PatientContext {
  patient: DemoPatient;
}

/**
 * Parent route for every /plan/:code screen.
 * Unknown code → "not found" screen; non-canonical code (lowercase, spaces) → redirect to the canonical URL.
 */
export function PatientRoute() {
  const { code = '' } = useParams();
  const { pathname } = useLocation();
  const patient = findPatientByCode(patientsFile.pacientes, code);

  if (!patient) return <PatientNotFound code={code} />;

  if (code !== patient.codigo_cirugia) {
    const rest = pathname.split('/').slice(3).join('/');
    const target = `/plan/${encodeURIComponent(patient.codigo_cirugia)}${rest ? `/${rest}` : ''}`;
    return <Navigate to={target} replace />;
  }

  return <Outlet context={{ patient } satisfies PatientContext} />;
}

/** The patient of the current /plan/:code route. Only valid inside PatientRoute. */
export function usePatient(): DemoPatient {
  return useOutletContext<PatientContext>().patient;
}

function PatientNotFound({ code }: { code: string }) {
  const shown = normalizeSurgeryCode(code);
  return (
    <>
      <h1>No encontramos esa cirugía</h1>
      <p>
        No hay una cirugía con el código «{shown}». Revisa el código en la hoja que te entregaron en el centro.
      </p>
      <p>Si tienes dudas, llama al centro.</p>
      <Link to="/" className="button button--filled">
        Escribir otro código
      </Link>
    </>
  );
}
