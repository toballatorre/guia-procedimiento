import { addMinutes } from 'date-fns';
import { useState } from 'react';
import { Link } from 'react-router';
import { getFacility, getFacilityAddress } from '../api';
import { Icon } from '../components/Icon';
import { LiveMessage } from '../components/LiveMessage';
import { DateChangeBanner } from '../components/PatientHeader';
import { usePatient } from '../components/PatientRoute';
import { formatDuration, formatStepTime, formatTimeAndDate } from '../domain';
import { usePatientSchedule } from '../hooks/usePatientSchedule';
import { paths } from '../routes';

/** Every procedure has this step ("Llegar al centro"); its time is what the companion needs most. */
const ARRIVAL_STEP_ID = 'S5';

/**
 * Screens 5 and 6 (HU4): what the companion needs, and a way to send it.
 * «Compartir el plan» uses the Web Share API; without it, it copies the link (decision T10).
 */
export function CompanionPage() {
  const patient = usePatient();
  const schedule = usePatientSchedule(patient);
  const facility = getFacility();
  const address = getFacilityAddress();
  const code = patient.codigo_cirugia;
  const arrival = schedule.schedule.find((step) => step.paso_id === ARRIVAL_STEP_ID);
  const toBring = schedule.schedule.filter((step) => step.tipo === 'llevar');
  const end = addMinutes(schedule.start, schedule.procedure.duracion_estimada_min);

  return (
    <div className="stack--large">
      <div className="stack">
        <h1>Lo que necesitas para acompañar a tu familiar</h1>
        <p className="text-secondary">
          {schedule.procedure.nombre} · Código {code}
        </p>
      </div>

      <DateChangeBanner code={code} schedule={schedule} />

      <section className="card stack" aria-labelledby="companion-when">
        <h2 id="companion-when">Cuándo</h2>
        {arrival && (
          <p className="next-step__when">
            Llegar {formatStepTime(arrival.tipo, arrival.at).replace(/^A /, 'a ')}
          </p>
        )}
        <p>
          La cirugía empieza a {formatTimeAndDate(schedule.start)} y dura cerca de {formatDuration(schedule.start, end)}.
        </p>
      </section>

      <section className="card stack" aria-labelledby="companion-where">
        <h2 id="companion-where">Dónde</h2>
        <address className="companion-address">
          <strong>{facility.nombre}</strong>
          <br />
          {address.streetAndCommune}
          <br />
          {address.regionLabel}
        </address>
        <p>
          <strong>Recepción:</strong> {facility.recepcion}
        </p>
      </section>

      <section className="card stack" aria-labelledby="companion-bring">
        <h2 id="companion-bring">Qué llevar</h2>
        <ul className="companion-list">
          {toBring.map((step) => (
            <li key={step.paso_id}>
              <strong>{step.titulo}.</strong> {step.texto_simple}
            </li>
          ))}
        </ul>
      </section>

      <ShareButton code={code} />

      <Link className="button button--text button--block" to={paths.home(code)}>
        Ver el siguiente paso de la persona operada
      </Link>
      <p className="text-secondary">Si tienes dudas, llama al centro.</p>
    </div>
  );
}

type ShareResult = 'idle' | 'copied' | 'manual';

function ShareButton({ code }: { code: string }) {
  const [result, setResult] = useState<ShareResult>('idle');
  const url = `${window.location.origin}${paths.companion(code)}`;

  async function handleShare() {
    const data = { title: 'Plan de la cirugía', text: 'Lo que necesitas para acompañar a tu familiar', url };
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(data);
        setResult('idle');
        return;
      } catch (error) {
        // The person closed the share sheet: nothing to report.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setResult('copied');
    } catch {
      setResult('manual');
    }
  }

  const message = result === 'copied' ? 'Enlace copiado. Pégalo en un mensaje para tu familiar.' : '';

  return (
    <div className="stack">
      <button className="button button--filled button--block" type="button" onClick={handleShare}>
        <Icon name="compartir" className="button__icon" />
        Compartir el plan
      </button>
      <LiveMessage message={message} visible={result === 'copied'} />
      {result === 'manual' && (
        <p>
          Copia este enlace y envíalo: <span className="share-url">{url}</span>
        </p>
      )}
    </div>
  );
}
