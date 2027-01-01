import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  ProjectSchema,
  ProjectsListSchema,
} from "@/lib/content/projects.schema";
import { PROJECTS } from "@/content/projects/projects.data";

function createValidProject(overrides: Record<string, unknown> = {}) {
  return {
    id: "casa-sierra-alta",
    slug: "casa-sierra-alta",
    title: {
      es: "Casa Sierra Alta",
      en: "Sierra Alta House",
    },
    category: "construccion",
    location: "Saltillo, Coahuila",
    year: 2025,
    areaM2: 340,
    status: "completed",
    featured: true,
    coverImage: "/images/projects/casa-sierra-alta-cover.jpg",
    gallery: [
      "/images/projects/casa-sierra-alta-1.jpg",
      "/images/projects/casa-sierra-alta-2.jpg",
    ],
    summary: {
      es: "Residencia contemporánea de piedra local y madera natural.",
      en: "Contemporary residence crafted with local stone and natural wood.",
    },
    narrative: {
      es: "Diseñada para aprovechar la orientación solar y las vistas a la sierra de Zapalinamé.",
      en: "Designed to harness solar orientation and views toward the Zapalinamé mountains.",
    },
    scope: [
      { es: "Proyecto ejecutivo", en: "Executive design" },
      { es: "Construcción llave en mano", en: "Turnkey construction" },
    ],
    materials: [
      { es: "Concreto aparente", en: "Exposed concrete" },
      { es: "Cantera regional", en: "Regional quarry stone" },
    ],
    beforeAfter: {
      beforeImage: "/images/projects/casa-sierra-alta-before.jpg",
      afterImage: "/images/projects/casa-sierra-alta-after.jpg",
      beforeLabel: { es: "Obra gris", en: "Shell & core" },
      afterLabel: { es: "Entrega final", en: "Final handover" },
      caption: {
        es: "Transformación integral de fachada y acceso.",
        en: "Complete facade and entrance transformation.",
      },
    },
    ...overrides,
  };
}

describe("Projects Content Schema", () => {
  it("validates a complete project with beforeAfter and ProjectsListSchema", () => {
    const project = createValidProject();
    expect(ProjectSchema.safeParse(project).success).toBe(true);
    expect(ProjectsListSchema.safeParse([project]).success).toBe(true);
  });

  it("validates a project without optional beforeAfter", () => {
    const project = createValidProject();
    delete (project as Record<string, unknown>).beforeAfter;
    expect(ProjectSchema.safeParse(project).success).toBe(true);
  });

  it("rejects invalid slugs, categories, external image URLs, and path traversal", () => {
    expect(
      ProjectSchema.safeParse(
        createValidProject({ slug: "Casa Sierra Alta!" }),
      ).success,
    ).toBe(false);

    expect(
      ProjectSchema.safeParse(createValidProject({ category: "invalid-cat" }))
        .success,
    ).toBe(false);

    expect(
      ProjectSchema.safeParse(
        createValidProject({ coverImage: "https://evil.example/image.jpg" }),
      ).success,
    ).toBe(false);

    expect(
      ProjectSchema.safeParse(
        createValidProject({ coverImage: "/images/../../etc/passwd" }),
      ).success,
    ).toBe(false);
  });

  it("rejects unknown extra fields, empty arrays, and out-of-range numeric values", () => {
    expect(
      ProjectSchema.safeParse(createValidProject({ unexpected: "field" }))
        .success,
    ).toBe(false);

    expect(
      ProjectSchema.safeParse(createValidProject({ gallery: [] })).success,
    ).toBe(false);

    expect(
      ProjectSchema.safeParse(createValidProject({ areaM2: -10 })).success,
    ).toBe(false);

    expect(
      ProjectSchema.safeParse(createValidProject({ year: 2010 })).success,
    ).toBe(false);

    expect(ProjectsListSchema.safeParse([]).success).toBe(false);
  });

  it("validates the live Moyeda Studio catalog and confirms every local asset exists", () => {
    const parsed = ProjectsListSchema.safeParse(PROJECTS);
    expect(parsed.success).toBe(true);
    expect(PROJECTS.length).toBeGreaterThanOrEqual(6);

    const publicDir = path.resolve(process.cwd(), "public");
    for (const project of PROJECTS) {
      const assets = [
        project.coverImage,
        ...project.gallery,
        ...(project.beforeAfter
          ? [project.beforeAfter.beforeImage, project.beforeAfter.afterImage]
          : []),
      ];
      for (const relPath of assets) {
        const fullPath = path.join(publicDir, relPath.replace(/^\//, ""));
        expect(fs.existsSync(fullPath)).toBe(true);
      }
    }
  });
});
