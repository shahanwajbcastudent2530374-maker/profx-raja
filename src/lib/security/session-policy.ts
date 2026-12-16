export const MAX_ACTIVE_DEVICES = 2;

export interface SessionRecord {
  id: string;
  device_fingerprint: string;
  last_active_at: string;
  is_revoked: boolean;
}

/**
 * Pure helper to determine which oldest sessions must be revoked
 * so total active devices never exceeds MAX_ACTIVE_DEVICES (2).
 */
export function selectSessionsToEvict(
  activeSessions: SessionRecord[],
  incomingFingerprint: string,
  maxDevices = MAX_ACTIVE_DEVICES
): string[] {
  const existing = activeSessions.find(
    (s) => s.device_fingerprint === incomingFingerprint && !s.is_revoked
  );
  if (existing) return [];

  const nonRevoked = activeSessions
    .filter((s) => !s.is_revoked)
    .sort(
      (a, b) =>
        new Date(a.last_active_at).getTime() -
        new Date(b.last_active_at).getTime()
    );

  const overflow = nonRevoked.length + 1 - maxDevices;
  if (overflow <= 0) return [];

  return nonRevoked.slice(0, overflow).map((s) => s.id);
}
