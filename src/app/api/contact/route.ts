import { NextResponse } from "next/server";
import { logger } from "@/lib/observability/logger";
import {
  ContactPayloadSchema,
  MAX_CONTACT_PAYLOAD_BYTES,
  MAX_FORM_AGE_MS,
  MIN_FORM_FILL_MS,
  escapeHtml,
  hasPrototypePollutionKeys,
  isSafeLeadsWebhookUrl,
  sanitizeForSpreadsheetCell,
  type ContactPayload,
} from "@/lib/security/contact.schema";
import {
  contactRateLimiter,
  extractClientIp,
  hashIpForLog,
} from "@/lib/security/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
} as const;

const TURNSTILE_VERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TURNSTILE_TIMEOUT_MS = 4000;
const RESEND_API_URL = "https://api.resend.com/emails";
const RESEND_TIMEOUT_MS = 8000;
const SHEETS_WEBHOOK_TIMEOUT_MS = 6000;

function methodNotAllowed(): NextResponse {
  return NextResponse.json(
    { ok: false, error: "Method not allowed" },
    {
      status: 405,
      headers: {
        Allow: "POST",
        ...NO_STORE_HEADERS,
      },
    },
  );
}

export async function GET(): Promise<NextResponse> {
  return methodNotAllowed();
}

export async function PUT(): Promise<NextResponse> {
  return methodNotAllowed();
}

export async function PATCH(): Promise<NextResponse> {
  return methodNotAllowed();
}

export async function DELETE(): Promise<NextResponse> {
  return methodNotAllowed();
}

function parseAllowedOrigins(): Set<string> {
  const raw = process.env.ALLOWED_ORIGINS?.trim();
  const allowed = new Set<string>();
  if (!raw) {
    return allowed;
  }

  for (const item of raw.split(",")) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        allowed.add(parsed.origin.toLowerCase());
      }
    } catch {
      // Ignore malformed env entry
    }
  }

  return allowed;
}

function isOriginAllowed(request: Request): boolean {
  const rawOrigin = request.headers.get("origin")?.trim();
  const rawReferer = request.headers.get("referer")?.trim();
  const candidate = rawOrigin || rawReferer;

  if (!candidate) {
    return false;
  }

  let candidateUrl: URL;
  try {
    candidateUrl = new URL(candidate);
  } catch {
    return false;
  }

  if (candidateUrl.protocol !== "http:" && candidateUrl.protocol !== "https:") {
    return false;
  }

  const normalizedOrigin = candidateUrl.origin.toLowerCase();
  const configuredAllowedOrigins = parseAllowedOrigins();

  if (configuredAllowedOrigins.size > 0) {
    return configuredAllowedOrigins.has(normalizedOrigin);
  }

  const hostHeader = request.headers.get("host")?.trim();
  let expectedHost = hostHeader;
  if (!expectedHost) {
    try {
      expectedHost = new URL(request.url).host;
    } catch {
      return false;
    }
  }

  return candidateUrl.host.toLowerCase() === expectedHost.toLowerCase();
}

