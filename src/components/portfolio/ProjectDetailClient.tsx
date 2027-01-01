"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import type { Project } from "@/lib/content/projects.schema";
import { useLanguage } from "@/lib/i18n/context";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { BeforeAfterSlider } from "@/components/portfolio/BeforeAfterSlider";

interface ProjectDetailClientProps {
  project: Project;
}

export function ProjectDetailClient({ project }: ProjectDetailClientProps) {
  const { locale, t } = useLanguage();

  return (
    <>
      <Navbar solid />
      <main id="main-content" className="bg-travertine pt-28 pb-24">
        <article className="mx-auto max-w-6xl px-6 lg:px-10">
          {/* Breadcrumb */}
          <Link
            href="/#portafolio"
            className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-stone-muted uppercase transition-colors hover:text-obsidian"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t.projectDetail.back}</span>
          </Link>

          {/* Editorial Title */}
          <header className="mt-8 border-b editorial-hairline pb-10">
            <p className="text-[11px] font-semibold tracking-[0.26em] text-bronze-dark uppercase">
              {t.portfolio.filters[project.category]} ·{" "}
              {project.status === "completed"
                ? t.projectDetail.statusCompleted
                : t.projectDetail.statusProgress}
            </p>
            <h1 className="mt-4 font-serif text-4xl font-light leading-tight text-obsidian sm:text-6xl">
              {project.title[locale]}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-muted">
              {project.summary[locale]}
            </p>

            {/* Technical spec bar */}
            <dl className="mt-10 grid grid-cols-2 gap-6 border-t editorial-hairline pt-7 sm:grid-cols-4">
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.22em] text-stone-muted uppercase">
                  {t.projectDetail.location}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-obsidian">{project.location}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.22em] text-stone-muted uppercase">
                  {t.projectDetail.area}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-obsidian">
                  {project.areaM2} {t.portfolio.areaUnit}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.22em] text-stone-muted uppercase">
                  {t.projectDetail.year}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-obsidian">{project.year}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold tracking-[0.22em] text-stone-muted uppercase">
                  {t.projectDetail.discipline}
                </dt>
                <dd className="mt-1.5 text-sm font-medium text-obsidian">
                  {t.portfolio.filters[project.category]}
                </dd>
              </div>
            </dl>
          </header>

          {/* Hero photograph */}
          <div className="relative mt-10 aspect-[16/9] w-full overflow-hidden border editorial-hairline bg-obsidian">
            <Image
              src={project.coverImage}
              alt={project.title[locale]}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1152px"
              className="object-cover"
            />
          </div>

          {/* Narrative + Scope & Materials */}
          <div className="mt-14 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-serif text-2xl font-light leading-relaxed text-obsidian sm:text-3xl">
                {project.narrative[locale]}
              </p>
            </div>

            <div className="space-y-8 border-t editorial-hairline pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
              <div>
                <h2 className="text-[11px] font-semibold tracking-[0.24em] text-bronze-dark uppercase">
                  {t.projectDetail.scopeTitle}
                </h2>
                <ul className="mt-4 space-y-2.5">
                  {project.scope.map((item) => (
                    <li
                      key={item.es}
                      className="flex items-start gap-2.5 text-sm text-obsidian/85"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-bronze-dark"
                        aria-hidden="true"
                      />
                      <span>{item[locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t editorial-hairline pt-8">
                <h2 className="text-[11px] font-semibold tracking-[0.24em] text-bronze-dark uppercase">
                  {t.projectDetail.materialsTitle}
                </h2>
                <ul className="mt-4 space-y-2 text-sm text-stone-muted">
                  {project.materials.map((mat) => (
                    <li key={mat.es} className="flex items-center gap-2.5">
                      <span className="h-1.5 w-1.5 bg-bronze" aria-hidden="true" />
                      <span>{mat[locale]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Before / After if available */}
          {project.beforeAfter && (
            <section className="mt-20 border-t editorial-hairline pt-14">
              <h2 className="font-serif text-3xl font-light text-obsidian">
                {t.projectDetail.beforeAfterTitle}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-stone-muted">
                {project.beforeAfter.caption[locale]}
              </p>
              <div className="mt-7">
                <BeforeAfterSlider
                  beforeImage={project.beforeAfter.beforeImage}
                  afterImage={project.beforeAfter.afterImage}
                  beforeLabel={project.beforeAfter.beforeLabel[locale]}
                  afterLabel={project.beforeAfter.afterLabel[locale]}
                  hint={t.portfolio.sliderHint}
                />
              </div>
            </section>
          )}

          {/* Gallery */}
          {project.gallery.length > 1 && (
            <section className="mt-20 border-t editorial-hairline pt-14">
              <h2 className="text-[11px] font-semibold tracking-[0.24em] text-bronze-dark uppercase">
                {t.projectDetail.galleryTitle}
              </h2>
              <div className="mt-7 grid gap-6 md:grid-cols-2">
                {project.gallery.slice(1).map((img, i) => (
                  <div
                    key={`${img}-${i}`}
                    className="relative aspect-[4/3] overflow-hidden border editorial-hairline bg-obsidian"
                  >
                    <Image
                      src={img}
                      alt={`${project.title[locale]} — vista ${i + 2}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Bottom CTA */}
          <section className="mt-20 border editorial-hairline-dark bg-obsidian p-10 text-chalk sm:p-14">
            <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="font-serif text-3xl font-light text-chalk sm:text-4xl">
                  {t.projectDetail.ctaTitle}
                </h2>
                <p className="mt-3 text-sm text-chalk/75">{t.projectDetail.ctaDesc}</p>
              </div>
              <Link
                href="/#cotizar"
                className="inline-flex shrink-0 items-center gap-2 bg-chalk px-7 py-4 text-xs font-semibold tracking-[0.2em] text-obsidian uppercase transition-colors hover:bg-bronze-light"
              >
                {t.projectDetail.ctaButton}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
