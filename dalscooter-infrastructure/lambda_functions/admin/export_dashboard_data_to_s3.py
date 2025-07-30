# export_dashboard_data_to_s3.py
# Lambda function to export dashboard data from DynamoDB APIs to multiple CSV files in S3
# Creates separate CSV files for different dashboard metrics that Looker Studio can consume
# Trigger: EventBridge (scheduled export every hour) or API Gateway (manual export)

import os
import boto3
import csv
import io
import json
from decimal import Decimal
from datetime import datetime, timezone
from boto3.dynamodb.conditions import Attr
from botocore.exceptions import ClientError
import traceback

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

    # Initialize AWS clients
    dynamodb = boto3.resource('dynamodb')
    s3_client = boto3.client('s3')
    
    # Get environment variables
    users_table_name = os.environ.get('USERS_TABLE_NAME', 'DALScooterUserAuth')
    bookings_table_name = os.environ.get('BOOKINGS_TABLE_NAME', 'DALScooter_Bookings')
    bikes_table_name = os.environ.get('BIKES_TABLE_NAME', 'DALScooter_Bikes')
    feedback_table_name = os.environ.get('FEEDBACK_TABLE_NAME', 'DALScooterFeedback')
    bucket_name = os.environ.get('FEEDBACK_EXPORT_BUCKET_NAME')
    
    if not all([users_table_name, bookings_table_name, bikes_table_name, feedback_table_name, bucket_name]):
        print("ERROR: One or more required environment variables not set.")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'Configuration error: Required environment variables not set.'})
        }
    
    # Initialize DynamoDB tables
    users_table = dynamodb.Table(users_table_name)
    bookings_table = dynamodb.Table(bookings_table_name)
    bikes_table = dynamodb.Table(bikes_table_name)
    feedback_table = dynamodb.Table(feedback_table_name)
    
    try:
        current_timestamp = datetime.now(timezone.utc).isoformat(timespec='milliseconds').replace('+00:00', 'Z')
        
        # 1. DASHBOARD 1: Total Bikes Analytics
        print("Fetching bikes dashboard data...")
        bikes_data = get_bikes_dashboard_data(bikes_table, current_timestamp)
        upload_csv_to_s3(s3_client, bucket_name, 'bikes_analytics_dashboard.csv', bikes_data)
        
        # 2. DASHBOARD 2: Total Bookings Analytics  
        print("Fetching bookings dashboard data...")
        bookings_data = get_bookings_dashboard_data(bookings_table, current_timestamp)
        upload_csv_to_s3(s3_client, bucket_name, 'bookings_analytics_dashboard.csv', bookings_data)
        
        # 3. DASHBOARD 3: Total Users Analytics
        print("Fetching users dashboard data...")
        users_data = get_users_dashboard_data(users_table, current_timestamp)
        upload_csv_to_s3(s3_client, bucket_name, 'users_analytics_dashboard.csv', users_data)
        
        # 4. DASHBOARD 4: Sentiment Analysis Dashboard
        print("Fetching sentiment analysis dashboard data...")
        sentiment_data = get_sentiment_dashboard_data(feedback_table, current_timestamp)
        upload_csv_to_s3(s3_client, bucket_name, 'sentiment_analytics_dashboard.csv', sentiment_data)
        
        print("All dashboard CSV files exported successfully!")
        
        return {
            'statusCode': 200,
            'body': json.dumps({
                'message': 'Dashboard data exported successfully to S3',
                'files_created': [
                    'bikes_analytics_dashboard.csv',
                    'bookings_analytics_dashboard.csv', 
                    'users_analytics_dashboard.csv',
                    'sentiment_analytics_dashboard.csv'
                ],
                'bucket': bucket_name,
                'timestamp': current_timestamp
            })
        }
        
    except Exception as e:
        print(f"ERROR: Failed to export dashboard data: {e}")
        print(traceback.format_exc())
        return {
            'statusCode': 500,
            'body': json.dumps({'message': f'Failed to export dashboard data: {str(e)}'})
        }

def get_bikes_dashboard_data(bikes_table, timestamp):
    """Get detailed bikes data for dashboard"""
    try:
        # Get total count
        total_response = bikes_table.scan(Select='COUNT')
        total_bikes = total_response.get('Count', 0)
        
        # Get bikes by status
        bike_statuses = ['available', 'in-use', 'pending', 'in-maintenance']
        status_counts = {}
        
        for status in bike_statuses:
            status_response = bikes_table.scan(
                FilterExpression=Attr('status').eq(status),
                Select='COUNT'
            )
            status_counts[status] = status_response.get('Count', 0)
        
        # Create CSV data with multiple rows for better visualization
        csv_data = [
            ['metric', 'value', 'category', 'timestamp'],
            ['Total Bikes', total_bikes, 'overall', timestamp],
            ['Available Bikes', status_counts.get('available', 0), 'status', timestamp],
            ['Bikes In Use', status_counts.get('in-use', 0), 'status', timestamp],
            ['Pending Bikes', status_counts.get('pending', 0), 'status', timestamp],
            ['Bikes in Maintenance', status_counts.get('in-maintenance', 0), 'status', timestamp],
        ]
        
        print(f"Bikes data prepared: Total={total_bikes}, Status breakdown={status_counts}")
        return csv_data
        
    except Exception as e:
        print(f"ERROR: Failed to fetch bikes data: {e}")
        raise

