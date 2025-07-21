# modules/s3/main.tf
# S3 bucket for feedback CSV export

resource "aws_s3_bucket" "feedback_export" {
  bucket = "dalscooter-feedback-export-${var.environment}"

  tags = {
    Project = "DALScooter"
    Purpose = "Feedback CSV Export"
  }
}

resource "aws_s3_bucket_public_access_block" "feedback_export_block" {
  bucket = aws_s3_bucket.feedback_export.id

  block_public_acls   = true
  block_public_policy = true
  ignore_public_acls  = true
  restrict_public_buckets = true
}
