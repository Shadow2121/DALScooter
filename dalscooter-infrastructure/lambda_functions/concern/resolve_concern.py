import boto3
from boto3.dynamodb.conditions import Attr

dynamodb = boto3.resource('dynamodb')

def lambda_handler(event, context):
    try:
        username = event.get('username')
        booking_code = event.get('bookingCode')
        table = dynamodb.Table("CustomerConcerns")
        
        response = table.update_item(
            Key={
                'booking_reference_code': booking_code,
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
            'body': 'Concern resolved successfully',
        }
        
    except Exception as e:
        print(f"Error occured during lambda execution: ${e}")