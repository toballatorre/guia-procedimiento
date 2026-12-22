import { useId } from 'react';
import { formatStepTimeShort, getStepStatus, type ScheduledStep, type StepChange } from '../domain';
import { BeforeAfter } from './BeforeAfter';
import { Icon } from './Icon';
import { StepStatusLabel } from './StepStatusLabel';
import { StepTypeLabel } from './StepTypeLabel';

interface StepRowProps {
  step: ScheduledStep;
  change?: StepChange;
  /** D12: it was marked, and the new date moved it to a time that has not arrived yet. */
  wasUnmarkedByChange?: boolean;
  onToggle: (done: boolean) => void;
}

/** One step in the full plan (HU3). A native checkbox, labelled by the step title. */
export function StepRow({ step, change, wasUnmarkedByChange = false, onToggle }: StepRowProps) {
  const titleId = useId();
  const status = getStepStatus(step);
  return (
    <li className={`step-row${step.isDone ? ' step-row--done' : ''}`}>
      <span className="step-row__check">
        <input
          type="checkbox"
          checked={step.isDone}
          onChange={(event) => onToggle(event.target.checked)}
          aria-labelledby={titleId}
        />
      </span>
      <div>
        <StepTypeLabel type={step.tipo} critical={step.critico} />
        <h3 className="step-row__title" id={titleId}>
          {step.titulo}
        </h3>
        <StepStatusLabel status={status} />
        <p className="step-row__time">{formatStepTimeShort(step.tipo, step.at)}</p>
        <p className="step-row__text">{step.texto_simple}</p>
        {change && (
          <>
            <p className="status status--changed">
              <Icon name="cambio" className="step-type__icon" />
              Cambió la hora
            </p>
            <BeforeAfter type={step.tipo} before={change.before} after={change.after} />
            {step.isDone && <p className="step-row__note">Ya lo marcaste. Revisa la nueva hora.</p>}
            {!step.isDone && wasUnmarkedByChange && (
              <p className="step-row__note">Lo habías marcado. Con la nueva fecha todavía no te toca: hazlo a la hora de «Ahora».</p>
            )}
          </>
        )}
      </div>
    </li>
  );
}
