import { capitalize, formatDuration, formatLongDate, formatTime, formatTimeAndDate, HELP_WINDOW_HOURS } from '../domain';
import { Icon } from '../components/Icon';
import { useNurseAlerts } from '../hooks/useNurseAlerts';

/**
 * Screens 7 and 8 (HU6, R7, CA7): the nurse's "Necesita ayuda" list.
 * Staff see the reference time (decision T13). Table on wide screens, cards on phones:
 * the explicit roles keep table semantics when CSS turns rows into blocks.
 */
export function NursePage() {
  const { now, alerts } = useNurseAlerts();

  return (
    <div className="stack--large">
      <div className="stack">
        <h1>Necesita ayuda</h1>
        <p>
          <Icon name="reloj" className="step-type__icon" /> Revisado a {formatTimeAndDate(now)}
        </p>
        <p className="text-secondary">
          Personas con cirugía en menos de {HELP_WINDOW_HOURS} horas que no han marcado un paso importante.
        </p>
      </div>

      {alerts.length === 0 ? (
        <p className="status status--done">
          <Icon name="hecho" className="step-type__icon" />
          Nadie necesita ayuda por ahora.
        </p>
      ) : (
        <>
          <p>
            <strong>{alerts.length === 1 ? '1 persona necesita ayuda' : `${alerts.length} personas necesitan ayuda`}</strong>,
            de la más urgente a la menos urgente.
          </p>
          <table className="help-table" role="table">
            <caption className="visually-hidden">Personas que necesitan ayuda, de la más urgente a la menos urgente</caption>
            <thead role="rowgroup">
              <tr role="row">
                <th role="columnheader" scope="col">Paciente</th>
                <th role="columnheader" scope="col">Procedimiento</th>
                <th role="columnheader" scope="col">Cirugía</th>
                <th role="columnheader" scope="col">Falta</th>
                <th role="columnheader" scope="col">Pasos importantes sin marcar</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {alerts.map((alert) => (
                <tr role="row" key={alert.paciente_id}>
                  <td role="cell" data-label="Paciente">
                    <strong>{alert.paciente_id}</strong>
                  </td>
                  <td role="cell" data-label="Procedimiento">
                    {alert.procedure.nombre}
                  </td>
                  <td role="cell" data-label="Cirugía">
                    {capitalize(formatLongDate(alert.start))}, {formatTime(alert.start)}
                  </td>
                  <td role="cell" data-label="Falta">
                    {formatDuration(now, alert.start)}
                  </td>
                  <td role="cell" data-label="Pasos importantes sin marcar">
                    <ul className="help-table__steps">
                      {alert.missingCriticalSteps.map((step) => (
                        <li key={step.paso_id}>
                          <Icon name="importante" className="step-type__icon" />
                          {step.titulo}
                        </li>
                      ))}
                    </ul>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}
