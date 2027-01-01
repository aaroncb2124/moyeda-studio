variable "project_id" {
  description = "GCP Project ID."
  type        = string
}

variable "name_prefix" {
  description = "Resource naming prefix (e.g., moyeda-studio-staging or moyeda-studio)."
  type        = string
}

variable "github_repository" {
  description = "GitHub repository allowed to authenticate ('owner/repo')."
  type        = string
}

variable "artifact_registry_location" {
  description = "Artifact Registry region for scoped writer IAM binding."
  type        = string
}

variable "artifact_registry_repository_id" {
  description = "Artifact Registry repository ID for scoped writer IAM binding."
  type        = string
}

variable "secret_ids" {
  description = "List of Secret Manager secret IDs the runtime SA is allowed to read."
  type        = list(string)
  default     = []
}
