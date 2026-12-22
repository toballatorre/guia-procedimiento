import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { getPatientByCode } from '../api';
import { TextField } from '../components/TextField';
import { paths } from '../routes';

const EMPTY_ERROR = 'Escribe el código de tu cirugía.';
const NOT_FOUND_ERROR = 'No encontramos ese código. Revisa los números e intenta de nuevo.';

/** Screen 1 (HU1): enter the surgery code. Lowercase and spaces are accepted. */
export function CodeEntryPage() {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const patient = code.trim() ? getPatientByCode(code) : null;
    if (!patient) {
      setError(code.trim() ? NOT_FOUND_ERROR : EMPTY_ERROR);
      inputRef.current?.focus();
      return;
    }
    navigate(paths.home(patient.codigo_cirugia));
  }

  return (
    <div className="stack--large">
      <h1>Escribe el código de tu cirugía</h1>
      <form className="stack" onSubmit={handleSubmit} noValidate>
        <TextField
          ref={inputRef}
          label="Código de tu cirugía"
          hint="Está en la hoja que te entregaron en el centro. Por ejemplo: CIR-4821"
          error={error}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
        />
        <button className="button button--filled button--block" type="submit">
          Ver mi plan
        </button>
      </form>
      <p className="text-secondary">
        ¿Eres del equipo de enfermería? <Link to={paths.nurse}>Ver la lista «Necesita ayuda»</Link>
      </p>
    </div>
  );
}
