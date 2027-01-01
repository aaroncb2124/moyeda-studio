# ADR-002: Contenido GitOps Validado con Zod y Contacto Stateless (Sin Base de Datos ni CMS)

- **Estado:** Aceptado
- **Fecha:** 2026-12-30
- **Contexto del proyecto:** Moyeda Studio Arquitectura

---

## Contexto

Un estudio de arquitectura actualiza su portafolio de obras de forma periódica (nuevos proyectos, renders o fotografías cada pocas semanas), mientras que las solicitudes de clientes se canalizan por correo electrónico y WhatsApp. Usar un CMS tradicional con base de datos relacional introduce superficie de ataque, costos fijos y complejidad operativa innecesaria.

## Decisión

1. Gestionar el catálogo de proyectos y contenido editorial directamente en **Git** (`src/content/projects/projects.data.ts` e imágenes en `public/images/projects/`), validado en tiempo de compilación y pruebas mediante **Zod** (`npm run test` y `npm run build`).
2. Implementar el formulario de contacto (`POST /api/contact`) de forma **completamente *stateless*** enviando notificaciones transaccionales mediante la API HTTPS de **Resend** (con modo *dry-run* seguro en desarrollo local).

## Alternativas Consideradas

1. **WordPress (o CMS monolítico PHP + MySQL):**
   - *Pros:* Interfaz visual conocida para usuarios no técnicos.
   - *Contras:* Alta superficie de ataque (plugins de terceros, panel `/wp-admin`, inyecciones SQL), necesidad de parches continuos, base de datos persistente, backups y mayor costo de cómputo/DB.
2. **Headless CMS (Strapi / Payload / Sanity) + Cloud SQL (PostgreSQL):**
   - *Pros:* Separación entre panel editorial y frontend Next.js.
   - *Contras:* Cloud SQL tiene un costo fijo mínimo (~$10–$35 USD/mes incluso sin tráfico) y requiere gestión de migraciones, secretos de DB, pools de conexión y respaldos. Además, un fallo del CMS puede desincronizar el estado entre contenido y código.

## Consecuencias

### Positivas
- **Superficie de ataque drásticamente reducida:** No existe base de datos que comprometer ni panel de administración expuesto a ataques de fuerza bruta o CVEs de plugins.
- **Costo $0 USD en persistencia:** Se elimina por completo Cloud SQL, Redis y backups gestionados.
- **Inmutabilidad y rollbacks atómicos:** Código, esquemas Zod e información de proyectos viajan empaquetados en la misma imagen Docker. Un `git revert` o rollback de revisión en Cloud Run revierte instantáneamente tanto la UI como los datos.
- **Garantía de integridad en CI:** Si un campo obligatorio falta o tiene formato inválido, Zod falla en `ci.yml` antes de llegar a producción.

### Negativas y Mitigaciones (Trade-offs)
- **Requiere flujo Git/PR para actualizar el portafolio:** No existe un formulario WYSIWYG en producción para subir fotos.
  - *Mitigación:* Flujo estandarizado de 2 minutos documentado en `docs/GUIA_DEVOPS_DESPLIEGUE.md` (Fase 8), apto incluso desde el editor web de GitHub. Si en el futuro el estudio requiriera edición diaria por personal no técnico, la capa `src/content/` está desacoplada y puede sustituirse por un CMS sin reescribir la UI.
- **Sin histórico de leads almacenado en base de datos propia:** Si falla el proveedor de correo, no hay tabla `leads` local.
  - *Mitigación:* Logs JSON estructurados (sin PII sensible innecesaria, registrando estado de entrega e ID de mensaje) en Cloud Logging y entrega directa al buzón corporativo vía Resend.
