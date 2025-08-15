# DalScooter 🛴

**"Ride Smart, Ride Green, Ride DAL"**

DalScooter is a comprehensive electric scooter rental platform built with modern serverless architecture on AWS. The application provides a seamless experience for users to discover, book, and manage electric scooter rentals while offering robust administrative tools for fleet management.

![Architecture Overview](docs/full.png)

## 🚀 Features

### For Customers
- **Browse Available Scooters**: View real-time scooter availability with location and model filters
- **Smart Booking System**: Reserve scooters with automated access code generation
- **Multi-Factor Authentication**: Secure login with Caesar cipher challenge for enhanced security
- **Booking Management**: View booking history, cancel reservations, and track rental status
- **Feedback System**: Submit feedback and ratings for completed rides
- **Concern Reporting**: Report issues related to bookings or scooters
- **Interactive Chatbot**: Get assistance through an integrated chatbot interface

### For Administrators
- **Fleet Management**: Add, update, and monitor scooter inventory
- **Booking Analytics**: Comprehensive dashboard with booking statistics and insights
- **User Management**: Handle user registrations and authentication challenges
- **Feedback Analysis**: View and analyze customer feedback with sentiment analysis
- **Concern Resolution**: Manage and resolve customer concerns
- **Data Export**: Export analytics data to S3 and BigQuery for advanced reporting

![Booking Flow](docs/booking.png)

## 🏗️ Architecture

DalScooter is built using a modern serverless architecture on AWS, ensuring scalability, reliability, and cost-effectiveness:

### Core AWS Services
- **AWS Cognito**: User authentication and authorization with custom MFA
- **AWS Lambda**: Serverless functions for business logic (25+ functions)
- **Amazon DynamoDB**: NoSQL database for scalable data storage
- **Amazon API Gateway**: RESTful API endpoints with authentication
- **Amazon ECS Fargate**: Containerized frontend hosting
- **Amazon S3**: Static asset storage and data exports
- **Amazon SNS/SQS**: Asynchronous messaging and notifications
- **Amazon EventBridge**: Scheduled tasks and event-driven automation
- **Application Load Balancer**: Traffic distribution and SSL termination

### Database Schema
- **DALScooterUserAuth**: User authentication data and security questions
- **DALScooterBikes**: Scooter inventory with location and status tracking
- **DALScooterBookings**: Booking records with comprehensive indexing
- **DALScooterFeedback**: Customer feedback and sentiment analysis
- **DALScooterConcerns**: Issue tracking and resolution management

## 🛠️ Technology Stack

### Frontend
- **React 19.1.0**: Modern UI library with hooks and context
- **Vite 7.0.0**: Fast build tool and development server
- **Tailwind CSS 4.1.11**: Utility-first CSS framework
- **React Router 7.6.3**: Client-side routing
- **AWS Amplify 5.3.0**: AWS service integration
- **Axios 1.11.0**: HTTP client for API communication
- **Recharts 3.1.0**: Data visualization components

### Backend Infrastructure
- **Terraform**: Infrastructure as Code (IaC) for AWS resources
- **Python 3.x**: Lambda functions and business logic
- **Node.js**: Build tools and development environment
- **Docker**: Containerization for frontend deployment
- **Nginx**: Web server for production frontend serving

### Development Tools
- **ESLint**: Code linting and style enforcement
- **PostCSS**: CSS processing and optimization
- **Docker Multi-stage builds**: Optimized container images

## 📋 Prerequisites

Before setting up the project, ensure you have the following installed:

- **Node.js** (v20 or higher)
- **npm** (v8 or higher)
- **Docker** (v20 or higher)
- **Terraform** (v1.0 or higher)
- **AWS CLI** (configured with appropriate credentials)
- **Git** (for version control)

## 🚀 Setup Instructions

### 1. Clone the Repository
```bash
git clone <repository-url>
cd team-2
```

### 2. Infrastructure Deployment

#### Configure AWS Credentials
```bash
aws configure
# Enter your AWS Access Key ID, Secret Access Key, and preferred region
```

#### Deploy Infrastructure
```bash
cd dalscooter-infrastructure

# Initialize Terraform
terraform init

# Review the deployment plan
terraform plan

# Deploy the infrastructure
terraform apply
```

#### Environment Variables
After deployment, note the following outputs:
- Cognito User Pool ID
- Cognito Client ID
- API Gateway URL
- Load Balancer DNS Name

### 3. Frontend Development Setup

#### Local Development
```bash
cd dalscooter-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

#### Production Build
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### 4. Docker Deployment

#### Build and Run Frontend Container
```bash
cd dalscooter-frontend

# Build Docker image
docker build -t dalscooter-frontend .

