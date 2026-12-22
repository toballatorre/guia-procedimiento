/**
 * What: the building blocks of the screens, rendered on their own: labels, status, progress,
 *       Antes / Ahora, text field, next-step card and plan row.
 * Why: each one carries an accessibility promise (icon + word, label tied to its control, the
 *      strike-through never alone). Testing them here means the screens can rely on them.
 * Covers: R2, R3, R4, R6 · HU2, HU3, HU5 · CA1 and CA2 wording on screen
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { proceduresFile } from '../../src/data';
import { buildSchedule, compareSchedules, findProcedure, parseLocalDateTime } from '../../src/domain';
import { BeforeAfter } from '../../src/components/BeforeAfter';
import { NextStepCard } from '../../src/components/NextStepCard';
import { ProgressBar } from '../../src/components/ProgressBar';
import { StepRow } from '../../src/components/StepRow';
import { StepStatusLabel } from '../../src/components/StepStatusLabel';
import { StepTypeLabel } from '../../src/components/StepTypeLabel';
import { TextField } from '../../src/components/TextField';

const proc01 = findProcedure(proceduresFile.procedimientos, 'PROC-01');
const schedule = (now: string, done: string[] = []) => buildSchedule(proc01, '2027-01-12T08:30', done, parseLocalDateTime(now));
const step = (id: string, now = '2027-01-11T09:00', done: string[] = []) => schedule(now, done).find((s) => s.paso_id === id)!;

describe('StepTypeLabel', () => {
  it('shows "Hora límite" (not "No hacer", which read as "skip your last meal") and "Importante"', () => {
    render(<StepTypeLabel type="no hacer" critical />);
    expect(screen.getByText('Hora límite')).toBeInTheDocument();
    expect(screen.queryByText('No hacer')).toBeNull();
    expect(screen.getByText('Importante')).toBeInTheDocument();
  });

  it('shows no "Importante" for regular steps, and is not a button', () => {
    render(<StepTypeLabel type="llevar" critical={false} />);
    expect(screen.getByText('Llevar')).toBeInTheDocument();
    expect(screen.queryByText('Importante')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

describe('StepStatusLabel', () => {
  it.each([
    ['done', 'Hecho'],
    ['in-progress', 'Ya empezó'],
    ['late', 'Atrasado'],
  ] as const)('%s reads «%s»', (status, word) => {
    render(<StepStatusLabel status={status} />);
    expect(screen.getByText(word)).toBeInTheDocument();
  });

  it('upcoming shows nothing', () => {
    const { container } = render(<StepStatusLabel status="upcoming" />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('ProgressBar', () => {
  it('has a label tied to the progress element', () => {
    render(<ProgressBar done={2} total={7} />);
    const bar = screen.getByRole('progressbar', { name: 'Llevas 2 de 7 pasos' });
    expect(bar).toHaveAttribute('value', '2');
    expect(bar).toHaveAttribute('max', '7');
  });
});

describe('BeforeAfter (CA3)', () => {
  it('says "Antes" and "Ahora" in words', () => {
    const [s4] = compareSchedules(proc01, '2027-01-12T08:30', '2027-01-13T10:00').filter((c) => c.paso_id === 'S4');
    render(<BeforeAfter type="no hacer" before={s4.before} after={s4.after} />);
    expect(screen.getByText('Antes:')).toBeInTheDocument();
    expect(screen.getByText('desde las 00:30 del martes 12 de enero')).toBeInTheDocument();
    expect(screen.getByText('Ahora:')).toBeInTheDocument();
    expect(screen.getByText('desde las 02:00 del miércoles 13 de enero')).toBeInTheDocument();
  });
});

describe('TextField', () => {
  it('ties label, hint and error to the input', () => {
    render(<TextField label="Código de tu cirugía" hint="Por ejemplo: CIR-4821" error="No encontramos ese código." />);
    const input = screen.getByLabelText('Código de tu cirugía');
    expect(input).toHaveAccessibleDescription('Por ejemplo: CIR-4821 No encontramos ese código.');
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('is not marked invalid without an error', () => {
    render(<TextField label="Código" />);
    expect(screen.getByLabelText('Código')).not.toHaveAttribute('aria-invalid');
  });
});

describe('NextStepCard (HU2)', () => {
  it('shows the step, the full time sentence and one button (CA1)', () => {
    const onDone = vi.fn();
    render(<NextStepCard step={step('S4', '2027-01-11T09:00')} onDone={onDone} />);
    expect(screen.getByRole('heading', { name: 'Última comida' })).toBeInTheDocument();
    expect(screen.getByText('Desde las 00:30 del martes 12 de enero')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Ya lo hice' }));
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('says "Ya empezó" for a fasting step in progress', () => {
    render(<NextStepCard step={step('S4', '2027-01-12T01:00')} onDone={() => {}} />);
    expect(screen.getByText('Ya empezó')).toBeInTheDocument();
  });
});

describe('StepRow (HU3)', () => {
  const inList = (ui: React.ReactElement) => render(<ul>{ui}</ul>);

  it('is a checkbox labelled by the step title, with the short time (CA2)', () => {
    const onToggle = vi.fn();
    inList(<StepRow step={step('S5')} onToggle={onToggle} />);
    const checkbox = screen.getByRole('checkbox', { name: 'Llegar al centro' });
    expect(checkbox).not.toBeChecked();
    expect(screen.getByText('A las 06:30')).toBeInTheDocument();
    expect(screen.getByText('Llega a la recepción del centro con tu acompañante.')).toBeInTheDocument();
    fireEvent.click(checkbox);
    expect(onToggle).toHaveBeenCalledWith(true);
  });

  it('shows "Hecho" when done, not only a strike-through', () => {
    inList(<StepRow step={step('S5', '2027-01-11T09:00', ['S5'])} onToggle={() => {}} />);
    expect(screen.getByRole('checkbox', { name: 'Llegar al centro' })).toBeChecked();
    expect(screen.getByText('Hecho')).toBeInTheDocument();
  });

  it('shows the change and asks to review a marked step (T15)', () => {
    const change = compareSchedules(proc01, '2027-01-12T08:30', '2027-01-13T10:00').find((c) => c.paso_id === 'S5')!;
    inList(<StepRow step={step('S5', '2027-01-11T09:00', ['S5'])} change={change} onToggle={() => {}} />);
    expect(screen.getByText('Cambió la hora')).toBeInTheDocument();
    expect(screen.getByText('a las 08:00 del miércoles 13 de enero')).toBeInTheDocument();
    expect(screen.getByText('Ya lo marcaste. Revisa la nueva hora.')).toBeInTheDocument();
  });
});