def get_bookings_dashboard_data(bookings_table, timestamp):
    """Get detailed bookings data for dashboard"""
    try:
        # Get total count
        total_response = bookings_table.scan(Select='COUNT')
        total_bookings = total_response.get('Count', 0)
        
        # Get bookings by status
        booking_statuses = ['pending_approval', 'approved', 'active', 'completed', 'cancelled', 'rejected']
        status_counts = {}
        
        for status in booking_statuses:
            status_response = bookings_table.scan(
                FilterExpression=Attr('status').eq(status),
                Select='COUNT'
            )
            status_counts[status] = status_response.get('Count', 0)
        
        # Create CSV data with multiple rows
        csv_data = [
            ['metric', 'value', 'category', 'timestamp'],
            ['Total Bookings', total_bookings, 'overall', timestamp],
            ['Pending Approval', status_counts.get('pending_approval', 0), 'status', timestamp],
            ['Approved Bookings', status_counts.get('approved', 0), 'status', timestamp],
            ['Active Bookings', status_counts.get('active', 0), 'status', timestamp],
            ['Completed Bookings', status_counts.get('completed', 0), 'status', timestamp],
            ['Cancelled Bookings', status_counts.get('cancelled', 0), 'status', timestamp],
            ['Rejected Bookings', status_counts.get('rejected', 0), 'status', timestamp],
        ]
        
        print(f"Bookings data prepared: Total={total_bookings}, Status breakdown={status_counts}")
        return csv_data
        
    except Exception as e:
        print(f"ERROR: Failed to fetch bookings data: {e}")
        raise

def get_users_dashboard_data(users_table, timestamp):
    """Get detailed users data for dashboard"""
    try:
        # Get total count
        total_response = users_table.scan(Select='COUNT')
        total_users = total_response.get('Count', 0)
        
        # For users, we can create additional metrics if needed
        # For now, we'll create a simple structure that can be extended
        csv_data = [
            ['metric', 'value', 'category', 'timestamp'],
            ['Total Users', total_users, 'overall', timestamp],
            ['Active Users', total_users, 'status', timestamp],  # Placeholder - can be enhanced
        ]
        
        print(f"Users data prepared: Total={total_users}")
        return csv_data
        
    except Exception as e:
        print(f"ERROR: Failed to fetch users data: {e}")
        raise

def get_sentiment_dashboard_data(feedback_table, timestamp):
    """Get sentiment analysis data for dashboard from feedback table"""
    try:
        # Get total feedback count
        total_response = feedback_table.scan(Select='COUNT')
        total_feedback = total_response.get('Count', 0)
        
        # Initialize sentiment counters
        positive_count = 0
        negative_count = 0
        neutral_count = 0
        mixed_count = 0
        no_sentiment_count = 0
        
        # Scan through feedback items to count sentiments
        paginator = feedback_table.scan()
        
        if 'Items' in paginator:
            for item in paginator['Items']:
                sentiment = item.get('sentiment', {})
                if isinstance(sentiment, dict) and 'Sentiment' in sentiment:
                    sentiment_value = sentiment['Sentiment'].lower()
                    if sentiment_value == 'positive':
                        positive_count += 1
                    elif sentiment_value == 'negative':
                        negative_count += 1
                    elif sentiment_value == 'neutral':
                        neutral_count += 1
                    elif sentiment_value == 'mixed':
                        mixed_count += 1
                    else:
                        no_sentiment_count += 1
                else:
                    no_sentiment_count += 1
        
        # Calculate averages and percentages
        average_rating = 0
        if total_feedback > 0:
            # Get average rating from feedback
            ratings_sum = 0
            ratings_count = 0
            paginator = feedback_table.scan()
            if 'Items' in paginator:
                for item in paginator['Items']:
                    if 'rating' in item:
                        try:
                            rating = float(item['rating'])
                            ratings_sum += rating
                            ratings_count += 1
                        except (ValueError, TypeError):
                            pass
            
            if ratings_count > 0:
                average_rating = round(ratings_sum / ratings_count, 2)
        
        # Create CSV data for sentiment analysis dashboard
        csv_data = [
            ['metric', 'value', 'category', 'timestamp'],
            ['Total Feedback', total_feedback, 'overall', timestamp],
            ['Positive Sentiment', positive_count, 'sentiment', timestamp],
            ['Negative Sentiment', negative_count, 'sentiment', timestamp],
            ['Neutral Sentiment', neutral_count, 'sentiment', timestamp],
            ['Mixed Sentiment', mixed_count, 'sentiment', timestamp],
            ['No Sentiment Data', no_sentiment_count, 'sentiment', timestamp],
            ['Average Rating', average_rating, 'rating', timestamp],
            ['Positive Percentage', round((positive_count/total_feedback*100) if total_feedback > 0 else 0, 1), 'percentage', timestamp],
            ['Negative Percentage', round((negative_count/total_feedback*100) if total_feedback > 0 else 0, 1), 'percentage', timestamp],
        ]
        
        print(f"Sentiment data prepared: Total={total_feedback}, Positive={positive_count}, Negative={negative_count}, Neutral={neutral_count}, Mixed={mixed_count}, Avg Rating={average_rating}")
        return csv_data
        
    except Exception as e:
        print(f"ERROR: Failed to fetch sentiment data: {e}")
        raise

def upload_csv_to_s3(s3_client, bucket_name, file_name, csv_data):
    """Upload CSV data to S3"""
    try:
        # Create CSV content
        csv_buffer = io.StringIO()
        csv_writer = csv.writer(csv_buffer)
        
        for row in csv_data:
            csv_writer.writerow(row)
        
        csv_content = csv_buffer.getvalue()
        
        # Upload to S3
        s3_client.put_object(
            Bucket=bucket_name,
            Key=file_name,
            Body=csv_content,
            ContentType='text/csv',
            ContentDisposition=f'attachment; filename="{file_name}"'
        )
        
        print(f"Successfully uploaded {file_name} to S3 bucket {bucket_name}")
        
    except Exception as e:
        print(f"ERROR: Failed to upload {file_name} to S3: {e}")
        raise
