import type { Metadata } from "next";
import { LegalShell } from "@/components/layout/legal-shell";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Service" lastUpdated="December 2026">
      <p>
        By accessing or purchasing any course, strategy, indicator, or mentorship from <strong>ProFx Raja</strong> (&quot;[LEGAL_ENTITY_NAME]&quot;, located at [REGISTERED_ADDRESS]), you agree to be bound by these Terms of Service.
      </p>

      <h2>1. Eligibility & Account Registration</h2>
      <p>
        You must be at least 18 years old to purchase products or enroll in mentorship. You agree to provide accurate registration details including your full name, email address, and mobile phone number.
      </p>

      <h2>2. License to Digital Content</h2>
      <p>
        Upon verified payment in INR, ProFx Raja grants you a personal, non-exclusive, non-transferable, revocable license to access the purchased educational materials for your individual learning only.
      </p>

      <h2>3. Device Limits & Account Security</h2>
      <p>
        To prevent unauthorized sharing, each student account is restricted to a maximum of <strong>2 active devices</strong>. Account sharing, credential resale, or automated scraping results in immediate termination without refund.
      </p>

      <h2>4. Pricing & Payments</h2>
      <p>
        All prices are listed in Indian Rupees (INR). Payments are processed securely via Razorpay. Access is granted strictly after server-side payment verification.
      </p>

      <h2>5. Governing Law</h2>
      <p>
        These terms are governed by the laws of India, with exclusive jurisdiction in the courts of [CITY_STATE], India. Contact: [SUPPORT_EMAIL].
      </p>
    </LegalShell>
  );
}
