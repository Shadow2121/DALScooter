# modules/lambda/main.tf
# Configures Lambda functions and IAM roles for authentication, notifications, and application logic.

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
          "dynamodb:Query",
          "dynamodb:Scan", # Added Scan for admin functions, if needed
          "dynamodb:DeleteItem" # If there are delete operations
        ]
        Resource = [
          var.user_auth_table_arn,
          var.bikes_table_arn,
          "${var.bikes_table_arn}/index/*", # For GSI access
          var.bookings_table_arn,
          "${var.bookings_table_arn}/index/*", # For GSI access
          var.feedback_table_arn,
          "${var.feedback_table_arn}/index/*" # For GSI access
        ]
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

resource "aws_lambda_function" "define_auth_challenge" {
  filename         = "lambda_functions/authentication/define_auth_challenge.zip"
  function_name    = "DefineAuthChallenge"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "define_auth_challenge.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/authentication/define_auth_challenge.zip")
}

resource "aws_lambda_permission" "define_auth_challenge_permission" {
  statement_id  = "AllowCognitoInvokeDefineAuth"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.define_auth_challenge.function_name
  principal     = "cognito-idp.amazonaws.com"
  # source_arn is intentionally omitted here to resolve circular dependency
}

resource "aws_lambda_function" "create_auth_challenge" {
  filename         = "lambda_functions/authentication/create_auth_challenge.zip"
  function_name    = "CreateAuthChallenge"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "create_auth_challenge.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/authentication/create_auth_challenge.zip")
  environment {
    variables = {
      DDB_TABLE = var.user_auth_table_name
    }
  }
}

resource "aws_lambda_permission" "create_auth_challenge_permission" {
  statement_id  = "AllowCognitoInvokeCreateAuth"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.create_auth_challenge.function_name
  principal     = "cognito-idp.amazonaws.com"
  # source_arn is intentionally omitted here to resolve circular dependency
}

resource "aws_lambda_function" "verify_auth_challenge" {
  filename         = "lambda_functions/authentication/verify_auth_challenge.zip"
  function_name    = "VerifyAuthChallenge"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "verify_auth_challenge.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/authentication/verify_auth_challenge.zip")
}

resource "aws_lambda_permission" "verify_auth_challenge_permission" {
  statement_id  = "AllowCognitoInvokeVerifyAuth"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.verify_auth_challenge.function_name
  principal     = "cognito-idp.amazonaws.com"
  # source_arn is intentionally omitted here to resolve circular dependency
}

resource "aws_lambda_function" "store_questions" {
  filename         = "lambda_functions/authentication/store_questions.zip"
  function_name    = "StoreQuestions"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "store_questions.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/authentication/store_questions.zip")
  environment {
    variables = {
      DDB_TABLE = var.user_auth_table_name
    }
  }
}

resource "aws_lambda_function" "post_confirmation" {
  filename         = "lambda_functions/authentication/post_confirmation.zip"
  function_name    = "PostConfirmation"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "post_confirmation.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/authentication/post_confirmation.zip")
}

resource "aws_lambda_permission" "post_confirmation_permission" {
  statement_id  = "AllowCognitoInvokePostConfirm"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.post_confirmation.function_name
  principal     = "cognito-idp.amazonaws.com"
  # source_arn is intentionally omitted here to resolve circular dependency
}

resource "aws_lambda_function" "post_authentication" {
  filename         = "lambda_functions/authentication/post_authentication.zip"
  function_name    = "PostAuthentication"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "post_authentication.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/authentication/post_authentication.zip")
}

resource "aws_lambda_permission" "post_authentication_permission" {
  statement_id  = "AllowCognitoInvokePostAuth"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.post_authentication.function_name
  principal     = "cognito-idp.amazonaws.com"
  # source_arn is intentionally omitted here to resolve circular dependency
}

resource "aws_lambda_function" "notification" {
  filename         = "lambda_functions/authentication/notification.zip"
  function_name    = "Notification"
  role             = aws_iam_role.auth_lambda_exec_role.arn
  handler          = "notification.lambda_handler"
  runtime          = "python3.11"
  source_code_hash = filebase64sha256("lambda_functions/authentication/notification.zip")
}

# NEW LAMBDA FUNCTIONS FOR BIKE FRANCHISE / ADMIN MODULE

# Lambda for POST /bikes (add_bike)
resource "aws_lambda_function" "add_bike_lambda" {
  function_name = "dals_add_bike"
  handler       = "add_bike.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/bikes/add_bike.zip"
  source_code_hash = filebase64sha256("lambda_functions/bikes/add_bike.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      BIKES_TABLE_NAME = var.bikes_table_name
    }
  }

  tags = {
    Name = "dals_add_bike_lambda"
  }
}

# Lambda for PUT /bikes/{bike_id} (update_bike)
resource "aws_lambda_function" "update_bike_lambda" {
  function_name = "dals_update_bike"
  handler       = "update_bike.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/bikes/update_bike.zip"
  source_code_hash = filebase64sha256("lambda_functions/bikes/update_bike.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      BIKES_TABLE_NAME = var.bikes_table_name
    }
  }

  tags = {
    Name = "dals_update_bike_lambda"
  }
}

