export type EstimatorService =
  | "diseno"
  | "interiorismo"
  | "construccion"
  | "llave-en-mano";

export type EstimatorZone =
  | "saltillo"
  | "ramos-arizpe"
  | "derramadero"
  | "otro";

export type EstimatorFinish = "esencial" | "residencial-plus" | "autor";

export interface EstimatorInput {
  service: EstimatorService;
  areaM2: number;
  zone: EstimatorZone;
  finish: EstimatorFinish;
}

export interface EstimatorResult {
  minMxn: number;
  maxMxn: number;
  minWeeks: number;
  maxWeeks: number;
  formattedRangeMxn: string;
  summaryEs: string;
  summaryEn: string;
}

const MIN_AREA_M2 = 20;
const MAX_AREA_M2 = 5000;
const MAX_WHATSAPP_MESSAGE_CHARS = 1000;

interface ServiceRateConfig {
  minMxnPerM2: number;
  maxMxnPerM2: number;
  baseMinWeeks: number;
  baseMaxWeeks: number;
  labelEs: string;
  labelEn: string;
}

const SERVICE_RATES: Record<EstimatorService, ServiceRateConfig> = {
  diseno: {
    minMxnPerM2: 1200,
    maxMxnPerM2: 1900,
    baseMinWeeks: 4,
    baseMaxWeeks: 8,
    labelEs: "Diseño arquitectónico",
    labelEn: "Architectural design",
  },
  interiorismo: {
    minMxnPerM2: 6500,
    maxMxnPerM2: 10500,
    baseMinWeeks: 6,
    baseMaxWeeks: 12,
    labelEs: "Interiorismo integral",
    labelEn: "Interior architecture",
  },
  construccion: {
    minMxnPerM2: 15500,
    maxMxnPerM2: 21500,
    baseMinWeeks: 16,
    baseMaxWeeks: 28,
    labelEs: "Construcción",
    labelEn: "Construction",
  },
  "llave-en-mano": {
    minMxnPerM2: 18000,
    maxMxnPerM2: 25000,
    baseMinWeeks: 20,
    baseMaxWeeks: 36,
    labelEs: "Proyecto llave en mano",
    labelEn: "Turnkey project",
  },
};

const ZONE_MULTIPLIERS: Record<
  EstimatorZone,
  { multiplier: number; labelEs: string; labelEn: string }
> = {
  saltillo: { multiplier: 1.0, labelEs: "Saltillo", labelEn: "Saltillo" },
  "ramos-arizpe": {
    multiplier: 1.04,
    labelEs: "Ramos Arizpe",
    labelEn: "Ramos Arizpe",
  },
  derramadero: {
    multiplier: 1.08,
    labelEs: "Derramadero",
    labelEn: "Derramadero",
  },
  otro: {
    multiplier: 1.12,
    labelEs: "Otra zona de Coahuila / Norte",
    labelEn: "Other Coahuila / Northern MX area",
  },
};

const FINISH_MULTIPLIERS: Record<
  EstimatorFinish,
  { multiplier: number; labelEs: string; labelEn: string }
> = {
  esencial: {
    multiplier: 0.9,
    labelEs: "Esencial",
    labelEn: "Essential",
  },
  "residencial-plus": {
    multiplier: 1.12,
    labelEs: "Residencial Plus",
    labelEn: "Residential Plus",
  },
  autor: {
    multiplier: 1.38,
    labelEs: "Autor / Premium",
    labelEn: "Signature / Bespoke",
  },
};

const mxnFormatter = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

function clampAreaM2(rawArea: number): number {
  if (!Number.isFinite(rawArea)) {
    return MIN_AREA_M2;
  }
  return Math.min(MAX_AREA_M2, Math.max(MIN_AREA_M2, Math.round(rawArea)));
}

function roundToNearestThousand(amount: number): number {
  return Math.max(1000, Math.round(amount / 1000) * 1000);
}

/**
 * Calculates an orientative investment and timeline range for northern Mexico
 * (Coahuila) architecture and construction projects.
 */
export function calculateEstimate(input: EstimatorInput): EstimatorResult {
  const areaM2 = clampAreaM2(input.areaM2);
  const serviceConfig = SERVICE_RATES[input.service];
  const zoneConfig = ZONE_MULTIPLIERS[input.zone];
  const finishConfig = FINISH_MULTIPLIERS[input.finish];

  const combinedMultiplier = zoneConfig.multiplier * finishConfig.multiplier;

  const rawMinMxn = areaM2 * serviceConfig.minMxnPerM2 * combinedMultiplier;
  const rawMaxMxn = areaM2 * serviceConfig.maxMxnPerM2 * combinedMultiplier;

  const minMxn = roundToNearestThousand(rawMinMxn);
  const maxMxn = Math.max(minMxn + 1000, roundToNearestThousand(rawMaxMxn));

  // Sub-linear schedule scaling anchored around a 180 m² reference residence
  const areaScaleFactor = Math.max(0.65, Math.pow(areaM2 / 180, 0.32));
  const finishTimeFactor = input.finish === "autor" ? 1.15 : 1.0;

  const minWeeks = Math.max(
    2,
    Math.round(serviceConfig.baseMinWeeks * areaScaleFactor * finishTimeFactor),
  );
  const maxWeeks = Math.max(
    minWeeks + 2,
    Math.round(serviceConfig.baseMaxWeeks * areaScaleFactor * finishTimeFactor),
  );

  const formattedRangeMxn = `${mxnFormatter.format(minMxn)} – ${mxnFormatter.format(maxMxn)} MXN`;

  const summaryEs = `Estimación orientativa (${serviceConfig.labelEs}, ${areaM2} m², ${zoneConfig.labelEs}, acabado ${finishConfig.labelEs}): ${formattedRangeMxn} · Plazo estimado: ${minWeeks} a ${maxWeeks} semanas. Valores de referencia sujetos a visita técnica y alcance ejecutivo.`;

  const summaryEn = `Orientative estimate (${serviceConfig.labelEn}, ${areaM2} m², ${zoneConfig.labelEn}, ${finishConfig.labelEn} finish): ${formattedRangeMxn} · Estimated timeline: ${minWeeks} to ${maxWeeks} weeks. Reference figures subject to site visit and executive scope.`;

  return {
    minMxn,
    maxMxn,
    minWeeks,
    maxWeeks,
    formattedRangeMxn,
    summaryEs,
    summaryEn,
  };
}

const WHATSAPP_CONTROL_CHARS_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g;
const WHATSAPP_BIDI_REGEX = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

/**
 * Builds a safe WhatsApp click-to-chat URL after strictly validating the phone
 * number (10–15 digits only) and sanitizing/truncating the pre-filled message.
 */
export function buildWhatsAppUrl(phoneDigits: string, message: string): string {
  const cleanDigits = phoneDigits.trim();
  if (!/^\d{10,15}$/.test(cleanDigits)) {
    throw new Error(
      "Invalid WhatsApp phone number: must contain 10 to 15 digits only.",
    );
  }

  const sanitizedMessage = message
    .normalize("NFC")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(WHATSAPP_CONTROL_CHARS_REGEX, "")
    .replace(WHATSAPP_BIDI_REGEX, "")
    .trim();

  const cleanMessage = Array.from(sanitizedMessage)
    .slice(0, MAX_WHATSAPP_MESSAGE_CHARS)
    .join("");

  return `https://wa.me/${cleanDigits}?text=${encodeURIComponent(cleanMessage)}`;
}
