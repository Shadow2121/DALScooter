# modules/dynamodb/outputs.tf
# Outputs for use in other modules

output "table_arn" {
  description = "ARN of the DynamoDB table"
  value       = aws_dynamodb_table.user_auth_table.arn
}

output "table_name" {
  description = "Name of the DynamoDB table"
  value       = aws_dynamodb_table.user_auth_table.name
}