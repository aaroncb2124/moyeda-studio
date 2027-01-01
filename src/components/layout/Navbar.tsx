"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { MoyedaLogo } from "@/components/brand/MoyedaLogo";
import { useLanguage } from "@/lib/i18n/context";

interface NavbarProps {
  solid?: boolean;
}

export function Navbar({ solid = false }: NavbarProps) {
  const { locale, toggleLocale, t } = useLanguage();
  const [hasScrolled, setHasScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = solid || hasScrolled;

  useEffect(() => {
    if (solid) return;
    const onScroll = () => setHasScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [solid]);

  const navLinks = [
    { href: "/#estudio", label: t.nav.studio },
    { href: "/#servicios", label: t.nav.services },
    { href: "/#portafolio", label: t.nav.portfolio },
    { href: "/#antes-despues", label: t.nav.transformation },
    { href: "/#cotizar", label: t.nav.estimator },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "border-b editorial-hairline bg-chalk/95 backdrop-blur-md py-3.5 shadow-[0_1px_24px_rgba(20,20,20,0.04)]"
          : "bg-gradient-to-b from-obsidian/70 via-obsidian/30 to-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 lg:px-10 xl:gap-10">
        <Link
          href="/"
          aria-label="Moyeda Studio Arquitectura — Inicio"
          className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-bronze"
        >
          <MoyedaLogo variant={scrolled ? "dark" : "light"} />
        </Link>

        {/* Desktop nav + separated actions */}
        <div className="hidden items-center lg:flex">
          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-5 xl:gap-8"
          >
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-[11px] font-medium tracking-[0.16em] uppercase transition-colors xl:text-xs xl:tracking-[0.18em] ${
                  scrolled
                    ? "text-obsidian/80 hover:text-bronze-dark"
                    : "text-chalk/85 hover:text-bronze-light"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Architectural hairline separator + generous spacing before language & CTA */}
          <div
            className={`ml-7 flex items-center gap-4 border-l pl-7 xl:ml-10 xl:gap-5 xl:pl-10 ${
              scrolled ? "border-obsidian/15" : "border-chalk/25"
            }`}
          >
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={locale === "es" ? "Switch language to English" : "Cambiar idioma a Español"}
              className={`shrink-0 cursor-pointer whitespace-nowrap border px-3 py-1.5 text-[11px] font-medium tracking-[0.2em] uppercase transition-colors ${
                scrolled
                  ? "border-obsidian/20 text-obsidian hover:border-bronze hover:text-bronze-dark"
                  : "border-chalk/30 text-chalk hover:border-bronze-light hover:text-bronze-light"
              }`}
            >
              <span className={locale === "es" ? "font-semibold" : "opacity-50"}>ES</span>
              <span className="mx-1.5 opacity-40">/</span>
              <span className={locale === "en" ? "font-semibold" : "opacity-50"}>EN</span>
            </button>

            <Link
              href="/#cotizar"
              className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-5 py-2.5 text-[11px] font-medium tracking-[0.16em] uppercase transition-colors xl:text-xs xl:tracking-[0.18em] ${
                scrolled
                  ? "bg-obsidian text-chalk hover:bg-bronze-dark"
                  : "bg-chalk text-obsidian hover:bg-bronze-light"
              }`}
            >
              {t.nav.cta}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Mobile triggers */}
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={toggleLocale}
            aria-label={locale === "es" ? "Switch language to English" : "Cambiar idioma a Español"}
            className={`border px-2.5 py-1 text-[11px] font-medium tracking-[0.18em] uppercase ${
              scrolled ? "border-obsidian/20 text-obsidian" : "border-chalk/30 text-chalk"
            }`}
          >
            {locale.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            className={`p-2 ${scrolled ? "text-obsidian" : "text-chalk"}`}
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="border-t editorial-hairline bg-chalk px-6 py-6 shadow-xl lg:hidden">
          <nav className="flex flex-col gap-4" aria-label="Menú móvil">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="border-b editorial-hairline pb-3 text-xs font-medium tracking-[0.2em] text-obsidian uppercase"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/#cotizar"
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 bg-obsidian px-5 py-3.5 text-xs font-medium tracking-[0.2em] text-chalk uppercase"
            >
              {t.nav.cta}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
