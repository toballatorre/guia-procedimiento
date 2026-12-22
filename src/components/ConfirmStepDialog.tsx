/**
 * Decision 4 of the plan: after "Ya lo hice", a dialog with "Deshacer" and "Confirmar (10)".
 * Focus starts on "Confirmar"; with no action it confirms by itself after `seconds`.
 * Both buttons work immediately. Escape undoes. The countdown number is hidden from screen
 * readers; the description announces the timeout once.
 */
import { useEffect, useId, useRef, useState } from 'react';

interface ConfirmStepDialogProps {
  stepTitle: string;
  seconds?: number;
  onConfirm: () => void;
  onUndo: () => void;
}

export const CONFIRM_SECONDS = 10;

export function ConfirmStepDialog({ stepTitle, seconds = CONFIRM_SECONDS, onConfirm, onUndo }: ConfirmStepDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [remaining, setRemaining] = useState(seconds);
  const titleId = useId();
  const descriptionId = useId();

  // Keep the latest callbacks without restarting the timer.
  const onConfirmRef = useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    confirmRef.current?.focus();
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => setRemaining((value) => value - 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  const hasConfirmed = useRef(false);
  useEffect(() => {
    if (remaining > 0 || hasConfirmed.current) return;
    hasConfirmed.current = true;
    onConfirmRef.current();
  }, [remaining]);

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        onUndo();
      }}
    >
      <h2 id={titleId}>¿Ya hiciste «{stepTitle}»?</h2>
      <p id={descriptionId}>Se confirmará en {seconds} segundos.</p>
      {/* Full-width buttons. «Confirmar» goes last, closest to the thumb, so the filled button
          closes the dialog visually; focus still starts on it. Same order on screen and for Tab. */}
      <div className="dialog__actions">
        <button type="button" className="button button--outlined" onClick={onUndo}>
          Deshacer
        </button>
        <button ref={confirmRef} type="button" className="button button--filled" onClick={onConfirm}>
          Confirmar<span aria-hidden="true"> ({Math.max(remaining, 0)})</span>
        </button>
      </div>
    </dialog>
  );
}
