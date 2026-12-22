import { useId, type InputHTMLAttributes, type Ref } from 'react';
import { Icon } from './Icon';

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string | null;
  ref?: Ref<HTMLInputElement>;
}

/** Outlined text field. Label, hint and error are tied to the input with aria-describedby. */
export function TextField({ label, hint, error, ...inputProps }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {hint && (
        <span className="field__hint" id={hintId}>
          {hint}
        </span>
      )}
      <input className="field__input" id={id} aria-describedby={describedBy} aria-invalid={error ? true : undefined} {...inputProps} />
      {error && (
        <p className="field__error" id={errorId}>
          <Icon name="importante" className="step-type__icon" />
          {error}
        </p>
      )}
    </div>
  );
}
