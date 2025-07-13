# modules/api_gateway/variables.tf
# Variables for API Gateway module

variable "user_pool_arn" {
  description = "The ARN of the Cognito User Pool for API Gateway authorizer."
  type        = string
}

# Variables for referencing Lambda functions (passed as objects)
variable "add_bike_lambda" {
  description = "The Lambda function object for add_bike."
  type        = any
}

variable "update_bike_lambda" {
  description = "The Lambda function object for update_bike."
  type        = any
}

variable "get_bike_availability_lambda" {
  description = "The Lambda function object for get_bike_availability."
  type        = any
}

variable "get_booking_bike_details_lambda" {
  description = "The Lambda function object for get_booking_bike_details."
  type        = any
}

variable "get_admin_stats_lambda" {
  description = "The Lambda function object for get_admin_stats."
  type        = any
}