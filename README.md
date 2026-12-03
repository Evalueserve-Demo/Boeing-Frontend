# Boeing Frontend

Dashboard, Ticketbox, and Approvals application built with React, TypeScript,
TanStack Start, Tailwind CSS, Axios, and TanStack Query.

## Contents

- [How the dashboard API works](#how-the-dashboard-api-works)
- [Local installation](#local-installation)
- [Docker installation](#docker-installation)
- [AWS ECS deployment](#aws-ecs-deployment)
- [Configuration reference](#configuration-reference)
- [Troubleshooting](#troubleshooting)

## How the dashboard API works

```text
Browser → Axios → app server → SigV4-signed request → AWS API Gateway
```

The browser calls the app's same-origin endpoint. The app server adds AWS IAM
authentication and returns the JSON to the dashboard. AWS credentials stay on the
server; they must never be added to React code or any `VITE_*` variable.

| Dashboard filter | App endpoint                          | AWS backend endpoint |
| ---------------- | ------------------------------------- | -------------------- |
| Latest           | `/api/dashboard/summary?range=latest` | `/dev/metrics/latest`    |
| All              | `/api/dashboard/summary?range=all`    | `/dev/metrics/summary`   |

Set the backend **base** URL, without `/metrics/latest` or `/metrics/summary`:

```text
https://e9yjfdkloa.execute-api.us-gov-west-1.amazonaws.com/dev
```

Both backend endpoints must return the same dashboard JSON structure. Response
mapping is centralized in `src/services/dashboard.api.ts`.

- Without `BACKEND_API_URL`, both filters return bundled sample data.
- With `BACKEND_API_URL`, both filters call the live backend. Missing credentials
  or backend failures return an error, not a silent sample-data fallback.
- Keep `VITE_USE_MOCKS=true` to retain Ticketbox and Approvals sample data;
  dashboard requests still use the app server.
- Remove any `?mock=...` parameter when testing live data: it forces simulated
  responses while client mocks are enabled.

## Local installation

### 1. Prerequisites

- Project source obtained through your company's approved repository or transfer process.
- Node.js 22 and Bun (the Docker build uses Bun 1.4.4).
- AWS CLI v2 for live API testing with corporate SSO or an approved AWS profile.
- Access to both API Gateway endpoints when testing live data.

Open a terminal in the project root, where `package.json` is located:

```sh
bun install --frozen-lockfile
```

### 2. Start with sample data

```sh
bun run dev --host 127.0.0.1 --port 3000
```

Open `http://localhost:3000/dashboard`. No AWS credentials are needed for this
mode. Stop the server with `Ctrl+C` before starting it with new environment values.

### 3. Configure the live backend

Create `.env.local` in the project root:

```dotenv
VITE_API_BASE_URL=/api
VITE_USE_MOCKS=true
BACKEND_API_URL=https://e9yjfdkloa.execute-api.us-gov-west-1.amazonaws.com/dev
AWS_REGION=us-gov-west-1
```

**Recommended: export temporary credentials from your approved AWS profile.**
On Bash, macOS, Linux, or WSL:

```sh
# Only needed if your company profile uses AWS SSO:
aws sso login --profile YOUR_PROFILE

# Verify your profile without printing its credentials:
aws sts get-caller-identity --profile YOUR_PROFILE

# Load credentials into this terminal; do not paste the output into chat or logs.
eval "$(aws configure export-credentials --profile YOUR_PROFILE --format env)"

bun --env-file=.env.local run dev --host 127.0.0.1 --port 3000
```

The app does **not** automatically read `~/.aws/credentials`, `AWS_PROFILE`, or
SSO caches. Exporting credentials bridges your AWS CLI profile to the app's
supported `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_SESSION_TOKEN`
environment variables. A successful STS check does not prove API invoke access.

Alternatively, put approved credentials in `.env.local`:

```dotenv
AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_ACCESS_KEY
AWS_SESSION_TOKEN=YOUR_SESSION_TOKEN
```

Include `AWS_SESSION_TOKEN` for temporary credentials; omit it for credentials
that do not have a session token. Never commit this file or share its contents.
Temporary credentials expire: refresh them and restart the local server.

### 4. Verify both filters

Open `http://localhost:3000/dashboard`, select **Latest**, then **All**.
In browser DevTools → Network, inspect the `dashboard/summary` response.

| Response header          | Meaning                             |
| ------------------------ | ----------------------------------- |
| `X-Data-Source: backend` | JSON came from AWS API Gateway      |
| `X-Data-Source: sample`  | `BACKEND_API_URL` is not configured |

You can also check from a second terminal:

```sh
curl -i 'http://localhost:3000/api/dashboard/summary?range=latest'
curl -i 'http://localhost:3000/api/dashboard/summary?range=all'
```

Confirm HTTP 200, `X-Data-Source: backend`, and the expected JSON values. Merely
seeing the dashboard render does not prove that the live API works.

### 5. Tests

```sh
bun run test --maxWorkers=2
```

Tests use mocked responses; they do not validate your AWS permissions.

## Docker installation

### 1. Prerequisites

Install Docker Desktop or Docker Engine and ensure it is running:

```sh
docker version
```

### 2. Build the image

Run from the project root:

```sh
docker build -t boeing-frontend:latest .
```

This uses `vite.docker.config.ts` to produce a standalone Node server. The normal
Lovable configuration remains unchanged. The image runs as a non-root user on
port 3000; it does not run the Vite development server.

### 3. Run with sample data

```sh
docker run --rm --name boeing-frontend -p 3000:3000 boeing-frontend:latest
```

Open `http://localhost:3000/dashboard`.

### 4. Run with the live AWS API

Create a private `.env.docker.local` file in the project root. Use plain
`KEY=value` lines, without shell `export` statements:

```dotenv
BACKEND_API_URL=https://e9yjfdkloa.execute-api.us-gov-west-1.amazonaws.com/dev
AWS_REGION=us-gov-west-1
AWS_ACCESS_KEY_ID=YOUR_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY=YOUR_SECRET_ACCESS_KEY
AWS_SESSION_TOKEN=YOUR_SESSION_TOKEN
```

Use approved credentials and omit the session-token line only when not needed.
The `.env.*` pattern is excluded from the Docker build context. Keep this file
private and out of source control.

```sh
docker run --rm --name boeing-frontend -p 3000:3000 \
  --env-file .env.docker.local \
  boeing-frontend:latest
```

If you already exported credentials into your shell using the local instructions,
you can pass them without writing their values in a command:

```sh
docker run --rm --name boeing-frontend -p 3000:3000 \
  -e BACKEND_API_URL=https://e9yjfdkloa.execute-api.us-gov-west-1.amazonaws.com/dev \
  -e AWS_REGION=us-gov-west-1 \
  -e AWS_ACCESS_KEY_ID -e AWS_SECRET_ACCESS_KEY -e AWS_SESSION_TOKEN \
  boeing-frontend:latest
```

Containers do not automatically inherit your laptop's AWS profile. Refresh
expired credentials and recreate the container. Repeat the two `curl` checks
from the local verification section to confirm live data.

### 5. Container commands

Run in the background by adding `-d` to the `docker run` command. Then:

```sh
docker logs -f boeing-frontend
docker inspect --format='{{.State.Health.Status}}' boeing-frontend
docker stop boeing-frontend
```

The image health check requests `/dashboard`. A healthy container confirms the
app is serving pages, **not** that AWS API access is working.

## AWS ECS deployment

These examples use ECS Fargate, an Application Load Balancer, and ECR in GovCloud.
Run shell commands in Bash or WSL, replacing account/profile placeholders with
values approved by your AWS team.

### 1. Prepare AWS access

Your deployment identity needs permission to push to ECR and deploy ECS
resources, including passing the relevant IAM roles. This is separate from the
running app's API invoke permission.

```sh
export AWS_PROFILE=YOUR_DEPLOYMENT_PROFILE
export AWS_REGION=us-gov-west-1
export AWS_ACCOUNT_ID=YOUR_AWS_ACCOUNT_ID
export ECR_REPOSITORY=boeing-frontend
export IMAGE_TAG=v1
export REGISTRY="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"

# If this profile uses SSO:
aws sso login --profile "$AWS_PROFILE"
aws sts get-caller-identity
```

### 2. Create ECR repository, build, and push

Create the repository once (skip creation if it already exists):

```sh
aws ecr create-repository \
  --repository-name "$ECR_REPOSITORY" \
  --region "$AWS_REGION"

aws ecr get-login-password --region "$AWS_REGION" | \
  docker login --username AWS --password-stdin "$REGISTRY"

docker build --platform linux/amd64 \
  -t "$REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG" .

docker push "$REGISTRY/$ECR_REPOSITORY:$IMAGE_TAG"
```

Select **X86_64** in the ECS task definition to match this image. For an ARM64
Fargate task, build with `--platform linux/arm64` instead.

### 3. Configure two separate IAM roles

**Task execution role:** lets ECS pull the ECR image and send logs to CloudWatch.
Use your organization's approved execution-role policy (commonly
`AmazonECSTaskExecutionRolePolicy`).

**Task role:** lets the app invoke the private API Gateway. Assign a narrowly
scoped policy like the following, replacing the account placeholder with the
account that owns the API:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "execute-api:Invoke",
      "Resource": [
        "arn:aws-us-gov:execute-api:us-gov-west-1:API_OWNER_ACCOUNT_ID:e9yjfdkloa/dev/GET/metrics/latest",
        "arn:aws-us-gov:execute-api:us-gov-west-1:API_OWNER_ACCOUNT_ID:e9yjfdkloa/dev/GET/metrics/summary"
      ]
    }
  ]
}
```

Both roles must trust `ecs-tasks.amazonaws.com`. The backend's resource policy,
organization policies, and cross-account restrictions must also allow this
access; an identity policy alone may not be sufficient.

### 4. Create the Fargate task definition

In the ECS console, create a task definition with:

| Setting                         | Value                                   |
| ------------------------------- | --------------------------------------- |
| Launch type                     | Fargate                                 |
| Operating system / architecture | Linux / X86_64 (match your image)       |
| Network mode                    | `awsvpc`                                |
| Initial CPU / memory            | 0.5 vCPU / 1 GB; adjust after measuring |
| Task execution role             | ECR / logging role from above           |
| Task role                       | API invoke role from above              |
| Container name                  | `boeing-frontend`                       |
| Image                           | Your pushed ECR image URI and tag       |
| Container port                  | `3000`, TCP                             |
| Logging                         | `awslogs` to your CloudWatch log group  |

Add these **runtime** environment variables:

```dotenv
BACKEND_API_URL=https://e9yjfdkloa.execute-api.us-gov-west-1.amazonaws.com/dev
AWS_REGION=us-gov-west-1
```

Do **not** set access keys or session tokens in ECS when using a task role. ECS
provides temporary credentials through its container credentials endpoint; the
app reads and refreshes them automatically. Static environment credentials take
precedence and can accidentally override the task role.

### 5. Create the service and load balancer

1. Create an ECS cluster and Fargate service using the task definition.
2. Choose your approved VPC and subnets.
3. Create an Application Load Balancer and an **IP** target group on HTTP port
   `3000`, using `/dashboard` as the health-check path.
4. Allow the task security group to receive port `3000` **only from the load
   balancer security group**. Do not expose the task directly to the internet.
5. Configure an HTTPS listener with an ACM certificate and forward it to the
   target group. Configure HTTP-to-HTTPS redirection if needed.
6. Ensure tasks can reach ECR, CloudWatch, and the API Gateway. Private subnets
   need appropriate NAT or VPC endpoints. If the API is private, coordinate its
   execute-api VPC endpoint, DNS, and resource policy with the backend team.
7. Use your company's approved audience/access controls before exposing business
   data. SigV4 authenticates the **app server to AWS**, not visitors to your app.

### 6. Verify and update

Open the HTTPS app address and test Latest and All. Check for
`X-Data-Source: backend` and correct JSON values, then check CloudWatch for errors.
A passing load-balancer health check alone does not verify the API.

For each release, build and push a new image tag, create a new task-definition
revision pointing to it, and update the ECS service. Changing only runtime
backend configuration does not require rebuilding the image, but does require
replacing running tasks with the updated configuration.

## Configuration reference

| Variable                | Where configured                         | Purpose                                                                                |
| ----------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------- |
| `VITE_API_BASE_URL`     | Local env / Docker build argument        | Public Axios base URL; keep `/api` for the same-origin SigV4 bridge                    |
| `VITE_USE_MOCKS`        | Local env / Docker build argument        | Default `true`; preserves Ticketbox / Approvals mocks, while dashboard uses the server |
| `BACKEND_API_URL`       | Server runtime                           | API Gateway base URL ending in `/dev`; absent means sample dashboard data              |
| `AWS_REGION`            | Server runtime                           | Signing region; defaults to `us-gov-west-1`                                            |
| `AWS_ACCESS_KEY_ID`     | Local server / local Docker runtime only | Approved AWS credential ID                                                             |
| `AWS_SECRET_ACCESS_KEY` | Local server / local Docker runtime only | Private signing credential                                                             |
| `AWS_SESSION_TOKEN`     | Local server / local Docker runtime only | Required for temporary session credentials                                             |
| `PORT` / `HOST`         | Container runtime                        | Defaults: `3000` / `0.0.0.0`                                                           |

`VITE_*` values are public and compiled into the browser bundle. In Docker,
changing them requires a rebuild. The defaults are appropriate for the current
integration:

```sh
docker build -t boeing-frontend:latest \
  --build-arg VITE_API_BASE_URL=/api \
  --build-arg VITE_USE_MOCKS=true .
```

Do not set `VITE_API_BASE_URL` to the IAM-protected API Gateway URL: that bypasses
the app's signing bridge. Do not disable mocks unless real Ticketbox and
Approvals endpoints are also implemented. Never pass secrets as build arguments.

## Troubleshooting

| Symptom                                      | What to check                                                                                                                |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Sample dashboard data                        | Check server `BACKEND_API_URL`; restart local server or recreate container after changes; remove `?mock=...`                 |
| HTTP 503 / AWS credentials unavailable       | Export profile credentials for local runs; for ECS, assign a task role (not just the execution role)                         |
| HTTP 403 / Access denied                     | Check `execute-api:Invoke`, API resource policies, region, temporary-token expiration, and account restrictions              |
| Missing Authentication Token from AWS        | Verify the deployed stage, HTTP method, and exact backend paths; it can indicate a wrong route, not just missing credentials |
| HTTP 502 / unreachable or HTTP 504 / timeout | Check VPN, DNS, outbound HTTPS, private API networking, and backend availability; outbound timeout is 10 seconds             |
| App does not open                            | Check terminal/container logs, port mapping, and whether another process already uses port 3000                              |
| ECS task cannot start                        | Check ECR image URI/architecture, execution-role access, network connectivity, and CloudWatch logs                           |
| Docker build cannot install dependencies     | Check company-approved access to package and container registries; do not bypass company policy                              |
| Success / Failure Rate displays `—`          | The API response has not supplied those optional metrics                                                                     |

Keep credentials out of logs, screenshots, Git, images, and support messages.
The Docker image and live AWS deployment must be tested in your own environment;
these instructions do not imply a successful live deployment.
