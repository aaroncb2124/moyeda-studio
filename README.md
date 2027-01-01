# Moyeda Studio Arquitectura — Plataforma Web & Blueprint DevSecOps

[![Next.js 15](https://img.shields.io/badge/Next.js-15_Standalone-000000?logo=nextdotjs)](https://nextjs.org/)
[![Terraform](https://img.shields.io/badge/IaC-Terraform_Modular-7B42BC?logo=terraform)](https://www.terraform.io/)
[![GCP Cloud Run](https://img.shields.io/badge/Cloud-GCP_Cloud_Run_v2-4285F4?logo=googlecloud)](https://cloud.google.com/run)
[![Security OIDC](https://img.shields.io/badge/Auth-OIDC_Keyless-0A7E07)](#seguridad-y-devsecops)
[![SLO 99.9%](https://img.shields.io/badge/SRE_SLO-99.9%25_Availability-0052CC)](#seguridad-y-devsecops)

> **Executive Summary (English for International DevOps / SRE Recruiters):**
> Production-grade corporate web platform for **Moyeda Studio Arquitectura** (Saltillo · Ramos Arizpe · Derramadero, Mexico), engineered as an end-to-end **DevSecOps & Cloud SRE reference implementation** on a **~$0–$5 USD/month** serverless budget. Features modular Terraform IaC, keyless GitHub-to-GCP **OIDC (Workload Identity Federation)**, hardened non-root multi-stage Docker builds, **Gitleaks + Trivy + SBOM** supply-chain scanning, **Cloudflare WAF/Turnstile**, **Canary deployments (10% → 100%)** on Cloud Run v2, and **99.9% availability SLO** monitoring — with zero databases to patch or static JSON keys to rotate.

---

## Descripción del proyecto

**Moyeda Studio Arquitectura** es el estudio de arquitectura, diseño ejecutivo y construcción ubicado en la región industrial de **Saltillo · Ramos Arizpe · Derramadero (Coahuila, México)**.

Desde el punto de vista de ingeniería, este repositorio demuestra cómo llevar un sitio corporativo moderno (**Next.js 15 + React 19 + TypeScript + Tailwind CSS v4 + Zod**) a producción con estándares **Cloud-Native, DevSecOps y SRE**, manteniendo la operación diaria en **~$0 USD/mes** y permitiendo actualizar el portafolio de proyectos mediante un flujo **GitOps en 2 minutos**.

---

## Arquitectura Cloud & CI/CD

```mermaid
flowchart LR
    subgraph Edge["Borde y Seguridad (Cloudflare Free)"]
        User["Cliente / Navegador"] --> CF["Cloudflare DNS + TLS Full Strict + WAF + Rate Limit"]
    end

    subgraph GCP["Google Cloud Platform (us-central1)"]
        CF --> CR["Cloud Run v2 (Scale-to-Zero, Non-Root)"]
        CR -- "Canary 10% / Estable 90%" --> Rev["Revisiones Inmutables"]
        CR -- "Runtime Secret Injection" --> SM["Secret Manager (resend-api-key)"]
        CR -- "JSON Logs / Uptime" --> MON["Cloud Monitoring (SLO 99.9% + Alertas)"]
    end

    CR -- "HTTPS API (Leads)" --> Resend["Resend Transactional Email"]

    subgraph CICD["DevSecOps Pipeline (GitHub Actions)"]
        Dev["Git PR -> main"] --> CI["CI: Lint + Vitest + Gitleaks + Trivy + SBOM"]
        CI -- "OIDC / WIF (Sin llaves JSON)" --> GAR["Artifact Registry (Cleanup Policy)"]
        GAR --> CR
    end
```

---

## Seguridad y DevSecOps

- **AppSec & Cabeceras Endurecidas:** Cabeceras de seguridad HTTP configuradas en `next.config.ts` (`X-DNS-Prefetch-Control`, `X-Download-Options`, `X-Permitted-Cross-Domain-Policies`, `poweredByHeader: false`) más política de caché inmutable para assets estáticos.
- **Endpoint `/api/contact` con Defensa en Profundidad:**
  - Validación estricta de esquemas con **Zod** y sanitización anti-inyección.
  - Verificación de cabecera `Origin` (`ALLOWED_ORIGINS`), *honeypot*, tiempo mínimo de interacción, *rate limiting* y soporte opcional para **Cloudflare Turnstile**.
  - Entrega *stateless* vía **Resend** usando `RESEND_API_KEY` inyectada en *runtime* desde **GCP Secret Manager**.
- **Contenedor Hardened:** Construcción multi-stage con `next build` (`output: "standalone"`), ejecución como usuario **non-root**, superficie mínima de sistema operativo y sin secretos embebidos en la imagen.
- **Infraestructura como Código (Terraform Modular):** 4 módulos desacoplados (**Artifact Registry**, **IAM/WIF OIDC**, **Cloud Run v2**, **Monitoring/SLO 99.9%**) con estado remoto versionado en **GCS**.
- **Zero Static Keys (OIDC):** GitHub Actions se autentica ante Google Cloud mediante **Workload Identity Federation**, eliminando llaves JSON de Service Account.
- **Supply Chain Security:** Pipeline CI con **Gitleaks** (detección de secretos), **Trivy** (escaneo de CVEs en imagen Docker) y generación de **SBOM**.
- **Progressive Delivery & SRE:** Despliegues **Canary (10% → 100%)**, rollback de tráfico en < 10 segundos por revisión inmutable, Uptime Checks globales, logs JSON estructurados y **SLO de disponibilidad del 99.9%**.

---

## Desglose de costos mensuales estimados (~$0–$5 USD/mes)

| Servicio | Plan / Capa | Uso esperado | Costo estimado / mes |
| :--- | :--- | :--- | :---: |
| **GCP Cloud Run v2** | Always Free (`scale-to-zero`) | < 2M peticiones / mes, < 360k GB-s | **$0.00 USD** |
| **GCP Artifact Registry** | Always Free (0.5 GB) | Imágenes recientes con *cleanup policy* | **$0.00 USD** |
| **GCP Secret Manager** | Always Free (6 versiones) | 1–2 secretos activos (`resend-api-key`) | **$0.00 USD** |
| **Cloud Monitoring & Logging** | Free Tier (50 GB logs) | Uptime Check + SLO 99.9% + logs JSON | **$0.00 USD** |
| **GCS (Terraform State)** | Standard Regional | Estado `< 1 MB` versionado | **~$0.01 USD** |
| **Resend** | Free Tier | Hasta 3,000 correos/mes (100/día) | **$0.00 USD** |
| **Cloudflare** | Free Tier | DNS, TLS Full (Strict), WAF, Turnstile | **$0.00 USD** |
| **Total Operativo** | **Budget Guardrail: $5 USD** | Portafolio corporativo + tráfico normal | **~$0.00 – $0.50 USD** |

*(Nota: El dominio personalizado `.com` tiene un costo anual de registrador externo de ~$10–$15 USD/año, independiente de la infraestructura cloud).*

---

## Ejecución rápida en local

### Opción A: Desarrollo con Node.js (`>= 22`)

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno locales (modo dry-run seguro para contacto)
cp .env.example .env.local

# 3. Levantar servidor de desarrollo
npm run dev
```

Comandos de validación de calidad y pruebas:

```bash
npm run lint        # Análisis estático con ESLint
npm run typecheck   # Verificación estricta de TypeScript
npm run test        # Pruebas unitarias y validación de esquemas Zod (Vitest)
npm run build       # Compilación standalone de producción
```

### Opción B: Contenedor Docker local

```bash
docker compose up --build
```

La aplicación quedará disponible en `http://localhost:3000`.

---

## Documentación operativa y Decisiones de Arquitectura (ADRs)

| Documento | Descripción |
| :--- | :--- |
| **[Guía Operativa DevOps & Cloud (Paso a Paso)](docs/GUIA_DEVOPS_DESPLIEGUE.md)** | Manual práctico completo (Fases 0 a 8): cuenta GCP + Budget Alert $5, Gobernanza GitHub, Bootstrap Terraform GCS, OIDC sin llaves JSON, Secret Manager + Resend + Turnstile, Cloudflare WAF/TLS, primer Release Canary, rollback en 10s y actualización GitOps en 2 min. |
| **[ADR-001: Cloud Run v2 Stateless Scale-to-Zero](docs/adr/001-cloud-run-stateless.md)** | Por qué Cloud Run v2 frente a GKE, Compute Engine o VPS tradicional. |
| **[ADR-002: Contenido GitOps + Zod sin Base de Datos](docs/adr/002-gitops-content-no-db.md)** | Por qué catálogo en Git validado con Zod y contacto stateless frente a WordPress/CMS/Cloud SQL. |
| **[ADR-003: OIDC, Hardened Containers, Trivy/SBOM y Canary](docs/adr/003-oidc-canary-devsecops.md)** | Fundamento de seguridad en CI/CD, defensa en profundidad del formulario y *progressive delivery*. |
