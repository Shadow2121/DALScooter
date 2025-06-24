# Lambda Function for 2nd Factor Authentication (Question-Answer)
resource "aws_iam_role" "qa_lambda_exec_role" {
  name = "qa_lambda_exec_role"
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

resource "aws_iam_role_policy_attachment" "qa_lambda_dynamodb" {
  role       = aws_iam_role.qa_lambda_exec_role.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonDynamoDBFullAccess"
}

resource "aws_lambda_function" "qa_auth_lambda" {
  filename         = "lambda_function.zip"
  function_name    = "qa_auth_lambda"
  role             = aws_iam_role.qa_lambda_exec_role.arn
  handler          = "lambda_function.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_function.zip")
  environment {
    variables = {
      DDB_TABLE = aws_dynamodb_table.user_auth_table.name
    }
  }
}

output "qa_lambda_function_name" {
  value = aws_lambda_function.qa_auth_lambda.function_name
}

output "qa_lambda_function_arn" {
  value = aws_lambda_function.qa_auth_lambda.arn
}

###############################
# Lambda Function for 3rd Factor Authentication (Caesar Cipher)
