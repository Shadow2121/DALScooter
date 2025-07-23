import boto3
from boto3.dynamodb.conditions import Attr

dynamodb = boto3.resource('dynamodb')

def lambda_handler(event, context):
    try:
        username = event.get('username')
        table = dynamodb.Table("CustomerConcerns")
        response = table.scan(
            FilterExpression=Attr('assigned_to').eq(username) & Attr('status').ne('CLOSED')
        )
        return response['Items']
        
    except Exception as e:
        print(f"Error occured during lambda execution: ${e}")