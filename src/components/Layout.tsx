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
        Decision D17: the top bar only exists inside a surgery, with one link, «Cambiar código».
        A title link to the code screen did the same thing, and on the code screen itself it
        pointed to the page you are on. The code is already in the page header.
      */}
      {patient && (
        <header className="app-bar">
          <Link to="/" className="app-bar__change">
            Cambiar código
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
