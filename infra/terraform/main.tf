locals {
  name_prefix               = var.environment == "prod" ? var.service_name : "${var.service_name}-${var.environment}"
  resend_secret_id          = var.environment == "prod" ? "resend-api-key" : "${var.environment}-resend-api-key"
  turnstile_secret_id       = var.environment == "prod" ? "turnstile-secret-key" : "${var.environment}-turnstile-secret-key"
  leads_webhook_secret_id   = var.environment == "prod" ? "leads-webhook-secret" : "${var.environment}-leads-webhook-secret"

  required_apis = toset([
    "run.googleapis.com",
    "artifactregistry.googleapis.com",
    "secretmanager.googleapis.com",
    "iam.googleapis.com",
    "iamcredentials.googleapis.com",
    "sts.googleapis.com",
    "monitoring.googleapis.com",
    "logging.googleapis.com",
    "cloudresourcemanager.googleapis.com",
  ])

  secret_env_vars = var.enable_secret_env_vars ? {
    RESEND_API_KEY = {
      secret_id = google_secret_manager_secret.resend_api_key.secret_id
      version   = var.resend_secret_version
    }
    TURNSTILE_SECRET_KEY = {
      secret_id = google_secret_manager_secret.turnstile_secret_key.secret_id
      version   = var.turnstile_secret_version
    }
    LEADS_WEBHOOK_SECRET = {
      secret_id = google_secret_manager_secret.leads_webhook_secret.secret_id
      version   = var.leads_webhook_secret_version
    }
  } : {}
}

# ------------------------------------------------------------------------------
# Enable Required GCP APIs
# ------------------------------------------------------------------------------
resource "google_project_service" "apis" {
  for_each           = local.required_apis
  project            = var.project_id
  service            = each.value
  disable_on_destroy = false
}

# ------------------------------------------------------------------------------
# Secret Manager Secrets (values are provisioned out-of-band, never in Terraform)
# ------------------------------------------------------------------------------
resource "google_secret_manager_secret" "resend_api_key" {
  project   = var.project_id
  secret_id = local.resend_secret_id

  replication {
    auto {}
  }

  depends_on = [google_project_service.apis]
}

resource "google_secret_manager_secret" "turnstile_secret_key" {
  project   = var.project_id
  secret_id = local.turnstile_secret_id

  replication {
    auto {}
  }

  depends_on = [google_project_service.apis]
}

resource "google_secret_manager_secret" "leads_webhook_secret" {
  project   = var.project_id
  secret_id = local.leads_webhook_secret_id

  replication {
    auto {}
  }

  depends_on = [google_project_service.apis]
}

# ------------------------------------------------------------------------------
# Module: Artifact Registry (Free Tier optimized cleanup policies)
# ------------------------------------------------------------------------------
module "artifact_registry" {
  source = "./modules/artifact_registry"

  project_id    = var.project_id
  region        = var.region
  repository_id = local.name_prefix
  description   = "Hardened Docker images for ${local.name_prefix}"

  depends_on = [google_project_service.apis]
}

# ------------------------------------------------------------------------------
# Module: IAM & GitHub Actions Workload Identity Federation (OIDC)
# ------------------------------------------------------------------------------
module "iam_wif" {
  source = "./modules/iam_wif"

  project_id                       = var.project_id
  name_prefix                      = local.name_prefix
  github_repository                = var.github_repository
  artifact_registry_location       = var.region
  artifact_registry_repository_id  = module.artifact_registry.repository_id
  secret_ids = [
    google_secret_manager_secret.resend_api_key.secret_id,
    google_secret_manager_secret.turnstile_secret_key.secret_id,
    google_secret_manager_secret.leads_webhook_secret.secret_id,
  ]

  depends_on = [google_project_service.apis]
}

# ------------------------------------------------------------------------------
# Module: Cloud Run v2 Service
# ------------------------------------------------------------------------------
module "cloud_run" {
  source = "./modules/cloud_run"

  project_id                    = var.project_id
  region                        = var.region
  service_name                  = local.name_prefix
  image                         = "${module.artifact_registry.repository_url}/${var.service_name}:${var.image_tag}"
  runtime_service_account_email = module.iam_wif.runtime_sa_email
  min_instances                 = var.min_instances
  max_instances                 = var.max_instances

  plain_env_vars = {
    NODE_ENV                      = "production"
    NEXT_TELEMETRY_DISABLED       = "1"
    APP_VERSION                   = var.image_tag
    NEXT_PUBLIC_SITE_URL          = var.site_url
    ALLOWED_ORIGINS               = var.allowed_origins
    CONTACT_FROM_EMAIL            = var.contact_from_email
    CONTACT_TO_EMAIL              = var.contact_to_email
    LEADS_WEBHOOK_URL             = var.leads_webhook_url
    NEXT_PUBLIC_TURNSTILE_SITE_KEY = var.turnstile_site_key
  }

  secret_env_vars = local.secret_env_vars

  depends_on = [
    google_project_service.apis,
    module.iam_wif,
  ]
}

# ------------------------------------------------------------------------------
# Module: Cloud Monitoring (Uptime Check, Alerts, 99.9% 28d SLO)
# ------------------------------------------------------------------------------
module "monitoring" {
  source = "./modules/monitoring"

  project_id   = var.project_id
  service_name = module.cloud_run.service_name
  service_host = module.cloud_run.service_host
  alert_email  = var.alert_email

  depends_on = [
    google_project_service.apis,
    module.cloud_run,
  ]
}
