/**
 * Demo controls (decisions T12 and 3 of the plan): always present, collapsed at the bottom,
 * dashed so it reads as "not part of the product". Moves the simulated clock and, on a
 * patient's screens, applies or reverts the simulated date change (CA3).
 */
import { useMatch } from 'react-router';
import { getPatientByCode, getScheduleChange } from '../api';
import { formatLongDate, formatTime, parseLocalDateTime, toLocalDateTimeString } from '../domain';
import { useClock } from '../state/ClockContext';
import { useScheduleChange } from '../state/ScheduleChangeContext';

export const DEMO_PRESETS = [
  { label: 'Lunes 11 de enero, 09:00 (lista de enfermería)', value: '2027-01-11T09:00' },
  { label: 'Martes 12 de enero, 00:00 (ayuno)', value: '2027-01-12T00:00' },
  { label: 'Martes 12 de enero, 06:00 (día de la cirugía)', value: '2027-01-12T06:00' },
] as const;

export function DemoBar() {
  const { now, isSimulated, setSimulatedNow, switchToRealTime } = useClock();
  const scheduleChange = useScheduleChange();
  const match = useMatch('/plan/:code/*');
  const patient = match?.params.code ? getPatientByCode(match.params.code) : null;
  const change = patient ? getScheduleChange(patient.paciente_id) : null;
  const isApplied = patient ? scheduleChange.isChangeApplied(patient) : false;

  const nowText = `${formatLongDate(now)}, ${formatTime(now)}`;

  return (
    <details className="demo-bar">
      <summary>
        Demo · {isSimulated ? 'Hora simulada' : 'Hora real'}: <span className="demo-bar__time">{nowText}</span>
      </summary>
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
              <button type="button" className="button button--outlined" onClick={() => scheduleChange.revertChange(patient)}>
                Volver a la fecha original
              </button>
            ) : (
              <button type="button" className="button button--outlined" onClick={() => scheduleChange.applyChange(patient)}>
                Aplicar cambio de fecha
              </button>
            )}
          </fieldset>
        )}
      </div>
    </details>
  );
}
