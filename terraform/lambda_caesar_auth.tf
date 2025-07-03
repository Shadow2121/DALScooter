data "aws_caller_identity" "current" {}

resource "aws_lambda_function" "caesar_auth" {
  function_name = "CaesarAuthLambda"
  role          = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/LabRole"
  handler       = "lambda_function.lambda_handler"
  runtime       = "python3.9"
  timeout       = 10

  filename         = "${path.module}/../backend/user-management/authentication-caesar/lambda_function.zip"
  source_code_hash = filebase64sha256("${path.module}/../backend/user-management/authentication-caesar/lambda_function.zip")

  environment {
    variables = {
      DDB_TABLE = "user_auth_table"
    }
  }
}
