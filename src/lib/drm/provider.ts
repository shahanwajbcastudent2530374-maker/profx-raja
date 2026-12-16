import crypto from "crypto";

export interface PlaybackTokenRequest {
  provider: "vdocipher" | "bunny";
  videoId: string;
  watermarkText: string;
  ttlSeconds?: number;
}

export interface PlaybackTokenResult {
  provider: "vdocipher" | "bunny";
  otp?: string;
  playbackInfo?: string;
  embedUrl?: string;
  expiresAt: string;
  isDemoFallback?: boolean;
}

/**
 * Generates a short-lived, domain-locked DRM playback token.
 * Primary: VdoCipher (Widevine / FairPlay + native dynamic watermark)
 * Fallback: Bunny Stream (SHA-256 signed embed URL)
 */
export async function generateDrmPlaybackToken({
  provider,
  videoId,
  watermarkText,
  ttlSeconds = 300,
}: PlaybackTokenRequest): Promise<PlaybackTokenResult> {
  const expiresAt = new Date(Date.now() + ttlSeconds * 1000).toISOString();

  if (provider === "vdocipher") {
    const apiSecret = process.env.VDOCIPHER_API_SECRET;
    if (apiSecret && videoId) {
      const annotate = JSON.stringify([
        {
          type: "rtext",
          text: watermarkText,
          alpha: "0.45",
          color: "0xD4A843",
          size: "14",
          interval: "5000",
        },
      ]);

      const res = await fetch(
        `https://dev.vdocipher.com/api/videos/${encodeURIComponent(videoId)}/otp`,
        {
          method: "POST",
          headers: {
            Authorization: `Apisecret ${apiSecret}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ ttl: ttlSeconds, annotate }),
        }
      );

      if (!res.ok) {
        throw new Error(`VdoCipher OTP error: ${res.status}`);
      }

      const data = await res.json();
      return {
        provider: "vdocipher",
        otp: data.otp,
        playbackInfo: data.playbackInfo,
        expiresAt,
      };
    }
  }

  if (provider === "bunny") {
    const libraryId = process.env.BUNNY_STREAM_LIBRARY_ID;
    const tokenKey = process.env.BUNNY_STREAM_TOKEN_KEY;
    if (libraryId && tokenKey && videoId) {
      const expiresUnix = Math.floor(Date.now() / 1000) + ttlSeconds;
      const token = crypto
        .createHash("sha256")
        .update(`${tokenKey}${videoId}${expiresUnix}`)
        .digest("hex");

      const embedUrl = `https://iframe.mediadelivery.net/embed/${libraryId}/${videoId}?token=${token}&expires=${expiresUnix}&autoplay=false`;
      return {
        provider: "bunny",
        embedUrl,
        expiresAt,
      };
    }
  }

  // Safe non-secret preview fallback when DRM keys are not yet configured
  return {
    provider,
    expiresAt,
    isDemoFallback: true,
  };
}
