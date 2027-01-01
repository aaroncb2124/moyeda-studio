# Guía Operativa DevOps, Cloud & SRE — Moyeda Studio Arquitectura

> **Propósito de este manual:** Llevar la plataforma de **Moyeda Studio Arquitectura** desde tu máquina local hasta producción en **Google Cloud Platform (GCP)** con postura **DevSecOps**, despliegue **Canary**, observabilidad **SRE (SLO 99.9%)** y un costo operativo cercano a **$0 USD/mes**, cubriendo absolutamente **todo lo que NO es escribir código de aplicación**.

---

## Mapa general del despliegue

```mermaid
flowchart LR
    A["Fase 0-1: CLI + GCP + Budget $5"] --> B["Fase 2: GitHub + Branch Protection"]
    B --> C["Fase 3: Bucket GCS + Terraform Apply"]
    C --> D["Fase 4: OIDC sin llaves JSON"]
    D --> E["Fase 5: Secret Manager + Resend + Turnstile"]
    E --> F["Fase 6: Dominio + Cloudflare WAF/TLS"]
    F --> G["Fase 7: Primer Release Canary + SRE"]
    G --> H["Fase 8: Operación GitOps en 2 min"]
```

> [!TIP]
> **Consejo para terminal en Windows:** Varios comandos de esta guía usan sintaxis Bash estándar (variables como `$PROJECT_ID` y pipes). Puedes ejecutarlos directamente en **Git Bash**, **WSL2** o en **Google Cloud Shell** (la terminal gratuita incluida dentro de la consola web de GCP). Cuando un paso requiera especial cuidado en PowerShell (por ejemplo, al guardar secretos sin saltos de línea), se incluye el comando exacto para ambos entornos.

---

## Fase 0 — Prerrequisitos y cuentas gratuitas

### 0.1 Herramientas a instalar en tu estación de trabajo

Instala las siguientes herramientas antes de iniciar:

| Herramienta | Para qué se usa | Enlace oficial / Notas |
| :--- | :--- | :--- |
| **Git** | Control de versiones y flujo GitOps | `https://git-scm.com/downloads` |
| **GitHub CLI (`gh`)** | Crear repo, variables y PRs desde terminal | `https://cli.github.com/` |
| **Google Cloud CLI (`gcloud`)** | Administrar proyectos GCP, Secret Manager y Cloud Run | `https://cloud.google.com/sdk/docs/install` |
| **Terraform (`>= 1.6`)** | Provisionar infraestructura declarativa (IaC) | `https://developer.hashicorp.com/terraform/install` *(opcional si usas el contenedor Docker oficial en Fase 3)* |
| **Docker Desktop / Engine** | Construir y probar el contenedor localmente | `https://docs.docker.com/get-docker/` |
| **Node.js (`>= 22`)** | Validar linting, tipos y tests antes de cada PR | `https://nodejs.org/` |

Verifica que todo responda correctamente en tu terminal:

```bash
git --version
gh --version
gcloud version
terraform version
docker --version
node --version
```

### 0.2 Cuentas gratuitas necesarias

Crea (o ten a la mano) estas cuatro cuentas en su **plan gratuito**:

1. **Google Cloud Platform (GCP):** Incluye **$300 USD** en créditos de bienvenida (90 días) y capa **Always Free** permanente (Cloud Run: 2 millones de peticiones/mes, 360,000 GB-s y 180,000 vCPU-s; Artifact Registry: 0.5 GB; Secret Manager: 6 versiones activas; Cloud Logging: 50 GB/mes).
2. **GitHub Free:** Repositorio, **GitHub Actions** (2,000 min/mes en repos privados o ilimitado en públicos), Branch Protection, Dependabot y Secret Scanning.
3. **Resend (Free Tier):** Hasta **3,000 correos/mes** (100/día) sin costo para entregar los leads del formulario `/api/contact`.
4. **Cloudflare (Free Tier):** DNS autoritativo rápido, certificado SSL/TLS Edge, regla de Rate Limiting gratuita, WAF básico y **Turnstile** (protección anti-bot invisible).

> [!NOTE]
> **¿Por qué existe esta fase? (Enfoque de entrevista DevOps):**
> Demuestra criterio de **FinOps y arquitectura pragmática**: antes de aprovisionar un solo recurso, se diseña el stack seleccionando servicios *serverless scale-to-zero* y capas gratuitas confiables para mantener el **TCO (Total Cost of Ownership)** en ~$0/mes sin sacrificar seguridad ni automatización.

---

## Fase 1 — Preparación de Google Cloud Platform (GCP) con control de costos (~$0/mes)

