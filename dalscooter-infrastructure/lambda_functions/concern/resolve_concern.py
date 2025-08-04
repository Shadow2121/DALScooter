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
        message = body.get('message')

        if not username or not booking_id:
            return {
                'statusCode': 400,
                'body': json.dumps({'message': 'Missing username or bookingCode'}),
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                }
            }

        table = dynamodb.Table("CustomerConcerns")
        
        get_response = table.get_item(
            Key={
                'bookingId': booking_id,
                'assigned_to': username
            }
        )
        
        if 'Item' not in get_response:
            return {
                'statusCode': 404,
                'body': 'Concern not found for the given bookingId and assigned user.',
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                }
            }
        
        
        current_concern = get_response['Item'].get('concern', '')
        new_concern = f"{current_concern}\nAdmin comments: {message}"

        # Step 2: Update status and concern
        update_response = table.update_item(
            Key={
                'bookingId': booking_id,
                'assigned_to': username
            },
            UpdateExpression="SET #s = :new_status, #c = :new_concern",
            ExpressionAttributeNames={
                '#s': 'status',
                '#c': 'concern'
            },
            ExpressionAttributeValues={
                ':new_status': 'CLOSED',
                ':new_concern': new_concern
            },
            ReturnValues="UPDATED_NEW"
        )

        return {
            'statusCode': 200,
            'body': json.dumps({'message': 'Concern resolved successfully'}),
            'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                }
        }
        
    except Exception as e:
        print(f"Error occurred during lambda execution: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Internal server error'}),
            'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                }
        }
