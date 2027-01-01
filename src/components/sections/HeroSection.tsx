"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/lib/i18n/context";

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative flex min-h-[92vh] w-full flex-col justify-between overflow-hidden bg-obsidian text-chalk">
      {/* Background architectural hero image */}
      <div className="absolute inset-0">
        <Image
          src="/images/projects/hero-pavilion.jpg"
          alt="Moyeda Studio Arquitectura — Pabellón contemporáneo al atardecer en Saltillo"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/55 to-obsidian/45"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-obsidian/80 via-obsidian/35 to-transparent"
          aria-hidden="true"
        />
      </div>

      {/* Main hero content */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-6 pt-36 pb-16 lg:px-10 lg:pb-20">
        <div className="max-w-3xl">
          <div className="mb-6 flex items-center gap-3">
            <span className="h-[1px] w-10 bg-bronze-light" aria-hidden="true" />
            <p className="text-[11px] font-medium tracking-[0.28em] text-bronze-light uppercase">
              {t.hero.eyebrow}
            </p>
          </div>

          <h1 className="font-serif text-5xl font-light leading-[0.98] tracking-tight text-chalk sm:text-7xl lg:text-[84px]">
            {t.hero.titleLine1}
            <br />
            <span className="italic text-bronze-light">{t.hero.titleLine2}</span>
          </h1>

          <p className="mt-7 max-w-xl text-base leading-relaxed font-light text-chalk/85 sm:text-lg">
            {t.hero.subtitle}
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/#cotizar"
              className="inline-flex items-center gap-2.5 bg-chalk px-7 py-4 text-xs font-semibold tracking-[0.2em] text-obsidian uppercase transition-colors hover:bg-bronze-light"
            >
              {t.hero.ctaPrimary}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/#portafolio"
              className="inline-flex items-center gap-2.5 border border-chalk/35 bg-obsidian/35 px-7 py-4 text-xs font-medium tracking-[0.2em] text-chalk uppercase backdrop-blur-sm transition-colors hover:border-bronze-light hover:text-bronze-light"
            >
              {t.hero.ctaSecondary}
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom architectural datum strip */}
      <div className="relative z-10 border-t editorial-hairline-dark bg-obsidian/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center lg:px-10">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] tracking-[0.18em] text-chalk/75 uppercase">
            {t.hero.disciplines.map((item, idx) => (
              <span key={item} className="inline-flex items-center gap-2">
                <span className="font-serif text-bronze-light">0{idx + 1}</span>
                <span>{item}</span>
              </span>
            ))}
          </div>

          <span className="text-[10px] tracking-[0.24em] text-chalk/50 uppercase">
            {t.hero.coordinates}
          </span>
        </div>
      </div>
    </section>
  );
}
