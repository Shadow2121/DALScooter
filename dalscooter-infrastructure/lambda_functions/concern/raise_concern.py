import boto3
import random
import os
from datetime import datetime

#DynamoDB to audit
dynamodb = boto3.resource('dynamodb')
#Cognito to get Franchise operatores. 
cognito = boto3.client('cognito-idp')

def lambda_handler(event, context):
    try:
        booking_code = event.get(booking_code)
        concern = event.get(concern)
        # Get all the Franchise users and select one randomly.
        user_pool_id = os.environ("URER_POOL_ID")
        admin_user_group = os.environ("FRANCHISE_USER_GROUP_NAME", "AdminGroup")
        random_franchise_user = get_random_franchise_user(user_pool_id, admin_user_group)
        assigned_to = random_franchise_user['Username']

        #Logging to DynamoDB
        table = dynamodb.Table("CustomerConcerns")
        table.put_item(
            Item={
                'bookingCode' : booking_code,
                'timestamp': datetime.now(),
                'concern' : concern,
                'status' : "OPEN",
                'assigned_to' : assigned_to
            }
        )

        #Send OK response.
        return {
            'statusCode': 200,
            'body': 'Concern submitted successfully'
        }

    except Exception as e:
        print(f"Error occured during lambda execution: ${e}")

def get_random_franchise_user(user_pool_id, group_name):
    users = []
    next_token = None

    while True:
        kwargs = {
            'UserPoolId': user_pool_id,
            'GroupName': group_name,
            'Limit': 60
        }
        if next_token:
            kwargs['NextToken'] = next_token

        response = cognito.list_users_in_group(**kwargs)
        users.extend(response['Users'])

        next_token = response.get('NextToken')
        if not next_token:
            break

    if not users:
        raise Exception("No users found in the group.")
    else:
        return random.choice(users)