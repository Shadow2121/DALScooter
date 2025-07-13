import json
import os
import boto3
from botocore.exceptions import ClientError
from decimal import Decimal # Import Decimal

# Custom JSON encoder to handle Decimal types
class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            # Check if it's an integer or float and convert accordingly
            if obj % 1 == 0:
                return int(obj)
            else:
                return float(obj)
        return json.JSONEncoder.default(self, obj)

def lambda_handler(event, context):
    dynamodb = boto3.resource('dynamodb')
    table_name = os.environ.get('BIKES_TABLE_NAME', 'DALScooter_Bikes') # Ensure this matches your actual table name
    if not table_name:
        return {
            'statusCode': 500,
            'body': json.dumps({'message': 'BIKES_TABLE_NAME environment variable not set'})
        }
    table = dynamodb.Table(table_name)

    try:
        bike_id = event['pathParameters']['bike_id']
        body = json.loads(event.get('body', '{}'))

        if not bike_id:
            return {
                'statusCode': 400,
                'body': json.dumps({'message': 'Missing bikeId in path parameters'})
            }

        update_expression_parts = []
        expression_attribute_values = {}
        expression_attribute_names = {} # Initialize for reserved keywords
        
        # Build update expression for mutable attributes
        if 'model' in body:
            update_expression_parts.append('model = :model')
            expression_attribute_values[':model'] = body['model']
        
        if 'location' in body:
            # Use an alias for 'location' as it's a reserved keyword
            update_expression_parts.append('#loc = :location')
            expression_attribute_values[':location'] = body['location']
            expression_attribute_names['#loc'] = 'location' # Map alias to actual attribute name
            
        if 'status' in body:
            # Use an alias for 'status' as it's also a reserved keyword
            update_expression_parts.append('#stat = :status')
            expression_attribute_values[':status'] = body['status']
            expression_attribute_names['#stat'] = 'status' # Map alias to actual attribute name

        # Handle 'hourly_rental_rate' if it's being updated
        if 'hourly_rental_rate' in body:
            update_expression_parts.append('hourly_rental_rate = :hourly_rental_rate')
            # Convert to Decimal for DynamoDB storage to maintain precision
            expression_attribute_values[':hourly_rental_rate'] = Decimal(str(body['hourly_rental_rate']))
        
        if not update_expression_parts:
            return {
                'statusCode': 400,
                'body': json.dumps({'message': 'No updateable fields provided'})
            }
        
        update_expression = "SET " + ", ".join(update_expression_parts)
        
        response = table.update_item(
            Key={
                'bikeId': bike_id
            },
            UpdateExpression=update_expression,
            ExpressionAttributeValues=expression_attribute_values,
            # Pass ExpressionAttributeNames only if there are reserved keywords
            ExpressionAttributeNames=expression_attribute_names if expression_attribute_names else None,
            ReturnValues="ALL_NEW"
        )

        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json'
            },
            # Use the custom DecimalEncoder here
            'body': json.dumps({
                'message': 'Bike updated successfully',
                'updatedAttributes': response.get('Attributes')
            }, cls=DecimalEncoder)
        }
    except json.JSONDecodeError:
        return {
            'statusCode': 400,
            'body': json.dumps({'message': 'Invalid JSON in request body'})
        }
    except KeyError:
        return {
            'statusCode': 400,
            'body': json.dumps({'message': 'Path parameter bike_id is missing'})
        }
    except ClientError as e:
        if e.response['Error']['Code'] == 'ResourceNotFoundException':
            return {
                'statusCode': 404,
                'body': json.dumps({'message': f'Bike with ID {bike_id} not found.'})
            }
        else:
            print(f"Error updating bike: {e}")
            return {
                'statusCode': 500,
                'body': json.dumps({'message': f'Could not update bike: {str(e)}'})
            }
    except Exception as e:
        print(f"Error updating bike: {e}")
        return {
            'statusCode': 500,
            'body': json.dumps({'message': f'Could not update bike: {str(e)}'})
        }