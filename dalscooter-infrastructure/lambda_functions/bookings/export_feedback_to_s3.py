# export_feedback_to_s3.py
# Lambda function to export all feedback from DynamoDB to S3 as a CSV file
# Trigger: API Gateway (manual export)
# Author: DalScooter Team
# Date: 2025-07-20

import os
import boto3
import csv
import io
import json
from decimal import Decimal
from datetime import datetime

# Helper to convert DynamoDB Decimals to float/int for CSV
class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            if obj % 1 == 0:
                return int(obj)
            else:
                return float(obj)
        return super().default(obj)

def lambda_handler(event, context):
    dynamodb = boto3.resource('dynamodb')
    s3 = boto3.client('s3')

    feedback_table_name = os.environ.get('FEEDBACK_TABLE_NAME', 'DALScooterFeedback')
    s3_bucket = os.environ.get('FEEDBACK_EXPORT_BUCKET')

    if not feedback_table_name or not s3_bucket:
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Missing environment variables for table or bucket.'})
        }

    feedback_table = dynamodb.Table(feedback_table_name)
    feedback_items = []
    last_evaluated_key = None

    # Scan all feedback (with pagination)
    while True:
        scan_kwargs = {}
        if last_evaluated_key:
            scan_kwargs['ExclusiveStartKey'] = last_evaluated_key
        response = feedback_table.scan(**scan_kwargs)
        feedback_items.extend(response.get('Items', []))
        last_evaluated_key = response.get('LastEvaluatedKey')
        if not last_evaluated_key:
            break

    if not feedback_items:
        return {
            'statusCode': 200,
            'body': json.dumps({'message': 'No feedback data found to export.'})
        }

    # Prepare CSV
    output = io.StringIO()
    fieldnames = sorted({k for item in feedback_items for k in item.keys()})
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    for item in feedback_items:
        # Convert Decimals and non-serializable types
        row = json.loads(json.dumps(item, cls=DecimalEncoder))
        writer.writerow(row)

    csv_data = output.getvalue()
    output.close()

    # S3 file name with timestamp
    timestamp = datetime.utcnow().strftime('%Y-%m-%dT%H-%M-%SZ')
    s3_key = f"feedback_exports/feedback_export_{timestamp}.csv"

    # Upload to S3
    s3.put_object(
        Bucket=s3_bucket,
        Key=s3_key,
        Body=csv_data.encode('utf-8'),
        ContentType='text/csv'
    )

    s3_url = f"s3://{s3_bucket}/{s3_key}"
    return {
        'statusCode': 200,
        'body': json.dumps({
            'message': 'Feedback exported successfully.',
            's3_url': s3_url,
            'record_count': len(feedback_items)
        })
    }
