# modules/dynamodb/main.tf
# Configures the DynamoDB table to store user data and question-answer pairs.

# DynamoDB table for user authentication data
resource "aws_dynamodb_table" "user_auth_table" {
  name           = "DALScooterUserAuth"
  billing_mode   = "PAY_PER_REQUEST" # Pay-per-request billing for cost efficiency
  hash_key       = "username"       # Primary key is the user's email

  attribute {
    name = "username"
    type = "S" # String type for email
  }

  tags = {
    Project = "DALScooter"
  }
}