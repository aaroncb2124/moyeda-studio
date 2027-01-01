output "service_name" {
  description = "Cloud Run service name."
  value       = google_cloud_run_v2_service.this.name
}

output "service_uri" {
  description = "Public HTTPS URI of the Cloud Run service."
  value       = google_cloud_run_v2_service.this.uri
}

output "service_host" {
  description = "Hostname extracted from the Cloud Run service URI (for uptime checks)."
  value       = trimsuffix(trimprefix(google_cloud_run_v2_service.this.uri, "https://"), "/")
}
