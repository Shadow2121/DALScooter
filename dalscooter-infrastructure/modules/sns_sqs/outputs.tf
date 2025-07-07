# modules/sns_sqs/outputs.tf
# Outputs for SNS and SQS resources

output "sns_topic_arn" {
  description = "ARN of the SNS topic"
  value       = aws_sns_topic.dalscooter_notifications.arn
}

output "sqs_queue_arn" {
  description = "ARN of the SQS queue"
  value       = aws_sqs_queue.dalscooter_notification_queue.arn
}

output "sqs_queue_url" {
  description = "URL of the SQS queue"
  value       = aws_sqs_queue.dalscooter_notification_queue.id
}