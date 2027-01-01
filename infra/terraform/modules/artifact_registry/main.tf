resource "google_artifact_registry_repository" "docker" {
  # checkov:skip=CKV_GCP_84:Google-managed AES-256 encryption used to maintain $0/month Free Tier TCO
  project                = var.project_id
  location               = var.region
  repository_id          = var.repository_id
  description            = var.description
  format                 = "DOCKER"
  cleanup_policy_dry_run = false

  # Keep the 5 most recent tagged images (overrides DELETE rules)
  cleanup_policies {
    id     = "keep-latest-5-tagged"
    action = "KEEP"

    most_recent_versions {
      keep_count = 5
    }
  }

  # Delete untagged manifests/layers older than 7 days
  cleanup_policies {
    id     = "delete-untagged-7d"
    action = "DELETE"

    condition {
      tag_state  = "UNTAGGED"
      older_than = "604800s"
    }
  }

  # Delete tagged images older than 7 days unless protected by keep-latest-5-tagged
  cleanup_policies {
    id     = "delete-old-tagged-7d"
    action = "DELETE"

    condition {
      tag_state  = "TAGGED"
      older_than = "604800s"
    }
  }
}
