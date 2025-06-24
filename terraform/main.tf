# Configuring the AWS provider
provider "aws" {
  region = "us-east-1" 
}

# Creating the Cognito User Pool
resource "aws_cognito_user_pool" "dalscooter_user_pool" {
  name = "DALScooterUserPool"

  # Password policy for userID/password authentication
  password_policy {
    minimum_length    = 8
    require_lowercase = true
    require_numbers   = true
    require_symbols   = true
    require_uppercase = true
  }

  # Enable email as a login alias
  username_attributes = ["email"]

  # Auto-verify email for registration confirmation
  auto_verified_attributes = ["email"]

  # Schema for standard and custom attributes
  schema {
    name                     = "email"
    attribute_data_type      = "String"
    required                 = true
    mutable                  = true
  }

  schema {
    name                     = "name"
    attribute_data_type      = "String"
    required                 = true
    mutable                  = true
  }

  schema {
    name                     = "userType"
    attribute_data_type      = "String"
    developer_only_attribute = false
    mutable                  = true
  }

  # Enable email notifications for registration
  email_configuration {
    email_sending_account = "COGNITO_DEFAULT"
  }

  # Tags for resource management
  tags = {
    Project = "DALScooter"
  }
}

# Creating the Cognito User Pool Client
resource "aws_cognito_user_pool_client" "dalscooter_client" {
  name         = "DALScooterClient"
  user_pool_id = aws_cognito_user_pool.dalscooter_user_pool.id

  # Configure for simple username/password authentication
  explicit_auth_flows = [
    "ALLOW_USER_PASSWORD_AUTH", # Enables username/password login
    "ALLOW_REFRESH_TOKEN_AUTH"  # Allows refresh tokens for session management
  ]

  # Prevent token generation for non-OAuth flows
  generate_secret = false
}

# Creating IAM Roles for Admin and Customer Groups
resource "aws_iam_role" "admin_role" {
  name = "DALScooterAdminRole"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Federated = "cognito-identity.amazonaws.com"
        }
      }
    ]
  })

  # Attach policies for admin-specific permissions (e.g., DynamoDB write, SNS)
  inline_policy {
    name = "AdminPolicy"
    policy = jsonencode({
      Version = "2012-10-17"
      Statement = [
        {
          Effect   = "Allow"
          Action   = [
            "dynamodb:PutItem",
            "dynamodb:UpdateItem",
            "dynamodb:GetItem",
            "dynamodb:Query",
            "sns:Publish",
            "sqs:SendMessage"
          ]
          Resource = [
            aws_dynamodb_table.user_auth_table.arn, # Restrict to DynamoDB table
            "arn:aws:sns:us-east-1:*:*",
            "arn:aws:sqs:us-east-1:*:*"
          ]
        }
      ]
    })
  }
}

resource "aws_iam_role" "customer_role" {
  name = "DALScooterCustomerRole"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Federated = "cognito-identity.amazonaws.com"
        }
      }
    ]
  })

  # Attach policies for customer-specific permissions (e.g., DynamoDB read, SNS)
  inline_policy {
    name = "CustomerPolicy"
    policy = jsonencode({
      Version = "2012-10-17"
      Statement = [
        {
          Effect   = "Allow"
          Action   = [
            "dynamodb:GetItem",
            "dynamodb:Query",
            "sns:Publish",
            "sqs:SendMessage"
          ]
          Resource = [
            aws_dynamodb_table.user_auth_table.arn, # Restrict to DynamoDB table
            "arn:aws:sns:us-east-1:*:*",
            "arn:aws:sqs:us-east-1:*:*"
          ]
        }
      ]
    })
  }
}

# Creating Cognito User Groups for Admin and Customer
resource "aws_cognito_user_group" "admin_group" {
  name         = "AdminGroup"
  user_pool_id = aws_cognito_user_pool.dalscooter_user_pool.id
  description  = "Group for Franchise Operators (Admin)"
  role_arn     = aws_iam_role.admin_role.arn
}

resource "aws_cognito_user_group" "customer_group" {
  name         = "CustomerGroup"
  user_pool_id = aws_cognito_user_pool.dalscooter_user_pool.id
  description  = "Group for Registered Customers"
  role_arn     = aws_iam_role.customer_role.arn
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

# Output important values for front-end integration
output "user_pool_id" {
  value = aws_cognito_user_pool.dalscooter_user_pool.id
}

output "client_id" {
  value = aws_cognito_user_pool_client.dalscooter_client.id
}

output "dynamodb_table_name" {
  value = aws_dynamodb_table.user_auth_table.name
}

output "dynamodb_table_arn" {
  value = aws_dynamodb_table.user_auth_table.arn
}