### 1.1 Definir variables de trabajo y autenticar `gcloud`

Inicia sesión en Google Cloud y define un ID de proyecto único a nivel global (puedes ajustar el sufijo numérico):

```bash
# 1. Autenticación interactiva y credenciales ADC (para Terraform)
gcloud auth login
gcloud auth application-default login

# 2. Variables de sesión (ajusta PROJECT_ID con un identificador único)
export PROJECT_ID="moyeda-studio-prod-01"
export REGION="us-central1"
export BILLING_ACCOUNT_ID=$(gcloud billing accounts list --format="value(ACCOUNT_ID)" --limit=1)

echo "Proyecto: $PROJECT_ID | Región: $REGION | Billing: $BILLING_ACCOUNT_ID"
```

> [!TIP]
> **¿Por qué `us-central1`?** Es una de las regiones Tier-1 incluidas en la capa **Always Free** de Cloud Run, ofrece baja latencia hacia el norte de México (Saltillo / Ramos Arizpe / Monterrey) y tiene disponibilidad completa de Artifact Registry y Cloud Monitoring.

### 1.2 Crear el proyecto, vincular facturación y activar APIs base

```bash
# Crear proyecto GCP aislado para el portafolio
gcloud projects create "$PROJECT_ID" --name="Moyeda Studio Arquitectura"

# Seleccionar el proyecto como activo
gcloud config set project "$PROJECT_ID"

# Vincular cuenta de facturación (requisito para habilitar Cloud Run y Artifact Registry)
gcloud billing projects link "$PROJECT_ID" --billing-account="$BILLING_ACCOUNT_ID"

# Habilitar APIs mínimas necesarias para el bootstrap y Terraform
gcloud services enable \
  cloudresourcemanager.googleapis.com \
  serviceusage.googleapis.com \
  iam.googleapis.com \
  iamcredentials.googleapis.com \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  monitoring.googleapis.com \
  logging.googleapis.com \
  billingbudgets.googleapis.com
```

### 1.3 Configurar Budget Alert en $5 USD (50%, 80%, 100%)

Nunca operes una cuenta Cloud sin alertas de presupuesto. Crea un presupuesto mensual de **$5 USD** con notificaciones al 50% ($2.50), 80% ($4.00) y 100% ($5.00):

```bash
# Reemplaza con tu correo real de alertas
export ALERT_EMAIL="contacto@moyedastudio.com"

gcloud billing budgets create \
  --billing-account="$BILLING_ACCOUNT_ID" \
  --display-name="Moyeda Studio - Budget Guardrail 5 USD" \
  --budget-amount=5.00USD \
  --filter-projects="projects/$PROJECT_ID" \
  --threshold-rule=percent=0.5 \
  --threshold-rule=percent=0.8 \
  --threshold-rule=percent=1.0
```

> [!IMPORTANT]
> **Configurar el destinatario de correo en la Consola:**
> El comando anterior crea el presupuesto en la cuenta de facturación; confirma que las notificaciones por correo lleguen a tu email entrando a **GCP Console -> Billing -> Budgets & alerts -> Moyeda Studio - Budget Guardrail 5 USD -> Manage notifications** y activando *"Email alerts to billing admins and users"* (o vinculando un canal de notificación de Monitoring).

> [!WARNING]
> **Un Budget Alert NO detiene servicios automáticamente:** solo avisa por correo. El verdadero límite físico contra ataques o picos inesperados ("denial of wallet") lo configuraremos con `max_instance_count` acotado en Cloud Run (Fase 3) y Rate Limiting en Cloudflare (Fase 6).

> [!NOTE]
> **¿Por qué existe esta fase? (Enfoque de entrevista DevOps):**
> Aplica **aislamiento por proyecto** (blast radius financiero y de permisos acotado) y **FinOps preventivo**: combinar alertas tempranas de facturación con cuotas máximas de escalado evita facturas sorpresa en entornos *pay-as-you-go*.

---

## Fase 2 — Repositorio y Gobernanza en GitHub (DevSecOps)

### 2.1 Subir el código a un repositorio de GitHub

Autentica `gh`, inicializa el repositorio local (si aún no tiene remoto) y súbelo a GitHub:

```bash
# Autenticar GitHub CLI
gh auth login

# Desde la raíz del proyecto (moyeda-studio)
git init -b main
git add .
git commit -m "chore: bootstrap plataforma Moyeda Studio Arquitectura"

# Crear repositorio privado (o --public si es para portafolio público de reclutadores)
gh repo create moyeda-studio --public --source=. --remote=origin --push
```

