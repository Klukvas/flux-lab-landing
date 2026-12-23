import { forwardRef, useId, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  readonly label?: string;
  readonly error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      label,
      error,
      id,
      'aria-describedby': describedBy,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const fieldId = id ?? generatedId;
    const errorId = `${fieldId}-error`;
    // Callers that render their own error text mark the field with aria-invalid instead of `error`.
    const isInvalid = Boolean(error) || ariaInvalid === true || ariaInvalid === 'true';

    return (
      <div className="space-y-1">
        {label && (
          <label
            htmlFor={fieldId}
            className="block text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={fieldId}
          aria-invalid={error ? true : ariaInvalid}
          aria-describedby={
            [describedBy, error && errorId].filter(Boolean).join(' ') || undefined
          }
          className={cn(
            'block w-full rounded-md border bg-white px-3 py-2 text-gray-900 placeholder-gray-400 transition-colors focus:outline-none focus:ring-1 dark:bg-gray-950 dark:text-gray-100 dark:placeholder-gray-500',
            isInvalid
              ? 'border-error focus:border-error focus:ring-error'
              : 'border-gray-300 focus:border-foreground focus:ring-foreground dark:border-gray-700',
            className
          )}
          {...props}
        />
        {error && (
          <p id={errorId} className="text-sm text-error">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