# Lambda for GET /bikes/availability (get_bike_availability)
resource "aws_lambda_function" "get_bike_availability_lambda" {
  function_name = "dals_get_bike_availability"
  handler       = "get_bike_availability.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/bikes/get_bike_availability.zip"
  source_code_hash = filebase64sha256("lambda_functions/bikes/get_bike_availability.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      BIKES_TABLE_NAME    = var.bikes_table_name
      BOOKINGS_TABLE_NAME = var.bookings_table_name
    }
  }

  tags = {
    Name = "dals_get_bike_availability_lambda"
  }
}

# Lambda for GET /bookings/{booking_reference_code}/bike-details (get_booking_bike_details)
resource "aws_lambda_function" "get_booking_bike_details_lambda" {
  function_name = "dals_get_booking_bike_details"
  handler       = "get_booking_bike_details.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/admin/get_booking_bike_details.zip"
  source_code_hash = filebase64sha256("lambda_functions/admin/get_booking_bike_details.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      BOOKINGS_TABLE_NAME = var.bookings_table_name
    }
  }

  tags = {
    Name = "dals_get_booking_bike_details_lambda"
  }
}

# Lambda for GET /admin/stats (get_admin_stats)
resource "aws_lambda_function" "get_admin_stats_lambda" {
  function_name = "dals_get_admin_stats"
  handler       = "get_admin_stats.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/admin/get_admin_stats.zip"
  source_code_hash = filebase64sha256("lambda_functions/admin/get_admin_stats.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      USERS_TABLE_NAME    = var.user_auth_table_name
      BOOKINGS_TABLE_NAME = var.bookings_table_name
      BIKES_TABLE_NAME    = var.bikes_table_name
    }
  }

  tags = {
    Name = "dals_get_admin_stats_lambda"
  }
}

# NEW LAMBDA FUNCTIONS FOR BOOKING/RESERVATION MODULE

# Lambda for POST /bookings/reserve
resource "aws_lambda_function" "reserve_booking_lambda" {
  function_name = "dals_reserve_booking"
  handler       = "reserve_booking.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/bookings/reserve_booking.zip"
  source_code_hash = filebase64sha256("lambda_functions/bookings/reserve_booking.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      BOOKINGS_TABLE_NAME = var.bookings_table_name
      BIKES_TABLE_NAME    = var.bikes_table_name
    }
  }

  tags = {
    Name = "dals_reserve_booking_lambda"
  }
}

# Lambda for GET /bookings/{booking_reference_code}/access-code
resource "aws_lambda_function" "get_access_code_lambda" {
  function_name = "dals_get_access_code"
  handler       = "get_access_code.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/bookings/get_access_code.zip"
  source_code_hash = filebase64sha256("lambda_functions/bookings/get_access_code.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      BOOKINGS_TABLE_NAME = var.bookings_table_name
    }
  }

  tags = {
    Name = "dals_get_access_code_lambda"
  }
}

# Lambda for POST /feedback/submit
resource "aws_lambda_function" "submit_feedback_lambda" {
  function_name = "dals_submit_feedback"
  handler       = "submit_feedback.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/bookings/submit_feedback.zip"
  source_code_hash = filebase64sha256("lambda_functions/bookings/submit_feedback.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      FEEDBACK_TABLE_NAME = var.feedback_table_name
    }
  }

  tags = {
    Name = "dals_submit_feedback_lambda"
  }
}

# Lambda for GET /bookings/history
resource "aws_lambda_function" "get_booking_history_lambda" {
  function_name = "dals_get_booking_history"
  handler       = "get_booking_history.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/bookings/get_booking_history.zip"
  source_code_hash = filebase64sha256("lambda_functions/bookings/get_booking_history.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      BOOKINGS_TABLE_NAME = var.bookings_table_name
    }
  }

  tags = {
    Name = "dals_get_booking_history_lambda"
  }
}

# Lambda for DELETE /bookings/{booking_id}
resource "aws_lambda_function" "cancel_booking_lambda" {
  function_name = "dals_cancel_booking"
  handler       = "cancel_booking.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/bookings/cancel_booking.zip"
  source_code_hash = filebase64sha256("lambda_functions/bookings/cancel_booking.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      BOOKINGS_TABLE_NAME = var.bookings_table_name
      BIKES_TABLE_NAME    = var.bikes_table_name # Needed to update bike status
    }
  }

  tags = {
    Name = "dals_cancel_booking_lambda"
  }
}

# Lambda for PUT /bookings/{booking_id}
resource "aws_lambda_function" "update_booking_lambda" {
  function_name = "dals_update_booking"
  handler       = "update_booking.lambda_handler"
  runtime       = "python3.11"
  filename      = "lambda_functions/bookings/update_booking.zip"
  source_code_hash = filebase64sha256("lambda_functions/bookings/update_booking.zip")
  timeout       = 30
  memory_size   = 128
  role          = aws_iam_role.auth_lambda_exec_role.arn

  environment {
    variables = {
      BOOKINGS_TABLE_NAME = var.bookings_table_name
      BIKES_TABLE_NAME    = var.bikes_table_name # Needed for availability checks
    }
  }

  tags = {
    Name = "dals_update_booking_lambda"
  }
}

# ... (existing bike franchise/admin lambdas) ...