async function verifyTurnstileToken(
  secretKey: string,
  token: string,
  remoteIp: string,
): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TURNSTILE_TIMEOUT_MS);

  try {
    const body = new URLSearchParams({
      secret: secretKey,
      response: token,
    });
    if (remoteIp && remoteIp !== "unknown") {
      body.set("remoteip", remoteIp);
    }

    const response = await fetch(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      signal: controller.signal,
    });

    if (!response.ok) {
      return false;
    }

    const data = (await response.json()) as { success?: unknown };
    return data.success === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function buildLeadEmailHtml(payload: ContactPayload, requestId: string): string {
  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safePhone = escapeHtml(payload.phone);
  const safeService = escapeHtml(payload.service);
  const safeZone = escapeHtml(payload.zone);
  const safeArea =
    payload.areaM2 !== undefined ? escapeHtml(`${payload.areaM2} m²`) : "N/A";
  const safeFinish = payload.finish ? escapeHtml(payload.finish) : "N/A";
  const safeRange = payload.estimatedRange
    ? escapeHtml(payload.estimatedRange)
    : "N/A";
  const safeLocale = escapeHtml(payload.locale);
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, "<br />");
  const safeRequestId = escapeHtml(requestId);

  return [
    "<!doctype html>",
    '<html lang="es"><body style="font-family:system-ui,-apple-system,sans-serif;color:#1c1917;line-height:1.5;">',
    '<h2 style="margin:0 0 16px;">Nueva solicitud de proyecto — Moyeda Studio</h2>',
    '<table cellpadding="8" cellspacing="0" border="0" style="border-collapse:collapse;width:100%;max-width:640px;">',
    `<tr><td style="font-weight:600;border-bottom:1px solid #e7e5e4;">Nombre</td><td style="border-bottom:1px solid #e7e5e4;">${safeName}</td></tr>`,
    `<tr><td style="font-weight:600;border-bottom:1px solid #e7e5e4;">Correo</td><td style="border-bottom:1px solid #e7e5e4;">${safeEmail}</td></tr>`,
    `<tr><td style="font-weight:600;border-bottom:1px solid #e7e5e4;">Teléfono</td><td style="border-bottom:1px solid #e7e5e4;">${safePhone}</td></tr>`,
    `<tr><td style="font-weight:600;border-bottom:1px solid #e7e5e4;">Servicio</td><td style="border-bottom:1px solid #e7e5e4;">${safeService}</td></tr>`,
    `<tr><td style="font-weight:600;border-bottom:1px solid #e7e5e4;">Zona</td><td style="border-bottom:1px solid #e7e5e4;">${safeZone}</td></tr>`,
    `<tr><td style="font-weight:600;border-bottom:1px solid #e7e5e4;">Superficie</td><td style="border-bottom:1px solid #e7e5e4;">${safeArea}</td></tr>`,
    `<tr><td style="font-weight:600;border-bottom:1px solid #e7e5e4;">Acabado</td><td style="border-bottom:1px solid #e7e5e4;">${safeFinish}</td></tr>`,
    `<tr><td style="font-weight:600;border-bottom:1px solid #e7e5e4;">Rango estimado</td><td style="border-bottom:1px solid #e7e5e4;">${safeRange}</td></tr>`,
    `<tr><td style="font-weight:600;border-bottom:1px solid #e7e5e4;">Idioma</td><td style="border-bottom:1px solid #e7e5e4;">${safeLocale}</td></tr>`,
    `<tr><td style="font-weight:600;vertical-align:top;">Mensaje</td><td>${safeMessage}</td></tr>`,
    "</table>",
    `<p style="margin-top:20px;font-size:12px;color:#78716c;">Request ID: ${safeRequestId}</p>`,
    "</body></html>",
  ].join("");
}

function buildLeadEmailText(payload: ContactPayload, requestId: string): string {
  return [
    "Nueva solicitud de proyecto — Moyeda Studio",
    `Nombre: ${payload.name}`,
    `Correo: ${payload.email}`,
    `Teléfono: ${payload.phone}`,
    `Servicio: ${payload.service}`,
    `Zona: ${payload.zone}`,
    `Superficie: ${payload.areaM2 !== undefined ? `${payload.areaM2} m²` : "N/A"}`,
    `Acabado: ${payload.finish ?? "N/A"}`,
    `Rango estimado: ${payload.estimatedRange ?? "N/A"}`,
    `Idioma: ${payload.locale}`,
    "",
    "Mensaje:",
    payload.message,
    "",
    `Request ID: ${requestId}`,
  ].join("\n");
}

async function sendViaResend(
  apiKey: string,
  payload: ContactPayload,
  requestId: string,
): Promise<{ ok: boolean; status?: number }> {
  const fromEmail =
    process.env.CONTACT_FROM_EMAIL?.trim() ||
    "Moyeda Studio Web <no-reply@moyedastudio.com>";
  const toEmail =
    process.env.CONTACT_TO_EMAIL?.trim() || "colombresbernalaaron@gmail.com";

  const safeSubject = `Nuevo lead (${payload.service} · ${payload.zone}) — ${payload.name}`
    .replace(/[\r\n\0]/g, " ")
    .slice(0, 140);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);

  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: payload.email,
        subject: safeSubject,
        html: buildLeadEmailHtml(payload, requestId),
        text: buildLeadEmailText(payload, requestId),
      }),
      signal: controller.signal,
    });

    return { ok: response.ok, status: response.status };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

