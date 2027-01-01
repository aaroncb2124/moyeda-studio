locals {
  # Enforce GCP length limits: WIF pool <= 32 chars, SA account_id <= 30 chars
  wif_pool_id    = trimsuffix(substr("${var.name_prefix}-gh", 0, 32), "-")
  deployer_sa_id = trimsuffix(substr("${var.name_prefix}-deployer", 0, 30), "-")
  runtime_sa_id  = trimsuffix(substr("${var.name_prefix}-runtime", 0, 30), "-")
}

# ------------------------------------------------------------------------------
# Service Accounts (Least Privilege, Zero Static Keys)
# ------------------------------------------------------------------------------
resource "google_service_account" "deployer" {
  project      = var.project_id
  account_id   = local.deployer_sa_id
  display_name = "GitHub Actions Deployer (${var.name_prefix})"
  description  = "Impersonated via OIDC WIF by GitHub Actions for CI/CD deployments."
}

resource "google_service_account" "runtime" {
  project      = var.project_id
  account_id   = local.runtime_sa_id
  display_name = "Cloud Run Runtime (${var.name_prefix})"
  description  = "Dedicated least-privilege runtime identity for Cloud Run service."
}

# ------------------------------------------------------------------------------
# Workload Identity Federation (GitHub OIDC)
# ------------------------------------------------------------------------------
resource "google_iam_workload_identity_pool" "github" {
  project                   = var.project_id
  workload_identity_pool_id = local.wif_pool_id
  display_name              = substr("GH Pool (${var.name_prefix})", 0, 32)
  description               = "OIDC identity pool restricted to ${var.github_repository}."
}

resource "google_iam_workload_identity_pool_provider" "github_oidc" {
  # checkov:skip=CKV_GCP_125:Strict repository trust enforced via attribute.repository condition and principalSet
  project                            = var.project_id
  workload_identity_pool_id          = google_iam_workload_identity_pool.github.workload_identity_pool_id
  workload_identity_pool_provider_id = "github-oidc"
  display_name                       = "GitHub Actions OIDC Provider"

  oidc {
    issuer_uri = "https://token.actions.githubusercontent.com"
  }

  attribute_mapping = {
    "google.subject"       = "assertion.sub"
    "attribute.actor"      = "assertion.actor"
    "attribute.repository" = "assertion.repository"
    "attribute.ref"        = "assertion.ref"
  }

  # Strict repository restriction: reject tokens from any other GitHub repository
  attribute_condition = "attribute.repository == '${var.github_repository}'"
}

resource "google_service_account_iam_member" "deployer_wif_user" {
  service_account_id = google_service_account.deployer.name
  role               = "roles/iam.workloadIdentityUser"
  member             = "principalSet://iam.googleapis.com/${google_iam_workload_identity_pool.github.name}/attribute.repository/${var.github_repository}"
}

# ------------------------------------------------------------------------------
# Deployer SA Minimum Roles:
#   - roles/artifactregistry.writer (scoped to the target Docker repository)
#   - roles/run.admin (deploy & shift traffic on Cloud Run services)
#   - roles/iam.serviceAccountUser (scoped strictly to the Runtime SA)
# ------------------------------------------------------------------------------
resource "google_artifact_registry_repository_iam_member" "deployer_ar_writer" {
  project    = var.project_id
  location   = var.artifact_registry_location
  repository = var.artifact_registry_repository_id
  role       = "roles/artifactregistry.writer"
  member     = "serviceAccount:${google_service_account.deployer.email}"
}

resource "google_project_iam_member" "deployer_run_admin" {
  project = var.project_id
  role    = "roles/run.admin"
  member  = "serviceAccount:${google_service_account.deployer.email}"
}

resource "google_service_account_iam_member" "deployer_act_as_runtime" {
  service_account_id = google_service_account.runtime.name
  role               = "roles/iam.serviceAccountUser"
  member             = "serviceAccount:${google_service_account.deployer.email}"
}

# ------------------------------------------------------------------------------
# Runtime SA Minimum Roles:
#   - roles/secretmanager.secretAccessor (scoped strictly to declared secrets)
#   - roles/logging.logWriter
#   - roles/monitoring.metricWriter
# ------------------------------------------------------------------------------
resource "google_secret_manager_secret_iam_member" "runtime_secret_accessor" {
  for_each  = toset(var.secret_ids)
  project   = var.project_id
  secret_id = each.value
  role      = "roles/secretmanager.secretAccessor"
  member    = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_project_iam_member" "runtime_log_writer" {
  project = var.project_id
  role    = "roles/logging.logWriter"
  member  = "serviceAccount:${google_service_account.runtime.email}"
}

resource "google_project_iam_member" "runtime_metric_writer" {
  project = var.project_id
  role    = "roles/monitoring.metricWriter"
  member  = "serviceAccount:${google_service_account.runtime.email}"
}
