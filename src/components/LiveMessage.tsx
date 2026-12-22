/**
 * Polite live region: always in the DOM so screen readers pick up changes to its text.
 * Used to confirm actions ("Marcaste «Última comida» como hecho.").
 */
export function LiveMessage({ message, visible = false }: { message: string; visible?: boolean }) {
  return (
    <p role="status" className={visible ? 'live-message' : 'visually-hidden'}>
      {message}
    </p>
  );
}
