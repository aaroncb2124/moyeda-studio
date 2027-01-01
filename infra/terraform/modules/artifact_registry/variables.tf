variable "project_id" {
  description = "GCP Project ID."
  type        = string
}

variable "region" {
  description = "Artifact Registry region."
  type        = string
}

variable "repository_id" {
  description = "Docker repository ID."
  type        = string
}

variable "description" {
  description = "Human-readable repository description."
  type        = string
  default     = "Docker image repository"
}
