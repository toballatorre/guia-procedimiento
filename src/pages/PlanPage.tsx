import { useId, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { LiveMessage } from '../components/LiveMessage';
import { DateChangeBanner, SurgeryLine } from '../components/PatientHeader';
import { usePatient } from '../components/PatientRoute';
import { ProgressBar } from '../components/ProgressBar';
import { StepRow } from '../components/StepRow';
import { formatDayHeading, toDayKey, type ScheduledStep } from '../domain';
import { usePatientSchedule } from '../hooks/usePatientSchedule';
import { paths } from '../routes';
import { useClock } from '../state/ClockContext';

interface DayGroup {
  key: string;
  heading: string;
  steps: ScheduledStep[];
}

/** Groups the (already sorted) schedule by calendar day in Santiago. */
function groupByDay(schedule: readonly ScheduledStep[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const step of schedule) {
    const key = toDayKey(step.at);
    const last = groups.at(-1);
    if (last?.key === key) last.steps.push(step);
    else groups.push({ key, heading: formatDayHeading(step.at), steps: [step] });
  }
  return groups;
}

/**
 * Screen 3 (HU3, HU5): every step grouped by day, with checkboxes.
 * Changed steps show «Antes» and «Ahora»; marked steps that changed ask to review the new time (T15).
 */
export function PlanPage() {
  const patient = usePatient();
  const { now } = useClock();
  const schedule = usePatientSchedule(patient);
  const [message, setMessage] = useState('');
  const code = patient.codigo_cirugia;
  const changes = schedule.appliedChange?.stepChanges ?? [];
  const redoStepIds = schedule.appliedChange?.redoStepIds ?? [];

  function handleToggle(step: ScheduledStep, done: boolean) {
    if (done) {
      schedule.markDone(step.paso_id);
      setMessage(`Marcaste «${step.titulo}» como hecho.`);
    } else {
      schedule.unmarkDone(step.paso_id);
      setMessage(`Desmarcaste «${step.titulo}».`);
    }
  }

  return (
    <div className="stack--large">
      <div className="stack">
        <h1>Tu plan completo</h1>
        <SurgeryLine code={code} schedule={schedule} now={now} />
      </div>

      <DateChangeBanner code={code} schedule={schedule} />

      <ProgressBar done={schedule.progress.done} total={schedule.progress.total} />

      {groupByDay(schedule.schedule).map((group) => (
        <DaySection key={group.key} group={group}>
          {group.steps.map((step) => (
            <StepRow
              key={step.paso_id}
              step={step}
              change={changes.find((change) => change.paso_id === step.paso_id)}
              wasUnmarkedByChange={redoStepIds.includes(step.paso_id)}
              onToggle={(done) => handleToggle(step, done)}
            />
          ))}
        </DaySection>
      ))}

      <Link className="button button--outlined button--block" to={paths.home(code)}>
        Volver a tu siguiente paso
      </Link>
      <p className="text-secondary">Si tienes dudas, llama al centro.</p>
      <LiveMessage message={message} />
    </div>
  );
}

function DaySection({ group, children }: { group: DayGroup; children: ReactNode }) {
  const headingId = useId();
  return (
    <section className="day-group" aria-labelledby={headingId}>
      <h2 id={headingId}>{group.heading}</h2>
      <ul className="step-list">{children}</ul>
    </section>
  );
}
