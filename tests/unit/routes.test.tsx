import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router';
import { AppRoutes } from '../../src/routes';

let navigate: ReturnType<typeof useNavigate>;
function CaptureNavigate() {
  navigate = useNavigate();
  return null;
}

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <CaptureNavigate />
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('routes', () => {
  it.each([
    ['/', 'Escribe el código de tu cirugía'],
    ['/plan/CIR-4821', 'Tu siguiente paso'],
    ['/plan/CIR-4821/todo', 'Tu plan completo'],
    ['/plan/CIR-4821/acompanante', 'Lo que necesitas para acompañar a tu familiar'],
    ['/enfermeria', 'Necesita ayuda'],
    ['/no-existe', 'No encontramos esta página'],
  ])('%s shows «%s»', (path, heading) => {
    renderAt(path);
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument();
  });

  it('has a skip link to the main content', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute('href', '#contenido');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenido');
  });

  it('does not steal focus on first load', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveFocus();
  });

  it('moves focus to the new heading after navigating', () => {
    renderAt('/');
    act(() => navigate('/enfermeria'));
    expect(screen.getByRole('heading', { level: 1, name: 'Necesita ayuda' })).toHaveFocus();
  });
});
