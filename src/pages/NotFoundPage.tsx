import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <>
      <h1>No encontramos esta página</h1>
      <p>Puede que el enlace esté incompleto.</p>
      <Link to="/" className="button button--filled">
        Volver al inicio
      </Link>
    </>
  );
}
