output "cloud_run_url" {
  description = "Public HTTPS URL of the deployed Cloud Run v2 service."
  value       = module.cloud_run.service_uri
}

output "artifact_registry_repository_url" {
  description = "Artifact Registry Docker repository URL."
  value       = module.artifact_registry.repository_url
}

output "wif_provider_name" {
  description = "Full resource name of the GitHub OIDC Workload Identity Provider (use in GitHub Secrets/Vars)."
  value       = module.iam_wif.wif_provider_name
}

output "deployer_sa_email" {
  description = "Service Account email impersonated by GitHub Actions CI/CD via WIF."
  value       = module.iam_wif.deployer_sa_email
}

output "runtime_sa_email" {
  description = "Least-privilege Service Account email used by the Cloud Run runtime."
  value       = module.iam_wif.runtime_sa_email
}
