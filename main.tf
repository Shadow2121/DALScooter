provider "aws" {
  region = "us-east-1"
}

# DynamoDB table for storing user authentication data
resource "aws_dynamodb_table" "user_auth_table" {
  name           = "user_auth_table"
  billing_mode   = "PAY_PER_REQUEST"
  hash_key       = "username"

  attribute {
    name = "username"
    type = "S"
  }
}
