import json
import boto3
import os
import uuid
from datetime import datetime
from decimal import Decimal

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
            'body': json.dumps({'message': 'Configuration error: Table name not set.'})
        }
    
    feedback_table = dynamodb.Table(feedback_table_name)

    try:
        body = json.loads(event.get('body', '{}'))
        
        customer_id = event['requestContext']['authorizer']['claims']['sub']
        bike_id = body.get('bikeId')
        rating = body.get('rating')
        comment = body.get('comment')

        if not all([bike_id, rating, comment is not None]):
            return {
                'statusCode': 400,
                'body': json.dumps({'message': 'Missing required fields: bikeId, rating, comment'})
            }
        
        if not (1 <= rating <= 5):
            return {
                'statusCode': 400,
                'body': json.dumps({'message': 'Rating must be between 1 and 5.'})
            }

        feedback_id = str(uuid.uuid4())
        timestamp = datetime.utcnow().isoformat(timespec='milliseconds') + 'Z'

        item = {
            'feedbackId': feedback_id,
            'userId': customer_id,
            'bikeId': bike_id,
            'rating': Decimal(str(rating)), # Store rating as Decimal for precision
            'comment': comment,
            'timestamp': timestamp,
            'sentiment': 'PENDING_ANALYSIS' # Placeholder, to be updated by an NLP service later
        }

        feedback_table.put_item(Item=item)

        print(f"Feedback submitted: {feedback_id} by user {customer_id}")

        return {
            'statusCode': 201,
            'headers': {'Content-Type': 'application/json'},
            'body': json.dumps({
                'message': 'Feedback submitted successfully.',
                'feedbackId': feedback_id
            })
        }

    except json.JSONDecodeError:
        return {
            'statusCode': 400,
            'body': json.dumps({'message': 'Invalid JSON in request body'})
        }
    except KeyError as e:
        print(f"KeyError: {e}")
        return {
            'statusCode': 400,
            'body': json.dumps({'message': f'Missing data in request or context: {str(e)}'})
        }
    except Exception as e:
        print(f"ERROR: Unhandled exception in submit_feedback: {e}", exc_info=True)
        return {
            'statusCode': 500,
            'body': json.dumps({'message': f'An unexpected error occurred: {str(e)}'})
        }