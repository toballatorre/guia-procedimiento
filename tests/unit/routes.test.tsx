/**
 * What: each route opens its screen; unknown codes and pages get a clear message; focus and skip link.
 * Why: routing is where links break silently. Focus management is invisible with a mouse but decides
 *      whether keyboard and screen reader users know the screen changed.
 * Covers: R6 · CA5 (in part) · WCAG 2.4.1 (skip link) · HU1 (unknown code)
 */
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router';
import { AppRoutes } from '../../src/routes';
import { AppProviders } from '../../src/state/AppProviders';

let navigate: ReturnType<typeof useNavigate>;
function CaptureNavigate() {
  navigate = useNavigate();
  return null;
}

function renderAt(path: string) {
  return render(
    <AppProviders storage={null}>
      <MemoryRouter initialEntries={[path]}>
        <CaptureNavigate />
        <AppRoutes />
      </MemoryRouter>
    </AppProviders>,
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

  it.each(['/plan/XYZ-0000', '/plan/XYZ-0000/todo', '/plan/XYZ-0000/acompanante'])(
    '%s with an unknown code shows «No encontramos esa cirugía»',
    (path) => {
      renderAt(path);
      expect(screen.getByRole('heading', { level: 1, name: 'No encontramos esa cirugía' })).toBeInTheDocument();
      expect(screen.getByText(/«XYZ-0000»/)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Escribir otro código' })).toHaveAttribute('href', '/');
    },
  );

  it('accepts a lowercase code with spaces and shows the canonical code', () => {
    renderAt('/plan/%20cir-4821%20/todo');
    expect(screen.getByRole('heading', { level: 1, name: 'Tu plan completo' })).toBeInTheDocument();
    expect(screen.getByText('Cirugía CIR-4821')).toBeInTheDocument();
  });

  it('shows the generic 404 for an unknown sub-page of a valid plan', () => {
    renderAt('/plan/CIR-4821/otra-cosa');
    expect(screen.getByRole('heading', { level: 1, name: 'No encontramos esta página' })).toBeInTheDocument();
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
