# modules/lambda/outputs.tf
# Outputs for Lambda ARNs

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