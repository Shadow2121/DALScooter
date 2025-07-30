import json
import boto3
import os
from boto3.dynamodb.conditions import Key
from botocore.exceptions import ClientError
from decimal import Decimal
import traceback

# Custom JSON encoder to handle Decimal types
class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            if obj % 1 == 0:
                return int(obj)
            else:
                return float(obj)
        return json.JSONEncoder.default(self, obj)

def lambda_handler(event, context):
    print(f"START RequestId: {context.aws_request_id}")
    print(f"Incoming event: {json.dumps(event)}")

    dynamodb = boto3.resource('dynamodb')
    feedback_table_name = os.environ.get('FEEDBACK_TABLE_NAME', 'DALScooter_Feedback')

    if not feedback_table_name:
        print("ERROR: Environment variable FEEDBACK_TABLE_NAME not set.")
        return {
            'statusCode': 500,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': 'Configuration error: Table name not set.'})
        }
    
    feedback_table = dynamodb.Table(feedback_table_name)

    try:
        path_parameters = event.get('pathParameters', {})
        bike_id = path_parameters.get('bike_id')

        if not bike_id:
            print("ERROR: bike_id is missing from path parameters.")
            return {
                'statusCode': 400,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                'body': json.dumps({'message': 'Missing bike_id in path parameters'})
            }

        # Query the Feedback table using the BikeIdIndex
        # This index should have bikeId as its hash key.
        response = feedback_table.query(
            IndexName='BikeIdIndex', # Assuming this GSI exists or will be created
            KeyConditionExpression=Key('bikeId').eq(bike_id)
        )
        
        feedback_items = response.get('Items', [])
        print(f"Found {len(feedback_items)} feedback items for bike {bike_id}.")

        return {
            'statusCode': 200,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({
                'message': f'Feedback for bike {bike_id} retrieved successfully.',
                'feedback': feedback_items
            }, cls=DecimalEncoder)
        }

    except ClientError as e:
        print(f"ERROR: DynamoDB Client Error retrieving feedback: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
        print(traceback.format_exc())
        return {
            'statusCode': 500,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': f'Error retrieving feedback: {e.response["Error"]["Message"]}'})
        }
    except KeyError as e:
        print(f"ERROR: Missing expected key in event or context: {e}")
        print(traceback.format_exc())
        return {
            'statusCode': 400,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': f'Missing data in request or context: {str(e)}'})
        }
    except Exception as e:
        print(f"CRITICAL ERROR: Unhandled exception in get_bike_feedback: {e}")
        print(traceback.format_exc())
        return {
            'statusCode': 500,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': f'An unexpected error occurred: {str(e)}'})
        }

# No redundant code found. This Lambda only queries feedback for a specific bike.
# It does not perform sentiment analysis or export logic, so it is correct and modular.