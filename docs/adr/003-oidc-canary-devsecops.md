# ADR-003: Postura DevSecOps — OIDC sin Llaves Estáticas, Contenedores Hardened, Trivy/SBOM y Canary Releases

- **Estado:** Aceptado
- **Fecha:** 2026-12-30
- **Contexto del proyecto:** Moyeda Studio Arquitectura

---

## Contexto

Incluso en proyectos corporativos ligeros, los vectores de compromiso más frecuentes ocurren en tres puntos: (1) filtración de credenciales estáticas en CI/CD, (2) imágenes de contenedor con vulnerabilidades o ejecutándose como `root`, y (3) abuso de endpoints públicos de contacto (*spam*, *header injection*, *denial-of-wallet*). Además, un despliegue directo al 100% sin verificación gradual aumenta el radio de impacto ante fallos sutiles en producción.

## Decisión

Adoptar una arquitectura **DevSecOps con defensa en profundidad** en todo el ciclo de vida:

1. **Autenticación CI/CD sin secretos estáticos:** Conectar GitHub Actions con GCP mediante **Workload Identity Federation (OIDC)** con restricción estricta al repositorio autorizado.
2. **Contenedores endurecidos (*Hardened Containers*):** Imagen multi-stage basada en Next.js `standalone`, usuario no privilegiado (**non-root**), superficie mínima de paquetes y postura compatible con filesystem restringido.
3. **Seguridad en cadena de suministro (Supply Chain):** Escaneo de secretos en código (**Gitleaks**), análisis de vulnerabilidades de contenedor (**Trivy** bloqueando severidades altas/críticas) y generación de **SBOM** en CI.
4. **Defensa en profundidad en `POST /api/contact`:** WAF + Rate Limiting en Cloudflare -> validación de `Origin` (`ALLOWED_ORIGINS`) -> Cloudflare Turnstile (opcional) -> campo *honeypot* y tiempo mínimo de llenado -> validación estricta con **Zod** + sanitización anti-inyección -> inyección de `RESEND_API_KEY` desde **GCP Secret Manager** en *runtime*.
5. **Progressive Delivery:** Despliegues **Canary (10% -> 100%)** sobre revisiones inmutables de Cloud Run respaldados por Uptime Checks y **SLO de 99.9%** en Cloud Monitoring.

## Alternativas Consideradas

1. **Service Account Key JSON almacenada como GitHub Secret:**
   - *Rechazada:* Las llaves JSON son credenciales estáticas de larga duración; si se filtran o no se rotan, otorgan acceso persistente a GCP. OIDC emite tokens de minutos acotados al workflow y rama.
2. **Despliegue directo (`100%` tráfico inmediato) sin escaneos de seguridad en CI:**
   - *Rechazada:* Acelera marginalmente el pipeline (~1–2 min) a costa de exponer CVEs conocidos en producción y elevar el MTTR ante regresiones.

## Consecuencias

### Positivas
- **Cero credenciales de GCP almacenadas en GitHub:** Se elimina el riesgo de rotación olvidada o robo de JSON keys.
- **Trazabilidad y cumplimiento:** Cada artefacto desplegado en Artifact Registry cuenta con etiqueta inmutable por SHA, escaneo Trivy aprobado y SBOM asociado.
- **Blast radius controlado:** Un error en producción que supere los tests unitarios impacta como máximo al 10% inicial del tráfico durante la ventana Canary y se revierte en segundos mediante re-enrutamiento de tráfico en Cloud Run.
- **Resistencia frente a bots y abusos:** Combinar controles en el borde (Cloudflare) con controles de aplicación (Zod, Origin, Honeypot, Rate Limit) evita facturas inesperadas y abuso de cuota de correo.

### Negativas y Mitigaciones (Trade-offs)
- **Mayor tiempo de ejecución en CI/CD:** Los pasos de Gitleaks, Trivy, SBOM y validación Canary añaden algunos minutos al ciclo de release.
  - *Mitigación:* Uso de caché de capas Docker y build `standalone` optimizado; la ganancia en seguridad y confianza operativa compensa ampliamente el tiempo adicional.
- **Complejidad inicial de bootstrap:** Configurar WIF/OIDC y módulos IAM en Terraform requiere mayor rigor inicial que pegar una llave JSON.
  - *Mitigación:* Toda la configuración queda automatizada en los módulos Terraform y documentada paso a paso en `docs/GUIA_DEVOPS_DESPLIEGUE.md`.
