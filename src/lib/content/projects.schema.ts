import { z } from "zod";

const SafeImagePathSchema = z
  .string()
  .startsWith("/images/")
  .refine(
    (path) => !path.includes("..") && !path.includes("\\") && !/[\r\n\0]/.test(path),
    { message: "Image path must be a safe relative path under /images/" },
  );

export const ProjectCategorySchema = z.enum([
  "diseno",
  "interiorismo",
  "construccion",
  "administracion",
]);

export const LocalizedTextSchema = z
  .object({
    es: z.string().min(1),
    en: z.string().min(1),
  })
  .strict();

export const BeforeAfterSchema = z
  .object({
    beforeImage: SafeImagePathSchema,
    afterImage: SafeImagePathSchema,
    beforeLabel: LocalizedTextSchema,
    afterLabel: LocalizedTextSchema,
    caption: LocalizedTextSchema,
  })
  .strict();

export const ProjectSchema = z
  .object({
    id: z.string().min(1),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: LocalizedTextSchema,
    category: ProjectCategorySchema,
    location: z.string().min(2),
    year: z.number().int().min(2015).max(2035),
    areaM2: z.number().positive(),
    status: z.enum(["completed", "in-progress"]),
    featured: z.boolean(),
    coverImage: SafeImagePathSchema,
    gallery: z.array(SafeImagePathSchema).min(1),
    summary: LocalizedTextSchema,
    narrative: LocalizedTextSchema,
    scope: z.array(LocalizedTextSchema).min(1),
    materials: z.array(LocalizedTextSchema).min(1),
    beforeAfter: BeforeAfterSchema.optional(),
  })
  .strict();

export const ProjectsListSchema = z.array(ProjectSchema).min(1);

export type ProjectCategory = z.infer<typeof ProjectCategorySchema>;
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;
export type BeforeAfter = z.infer<typeof BeforeAfterSchema>;
export type Project = z.infer<typeof ProjectSchema>;
