import test from "node:test";
import assert from "node:assert/strict";
import { selectSessionsToEvict } from "../src/lib/security/session-policy.ts";
import { checkRateLimit } from "../src/lib/security/rate-limit.ts";
import { generateDrmPlaybackToken } from "../src/lib/drm/provider.ts";

test("selectSessionsToEvict keeps up to 2 devices and evicts oldest on 3rd", () => {
  const active = [
    {
      id: "sess-oldest",
      device_fingerprint: "fp-1",
      last_active_at: "2026-12-15T10:00:00Z",
      is_revoked: false,
    },
    {
      id: "sess-newer",
      device_fingerprint: "fp-2",
      last_active_at: "2026-12-16T10:00:00Z",
      is_revoked: false,
    },
  ];

  // Existing device does not evict
  assert.deepEqual(selectSessionsToEvict(active, "fp-2"), []);

  // 3rd device evicts the oldest session only
  assert.deepEqual(selectSessionsToEvict(active, "fp-3"), ["sess-oldest"]);
});

test("checkRateLimit enforces sliding window quota", () => {
  const key = `test_${Date.now()}`;
  const r1 = checkRateLimit({ key, limit: 2, windowMs: 10_000 });
  const r2 = checkRateLimit({ key, limit: 2, windowMs: 10_000 });
  const r3 = checkRateLimit({ key, limit: 2, windowMs: 10_000 });

  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);
  assert.equal(r3.remaining, 0);
});

test("generateDrmPlaybackToken generates signed Bunny embed URL when configured", async () => {
  process.env.BUNNY_STREAM_LIBRARY_ID = "12345";
  process.env.BUNNY_STREAM_TOKEN_KEY = "bunny_secret_key";

  const result = await generateDrmPlaybackToken({
    provider: "bunny",
    videoId: "vid_abc",
    watermarkText: "Rahul • rahul@example.com • 9876543210",
    ttlSeconds: 300,
  });

  assert.equal(result.provider, "bunny");
  assert.ok(result.embedUrl?.includes("https://iframe.mediadelivery.net/embed/12345/vid_abc?token="));
  delete process.env.BUNNY_STREAM_LIBRARY_ID;
  delete process.env.BUNNY_STREAM_TOKEN_KEY;
});
