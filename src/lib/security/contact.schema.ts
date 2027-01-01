import { z } from "zod";

export const MAX_CONTACT_PAYLOAD_BYTES = 8192;
export const MIN_FORM_FILL_MS = 2000;
export const MAX_FORM_AGE_MS = 86_400_000;

const ZERO_WIDTH_AND_BIDI_REGEX =
  /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

const UNSAFE_CONTROL_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
  "/": "&#x2F;",
};

const DANGEROUS_PATTERNS: readonly RegExp[] = [
  // Null byte
  /\0/,
  // XSS / HTML tags and dangerous URI schemes / event handlers
  /<\s*script\b/i,
  /<\s*\//,
  /<\s*(?:iframe|img|svg|object|embed|style|link|meta|base|form)\b/i,
  /javascript\s*:/i,
  /vbscript\s*:/i,
  /data\s*:\s*text\/html/i,
  /\bon[a-z]{2,}\s*=/i,
  // SQL injection probes
  /\bunion\s+(?:all\s+)?select\b/i,
  /\bdrop\s+(?:table|database|schema)\b/i,
  /;\s*--/,
  /['"]\s*or\s*['"]?1['"]?\s*=\s*['"]?1/i,
  /\bor\s+['"]?1['"]?\s*=\s*['"]?1\b/i,
  // Template injection probes
  /\{\{/,
  /\$\{/,
  // Email header injection directives
  /\b(?:bcc|cc|content-type|mime-version)\s*:/i,
  /(?:^|[\r\n])\s*(?:to|from|subject|reply-to)\s*:/i,
  // Prototype pollution tokens
  /__proto__|constructor\s*(?:\.\s*prototype|\[)|\[\s*["']?(?:__proto__|constructor|prototype)["']?\s*\]/i,
];

const URL_PATTERN = /(?:https?:\/\/|www\.)[^\s]+/gi;

const PROTOTYPE_POLLUTION_KEYS = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);

/**
 * Normalizes plain text using Unicode NFC, stripping null bytes, invisible
 * zero-width and bidirectional override characters, and collapsing excessive
 * whitespace.
 */
export function normalizePlainText(input: string): string {
  return input
    .normalize("NFC")
    .replace(/\0/g, "")
    .replace(ZERO_WIDTH_AND_BIDI_REGEX, "")
    .replace(UNSAFE_CONTROL_REGEX, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Escapes HTML special characters for safe interpolation into email templates.
 */
export function escapeHtml(input: string): string {
  return input.replace(/[&<>"'/]/g, (char) => HTML_ESCAPE_MAP[char] ?? char);
}

/**
 * Detects XSS, SQLi, template injection, CRLF/email header injection,
 * null bytes, and prototype pollution patterns. Checks both raw text and
 * zero-width/bidi-stripped text to prevent obfuscation bypasses.
 */
export function containsDangerousPattern(
  input: string,
  options?: { allowMultiline?: boolean },
): boolean {
  const allowMultiline = options?.allowMultiline ?? false;

  if (!allowMultiline && /[\r\n]/.test(input)) {
    return true;
  }

  const deobfuscated = input
    .normalize("NFC")
    .replace(ZERO_WIDTH_AND_BIDI_REGEX, "");

  for (const pattern of DANGEROUS_PATTERNS) {
    if (pattern.test(input) || pattern.test(deobfuscated)) {
      return true;
    }
  }

  return false;
}

/**
 * Recursively inspects a parsed JSON value via Object.getOwnPropertyNames to
 * block prototype pollution payloads such as {"__proto__": {"isAdmin": true}}.
 */
export function hasPrototypePollutionKeys(
  obj: unknown,
  seen: WeakSet<object> = new WeakSet<object>(),
  depth = 0,
): boolean {
  if (obj === null || typeof obj !== "object") {
    return false;
  }

  if (depth > 20) {
    return true;
  }

  if (seen.has(obj)) {
    return false;
  }
  seen.add(obj);

  if (Array.isArray(obj)) {
    for (const item of obj) {
      if (hasPrototypePollutionKeys(item, seen, depth + 1)) {
        return true;
      }
    }
    return false;
  }

  const ownKeys = Object.getOwnPropertyNames(obj);
  for (const key of ownKeys) {
    if (PROTOTYPE_POLLUTION_KEYS.has(key)) {
      return true;
    }

    const value = (obj as Record<string, unknown>)[key];
    if (hasPrototypePollutionKeys(value, seen, depth + 1)) {
      return true;
    }
  }

  return false;
}

function countUrls(input: string): number {
  const matches = input.match(URL_PATTERN);
  return matches ? matches.length : 0;
}

const NameSchema = z
  .string()
  .refine((raw) => !/[\r\n\0]/.test(raw), {
    message: "Name must be single-line plain text",
  })
  .refine((raw) => !containsDangerousPattern(raw), {
    message: "Name contains disallowed characters or patterns",
  })
  .transform((raw) => normalizePlainText(raw))
  .pipe(
    z
      .string()
      .min(2)
      .max(80)
      .regex(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ.\s'-]+$/)
      .refine((clean) => !containsDangerousPattern(clean), {
        message: "Name contains disallowed patterns",
      }),
  );

const EmailSchema = z
  .string()
  .refine((raw) => !/[\r\n\0<>]/.test(raw), {
    message: "Email contains invalid control or angle bracket characters",
  })
  .refine((raw) => !containsDangerousPattern(raw), {
    message: "Email contains disallowed patterns",
  })
  .transform((raw) => normalizePlainText(raw).toLowerCase())
  .pipe(
    z
      .string()
      .min(5)
      .max(120)
      .regex(
        /^[a-z0-9._%+-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/,
      ),
  );

const PhoneSchema = z
  .string()
  .refine((raw) => !/[\r\n\0]/.test(raw), {
    message: "Phone must be single-line",
  })
  .refine((raw) => !containsDangerousPattern(raw), {
    message: "Phone contains disallowed patterns",
  })
  .transform((raw) => normalizePlainText(raw))
  .pipe(
    z
      .string()
      .min(10)
      .max(20)
      .regex(/^[+0-9()\s-]+$/)
      .refine(
        (clean) => {
          const digitCount = clean.replace(/\D/g, "").length;
          return digitCount >= 10 && digitCount <= 15;
        },
        { message: "Phone must contain between 10 and 15 digits" },
      ),
  );

const EstimatedRangeSchema = z
  .string()
  .refine((raw) => !/[\r\n\0]/.test(raw), {
    message: "Estimated range must be single-line",
  })
  .refine((raw) => !containsDangerousPattern(raw), {
    message: "Estimated range contains disallowed patterns",
  })
  .transform((raw) => normalizePlainText(raw))
  .pipe(
    z
      .string()
      .max(80)
      .refine((clean) => !containsDangerousPattern(clean), {
        message: "Estimated range contains disallowed patterns",
      }),
  );

const MessageSchema = z
  .string()
  .refine((raw) => !raw.includes("\0"), {
    message: "Message cannot contain null bytes",
  })
  .refine(
    (raw) => !containsDangerousPattern(raw, { allowMultiline: true }),
    { message: "Message contains disallowed patterns" },
  )
  .transform((raw) => normalizePlainText(raw))
  .pipe(
    z
      .string()
      .min(10)
      .max(1200)
      .refine(
        (clean) => !containsDangerousPattern(clean, { allowMultiline: true }),
        { message: "Message contains disallowed patterns" },
      )
      .refine((clean) => countUrls(clean) <= 2, {
        message: "Message exceeds maximum allowed links",
      }),
  );

export const ContactPayloadSchema = z
  .object({
    name: NameSchema,
    email: EmailSchema,
    phone: PhoneSchema,
    service: z.enum([
      "diseno",
      "interiorismo",
      "construccion",
      "administracion",
      "llave-en-mano",
    ]),
    zone: z.enum(["saltillo", "ramos-arizpe", "derramadero", "otro"]),
    areaM2: z.number().int().min(15).max(20000).optional(),
    finish: z.enum(["esencial", "residencial-plus", "autor"]).optional(),
    estimatedRange: EstimatedRangeSchema.optional(),
    message: MessageSchema,
    locale: z.enum(["es", "en"]).default("es"),
    website: z.string().max(100).optional().default(""),
    formLoadedAt: z.number().int().positive(),
    turnstileToken: z.string().max(2048).optional(),
  })
  .strict();

export type ContactPayload = z.infer<typeof ContactPayloadSchema>;

const SPREADSHEET_FORMULA_PREFIX_REGEX = /^[=+\-@\t\r\n]/;

/**
 * Neutralizes OWASP Spreadsheet / CSV Formula Injection (=, +, -, @, tab, CR/LF)
 * by prefixing a single quote so Google Sheets / Excel always treat the cell as
 * literal plain text (also safely preserves phone numbers like "+52 844...").
 */
export function sanitizeForSpreadsheetCell(value: string): string {
  const clean = normalizePlainText(value);
  if (!clean) return "";
  if (SPREADSHEET_FORMULA_PREFIX_REGEX.test(clean)) {
    return `'${clean}`;
  }
  return clean;
}

/**
 * Strict SSRF-safe allowlist for the Google Sheets Apps Script webhook URL.
 * Only permits HTTPS endpoints hosted on script.google.com/macros/s/...
 */
export function isSafeLeadsWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return false;
    if (parsed.username || parsed.password) return false;
    if (parsed.port && parsed.port !== "443") return false;
    if (parsed.hostname.toLowerCase() !== "script.google.com") return false;
    return /^\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(parsed.pathname);
  } catch {
    return false;
  }
}