async function sendToGoogleSheetsWebhook(
  webhookUrl: string,
  webhookSecret: string,
  payload: ContactPayload,
  requestId: string,
): Promise<{ ok: boolean; status?: number }> {
  if (!isSafeLeadsWebhookUrl(webhookUrl)) {
    return { ok: false };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SHEETS_WEBHOOK_TIMEOUT_MS);

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      redirect: "follow",
      body: JSON.stringify({
        secret: webhookSecret,
        lead: {
          requestId,
          name: sanitizeForSpreadsheetCell(payload.name),
          email: sanitizeForSpreadsheetCell(payload.email),
          phone: sanitizeForSpreadsheetCell(payload.phone),
          service: sanitizeForSpreadsheetCell(payload.service),
          zone: sanitizeForSpreadsheetCell(payload.zone),
          areaM2: payload.areaM2 ?? null,
          finish: payload.finish ? sanitizeForSpreadsheetCell(payload.finish) : "N/A",
          estimatedRange: payload.estimatedRange
            ? sanitizeForSpreadsheetCell(payload.estimatedRange)
            : "N/A",
          message: sanitizeForSpreadsheetCell(payload.message),
          locale: payload.locale,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { ok: false, status: response.status };
    }

    const body = (await response.json().catch(() => null)) as { ok?: unknown } | null;
    return { ok: body ? body.ok === true : true, status: response.status };
  } catch {
    return { ok: false };
  } finally {
    clearTimeout(timer);
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const requestId =
    request.headers.get("x-request-id")?.trim() || crypto.randomUUID();
  const clientIp = extractClientIp(request.headers);
  const ipHash = hashIpForLog(clientIp);

  // 1. Enforce JSON Content-Type
  const contentType = request.headers.get("content-type")?.trim().toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) {
    logger.warn("contact_unsupported_media_type", { requestId, ipHash });
    return NextResponse.json(
      { ok: false, error: "Unsupported Media Type", requestId },
      { status: 415, headers: NO_STORE_HEADERS },
    );
  }

  // 2. Enforce Origin / Host CSRF defense
  if (!isOriginAllowed(request)) {
    logger.warn("contact_origin_rejected", {
      requestId,
      ipHash,
      hasOrigin: Boolean(request.headers.get("origin")),
    });
    return NextResponse.json(
      { ok: false, error: "Forbidden origin", requestId },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  // 3. Enforce max raw payload size (8 KB)
  const declaredLength = request.headers.get("content-length");
  if (declaredLength !== null) {
    const parsedLength = Number(declaredLength);
    if (
      Number.isFinite(parsedLength) &&
      parsedLength > MAX_CONTACT_PAYLOAD_BYTES
    ) {
      logger.warn("contact_payload_too_large_header", { requestId, ipHash });
      return NextResponse.json(
        { ok: false, error: "Payload too large", requestId },
        { status: 413, headers: NO_STORE_HEADERS },
      );
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    logger.warn("contact_body_read_failed", { requestId, ipHash });
    return NextResponse.json(
      { ok: false, error: "Invalid request body", requestId },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_CONTACT_PAYLOAD_BYTES) {
    logger.warn("contact_payload_too_large", { requestId, ipHash });
    return NextResponse.json(
      { ok: false, error: "Payload too large", requestId },
      { status: 413, headers: NO_STORE_HEADERS },
    );
  }

  // 4. Parse JSON and block prototype pollution keys
  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    logger.warn("contact_invalid_json", { requestId, ipHash });
    return NextResponse.json(
      { ok: false, error: "Malformed JSON payload", requestId },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (
    typeof parsedBody !== "object" ||
    parsedBody === null ||
    Array.isArray(parsedBody)
  ) {
    logger.warn("contact_non_object_json", { requestId, ipHash });
    return NextResponse.json(
      { ok: false, error: "Expected JSON object payload", requestId },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  if (hasPrototypePollutionKeys(parsedBody)) {
    logger.warn("contact_prototype_pollution_blocked", { requestId, ipHash });
    return NextResponse.json(
      { ok: false, error: "Invalid payload keys", requestId },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  // 5. Enforce sliding-window rate limiting per client IP
  const rateLimit = contactRateLimiter.check(clientIp);
  if (!rateLimit.allowed) {
    logger.warn("contact_rate_limited", {
      requestId,
      ipHash,
      retryAfterSeconds: rateLimit.retryAfterSeconds,
    });
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again later.", requestId },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSeconds),
          ...NO_STORE_HEADERS,
        },
      },
    );
  }

  // 6. Strict Zod schema & anti-injection validation
  const validation = ContactPayloadSchema.safeParse(parsedBody);
  if (!validation.success) {
    const failedFields = validation.error.issues.map(
      (issue) => issue.path.join(".") || "root",
    );
    logger.warn("contact_validation_failed", {
      requestId,
      ipHash,
      failedFields,
    });
    return NextResponse.json(
      { ok: false, error: "Validation failed", requestId },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  const data = validation.data;

  // 7. Honeypot trap — silent synthetic 200 so bots cannot probe or adapt
  if (data.website.trim().length > 0) {
    logger.warn("honeypot_triggered", { requestId, ipHash });
    return NextResponse.json(
      { ok: true, id: "accepted" },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  // 8. Minimum fill-time & max form age anti-bot check
  const elapsedMs = Date.now() - data.formLoadedAt;
  if (elapsedMs < MIN_FORM_FILL_MS || elapsedMs > MAX_FORM_AGE_MS) {
    logger.warn("contact_form_timing_invalid", {
      requestId,
      ipHash,
      elapsedMs,
    });
    return NextResponse.json(
      { ok: false, error: "Invalid submission timing", requestId },
      { status: 400, headers: NO_STORE_HEADERS },
    );
  }

  // 9. Optional Cloudflare Turnstile verification
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (turnstileSecret) {
    if (!data.turnstileToken || data.turnstileToken.trim().length === 0) {
      logger.warn("contact_turnstile_missing", { requestId, ipHash });
      return NextResponse.json(
        { ok: false, error: "Verification token required", requestId },
        { status: 400, headers: NO_STORE_HEADERS },
      );
    }

    const turnstileOk = await verifyTurnstileToken(
      turnstileSecret,
      data.turnstileToken,
      clientIp,
    );
    if (!turnstileOk) {
      logger.warn("contact_turnstile_failed", { requestId, ipHash });
      return NextResponse.json(
        { ok: false, error: "Human verification failed", requestId },
        { status: 403, headers: NO_STORE_HEADERS },
      );
    }
  }

  // 10. Deliver via Resend and/or Google Sheets CRM webhook (never logging raw PII)
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  const leadsWebhookUrl = process.env.LEADS_WEBHOOK_URL?.trim();
  const leadsWebhookSecret = process.env.LEADS_WEBHOOK_SECRET?.trim();
  const sheetsEnabled = Boolean(
    leadsWebhookUrl && leadsWebhookSecret && isSafeLeadsWebhookUrl(leadsWebhookUrl),
  );

  if (leadsWebhookUrl && !isSafeLeadsWebhookUrl(leadsWebhookUrl)) {
    logger.warn("contact_sheets_webhook_invalid_url", { requestId, ipHash });
  }

  type DeliveryMode = "resend+sheets" | "resend" | "sheets" | "dry-run";
  let deliveryMode: DeliveryMode = "dry-run";

  if (resendApiKey || sheetsEnabled) {
    const [resendResult, sheetsResult] = await Promise.all([
      resendApiKey
        ? sendViaResend(resendApiKey, data, requestId)
        : Promise.resolve(null),
      sheetsEnabled && leadsWebhookUrl && leadsWebhookSecret
        ? sendToGoogleSheetsWebhook(leadsWebhookUrl, leadsWebhookSecret, data, requestId)
        : Promise.resolve(null),
    ]);

    const resendOk = resendResult?.ok === true;
    const sheetsOk = sheetsResult?.ok === true;

    if (resendResult && !resendOk) {
      logger.error("contact_resend_delivery_failed", {
        requestId,
        ipHash,
        upstreamStatus: resendResult.status ?? "network_error",
      });
    }

    if (sheetsResult && !sheetsOk) {
      logger.error("contact_sheets_delivery_failed", {
        requestId,
        ipHash,
        upstreamStatus: sheetsResult.status ?? "network_error",
      });
    }

    if (!resendOk && !sheetsOk) {
      return NextResponse.json(
        { ok: false, error: "Unable to deliver inquiry at this time", requestId },
        { status: 502, headers: NO_STORE_HEADERS },
      );
    }

    deliveryMode =
      resendOk && sheetsOk
        ? "resend+sheets"
        : resendOk
          ? "resend"
          : "sheets";

    logger.info("contact_lead_delivered", {
      requestId,
      ipHash,
      service: data.service,
      zone: data.zone,
      locale: data.locale,
      deliveryMode,
    });
  } else {
    logger.info("contact_lead_dry_run", {
      requestId,
      ipHash,
      service: data.service,
      zone: data.zone,
      locale: data.locale,
      hasAreaM2: data.areaM2 !== undefined,
      deliveryMode,
    });
  }

  return NextResponse.json(
    {
      ok: true,
      requestId,
      deliveryMode,
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
