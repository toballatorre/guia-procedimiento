import { useRef } from 'react';
import { Link, Outlet } from 'react-router';
import { useFocusOnNavigate } from '../hooks/useFocusOnNavigate';
import { DemoBar } from './DemoBar';

export const MAIN_CONTENT_ID = 'contenido';

export function Layout() {
  const mainRef = useRef<HTMLElement>(null);
  useFocusOnNavigate(mainRef);

  return (
    <>
      <a className="skip-link" href={`#${MAIN_CONTENT_ID}`}>
        Saltar al contenido
      </a>
      <header className="app-bar">
        <Link to="/" className="app-bar__title">
          Prepara tu procedimiento
        </Link>
      </header>
      <main id={MAIN_CONTENT_ID} ref={mainRef} className="page" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="page text-secondary text-label">
        <p>Datos e instrucciones de ejemplo. No son indicaciones médicas reales.</p>
      </footer>
      <DemoBar />
    </>
  );
}
