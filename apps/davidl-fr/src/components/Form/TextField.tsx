import React from 'react';

interface TextFieldProps {
  label: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
}

export const TextField = ({
  children,
  hint,
  label,
  optional,
}: TextFieldProps) => (
  <label className="mt-6 block">
    <span className="font-semibold">{label}</span>
    {optional && (
      <>
        {' '}
        <span className="text-gray-500 dark:text-gray-400">(optional)</span>
      </>
    )}
    {hint && (
      <span className="mt-1 block text-gray-600 dark:text-gray-400">
        {hint}
      </span>
    )}
    {children}
  </label>
);
