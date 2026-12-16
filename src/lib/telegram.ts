/**
 * Generates a single-use private Telegram channel/group invite link
 * via Telegram Bot API (`createChatInviteLink`).
 */
export async function createSingleUseTelegramInvite(
  channelId = process.env.TELEGRAM_PRIVATE_CHANNEL_ID
): Promise<string | null> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken || !channelId) {
    return null;
  }

  const expireDate = Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60; // 7 days
  const res = await fetch(
    `https://api.telegram.org/bot${botToken}/createChatInviteLink`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: channelId,
        member_limit: 1,
        expire_date: expireDate,
      }),
    }
  );

  if (!res.ok) {
    return null;
  }

  const data = await res.json();
  return data?.result?.invite_link ?? null;
}
