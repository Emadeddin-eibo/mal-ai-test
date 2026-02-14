/**
 * Check if a session token is expired or about to expire.
 * Adds a small buffer (30 seconds) to avoid borderline failures.
 */
export function isTokenExpired(expiresAt: string, bufferMs = 30_000): boolean {
  const expiryTime = new Date(expiresAt).getTime();
  const now = Date.now();
  return now >= expiryTime - bufferMs;
}
