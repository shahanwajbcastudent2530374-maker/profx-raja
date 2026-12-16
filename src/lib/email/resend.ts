interface SendEmailParams {
  to: string | string[];
  subject: string;
  html: string;
}

/**
 * Sends transactional email via Resend REST API.
 * Gracefully no-ops in local dev if RESEND_API_KEY is not configured.
 */
export async function sendEmail({ to, subject, html }: SendEmailParams) {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.RESEND_FROM_EMAIL ?? "ProFx Raja <no-reply@profxraja.in>";

  if (!apiKey) {
    return { skipped: true };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Resend error (${res.status}): ${errText}`);
  }

  return res.json();
}

export async function sendPurchaseConfirmationEmail({
  to,
  name,
  productTitle,
  orderNumber,
  totalInr,
  invoiceUrl,
  telegramInviteLink,
}: {
  to: string;
  name: string;
  productTitle: string;
  orderNumber: string;
  totalInr: number;
  invoiceUrl: string;
  telegramInviteLink?: string | null;
}) {
  return sendEmail({
    to,
    subject: `Order Confirmed: ${productTitle} (${orderNumber})`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#0b1120;color:#f1f5f9;border-radius:12px;">
        <h2 style="color:#d4a843;margin-top:0;">Welcome to ProFx Raja, ${name || "Trader"}!</h2>
        <p>Your payment of <strong>₹${totalInr}</strong> for <strong>${productTitle}</strong> (${orderNumber}) has been verified.</p>
        <p><a href="${invoiceUrl}" style="display:inline-block;padding:10px 18px;background:#d4a843;color:#050812;text-decoration:none;border-radius:8px;font-weight:700;">View / Download Invoice</a></p>
        ${
          telegramInviteLink
            ? `<p style="margin-top:16px;">Private Telegram Community (single-use link): <a href="${telegramInviteLink}" style="color:#d4a843;">${telegramInviteLink}</a></p>`
            : ""
        }
        <p style="font-size:12px;color:#94a3b8;margin-top:24px;">Educational Disclaimer: All content is strictly for educational purposes only.</p>
      </div>
    `,
  });
}

export async function sendIndicatorGrantedEmail({
  to,
  tradingviewUsername,
  productTitle,
}: {
  to: string;
  tradingviewUsername: string;
  productTitle: string;
}) {
  return sendEmail({
    to,
    subject: `TradingView Indicator Activated: ${productTitle}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;">
        <h2>Access Granted!</h2>
        <p>Your TradingView username <strong>${tradingviewUsername}</strong> now has invite-only access to <strong>${productTitle}</strong>.</p>
        <p>Open TradingView → Indicators → Invite-only scripts to add it to your chart.</p>
      </div>
    `,
  });
}

export async function sendMentorshipReminderEmail({
  to,
  whenLabel,
  scheduledIst,
  meetingUrl,
}: {
  to: string;
  whenLabel: string;
  scheduledIst: string;
  meetingUrl: string;
}) {
  return sendEmail({
    to,
    subject: `Mentorship Reminder (${whenLabel}): ${scheduledIst}`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:600px;margin:0 auto;padding:24px;">
        <h2>1:1 Mentorship Session Reminder</h2>
        <p>Your ProFx Raja mentorship session starts in <strong>${whenLabel}</strong> (${scheduledIst}).</p>
        <p><a href="${meetingUrl}" style="display:inline-block;padding:10px 18px;background:#d4a843;color:#050812;text-decoration:none;border-radius:8px;font-weight:700;">Join Session</a></p>
      </div>
    `,
  });
}
