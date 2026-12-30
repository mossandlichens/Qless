import { cloneElement, isValidElement, useId } from 'react';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';

// One form field: shadcn Field with its label, control, help text and error, wired for
// screen readers. Required fields get a red asterisk; optional fields get no marker.
// The control (Input, Textarea, SelectTrigger...) receives id, aria-invalid, aria-required
// and aria-describedby. `name` marks it so a failed submit can focus the first error.
export function FormField({ label, required, error, description, name, children, className, labelExtra }) {
  const id = useId();
  const helpId = `${id}-help`;
  const errorId = `${id}-error`;
  const describedBy = [description && helpId, error && errorId].filter(Boolean).join(' ') || undefined;
  const control = isValidElement(children)
    ? cloneElement(children, {
        id: children.props.id ?? id,
        'aria-invalid': error ? true : undefined,
        'aria-required': required || undefined,
        'aria-describedby': describedBy,
        'data-field': name,
      })
    : children;
  return (
    <Field data-invalid={error ? true : undefined} className={className}>
      {label && (
        <FieldLabel htmlFor={children?.props?.id ?? id}>
          {required && (
            <span aria-hidden className="-mr-1 text-destructive">
              *
            </span>
          )}
          {label}
          {labelExtra}
        </FieldLabel>
      )}
      {control}
      {description && <FieldDescription id={helpId}>{description}</FieldDescription>}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </Field>
  );
}
