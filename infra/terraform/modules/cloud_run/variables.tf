variable "project_id" {
  description = "GCP Project ID."
  type        = string
}

variable "region" {
  description = "Cloud Run region."
  type        = string
}

variable "service_name" {
  description = "Cloud Run v2 service name."
  type        = string
}

variable "image" {
  description = "Initial container image URI."
  type        = string
}

variable "runtime_service_account_email" {
  description = "Least-privilege runtime Service Account email."
  type        = string
}

variable "min_instances" {
  description = "Minimum instances (0 = scale to zero)."
  type        = number
  default     = 0
}

variable "max_instances" {
  description = "Maximum instances."
  type        = number
  default     = 3
}

variable "plain_env_vars" {
  description = "Non-sensitive environment variables injected into the container."
  type        = map(string)
  default     = {}
}

variable "secret_env_vars" {
  description = "Secret Manager environment variables mapped to pinned secret versions."
  type = map(object({
    secret_id = string
    version   = string
  }))
  default = {}
}
