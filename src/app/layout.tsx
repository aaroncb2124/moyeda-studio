import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/300.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/plus-jakarta-sans/300.css";
import "@fontsource/plus-jakarta-sans/400.css";
import "@fontsource/plus-jakarta-sans/500.css";
import "@fontsource/plus-jakarta-sans/600.css";
import "@fontsource/plus-jakarta-sans/700.css";
import { LanguageProvider } from "@/lib/i18n/context";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://moyedastudio.com"
  ),
  title: {
    default: "Moyeda Studio Arquitectura | Saltillo · Ramos Arizpe · Derramadero",
    template: "%s | Moyeda Studio Arquitectura",
  },
  description:
    "Soluciones integrales para espacios extraordinarios. Diseño Arquitectónico, Interiorismo, Construcción y Administración de Obra en Saltillo, Ramos Arizpe y Derramadero, Coahuila.",
  keywords: [
    "Moyeda Studio",
    "arquitectura Saltillo",
    "interiorismo Saltillo",
    "construcción Ramos Arizpe",
    "administración de obra Derramadero",
    "despacho de arquitectura Coahuila",
  ],
  authors: [{ name: "Moyeda Studio Arquitectura" }],
  openGraph: {
    type: "website",
    locale: "es_MX",
    alternateLocale: ["en_US"],
    siteName: "Moyeda Studio Arquitectura",
    title: "Moyeda Studio Arquitectura — Diseño que se vive",
    description:
      "Diseño Arquitectónico, Interiorismo, Construcción y Administración de Obra en Saltillo, Ramos Arizpe y Derramadero.",
    images: [
      {
        url: "/images/projects/hero-pavilion.jpg",
        width: 1600,
        height: 900,
        alt: "Moyeda Studio Arquitectura — Pabellón contemporáneo al atardecer",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#141414",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="min-h-screen bg-travertine text-obsidian antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:bg-obsidian focus:px-4 focus:py-2 focus:text-sm focus:text-chalk focus:outline-none focus:ring-2 focus:ring-bronze"
        >
          Ir al contenido principal
        </a>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
