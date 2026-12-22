/**
 * What: the "¿Ya hiciste…?" dialog with "Deshacer" and "Confirmar (10)".
 * Why: it is the safety net for a mis-tap (decision 4 of the plan). It must confirm by itself at 0,
 *      let both buttons work right away, start with focus on "Confirmar", undo with Escape, and
 *      announce the timeout once instead of reading every number.
 * Covers: R6 · CA5 · HU3 · decision 4 of the implementation plan
 */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { ConfirmStepDialog } from '../../src/components/ConfirmStepDialog';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function renderDialog() {
  const onConfirm = vi.fn();
  const onUndo = vi.fn();
  render(<ConfirmStepDialog stepTitle="Ducha con jabón especial" onConfirm={onConfirm} onUndo={onUndo} />);
  return { onConfirm, onUndo };
}

describe('ConfirmStepDialog', () => {
  it('asks about the step and announces the timeout once', () => {
    renderDialog();
    const dialog = screen.getByRole('dialog', { name: '¿Ya hiciste «Ducha con jabón especial»?' });
    expect(dialog).toHaveAccessibleDescription('Se confirmará en 10 segundos.');
  });

  it('starts with focus on "Confirmar", whose accessible name has no number', () => {
    renderDialog();
    const confirm = screen.getByRole('button', { name: 'Confirmar' });
    expect(confirm).toHaveFocus();
    expect(confirm).toHaveTextContent('Confirmar (10)');
  });

  it('puts "Deshacer" above and "Confirmar" below (visual and Tab order)', () => {
    renderDialog();
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual(['Deshacer', 'Confirmar (10)']);
  });

  it('counts down and confirms by itself at 0', () => {
    const { onConfirm } = renderDialog();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole('button', { name: 'Confirmar' })).toHaveTextContent('Confirmar (7)');
    expect(onConfirm).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(7000));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('"Confirmar" works immediately', () => {
    const { onConfirm } = renderDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('"Deshacer" works immediately and does not confirm', () => {
    const { onConfirm, onUndo } = renderDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Deshacer' }));
    expect(onUndo).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('Escape undoes', () => {
    const { onUndo } = renderDialog();
    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    expect(onUndo).toHaveBeenCalledOnce();
  });
});
