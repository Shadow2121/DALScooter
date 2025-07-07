# PostAuthentication Lambda
# Triggers login notification

import json
import boto3
import os

sqs = boto3.client('sqs')

def lambda_handler(event, context):
    username = event['userName']
    sqs.send_message(
        QueueUrl=os.environ['SQS_QUEUE_URL'],
        MessageBody=json.dumps({
            'email': username,
            'type': 'Login',
            'sns_topic_arn': os.environ['SNS_TOPIC_ARN']
        })
    )
    return event