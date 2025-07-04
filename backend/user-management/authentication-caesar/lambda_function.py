import json
import boto3
import os
import random
from words import WORDS

# DynamoDB setup
DDB_TABLE = os.environ.get("DDB_TABLE", "user_auth_table")
dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(DDB_TABLE)

# Caesar cipher encryption
def caesar_encrypt(text, shift):
    result = ""
    for char in text:
        if char.isalpha():
            base = ord('A') if char.isupper() else ord('a')
            result += chr((ord(char) - base + shift) % 26 + base)
        else:
            result += char
    return result

def lambda_handler(event, context):
    try:
        # Parse input (API Gateway compatible)
        body = json.loads(event['body']) if 'body' in event else event

        username = body.get("username")
        user_answer = body.get("answer")
        challenge = body.get("challenge")

        if not username:
            return {"statusCode": 400, "body": json.dumps({"message": "Missing username"})}

        # Fetch user Caesar shift key
        response = table.get_item(Key={"username": username})
        user = response.get("Item")
        if not user or "caesar_shift" not in user:
            return {"statusCode": 404, "body": json.dumps({"message": "User or Caesar key not found"})}

        shift = int(user["caesar_shift"])

        # === PHASE 1: Generate Caesar puzzle ===
        if not user_answer and not challenge:
            word = random.choice(WORDS)
            encrypted = caesar_encrypt(word, shift)

            return {
                "statusCode": 200,
                "body": json.dumps({
                    "challenge": encrypted,
                    "message": f"Decrypt this Caesar cipher: '{encrypted}' using your secret key"
                })
            }

        # === PHASE 2: Verify user response ===
        if not user_answer or not challenge:
            return {"statusCode": 400, "body": json.dumps({"message": "Missing challenge or answer"})}

        encrypted_input = caesar_encrypt(user_answer.strip().lower(), shift)

        if encrypted_input == challenge.strip().lower():
            return {
                "statusCode": 200,
                "body": json.dumps({"message": "Caesar cipher verification successful"})
            }
        else:
            return {
                "statusCode": 401,
                "body": json.dumps({"message": "Incorrect answer to Caesar challenge"})
            }

    except Exception as e:
        return {
            "statusCode": 500,
            "body": json.dumps({"message": "Internal server error", "error": str(e)})
        }
