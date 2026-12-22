import { formatStepTime, type StepType } from '../domain';

interface BeforeAfterProps {
  type: StepType;
  before: Date;
  after: Date;
}

/** R3: "Antes" and "Ahora" in words. The strike-through on "Antes" only reinforces the word. */
export function BeforeAfter({ type, before, after }: BeforeAfterProps) {
  const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
  return (
    <dl className="before-after">
      <div className="before-after__row">
        <dt>Antes:</dt>
        <dd className="before-after__old">{lower(formatStepTime(type, before))}</dd>
      </div>
      <div className="before-after__row">
        <dt>Ahora:</dt>
        <dd>{lower(formatStepTime(type, after))}</dd>
      </div>
    </dl>
  );
}