> [!TIP]
> Si el proyecto es parte de tu **portafolio profesional de ingeniería DevOps**, publicarlo como repositorio público (`--public`) tiene dos ventajas: permite a reclutadores revisar tu Terraform, Dockerfile y workflows, y te otorga **minutos ilimitados de GitHub Actions** y escaneos gratuitos. Verifica primero con `git status` y `.gitignore` que **no exista ningún `.env.local` ni llave privada** antes del push.

### 2.2 Activar Branch Protection Rules en `main`

En **GitHub -> Settings -> Branches -> Add branch protection rule** (o Rulesets), configura para el patrón `main`:

1. **Require a pull request before merging:** Activado (impide commits directos a `main`).
2. **Require status checks to pass before merging:** Activado.
   - Marca **Require branches to be up to date before merging**.
   - Selecciona los *status checks* del workflow `ci.yml` (aparecerán disponibles en cuanto corra el primer PR).
3. **Do not allow bypassing the above settings:** Recomendado si trabajas con rigor estricto (o desactívalo temporalmente solo para emergencias documentadas).
4. **Block force pushes** (`Allow force pushes`: desactivado) y **Block deletions** (`Allow deletions`: desactivado).

También puedes verificar/aplicar la protección base con `gh api` (ajusta `OWNER/REPO`):

```bash
export GH_OWNER=$(gh api user --jq '.login')
export GH_REPO="moyeda-studio"

gh api --method PUT "repos/$GH_OWNER/$GH_REPO/branches/main/protection" \
  -H "Accept: application/vnd.github+json" \
  -f required_status_checks='{"strict":true,"contexts":[]}' \
  -f enforce_admins=false \
  -f required_pull_request_reviews='{"required_approving_review_count":0}' \
  -f restrictions=null \
  -F allow_force_pushes=false \
  -F allow_deletions=false
```

*(Nota: Tras ejecutar el primer PR de `ci.yml`, entra a Branch Protection y agrega los nombres exactos de los jobs de `ci.yml` dentro de `Require status checks`).*

### 2.3 Crear GitHub Environments (`staging` y `production`)

1. Ve a **Settings -> Environments -> New environment**.
2. Crea **`staging`**:
   - Deployment branches: `Selected branches` o `All branches` según tu flujo de pruebas.
3. Crea **`production`**:
   - Activa **Required reviewers** y agrégalo a tu usuario de GitHub (esto exige un clic de aprobación humana antes de liberar el 100% a producción o correr jobs etiquetados con `environment: production`).
   - En **Deployment branches and tags**, selecciona **Selected branches and tags** y agrega únicamente `main`.

### 2.4 Activar Dependabot y Secret Scanning

En **Settings -> Code security and analysis**, habilita:
- **Dependabot alerts** (avisos de CVEs en `package.json`, Docker y GitHub Actions).
- **Dependabot security updates** (PRs automáticos de parcheo).
- **Secret scanning** y **Push protection** (bloquea un `git push` si detecta por accidente un token de GCP, GitHub o Resend).

> [!NOTE]
> **¿Por qué existe esta fase? (Enfoque de entrevista DevOps):**
> Implementa **gobernanza DevSecOps en la fuente**: `main` permanece siempre desplegable (*always-releasable*), los secretos se bloquean antes de entrar al historial de Git (*shift-left security*) y el paso a `production` cuenta con *segregación de aprobación* mediante GitHub Environments.

---

## Fase 3 — Bootstrap de Terraform y Estado Remoto (GCS)

### 3.1 Crear el bucket GCS seguro para `terraform.tfstate`

Terraform necesita guardar el inventario de lo que ha creado (`terraform.tfstate`). Guardarlo en tu laptop rompe CI/CD y guardarlo en Git es un riesgo de seguridad. Crearemos un bucket en Google Cloud Storage con **acceso uniforme**, **prevención de acceso público** y **versionado**:

```bash
export TF_STATE_BUCKET="${PROJECT_ID}-tfstate"

# Crear bucket en us-central1 con Uniform Bucket-Level Access y bloqueo público
gcloud storage buckets create "gs://${TF_STATE_BUCKET}" \
  --project="$PROJECT_ID" \
  --location="$REGION" \
  --uniform-bucket-level-access \
  --public-access-prevention

# Habilitar versionado para poder restaurar el estado ante cualquier incidente
gcloud storage buckets update "gs://${TF_STATE_BUCKET}" --versioning

# Verificar configuración del bucket
gcloud storage buckets describe "gs://${TF_STATE_BUCKET}" \
  --format="table(name,location,iamConfiguration.uniformBucketLevelAccess.enabled,versioning.enabled)"
```

