import json
import boto3
import os
from datetime import datetime, timedelta
from boto3.dynamodb.conditions import Attr # THIS LINE IS CRUCIAL
from decimal import Decimal # THIS LINE IS ALSO CRUCIAL for JSON serialization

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
    print(f"START RequestId: {context.aws_request_id} Version: {context.function_version}")
    print(f"Incoming event: {json.dumps(event)}")

    dynamodb = boto3.resource('dynamodb')
    
    users_table_name = os.environ.get('USERS_TABLE_NAME', 'DALScooterUserAuth')
    bookings_table_name = os.environ.get('BOOKINGS_TABLE_NAME', 'DALScooter_Bookings')
    bikes_table_name = os.environ.get('BIKES_TABLE_NAME', 'DALScooter_Bikes')
    
    if not users_table_name or not bookings_table_name or not bikes_table_name:
        print("ERROR: One or more environment variables for tables not set.")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Configuration error: DynamoDB table names not set.'})
        }

    users_table = dynamodb.Table(users_table_name)
    bookings_table = dynamodb.Table(bookings_table_name)
    bikes_table = dynamodb.Table(bikes_table_name)

    stats = {}

    try:
        # 1. Get Total Users
        print("Fetching total users...")
        users_response = users_table.scan(Select='COUNT')
        stats['totalUsers'] = users_response.get('Count', 0)
        print(f"Total users: {stats['totalUsers']}")

        # 2. Get Total Bikes
        print("Fetching total bikes...")
        bikes_response = bikes_table.scan(Select='COUNT')
        stats['totalBikes'] = bikes_response.get('Count', 0)
        print(f"Total bikes: {stats['totalBikes']}")

        # 3. Get Total Bookings
        print("Fetching total bookings...")
        bookings_response = bookings_table.scan(Select='COUNT')
        stats['totalBookings'] = bookings_response.get('Count', 0)
        print(f"Total bookings: {stats['totalBookings']}")

        # 4. Get count of available bikes
        print("Fetching available bikes count...")
        available_bikes_response = bikes_table.scan(
            FilterExpression=Attr('status').eq('available'),
            Select='COUNT'
        )
        stats['availableBikesCount'] = available_bikes_response.get('Count', 0)
        print(f"Available bikes count: {stats['availableBikesCount']}")

        # 5. Get count of active bookings
        print("Fetching active bookings count...")
        active_bookings_response = bookings_table.scan(
            FilterExpression=Attr('status').eq('active'), # Assuming 'active' status
            Select='COUNT'
        )
        stats['activeBookingsCount'] = active_bookings_response.get('Count', 0)
        print(f"Active bookings count: {stats['activeBookingsCount']}")

        # 6. Get Login Statistics (Placeholder - ideally from a dedicated log or Cognito metrics)
        print("Generating dummy login statistics...")
        login_statistics = []
        today = datetime.utcnow().date()
        for i in range(7): # For the last 7 days
            date = today - timedelta(days=i)
            dummy_logins = (i + 1) * 10 + (i % 3) * 5 # Just some varied numbers for demonstration
            login_statistics.append({
                "date": date.isoformat(),
                "logins": dummy_logins
            })
        login_statistics.reverse() # Sort to show oldest first
        stats['loginStatistics'] = login_statistics
        print(f"Dummy login statistics generated: {stats['loginStatistics']}")


        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json'
            },
            'body': json.dumps({
                'message': 'Admin statistics retrieved successfully',
                'statistics': stats
            }, cls=DecimalEncoder) # Use the custom encoder for output
        }

    except ClientError as e:
        print(f"ERROR: DynamoDB Client Error getting admin stats: {e.response['Error']['Code']} - {e.response['Error']['Message']}")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': f'Error retrieving admin statistics from DynamoDB: {e.response["Error"]["Message"]}'})
        }
    except Exception as e:
        print(f"CRITICAL ERROR: Unhandled exception in get_admin_stats: {e}", exc_info=True)
        return {
            'statusCode': 500,
            'body': json.dumps({'message': f'An unexpected error occurred: {str(e)}'})
        }