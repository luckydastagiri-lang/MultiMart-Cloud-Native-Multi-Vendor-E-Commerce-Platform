# MultiMart AWS Project Documentation

## Project Overview
MultiMart is a full-stack multi-vendor e-commerce marketplace built with React and Node.js. The application demonstrates user authentication, product catalog management, cart operations, notifications, and admin/vendor workflows.

## AWS Alignment
This project aligns with the internship objective by showcasing:
- Cloud architecture design
- Application deployment on AWS
- Secure configuration and IAM
- Database hosting via Amazon RDS
- Monitoring through Amazon CloudWatch
- Notifications through Amazon SNS
- Containerization using Docker
- CI/CD automation using GitHub Actions

## Architecture Summary
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: JSON file storage for local development; can be mapped to Amazon RDS in AWS deployment
- Containerization: Docker
- CI/CD: GitHub Actions

## Deployment Workflow
1. Build the app locally using npm run build.
2. Build the Docker image with docker build -t multimart .
3. Run the container with docker compose up -d.
4. Deploy the container to AWS EC2 (documented in the advanced flow) or ECS.
5. Connect the app to the required AWS services (S3, CloudWatch, SNS, IAM).

Refer to: `documentation/aws-deployment-plan.md` → **“Advanced AWS Deployment Flow (EC2 + ALB, with optional ECS/Fargate) — AWS CLI”**.

## Security Notes
- Store secrets in environment variables or AWS Secrets Manager.
- Use IAM roles and security groups.
- Restrict public access to sensitive endpoints.

## Future Enhancements
- Integrate Amazon RDS PostgreSQL/MySQL
- Add Lambda-based background jobs
- Add API Gateway and serverless endpoints
- Enable autoscaling and load balancer support
