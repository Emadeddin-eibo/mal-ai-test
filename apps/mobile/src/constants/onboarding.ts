export const ONBOARDING_STEPS = [
  { key: 'profile', label: 'Profile', route: 'profile' },
  { key: 'document', label: 'Document', route: 'document' },
  { key: 'address', label: 'Address', route: 'address' },
  { key: 'consents', label: 'Consents', route: 'consents' },
  { key: 'review', label: 'Review', route: 'review' },
] as const;

export const TOTAL_STEPS = ONBOARDING_STEPS.length;

export const DOCUMENT_TYPES = [
  { label: 'Passport', value: 'PASSPORT' as const },
  { label: 'National ID', value: 'NATIONAL_ID' as const },
  { label: "Driver's License", value: 'DRIVERS_LICENSE' as const },
];

export const COUNTRIES = [
  { label: 'United States', value: 'US' },
  { label: 'United Kingdom', value: 'GB' },
  { label: 'France', value: 'FR' },
  { label: 'Germany', value: 'DE' },
  { label: 'Canada', value: 'CA' },
  { label: 'Australia', value: 'AU' },
  { label: 'Japan', value: 'JP' },
  { label: 'Brazil', value: 'BR' },
];
