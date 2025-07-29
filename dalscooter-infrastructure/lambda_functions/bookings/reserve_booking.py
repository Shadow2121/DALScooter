import json
import boto3
import os
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from boto3.dynamodb.conditions import Key, Attr
from botocore.exceptions import ClientError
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
    sqs_client = boto3.client('sqs') # Initialize SQS client

    bookings_table_name = os.environ.get('BOOKINGS_TABLE_NAME', 'DALScooter_Bookings')
    bikes_table_name = os.environ.get('BIKES_TABLE_NAME', 'DALScooter_Bikes')
    sqs_queue_url = os.environ.get('BOOKING_REQUESTS_QUEUE_URL') # Get SQS Queue URL from env var

    if not bookings_table_name or not bikes_table_name or not sqs_queue_url:
        print("ERROR: Environment variables for tables or SQS queue not set.")
        return {
            'statusCode': 500,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': 'Configuration error: Table names or SQS queue URL not set.'})
        }

    bikes_table = dynamodb.Table(bikes_table_name)
    bookings_table = dynamodb.Table(bookings_table_name)

    try:
        body = json.loads(event.get('body', '{}'))
        
        customer_id = None
        if 'requestContext' in event and 'authorizer' in event['requestContext'] and \
           'claims' in event['requestContext']['authorizer'] and \
           'sub' in event['requestContext']['authorizer']['claims']:
            customer_id = event['requestContext']['authorizer']['claims']['sub']
        
        if not customer_id:
            print("ERROR: User ID (sub) not found in Cognito claims.")
            return {
                'statusCode': 401,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                'body': json.dumps({'message': 'Unauthorized: User ID not found in token.'})
            }

        bike_id = body.get('bikeId')
        start_time_str = body.get('startTime')
        end_time_str = body.get('endTime')

        if not all([bike_id, start_time_str, end_time_str]):
            return {
                'statusCode': 400,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                'body': json.dumps({'message': 'Missing required fields: bikeId, startTime, endTime'})
            }

        try:
            start_time = datetime.fromisoformat(start_time_str.replace('Z', '+00:00'))
            end_time = datetime.fromisoformat(end_time_str.replace('Z', '+00:00'))
            
            if start_time >= end_time:
                return {
                    'statusCode': 400,
                    'headers': {
                        'Access-Control-Allow-Origin': '*',
                        'Content-Type': 'application/json'
                    },
                    'body': json.dumps({'message': 'Start time must be before end time'})
                }
            
            current_utc_time = datetime.now(timezone.utc)
            if start_time < current_utc_time - timedelta(minutes=5):
                return {
                    'statusCode': 400,
                    'headers': {
                        'Access-Control-Allow-Origin': '*',
                        'Content-Type': 'application/json'
                    },
                    'body': json.dumps({'message': 'Cannot book in the past'})
                }
        except ValueError:
            return {
                'statusCode': 400,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                'body': json.dumps({'message': 'Invalid date/time format. Use ISO 8601 (e.g., 2025-07-15T10:00:00.000Z).'})
            }

        try:
            bike_response = bikes_table.get_item(Key={'bikeId': bike_id})
            bike = bike_response.get('Item')

            if not bike:
                return {
                    'statusCode': 404,
                    'headers': {
                        'Access-Control-Allow-Origin': '*',
                        'Content-Type': 'application/json'
                    },
                    'body': json.dumps({'message': 'Bike not found'})
                }
            if bike.get('status') != 'available':
                return {
                    'statusCode': 409, # Conflict
                    'headers': {
                        'Access-Control-Allow-Origin': '*',
                        'Content-Type': 'application/json'
                    },
                    'body': json.dumps({'message': f'Bike is not available. Current status: {bike.get("status")}'})
                }
        except ClientError as e:
            print(f"ERROR: DynamoDB Client Error fetching bike for pre-check: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
            print(traceback.format_exc())
            return {
                'statusCode': 500,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                'body': json.dumps({'message': f'Error during initial bike availability check: {e.response["Error"]["Message"]}'})
            }


        try:
            bookings_for_bike_response = bookings_table.query(
                IndexName='BikeIdStatusIndex',
                KeyConditionExpression=Key('bikeId').eq(bike_id)
            )
            
            existing_active_bookings = [
                b for b in bookings_for_bike_response.get('Items', [])
                if b.get('status') in ['active', 'pending_approval', 'approved']
            ]
            
            for existing_booking in existing_active_bookings:
                existing_start = datetime.fromisoformat(existing_booking['startTime'].replace('Z', '+00:00'))
                existing_end = datetime.fromisoformat(existing_booking['endTime'].replace('Z', '+00:00'))

                if (start_time < existing_end) and (end_time > existing_start):
                    return {
                        'statusCode': 409, # Conflict
                        'headers': {
                            'Access-Control-Allow-Origin': '*',
                            'Content-Type': 'application/json'
                        },
                        'body': json.dumps({'message': 'Bike is already booked or pending approval for the requested time slot.'})
                    }
        except ClientError as e:
            print(f"ERROR: DynamoDB Client Error checking booking overlaps for pre-check: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
            print(traceback.format_exc())
            return {
                'statusCode': 500,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                'body': json.dumps({'message': f'Error during initial booking overlap check: {e.response["Error"]["Message"]}'})
            }

        booking_reference_code = str(uuid.uuid4())
        booking_request_message = {
            'bookingReferenceCode': booking_reference_code,
            'userId': customer_id,
            'bikeId': bike_id,
            'bikeType': bike.get('model'),
            'startTime': start_time_str,
            'endTime': end_time_str,
            'createdAt': datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
        }

        try:
            sqs_client.send_message(
                QueueUrl=sqs_queue_url,
                MessageBody=json.dumps(booking_request_message)
                # REMOVED: MessageDeduplicationId and MessageGroupId for Standard Queue
            )
            print(f"Booking request for {booking_reference_code} sent to SQS queue.")

        except ClientError as e:
            print(f"ERROR: SQS Client Error sending message: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
            print(traceback.format_exc())
            return {
                'statusCode': 500,
                'headers': {
                    'Access-Control-Allow-Origin': '*',
                    'Content-Type': 'application/json'
                },
                'body': json.dumps({'message': f'Error sending booking request to queue: {e.response["Error"]["Message"]}'})
            }

        return {
            'statusCode': 202, # Accepted
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({
                'message': 'Booking request submitted successfully. Processing in background.',
                'bookingReferenceCode': booking_reference_code
            })
        }

    except json.JSONDecodeError:
        return {
            'statusCode': 400,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': 'Invalid JSON in request body'})
        }
    except KeyError as e:
        print(f"ERROR: Missing expected key in event or body: {e}")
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
        print(f"CRITICAL ERROR: Unhandled exception in reserve_booking: {e}")
        print(traceback.format_exc())
        return {
            'statusCode': 500,
            'headers': {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json'
            },
            'body': json.dumps({'message': f'An unexpected error occurred: {str(e)}'})
        }