# ADR-001: Ejecución Serverless Stateless en GCP Cloud Run v2 (Scale-to-Zero)

- **Estado:** Aceptado
- **Fecha:** 2026-12-30
- **Contexto del proyecto:** Moyeda Studio Arquitectura (Saltillo · Ramos Arizpe · Derramadero)

---

## Contexto

La plataforma web de Moyeda Studio Arquitectura necesita alta disponibilidad para clientes potenciales (industria, desarrolladores inmobiliarios y clientes residenciales), un punto de contacto seguro (`POST /api/contact`) y soporte para SSR/optimización de imágenes con Next.js (`output: "standalone"`), manteniendo un presupuesto operativo cercano a **$0 USD/mes** y mínima carga de mantenimiento administrativo.

## Decisión

Desplegar la aplicación como un **contenedor OCI stateless en Google Cloud Run v2** con `min_instance_count = 0` (*scale-to-zero*), `max_instance_count` acotado, sin discos persistentes y con gestión declarativa vía Terraform.

## Alternativas Consideradas

1. **Google Kubernetes Engine (GKE Standard / Autopilot):**
   - *Pros:* Ecosistema Kubernetes completo, control granular de red y *service mesh*.
   - *Contras:* Complejidad operativa desproporcionada para un único servicio web; costo base mínimo significativo (nodos/control plane ~$70+ USD/mes en Standard o consumo continuo de vCPU/RAM en Autopilot).
2. **Compute Engine (VM) o VPS tradicional (EC2 / Droplet):**
   - *Pros:* Control total del sistema operativo, cero *cold starts*.
   - *Contras:* Costo fijo mensual ($6–$20+ USD/mes esté o no en uso), responsabilidad directa de parches del OS, renovación de certificados TLS, configuración de Nginx/reverse proxy y ausencia nativa de rollbacks instantáneos por revisión.
3. **Alojamiento puramente estático (Cloud Storage / GitHub Pages):**
   - *Pros:* Costo prácticamente cero.
   - *Contras:* No permite ejecutar el endpoint protegido `POST /api/contact` en servidor (validación de origen, Turnstile, Rate Limiting, inyección de `RESEND_API_KEY` desde Secret Manager y logs JSON estructurados).

## Consecuencias

### Positivas
- **Costo ~$0 USD/mes:** Entra cómodamente dentro de la capa *Always Free* de Cloud Run (2 millones de invocaciones/mes, 360,000 GB-s y 180,000 vCPU-s en `us-central1`).
- **Cero mantenimiento de servidores (*Zero Ops*):** Google administra el kernel, parches del runtime, balanceo L7 y certificados TLS administrados.
- **Revisiones inmutables y Canary nativo:** Cada despliegue genera una revisión independiente que permite enrutar tráfico porcentual (`10% -> 100%`) y ejecutar rollbacks en < 10 segundos.
- **Protección financiera (*Anti-Denial-of-Wallet*):** Al acotar `max_instance_count` en Cloud Run junto con el WAF de Cloudflare, se impide el escalado ilimitado ante picos maliciosos.

### Negativas y Mitigaciones (Trade-offs)
- **Cold starts ocasionales:** Al escalar desde cero tras periodos sin tráfico, la primera petición puede experimentar ~500 ms–1.5 s adicionales.
  - *Mitigación:* Imagen Docker minimalista con Next.js `standalone`, sin dependencias pesadas ni ORM de base de datos, más Uptime Checks periódicos en Cloud Monitoring.
- **Restricción estricta a arquitectura *stateless*:** No se puede almacenar estado en memoria ni en disco local entre peticiones.
  - *Mitigación:* Todo el catálogo reside en Git/imagen inmutable (`ADR-002`) y los leads se despachan de forma síncrona vía API externa (Resend).
