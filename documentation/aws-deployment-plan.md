# AWS deployment plan for MultiMart

## Objective
This project is designed as a cloud-ready full-stack marketplace app that demonstrates the AWS services covered during the internship.

## Recommended AWS architecture
- Amazon EC2 or ECS/Fargate for hosting the Node.js application
- Amazon RDS for PostgreSQL/MySQL persistence
- Amazon S3 for product assets and deployment artifacts
- Amazon CloudWatch for logs and monitoring
- Amazon SNS for notifications and alerts
- Application Load Balancer for high availability
- IAM roles for secure access control

## Suggested implementation steps
1. Create an EC2 instance or ECS service for the app container.
2. Configure environment variables for SMTP, Gemini, and database connection.
3. Provision an RDS instance and update the application configuration.
4. Upload static assets and screenshots to S3.
5. Use CloudWatch alarms and SNS topics for alerts.
6. Deploy behind an Application Load Balancer if scaling is required.

## Advanced AWS Deployment Flow (EC2 + ALB, with optional ECS/Fargate) — AWS CLI

This section is intended to be copy/paste-friendly for student projects.

### 0) Assumptions & naming
- Region: replace `<region>`.
- App image: we’ll use Docker + ECS/ECR option later; for EC2 we’ll run the container directly (pull from Docker Hub or ECR).
- Container port: **3000**.
- Health check route: **GET /health** (returns `{ "status": "ok" }`).
- Environment variables expected by the backend (from `backend/server/config.ts`):
  - `PORT` (default 3000)
  - `BIND_ADDRESS` (default `0.0.0.0`)
  - `NODE_ENV` (default `development`)
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
  - `GEMINI_API_KEY` (required at runtime for `/api/ai/pricing-analysis`)
  - `MONGO_URI` (optional; if missing, app falls back to local `backend/data.json`)

### 1) AWS prerequisites
- Install AWS CLI v2 and configure credentials:
```bash
aws configure
aws --version
```
- Export a few variables:
```bash
export AWS_REGION="<region>"
export APP_NAME="multimart"
export VPC_ID="<vpc-id>"            # either create a new VPC or use the default VPC
export PUBLIC_SUBNET_1="<subnet-1>"
export PUBLIC_SUBNET_2="<subnet-2>"
export PRIVATE_SUBNET_1="<subnet-priv-1>"
export PRIVATE_SUBNET_2="<subnet-priv-2>"
export KEY_PAIR_NAME="<keypair-name>"   # only needed if you want SSH access to EC2
export ACM_CERT_ARN=""                   # optional: if you want HTTPS; keep empty for HTTP-only
```

### 2) IAM role (for EC2) + least-privilege policies
EC2 will need (a) CloudWatch logs permissions and (b) optional S3 bucket access for assets.

Create an IAM role assume policy:
```bash
cat > trust-ec2.json <<'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {"Service": "ec2.amazonaws.com"},
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF
```

Create the role:
```bash
aws iam create-role \
  --role-name "${APP_NAME}-ec2-role" \
  --assume-role-policy-document file://trust-ec2.json
```

Attach CloudWatch Logs policy (managed policy):
```bash
aws iam attach-role-policy \
  --role-name "${APP_NAME}-ec2-role" \
  --policy-arn arn:aws:iam::aws:policy/CloudWatchAgentServerPolicy
```

(Recommended) If you will upload/read files from S3, add an inline policy. Example bucket name:
```bash
export BUCKET_NAME="${APP_NAME}-assets-<account>"

cat > s3-policy.json <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": ["arn:aws:s3:::${BUCKET_NAME}"]
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject"],
      "Resource": ["arn:aws:s3:::${BUCKET_NAME}/*"]
    }
  ]
}
EOF

aws iam put-role-policy \
  --role-name "${APP_NAME}-ec2-role" \
  --policy-name "${APP_NAME}-s3-access" \
  --policy-document file://s3-policy.json
```

Create instance profile:
```bash
aws iam create-instance-profile --instance-profile-name "${APP_NAME}-ec2-profile"
aws iam add-role-to-instance-profile \
  --instance-profile-name "${APP_NAME}-ec2-profile" \
  --role-name "${APP_NAME}-ec2-role"
```

