/**
 * Demo controls (decisions T12 and 3 of the plan): a small floating «Demo» button in the
 * bottom corner opens a dashed panel, so it reads as "not part of the product". The panel moves
 * the simulated clock and, on a patient's screens, applies or reverts the date change (CA3).
 *
 * A full-width sticky bar was tried first: on phones it covered «Ya lo hice» (WCAG 2.5.8 and
 * 2.4.11, found by axe in CA6). The button is small, and the page keeps room below it.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { useMatch } from 'react-router';
import { getPatientByCode, getScheduleChange } from '../api';
import { formatLongDate, formatTime, parseLocalDateTime, toLocalDateTimeString } from '../domain';
import { useClock } from '../state/ClockContext';
import { Icon } from './Icon';
import { useScheduleChange } from '../state/ScheduleChangeContext';
import { useScheduleChangeActions } from '../hooks/useScheduleChangeActions';

export const DEMO_PRESETS = [
  { label: 'Lunes 11 de enero, 09:00 (lista de enfermería)', value: '2027-01-11T09:00' },
  { label: 'Martes 12 de enero, 00:00 (ayuno)', value: '2027-01-12T00:00' },
  { label: 'Martes 12 de enero, 06:00 (día de la cirugía)', value: '2027-01-12T06:00' },
] as const;

export function DemoBar() {
  const { now, isSimulated, setSimulatedNow, switchToRealTime } = useClock();
  const scheduleChange = useScheduleChange();
  const changeActions = useScheduleChangeActions();
  const match = useMatch('/plan/:code/*');
  const patient = match?.params.code ? getPatientByCode(match.params.code) : null;
  const change = patient ? getScheduleChange(patient.paciente_id) : null;
  const isApplied = patient ? scheduleChange.isChangeApplied(patient) : false;

  const nowText = `${formatLongDate(now)}, ${formatTime(now)}`;
  const modeText = isSimulated ? 'Hora simulada' : 'Hora real';

  const [isOpen, setIsOpen] = useState(false);
  const panelId = useId();
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hasToggled = useRef(false);

  // Opening moves focus into the panel; closing returns it to the button (not on first load).
  useEffect(() => {
    if (!hasToggled.current) return;
    if (isOpen) panelRef.current?.focus();
    else buttonRef.current?.focus();
  }, [isOpen]);

  function toggle(open: boolean) {
    hasToggled.current = true;
    setIsOpen(open);
  }

  return (
    <div className="demo">
      {isOpen && (
        <section
          id={panelId}
          ref={panelRef}
          className="demo-panel"
          aria-labelledby={titleId}
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === 'Escape') toggle(false);
          }}
        >
          <div className="demo-panel__header">
            <h2 className="demo-panel__title" id={titleId}>
              Demo · {modeText}: <span className="demo-bar__time">{nowText}</span>
            </h2>
            <button type="button" className="button button--text" onClick={() => toggle(false)}>
              Cerrar
            </button>
          </div>
      <div className="demo-bar__body">
        <fieldset className="demo-bar__group">
          <legend>Mover la hora</legend>
          {DEMO_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              className="button button--outlined"
              aria-pressed={isSimulated && toLocalDateTimeString(now) === preset.value}
              onClick={() => setSimulatedNow(parseLocalDateTime(preset.value))}
            >
              {preset.label}
            </button>
          ))}
          <label className="field">
            <span className="field__label">Otra hora</span>
            <input
              className="field__input demo-bar__input"
              type="datetime-local"
              value={toLocalDateTimeString(now)}
              onChange={(event) => {
                try {
                  setSimulatedNow(parseLocalDateTime(event.target.value));
                } catch {
                  // Incomplete or non-existent time while typing: keep the current one.
                }
              }}
            />
          </label>
          <button type="button" className="button button--text" onClick={switchToRealTime} disabled={!isSimulated}>
            Usar hora real
          </button>
        </fieldset>

        {patient && change && (
          <fieldset className="demo-bar__group">
            <legend>Cambio de fecha de {patient.codigo_cirugia}</legend>
            <p>
              {isApplied ? 'Aplicado' : 'Sin aplicar'}: {change.motivo}, nueva hora {formatLongDate(parseLocalDateTime(change.nuevo_inicio))} a las{' '}
              {formatTime(parseLocalDateTime(change.nuevo_inicio))}.
            </p>
            {isApplied ? (
              <button type="button" className="button button--outlined" onClick={() => changeActions.revertChange(patient)}>
                Volver a la fecha original
              </button>
            ) : (
              <button type="button" className="button button--outlined" onClick={() => changeActions.applyChange(patient)}>
                Aplicar cambio de fecha
              </button>
            )}
          </fieldset>
        )}
      </div>
        </section>
      )}
      <button
        ref={buttonRef}
        type="button"
        className="demo-fab"
        // Hidden while the panel is open: the panel has its own «Cerrar» and Escape.
        hidden={isOpen}
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => toggle(!isOpen)}
      >
        <Icon name="reloj" className="button__icon" />
        Demo
        {/* The time is in the name for screen readers; on screen it stays small (in the panel). */}
        <span className="visually-hidden">
          {' '}
          ({modeText.toLowerCase()}: {nowText})
        </span>
      </button>
    </div>
  );
}
