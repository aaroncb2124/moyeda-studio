variable "project_id" {
  description = "GCP Project ID."
  type        = string
}

variable "service_name" {
  description = "Cloud Run service name to monitor."
  type        = string
}

variable "service_host" {
  description = "Cloud Run HTTPS hostname (without protocol) for uptime checks."
  type        = string
}

variable "alert_email" {
  description = "Optional email address for Cloud Monitoring alert notifications."
  type        = string
  default     = ""
}
