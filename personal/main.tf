provider "aws" {
  region  = "us-east-1"
  profile = "iamadmingeneral"
  alias = "personal"
}

data "aws_caller_identity" "current" {
  provider = aws.personal
}

data "archive_file" "lambda_zip" {
  type        = "zip"
  source_dir  = "${path.module}/lambda/notification"
  output_path = "${path.module}/lambda/notification.zip"
}


resource "aws_ses_email_identity" "sender" {
  provider = aws.personal
  email = "dalscooter@outlook.com"
}


resource "aws_iam_role" "lambda_exec" {
  provider = aws.personal
  name = "ses_lambda_role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17",
    Statement = [{
      Action    = "sts:AssumeRole",
      Effect    = "Allow",
      Principal = {
        Service = "lambda.amazonaws.com"
      }
    }]
  })
}


resource "aws_iam_role_policy" "lambda_policy" {
  provider = aws.personal
  name = "lambda-ses-policy"
  role = aws_iam_role.lambda_exec.id

  policy = jsonencode({
    Version = "2012-10-17",
    Statement = [
      {
        Effect = "Allow",
        Action = [
          "ses:SendEmail",
          "ses:SendRawEmail"
        ],
        Resource = "*"
      },
      {
        Effect = "Allow",
        Action = [
          "logs:CreateLogGroup",
          "logs:CreateLogStream",
          "logs:PutLogEvents"
        ],
        Resource = "*"
      }
    ]
  })
}

resource "aws_lambda_function" "send_email" {
  provider      = aws.personal
  function_name = "notification-lambda"
  role          = aws_iam_role.lambda_exec.arn
  runtime       = "python3.12"
  handler       = "lambda_function.lambda_handler"
  timeout       = 10

  filename      = data.archive_file.lambda_zip.output_path
  source_code_hash = data.archive_file.lambda_zip.output_base64sha256

  environment {
    variables = {
      SMTP_USERNAME = "dalscooter@outlook.com"
      SMTP_PASSWORD = "Dscooter@123"
    }
  }
}
