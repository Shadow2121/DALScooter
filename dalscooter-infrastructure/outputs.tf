# outputs.tf
# Outputs important values needed for the front-end configuration.

output "user_pool_id" {
  description = "ID of the Cognito User Pool"
  value       = module.cognito.user_pool_id
}

output "client_id" {
  description = "ID of the Cognito User Pool Client"
  value       = module.cognito.client_id
}

output "dynamodb_table_name" {
  description = "Name of the DynamoDB table"
  value       = module.dynamodb.table_name
}