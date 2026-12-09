import { getFieldErrors } from '../api/client';

// Shows Laravel/Django 422 validation messages under the matching form fields.
export function applyServerErrors(form, error) {
  const fields = Object.entries(getFieldErrors(error)).map(([name, errors]) => ({ name, errors }));
  form.setFields(fields);
  return fields.length > 0;
}

export const passwordRules = [
  { required: true, message: 'Please enter a password' },
  { min: 8, message: 'Password must be at least 8 characters' },
];

export const confirmPasswordRules = (field = 'password') => [
  { required: true, message: 'Please confirm the password' },
  ({ getFieldValue }) => ({
    validator: (_, value) =>
      !value || getFieldValue(field) === value
        ? Promise.resolve()
        : Promise.reject(new Error('Passwords do not match')),
  }),
];
