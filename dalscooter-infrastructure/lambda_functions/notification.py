# lambda/notification/index.py
import json
import boto3

sns = boto3.client('sns')

def lambda_handler(event, context):
    try:
        print(event)
        for record in event['Records']:
            body = record['body']
            try:
                message = json.loads(body)
            except json.JSONDecodeError:
                print(f"Invalid JSON in SQS message: {body}")
                continue

            email = message.get('email')
            if not email:
                print(f"No email found in message: {message}")
                continue

            notification_type = message.get('type', 'Unknown')
            sns_topic_arn = message.get('sns_topic_arn')
            if not sns_topic_arn:
                print(f"No SNS topic ARN in message: {message}")
                continue

            sns.publish(
                TopicArn=sns_topic_arn,
                Message=f"{notification_type} successful for {email}",
                Subject=f"DALScooter {notification_type} Notification"
            )
            print(f"Published SNS message for {email}, type: {notification_type}")

        return {'statusCode': 200}
    except Exception as e:
        print(f"Error in Notification Lambda: {str(e)}")
        return {'statusCode': 500, 'body': str(e)}