### 3.2 Activar el backend remoto en `infra/terraform/versions.tf`

Abre el archivo `infra/terraform/versions.tf`, localiza el bloque `backend "gcs"` (comentado inicialmente para el bootstrap), descoméntalo y coloca el nombre exacto de tu bucket:

```hcl
terraform {
  backend "gcs" {
    bucket = "moyeda-studio-prod-01-tfstate" # Reemplaza con tu $TF_STATE_BUCKET
    prefix = "moyeda-studio/prod"
  }
}
```

### 3.3 Personalizar `infra/terraform/environments/prod.tfvars`

Edita `infra/terraform/environments/prod.tfvars` con los valores reales de tu proyecto GCP y tu repositorio de GitHub (revisa los nombres de variables declaradas en `infra/terraform/variables.tf` para asegurarte de que coincidan exactamente):

- `project_id`: tu `$PROJECT_ID` (ej. `"moyeda-studio-prod-01"`).
- `region`: `"us-central1"`.
- `github_repository` / `github_repo`: `"TU_USUARIO/moyeda-studio"`.
- `service_name`: `"moyeda-studio"`.
- `notification_email` / `alert_email`: correo donde llegarán alertas de Uptime/SLO.

### 3.4 Ejecutar `init`, `plan` y `apply`

Sitúate en el directorio de Terraform y ejecuta el flujo estándar:

```bash
cd infra/terraform

# Inicializar backend GCS y descargar providers
terraform init -reconfigure

# Validar sintaxis y formato
terraform fmt -check -recursive
terraform validate

# Generar plan de ejecución auditable
terraform plan -var-file="environments/prod.tfvars" -out=tfplan

# Aplicar infraestructura aprobada
terraform apply tfplan

# Limpiar el archivo de plan local (puede contener metadatos sensibles)
rm -f tfplan
```

<details>
<summary>Alternativa sin instalar Terraform local (usando Docker)</summary>

Si prefieres no instalar el binario de Terraform en Windows, ejecuta los mismos comandos usando la imagen oficial:

```bash
docker run --rm -it \
  -v "${PWD}:/workspace" \
  -v "${HOME}/.config/gcloud:/root/.config/gcloud:ro" \
  -w /workspace \
  hashicorp/terraform:1.9 plan -var-file="environments/prod.tfvars"
```

</details>

### 3.5 ¿Qué provisiona cada uno de los 4 módulos de Terraform?

| Módulo | Recursos provisionados | Propósito operativo |
| :--- | :--- | :--- |
| **1. Artifact Registry** | Repositorio Docker regional + *Cleanup Policy* | Almacena imágenes inmutables por SHA de commit y purga imágenes antiguas para mantenerse bajo el límite gratuito de 0.5 GB. |
| **2. IAM & WIF (OIDC)** | Workload Identity Pool, Provider OIDC de GitHub, Service Account de despliegue y Service Account de runtime | Permite a GitHub Actions autenticarse sin llaves JSON y aplica **menor privilegio** entre el pipeline CI/CD y el contenedor en ejecución. |
| **3. Cloud Run v2** | Servicio `moyeda-studio`, `min_instance_count = 0`, `max_instance_count` acotado, referencias a Secret Manager, probes HTTP | Ejecuta el contenedor non-root *scale-to-zero*, gestiona revisiones inmutables y permite tráfico Canary porcentual. |
| **4. Monitoring & SLO** | Uptime Check HTTPS, Notification Channel (email), Alert Policy y SLO 99.9% | Vigila la disponibilidad desde múltiples regiones del mundo y mide el consumo del *error budget* (~43.2 min/mes permitidos). |

> [!NOTE]
> **¿Por qué existe esta fase? (Enfoque de entrevista DevOps):**
> Demuestra **Infraestructura como Código (IaC) modular y reproducible**: el estado remoto en GCS con versionado previene condiciones de carrera y pérdida de estado, mientras que los módulos desacoplan red/registro, identidad, cómputo y observabilidad.

---

## Fase 4 — Conectar GitHub Actions con GCP sin llaves estáticas (OIDC)

### 4.1 Extraer los outputs de Terraform

Desde `infra/terraform`, obtén los identificadores generados por el módulo IAM/WIF y Artifact Registry:

```bash
cd infra/terraform
terraform output
```

Guarda los valores en variables temporales (verifica los nombres exactos impresos por `terraform output`):

