import type { Metadata } from "next";
import { LegalShell } from "@/components/layout/legal-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" lastUpdated="December 2026">
      <p>
        This Privacy Policy explains how <strong>ProFx Raja</strong> ([LEGAL_ENTITY_NAME]) collects, uses, and protects your personal information in compliance with applicable Indian data protection laws (including the Digital Personal Data Protection Act).
      </p>

      <h2>1. Information We Collect</h2>
      <ul>
        <li>Identity & Contact: Full name, email address, phone number (used for account verification, forensic anti-piracy watermarks, and support).</li>
        <li>Transaction Data: Order IDs, payment status, and Razorpay reference IDs (we never store raw card/UPI credentials).</li>
        <li>Security & Device Telemetry: IP address, browser/device fingerprint, and playback audit logs to enforce our 2-device limit and prevent piracy.</li>
      </ul>

      <h2>2. How We Use Your Data</h2>
      <p>
        We use your data to deliver purchased courses/indicators/mentorship, send transactional emails and session reminders, provide customer support, and protect intellectual property.
      </p>

      <h2>3. Third-Party Processors</h2>
      <p>
        We rely on trusted infrastructure providers including Supabase (database & auth), Razorpay (payments), VdoCipher/Bunny Stream (DRM video delivery), and Resend (transactional email).
      </p>

      <h2>4. Data Deletion & Contact</h2>
      <p>
        To request data access or deletion (subject to statutory transaction record retention), email [SUPPORT_EMAIL].
      </p>
    </LegalShell>
  );
}
