import type { StepType } from '../domain';
import { Icon, type IconName } from './Icon';

/**
 * "No hacer" is shown as "Hora límite": next to titles such as "Última comida" or
 * "Suspender el medicamento indicado", "No hacer" read as "do not have your last meal".
 * The step's own text then says what to stop ("Después de esta hora no comas…").
 */
const typeLabels: Record<StepType, { word: string; icon: IconName }> = {
  hacer: { word: 'Hacer', icon: 'hacer' },
  'no hacer': { word: 'Hora límite', icon: 'no-hacer' },
  llevar: { word: 'Llevar', icon: 'llevar' },
};

interface StepTypeLabelProps {
  type: StepType;
  critical: boolean;
}

/** "Hacer" / "Hora límite" / "Llevar", plus "Importante" for critical steps. Icon + word, never a button. */
export function StepTypeLabel({ type, critical }: StepTypeLabelProps) {
  const { word, icon } = typeLabels[type];
  return (
    <p className="step-labels">
      <span className="step-type">
        <Icon name={icon} className="step-type__icon" />
        {word}
      </span>
      {critical && (
        <span className="step-type step-type--important">
          <Icon name="importante" className="step-type__icon" />
          Importante
        </span>
      )}
    </p>
  );
}
