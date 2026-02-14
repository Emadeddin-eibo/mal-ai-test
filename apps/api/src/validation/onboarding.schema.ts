import { z } from 'zod';

export const onboardingDraftSchema = z.object({
  draft: z.object({
    profile: z.object({
      fullName: z.string().min(1, 'Full name is required').max(100),
      dateOfBirth: z
        .string()
        .min(1, 'Date of birth is required')
        .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date of birth must be YYYY-MM-DD format'),
      nationality: z
        .string()
        .min(1, 'Nationality is required')
        .max(2, 'Use 2-letter country code'),
    }),
    document: z.object({
      documentType: z.enum(['PASSPORT', 'NATIONAL_ID', 'DRIVERS_LICENSE'], {
        error: 'Invalid document type',
      }),
      documentNumber: z.string().min(1, 'Document number is required').max(20),
    }),
    address: z.object({
      addressLine1: z.string().min(1, 'Address is required').max(200),
      city: z.string().min(1, 'City is required').max(100),
      country: z.string().min(1, 'Country is required').max(2, 'Use 2-letter country code'),
    }),
    consents: z.object({
      termsAccepted: z.literal(true, {
        error: 'Terms must be accepted',
      }),
    }),
  }),
});

/**
 * Convert Zod errors to our stable fieldErrors format.
 * e.g., { "profile.fullName": "Full name is required" }
 */
export function zodToFieldErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    // Path like ["draft", "profile", "fullName"] → "profile.fullName"
    const path = issue.path.slice(1).join('.'); // skip "draft" prefix
    fieldErrors[path] = issue.message;
  }
  return fieldErrors;
}
