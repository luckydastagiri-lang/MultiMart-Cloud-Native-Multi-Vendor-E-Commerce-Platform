# TODO - Advanced AWS Deployment Flow

- [ ] Inspect remaining CI/CD and Docker/EKS assets (if any) to align with the advanced flow.
- [x] Create an advanced AWS CLI deployment section (EC2 + optional ECS/EKS path) in documentation/aws-deployment-plan.md.
- [x] Ensure the advanced flow matches the app’s runtime env vars (PORT, SMTP_*, GEMINI_API_KEY, optional MONGO_URI) and storage model.
- [x] Add a short cross-reference in documentation/AWS_Project_Documentation.md to the new advanced flow section/file.
- [x] Consistency check: service ports, ALB listener/target group, health check route (/health), and container port (3000).



