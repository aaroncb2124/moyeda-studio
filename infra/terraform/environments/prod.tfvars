# ==============================================================================
# Moyeda Studio Arquitectura — Production Environment Variables
# ==============================================================================

project_id        = "moyeda-project"
region            = "us-central1"
environment       = "prod"
github_repository = "aaroncb2124/moyeda-studio"
service_name      = "moyeda-studio"
image_tag         = "latest"

site_url           = "https://moyeda-studio-glvyzbavwq-uc.a.run.app"
allowed_origins    = "https://moyeda-studio-glvyzbavwq-uc.a.run.app,https://moyeda-studio-799084021410.us-central1.run.app"
contact_from_email = "Moyeda Studio Web <onboarding@resend.dev>"
contact_to_email   = "colombresbernalaaron@gmail.com"
leads_webhook_url  = "https://script.google.com/macros/s/AKfycbyHBZXeMH626r1kFbuJSC0QdVFcCLk3oXgwoI_JUf3O9NrD9CcnbW3_6piuNoL9VPR0Ew/exec"
turnstile_site_key = ""

# Set to true once Secret Manager secret versions are populated in GCP
enable_secret_env_vars       = true
resend_secret_version        = "2"
turnstile_secret_version     = "1"
leads_webhook_secret_version = "1"

# Cost-optimized scale-to-zero (set min_instances = 1 if zero cold-starts required)
min_instances = 0
max_instances = 3
alert_email   = "colombresbernalaaron@gmail.com"