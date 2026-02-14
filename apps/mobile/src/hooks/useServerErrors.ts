import { UseFormSetError, FieldValues, Path } from 'react-hook-form';
import { AxiosError } from 'axios';

/**
 * Extracts fieldErrors from an API error response and sets them
 * on the React Hook Form instance.
 *
 * Server returns: { "profile.fullName": "Required" }
 * This maps to: setError('fullName', { message: 'Required' })
 *
 * @param prefix - The section prefix to strip (e.g., 'profile' for profile step)
 */
export function mapServerErrors<T extends FieldValues>(
  error: AxiosError,
  setError: UseFormSetError<T>,
  prefix?: string
) {
  const fieldErrors = (error.response?.data as any)?.error?.details?.fieldErrors;
  if (!fieldErrors) return false;

  let mapped = false;
  for (const [field, message] of Object.entries(fieldErrors)) {
    // Strip prefix if provided: "profile.fullName" → "fullName"
    let formField = field;
    if (prefix && field.startsWith(`${prefix}.`)) {
      formField = field.slice(prefix.length + 1);
    }

    setError(formField as Path<T>, { message: message as string });
    mapped = true;
  }

  return mapped;
}
