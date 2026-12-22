import { useRef } from 'react';
import { Link, Outlet, useMatch } from 'react-router';
import { getPatientByCode } from '../api';
import { useFocusOnNavigate } from '../hooks/useFocusOnNavigate';
import { DemoBar } from './DemoBar';
import { OfflineNotice } from './OfflineNotice';

export const MAIN_CONTENT_ID = 'contenido';

export function Layout() {
  const mainRef = useRef<HTMLElement>(null);
  useFocusOnNavigate(mainRef);
  // The nurse table needs more width than the patient screens.
  const isWide = useMatch('/enfermeria') !== null;
  const planMatch = useMatch('/plan/:code/*');
  const patient = planMatch?.params.code ? getPatientByCode(planMatch.params.code) : null;

  return (
    <>
      <a className="skip-link" href={`#${MAIN_CONTENT_ID}`}>
        Saltar al contenido
      </a>
      {/*
        Decision D17: one link back to the code screen, only where it is not the current page.
        Inside a surgery it is «Cambiar código»; on the nurse list, «Ingresar un código».
        A title link did the same thing, and on the code screen it pointed to itself.
      */}
      {(patient || isWide) && (
        <header className="app-bar">
          <Link to="/" className="app-bar__change">
            {patient ? 'Cambiar código' : 'Ingresar un código'}
          </Link>
        </header>
      )}
      <OfflineNotice />
      <main id={MAIN_CONTENT_ID} ref={mainRef} className={isWide ? 'page page--wide' : 'page'} tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="page text-secondary text-label">
        <p>Datos e instrucciones de ejemplo. No son indicaciones médicas reales.</p>
      </footer>
      <DemoBar />
    </>
  );
}
