# main.tf
# This is the root Terraform configuration that orchestrates all modules for the DALScooter project.

# Configure the AWS provider
provider "aws" {
  region = var.region # Region is defined in variables.tf (us-east-1)
}

# DynamoDB module for storing user data and question-answer pairs
module "dynamodb" {
  source = "./modules/dynamodb"
}

# Cognito module for user authentication and MFA
module "cognito" {
  source                 = "./modules/cognito"
  define_auth_challenge_lambda_arn = module.lambda.define_auth_challenge_arn
  create_auth_challenge_lambda_arn = module.lambda.create_auth_challenge_arn
  verify_auth_challenge_lambda_arn = module.lambda.verify_auth_challenge_arn
  post_confirmation_lambda_arn    = module.lambda.post_confirmation_arn
  post_authentication_lambda_arn  = module.lambda.post_authentication_arn
}

# Lambda module for authentication and notification logic
module "lambda" {
  source             = "./modules/lambda"
  user_pool_arn      = module.cognito.user_pool_arn
  dynamodb_table_arn = module.dynamodb.table_arn
  dynamodb_table_name = module.dynamodb.table_name
}