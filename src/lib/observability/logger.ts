export type LogSeverity = "INFO" | "WARNING" | "ERROR";

export type LogFields = Record<string, unknown>;

const SERVICE_NAME = "moyeda-studio";
const MAX_STRING_LENGTH = 2000;
const MAX_DEPTH = 8;

const ANSI_ESCAPE_REGEX =
  /[\u001B\u009B][[\]()#;?]*(?:(?:(?:[a-zA-Z\d]*(?:;[-a-zA-Z\d/#&.:=?%@~_]*)*)?\u0007)|(?:(?:\d{1,4}(?:;\d{0,4})*)?[\dA-PR-TZcf-nq-uy=><~]))/g;

const CONTROL_CHARS_REGEX = /[\u0000-\u001F\u007F-\u009F]/g;

const BIDI_AND_ZERO_WIDTH_REGEX =
  /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

const SENSITIVE_KEY_REGEX =
  /(?:authorization|api[_-]?key|token|password|passwd|secret|cookie|private[_-]?key|credential)/i;

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function sanitizeString(value: string): string {
  const cleaned = value
    .replace(ANSI_ESCAPE_REGEX, "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\0/g, "")
    .replace(CONTROL_CHARS_REGEX, "")
    .replace(BIDI_AND_ZERO_WIDTH_REGEX, "")
    .trim();

  if (cleaned.length > MAX_STRING_LENGTH) {
    return `${cleaned.slice(0, MAX_STRING_LENGTH)}...[truncated]`;
  }

  return cleaned;
}

function sanitizeInternal(
  value: unknown,
  seen: WeakSet<object>,
  depth: number,
): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    return sanitizeString(value);
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : String(value);
  }

  if (typeof value === "boolean") {
    return value;
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  if (typeof value === "symbol" || typeof value === "function") {
    return "[UNSERIALIZABLE]";
  }

  if (depth >= MAX_DEPTH) {
    return "[MAX_DEPTH]";
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "[INVALID_DATE]" : value.toISOString();
  }

  if (value instanceof Error) {
    return {
      name: sanitizeString(value.name || "Error"),
      message: sanitizeString(value.message || ""),
    };
  }

  if (typeof value === "object") {
    if (seen.has(value)) {
      return "[CIRCULAR]";
    }
    seen.add(value);

    if (Array.isArray(value)) {
      return value.map((item) => sanitizeInternal(item, seen, depth + 1));
    }

    const sanitizedObject: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(key)) {
        continue;
      }
      const safeKey = sanitizeString(key);
      if (!safeKey || FORBIDDEN_KEYS.has(safeKey)) {
        continue;
      }

      if (SENSITIVE_KEY_REGEX.test(safeKey)) {
        sanitizedObject[safeKey] = "[REDACTED]";
        continue;
      }

      const rawField = (value as Record<string, unknown>)[key];
      sanitizedObject[safeKey] = sanitizeInternal(rawField, seen, depth + 1);
    }
    return sanitizedObject;
  }

  return sanitizeString(String(value));
}

/**
 * Recursively strips CRLF, null bytes, ANSI escape sequences, control chars,
 * and Unicode bidirectional/zero-width characters to prevent log injection,
 * while redacting sensitive secret/credential keys.
 */
export function sanitizeForLog(value: unknown): unknown {
  return sanitizeInternal(value, new WeakSet<object>(), 0);
}

export interface StructuredLogEntry {
  severity: LogSeverity;
  timestamp: string;
  service: string;
  version: string;
  message: string;
  [key: string]: unknown;
}

export function buildLogEntry(
  severity: LogSeverity,
  message: string,
  fields?: LogFields,
): StructuredLogEntry {
  const sanitizedFields =
    fields && typeof fields === "object"
      ? (sanitizeForLog(fields) as Record<string, unknown>)
      : {};

  return {
    ...sanitizedFields,
    severity,
    timestamp: new Date().toISOString(),
    service: SERVICE_NAME,
    version: sanitizeString(process.env.APP_VERSION || "1.0.0") || "1.0.0",
    message: sanitizeString(message),
  };
}

export function log(
  severity: LogSeverity,
  message: string,
  fields?: LogFields,
): void {
  const entry = buildLogEntry(severity, message, fields);
  const payload = JSON.stringify(entry);

  if (severity === "ERROR") {
    console.error(payload);
  } else if (severity === "WARNING") {
    console.warn(payload);
  } else {
    console.log(payload);
  }
}

export const logger = {
  info: (message: string, fields?: LogFields): void =>
    log("INFO", message, fields),
  warn: (message: string, fields?: LogFields): void =>
    log("WARNING", message, fields),
  error: (message: string, fields?: LogFields): void =>
    log("ERROR", message, fields),
};
