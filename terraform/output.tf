output "dynamodb_table_name" {
  description = "The name of the DynamoDB table"
  value       = aws_dynamodb_table.user_auth_table.name
}

output "lambda_name" {
  value = aws_lambda_function.caesar_auth.function_name
}
