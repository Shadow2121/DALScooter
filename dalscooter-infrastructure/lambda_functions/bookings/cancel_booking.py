import json
import boto3
import os
from botocore.exceptions import ClientError
from datetime import datetime, timedelta, timezone
import traceback

def lambda_handler(event, context):
    print(f"START RequestId: {context.aws_request_id}")
    print(f"Incoming event (full): {json.dumps(event)}")

    dynamodb = boto3.resource('dynamodb')
    bookings_table_name = os.environ.get('BOOKINGS_TABLE_NAME', 'DALScooter_Bookings')
    bikes_table_name = os.environ.get('BIKES_TABLE_NAME', 'DALScooter_Bikes')

    if not bookings_table_name or not bikes_table_name:
        print("ERROR: Environment variables for tables not set.")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Configuration error: Table names not set.'})
        }
    
    bookings_table = dynamodb.Table(bookings_table_name)
    bikes_table = dynamodb.Table(bikes_table_name)

    try:
        path_parameters = event.get('pathParameters', {})
        print(f"path_parameters: {path_parameters} (Type: {type(path_parameters)})")

        # CORRECTED: Extract 'booking_reference_code' as it's the actual key from API Gateway
        booking_id = path_parameters.get('booking_reference_code')
        print(f"Extracted booking_id (from booking_reference_code): {booking_id}")

        customer_id = None
        if 'requestContext' in event and 'authorizer' in event['requestContext'] and \
           'claims' in event['requestContext']['authorizer'] and \
           'sub' in event['requestContext']['authorizer']['claims']:
            customer_id = event['requestContext']['authorizer']['claims']['sub']
        
        if not customer_id:
            print("ERROR: User ID (sub) not found in Cognito claims.")
            return {
                'statusCode': 401,
                'body': json.dumps({'message': 'Unauthorized: User ID not found in token.'})
            }

        if not booking_id:
            print("ERROR: booking_id is missing from path parameters.")
            return {
                'statusCode': 400,
                'body': json.dumps({'message': 'Missing booking_id in path parameters'})
            }

        try:
            response = bookings_table.get_item(Key={'bookingReferenceCode': booking_id})
            booking = response.get('Item')

            if not booking:
                return {
                    'statusCode': 404,
                    'body': json.dumps({'message': 'Booking not found'})
                }
            
            if booking.get('userId') != customer_id:
                return {
                    'statusCode': 403,
                    'body': json.dumps({'message': 'Access denied: You do not own this booking.'})
                }

            current_status = booking.get('status')
            if current_status not in ['pending_approval', 'approved']:
                return {
                    'statusCode': 409,
                    'body': json.dumps({'message': f'Booking cannot be cancelled in {current_status} status.'})
                }
            
            start_time = datetime.fromisoformat(booking['startTime'].replace('Z', '+00:00'))
            current_utc_time = datetime.now(timezone.utc)
            if start_time < current_utc_time + timedelta(hours=1):
                return {
                    'statusCode': 409,
                    'body': json.dumps({'message': 'Cannot cancel booking within 1 hour of start time.'})
                }

            bookings_table.update_item(
                Key={'bookingReferenceCode': booking_id},
                UpdateExpression="SET #s = :status, cancelledAt = :timestamp",
                ExpressionAttributeNames={"#s": "status"},
                ExpressionAttributeValues={
                    ":status": "cancelled",
                    ":timestamp": datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
                }
            )

            bike_id_from_booking = booking.get('bikeId')
            if bike_id_from_booking:
                bikes_table.update_item(
                    Key={'bikeId': bike_id_from_booking},
                    UpdateExpression="SET #s = :status",
                    ExpressionAttributeNames={"#s": "status"},
                    ExpressionAttributeValues={":status": "available"}
                )

            print(f"Booking {booking_id} cancelled by user {customer_id}")

            return {
                'statusCode': 200,
                'headers': {'Content-Type': 'application/json'},
                'body': json.dumps({'message': 'Booking cancelled successfully.'})
            }
        except ClientError as e:
            print(f"ERROR: DynamoDB Client Error cancelling booking: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
            print(traceback.format_exc())
            return {
                'statusCode': 500,
                'body': json.dumps({'message': f'Error cancelling booking: {e.response["Error"]["Message"]}'})
            }
        except Exception as e:
            print(f"ERROR: Unhandled exception in cancel_booking (inner try): {e}")
            print(traceback.format_exc())
            return {
                'statusCode': 500,
                'body': json.dumps({'message': f'An unexpected error occurred: {str(e)}'})
            }

    except KeyError as e:
        print(f"ERROR: Missing expected key in event or context (outer block): {e}")
        print(traceback.format_exc())
        return {
            'statusCode': 400,
            'body': json.dumps({'message': f'Missing data in request or context: {str(e)}'})
        }
    except Exception as e:
        print(f"CRITICAL ERROR: Unhandled exception in cancel_booking (outer block): {e}")
        print(traceback.format_exc())
        return {
            'statusCode': 500,
            'body': json.dumps({'message': f'An unexpected error occurred: {str(e)}'})
        }