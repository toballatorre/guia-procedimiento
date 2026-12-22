import { useState } from 'react';
import { Link } from 'react-router';
import { ConfirmStepDialog } from '../components/ConfirmStepDialog';
import { LiveMessage } from '../components/LiveMessage';
import { NextStepCard } from '../components/NextStepCard';
import { DateChangeBanner, SurgeryLine } from '../components/PatientHeader';
import { usePatient } from '../components/PatientRoute';
import { ProgressBar } from '../components/ProgressBar';
import { Icon } from '../components/Icon';
import { formatSurgeryWhen, type ScheduledStep } from '../domain';
import { usePatientSchedule } from '../hooks/usePatientSchedule';
import { paths } from '../routes';
import { useClock } from '../state/ClockContext';

/**
 * Screens 2 and 4 (HU2, HU5): the next step, progress and the date-change notice.
 * "Ya lo hice" marks the step at once and opens the dialog «Deshacer» / «Confirmar (10)» (decision 4).
 */
export function HomePage() {
  const patient = usePatient();
  const { now } = useClock();
  const schedule = usePatientSchedule(patient);
  const [pendingStep, setPendingStep] = useState<ScheduledStep | null>(null);
  const [message, setMessage] = useState('');
  const code = patient.codigo_cirugia;

  function handleDone(step: ScheduledStep) {
    schedule.markDone(step.paso_id);
    setPendingStep(step);
  }

  function handleConfirm() {
    if (pendingStep) setMessage(`Marcaste «${pendingStep.titulo}» como hecho.`);
    setPendingStep(null);
  }

  function handleUndo() {
    if (pendingStep) {
      schedule.unmarkDone(pendingStep.paso_id);
      setMessage(`Deshiciste «${pendingStep.titulo}».`);
    }
    setPendingStep(null);
  }

  return (
    <div className="stack--large">
      <div className="stack">
        <h1>Tu siguiente paso</h1>
        <SurgeryLine code={code} schedule={schedule} now={now} />
      </div>

      <DateChangeBanner code={code} schedule={schedule} linkToPlan />

      {schedule.nextStep ? (
        <NextStepCard step={schedule.nextStep} onDone={() => handleDone(schedule.nextStep!)} />
      ) : (
        <section className="card card--all-done" aria-labelledby="all-done-title">
          <h2 id="all-done-title" className="status status--done">
            <Icon name="hecho" className="button__icon" />
            Ya hiciste todos los pasos
          </h2>
          <p>{formatSurgeryWhen(schedule.start, now)}.</p>
        </section>
      )}

      <ProgressBar done={schedule.progress.done} total={schedule.progress.total} />

      <nav className="stack" aria-label="Más información">
        <Link className="button button--outlined button--block" to={paths.plan(code)}>
          Ver todo el plan
        </Link>
        <Link className="button button--text button--block" to={paths.companion(code)}>
          <Icon name="compartir" className="button__icon" />
          Para tu acompañante
        </Link>
      </nav>

      <p className="text-secondary">Si tienes dudas, llama al centro.</p>

      <LiveMessage message={message} />
      {pendingStep && (
        <ConfirmStepDialog key={pendingStep.paso_id} stepTitle={pendingStep.titulo} onConfirm={handleConfirm} onUndo={handleUndo} />
      )}
    </div>
  );
}
