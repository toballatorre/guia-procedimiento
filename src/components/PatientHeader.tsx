import { Link } from 'react-router';
import { formatDateAtTime, formatSurgeryWhen } from '../domain';
import type { PatientSchedule } from '../hooks/usePatientSchedule';
import { paths } from '../routes';
import { Banner } from './Banner';

interface SurgeryLineProps {
  code: string;
  schedule: PatientSchedule;
  now: Date;
}

/** "Tu cirugía es mañana a las 08:30" plus the procedure name and code (decision T13: no clock for the patient). */
export function SurgeryLine({ code, schedule, now }: SurgeryLineProps) {
  return (
    <p className="surgery-line">
      <strong>{formatSurgeryWhen(schedule.start, now)}.</strong>{' '}
      <span className="text-secondary">
        {schedule.procedure.nombre} · Código {code}
      </span>
    </p>
  );
}

interface DateChangeBannerProps {
  code: string;
  schedule: PatientSchedule;
  /** Show the link to the full plan (not needed on the plan itself). */
  linkToPlan?: boolean;
}

/** R3: the date-change notice, at the top of the patient's screens. */
export function DateChangeBanner({ code, schedule, linkToPlan = false }: DateChangeBannerProps) {
  const applied = schedule.appliedChange;
  if (!applied) return null;
  const count = applied.stepChanges.length;
  const redoCount = applied.redoStepIds.length;
  return (
    <Banner tone="warning" icon="cambio" title="Tu cirugía cambió de fecha">
      <p>
        Ahora es {formatDateAtTime(schedule.start)}. Motivo: {applied.change.motivo}.
      </p>
      <p>
        {count === 1 ? 'Cambió la hora de 1 paso.' : `Cambió la hora de ${count} pasos.`}{' '}
        {linkToPlan && <Link to={paths.plan(code)}>Ver qué cambió</Link>}
      </p>
      {redoCount > 0 && (
        <p>
          {redoCount === 1
            ? 'Desmarcamos 1 paso que habías hecho, porque con la nueva fecha todavía no te toca.'
            : `Desmarcamos ${redoCount} pasos que habías hecho, porque con la nueva fecha todavía no te tocan.`}
        </p>
      )}
    </Banner>
  );
}
