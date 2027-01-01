import { describe, expect, it } from "vitest";
import {
  buildWhatsAppUrl,
  calculateEstimate,
} from "@/lib/estimator/calculator";

describe("Architecture Estimator Engine", () => {
  it("clamps areaM2 strictly between 20 and 5000 and handles non-finite numbers", () => {
    const tiny = calculateEstimate({
      service: "diseno",
      areaM2: 3,
      zone: "saltillo",
      finish: "esencial",
    });
    const minValid = calculateEstimate({
      service: "diseno",
      areaM2: 20,
      zone: "saltillo",
      finish: "esencial",
    });
    expect(tiny.minMxn).toBe(minValid.minMxn);
    expect(tiny.maxMxn).toBe(minValid.maxMxn);

    const nanEstimate = calculateEstimate({
      service: "diseno",
      areaM2: Number.NaN,
      zone: "saltillo",
      finish: "esencial",
    });
    expect(nanEstimate.minMxn).toBe(minValid.minMxn);

    const huge = calculateEstimate({
      service: "construccion",
      areaM2: 99_999,
      zone: "saltillo",
      finish: "esencial",
    });
    const maxValid = calculateEstimate({
      service: "construccion",
      areaM2: 5000,
      zone: "saltillo",
      finish: "esencial",
    });
    expect(huge.minMxn).toBe(maxValid.minMxn);
    expect(huge.maxMxn).toBe(maxValid.maxMxn);
  });

  it("scales estimates properly across zones, finishes, and services", () => {
    const baseSaltillo = calculateEstimate({
      service: "llave-en-mano",
      areaM2: 220,
      zone: "saltillo",
      finish: "esencial",
    });
    const derramadero = calculateEstimate({
      service: "llave-en-mano",
      areaM2: 220,
      zone: "derramadero",
      finish: "esencial",
    });
    const autor = calculateEstimate({
      service: "llave-en-mano",
      areaM2: 220,
      zone: "saltillo",
      finish: "autor",
    });

    expect(baseSaltillo.minMxn).toBeGreaterThan(0);
    expect(baseSaltillo.maxMxn).toBeGreaterThan(baseSaltillo.minMxn);
    expect(baseSaltillo.minWeeks).toBeGreaterThanOrEqual(2);
    expect(baseSaltillo.maxWeeks).toBeGreaterThan(baseSaltillo.minWeeks);

    expect(derramadero.minMxn).toBeGreaterThan(baseSaltillo.minMxn);
    expect(autor.minMxn).toBeGreaterThan(baseSaltillo.minMxn);
    expect(autor.maxWeeks).toBeGreaterThanOrEqual(baseSaltillo.maxWeeks);

    expect(baseSaltillo.formattedRangeMxn).toContain("MXN");
    expect(baseSaltillo.summaryEs.toLowerCase()).toContain("orientativa");
    expect(baseSaltillo.summaryEn.toLowerCase()).toContain("orientative");
  });

  it("validates phoneDigits strictly and sanitizes/truncates WhatsApp URL messages", () => {
    const url = buildWhatsAppUrl(
      "528445635791",
      "Hola\0 Moyeda\u202E Studio!\r\nMe interesa cotizar 250 m².",
    );

    expect(url.startsWith("https://wa.me/528445635791?text=")).toBe(true);
    const decoded = decodeURIComponent(url.split("?text=")[1] ?? "");
    expect(decoded).toBe("Hola Moyeda Studio!\nMe interesa cotizar 250 m².");

    // Truncates safely to 1000 chars
    const longUrl = buildWhatsAppUrl("528445635791", "X".repeat(1500));
    const decodedLong = decodeURIComponent(longUrl.split("?text=")[1] ?? "");
    expect(decodedLong.length).toBe(1000);

    // Rejects non-digit or out-of-range phone numbers
    expect(() => buildWhatsAppUrl("52-844-563-5791", "Hola")).toThrow();
    expect(() => buildWhatsAppUrl("12345", "Hola")).toThrow();
    expect(() => buildWhatsAppUrl("528445635791?evil=1", "Hola")).toThrow();
    expect(() => buildWhatsAppUrl("1234567890123456", "Hola")).toThrow();
  });
});
