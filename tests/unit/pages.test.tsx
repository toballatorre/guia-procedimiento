/**
 * What: the five screens with real data, at the demo time: code entry, next step, full plan,
 *       companion view and the nurse list.
 * Why: the domain and component tests prove the pieces; these prove the screens put them together
 *      with the right words: the sentence the patient reads, the change notice, the address decoded
 *      with N°231, and the nurse list in order of urgency.
 * Covers: R2, R3, R4, R7 · CA1, CA2, CA3, CA7 · HU1–HU6 · decisions 2, 4 and T10, T13, T15
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { parseLocalDateTime } from '../../src/domain';
import { AppRoutes } from '../../src/routes';
import { AppProviders } from '../../src/state/AppProviders';
import { doneStepsKey } from '../../src/state/DoneStepsContext';
import { scheduleChangeKey } from '../../src/state/ScheduleChangeContext';
import type { KeyValueStorage } from '../../src/state/storage';

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem = (key: string) => this.data.get(key) ?? null;
  setItem = (key: string, value: string) => void this.data.set(key, value);
  removeItem = (key: string) => void this.data.delete(key);
}

function renderAt(path: string, { now = '2027-01-11T09:00', storage = new MemoryStorage() } = {}) {
  render(
    <AppProviders storage={storage} initialNow={parseLocalDateTime(now)}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
  return storage;
}

function withChangeApplied(code: string) {
  const storage = new MemoryStorage();
  storage.setItem(scheduleChangeKey(code), 'true');
  return storage;
}

describe('code entry (HU1)', () => {
  it('accepts lowercase and spaces and opens the plan', () => {
    renderAt('/');
    fireEvent.change(screen.getByLabelText('Código de tu cirugía'), { target: { value: ' cir-4821 ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ver mi plan' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Tu siguiente paso' })).toBeInTheDocument();
  });

  it('shows the error in words and puts focus back on the field', () => {
    renderAt('/');
    const input = screen.getByLabelText('Código de tu cirugía');
    fireEvent.change(input, { target: { value: 'CIR-0000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ver mi plan' }));
    expect(screen.getByText('No encontramos ese código. Revisa los números e intenta de nuevo.')).toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(input).toHaveAttribute('aria-invalid', 'true');
  });

  it('asks for the code when the field is empty', () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Ver mi plan' }));
    expect(screen.getByText('Escribe el código de tu cirugía.')).toBeInTheDocument();
  });
});

describe('next step (HU2)', () => {
  it('says when the surgery is in a relative sentence, not with a clock (T13)', () => {
    renderAt('/plan/CIR-4821');
    expect(screen.getByText('Tu cirugía es mañana a las 08:30.')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Llevas 0 de 7 pasos' })).toBeInTheDocument();
  });

  it('shows the fasting step as «Ya empezó» with its full time (CA1, decision 2)', () => {
    const storage = new MemoryStorage();
    storage.setItem(doneStepsKey('CIR-4821'), JSON.stringify(['S1', 'S2', 'S3']));
    renderAt('/plan/CIR-4821', { now: '2027-01-12T01:00', storage });
    expect(screen.getByRole('heading', { level: 2, name: 'Última comida' })).toBeInTheDocument();
    expect(screen.getByText('Desde las 00:30 del martes 12 de enero')).toBeInTheDocument();
    expect(screen.getByText('Ya empezó')).toBeInTheDocument();
  });

  it('«Ya lo hice» marks at once; «Confirmar» keeps it and announces it (decision 4)', () => {
    renderAt('/plan/CIR-4821');
    fireEvent.click(screen.getByRole('button', { name: 'Ya lo hice' }));
    expect(screen.getByRole('progressbar', { name: 'Llevas 1 de 7 pasos' })).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Marcaste «Suspender el medicamento indicado» como hecho.');
  });

  it('«Deshacer» unmarks the step', () => {
    renderAt('/plan/CIR-4821');
    fireEvent.click(screen.getByRole('button', { name: 'Ya lo hice' }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Deshacer' }));
    expect(screen.getByRole('progressbar', { name: 'Llevas 0 de 7 pasos' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Suspender el medicamento indicado' })).toBeInTheDocument();
  });

  it('the dialog confirms by itself after 10 seconds', () => {
    vi.useFakeTimers();
    try {
      renderAt('/plan/CIR-4821');
      fireEvent.click(screen.getByRole('button', { name: 'Ya lo hice' }));
      act(() => vi.advanceTimersByTime(10_000));
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.getByRole('progressbar', { name: 'Llevas 1 de 7 pasos' })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('says so when every step is done', () => {
    const storage = new MemoryStorage();
    storage.setItem(doneStepsKey('CIR-4821'), JSON.stringify(['S1', 'S2', 'S3', 'S4', 'S9', 'S5', 'S6']));
    renderAt('/plan/CIR-4821', { storage });
    expect(screen.getByRole('heading', { name: 'Ya hiciste todos los pasos' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Ya lo hice' })).toBeNull();
  });

  it('shows the date-change notice at the top (HU5)', () => {
    renderAt('/plan/CIR-4821', { storage: withChangeApplied('CIR-4821') });
    const banner = screen.getByRole('region', { name: 'Tu cirugía cambió de fecha' });
    expect(banner).toHaveTextContent('Ahora es el miércoles 13 de enero a las 10:00. Motivo: Cambio de pabellón.');
    expect(within(banner).getByRole('link', { name: 'Ver qué cambió' })).toHaveAttribute('href', '/plan/CIR-4821/todo');
  });
});

describe('full plan (HU3)', () => {
  it('groups the steps by day, in words', () => {
    renderAt('/plan/CIR-4821/todo');
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(['Martes 5 de enero', 'Sábado 9 de enero', 'Lunes 11 de enero', 'Martes 12 de enero']);
    // «Llegar al centro» and «Venir con acompañante» share 06:30.
    expect(screen.getAllByText('A las 06:30')).toHaveLength(2);
  });

  it('a checkbox marks and unmarks, and the progress follows', () => {
    renderAt('/plan/CIR-4821/todo');
    const checkbox = screen.getByRole('checkbox', { name: 'Llegar al centro' });
    fireEvent.click(checkbox);
    expect(screen.getByRole('progressbar', { name: 'Llevas 1 de 7 pasos' })).toBeInTheDocument();
    fireEvent.click(checkbox);
    expect(screen.getByRole('progressbar', { name: 'Llevas 0 de 7 pasos' })).toBeInTheDocument();
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Desmarcaste «Llegar al centro».');
  });

  it('with the change applied, shows «Antes» and «Ahora» for the last meal and the arrival (CA3)', () => {
    renderAt('/plan/CIR-4821/todo', { storage: withChangeApplied('CIR-4821') });
    expect(screen.getByText('desde las 00:30 del martes 12 de enero')).toBeInTheDocument();
    expect(screen.getByText('desde las 02:00 del miércoles 13 de enero')).toBeInTheDocument();
    // Arrival (S5) and coming with a companion (S6) share the same time.
    expect(screen.getAllByText('a las 06:30 del martes 12 de enero')).toHaveLength(2);
    expect(screen.getAllByText('a las 08:00 del miércoles 13 de enero')).toHaveLength(2);
  });

  it('a step marked before the change asks to review the new time (T15)', () => {
    const storage = withChangeApplied('CIR-4821');
    storage.setItem(doneStepsKey('CIR-4821'), JSON.stringify(['S5']));
    renderAt('/plan/CIR-4821/todo', { storage });
    expect(screen.getByRole('checkbox', { name: 'Llegar al centro' })).toBeChecked();
    expect(screen.getByText('Ya lo marcaste. Revisa la nueva hora.')).toBeInTheDocument();
  });
});

describe('companion view (HU4)', () => {
  it('shows arrival, address decoded with N°231, reception and what to bring', () => {
    renderAt('/plan/CIR-4821/acompanante');
    expect(screen.getByText('Llegar a las 06:30 del martes 12 de enero')).toBeInTheDocument();
    expect(screen.getByText(/Avenida Ficticia 1234, Providencia/)).toBeInTheDocument();
    expect(screen.getByText('Piso 1, mesón de admisión')).toBeInTheDocument();
    const bring = screen.getByRole('region', { name: 'Qué llevar' });
    expect(within(bring).getAllByRole('listitem')).toHaveLength(3);
  });

  it('copies the link when the browser cannot share (T10)', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    renderAt('/plan/CIR-4821/acompanante');
    await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Compartir el plan' })));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('/plan/CIR-4821/acompanante'));
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Enlace copiado');
  });

  it('uses the share sheet when the browser has one', async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    try {
      renderAt('/plan/CIR-4821/acompanante');
      await act(async () => fireEvent.click(screen.getByRole('button', { name: 'Compartir el plan' })));
      expect(share).toHaveBeenCalledWith(expect.objectContaining({ url: expect.stringContaining('/plan/CIR-4821/acompanante') }));
    } finally {
      Reflect.deleteProperty(navigator, 'share');
    }
  });
});

describe('nurse list (HU6, R7)', () => {
  it('shows the reference time and PAC-067, PAC-070, PAC-063, most urgent first (CA7)', () => {
    renderAt('/enfermeria');
    expect(screen.getByText(/Revisado a las 09:00 del lunes 11 de enero/)).toBeInTheDocument();
    const rows = screen.getAllByRole('row').slice(1);
    expect(rows.map((row) => within(row).getAllByRole('cell')[0].textContent)).toEqual(['PAC-067', 'PAC-070', 'PAC-063']);
    expect(within(rows[2]).getByText('Suspender el medicamento indicado')).toBeInTheDocument();
  });

  it('says nobody needs help when the list is empty', () => {
    renderAt('/enfermeria', { now: '2027-01-20T09:00' });
    expect(screen.getByText('Nadie necesita ayuda por ahora.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
  });
});
