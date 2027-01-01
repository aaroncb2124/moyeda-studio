import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET as healthGet } from "@/app/api/health/route";
import { GET as readyGet } from "@/app/api/ready/route";
import { GET as contactGet, POST as contactPost, PUT as contactPut } from "@/app/api/contact/route";
import { buildLogEntry, sanitizeForLog } from "@/lib/observability/logger";
import {
  ContactPayloadSchema,
  MAX_CONTACT_PAYLOAD_BYTES,
  containsDangerousPattern,
  escapeHtml,
  hasPrototypePollutionKeys,
  isSafeLeadsWebhookUrl,
  normalizePlainText,
  sanitizeForSpreadsheetCell,
} from "@/lib/security/contact.schema";
import { contactRateLimiter } from "@/lib/security/rate-limit";

function createValidPayload(overrides: Record<string, unknown> = {}) {
  return {
    name: "Ana Sofía Garza",
    email: "ana.garza@ejemplo.mx",
    phone: "+52 844 563 5791",
    service: "llave-en-mano",
    zone: "saltillo",
    areaM2: 260,
    finish: "residencial-plus",
    estimatedRange: "$5,000,000 – $7,000,000 MXN",
    message:
      "Hola, buscamos cotizar una residencia de dos niveles en el norte de Saltillo con patio interior.",
    locale: "es",
    website: "",
    formLoadedAt: Date.now() - 10_000,
    ...overrides,
  };
}

function buildContactRequest(
  rawBody: string,
  options?: {
    contentType?: string;
    origin?: string | null;
    host?: string;
    ip?: string;
    extraHeaders?: Record<string, string>;
  },
): Request {
  const headers = new Headers();
  if (options?.contentType !== undefined) {
    headers.set("content-type", options.contentType);
  } else {
    headers.set("content-type", "application/json; charset=utf-8");
  }

  if (options?.origin === undefined) {
    headers.set("origin", "http://localhost:3000");
  } else if (options.origin !== null) {
    headers.set("origin", options.origin);
  }

  headers.set("host", options?.host ?? "localhost:3000");
  headers.set("x-forwarded-for", options?.ip ?? "203.0.113.10");

  if (options?.extraHeaders) {
    for (const [k, v] of Object.entries(options.extraHeaders)) {
      headers.set(k, v);
    }
  }

  return new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers,
    body: rawBody,
  });
}

