# modules/lambda/outputs.tf
# Outputs for Lambda ARNs

output "auth_lambda_role_arn" {
  description = "ARN of Auth Lambda Role"
  value = aws_iam_role.auth_lambda_exec_role.arn
}

output "ses_lambda_role_arn" {
  description = "ARN of SES Lambda Role"
  value = aws_iam_role.ses_lambda_exec_role.arn
}

output "define_auth_challenge_arn" {
  description = "ARN of the DefineAuthChallenge Lambda"
  value       = aws_lambda_function.define_auth_challenge.arn
}

output "create_auth_challenge_arn" {
  description = "ARN of the CreateAuthChallenge Lambda"
  value       = aws_lambda_function.create_auth_challenge.arn
}

output "verify_auth_challenge_arn" {
  description = "ARN of the VerifyAuthChallengeResponse Lambda"
  value       = aws_lambda_function.verify_auth_challenge.arn
}

output "post_confirmation_arn" {
  description = "ARN of the PostConfirmation Lambda"
  value       = aws_lambda_function.post_confirmation.arn
}

output "post_authentication_arn" {
  description = "ARN of the PostAuthentication Lambda"
  value       = aws_lambda_function.post_authentication.arn
}

output "send_email_lambda_arn" {
  description = "ARN of the SendEmail Lambda"
  value       = aws_lambda_function.send_email.arn
}

# NEW: Outputs for application Lambda functions
output "add_bike_lambda" {
  description = "The add_bike Lambda function object."
  value       = aws_lambda_function.add_bike_lambda
}

output "update_bike_lambda" {
  description = "The update_bike Lambda function object."
  value       = aws_lambda_function.update_bike_lambda
}

output "get_bike_availability_lambda" {
  description = "The get_bike_availability Lambda function object."
  value       = aws_lambda_function.get_bike_availability_lambda
}

output "get_booking_bike_details_lambda" {
  description = "The get_booking_bike_details Lambda function object."
  value       = aws_lambda_function.get_booking_bike_details_lambda
}

output "get_admin_stats_lambda" {
  description = "The get_admin_stats Lambda function object."
  value       = aws_lambda_function.get_admin_stats_lambda
}