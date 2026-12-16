import type { Metadata } from "next";
import { LegalShell } from "@/components/layout/legal-shell";

export const metadata: Metadata = {
  title: "Anti-Piracy & Content Usage Policy",
};

export default function ContentUsagePage() {
  return (
    <LegalShell title="Anti-Piracy & Content Usage Policy" lastUpdated="December 2026">
      <p>
        All video lessons, PDF playbooks, MT4/MT5 files, TradingView scripts, and mentorship recordings on <strong>ProFx Raja</strong> are protected by copyright laws and digital forensic watermarking.
      </p>

      <h2>1. Strictly Prohibited Actions</h2>
      <ul>
        <li>Screen recording, downloading, ripping, or re-streaming DRM-protected videos.</li>
        <li>Sharing, reselling, or distributing watermarked PDFs or MT4/MT5 license files on Telegram, Discord, or third-party sites.</li>
        <li>Sharing your account login or bypassing the 2-device active session limit.</li>
      </ul>

      <h2>2. Forensic Watermarking & Monitoring</h2>
      <p>
        Every video stream and downloadable PDF carries your unique identifying details (full name, email, and phone number). Unauthorized leaks are traceable directly to the originating account.
      </p>

      <h2>3. Enforcement & Legal Action</h2>
      <p>
        Any violation of this policy results in <strong>immediate permanent account ban without refund</strong>, revocation of all indicator/Telegram access, and potential civil and criminal legal action under the Indian Copyright Act, 1957 and Information Technology Act, 2000.
      </p>
    </LegalShell>
  );
}
