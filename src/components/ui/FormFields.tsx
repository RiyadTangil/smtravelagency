'use client';

import React from 'react';

const BASE_INPUT =
  'w-full rounded-10 border border-input bg-white px-3.25 py-2.5 font-sans text-14 text-ink-deep transition focus:border-blue focus:outline-none disabled:bg-paper-alt disabled:opacity-65';

export interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export function InputField({
  label,
  hint,
  error,
  className = '',
  required,
  ...rest
}: InputFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-12.5 font-semibold text-ink-muted">
      {label && (
        <span>
          {label} {required ? <span className="text-orange-deep">*</span> : null}
        </span>
      )}
      <input required={required} className={`${BASE_INPUT} ${className}`} {...rest} />
      {hint && !error && <span className="text-11.5 font-normal text-muted">{hint}</span>}
      {error && <span className="text-11.5 font-semibold text-red">{error}</span>}
    </label>
  );
}

export interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function SelectField({
  label,
  error,
  className = '',
  required,
  children,
  ...rest
}: SelectFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-12.5 font-semibold text-ink-muted">
      {label && (
        <span>
          {label} {required ? <span className="text-orange-deep">*</span> : null}
        </span>
      )}
      <select required={required} className={`${BASE_INPUT} ${className}`} {...rest}>
        {children}
      </select>
      {error && <span className="text-11.5 font-semibold text-red">{error}</span>}
    </label>
  );
}

export interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function TextareaField({
  label,
  error,
  className = '',
  required,
  ...rest
}: TextareaFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-12.5 font-semibold text-ink-muted">
      {label && (
        <span>
          {label} {required ? <span className="text-orange-deep">*</span> : null}
        </span>
      )}
      <textarea required={required} className={`${BASE_INPUT} ${className}`} {...rest} />
      {error && <span className="text-11.5 font-semibold text-red">{error}</span>}
    </label>
  );
}
