"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  ShieldCheck,
  AlertCircle,
  Send,
} from "lucide-react";
import {
  buildWhatsAppUrl,
  calculateEstimate,
  type EstimatorFinish,
  type EstimatorService,
  type EstimatorZone,
} from "@/lib/estimator/calculator";
import { useLanguage } from "@/lib/i18n/context";

interface EstimatorSectionProps {
  selectedService?: EstimatorService;
}

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "528444876274";

export function EstimatorSection({ selectedService }: EstimatorSectionProps) {
  const { locale, t } = useLanguage();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [service, setService] = useState<EstimatorService>(
    selectedService ?? "llave-en-mano"
  );
  const [zone, setZone] = useState<EstimatorZone>("saltillo");
  const [areaM2, setAreaM2] = useState<number>(240);
  const [finish, setFinish] = useState<EstimatorFinish>("residencial-plus");

  // Contact form state (hardened)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot field (must stay empty)
  const [formLoadedAt] = useState<number>(() => Date.now());

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const estimate = useMemo(
    () => calculateEstimate({ service, zone, areaM2, finish }),
    [service, zone, areaM2, finish]
  );

  const whatsappLink = useMemo(() => {
    const baseText = locale === "es" ? estimate.summaryEs : estimate.summaryEn;
    const lines = [baseText];
    if (name.trim()) {
      lines.push(`${locale === "es" ? "Nombre" : "Name"}: ${name.trim()}`);
    }
    if (phone.trim()) {
      lines.push(`${locale === "es" ? "Teléfono" : "Phone"}: ${phone.trim()}`);
    }
    if (email.trim()) {
      lines.push(`${locale === "es" ? "Correo" : "Email"}: ${email.trim()}`);
    }
    if (message.trim()) {
      lines.push(
        `${locale === "es" ? "Notas" : "Notes"}: ${message.trim().slice(0, 300)}`
      );
    }
    return buildWhatsAppUrl(WHATSAPP_NUMBER, lines.join("\n"));
  }, [estimate, locale, name, phone, email, message]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          service,
          zone,
          areaM2,
          finish,
          estimatedRange: estimate.formattedRangeMxn,
          message: message.trim(),
          locale,
          website, // Honeypot
          formLoadedAt,
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        setErrorMsg(data?.error || t.estimator.form.errorGeneric);
        return;
      }

      setSubmitted(true);
    } catch {
      setErrorMsg(t.estimator.form.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const serviceKeys: EstimatorService[] = [
    "diseno",
    "interiorismo",
    "construccion",
    "llave-en-mano",
  ];
  const zoneKeys: EstimatorZone[] = [
    "saltillo",
    "ramos-arizpe",
    "derramadero",
    "otro",
  ];
  const finishKeys: EstimatorFinish[] = [
    "esencial",
    "residencial-plus",
    "autor",
  ];

  return (
    <section
      id="cotizar"
      className="scroll-mt-24 border-t editorial-hairline-dark bg-obsidian py-24 text-chalk lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left architectural summary panel */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-[1px] w-8 bg-bronze-light" aria-hidden="true" />
                <p className="text-[11px] font-semibold tracking-[0.26em] text-bronze-light uppercase">
                  {t.estimator.eyebrow}
                </p>
              </div>
              <h2 className="font-serif text-4xl font-light leading-[1.08] text-chalk sm:text-5xl">
                {t.estimator.headline}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-chalk/75">
                {t.estimator.subtitle}
              </p>

              {/* Live Orientative Summary Card */}
              <div className="mt-10 border editorial-hairline-dark bg-graphite p-7">
                <div className="flex items-center justify-between border-b editorial-hairline-dark pb-4">
                  <span className="text-[11px] font-semibold tracking-[0.22em] text-bronze-light uppercase">
                    {t.estimator.summaryCardTitle}
                  </span>
                  <span className="text-xs text-chalk/60">MXN</span>
                </div>

                <p className="mt-5 font-serif text-3xl font-light text-chalk sm:text-4xl">
                  {estimate.formattedRangeMxn}
                </p>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t editorial-hairline-dark pt-5 text-xs">
                  <div>
                    <dt className="text-chalk/55 uppercase tracking-[0.14em]">
                      {t.estimator.steps.service.slice(3)}
                    </dt>
                    <dd className="mt-1 font-medium text-chalk">
                      {t.estimator.services[service].label}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-chalk/55 uppercase tracking-[0.14em]">
                      {t.estimator.steps.zone.slice(3)}
                    </dt>
                    <dd className="mt-1 font-medium text-chalk">
                      {t.estimator.zones[zone]}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-chalk/55 uppercase tracking-[0.14em]">
                      {t.estimator.areaLabel}
                    </dt>
                    <dd className="mt-1 font-medium text-chalk">
                      {areaM2} m² · {t.estimator.finishes[finish].label}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-chalk/55 uppercase tracking-[0.14em]">
                      {t.estimator.timelineLabel}
                    </dt>
                    <dd className="mt-1 font-medium text-chalk">
                      {estimate.minWeeks}–{estimate.maxWeeks} {t.estimator.weeksUnit}
                    </dd>
                  </div>
                </dl>

                <p className="mt-5 text-[11px] leading-relaxed text-chalk/55">
                  * {t.estimator.summaryDisclaimer}
                </p>

                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex w-full items-center justify-center gap-2.5 border border-bronze-light/50 bg-obsidian px-5 py-3.5 text-xs font-semibold tracking-[0.18em] text-bronze-light uppercase transition-colors hover:bg-bronze-light hover:text-obsidian"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t.estimator.form.whatsappCta}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right interactive 4-step wizard */}
          <div className="border editorial-hairline bg-chalk p-7 text-obsidian sm:p-10 lg:col-span-7">
            {/* Step indicator bar */}
            <div className="flex items-center justify-between border-b editorial-hairline pb-5">
              <span className="text-xs font-semibold tracking-[0.2em] text-bronze-dark uppercase">
                {t.estimator.stepLabel} 0{step} {t.estimator.of} 04
              </span>
              <div className="flex gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((n) => (
                  <span
                    key={n}
                    className={`h-1 w-8 transition-colors ${
                      n <= step ? "bg-obsidian" : "bg-obsidian/15"
                    }`}
                  />
                ))}
              </div>
            </div>

            {submitted ? (
              <div className="py-12 text-center">
                <CheckCircle2
                  className="mx-auto h-12 w-12 text-emerald-700"
                  aria-hidden="true"
                />
                <h3 className="mt-5 font-serif text-3xl font-medium text-obsidian">
                  {t.estimator.form.successTitle}
                </h3>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-stone-muted">
                  {t.estimator.form.successDesc}
                </p>

                <div className="mt-8 flex flex-wrap justify-center gap-4">
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-obsidian px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-chalk uppercase transition-colors hover:bg-bronze-dark"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    {t.estimator.form.whatsappCta}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setStep(1);
                      setMessage("");
                    }}
                    className="cursor-pointer border border-obsidian/25 px-6 py-3.5 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase hover:border-obsidian"
                  >
                    {locale === "es" ? "Nueva cotización" : "New estimate"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-8">
                {/* Step 1: Service */}
                {step === 1 && (
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-obsidian">
                      {t.estimator.steps.service}
                    </h3>
                    <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                      {serviceKeys.map((key) => {
                        const active = service === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setService(key)}
                            className={`cursor-pointer border p-5 text-left transition-all ${
                              active
                                ? "border-obsidian bg-obsidian text-chalk"
                                : "border-obsidian/15 bg-travertine/60 text-obsidian hover:border-bronze"
                            }`}
                          >
                            <p className="font-serif text-xl font-medium">
                              {t.estimator.services[key].label}
                            </p>
                            <p
                              className={`mt-1.5 text-xs leading-relaxed ${
                                active ? "text-chalk/75" : "text-stone-muted"
                              }`}
                            >
                              {t.estimator.services[key].note}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 2: Zone */}
                {step === 2 && (
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-obsidian">
                      {t.estimator.steps.zone}
                    </h3>
                    <div className="mt-6 grid gap-3.5 sm:grid-cols-2">
                      {zoneKeys.map((key) => {
                        const active = zone === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setZone(key)}
                            className={`cursor-pointer border p-5 text-left transition-all ${
                              active
                                ? "border-obsidian bg-obsidian text-chalk"
                                : "border-obsidian/15 bg-travertine/60 text-obsidian hover:border-bronze"
                            }`}
                          >
                            <p className="font-serif text-xl font-medium">
                              {t.estimator.zones[key]}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 3: Area & Finishes */}
                {step === 3 && (
                  <div className="space-y-8">
                    <h3 className="font-serif text-2xl font-medium text-obsidian">
                      {t.estimator.steps.specs}
                    </h3>

                    <div>
                      <div className="flex items-baseline justify-between">
                        <label
                          htmlFor="area-range"
                          className="text-xs font-semibold tracking-[0.18em] text-stone-muted uppercase"
                        >
                          {t.estimator.areaLabel}
                        </label>
                        <span className="font-serif text-3xl text-obsidian">
                          {areaM2} m²
                        </span>
                      </div>
                      <input
                        id="area-range"
                        type="range"
                        min={40}
                        max={1200}
                        step={10}
                        value={areaM2}
                        onChange={(e) => setAreaM2(Number(e.target.value))}
                        className="mt-4 h-1.5 w-full cursor-pointer appearance-none bg-obsidian/15 accent-obsidian"
                      />
                      <div className="mt-2 flex justify-between text-[11px] text-stone-muted">
                        <span>40 m²</span>
                        <span>350 m²</span>
                        <span>750 m²</span>
                        <span>1,200 m²</span>
                      </div>
                    </div>

                    <div className="grid gap-3.5 sm:grid-cols-3">
                      {finishKeys.map((key) => {
                        const active = finish === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setFinish(key)}
                            className={`cursor-pointer border p-4 text-left transition-all ${
                              active
                                ? "border-obsidian bg-obsidian text-chalk"
                                : "border-obsidian/15 bg-travertine/60 text-obsidian hover:border-bronze"
                            }`}
                          >
                            <p className="font-serif text-lg font-medium">
                              {t.estimator.finishes[key].label}
                            </p>
                            <p
                              className={`mt-1 text-xs leading-relaxed ${
                                active ? "text-chalk/75" : "text-stone-muted"
                              }`}
                            >
                              {t.estimator.finishes[key].note}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Step 4: Hardened Contact Form */}
                {step === 4 && (
                  <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
                    <h3 className="font-serif text-2xl font-medium text-obsidian">
                      {t.estimator.steps.contact}
                    </h3>

                    {/* Honeypot field — invisible to humans, traps automated bots */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                    >
                      <label htmlFor="contact-website">Website</label>
                      <input
                        id="contact-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-[11px] font-semibold tracking-[0.18em] text-stone-muted uppercase"
                        >
                          {t.estimator.form.name} *
                        </label>
                        <input
                          id="contact-name"
                          name="name"
                          type="text"
                          required
                          minLength={2}
                          maxLength={80}
                          autoComplete="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder={t.estimator.form.namePlaceholder}
                          className="mt-2 w-full border border-obsidian/20 bg-travertine/40 px-4 py-3 text-sm text-obsidian placeholder:text-stone-muted/60 focus:border-obsidian focus:outline-none"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-phone"
                          className="block text-[11px] font-semibold tracking-[0.18em] text-stone-muted uppercase"
                        >
                          {t.estimator.form.phone} *
                        </label>
                        <input
                          id="contact-phone"
                          name="phone"
                          type="tel"
                          required
                          minLength={10}
                          maxLength={20}
                          autoComplete="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder={t.estimator.form.phonePlaceholder}
                          className="mt-2 w-full border border-obsidian/20 bg-travertine/40 px-4 py-3 text-sm text-obsidian placeholder:text-stone-muted/60 focus:border-obsidian focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-[11px] font-semibold tracking-[0.18em] text-stone-muted uppercase"
                      >
                        {t.estimator.form.email} *
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        required
                        maxLength={120}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={t.estimator.form.emailPlaceholder}
                        className="mt-2 w-full border border-obsidian/20 bg-travertine/40 px-4 py-3 text-sm text-obsidian placeholder:text-stone-muted/60 focus:border-obsidian focus:outline-none"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-[11px] font-semibold tracking-[0.18em] text-stone-muted uppercase"
                      >
                        {t.estimator.form.message} *
                      </label>
                      <textarea
                        id="contact-message"
                        name="message"
                        required
                        minLength={10}
                        maxLength={1200}
                        rows={4}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={t.estimator.form.messagePlaceholder}
                        className="mt-2 w-full resize-y border border-obsidian/20 bg-travertine/40 px-4 py-3 text-sm text-obsidian placeholder:text-stone-muted/60 focus:border-obsidian focus:outline-none"
                      />
                    </div>

                    {errorMsg && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-900"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 border border-obsidian/20 px-5 py-3.5 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase hover:border-obsidian"
                      >
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        {t.estimator.prev}
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex cursor-pointer items-center justify-center gap-2 bg-obsidian px-7 py-3.5 text-xs font-semibold tracking-[0.18em] text-chalk uppercase transition-colors hover:bg-bronze-dark disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        {submitting ? t.estimator.form.submitting : t.estimator.form.submit}
                      </button>
                    </div>

                    <p className="flex items-center gap-2 pt-2 text-[11px] text-stone-muted">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-bronze-dark" aria-hidden="true" />
                      <span>{t.estimator.form.securityNote}</span>
                    </p>
                  </form>
                )}

                {/* Navigation footer for Steps 1–3 */}
                {step < 4 && (
                  <div className="mt-10 flex items-center justify-between border-t editorial-hairline pt-6">
                    <button
                      type="button"
                      onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3 | 4) : 1))}
                      disabled={step === 1}
                      className="inline-flex cursor-pointer items-center gap-2 border border-obsidian/20 px-5 py-3 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase transition-colors hover:border-obsidian disabled:cursor-not-allowed disabled:opacity-35"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      {t.estimator.prev}
                    </button>

                    <button
                      type="button"
                      onClick={() => setStep((s) => (s < 4 ? ((s + 1) as 1 | 2 | 3 | 4) : 4))}
                      className="inline-flex cursor-pointer items-center gap-2 bg-obsidian px-7 py-3 text-xs font-semibold tracking-[0.18em] text-chalk uppercase transition-colors hover:bg-bronze-dark"
                    >
                      {t.estimator.next}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
