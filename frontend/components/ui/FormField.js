'use client';

import { useId } from 'react';

/**
 * Accessible form control: label is bound to the input, help and error text
 * are announced through aria-describedby, and errors are flagged with aria-invalid.
 */
export default function FormField({ label, name, error, help, required, as: Tag = 'input', className = '', children, ...rest }) {
  const id = useId();
  const describedBy = [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">
        {label}
        {required && <span aria-hidden="true" className="text-red-700"> *</span>}
      </label>
      <Tag
        id={id}
        name={name}
        required={required}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        className={Tag === 'input' && rest.type === 'checkbox' ? 'h-4 w-4' : 'field'}
        {...rest}
      >
        {children}
      </Tag>
      {help && <p id={`${id}-help`} className="mt-1 text-sm text-muted">{help}</p>}
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}

/** First validation message for a field from a Laravel `errors` object. */
export const firstError = (errors, name) => errors?.[name]?.[0] ?? (typeof errors?.[name] === 'string' ? errors[name] : undefined);
