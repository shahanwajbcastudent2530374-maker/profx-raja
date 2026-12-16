import { createAdminClient } from "@/lib/supabase/admin";
import { selectSessionsToEvict } from "@/lib/security/session-policy";

export { MAX_ACTIVE_DEVICES, selectSessionsToEvict } from "@/lib/security/session-policy";

/**
 * Registers or refreshes a device session in Supabase and auto-revokes
 * the oldest session if the user exceeds 2 active devices.
 */
export async function enforceDeviceSession({
  userId,
  deviceFingerprint,
  deviceLabel,
  ipAddress,
  userAgent,
}: {
  userId: string;
  deviceFingerprint: string;
  deviceLabel: string;
  ipAddress: string | null;
  userAgent: string | null;
}) {
  const admin = createAdminClient();

  const { data: activeSessions } = await admin
    .from("user_sessions")
    .select("id, device_fingerprint, last_active_at, is_revoked")
    .eq("user_id", userId)
    .eq("is_revoked", false);

  const existing = (activeSessions ?? []).find(
    (s) => s.device_fingerprint === deviceFingerprint
  );

  if (existing) {
    await admin
      .from("user_sessions")
      .update({
        last_active_at: new Date().toISOString(),
        ip_address: ipAddress,
        user_agent: userAgent,
      })
      .eq("id", existing.id);

    return { sessionId: existing.id, evictedCount: 0 };
  }

  const toEvict = selectSessionsToEvict(
    activeSessions ?? [],
    deviceFingerprint
  );

  if (toEvict.length > 0) {
    await admin
      .from("user_sessions")
      .update({
        is_revoked: true,
        revoked_reason: "Exceeded 2-device limit (auto-logged out oldest device)",
      })
      .in("id", toEvict);

    await admin.from("security_audit_logs").insert({
      user_id: userId,
      event_type: "session_auto_evicted",
      ip_address: ipAddress,
      device_fingerprint: deviceFingerprint,
      metadata: { evicted_session_ids: toEvict },
    });
  }

  const { data: created } = await admin
    .from("user_sessions")
    .insert({
      user_id: userId,
      device_fingerprint: deviceFingerprint,
      device_label: deviceLabel,
      ip_address: ipAddress,
      user_agent: userAgent,
    })
    .select("id")
    .single();

  return { sessionId: created?.id ?? null, evictedCount: toEvict.length };
}
