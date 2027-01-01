locals {
  notification_channels = var.alert_email != "" ? [google_monitoring_notification_channel.email[0].id] : []
}

# ------------------------------------------------------------------------------
# Optional Email Notification Channel
# ------------------------------------------------------------------------------
resource "google_monitoring_notification_channel" "email" {
  count        = var.alert_email != "" ? 1 : 0
  project      = var.project_id
  display_name = "${var.service_name} On-Call Email"
  type         = "email"

  labels = {
    email_address = var.alert_email
  }
}

# ------------------------------------------------------------------------------
# HTTPS Uptime Check on /api/health
# ------------------------------------------------------------------------------
resource "google_monitoring_uptime_check_config" "health" {
  project      = var.project_id
  display_name = "${var.service_name} HTTPS Uptime Check"
  timeout      = "10s"
  period       = "60s"

  http_check {
    path         = "/api/health"
    port         = 443
    use_ssl      = true
    validate_ssl = true
  }

  monitored_resource {
    type = "uptime_url"
    labels = {
      project_id = var.project_id
      host       = var.service_host
    }
  }
}

# ------------------------------------------------------------------------------
# Alert Policy 1: Uptime Check Failure
# ------------------------------------------------------------------------------
resource "google_monitoring_alert_policy" "uptime_failure" {
  project      = var.project_id
  display_name = "${var.service_name} - Uptime Check Failed"
  combiner     = "OR"
  enabled      = true

  conditions {
    display_name = "Multiple probe locations failed /api/health"

    condition_threshold {
      filter          = "metric.type=\"monitoring.googleapis.com/uptime_check/check_passed\" AND metric.label.\"check_id\"=\"${google_monitoring_uptime_check_config.health.uptime_check_id}\" AND resource.type=\"uptime_url\""
      duration        = "120s"
      comparison      = "COMPARISON_GT"
      threshold_value = 1

      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_NEXT_OLDER"
        cross_series_reducer = "REDUCE_COUNT_FALSE"
        group_by_fields      = ["resource.label.project_id", "resource.label.host"]
      }
    }
  }

  notification_channels = local.notification_channels

  alert_strategy {
    auto_close = "1800s"
  }
}

# ------------------------------------------------------------------------------
# Alert Policy 2: Cloud Run HTTP 5xx Error Rate
# ------------------------------------------------------------------------------
resource "google_monitoring_alert_policy" "http_5xx" {
  project      = var.project_id
  display_name = "${var.service_name} - Elevated HTTP 5xx Rate"
  combiner     = "OR"
  enabled      = true

  conditions {
    display_name = "Cloud Run 5xx requests/sec > 0.05"

    condition_threshold {
      filter          = "metric.type=\"run.googleapis.com/request_count\" AND resource.type=\"cloud_run_revision\" AND resource.label.\"service_name\"=\"${var.service_name}\" AND metric.label.\"response_code_class\"=\"5xx\""
      duration        = "300s"
      comparison      = "COMPARISON_GT"
      threshold_value = 0.05

      aggregations {
        alignment_period     = "60s"
        per_series_aligner   = "ALIGN_RATE"
        cross_series_reducer = "REDUCE_SUM"
        group_by_fields      = ["resource.label.service_name"]
      }
    }
  }

  notification_channels = local.notification_channels

  alert_strategy {
    auto_close = "1800s"
  }
}

# ------------------------------------------------------------------------------
# Custom Service + 99.9% Availability SLO (28-day rolling window)
# ------------------------------------------------------------------------------
resource "google_monitoring_custom_service" "service" {
  project      = var.project_id
  service_id   = "${var.service_name}-slo"
  display_name = "${var.service_name} Web Service"
}

resource "google_monitoring_slo" "availability_999" {
  project             = var.project_id
  service             = google_monitoring_custom_service.service.service_id
  slo_id              = "${var.service_name}-availability-999"
  display_name        = "${var.service_name} 99.9% Availability (28d Rolling)"
  goal                = 0.999
  rolling_period_days = 28

  request_based_sli {
    good_total_ratio {
      bad_service_filter   = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.label.\"service_name\"=\"${var.service_name}\" metric.label.\"response_code_class\"=\"5xx\""
      total_service_filter = "metric.type=\"run.googleapis.com/request_count\" resource.type=\"cloud_run_revision\" resource.label.\"service_name\"=\"${var.service_name}\""
    }
  }
}
