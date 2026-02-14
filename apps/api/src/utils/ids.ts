let userCounter = 1; // starts at 1 because USR-001 is seeded
let submissionCounter = 0;

export function generateUserId(): string {
  userCounter++;
  return `USR-${userCounter.toString().padStart(3, '0')}`;
}

export function generateSubmissionId(): string {
  submissionCounter++;
  return `SUB-${submissionCounter.toString().padStart(3, '0')}`;
}
