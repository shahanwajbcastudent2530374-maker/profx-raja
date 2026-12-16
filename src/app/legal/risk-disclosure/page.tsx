import type { Metadata } from "next";
import { LegalShell } from "@/components/layout/legal-shell";

export const metadata: Metadata = {
  title: "Risk Disclosure & Disclaimer",
  description: "Mandatory educational risk disclosure for ProFx Raja.",
};

export default function RiskDisclosurePage() {
  return (
    <LegalShell title="Risk Disclosure & Educational Disclaimer" lastUpdated="December 2026">
      <p>
        <strong>ProFx Raja</strong> (operated by <strong>[LEGAL_ENTITY_NAME]</strong>) is an educational platform dedicated to teaching technical analysis, Smart Money Concepts (SMC), ICT frameworks, and risk management.
      </p>

      <h2>1. Educational Purposes Only — Not Investment Advice</h2>
      <p>
        Nothing on this website, in our video courses, PDFs, indicators, mentorship sessions, YouTube channel (@Profx_Raja), or Telegram community (t.me/Profx_Raja) constitutes financial, investment, tax, or legal advice. ProFx Raja is <strong>not</strong> a SEBI-registered investment advisor or portfolio manager.
      </p>

      <h2>2. No Guaranteed Profits</h2>
      <p>
        Trading in Forex, Gold (XAUUSD), Commodities, Equities, and Derivatives involves substantial risk of loss and is not suitable for every individual. <strong>We never promise, imply, or guarantee fixed returns, consistent profits, or winning percentages.</strong>
      </p>

      <h2>3. Student Results & Testimonials</h2>
      <p>
        Any chart examples, case studies, or student testimonials shared on this platform represent individual educational experiences and are not typical or guaranteed outcomes. Market conditions change continuously, and past performance does not indicate future results.
      </p>

      <h2>4. Personal Responsibility</h2>
      <p>
        You are solely responsible for your own trading decisions, broker selection, regulatory compliance in India (including FEMA/RBI rules applicable to forex/derivatives), and capital risk management. Never trade with borrowed money or funds you cannot afford to lose.
      </p>
    </LegalShell>
  );
}
