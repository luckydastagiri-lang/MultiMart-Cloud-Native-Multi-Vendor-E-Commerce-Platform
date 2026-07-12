# MultiMart – AWS Cloud & DevOps Project

MultiMart is a full-stack multi-vendor marketplace that demonstrates the core concepts of cloud deployment, containerization, CI/CD, and AWS service integration. The app includes customer, vendor, and admin workflows with authentication, CRUD-style product flows, notifications, and a responsive UI.

## Project goals
- Build a real-world web application with authentication and database-backed workflows
- Showcase AWS-aligned architecture and deployment practices
- Containerize the application with Docker
- Automate builds with GitHub Actions
- Prepare technical documentation for internship submission

## Features
- User authentication and role-based access
- Product browsing, cart, and order flows
- Vendor onboarding and admin approvals
- WebSocket-based live notifications
- Responsive React-based interface
- Docker and Kubernetes deployment support

## Tech stack
- Frontend: React, TypeScript, Vite, Tailwind CSS
- Backend: Node.js, Express, WebSocket support
- Deployment: Docker, GitHub Actions, Kubernetes
- Cloud alignment: EC2/ECS, RDS, S3, CloudWatch, SNS, IAM

## Run locally
```bash
npm install
npm run build
npm start
```
The application will be served on port 3000.

## Run with Docker
```bash
docker build -t multimart .
docker compose up -d
```

## AWS deployment alignment
The repository includes deployment assets for:
- Docker containerization
- GitHub Actions CI/CD workflow
- Kubernetes manifests
- AWS deployment planning documentation

## Documentation
- [documentation/AWS_Project_Documentation.md](documentation/AWS_Project_Documentation.md)
- [documentation/aws-deployment-plan.md](documentation/aws-deployment-plan.md)

## Project structure
```text
frontend/        React application
backend/         Express API server
database/        SQL scripts and seed data
docker/          Docker configuration
kubernetes/     Kubernetes deployment manifests
documentation/  AWS and project documentation
```