"use client";

import React from "react";
import Link from "next/link";
import { Phone, MessageCircle, MapPin, Mail, Activity } from "lucide-react";
import { MoyedaLogo } from "@/components/brand/MoyedaLogo";
import { useLanguage } from "@/lib/i18n/context";

export function Footer() {
  const { t, locale, toggleLocale } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t editorial-hairline-dark bg-obsidian text-chalk">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-5">
            <MoyedaLogo variant="light" />
            <p className="mt-6 max-w-sm font-serif text-2xl font-light text-chalk/90">
              {t.footer.tagline}
            </p>
            <div className="mt-6 flex items-center gap-2 text-xs tracking-[0.16em] text-chalk/60 uppercase">
              <MapPin className="h-3.5 w-3.5 text-bronze-light" aria-hidden="true" />
              <span>{t.footer.coverageText}</span>
            </div>
          </div>

          {/* Direct contact */}
          <div className="lg:col-span-4">
            <h2 className="text-[11px] font-semibold tracking-[0.25em] text-bronze-light uppercase">
              {t.footer.contactTitle}
            </h2>
            <ul className="mt-5 space-y-3.5 text-sm text-chalk/80">
              <li>
                <a
                  href="tel:+528444876274"
                  className="inline-flex items-center gap-3 transition-colors hover:text-bronze-light"
                >
                  <Phone className="h-4 w-4 text-bronze-light" aria-hidden="true" />
                  <span>844 487 6274</span>
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/528444876274"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 transition-colors hover:text-bronze-light"
                >
                  <MessageCircle className="h-4 w-4 text-bronze-light" aria-hidden="true" />
                  <span>+52 844 487 6274 (WhatsApp)</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:colombresbernalaaron@gmail.com"
                  className="inline-flex items-center gap-3 transition-colors hover:text-bronze-light"
                >
                  <Mail className="h-4 w-4 text-bronze-light" aria-hidden="true" />
                  <span>colombresbernalaaron@gmail.com</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-3">
            <h2 className="text-[11px] font-semibold tracking-[0.25em] text-bronze-light uppercase">
              {t.footer.navTitle}
            </h2>
            <ul className="mt-5 space-y-2.5 text-sm text-chalk/75">
              <li>
                <Link href="/#estudio" className="transition-colors hover:text-chalk">
                  {t.nav.studio}
                </Link>
              </li>
              <li>
                <Link href="/#servicios" className="transition-colors hover:text-chalk">
                  {t.nav.services}
                </Link>
              </li>
              <li>
                <Link href="/#portafolio" className="transition-colors hover:text-chalk">
                  {t.nav.portfolio}
                </Link>
              </li>
              <li>
                <Link href="/#antes-despues" className="transition-colors hover:text-chalk">
                  {t.nav.transformation}
                </Link>
              </li>
              <li>
                <Link href="/#cotizar" className="transition-colors hover:text-chalk">
                  {t.nav.estimator}
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t editorial-hairline-dark pt-8 text-xs text-chalk/55 sm:flex-row sm:items-center">
          <p>
            © {year} Moyeda Studio Arquitectura. {t.footer.rights}
          </p>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href="/api/health"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-chalk/60 transition-colors hover:text-bronze-light"
            >
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.footer.statusLabel}</span>
            </a>

            <button
              type="button"
              onClick={toggleLocale}
              className="cursor-pointer border border-chalk/20 px-2.5 py-1 text-[11px] tracking-[0.2em] text-chalk/80 uppercase transition-colors hover:border-bronze-light hover:text-bronze-light"
            >
              {locale === "es" ? "English" : "Español"}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
