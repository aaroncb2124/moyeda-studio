# ==============================================================================
# Moyeda Studio Arquitectura — Staging Environment Variables
# ==============================================================================

project_id        = "moyeda-studio-staging-gcp"
region            = "us-central1"
environment       = "staging"
github_repository = "your-github-org/moyeda-studio"
service_name      = "moyeda-studio"
image_tag         = "latest"

site_url           = "https://staging.moyedastudio.com"
allowed_origins    = "https://staging.moyedastudio.com"
contact_from_email = "Moyeda Studio Staging <no-reply@moyedastudio.com>"
contact_to_email   = "colombresbernalaaron@gmail.com"
turnstile_site_key = ""

# Set to true once Secret Manager secret versions are created in GCP
enable_secret_env_vars   = false
resend_secret_version    = "1"
turnstile_secret_version = "1"

# Cost-optimized scale-to-zero defaults
min_instances = 0
max_instances = 2
alert_email   = "ops@moyedastudio.com"
