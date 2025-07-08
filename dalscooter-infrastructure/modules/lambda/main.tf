# modules/lambda/main.tf
# Configures Lambda functions and IAM roles for authentication and notifications.

# IAM role for all Lambda functions
resource "aws_iam_role" "auth_lambda_exec_role" {
  name = "DALScooterAuthLambdaRole"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
      }
    ]
  })
}

# IAM policy for Lambda functions (DynamoDB, Cognito, CloudWatch)
resource "aws_iam_role_policy" "auth_lambda_policy" {
  role = aws_iam_role.auth_lambda_exec_role.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Action = [
          "dynamodb:GetItem",
          "dynamodb:PutItem",
          "dynamodb:UpdateItem",
          "dynamodb:Query"
        ]
        Resource = var.dynamodb_table_arn
      },
      {
        Effect = "Allow"
        Action = "cognito-idp:AdminAddUserToGroup"
        Resource = var.user_pool_arn
      },
      {
        Effect = "Allow"
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ]
        Resource = "*"
      }
    ]
  })
}

# Lambda function: DefineAuthChallenge
resource "aws_lambda_function" "define_auth_challenge" {
  filename         = "lambda_functions/define_auth_challenge.zip"
  function_name    = "DefineAuthChallenge"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "define_auth_challenge.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/define_auth_challenge.zip")
}

resource "aws_lambda_permission" "define_auth_challenge_permission" {
  statement_id  = "AllowCognitoInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.define_auth_challenge.function_name
  principal     = "cognito-idp.amazonaws.com"
  source_arn    = var.user_pool_arn
}

# Lambda function: CreateAuthChallenge
resource "aws_lambda_function" "create_auth_challenge" {
  filename         = "lambda_functions/create_auth_challenge.zip"
  function_name    = "CreateAuthChallenge"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "create_auth_challenge.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/create_auth_challenge.zip")
  environment {
    variables = {
      DDB_TABLE = var.dynamodb_table_name
    }
  }
}

resource "aws_lambda_permission" "create_auth_challenge_permission" {
  statement_id  = "AllowCognitoInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.create_auth_challenge.function_name
  principal     = "cognito-idp.amazonaws.com"
  source_arn    = var.user_pool_arn
}

# Lambda function: VerifyAuthChallengeResponse
resource "aws_lambda_function" "verify_auth_challenge" {
  filename         = "lambda_functions/verify_auth_challenge.zip"
  function_name    = "VerifyAuthChallenge"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "verify_auth_challenge.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/verify_auth_challenge.zip")
}

resource "aws_lambda_permission" "verify_auth_challenge_permission" {
  statement_id  = "AllowCognitoInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.verify_auth_challenge.function_name
  principal     = "cognito-idp.amazonaws.com"
  source_arn    = var.user_pool_arn
}

# Lambda function: StoreQuestions
resource "aws_lambda_function" "store_questions" {
  filename         = "lambda_functions/store_questions.zip"
  function_name    = "StoreQuestions"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "store_questions.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/store_questions.zip")
  environment {
    variables = {
      DDB_TABLE = var.dynamodb_table_name
    }
  }
}

# Lambda function: PostConfirmation
resource "aws_lambda_function" "post_confirmation" {
  filename         = "lambda_functions/post_confirmation.zip"
  function_name    = "PostConfirmation"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "post_confirmation.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/post_confirmation.zip")
}

resource "aws_lambda_permission" "post_confirmation_permission" {
  statement_id  = "AllowCognitoInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.post_confirmation.function_name
  principal     = "cognito-idp.amazonaws.com"
  source_arn    = var.user_pool_arn
}

# Lambda function: PostAuthentication
resource "aws_lambda_function" "post_authentication" {
  filename         = "lambda_functions/post_authentication.zip"
  function_name    = "PostAuthentication"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "post_authentication.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/post_authentication.zip")
}

resource "aws_lambda_permission" "post_authentication_permission" {
  statement_id  = "AllowCognitoInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.post_authentication.function_name
  principal     = "cognito-idp.amazonaws.com"
  source_arn    = var.user_pool_arn
}

# Lambda function: Notification
resource "aws_lambda_function" "notification" {
  filename         = "lambda_functions/notification.zip"
  function_name    = "Notification"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "notification.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/notification.zip")
}