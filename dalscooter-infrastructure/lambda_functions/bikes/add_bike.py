import json
import boto3
import os
import uuid
import time

def lambda_handler(event, context):
    dynamodb = boto3.resource('dynamodb')
    table_name = os.environ.get('BIKES_TABLE_NAME')
    if not table_name:
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'BIKES_TABLE_NAME environment variable not set'})
        }
    table = dynamodb.Table(table_name)

    try:
        # Assuming the request body contains bike details
        body = json.loads(event.get('body', '{}'))
        
        # Generate a unique bike ID
        bike_id = str(uuid.uuid4())

        # Extract required fields from the body
        model = body.get('model')
        location = body.get('location')
        status = body.get('status', 'available') # Default status to 'available'
        
        if not all([model, location]):
            return {
                'statusCode': 400,
                'body': json.dumps({'message': 'Missing required fields: model, location'})
            }

        item = {
            'bikeId': bike_id,
            'model': model,
            'location': location,
            'status': status,
            'createdAt': int(time.time()) # Timestamp for creation
        }

        table.put_item(Item=item)

        return {
            'statusCode': 201,
            'headers': {
                'Content-Type': 'application/json'
            },
            'body': json.dumps({
                'message': 'Bike added successfully',
                'bikeId': bike_id,
                'item': item
            })
        }
    except json.JSONDecodeError:
        return {
            'statusCode': 400,
            'body': json.dumps({'message': 'Invalid JSON in request body'})
        }
    except Exception as e:
        print(f"Error adding bike: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': f'Could not add bike: {str(e)}'})
        }