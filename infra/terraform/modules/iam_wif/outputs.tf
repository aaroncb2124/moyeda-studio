output "wif_provider_name" {
  description = "Full resource name of the Workload Identity Pool Provider."
  value       = google_iam_workload_identity_pool_provider.github_oidc.name
}

output "deployer_sa_email" {
  description = "Email of the GitHub Actions Deployer Service Account."
  value       = google_service_account.deployer.email
}

output "runtime_sa_email" {
  description = "Email of the Cloud Run Runtime Service Account."
  value       = google_service_account.runtime.email
}