describe("Contact API & AppSec Controls", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    contactRateLimiter.reset();
    delete process.env.RESEND_API_KEY;
    delete process.env.TURNSTILE_SECRET_KEY;
    process.env.ALLOWED_ORIGINS = "http://localhost:3000";
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("accepts a valid submission in dry-run mode with no-store header", async () => {
    const req = buildContactRequest(JSON.stringify(createValidPayload()));
    const res = await contactPost(req);
    const json = (await res.json()) as Record<string, unknown>;

    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(json.ok).toBe(true);
    expect(json.deliveryMode).toBe("dry-run");
    expect(typeof json.requestId).toBe("string");
  });

  it("rejects non-POST methods with 405 and Allow: POST", async () => {
    const getRes = await contactGet();
    expect(getRes.status).toBe(405);
    expect(getRes.headers.get("allow")).toBe("POST");

    const putRes = await contactPut();
    expect(putRes.status).toBe(405);
    expect(putRes.headers.get("allow")).toBe("POST");
  });

  it("rejects non-JSON Content-Type with 415", async () => {
    const req = buildContactRequest(JSON.stringify(createValidPayload()), {
      contentType: "text/plain",
    });
    const res = await contactPost(req);
    expect(res.status).toBe(415);
  });

  it("rejects invalid or missing Origin with 403", async () => {
    const evilOriginReq = buildContactRequest(
      JSON.stringify(createValidPayload()),
      { origin: "https://evil.attacker.example" },
    );
    const evilRes = await contactPost(evilOriginReq);
    expect(evilRes.status).toBe(403);

    const missingOriginReq = buildContactRequest(
      JSON.stringify(createValidPayload()),
      { origin: null },
    );
    const missingRes = await contactPost(missingOriginReq);
    expect(missingRes.status).toBe(403);
  });

  it("rejects oversized body (>8KB) with 413", async () => {
    const hugePayload = JSON.stringify(
      createValidPayload({
        message: "A".repeat(MAX_CONTACT_PAYLOAD_BYTES + 256),
      }),
    );
    const req = buildContactRequest(hugePayload);
    const res = await contactPost(req);
    expect(res.status).toBe(413);
  });

  it("blocks XSS payloads (<script>, <img onerror=...>, obfuscated tags)", async () => {
    const payloads = [
      createValidPayload({
        message: "Proyecto nuevo <script>alert(1)</script> en Saltillo",
      }),
      createValidPayload({
        message: 'Referencia <img src=x onerror="alert(1)"> casa residencial',
      }),
      createValidPayload({
        message: "Mira esto <scr\u200Bipt>alert(1)</script> en detalle",
      }),
      createValidPayload({
        name: "<b>Admin</b>",
      }),
    ];

    for (let i = 0; i < payloads.length; i += 1) {
      const req = buildContactRequest(JSON.stringify(payloads[i]), {
        ip: `198.51.100.${i + 1}`,
      });
      const res = await contactPost(req);
      expect(res.status).toBe(400);
    }
  });

  it("blocks SQL injection probes", async () => {
    const sqliPayloads = [
      createValidPayload({
        message: "Quiero cotizar ' OR '1'='1; DROP TABLE users;-- en Saltillo",
      }),
      createValidPayload({
        message: "Consulta de obra UNION SELECT password FROM accounts",
      }),
    ];

    for (let i = 0; i < sqliPayloads.length; i += 1) {
      const req = buildContactRequest(JSON.stringify(sqliPayloads[i]), {
        ip: `198.51.100.${20 + i}`,
      });
      const res = await contactPost(req);
      expect(res.status).toBe(400);
    }
  });

  it("blocks CRLF email header injection in single-line and multiline fields", async () => {
    const crlfEmailReq = buildContactRequest(
      JSON.stringify(
        createValidPayload({
          email: "evil@x.com\r\nBcc:victim@y.com",
        }),
      ),
      { ip: "198.51.100.30" },
    );
    expect((await contactPost(crlfEmailReq)).status).toBe(400);

    const headerInMessageReq = buildContactRequest(
      JSON.stringify(
        createValidPayload({
          message: "Hola equipo\nBcc: victim@y.com\nContent-Type: text/html",
        }),
      ),
      { ip: "198.51.100.31" },
    );
    expect((await contactPost(headerInMessageReq)).status).toBe(400);
  });

  it("blocks prototype pollution JSON payloads", async () => {
    const rawProtoJson = JSON.stringify(createValidPayload()).replace(
      "{",
      '{"__proto__":{"isAdmin":true},',
    );
    expect(hasPrototypePollutionKeys(JSON.parse(rawProtoJson))).toBe(true);

    const req = buildContactRequest(rawProtoJson, { ip: "198.51.100.40" });
    const res = await contactPost(req);
    expect(res.status).toBe(400);

    const nestedConstructor =
      '{"nested":{"constructor":{"prototype":{"polluted":true}}}}';
    expect(hasPrototypePollutionKeys(JSON.parse(nestedConstructor))).toBe(true);
  });

  it("blocks unknown extra fields (mass assignment via Zod .strict())", async () => {
    const req = buildContactRequest(
      JSON.stringify(
        createValidPayload({
          isAdmin: true,
          internalRole: "superuser",
        }),
      ),
      { ip: "198.51.100.50" },
    );
    const res = await contactPost(req);
    expect(res.status).toBe(400);
  });

  it("returns silent 200 without sending when honeypot field is filled", async () => {
    process.env.RESEND_API_KEY = "re_test_dummy_key";
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const req = buildContactRequest(
      JSON.stringify(
        createValidPayload({
          website: "https://spambot.example",
        }),
      ),
      { ip: "198.51.100.60" },
    );
    const res = await contactPost(req);
    const json = (await res.json()) as Record<string, unknown>;

    expect(res.status).toBe(200);
    expect(json).toEqual({ ok: true, id: "accepted" });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("rejects instant bot submissions (<2s) and expired form timestamps", async () => {
    const tooFastReq = buildContactRequest(
      JSON.stringify(
        createValidPayload({
          formLoadedAt: Date.now() - 500,
        }),
      ),
      { ip: "198.51.100.70" },
    );
    expect((await contactPost(tooFastReq)).status).toBe(400);

    const tooOldReq = buildContactRequest(
      JSON.stringify(
        createValidPayload({
          formLoadedAt: Date.now() - 90_000_000,
        }),
      ),
      { ip: "198.51.100.71" },
    );
    expect((await contactPost(tooOldReq)).status).toBe(400);
  });

  it("blocks link spam (>2 URLs in message) while allowing <=2 URLs", async () => {
    const spamReq = buildContactRequest(
      JSON.stringify(
        createValidPayload({
          message:
            "Visita https://spam1.example y https://spam2.example y https://spam3.example hoy mismo.",
        }),
      ),
      { ip: "198.51.100.80" },
    );
    expect((await contactPost(spamReq)).status).toBe(400);

    const okLinksReq = buildContactRequest(
      JSON.stringify(
        createValidPayload({
          message:
            "Adjunto referencias visuales en https://ejemplo.mx/ref1 y https://ejemplo.mx/ref2 para revisión.",
        }),
      ),
      { ip: "198.51.100.81" },
    );
    expect((await contactPost(okLinksReq)).status).toBe(200);
  });

  it("enforces rate limiting and returns 429 with Retry-After", async () => {
    const ip = "203.0.113.99";
    for (let i = 0; i < 5; i += 1) {
      const req = buildContactRequest(JSON.stringify(createValidPayload()), {
        ip,
      });
      const res = await contactPost(req);
      expect(res.status).toBe(200);
    }

    const blockedReq = buildContactRequest(
      JSON.stringify(createValidPayload()),
      { ip },
    );
    const blockedRes = await contactPost(blockedReq);
    expect(blockedRes.status).toBe(429);
    expect(Number(blockedRes.headers.get("retry-after"))).toBeGreaterThan(0);
  });

  it("properly escapes HTML characters and normalizes obfuscated text", () => {
    expect(escapeHtml(`<script>alert("x" & 'y')</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot; &amp; &#x27;y&#x27;)&lt;&#x2F;script&gt;",
    );

    expect(normalizePlainText("  Hola\u200B\u202E   mundo\0  ")).toBe(
      "Hola mundo",
    );
    expect(containsDangerousPattern("{{7*7}}")).toBe(true);
    expect(containsDangerousPattern("${process.env.SECRET}")).toBe(true);
    expect(
      containsDangerousPattern("Casa residencial moderna en Saltillo"),
    ).toBe(false);

    const parsed = ContactPayloadSchema.safeParse(createValidPayload());
    expect(parsed.success).toBe(true);
  });

  it("prevents log injection and redacts secret keys in structured logs", () => {
    const dirty = sanitizeForLog({
      event: "user_input\r\n{\"severity\":\"INFO\",\"forged\":true}\0\u001b[31mRED\u001b[0m\u202E",
      authorization: "Bearer super-secret-token",
      apiKey: "re_live_12345",
      nested: {
        password: "my-password",
        turnstileToken: "cf-token-value",
        safe: "ok\nline2",
      },
    }) as Record<string, unknown>;

    expect(dirty.event).not.toContain("\r");
    expect(dirty.event).not.toContain("\n");
    expect(dirty.event).not.toContain("\0");
    expect(dirty.event).not.toContain("\u001b");
    expect(dirty.event).not.toContain("\u202E");
    expect(dirty.authorization).toBe("[REDACTED]");
    expect(dirty.apiKey).toBe("[REDACTED]");

    const nested = dirty.nested as Record<string, unknown>;
    expect(nested.password).toBe("[REDACTED]");
    expect(nested.turnstileToken).toBe("[REDACTED]");
    expect(nested.safe).toBe("ok line2");

    const entry = buildLogEntry("WARNING", "test\r\ninjected", {
      severity: "INFO",
      service: "spoofed",
    });
    expect(entry.severity).toBe("WARNING");
    expect(entry.service).toBe("moyeda-studio");
    expect(entry.message).toBe("test injected");
  });

  it("serves SRE /api/health and /api/ready probes with no-store headers", async () => {
    const healthRes = await healthGet();
    const healthJson = (await healthRes.json()) as Record<string, unknown>;
    expect(healthRes.status).toBe(200);
    expect(healthRes.headers.get("cache-control")).toBe("no-store");
    expect(healthJson.status).toBe("ok");
    expect(healthJson.service).toBe("moyeda-studio");

    const readyRes = await readyGet();
    const readyJson = (await readyRes.json()) as {
      status: string;
      checks: { runtime: string; contactDeliveryMode: string };
    };
    expect(readyRes.status).toBe(200);
    expect(readyRes.headers.get("cache-control")).toBe("no-store");
    expect(readyJson.status).toBe("ready");
    expect(readyJson.checks.contactDeliveryMode).toBe("dry-run");
  });

  it("neutralizes OWASP Spreadsheet Formula Injection and blocks SSRF webhook URLs", () => {
    expect(sanitizeForSpreadsheetCell("=IMPORTXML(\"https://evil.com\",\"//a\")")).toBe(
      "'=IMPORTXML(\"https://evil.com\",\"//a\")",
    );
    expect(sanitizeForSpreadsheetCell("+52 844 487 6274")).toBe("'+52 844 487 6274");
    expect(sanitizeForSpreadsheetCell("-2+3")).toBe("'-2+3");
    expect(sanitizeForSpreadsheetCell("@SUM(A1:A10)")).toBe("'@SUM(A1:A10)");
    expect(sanitizeForSpreadsheetCell("Alejandro Garza")).toBe("Alejandro Garza");

    // SSRF allowlist checks
    expect(
      isSafeLeadsWebhookUrl("https://script.google.com/macros/s/AKfycbx123_abc-DEF/exec"),
    ).toBe(true);
    expect(isSafeLeadsWebhookUrl("http://169.254.169.254/latest/meta-data")).toBe(false);
    expect(isSafeLeadsWebhookUrl("http://127.0.0.1:8080/macros/s/abc/exec")).toBe(false);
    expect(isSafeLeadsWebhookUrl("https://evil.example.com/macros/s/abc/exec")).toBe(false);
    expect(
      isSafeLeadsWebhookUrl("http://script.google.com/macros/s/AKfycbx123/exec"),
    ).toBe(false);
  });

  it("delivers sanitized leads to Google Sheets webhook when configured", async () => {
    const prevUrl = process.env.LEADS_WEBHOOK_URL;
    const prevSecret = process.env.LEADS_WEBHOOK_SECRET;
    const originalFetch = globalThis.fetch;

    let capturedRaw = "";
    process.env.LEADS_WEBHOOK_URL =
      "https://script.google.com/macros/s/AKfycbxTestWebhook123/exec";
    process.env.LEADS_WEBHOOK_SECRET = "super-secret-webhook-token-32chars";

    globalThis.fetch = (async (_input: RequestInfo | URL, init?: RequestInit) => {
      capturedRaw = String(init?.body ?? "");
      return new Response(JSON.stringify({ ok: true, row: 2 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    try {
      const req = buildContactRequest(
        JSON.stringify(
          createValidPayload({
            phone: "+52 844 487 6274",
          }),
        ),
        { ip: "198.51.100.77" },
      );
      const res = await contactPost(req);
      const body = (await res.json()) as { ok: boolean; deliveryMode: string };
      expect(res.status).toBe(200);
      expect(body.ok).toBe(true);
      expect(body.deliveryMode).toBe("sheets");
      const parsedCaptured = JSON.parse(capturedRaw) as {
        secret: string;
        lead: Record<string, unknown>;
      };
      expect(parsedCaptured.secret).toBe("super-secret-webhook-token-32chars");
      expect(parsedCaptured.lead.phone).toBe("'+52 844 487 6274");
    } finally {
      globalThis.fetch = originalFetch;
      if (prevUrl === undefined) delete process.env.LEADS_WEBHOOK_URL;
      else process.env.LEADS_WEBHOOK_URL = prevUrl;
      if (prevSecret === undefined) delete process.env.LEADS_WEBHOOK_SECRET;
      else process.env.LEADS_WEBHOOK_SECRET = prevSecret;
    }
  });
});