```bash
export WIF_PROVIDER_VAL=$(terraform output -raw wif_provider_name)
export WIF_SA_VAL=$(terraform output -raw deployer_sa_email)
export GAR_URL_VAL=$(terraform output -raw artifact_registry_repository_url)
```

### 4.2 Cargar Variables en GitHub Repository / Environments

En este proyecto **no existen secretos JSON de Service Account** en GitHub. Los identificadores de Workload Identity Federation no son credenciales secretas (solo funcionan si el token OIDC firmado por GitHub proviene exactamente de tu repositorio); se cargan como **Repository Variables** (o dentro de los Environments `staging`/`production`):

```bash
# Volver a la raíz del repositorio
cd ../..

# Cargar variables de repositorio con GitHub CLI
gh variable set GCP_PROJECT_ID      --body "$PROJECT_ID"
gh variable set GCP_REGION          --body "$REGION"
gh variable set WIF_PROVIDER        --body "$WIF_PROVIDER_VAL"
gh variable set WIF_SERVICE_ACCOUNT --body "$WIF_SA_VAL"
gh variable set GAR_LOCATION        --body "$REGION"
gh variable set SERVICE_NAME        --body "moyeda-studio"

# Verificar variables cargadas
gh variable list
```

> [!IMPORTANT]
> **¿Dónde revisar esto en la UI web?**
> En GitHub ve a **Settings -> Secrets and variables -> Actions -> Variables**. Comprueba que estén presentes: `GCP_PROJECT_ID`, `GCP_REGION`, `WIF_PROVIDER`, `WIF_SERVICE_ACCOUNT`, `GAR_LOCATION` y `SERVICE_NAME`. Si los workflows usan `environment: production` o `environment: staging` con variables por entorno, replica o scoped estas variables en cada Environment según corresponda.

> [!NOTE]
> **¿Por qué existe esta fase? (Enfoque de entrevista DevOps):**
> **Workload Identity Federation (OIDC)** elimina la vulnerabilidad clásica de almacenar Service Account Keys JSON estáticas con vigencia infinita. GitHub emite un JWT efímero con *claims* verificables (`repository`, `ref`, `environment`) que Google STS canjea por un token de acceso temporal válido solo por unos minutos.

---

## Fase 5 — Configuración de Secretos y Anti-Bot (Secret Manager + Resend + Turnstile)

### 5.1 Configurar Resend para el envío de leads (`/api/contact`)

