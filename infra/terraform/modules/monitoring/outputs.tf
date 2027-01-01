output "uptime_check_id" {
  description = "ID of the Cloud Monitoring HTTPS uptime check."
  value       = google_monitoring_uptime_check_config.health.uptime_check_id
}

output "slo_id" {
  description = "Resource name of the 99.9% availability SLO."
  value       = google_monitoring_slo.availability_999.name
}

output "notification_channel_id" {
  description = "Email notification channel ID (empty if alert_email was not set)."
  value       = length(google_monitoring_notification_channel.email) > 0 ? google_monitoring_notification_channel.email[0].id : ""
}