# Run container (development)
docker run -p 80:80 dalscooter-frontend
```

#### Environment Configuration
Create environment configuration for runtime:
```bash
# The Docker container expects environment variables to be injected at runtime
# Configure the following in your deployment environment:
# - VITE_AWS_REGION
# - VITE_USER_POOL_ID
# - VITE_USER_POOL_WEB_CLIENT_ID
# - VITE_API_BASE_URL
```

### 5. AWS ECS Fargate Deployment

The infrastructure automatically deploys the frontend to AWS ECS Fargate with:
- Auto-scaling capabilities
- Load balancer integration
- Health checks and monitoring
- SSL/TLS termination (when configured)

## 🔧 Configuration

### Frontend Configuration
Update `dalscooter-frontend/src/aws-config.js` with your AWS resources:
```javascript
const awsConfig = {
  region: 'your-aws-region',
  userPoolId: 'your-user-pool-id',
  userPoolWebClientId: 'your-client-id',
  apiGatewayUrl: 'your-api-gateway-url'
};
```

### Infrastructure Configuration
Modify `dalscooter-infrastructure/variables.tf` for custom settings:
```hcl
variable "region" {
  description = "AWS region for all resources"
  type        = string
  default     = "us-east-1"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "dev"
}
```

## 🧪 Testing

### Frontend Testing
```bash
cd dalscooter-frontend

# Run linting
npm run lint

# Run tests (if configured)
npm test
```

### API Testing
Test scripts are available in the `test/` directory:
```bash
# Test Caesar cipher authentication
./test/test_caesar_auth.sh

# Test feedback export functionality
./test/test_export_feedback.sh

# Test DynamoDB operations
./test/testdynamo.sh
```

## 📊 Monitoring and Analytics

### Built-in Analytics
- **Admin Dashboard**: Real-time statistics and metrics
- **Booking Analytics**: Comprehensive booking insights
- **Feedback Analysis**: Automated sentiment analysis
- **Usage Patterns**: User behavior and scooter utilization

### Data Export
- **S3 Integration**: Automated data exports for backup and analysis
- **BigQuery Support**: Data warehouse integration for advanced analytics
- **Scheduled Reports**: EventBridge-triggered data processing

## 🔐 Security Features

- **Multi-Factor Authentication**: Custom Caesar cipher challenge
- **JWT Token Management**: Secure session handling
- **Role-Based Access Control**: Customer and admin role separation
- **API Gateway Authentication**: Cognito-based endpoint protection
- **Input Validation**: Comprehensive data sanitization
- **HTTPS Enforcement**: SSL/TLS encryption in production

## 🚀 Deployment Strategies

### Development Environment
- Local development with hot reload
- Mock AWS services for offline development
- Environment-specific configuration

### Production Environment
- AWS ECS Fargate with auto-scaling
- CloudFront CDN for global distribution
- Multi-AZ deployment for high availability
- Automated backup and disaster recovery

## 📈 Performance Optimization

- **Serverless Architecture**: Pay-per-use scaling
- **DynamoDB On-Demand**: Automatic scaling based on traffic
- **CloudFront CDN**: Global content delivery
- **Container Optimization**: Multi-stage Docker builds
- **Code Splitting**: Optimized frontend bundle sizes

## 🤝 Contributing

We welcome contributions to improve DalScooter! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 API Documentation

The API follows RESTful conventions with the following main endpoints:

### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/signin` - User login
- `POST /auth/verify` - MFA verification

### Bikes
- `GET /bikes/availability` - Get available scooters
- `POST /bikes` - Add new scooter (admin)
- `PUT /bikes/{id}` - Update scooter (admin)

### Bookings
- `POST /bookings/reserve` - Create booking
- `GET /bookings/history` - User booking history
- `PUT /bookings/{id}` - Update booking
- `DELETE /bookings/{id}` - Cancel booking

### Feedback & Concerns
- `POST /feedback` - Submit feedback
- `POST /concerns` - Report concern
- `GET /concerns` - Get concerns (admin)

## 🔗 External Integrations

- **Google BigQuery**: Data warehousing and analytics
- **AWS SES**: Email notifications
- **AWS Comprehend**: Sentiment analysis
- **Third-party Payment**: Ready for payment gateway integration

## 📞 Support

For technical support or questions about DalScooter, please:

1. Check the documentation and troubleshooting guides
2. Search existing issues in the repository
3. Create a new issue with detailed information
4. Contact the development team

## 📄 License

This project is developed as part of an academic coursework. Please refer to your institution's policies regarding code usage and distribution.

## 👥 Contributors

-  Mihir Dilipbhai Patel
-  Het Ghanshyambhai Patel  
- Sakthi Sharan Mahadevan
- Sivarajesh Balamurali

---

*Built with ❤️ for sustainable urban mobility*