1. Inicia sesión en [Resend](https://resend.com/) y ve a **Domains -> Add Domain**.
2. Agrega tu dominio (ej. `moyedastudio.com`).
3. Resend te entregará registros DNS (`TXT` para SPF y verificación DKIM, `MX` si aplica). Agrégalos en el panel DNS de Cloudflare (con la nube en **gris / DNS only** para registros TXT/MX).
4. Haz clic en **Verify DNS Records** hasta ver el estado `Verified`.
5. Ve a **API Keys -> Create API Key**:
   - Nombre: `moyeda-studio-prod`
   - Permiso: **Sending access** (principio de menor privilegio: solo puede enviar correos, no borrar dominios ni leer configuraciones).
   - Dominio: `moyedastudio.com`.
6. Copia la API key (`re_...`) inmediatamente (solo se muestra una vez).

### 5.2 Cargar `resend-api-key` en GCP Secret Manager

Terraform creó el contenedor del secreto `resend-api-key` (sin almacenar su valor real en `terraform.tfstate`). Ahora agrega la primera versión del secreto directamente desde tu terminal:

**En Bash / Git Bash / Cloud Shell (sin salto de línea final):**
```bash
printf '%s' 're_TU_API_KEY_REAL_AQUI' | gcloud secrets versions add resend-api-key --data-file=-
```

**En Windows PowerShell (evitando encoding UTF-16 o `\r\n`):**
```powershell
[System.IO.File]::WriteAllText("$env:TEMP\resend.tmp", "re_TU_API_KEY_REAL_AQUI", (New-Object System.Text.UTF8Encoding($false)))
gcloud secrets versions add resend-api-key --data-file="$env:TEMP\resend.tmp"
Remove-Item "$env:TEMP\resend.tmp"
```

### 5.2b Activar CRM gratuito en Google Sheets (historial de cotizaciones sin base de datos)

Para llevar una tabla automática de todos los clientes que llenan el formulario (incluso si no abren WhatsApp), el proyecto incluye un webhook listo con protección contra *Formula Injection* en `docs/scripts/google-sheets-leads-webhook.gs`:

1. Crea una hoja nueva en Google Sheets llamada **Moyeda Studio - Cotizaciones**.
2. Ve a **Extensiones -> Apps Script**, pega el contenido completo de `docs/scripts/google-sheets-leads-webhook.gs` y guarda.
3. En **Configuración del proyecto (engrane) -> Propiedades de la secuencia de comandos**, agrega:
   - Clave: `LEADS_WEBHOOK_SECRET`
   - Valor: una cadena aleatoria larga de 32+ caracteres (por ejemplo generada con `openssl rand -hex 24`).
4. Haz clic en **Implementar -> Nueva implementación -> Aplicación web**:
   - **Ejecutar como:** Yo
   - **Quién tiene acceso:** Cualquier usuario *(la seguridad está garantizada porque exige `LEADS_WEBHOOK_SECRET`)*
5. Copia la URL terminada en `/exec` y cárgala en:
   - **Local (`.env.local`):** `LEADS_WEBHOOK_URL=https://script.google.com/macros/s/.../exec` y `LEADS_WEBHOOK_SECRET=...`
   - **Producción (GCP):** coloca la URL en `leads_webhook_url` dentro de `infra/terraform/environments/prod.tfvars` y guarda el secreto en Secret Manager:
     ```bash
     printf '%s' 'TU_LEADS_WEBHOOK_SECRET' | gcloud secrets versions add leads-webhook-secret --data-file=-
     ```

Verifica que la versión `1` esté en estado `ENABLED` y revisa los permisos de acceso:

```bash
gcloud secrets versions list resend-api-key
gcloud secrets get-iam-policy resend-api-key
```

### 5.3 Configurar Cloudflare Turnstile (Opcional — Gratis)

Incluso sin Turnstile, `/api/contact` implementa defensa en profundidad (validación Zod, sanitización anti-inyección, campo *honeypot*, tiempo mínimo de interacción, validación de cabecera `Origin` y *rate limiting*). Para añadir verificación invisible anti-bot en el borde:

1. Entra a **Cloudflare Dashboard -> Turnstile -> Add Widget**.
2. Nombre: `Moyeda Studio Contact`, Domain: `moyedastudio.com` (y `localhost` si quieres probarlo en desarrollo).
3. Modo recomendado: **Managed** (desafío automático solo si detecta tráfico sospechoso; cero fricción para humanos).
4. Obtendrás dos llaves:
   - **Site Key** (pública): configúrala como `NEXT_PUBLIC_TURNSTILE_SITE_KEY` en variables de entorno de build/runtime.
   - **Secret Key** (privada): guárdala en Secret Manager (`TURNSTILE_SECRET_KEY`), nunca en el repositorio.

```bash
# Ejemplo si decides activar Turnstile en Secret Manager
gcloud secrets create turnstile-secret-key --replication-policy="automatic" 2>/dev/null || true
printf '%s' '0x4AAAAAA_TU_SECRET_KEY' | gcloud secrets versions add turnstile-secret-key --data-file=-
```

> [!NOTE]
> **¿Por qué existe esta fase? (Enfoque de entrevista DevOps):**
> **Zero Secrets in Git & Zero Secrets in Docker Images**: ni siquiera los builds de CI conocen las API keys de producción. Cloud Run monta los secretos desde Secret Manager únicamente en tiempo de ejecución (*runtime injection*) bajo la identidad IAM del servicio.

---

## Fase 6 — Dominio personalizado, HTTPS y WAF gratuito (Cloudflare + Cloud Run)

### 6.1 Mapear el dominio personalizado en Cloud Run

Para mantener el costo en **~$0/mes** (evitando un Cloud External HTTPS Load Balancer que cuesta ~$18 USD/mes), utilizamos el mapeo de dominio de Cloud Run combinado con Cloudflare en el borde:

```bash
export DOMAIN="moyedastudio.com"

# Crear mapeo de dominio para el servicio en Cloud Run
gcloud beta run domain-mappings create \
  --service="moyeda-studio" \
  --domain="$DOMAIN" \
  --region="$REGION"

# (Opcional) Mapear también www.moyedastudio.com
gcloud beta run domain-mappings create \
  --service="moyeda-studio" \
  --domain="www.$DOMAIN" \
  --region="$REGION"
```

Consulta los registros DNS exactos que solicita Google Cloud:

```bash
gcloud beta run domain-mappings describe \
  --domain="$DOMAIN" \
  --region="$REGION" \
  --format="yaml(status.resourceRecords)"
```

### 6.2 Configurar DNS y SSL Full (Strict) en Cloudflare

1. Entra a tu zona en **Cloudflare -> DNS -> Records** y agrega los registros `A` / `AAAA` (para el dominio raíz `moyedastudio.com`) y `CNAME` (`www` -> `ghs.googlehosted.com`) exactamente como los indicó el comando anterior.
2. **Truco operativo importante (Emisión inicial del certificado):**
   - Al crear los registros por primera vez, déjalos en **DNS Only (nube gris)** durante 5–15 minutos hasta que Cloud Run emita el certificado TLS administrado (`gcloud beta run domain-mappings describe ...` muestre `CertificateProvisioned: True`).
   - Una vez activo el certificado en Cloud Run, cambia los registros `A`/`AAAA`/`CNAME` web a **Proxied (nube naranja)** para activar el WAF y CDN de Cloudflare.
3. Ve a **Cloudflare -> SSL/TLS -> Overview**:
   - Selecciona **Full (strict)** *(jamás uses Flexible, pues viajaría en HTTP plano desde Cloudflare hacia tu backend)*.
4. En **SSL/TLS -> Edge Certificates**:
   - Activa **Always Use HTTPS**.
   - Configura **Minimum TLS Version** en `TLS 1.2`.

### 6.3 Configurar WAF básico y Rate Limiting gratuito

En Cloudflare (**Security -> WAF**):

1. **Rate Limiting Rule (1 regla incluida gratis):**
   - **Rule name:** `Protect Contact API`
   - **When incoming requests match:** `URI Path` `equals` `/api/contact` **AND** `Request Method` `equals` `POST`
   - **Requests:** `5` requests per `10 seconds` (o el periodo disponible en tu plan) por `IP`
   - **Action:** `Block` (con duración mínima permitida, ej. `10 seconds` o `1 minute`)
2. **Custom Rule básica (opcional):**
   - Desafiar (*Managed Challenge*) peticiones hacia `/api/contact` con `User-Agent` vacío (`http.user_agent eq ""`), reduciendo bots triviales antes de llegar a Cloud Run.
3. Asegúrate de que las variables de entorno en Cloud Run incluyan `ALLOWED_ORIGINS=https://moyedastudio.com,https://www.moyedastudio.com` y `NEXT_PUBLIC_SITE_URL=https://moyedastudio.com`.

> [!NOTE]
> **¿Por qué existe esta fase? (Enfoque de entrevista DevOps):**
> **Defensa perimetral en el borde (Edge Security + FinOps):** bloquear tráfico automatizado abusivo y aplicar *rate limiting* en Cloudflare evita que un bot consuma invocaciones de Cloud Run o la cuota diaria de Resend.

---

## Fase 7 — Operación del Primer Release Canary, Rollback y Monitoreo SRE

### 7.1 Flujo completo: PR -> CI DevSecOps -> Merge -> Canary 10% -> 100%

1. **Crea una rama de prueba y abre un Pull Request:**
   ```bash
   git checkout -b chore/verify-canary-pipeline
   git commit --allow-empty -m "chore: validar pipeline CI/CD y despliegue canary"
   git push -u origin chore/verify-canary-pipeline
   gh pr create --title "chore: validar pipeline CI/CD" --body "Prueba integral de CI + Canary"
   ```
2. **Verifica el pipeline de CI (`ci.yml`) en GitHub -> Actions:**
   - **Calidad de código:** ESLint, `tsc --noEmit`, pruebas unitarias con Vitest.
   - **Gitleaks:** escaneo de secretos en el historial del PR.
   - **Docker Build + Trivy:** construcción de imagen *standalone* non-root y escaneo de vulnerabilidades `CRITICAL`/`HIGH`.
   - **SBOM:** generación del inventario de componentes de software como artefacto auditable.
3. **Haz Merge a `main` (`gh pr merge --squash --delete-branch`):**
   - Se dispara el workflow de despliegue (`cd.yml` / `deploy.yml`).
   - Autentica vía **OIDC** (sin llaves JSON).
   - Sube la imagen etiquetada con el SHA corto del commit a **Artifact Registry**.
   - Crea una nueva revisión en Cloud Run asignándole primero **10% del tráfico (Canary)** mientras la revisión anterior estable conserva el **90%**.
4. **Validación del Canary y promoción al 100%:**
   - Inspecciona la revisión Canary desde la URL de revisión con tag o verificando los logs y métricas sin errores `5xx`.
   - Aprueba el Environment `production` en GitHub Actions (si configuraste *Required reviewers*) o deja que el pipeline promueva el tráfico al **100%** tras superar los *health checks*.

### 7.2 Rollback manual en 10 segundos (MTTR < 1 min)

Si detectas cualquier anomalía tras liberar una nueva versión, **no reconstruyas ni hagas un commit de reversión bajo presión**. Redirige el tráfico de inmediato a la última revisión sana:

```bash
# 1. Listar revisiones ordenadas por fecha para identificar la anterior estable
gcloud run revisions list \
  --service="moyeda-studio" \
  --region="$REGION" \
  --format="table(metadata.name,status.conditions[0].status,metadata.creationTimestamp)"

# 2. Revertir el 100% del tráfico a la revisión estable en segundos (sin downtime)
export STABLE_REVISION="moyeda-studio-00001-abc" # Reemplaza con el nombre exacto de la lista

gcloud run services update-traffic "moyeda-studio" \
  --region="$REGION" \
  --to-revisions="${STABLE_REVISION}=100"
```

### 7.3 Monitoreo SRE: Logs JSON estructurados, Uptime Check y SLO 99.9%

**Leer logs estructurados desde CLI:**
```bash
# Últimos 30 logs de la aplicación (incluyendo eventos de /api/contact)
gcloud logging read \
  "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"moyeda-studio\"" \
  --limit=30 \
  --format="table(timestamp,severity,jsonPayload.event,jsonPayload.route,jsonPayload.status,textPayload)"

# Filtrar únicamente advertencias y errores
gcloud logging read \
  "resource.type=\"cloud_run_revision\" AND resource.labels.service_name=\"moyeda-studio\" AND severity>=WARNING" \
  --limit=20
```

**Revisar Uptime Check y SLO 99.9% en la Consola GCP:**
1. Entra a **Cloud Monitoring -> Uptime checks**: confirma que el estado global aparece en verde desde las regiones de sondeo.
2. Entra a **Cloud Monitoring -> Services (SLOs)**: selecciona el servicio `moyeda-studio` y observa:
   - **Objetivo (SLO):** `99.9%` de disponibilidad en ventana de 28–30 días.
   - **Error Budget restante:** dispones de **~43.2 minutos** de indisponibilidad permitida al mes; si el *burn rate* sube, congela releases no críticos y prioriza estabilidad.

> [!NOTE]
> **¿Por qué existe esta fase? (Enfoque de entrevista DevOps):**
> Une **Progressive Delivery** (Canary), **inmutabilidad de artefactos** (rollback instantáneo a nivel de enrutamiento L7 sin re-compilar) e **ingeniería SRE basada en SLOs y Error Budgets**.

---

## Fase 8 — Mantenimiento continuo (Actualizar proyectos de Moyeda Studio en 2 minutos)

El sitio no depende de WordPress ni de bases de datos. Agregar un nuevo proyecto arquitectónico al portafolio toma menos de 2 minutos siguiendo un flujo **GitOps**:

### 8.1 Preparar las imágenes del proyecto

1. Optimiza tus fotografías (recomendado `< 300 KB` por imagen, formato `.webp` o `.jpg` de alta calidad; Next.js las servirá automáticamente en AVIF/WebP).
2. Guárdalas en una carpeta por proyecto dentro de:
   ```text
   public/images/projects/<slug-del-proyecto>/
     ├── cover.webp
     ├── 01-fachada.webp
     └── 02-interior.webp
   ```

### 8.2 Agregar la ficha en `src/content/projects/projects.data.ts`

1. Abre `src/content/projects/projects.data.ts`.
2. Copia el bloque de un proyecto existente, cambia el `slug`, título, ubicación (ej. *Saltillo*, *Ramos Arizpe*, *Derramadero*), año, superficie, descripción y rutas de imágenes (`/images/projects/...`).

> [!TIP]
> **Red de seguridad automática (Zod):** El catálogo de proyectos pasa por validación estricta de esquemas con **Zod** durante `npm run test` y `npm run build`. Si olvidas un campo obligatorio o escribes mal una categoría, el pipeline CI detendrá el Pull Request antes de afectar producción.

### 8.3 Validar localmente y desplegar vía PR

```bash
# 1. Crear rama rápida para el contenido
git checkout main
git pull origin main
git checkout -b content/nuevo-proyecto-residencial

# 2. Validar calidad, tipos, esquema Zod y build local
npm run lint
npm run typecheck
npm run test

# 3. Subir cambio y crear PR
git add public/images/projects/ src/content/projects/projects.data.ts
git commit -m "content: agregar proyecto residencial en Saltillo"
git push -u origin content/nuevo-proyecto-residencial
gh pr create --fill
```

En cuanto los checks de `ci.yml` queden en verde y hagas **Merge** del PR, GitHub Actions construirá la nueva imagen, ejecutará el despliegue Canary y publicará el proyecto en producción **sin tocar servidores, paneles SSH ni bases de datos**.
