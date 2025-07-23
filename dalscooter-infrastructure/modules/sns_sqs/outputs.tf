# modules/sns_sqs/outputs.tf
# Outputs for SNS and SQS resources

output "sqs_queue_arn" {
  description = "ARN of the SQS queue"
  value       = aws_sqs_queue.dalscooter_notification_queue.arn
}

output "sqs_queue_url" {
  description = "URL of the SQS queue"
  value       = aws_sqs_queue.dalscooter_notification_queue.id
}