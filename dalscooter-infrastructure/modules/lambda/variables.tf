# modules/lambda/variables.tf
# Variables for Lambda module

variable "user_pool_arn" {
  description = "ARN of the Cognito User Pool"
  type        = string
}

variable "dynamodb_table_arn" {
  description = "ARN of the DynamoDB table"
  type        = string
}

variable "dynamodb_table_name" {
  description = "Name of the DynamoDB table"
  type        = string
}