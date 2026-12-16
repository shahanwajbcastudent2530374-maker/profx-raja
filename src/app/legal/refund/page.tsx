import type { Metadata } from "next";
import { LegalShell } from "@/components/layout/legal-shell";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy",
};

export default function RefundPage() {
  return (
    <LegalShell title="Refund & Cancellation Policy" lastUpdated="December 2026">
      <p>
        At <strong>ProFx Raja</strong>, all courses, strategy PDFs, and TradingView/MT4/MT5 indicators are digital intellectual property delivered immediately upon payment verification.
      </p>

      <h2>1. Digital Courses, PDFs & Indicators</h2>
      <p>
        Due to the instant, irrevocable nature of digital content access, <strong>all sales of video courses, strategy bundles, and indicators are final and non-refundable</strong>, except in cases of duplicate payment or an unresolved platform technical failure verified by our support team within 48 hours of purchase.
      </p>

      <h2>2. 1:1 & Cohort Mentorship</h2>
      <ul>
        <li>Rescheduling: Confirmed 1:1 sessions may be rescheduled up to 12 hours prior to the scheduled IST slot.</li>
        <li>No-Shows: Missing a booked session without prior notice counts as a completed session.</li>
        <li>Cancellations: Once mentorship onboarding or the first session has begun, fees are non-refundable.</li>
      </ul>

      <h2>3. Policy Violations</h2>
      <p>
        Accounts terminated due to piracy, screen recording, or credential sharing are permanently banned without any refund. For billing disputes, contact [SUPPORT_EMAIL] with your Order ID.
      </p>
    </LegalShell>
  );
}
