# PostAuthentication Lambda
# Triggers login notification

import json
import boto3
import os

sqs = boto3.client('sqs')

def lambda_handler(event, context):
    
    return event