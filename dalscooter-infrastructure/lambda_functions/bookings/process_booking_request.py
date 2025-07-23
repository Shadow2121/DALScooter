import json
import boto3
import os
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from boto3.dynamodb.conditions import Key, Attr
from botocore.exceptions import ClientError
import traceback
import random

# Custom JSON encoder to handle Decimal types
class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            if obj % 1 == 0:
                return int(obj)
            else:
                return float(obj)
        return json.JSONEncoder.default(self, obj)

def generate_access_code():
    """Generates a simple 6-digit numeric access code."""
    return str(random.randint(100000, 999999))

def lambda_handler(event, context):
    print(f"START RequestId: {context.aws_request_id}")
    print(f"Incoming SQS event: {json.dumps(event)}")

    dynamodb = boto3.resource('dynamodb')
    events_client = boto3.client('events') # Initialize EventBridge client

    bookings_table_name = os.environ.get('BOOKINGS_TABLE_NAME', 'DALScooter_Bookings')
    bikes_table_name = os.environ.get('BIKES_TABLE_NAME', 'DALScooter_Bikes')
    # New environment variable for the ARN of the Lambda that handles scheduled status updates
    scheduled_status_update_lambda_arn = os.environ.get('SCHEDULED_STATUS_UPDATE_LAMBDA_ARN')

    if not bookings_table_name or not bikes_table_name or not scheduled_status_update_lambda_arn:
        print("ERROR: Environment variables for tables or scheduled status update Lambda ARN not set.")
        raise ValueError('Configuration error: DynamoDB table names or scheduled status update Lambda ARN not set.')

    bookings_table = dynamodb.Table(bookings_table_name)
    bikes_table = dynamodb.Table(bikes_table_name)

    for record in event['Records']:
        try:
            message_body = json.loads(record['body'])
            booking_ref_code = message_body.get('bookingReferenceCode')
            user_id = message_body.get('userId')
            bike_id = message_body.get('bikeId')
            bike_type = message_body.get('bikeType')
            start_time_str = message_body.get('startTime')
            end_time_str = message_body.get('endTime')
            created_at_str = message_body.get('createdAt')

            print(f"Processing booking request: {booking_ref_code} for bike {bike_id} by user {user_id}")

            if not all([booking_ref_code, user_id, bike_id, start_time_str, end_time_str, bike_type, created_at_str]):
                print(f"WARNING: Missing critical data in SQS message for booking {booking_ref_code}. Skipping record.")
                continue

            start_time = datetime.fromisoformat(start_time_str.replace('Z', '+00:00'))
            end_time = datetime.fromisoformat(end_time_str.replace('Z', '+00:00'))
            current_utc_time = datetime.now(timezone.utc)

            # --- Initial Checks (same as before) ---
            bike_response = bikes_table.get_item(Key={'bikeId': bike_id})
            bike = bike_response.get('Item')

            if not bike or bike.get('status') != 'available':
                print(f"Bike {bike_id} is not available (current status: {bike.get('status') if bike else 'not found'}). Rejecting booking {booking_ref_code}.")
                rejected_booking_item = {
                    'bookingReferenceCode': booking_ref_code,
                    'userId': user_id,
                    'bikeId': bike_id,
                    'bikeType': bike_type,
                    'startTime': start_time_str,
                    'endTime': end_time_str,
                    'status': 'rejected',
                    'createdAt': created_at_str,
                    'rejectedAt': current_utc_time.isoformat(timespec='milliseconds').replace('+00:00', 'Z')
                }
                bookings_table.put_item(Item=rejected_booking_item)
                continue

            bookings_for_bike_response = bookings_table.query(
                IndexName='BikeIdStatusIndex',
                KeyConditionExpression=Key('bikeId').eq(bike_id)
            )
            
            existing_active_bookings = [
                b for b in bookings_for_bike_response.get('Items', [])
                if b.get('status') in ['active', 'pending_approval', 'approved']
            ]
            
            overlap_found = False
            for existing_booking in existing_active_bookings:
                if existing_booking.get('bookingReferenceCode') == booking_ref_code:
                    continue

                existing_start = datetime.fromisoformat(existing_booking['startTime'].replace('Z', '+00:00'))
                existing_end = datetime.fromisoformat(existing_booking['endTime'].replace('Z', '+00:00'))

                if (start_time < existing_end) and (end_time > existing_start):
                    overlap_found = True
                    break
            
            if overlap_found:
                print(f"Overlap detected for bike {bike_id} and booking {booking_ref_code}. Rejecting booking.")
                rejected_booking_item = {
                    'bookingReferenceCode': booking_ref_code,
                    'userId': user_id,
                    'bikeId': bike_id,
                    'bikeType': bike_type,
                    'startTime': start_time_str,
                    'endTime': end_time_str,
                    'status': 'rejected',
                    'createdAt': created_at_str,
                    'rejectedAt': current_utc_time.isoformat(timespec='milliseconds').replace('+00:00', 'Z')
                }
                bookings_table.put_item(Item=rejected_booking_item)
                continue

            # --- If all checks pass, approve the booking and schedule status changes ---
            access_code = generate_access_code()
            
            # Create the booking record with 'approved' status
            approved_booking_item = {
                'bookingReferenceCode': booking_ref_code,
                'userId': user_id,
                'bikeId': bike_id,
                'bikeType': bike_type,
                'startTime': start_time_str,
                'endTime': end_time_str,
                'status': 'approved', # Initial status for an approved booking
                'accessCode': access_code,
                'createdAt': created_at_str,
                'approvedAt': current_utc_time.isoformat(timespec='milliseconds').replace('+00:00', 'Z')
            }
            bookings_table.put_item(Item=approved_booking_item)
            print(f"Booking {booking_ref_code} created with status 'approved'. Access Code: {access_code}")

            # --- Schedule EventBridge rules for bike status changes ---
            # Rule 1: Set bike to 'in-use' at booking start time
            start_rule_name = f"dals-booking-start-{booking_ref_code}"
            start_payload = {
                "bikeId": bike_id,
                "bookingReferenceCode": booking_ref_code,
                "newBikeStatus": "in-use",
                "newBookingStatus": "active",
                "action": "start_booking"
            }
            try:
                events_client.put_rule(
                    Name=start_rule_name,
                    ScheduleExpression=f"at({start_time.strftime('%Y-%m-%dT%H:%M:%S')})", # Format for 'at' schedule
                    State='ENABLED'
                )
                events_client.put_targets(
                    Rule=start_rule_name,
                    Targets=[
                        {
                            'Id': '1',
                            'Arn': scheduled_status_update_lambda_arn,
                            'Input': json.dumps(start_payload)
                        }
                    ]
                )
                print(f"Scheduled EventBridge rule '{start_rule_name}' for booking start time.")
            except ClientError as e:
                print(f"ERROR: EventBridge Client Error scheduling start rule: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
                print(traceback.format_exc())
                # This is a non-critical error for the booking creation itself, but log it.

            # Rule 2: Set bike to 'available' and booking to 'completed' at booking end time
            end_rule_name = f"dals-booking-end-{booking_ref_code}"
            end_payload = {
                "bikeId": bike_id,
                "bookingReferenceCode": booking_ref_code,
                "newBikeStatus": "available",
                "newBookingStatus": "completed",
                "action": "end_booking",
                "cleanupRules": [start_rule_name, end_rule_name] # Pass rules to cleanup
            }
            try:
                events_client.put_rule(
                    Name=end_rule_name,
                    ScheduleExpression=f"at({end_time.strftime('%Y-%m-%dT%H:%M:%S')})", # Format for 'at' schedule
                    State='ENABLED'
                )
                events_client.put_targets(
                    Rule=end_rule_name,
                    Targets=[
                        {
                            'Id': '1',
                            'Arn': scheduled_status_update_lambda_arn,
                            'Input': json.dumps(end_payload)
                        }
                    ]
                )
                print(f"Scheduled EventBridge rule '{end_rule_name}' for booking end time.")
            except ClientError as e:
                print(f"ERROR: EventBridge Client Error scheduling end rule: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
                print(traceback.format_exc())
                # This is a non-critical error for the booking creation itself, but log it.


        except json.JSONDecodeError:
            print(f"ERROR: Invalid JSON in SQS message body for record ID: {record.get('messageId')}. Skipping record.")
            print(traceback.format_exc())
        except ClientError as e:
            print(f"ERROR: DynamoDB/EventBridge Client Error during booking processing for {booking_ref_code}: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
            print(traceback.format_exc())
            raise
        except Exception as e:
            print(f"CRITICAL ERROR: Unhandled exception processing SQS record for {booking_ref_code}: {e}")
            print(traceback.format_exc())
            raise

    print(f"END RequestId: {context.aws_request_id}")
    return {
        'statusCode': 200,
        'body': json.dumps('SQS messages processed successfully or will be retried.')
    }