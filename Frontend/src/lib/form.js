import { useCallback, useState } from 'react';

// A small form helper for shadcn fields: values, errors from a zod schema, and a submit
// handler that validates, shows every error and moves focus to the first one (so it is
// announced). Controls are found by their data-field attribute (see FormField).
export function useForm({ initial, schema }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const setValue = useCallback((name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  }, []);

  // For <Input {...bind('email')} />.
  const bind = (name) => ({
    name,
    value: values[name] ?? '',
    onChange: (e) => setValue(name, e.target.value),
  });

  const validate = () => {
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      return result.data;
    }
    const next = {};
    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (key !== undefined && !next[key]) next[key] = issue.message;
    }
    setErrors(next);
    const first = Object.keys(values).find((k) => next[k]) ?? Object.keys(next)[0];
    requestAnimationFrame(() => document.querySelector(`[data-field="${first}"]`)?.focus());
    return null;
  };

  const handleSubmit = (onValid) => (e) => {
    e?.preventDefault?.();
    const data = validate();
    if (data) onValid(data);
  };

  return { values, setValues, setValue, bind, errors, setErrors, handleSubmit, reset: () => (setValues(initial), setErrors({})) };
}