### 3) S3 bucket (assets + deployment artifacts)
Create the bucket:
```bash
aws s3api create-bucket \
  --bucket "${BUCKET_NAME}" \
  --region "${AWS_REGION}" \
  --create-bucket-configuration LocationConstraint="${AWS_REGION}"
```
(Optional) Block public access:
```bash
aws s3api put-public-access-block \
  --bucket "${BUCKET_NAME}" \
  --public-access-block-configuration "BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true"
```

### 4) Security groups (ALB + EC2)
Create ALB security group allowing inbound 80/443.
```bash
aws ec2 create-security-group \
  --group-name "${APP_NAME}-alb-sg" \
  --description "ALB SG for MultiMart" \
  --vpc-id "${VPC_ID}"

export ALB_SG_ID="<alb-sg-id>"

# Inbound HTTP
aws ec2 authorize-security-group-ingress \
  --group-id "${ALB_SG_ID}" \
  --protocol tcp --port 80 --cidr 0.0.0.0/0
```

Create EC2 security group allowing inbound from ALB SG to port 3000.
```bash
aws ec2 create-security-group \
  --group-name "${APP_NAME}-ec2-sg" \
  --description "EC2 SG for MultiMart" \
  --vpc-id "${VPC_ID}"

export EC2_SG_ID="<ec2-sg-id>"

aws ec2 authorize-security-group-ingress \
  --group-id "${EC2_SG_ID}" \
  --protocol tcp --port 3000 \
  --source-group "${ALB_SG_ID}"
```

### 5) CloudWatch Logs (log group)
```bash
export LOG_GROUP_NAME="/ec2/${APP_NAME}"
aws logs create-log-group --log-group-name "${LOG_GROUP_NAME}" || true
```

### 6) SNS topic (alerts)
Create topic:
```bash
export SNS_TOPIC_ARN="$(aws sns create-topic --name "${APP_NAME}-alerts" --query 'TopicArn' --output text)"
```
(Optionally subscribe an email):
```bash
# aws sns subscribe --topic-arn "${SNS_TOPIC_ARN}" --protocol email --notification-endpoint "you@example.com"
```

### 7) Application Load Balancer + Target Group + Listener
Create target group (instance targets):
```bash
export TARGET_GROUP_ARN="$(aws elbv2 create-target-group \
  --name "${APP_NAME}-tg" \
  --protocol HTTP --port 3000 \
  --vpc-id "${VPC_ID}" \
  --target-type instance \
  --health-check-protocol HTTP \
  --health-check-port "3000" \
  --health-check-path "/health" \
  --health-check-interval-seconds 20 \
  --healthy-threshold-count 2 \
  --unhealthy-threshold-count 3 \
  --matcher HttpCode=200 \
  --query 'TargetGroups[0].TargetGroupArn' --output text)"
```

Create ALB:
```bash
export ALB_ARN="$(aws elbv2 create-load-balancer \
  --name "${APP_NAME}-alb" \
  --subnets "${PUBLIC_SUBNET_1}" "${PUBLIC_SUBNET_2}" \
  --security-groups "${ALB_SG_ID}" \
  --scheme internet-facing \
  --type application \
  --ip-address-type ipv4 \
  --query 'LoadBalancers[0].LoadBalancerArn' --output text)"
```

Create listener (HTTP 80 -> target group):
```bash
aws elbv2 create-listener \
  --load-balancer-arn "${ALB_ARN}" \
  --protocol HTTP --port 80 \
  --default-actions Type=forward,TargetGroupArn="${TARGET_GROUP_ARN}"
```

Fetch ALB DNS:
```bash
aws elbv2 describe-load-balancers --load-balancer-arns "${ALB_ARN}" \
  --query 'LoadBalancers[0].DNSName' --output text
```

### 8) EC2 Launch Template + Auto Scaling Group
AMI lookup (Amazon Linux 2023 recommended):
```bash
export AMI_ID="$(aws ec2 describe-images \
  --owners amazon \
  --filters 'Name=name,Values=al2023-ami-*-kernel-*-x86_64' \
  --query 'Images | sort_by(@, &CreationDate)[-1].ImageId' --output text)"
```

