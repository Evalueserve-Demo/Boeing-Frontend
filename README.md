# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS

## Docker / AWS containers

The Docker image runs the full TanStack Start app (including server-rendered pages)
on port **3000**, using a standalone Node server. Normal Lovable publishing is unchanged.

### Build and run locally

```sh
docker build -t mailops:latest .
docker run --rm -p 3000:3000 mailops:latest
```

Open `http://localhost:3000`. The default image uses the existing mock data.
To use a real API, provide its public address **when building**:

```sh
docker build -t mailops:latest \
  --build-arg VITE_USE_MOCKS=false \
  --build-arg VITE_API_BASE_URL=https://your-api.example.com/api .
```

`VITE_*` values are public and compiled into the browser bundle; changing them
requires rebuilding the image. Never put AWS credentials or other secrets in
build arguments. An external API must allow your deployed app's origin through
CORS. The `/api` default requires your own same-origin API routing; this frontend
does not create a real API automatically.

### Push to Amazon ECR

Create an ECR repository named `mailops`, then use your own account and region:

```sh
export AWS_REGION=us-east-1
export AWS_ACCOUNT_ID=123456789012
export REGISTRY="$AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com"
aws ecr get-login-password --region "$AWS_REGION" | \
  docker login --username AWS --password-stdin "$REGISTRY"
docker build --platform linux/amd64 -t "$REGISTRY/mailops:latest" .
docker push "$REGISTRY/mailops:latest"
```

Add the real-API build arguments above to the ECR build command when ready.
The example targets x86-64; for Graviton use `linux/arm64` and select the same
architecture in AWS.

### Run in AWS

- **ECS Fargate:** use the ECR image, map container port `3000`, and use
  `/dashboard` as the load balancer HTTP health-check path. Set up an ECS task
  execution role with ECR pull and CloudWatch Logs permissions.
- **App Runner:** select the private ECR image, configure port `3000`, and choose
  HTTP health checks at `/dashboard`. Supply an ECR access role.
- Terminate HTTPS at the load balancer or App Runner. Do not run the Vite dev
  server in production.
- Secrets needed by future server code belong in AWS Secrets Manager or runtime
  environment settings, never in the image. S3 integration is not included.

Check the local image before pushing:

```sh
curl -f http://localhost:3000/dashboard
curl -f http://localhost:3000/mailbox/ai-picked
curl -f 'http://localhost:3000/approvals/all?case=APR-D1048'
```
