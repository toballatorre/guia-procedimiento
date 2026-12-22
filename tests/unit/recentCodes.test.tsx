/**
 * What: the top bar exists only inside a surgery («Cambiar código») and on the nurse list
 *       («Ingresar un código»), with that as its only link, and the «Abiertos en este celular» list on the
 *       code screen: it remembers opened codes, newest first, without repeats, up to 5, saved on the
 *       device, and «Quitar» removes one.
 * Why: the title link alone did not say it was the way to enter another code, and a companion who
 *      follows more than one surgery should not have to type the code again each time.
 * Covers: HU1 · R6 (named buttons, real links) · decision D17
 */
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router';
import { AppRoutes } from '../../src/routes';
import { AppProviders } from '../../src/state/AppProviders';
import { MAX_RECENT_CODES, RECENT_CODES_KEY } from '../../src/state/RecentCodesContext';
import type { KeyValueStorage } from '../../src/state/storage';

class MemoryStorage implements KeyValueStorage {
  data = new Map<string, string>();
  getItem(key: string) {
    return this.data.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.data.set(key, value);
  }
  removeItem(key: string) {
    this.data.delete(key);
  }
}

let navigate: ReturnType<typeof useNavigate>;
function CaptureNavigate() {
  navigate = useNavigate();
  return null;
}

function renderAt(path: string, storage: KeyValueStorage | null = new MemoryStorage()) {
  return render(
    <AppProviders storage={storage}>
      <MemoryRouter initialEntries={[path]}>
        <CaptureNavigate />
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
  );
}

const recentList = () => within(screen.getByRole('region', { name: 'Abiertos en este celular' })).getAllByRole('listitem');

describe('change code and recent codes', () => {
  it('inside a surgery the top bar has only «Cambiar código», and it goes to the code screen', () => {
    renderAt('/plan/CIR-4821/todo');
    const links = within(screen.getByRole('banner')).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['Cambiar código']);

    fireEvent.click(links[0]);
    expect(screen.getByRole('heading', { level: 1, name: 'Escribe el código de tu cirugía' })).toBeInTheDocument();
  });

  it('the nurse list has only «Ingresar un código», and it goes to the code screen', () => {
    renderAt('/enfermeria');
    const links = within(screen.getByRole('banner')).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['Ingresar un código']);

    fireEvent.click(links[0]);
    expect(screen.getByRole('heading', { level: 1, name: 'Escribe el código de tu cirugía' })).toBeInTheDocument();
  });

  it.each(['/', '/plan/XYZ-0000', '/no-existe'])('%s has no top bar', (path) => {
    renderAt(path);
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Prepara tu procedimiento' })).not.toBeInTheDocument();
  });

  it('shows no list before any code was opened', () => {
    renderAt('/');
    expect(screen.queryByRole('heading', { name: 'Abiertos en este celular' })).not.toBeInTheDocument();
  });

  it('lists opened codes newest first, without repeats, with the procedure name, and the link opens it', () => {
    renderAt('/plan/cir-4821');
    act(() => void navigate('/plan/CIR-5530'));
    act(() => void navigate('/plan/CIR-4821/todo'));
    act(() => void navigate('/'));

    const items = recentList();
    expect(items.map((item) => within(item).getByRole('link').querySelector('strong')?.textContent)).toEqual(['CIR-4821', 'CIR-5530']);
    expect(within(items[0]).getByRole('link')).toHaveTextContent('Cirugía de vesícula ambulatoria');

    fireEvent.click(within(items[1]).getByRole('link'));
    expect(screen.getByRole('heading', { level: 1, name: 'Tu siguiente paso' })).toBeInTheDocument();
  });

  it('does not remember an unknown code', () => {
    const storage = new MemoryStorage();
    renderAt('/plan/XYZ-0000', storage);
    expect(storage.getItem(RECENT_CODES_KEY)).toBeNull();
  });

  it(`keeps at most ${MAX_RECENT_CODES} codes`, () => {
    const storage = new MemoryStorage();
    storage.setItem(RECENT_CODES_KEY, JSON.stringify(['A-1', 'A-2', 'A-3', 'A-4', 'A-5']));
    renderAt('/plan/CIR-6107', storage);
    expect(JSON.parse(storage.getItem(RECENT_CODES_KEY) ?? '[]')).toEqual(['CIR-6107', 'A-1', 'A-2', 'A-3', 'A-4']);
  });

  it('is saved on the device and «Quitar» removes one code', () => {
    const storage = new MemoryStorage();
    storage.setItem(RECENT_CODES_KEY, JSON.stringify(['CIR-5530', 'CIR-4821']));
    renderAt('/', storage);
    expect(recentList()).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: 'Quitar CIR-5530 de la lista' }));
    expect(recentList()).toHaveLength(1);
    expect(JSON.parse(storage.getItem(RECENT_CODES_KEY) ?? '[]')).toEqual(['CIR-4821']);
  });
});
