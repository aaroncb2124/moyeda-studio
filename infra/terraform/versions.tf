terraform {
  required_version = ">= 1.8"

  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
  }

  # Uncomment and configure after bootstrapping the GCS state bucket:
  # backend "gcs" {
  #   bucket = "REPLACE_WITH_PROJECT_ID-tfstate"
  #   prefix = "moyeda-studio/terraform.tfstate"
  # }
}
