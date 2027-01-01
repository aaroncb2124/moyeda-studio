"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { PROJECTS } from "@/content/projects/projects.data";
import type { ProjectCategory } from "@/lib/content/projects.schema";
import { useLanguage } from "@/lib/i18n/context";
import { BeforeAfterSlider } from "@/components/portfolio/BeforeAfterSlider";

type FilterKey = "all" | ProjectCategory;

export function PortfolioSection() {
  const { locale, t } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<FilterKey>("all");

  const filterKeys: FilterKey[] = [
    "all",
    "diseno",
    "interiorismo",
    "construccion",
    "administracion",
  ];

  const filteredProjects =
    activeFilter === "all"
      ? PROJECTS
      : PROJECTS.filter((p) => p.category === activeFilter);

  const featuredTransformation = PROJECTS.find((p) => p.beforeAfter);

  return (
    <section
      id="portafolio"
      className="scroll-mt-24 border-t editorial-hairline bg-travertine py-24 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header + Filter tabs */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-[1px] w-8 bg-bronze" aria-hidden="true" />
              <p className="text-[11px] font-semibold tracking-[0.26em] text-bronze-dark uppercase">
                {t.portfolio.eyebrow}
              </p>
            </div>
            <h2 className="font-serif text-4xl font-light leading-[1.08] text-obsidian sm:text-5xl">
              {t.portfolio.headline}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-muted">
              {t.portfolio.subtitle}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar proyectos por disciplina"
            className="flex flex-wrap gap-2"
          >
            {filterKeys.map((key) => {
              const isSelected = activeFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFilter(key)}
                  className={`cursor-pointer border px-4 py-2 text-[11px] font-medium tracking-[0.18em] uppercase transition-colors ${
                    isSelected
                      ? "border-obsidian bg-obsidian text-chalk"
                      : "border-obsidian/20 bg-chalk text-obsidian/80 hover:border-bronze hover:text-bronze-dark"
                  }`}
                >
                  {t.portfolio.filters[key]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Projects Grid */}
        <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project, index) => (
            <article
              key={project.id}
              className={`group flex flex-col border editorial-hairline bg-chalk transition-all duration-300 hover:border-bronze ${
                activeFilter === "all" && index === 0 ? "md:col-span-2 lg:col-span-2" : ""
              }`}
            >
              <Link
                href={`/proyectos/${project.slug}`}
                className="relative block aspect-[16/10] w-full overflow-hidden bg-obsidian"
              >
                <Image
                  src={project.coverImage}
                  alt={project.title[locale]}
                  fill
                  sizes={
                    activeFilter === "all" && index === 0
                      ? "(max-width: 1024px) 100vw, 66vw"
                      : "(max-width: 768px) 100vw, 33vw"
                  }
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute top-4 left-4 bg-obsidian/80 px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-chalk uppercase backdrop-blur-sm">
                  {t.portfolio.filters[project.category]}
                </div>
              </Link>

              <div className="flex flex-1 flex-col justify-between p-6 lg:p-7">
                <div>
                  <div className="flex items-center justify-between text-[11px] tracking-[0.14em] text-stone-muted uppercase">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-bronze" aria-hidden="true" />
                      {project.location}
                    </span>
                    <span>
                      {project.areaM2} {t.portfolio.areaUnit} · {project.year}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl font-medium text-obsidian transition-colors group-hover:text-bronze-dark lg:text-3xl">
                    <Link href={`/proyectos/${project.slug}`}>{project.title[locale]}</Link>
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-stone-muted">
                    {project.summary[locale]}
                  </p>
                </div>

                <div className="mt-6 border-t editorial-hairline pt-4">
                  <Link
                    href={`/proyectos/${project.slug}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-obsidian uppercase transition-colors group-hover:text-bronze-dark"
                  >
                    <span>{t.portfolio.viewCase}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Dedicated Before / After Transformation Showcase */}
        {featuredTransformation?.beforeAfter && (
          <div
            id="antes-despues"
            className="mt-24 scroll-mt-24 border-t editorial-hairline pt-20"
          >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <div className="mb-4 flex items-center gap-3">
                  <span className="h-[1px] w-8 bg-bronze" aria-hidden="true" />
                  <p className="text-[11px] font-semibold tracking-[0.26em] text-bronze-dark uppercase">
                    {t.portfolio.beforeAfterEyebrow}
                  </p>
                </div>
                <h3 className="font-serif text-3xl font-light leading-tight text-obsidian sm:text-5xl">
                  {t.portfolio.beforeAfterHeadline}
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-stone-muted lg:col-span-5">
                {t.portfolio.beforeAfterDesc}
              </p>
            </div>

            <div className="mt-10">
              <BeforeAfterSlider
                beforeImage={featuredTransformation.beforeAfter.beforeImage}
                afterImage={featuredTransformation.beforeAfter.afterImage}
                beforeLabel={featuredTransformation.beforeAfter.beforeLabel[locale]}
                afterLabel={featuredTransformation.beforeAfter.afterLabel[locale]}
                hint={t.portfolio.sliderHint}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
