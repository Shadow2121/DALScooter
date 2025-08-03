# DALScooter Environment Variable Injection Deployment Guide

This guide explains how to deploy the DALScooter frontend with automated environment variable injection using Terraform and AWS Fargate.

## 🎯 Overview

The new deployment system eliminates the need to manually update frontend configuration after Terraform provisioning. Environment variables are now injected at runtime when the ECS container starts, making the deployment process fully automated and supporting multiple environments with the same Docker image.

## 🔄 New Deployment Flow

### 1. Infrastructure Provisioning
```bash
cd dalscooter-infrastructure
terraform apply
```

This provisions all AWS resources and automatically configures the ECS task definition with the correct environment variables.

### 2. Frontend Docker Build & Push
```bash
cd dalscooter-frontend

# Build the generic Docker image (no hardcoded values)
docker build -t dalscooter-frontend .

# Tag and push to ECR (replace with your actual ECR URI)
docker tag dalscooter-frontend:latest YOUR_ECR_REPOSITORY_URL:latest
docker push YOUR_ECR_REPOSITORY_URL:latest
```

### 3. Automatic ECS Deployment
ECS will automatically detect the new image and deploy it with the environment variables provided by Terraform.

## 🏗️ Architecture Changes

### Frontend Changes
- **`src/aws-config.js`**: Now reads from `window.env` or Vite environment variables
- **`src/services/api.js`**: Uses dynamic API Gateway URL from configuration
- **`index.html`**: Loads `/env-config.js` for runtime configuration
- **`docker-entrypoint.sh`**: Injects environment variables at container startup
- **`Dockerfile`**: Uses custom entrypoint for runtime injection

### Infrastructure Changes
- **Fargate module**: Now accepts environment variable parameters
- **Main Terraform**: Passes values from Cognito and API Gateway outputs to Fargate
- **ECS Task Definition**: Includes environment variables in container configuration

## 📁 File Structure
```
dalscooter-frontend/
├── docker-entrypoint.sh          # Runtime env injection script
├── Dockerfile                     # Updated with entrypoint
├── .env.development              # Local development variables
├── .env.example                  # Template for environment variables
├── src/
│   ├── aws-config.js            # Dynamic configuration loading
│   └── services/api.js          # Dynamic API Gateway URL
└── index.html                   # Loads runtime config script

dalscooter-infrastructure/
├── main.tf                      # Updated to pass env vars to Fargate
└── modules/aws-fargate-frontend/
    ├── main.tf                  # Updated with environment variables
    └── variables.tf             # Added new environment variable parameters
```

## 🔧 Environment Variables

The following environment variables are automatically injected at runtime:

| Variable | Source | Description |
|----------|---------|-------------|
| `AWS_REGION` | Terraform variable | AWS region (defaults to us-east-1) |
| `COGNITO_USER_POOL_ID` | `module.cognito.user_pool_id` | Cognito User Pool ID |
| `COGNITO_CLIENT_ID` | `module.cognito.client_id` | Cognito User Pool Client ID |
| `API_GATEWAY_URL` | `module.api_gateway.api_gateway_invoke_url` | API Gateway invoke URL |

## 🚀 Local Development

For local development, create a `.env.development` file:

```bash
cp .env.example .env.development
# Edit .env.development with your actual values
```

Get the correct values after running Terraform:
```bash
cd dalscooter-infrastructure
terraform output user_pool_id
terraform output client_id  
terraform output api_gateway_invoke_url
```

## 🔍 Troubleshooting

### Container Logs
Check the ECS task logs to see environment variable injection:
```bash
aws logs tail /ecs/dalscooter-frontend-frontend --follow
```

### Environment Variable Validation
The entrypoint script validates that required environment variables are set and logs warnings for missing values.

### Frontend Console
The runtime configuration is logged to the browser console. Check the developer tools for:
```javascript
console.log("🔧 Runtime environment configuration loaded:", window.env);
```

## 🎁 Benefits

1. **Automated Deployment**: No manual configuration updates needed
2. **Environment Agnostic**: Same Docker image works for dev, staging, and production
3. **Faster Deployments**: Only rebuild when frontend code changes, not configuration
4. **Better Security**: No hardcoded values in source code or Docker images
5. **Simplified CI/CD**: Single deployment pipeline for all environments

## 📝 Next Steps

1. Run `terraform apply` to update the infrastructure
2. Build and push the new Docker image
3. The ECS service will automatically restart with the new configuration
4. Access your application via the ALB URL (no changes needed)

Your frontend will now automatically receive the correct configuration values at runtime! 🎉