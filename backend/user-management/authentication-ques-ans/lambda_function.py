import json
import boto3
import os
import hashlib

# DynamoDB table name is passed as environment variable for easy integration
DYNAMODB_TABLE = os.environ.get('DDB_TABLE', 'user_auth_table')
dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table(DYNAMODB_TABLE)

def hash_answer(answer):
    """Hash the answer for secure comparison (case-insensitive, trimmed)."""
    return hashlib.sha256(answer.strip().lower().encode()).hexdigest()

def lambda_handler(event, context):
    """
    Handler for 2nd factor authentication (Q/A).
    Input (event):
    {
        "username": "Het Patel",
        "question": "What is your pet's name?",
        "answer": "Fluffy"
    }
    """
    try:
        # Parse request body
        if 'body' in event:
            body = event['body']
            if isinstance(body, str):
                body = json.loads(body)
        else:
            body = event 

        username = body.get('username')
        question = body.get('question')
        answer = body.get('answer')

        # Validate input
        if not username or not question or not answer:
            return {
                "statusCode": 400,
                "body": json.dumps({"message": "username, question, and answer are required"})
            }

        # Fetch user from DynamoDB
        response = table.get_item(Key={"username": username})
        user = response.get('Item')
        if not user or 'security_questions' not in user:
            return {
                "statusCode": 404,
                "body": json.dumps({"message": "User or security questions not found"})
            }

        # Search for the matching question
        found = False
        for q in user['security_questions']:
            if q['question'].strip().lower() == question.strip().lower():
                found = True
                # Compare hash of provided answer with stored hash
                # For security: store hashed answers in DB (update if storing plain text!)
                # If your DB stores plaintext, just use: if q['answer'].strip().lower() == answer.strip().lower()
                # For now, we'll assume plaintext (update if needed)
                if q['answer'].strip().lower() == answer.strip().lower():
                    return {
                        "statusCode": 200,
                        "body": json.dumps({"message": "Second factor authentication successful"})
                    }
                else:
                    return {
                        "statusCode": 401,
                        "body": json.dumps({"message": "Incorrect answer"})
                    }
        if not found:
            return {
                "statusCode": 404,
                "body": json.dumps({"message": "Security question not found"})
            }

    except Exception as e:
        return {
            "statusCode": 500,
            "body": json.dumps({"message": "Internal server error", "error": str(e)})
        }