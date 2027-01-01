variable "project_id" {
  description = "GCP Project ID where resources will be provisioned."
  type        = string

  validation {
    condition     = length(trimspace(var.project_id)) > 0
    error_message = "project_id must be a non-empty GCP project ID."
  }
}

variable "region" {
  description = "GCP region for Artifact Registry and Cloud Run."
  type        = string
  default     = "us-central1"
}

variable "environment" {
  description = "Deployment environment (staging or prod)."
  type        = string

  validation {
    condition     = contains(["staging", "prod"], var.environment)
    error_message = "environment must be either 'staging' or 'prod'."
  }
}

variable "github_repository" {
  description = "GitHub repository in 'owner/repo' format allowed to authenticate via WIF."
  type        = string

  validation {
    condition     = can(regex("^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$", var.github_repository))
    error_message = "github_repository must be in 'owner/repo' format."
  }
}

variable "image_tag" {
  description = "Container image tag deployed initially by Terraform (subsequent deploys are managed by CI/CD)."
  type        = string
  default     = "latest"
}

variable "service_name" {
  description = "Base Cloud Run service and resource name."
  type        = string
  default     = "moyeda-studio"

  validation {
    condition     = can(regex("^[a-z][a-z0-9-]{1,30}[a-z0-9]$", var.service_name))
    error_message = "service_name must be lowercase alphanumeric with hyphens (3-32 chars)."
  }
}

variable "allowed_origins" {
  description = "Comma-separated list of allowed origins for /api/contact CORS/Origin verification."
  type        = string
  default     = ""
}

variable "site_url" {
  description = "Public canonical URL of the site (NEXT_PUBLIC_SITE_URL)."
  type        = string
  default     = "https://moyedastudio.com"
}

variable "contact_from_email" {
  description = "Sender address for contact lead notifications."
  type        = string
  default     = "Moyeda Studio Web <no-reply@moyedastudio.com>"
}

variable "contact_to_email" {
  description = "Recipient address for contact lead notifications."
  type        = string
  default     = "colombresbernalaaron@gmail.com"
}

variable "turnstile_site_key" {
  description = "Optional Cloudflare Turnstile public site key."
  type        = string
  default     = ""
}

variable "leads_webhook_url" {
  description = "Optional Google Apps Script HTTPS webhook URL for Google Sheets CRM lead tracking."
  type        = string
  default     = ""
}

variable "enable_secret_env_vars" {
  description = "Attach Secret Manager secrets to Cloud Run. Enable only after secret versions exist in GCP."
  type        = bool
  default     = false
}

variable "resend_secret_version" {
  description = "Pinned Secret Manager version for resend-api-key (avoid 'latest' in production)."
  type        = string
  default     = "1"
}

variable "turnstile_secret_version" {
  description = "Pinned Secret Manager version for turnstile-secret-key."
  type        = string
  default     = "1"
}

variable "leads_webhook_secret_version" {
  description = "Pinned Secret Manager version for leads-webhook-secret."
  type        = string
  default     = "1"
}

variable "alert_email" {
  description = "Email address for Cloud Monitoring alert notifications. Leave empty to skip creating channel."
  type        = string
  default     = ""
}

variable "min_instances" {
  description = "Minimum number of Cloud Run instances (0 enables cost-optimized scale-to-zero)."
  type        = number
  default     = 0

  validation {
    condition     = var.min_instances >= 0 && var.min_instances <= 10
    error_message = "min_instances must be between 0 and 10."
  }
}

variable "max_instances" {
  description = "Maximum number of Cloud Run instances."
  type        = number
  default     = 3

  validation {
    condition     = var.max_instances >= 1 && var.max_instances <= 50
    error_message = "max_instances must be between 1 and 50."
  }
}