Create a user-data script to pull/run the container and export env vars.
You MUST set sensitive values (SMTP_PASS, etc.) via SSM Parameter Store in production. For documentation only, placeholders are used here.
```bash
cat > user-data.sh <<'EOF'
#!/bin/bash
set -eux

# Install Docker
if ! command -v docker >/dev/null 2>&1; then
  dnf update -y
  dnf install -y docker
fi
systemctl enable docker
systemctl start docker

# Optional: login to ECR if using a private registry
# aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com

export NODE_ENV=production
export PORT=3000
export BIND_ADDRESS=0.0.0.0

# Required for Gemini endpoint
export GEMINI_API_KEY="<set-real-key-or-use-SSM>"

# SMTP config for email notifications
export SMTP_HOST="<smtp-host>"
export SMTP_PORT="587"
export SMTP_USER="<smtp-user>"
export SMTP_PASS="<smtp-pass>"
export SMTP_FROM="MultiMart <noreply@multimart.com>"

# Optional DB integration
# export MONGO_URI="<mongo-connection-string>"

docker rm -f multimart-app || true

# Pull/run image
# Use either Docker Hub image or an ECR image you push during CI/CD.
# Example placeholder:
IMAGE="<your-image-ref>"

docker pull "$IMAGE"

docker run -d --restart unless-stopped \
  -p 3000:3000 \
  -e NODE_ENV="$NODE_ENV" \
  -e PORT="$PORT" \
  -e BIND_ADDRESS="$BIND_ADDRESS" \
  -e GEMINI_API_KEY="$GEMINI_API_KEY" \
  -e SMTP_HOST="$SMTP_HOST" \
  -e SMTP_PORT="$SMTP_PORT" \
  -e SMTP_USER="$SMTP_USER" \
  -e SMTP_PASS="$SMTP_PASS" \
  -e SMTP_FROM="$SMTP_FROM" \
  -e MONGO_URI="${MONGO_URI:-}" \
  --name multimart-app "$IMAGE"
EOF
```

Base64 encode user-data:
```bash
export USER_DATA_B64="$(base64 -w 0 user-data.sh)"
```

Create launch template:
```bash
aws ec2 create-launch-template \
  --launch-template-name "${APP_NAME}-lt" \
  --version-description "v1" \
  --launch-template-data "{
    \"ImageId\": \"${AMI_ID}\",
    \"InstanceType\": \"t3.small\",
    \"SecurityGroupIds\": [\"${EC2_SG_ID}\"],
    \"IamInstanceProfile\": {\"Name\": \"${APP_NAME}-ec2-profile\"},
    \"UserData\": \"${USER_DATA_B64}\",
    \"KeyName\": \"${KEY_PAIR_NAME}\"
  }"
```

Create ASG (example min=1 max=2 desired=1):
```bash
export LAUNCH_TEMPLATE_NAME="${APP_NAME}-lt"
export LAUNCH_TEMPLATE_VERSION="1"

aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name "${APP_NAME}-asg" \
  --min-size 1 --max-size 2 --desired-capacity 1 \
  --vpc-zone-identifier "${PRIVATE_SUBNET_1},${PRIVATE_SUBNET_2}" \
  --launch-template "LaunchTemplateName=${LAUNCH_TEMPLATE_NAME},Version=${LAUNCH_TEMPLATE_VERSION}" \
  --target-group-arns "${TARGET_GROUP_ARN}" \
  --health-check-type EC2
```

### 9) CloudWatch alarms + SNS notifications (example)
CPU alarm -> SNS:
```bash
aws cloudwatch put-metric-alarm \
  --alarm-name "${APP_NAME}-HighCPU" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 60 \
  --threshold 70 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2 \
  --alarm-actions "${SNS_TOPIC_ARN}" \
  --dimensions Name=AutoScalingGroupName,Value="${APP_NAME}-asg"
```

### 10) Optional: ECS/Fargate path (overview only)
If you want the container to be managed by ECS instead of EC2:
- Use **ECR** for image storage
- Create ECS Cluster + Task Definition (containerPort 3000)
- Use **Application Load Balancer** with ECS target group
- Create ECS Service with desiredCount

(Add this in your project if you want a cleaner container lifecycle and easy scaling.)

### Container runtime environment mapping (what to pass)
Backend runtime values:
- `PORT=3000` (or match the ALB target group port)
- `BIND_ADDRESS=0.0.0.0`
- `NODE_ENV=production`
- SMTP:
  - `SMTP_HOST`, `SMTP_PORT` (default 587), `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- Gemini endpoint:
  - `GEMINI_API_KEY`
- Optional Mongo integration:
  - `MONGO_URI` (if omitted, app falls back to local JSON)

## Minimum AWS service coverage
This app already satisfies the internship requirement of using at least five AWS services by mapping the following:
- EC2/ECS
- RDS
- S3
- CloudWatch
- SNS
- IAM
