resource "aws_ses_email_identity" "sender" {
  email = "dalscooter@outlook.com"
}

#Defining SQS
resource "aws_sqs_queue" "dalscooter_notification_queue" {
  name = "DALScooterNotificationQueue"
}

#Attaching SQS policy. 
resource "aws_sqs_queue_policy" "dalscooter_notification_queue_policy" {
  queue_url = aws_sqs_queue.dalscooter_notification_queue.id
  #Allow Auth Lambda to send message to SQS. 
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow",
        Principal = {
          AWS = var.auth_lambda_role_arn
        },
        Action = "sqs:SendMessage",
        Resource = aws_sqs_queue.dalscooter_notification_queue.arn
      }
    ]
  })
}

#Trigger Lambda when there is a message in SQS.
resource "aws_lambda_event_source_mapping" "sqs_trigger" {
  event_source_arn = aws_sqs_queue.dalscooter_notification_queue.arn
  function_name    = aws_lambda_function.my_lambda.arn
  batch_size       = 10
  enabled          = true
}