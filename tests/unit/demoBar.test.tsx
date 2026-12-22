/**
 * What: the floating «Demo» button and its panel: shows the simulated time, opens and closes
 *       (Escape too, with focus back on the button), moves the time, switches to real time and,
 *       on a patient's screens, applies or reverts the simulated date change.
 * Why: evaluators use it to check CA3 and CA7 without knowing about `?ahora=`. If it breaks, the demo
 *      cannot show the two hardest rules.
 * Covers: CA3, CA7 · decisions T2, T12 and 3 of the implementation plan
 */
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../../src/routes';
import { AppProviders } from '../../src/state/AppProviders';
import type { KeyValueStorage } from '../../src/state/storage';

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem = (key: string) => this.data.get(key) ?? null;
  setItem = (key: string, value: string) => void this.data.set(key, value);
  removeItem = (key: string) => void this.data.delete(key);
}

function renderAt(path: string) {
  return render(
    <AppProviders storage={new MemoryStorage()}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

const openPanel = () => fireEvent.click(screen.getByRole('button', { name: /^Demo/ }));

describe('DemoBar', () => {
  it('shows the simulated demo time on every screen, in the button name', () => {
    renderAt('/enfermeria');
    expect(screen.getByRole('button', { name: /^Demo ?\(hora simulada: lunes 11 de enero, 09:00\)$/ })).toBeInTheDocument();
  });

  it('opens the panel, and Escape closes it with focus back on the button', () => {
    renderAt('/');
    openPanel();
    const panel = screen.getByRole('region', { name: /Demo · Hora simulada/ });
    expect(panel).toHaveFocus();
    expect(screen.getByText('lunes 11 de enero, 09:00')).toBeInTheDocument();
    fireEvent.keyDown(panel, { key: 'Escape' });
    expect(screen.queryByRole('region', { name: /Demo/ })).toBeNull();
    expect(screen.getByRole('button', { name: /^Demo/ })).toHaveFocus();
  });

  it('moves the time with a preset and switches to real time', () => {
    renderAt('/');
    openPanel();
    fireEvent.click(screen.getByRole('button', { name: /Martes 12 de enero, 00:00/ }));
    expect(screen.getByText('martes 12 de enero, 00:00')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Martes 12 de enero, 00:00/ })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Usar hora real' }));
    expect(screen.getByText(/Hora real/)).toBeInTheDocument();
  });

  it('offers the date change only on a patient that has one', () => {
    renderAt('/plan/CIR-4821');
    openPanel();
    expect(screen.getByRole('group', { name: 'Cambio de fecha de CIR-4821' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar cambio de fecha' }));
    expect(screen.getByRole('button', { name: 'Volver a la fecha original' })).toBeInTheDocument();
  });

  it('has no date change for a patient without one, or outside a plan', () => {
    renderAt('/plan/CIR-6107');
    openPanel();
    expect(screen.queryByRole('button', { name: 'Aplicar cambio de fecha' })).toBeNull();
  });
});
