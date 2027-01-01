"use client";

import React from "react";
import { useLanguage } from "@/lib/i18n/context";

export function StudioSection() {
  const { t } = useLanguage();

  return (
    <section id="estudio" className="scroll-mt-24 bg-travertine py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Top manifesto */}
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[1px] w-8 bg-bronze" aria-hidden="true" />
              <p className="text-[11px] font-semibold tracking-[0.26em] text-bronze-dark uppercase">
                {t.studio.eyebrow}
              </p>
            </div>
            <h2 className="font-serif text-4xl font-light leading-[1.08] text-obsidian sm:text-5xl lg:text-6xl">
              {t.studio.headline}
            </h2>
          </div>

          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-stone-muted">
              {t.studio.description}
            </p>
          </div>
        </div>

        {/* Measured studio metrics */}
        <div className="mt-16 grid border-y editorial-hairline sm:grid-cols-3">
          {t.studio.metrics.map((metric, idx) => (
            <div
              key={metric.label}
              className={`py-8 sm:px-8 first:sm:pl-0 last:sm:pr-0 ${
                idx > 0 ? "border-t sm:border-t-0 sm:border-l editorial-hairline" : ""
              }`}
            >
              <p className="font-serif text-5xl font-light text-obsidian">{metric.value}</p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed tracking-wide text-stone-muted">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        {/* 4-phase studio process */}
        <div className="mt-20">
          <h3 className="text-[11px] font-semibold tracking-[0.26em] text-stone-muted uppercase">
            {t.studio.processTitle}
          </h3>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.studio.steps.map((step) => (
              <article
                key={step.num}
                className="flex flex-col justify-between border editorial-hairline bg-chalk p-7 transition-colors hover:border-bronze"
              >
                <div>
                  <span className="font-serif text-3xl font-light text-bronze">
                    {step.num}
                  </span>
                  <h4 className="mt-4 font-serif text-2xl font-medium text-obsidian">
                    {step.title}
                  </h4>
                  <p className="mt-3 text-sm leading-relaxed text-stone-muted">{step.desc}</p>
                </div>
                <div className="mt-6 h-[1px] w-10 bg-bronze/40" aria-hidden="true" />
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
