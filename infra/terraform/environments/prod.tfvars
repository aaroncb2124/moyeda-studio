# ==============================================================================
# Moyeda Studio Arquitectura — Production Environment Variables
# ==============================================================================

project_id        = "moyeda-studio-prod-gcp"
region            = "us-central1"
environment       = "prod"
github_repository = "your-github-org/moyeda-studio"
service_name      = "moyeda-studio"
image_tag         = "latest"

site_url           = "https://moyedastudio.com"
allowed_origins    = "https://moyedastudio.com,https://www.moyedastudio.com"
contact_from_email = "Moyeda Studio Web <no-reply@moyedastudio.com>"
contact_to_email   = "colombresbernalaaron@gmail.com"
turnstile_site_key = ""

# Set to true once Secret Manager secret versions are populated in GCP
enable_secret_env_vars   = false
resend_secret_version    = "1"
turnstile_secret_version = "1"

# Cost-optimized scale-to-zero (set min_instances = 1 if zero cold-starts required)
min_instances = 0
max_instances = 3
alert_email   = "contacto@moyedastudio.com"
