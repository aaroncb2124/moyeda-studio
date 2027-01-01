import { NextResponse } from "next/server";
import { isSafeLeadsWebhookUrl } from "@/lib/security/contact.schema";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(): Promise<NextResponse> {
  const hasResend = Boolean(process.env.RESEND_API_KEY?.trim());
  const webhookUrl = process.env.LEADS_WEBHOOK_URL?.trim() ?? "";
  const hasSheets = Boolean(
    webhookUrl &&
      process.env.LEADS_WEBHOOK_SECRET?.trim() &&
      isSafeLeadsWebhookUrl(webhookUrl),
  );

  const contactDeliveryMode =
    hasResend && hasSheets
      ? "resend+sheets"
      : hasResend
        ? "resend"
        : hasSheets
          ? "sheets"
          : "dry-run";

  return NextResponse.json(
    {
      status: "ready",
      checks: {
        runtime: "ok",
        contactDeliveryMode,
      },
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
