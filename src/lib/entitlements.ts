import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSingleUseTelegramInvite } from "@/lib/telegram";
import { sendPurchaseConfirmationEmail } from "@/lib/email/resend";

interface FulfillParams {
  orderId: string;
  razorpayPaymentId: string;
  source: "verify_api" | "webhook" | "admin";
}

/**
 * Idempotently marks an order as paid and grants all product/bundle entitlements,
 * TradingView indicator queue entries, and MT4/MT5 license keys.
 */
export async function fulfillPaidOrder({
  orderId,
  razorpayPaymentId,
  source,
}: FulfillParams) {
  const admin = createAdminClient();

  const { data: order, error: orderErr } = await admin
    .from("orders")
    .select("*, products(*, product_types(*)), profiles(full_name, email)")
    .eq("id", orderId)
    .single();

  if (orderErr || !order) {
    throw new Error(`Order not found: ${orderId}`);
  }

  if (order.status === "paid") {
    return { alreadyPaid: true, order };
  }

  const invoiceNumber =
    order.invoice_number ??
    `INV-${new Date().getFullYear()}-${order.order_number.slice(-6)}`;

  const { error: updateErr } = await admin
    .from("orders")
    .update({
      status: "paid",
      razorpay_payment_id: razorpayPaymentId,
      invoice_number: invoiceNumber,
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  if (updateErr) throw updateErr;

  await admin.from("order_status_history").insert({
    order_id: orderId,
    from_status: order.status,
    to_status: "paid",
    source,
    note: `Payment verified (${razorpayPaymentId})`,
  });

  if (order.coupon_id) {
    const { data: coupon } = await admin
      .from("coupons")
      .select("used_count")
      .eq("id", order.coupon_id)
      .single();
    if (coupon) {
      await admin
        .from("coupons")
        .update({ used_count: (coupon.used_count ?? 0) + 1 })
        .eq("id", order.coupon_id);
    }
  }

  // Gather target product(s): main product + any bundle items
  const productIdsToGrant: string[] = [order.product_id];
  const { data: bundleRows } = await admin
    .from("bundle_items")
    .select("included_product_id")
    .eq("bundle_product_id", order.product_id);

  if (bundleRows?.length) {
    for (const row of bundleRows) {
      if (!productIdsToGrant.includes(row.included_product_id)) {
        productIdsToGrant.push(row.included_product_id);
      }
    }
  }

  const { data: targetProducts } = await admin
    .from("products")
    .select("id, product_types(delivery_kind)")
    .in("id", productIdsToGrant);

  for (const prod of targetProducts ?? []) {
    const { data: entitlement } = await admin
      .from("user_entitlements")
      .upsert(
        {
          user_id: order.user_id,
          product_id: prod.id,
          order_id: order.id,
          status: "active",
          granted_at: new Date().toISOString(),
        },
        { onConflict: "user_id,product_id" }
      )
      .select("id")
      .single();

    const deliveryKind = (
      prod.product_types as unknown as { delivery_kind?: string } | null
    )?.delivery_kind;

    if (deliveryKind === "indicator_tv" && order.tradingview_username) {
      const expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
      await admin.from("indicator_access_requests").insert({
        entitlement_id: entitlement?.id ?? null,
        user_id: order.user_id,
        product_id: prod.id,
        tradingview_username: order.tradingview_username,
        plan_duration: "yearly",
        status: "pending",
        expires_at: expiresAt.toISOString(),
      });
    }

    if (deliveryKind === "indicator_mt") {
      const licenseKey = `PROFX-MT-${crypto
        .randomBytes(6)
        .toString("hex")
        .toUpperCase()}`;
      await admin.from("mt_license_keys").insert({
        entitlement_id: entitlement?.id ?? null,
        user_id: order.user_id,
        product_id: prod.id,
        license_key: licenseKey,
      });
    }
  }

  // Auto-generate single-use Telegram invite if channel configured
  const channelId =
    (order.products as { telegram_channel_id?: string | null } | null)
      ?.telegram_channel_id ?? process.env.TELEGRAM_PRIVATE_CHANNEL_ID;
  let telegramInviteLink: string | null = null;
  if (channelId) {
    telegramInviteLink = await createSingleUseTelegramInvite(channelId).catch(
      () => null
    );
    if (telegramInviteLink) {
      await admin.from("telegram_invites").insert({
        user_id: order.user_id,
        order_id: order.id,
        channel_id: channelId,
        invite_link: telegramInviteLink,
      });
    }
  }

  // Auto-send purchase confirmation + invoice email
  const customerProfile = order.profiles as {
    full_name?: string;
    email?: string;
  } | null;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  if (customerProfile?.email) {
    await sendPurchaseConfirmationEmail({
      to: customerProfile.email,
      name: customerProfile.full_name ?? "Trader",
      productTitle:
        (order.products as { title?: string } | null)?.title ??
        "ProFx Raja Program",
      orderNumber: order.order_number,
      totalInr: order.total_inr,
      invoiceUrl: `${appUrl}/api/invoices/${order.id}`,
      telegramInviteLink,
    }).catch(() => {});
  }

  return { alreadyPaid: false, order };
}

export async function revokeOrderEntitlements({
  orderId,
  reason,
}: {
  orderId: string;
  reason: string;
}) {
  const admin = createAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select("id, status")
    .eq("id", orderId)
    .single();

  if (!order) return;

  await admin
    .from("orders")
    .update({ status: "refunded", updated_at: new Date().toISOString() })
    .eq("id", orderId);

  await admin.from("order_status_history").insert({
    order_id: orderId,
    from_status: order.status,
    to_status: "refunded",
    source: "webhook",
    note: reason,
  });

  await admin
    .from("user_entitlements")
    .update({ status: "revoked" })
    .eq("order_id", orderId);
}
