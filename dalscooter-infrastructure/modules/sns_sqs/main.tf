# modules/sns_sqs/main.tf
# Configures SNS and SQS for registration and login notifications.

# SNS topic for sending email notifications
resource "aws_sns_topic" "dalscooter_notifications" {
  name = "DALScooterNotifications"
}

# SQS queue for queuing notification messages
resource "aws_sqs_queue" "dalscooter_notification_queue" {
  name = "DALScooterNotificationQueue"
}

# Subscribe SQS queue to SNS topic
resource "aws_sns_topic_subscription" "dalscooter_sqs_subscription" {
  topic_arn = aws_sns_topic.dalscooter_notifications.arn
  protocol  = "sqs"
  endpoint  = aws_sqs_queue.dalscooter_notification_queue.arn
}

# SQS queue policy to allow SNS to send messages
resource "aws_sqs_queue_policy" "dalscooter_queue_policy" {
  queue_url = aws_sqs_queue.dalscooter_notification_queue.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Effect = "Allow"
        Principal = "*"
        Action = "sqs:SendMessage"
        Resource = aws_sqs_queue.dalscooter_notification_queue.arn
        Condition = {
          ArnEquals = {
            "aws:SourceArn" = aws_sns_topic.dalscooter_notifications.arn
          }
        }
      }
    ]
  })
}