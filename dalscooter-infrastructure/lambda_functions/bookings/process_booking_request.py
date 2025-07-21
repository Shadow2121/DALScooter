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
    bookings_table_name = os.environ.get('BOOKINGS_TABLE_NAME', 'DALScooter_Bookings')
    bikes_table_name = os.environ.get('BIKES_TABLE_NAME', 'DALScooter_Bikes')

    if not bookings_table_name or not bikes_table_name:
        print("ERROR: Environment variables for tables not set.")
        raise ValueError('Configuration error: DynamoDB table names not set.')

    bookings_table = dynamodb.Table(bookings_table_name)
    bikes_table = dynamodb.Table(bikes_table_name)

    for record in event['Records']:
        try:
            message_body = json.loads(record['body'])
            booking_ref_code = message_body.get('bookingReferenceCode')
            user_id = message_body.get('userId') # This is the crucial field
            bike_id = message_body.get('bikeId')
            bike_type = message_body.get('bikeType') # Get bikeType from message
            start_time_str = message_body.get('startTime')
            end_time_str = message_body.get('endTime')
            created_at_str = message_body.get('createdAt') # Original creation timestamp

            print(f"Processing booking request: {booking_ref_code} for bike {bike_id} by user {user_id}")

            if not all([booking_ref_code, user_id, bike_id, start_time_str, end_time_str, bike_type, created_at_str]):
                print(f"WARNING: Missing critical data in SQS message for booking {booking_ref_code}. Skipping record.")
                continue

            start_time = datetime.fromisoformat(start_time_str.replace('Z', '+00:00'))
            end_time = datetime.fromisoformat(end_time_str.replace('Z', '+00:00'))
            current_utc_time = datetime.now(timezone.utc)

            # --- Initial Checks ---
            bike_response = bikes_table.get_item(Key={'bikeId': bike_id})
            bike = bike_response.get('Item')

            if not bike or bike.get('status') != 'available':
                print(f"Bike {bike_id} is not available (current status: {bike.get('status') if bike else 'not found'}). Rejecting booking {booking_ref_code}.")
                # Create rejected booking record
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
                # We need to check if this is the *same* booking being retried.
                # If so, we don't treat it as an overlap with itself.
                if existing_booking.get('bookingReferenceCode') == booking_ref_code:
                    continue

                existing_start = datetime.fromisoformat(existing_booking['startTime'].replace('Z', '+00:00'))
                existing_end = datetime.fromisoformat(existing_booking['endTime'].replace('Z', '+00:00'))

                if (start_time < existing_end) and (end_time > existing_start):
                    overlap_found = True
                    break
            
            if overlap_found:
                print(f"Overlap detected for bike {bike_id} and booking {booking_ref_code}. Rejecting booking.")
                # Create rejected booking record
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

            # --- If all checks pass, create the APPROVED booking and update bike status ---
            access_code = generate_access_code()
            
            approved_booking_item = {
                'bookingReferenceCode': booking_ref_code,
                'userId': user_id, # THIS IS NOW INCLUDED
                'bikeId': bike_id,
                'bikeType': bike_type,
                'startTime': start_time_str,
                'endTime': end_time_str,
                'status': 'approved', # Directly set to approved
                'accessCode': access_code,
                'createdAt': created_at_str,
                'approvedAt': current_utc_time.isoformat(timespec='milliseconds').replace('+00:00', 'Z')
            }
            bookings_table.put_item(Item=approved_booking_item) # Use put_item to create the record

            bikes_table.update_item(
                Key={'bikeId': bike_id},
                UpdateExpression="SET #s = :status",
                ExpressionAttributeNames={"#s": "status"},
                ExpressionAttributeValues={":status": "in-use"} # Bike is now actively booked
            )

            print(f"Booking {booking_ref_code} approved. Bike {bike_id} status updated to 'in-use'. Access Code: {access_code}")

        except json.JSONDecodeError:
            print(f"ERROR: Invalid JSON in SQS message body for record ID: {record.get('messageId')}. Skipping record.")
            print(traceback.format_exc())
            # Let Lambda runtime handle retry for this message
        except ClientError as e:
            print(f"ERROR: DynamoDB Client Error during booking processing for {booking_ref_code}: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
            print(traceback.format_exc())
            raise # Re-raise to signal SQS to retry this message
        except Exception as e:
            print(f"CRITICAL ERROR: Unhandled exception processing SQS record for {booking_ref_code}: {e}")
            print(traceback.format_exc())
            raise # Re-raise for retry

    print(f"END RequestId: {context.aws_request_id}")
    return {
        'statusCode': 200,
        'body': json.dumps('SQS messages processed successfully or will be retried.')
    }