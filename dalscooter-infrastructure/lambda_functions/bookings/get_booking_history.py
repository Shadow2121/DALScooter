import json
import boto3
import os
from boto3.dynamodb.conditions import Key, Attr
from decimal import Decimal
import traceback # Import traceback module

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
    bookings_table_name = os.environ.get('BOOKINGS_TABLE_NAME', 'DALScooter_Bookings')

    if not bookings_table_name:
        print("ERROR: Environment variable BOOKINGS_TABLE_NAME not set.")
        return {
            'statusCode': 500,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': 'Configuration error: Table name not set.'})
        }
    
    bookings_table = dynamodb.Table(bookings_table_name)

    try:
        customer_id = event['requestContext']['authorizer']['claims']['sub']
        query_params = event.get('queryStringParameters', {})
        status_filter = None
        if query_params:
            status_filter = query_params.get('status') # Optional filter: 'active', 'completed', 'cancelled', 'pending_approval'

        # Query the GSI 'UserIdIndex' to get all bookings for the customer
        query_kwargs = {
            'IndexName': 'UserIdIndex',
            'KeyConditionExpression': Key('userId').eq(customer_id)
        }

        if status_filter:
            # Add a FilterExpression if a status filter is provided
            query_kwargs['FilterExpression'] = Attr('status').eq(status_filter)
        
        response = bookings_table.query(**query_kwargs)
        bookings = response.get('Items', [])

        # Sort bookings by startTime descending (most recent first)
        bookings.sort(key=lambda x: x.get('startTime', ''), reverse=True)

        print(f"Found {len(bookings)} bookings for user {customer_id}.")

        return {
            'statusCode': 200,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({
                'message': 'Booking history retrieved successfully',
                'bookings': bookings
            }, cls=DecimalEncoder)
        }

    except KeyError as e:
        print(f"KeyError: {e}")
        print(traceback.format_exc()) # Print full traceback
        return {
            'statusCode': 400,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': f'Missing data in request or context: {str(e)}'})
        }
    except Exception as e:
        print(f"ERROR: Unhandled exception in get_booking_history: {e}") # Removed exc_info=True
        print(traceback.format_exc()) # Print full traceback
        return {
            'statusCode': 500,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': f'An unexpected error occurred: {str(e)}'})
        }