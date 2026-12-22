import type { StepStatus } from '../domain';
import { Icon, type IconName } from './Icon';

const statusLabels: Record<Exclude<StepStatus, 'upcoming'>, { word: string; icon: IconName; className: string }> = {
  done: { word: 'Hecho', icon: 'hecho', className: 'status--done' },
  'in-progress': { word: 'Ya empezó', icon: 'reloj', className: 'status--in-progress' },
  late: { word: 'Atrasado', icon: 'atrasado', className: 'status--late' },
};

/** "Hecho", "Ya empezó" or "Atrasado" with an icon. Nothing for upcoming steps. */
export function StepStatusLabel({ status }: { status: StepStatus }) {
  if (status === 'upcoming') return null;
  const { word, icon, className } = statusLabels[status];
  return (
    <span className={`status ${className}`}>
      <Icon name={icon} className="step-type__icon" />
      {word}
    </span>
  );
}
