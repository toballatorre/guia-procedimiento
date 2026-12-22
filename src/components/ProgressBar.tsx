import { useId } from 'react';
import type { Progress } from '../domain';

/** "Llevas 2 de 7 pasos" with a native <progress> tied to its label. */
export function ProgressBar({ done, total }: Progress) {
  const id = useId();
  const text = `Llevas ${done} de ${total} ${total === 1 ? 'paso' : 'pasos'}`;
  return (
    <div className="progress">
      <label htmlFor={id}>{text}</label>
      <progress className="progress__bar" id={id} max={total} value={done}>
        {text}
      </progress>
    </div>
  );
}
