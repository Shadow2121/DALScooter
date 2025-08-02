import boto3
import json

from boto3.dynamodb.conditions import Attr

dynamodb = boto3.resource('dynamodb')

def lambda_handler(event, context):
    try:
        # Parse body (API Gateway proxy sends body as string)
        body = json.loads(event.get('body', '{}'))
        username = body.get('username')
        booking_id = body.get('bookingId')

        if not username or not booking_id:
            return {
                'statusCode': 400,
                'body': json.dumps({'message': 'Missing username or bookingCode'}),
                'headers': {'Content-Type': 'application/json'}
            }

        table = dynamodb.Table("CustomerConcerns")
        
        response = table.update_item(
            Key={
                'bookingId': booking_id,
                'assigned_to': username
            },
            UpdateExpression="SET #s = :new_status",
            ExpressionAttributeNames={
                '#s': 'status'
            },
            ExpressionAttributeValues={
                ':new_status': 'CLOSED'
            },
            ReturnValues="UPDATED_NEW"
        )

        return {
            'statusCode': 200,
            'body': json.dumps({'message': 'Concern resolved successfully'}),
            'headers': {'Content-Type': 'application/json'}
        }
        
    except Exception as e:
        print(f"Error occurred during lambda execution: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Internal server error'}),
            'headers': {'Content-Type': 'application/json'}
        }
