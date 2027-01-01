"use client";

import React from "react";
import { ArrowUpRight, Check } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";
import type { EstimatorService } from "@/lib/estimator/calculator";

interface ServicesSectionProps {
  onSelectService: (service: EstimatorService) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const { t } = useLanguage();

  const handleQuoteClick = (serviceId: EstimatorService) => {
    onSelectService(serviceId);
    const el = document.getElementById("cotizar");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      id="servicios"
      className="scroll-mt-24 border-t editorial-hairline bg-chalk py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[1px] w-8 bg-bronze" aria-hidden="true" />
              <p className="text-[11px] font-semibold tracking-[0.26em] text-bronze-dark uppercase">
                {t.services.eyebrow}
              </p>
            </div>
            <h2 className="font-serif text-4xl font-light leading-[1.08] text-obsidian sm:text-5xl">
              {t.services.headline}
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-stone-muted">
            {t.services.subtitle}
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {t.services.items.map((service) => (
            <article
              key={service.num}
              className="group flex flex-col justify-between border editorial-hairline bg-travertine/65 p-8 transition-all duration-300 hover:border-bronze hover:bg-travertine lg:p-10"
            >
              <div>
                <div className="flex items-center justify-between border-b editorial-hairline pb-5">
                  <span className="font-serif text-3xl font-light text-bronze">
                    {service.num}
                  </span>
                  <span className="text-[10px] font-semibold tracking-[0.24em] text-stone-muted uppercase">
                    MOYEDA STUDIO
                  </span>
                </div>

                <h3 className="mt-6 font-serif text-3xl font-normal text-obsidian">
                  {service.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-stone-muted">
                  {service.desc}
                </p>

                <ul className="mt-6 space-y-2.5">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-obsidian/85"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-bronze-dark"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-4">
                <button
                  type="button"
                  onClick={() => handleQuoteClick(service.id)}
                  className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold tracking-[0.2em] text-obsidian uppercase transition-colors group-hover:text-bronze-dark"
                >
                  <span>{t.services.quoteCta}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
