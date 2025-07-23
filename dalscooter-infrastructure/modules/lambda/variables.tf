# modules/lambda/variables.tf
# Variables for Lambda module

variable "user_pool_arn" {
  description = "ARN of the Cognito User Pool"
  type        = string
}

variable "user_pool_id" {
  description = "Cognito User Pool ID"
  type        = string
}

variable "franchise_user_group_name" {
  description = "Name of franchise user group"
  type       = string
}

variable "customer_user_group_name" {
  description = "Name of customer user group"
  type       = string
}

variable "user_auth_table_arn" {
  description = "ARN of the user authentication DynamoDB table."
  type        = string
}

variable "user_auth_table_name" {
  description = "Name of the user authentication DynamoDB table."
  type        = string
}

# NEW: Variables for new DynamoDB tables
variable "bikes_table_arn" {
  description = "ARN of the Bikes DynamoDB table."
  type        = string
}

variable "bikes_table_name" {
  description = "Name of the Bikes DynamoDB table."
  type        = string
}

variable "bookings_table_arn" {
  description = "ARN of the Bookings DynamoDB table."
  type        = string
}

variable "bookings_table_name" {
  description = "Name of the Bookings DynamoDB table."
  type        = string
}

variable "feedback_table_arn" {
  description = "ARN of the Feedback DynamoDB table."
  type        = string
}

variable "feedback_table_name" {
  description = "Name of the Feedback DynamoDB table."
  type        = string
}

variable "feedback_export_bucket_arn" {
  description = "ARN of the S3 bucket for feedback export."
  type        = string
}

variable "feedback_export_bucket_name" {
  description = "Name of the S3 bucket for feedback export."
  type        = string
}