import { useId } from 'react';
import { formatStepTime, formatTime, getStepStatus, type ScheduledStep } from '../domain';
import { Icon } from './Icon';
import { StepStatusLabel } from './StepStatusLabel';
import { StepTypeLabel } from './StepTypeLabel';

interface NextStepCardProps {
  step: ScheduledStep;
  onDone: () => void;
}

/** HU2: the one thing to do next, with its time large and a single button. */
export function NextStepCard({ step, onDone }: NextStepCardProps) {
  const titleId = useId();
  return (
    <article className="card card--next-step" aria-labelledby={titleId}>
      <StepTypeLabel type={step.tipo} critical={step.critico} />
      <h2 id={titleId}>{step.titulo}</h2>
      <StepStatusLabel status={getStepStatus(step)} />
      <span className="next-step__time" aria-hidden="true">
        {formatTime(step.at)}
      </span>
      <p className="next-step__when">{formatStepTime(step.tipo, step.at)}</p>
      <p>{step.texto_simple}</p>
      <button className="button button--filled button--block" type="button" onClick={onDone}>
        <Icon name="hacer" className="button__icon" />
        Ya lo hice
      </button>
    </article>
  );
}
