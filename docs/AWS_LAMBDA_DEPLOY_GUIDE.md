# Deploying the Nimbus Backend on AWS Lambda + DynamoDB ($0 Always Free)

This guide explains how Nimbus runs its Python FastAPI microservices on **AWS Lambda** (Always Free: 1M requests/month) + **Amazon DynamoDB** (Always Free: 25 GB storage + 25 read/write units) in region **`eu-north-1`**, with **$0/month** ongoing cost.

---

## 1. How It Works (Architecture & What We Changed)

1. **Combining 5 Microservices (`backend/combined_app.py`):**
   - Locally, Docker Compose runs 5 separate FastAPI services + 1 API Gateway.
   - On AWS Lambda, `combined_app.py` mounts `/auth`, `/users`, `/content`, `/gamification`, and `/notifications` into a single FastAPI app so one Lambda function handles every endpoint.
2. **Adapting FastAPI to AWS Lambda (`Mangum`):**
   - FastAPI speaks **ASGI** (web server protocol), while AWS Lambda invokes a Python function with an `event` dict and `context`.
   - Adding `handler = Mangum(app, lifespan="on")` in `backend/combined_app.py` translates AWS Lambda Function URL / API Gateway events into FastAPI requests, and `lifespan="on"` runs `ensure_tables_exist()` automatically on cold start to create any missing `nimbus_*` DynamoDB tables.
3. **Using Lambda's IAM Execution Role (`backend/shared/dynamodb.py`):**
   - Instead of hardcoding static access keys (`"local"`), `get_dynamodb_resource()` omits static keys when running on AWS without a local endpoint URL. `boto3` then automatically uses temporary STS credentials from the Lambda function's **IAM Execution Role**.

---

## 2. Build the Lambda Deployment Zip (Linux x86_64)

AWS Lambda runs on Amazon Linux (`x86_64`). From inside `Nimbus/backend/` (or in GitHub Actions / WSL / CloudShell), install dependencies for `manylinux2014_x86_64` and zip the code:

```bash
cd Nimbus/backend
mkdir -p package
pip install \
  --platform manylinux2014_x86_64 \
  --target ./package \
  --implementation cp \
  --python-version 3.12 \
  --only-binary=:all: \
  -r requirements.txt

# Copy backend source into package/
cp -r auth_service user_service content_service content_sync gamification_service notification_service shared combined_app.py ./package/

cd package
zip -r ../nimbus-lambda.zip .
```

*(Tip: On Windows PowerShell, you can use `Compress-Archive -Path * -DestinationPath ..\nimbus-lambda.zip -Force` inside `package/`, or run the bash commands above directly in **AWS CloudShell** in your browser!)*

---

## 3. Create the Lambda Function in AWS Console (`eu-north-1`)

1. Open **AWS Console** (top-right region selector set to **Europe (Stockholm) `eu-north-1`**).
2. Search for **Lambda** → **Create function** → **Author from scratch**:
   - **Function name:** `nimbus-api`
   - **Runtime:** `Python 3.12`
   - **Architecture:** `x86_64`
   - Click **Create function**.
3. **Upload your code:**
   - Under **Code** tab → **Upload from** → **.zip file** → upload `nimbus-lambda.zip`.
   - Under **Runtime settings** → **Edit** → set **Handler** to:
     `combined_app.handler`
4. **Increase Timeout & Memory (recommended):**
   - **Configuration** → **General configuration** → **Edit**:
     - **Memory:** `512 MB`
     - **Timeout:** `30 seconds` (gives cold start time to initialize DynamoDB tables on first boot).
5. **Give Lambda Permission to Read/Write DynamoDB:**
   - **Configuration** → **Permissions** → click the **Role name** link (opens IAM).
   - Click **Add permissions** → **Attach policies** → search and attach **`AmazonDynamoDBFullAccess`**.
6. **Set Environment Variables:**
   - **Configuration** → **Environment variables** → **Edit** → add:
     - `NIMBUS_AWS_REGION` = `eu-north-1`
     - `NIMBUS_JWT_SECRET` = *(a strong random string, e.g. 32+ characters)*
     - *(Optional, for real verification emails)* `NIMBUS_RESEND_API_KEY` = *(your Resend API key)*
7. **Enable Public HTTPS Endpoint (Lambda Function URL):**
   - **Configuration** → **Function URL** → **Create function URL**:
     - **Auth type:** `NONE`
     - Check **Configure cross-origin resource sharing (CORS)**:
       - Allow origin: `*`
       - Allow methods: `*` (or `GET, POST, PATCH, PUT, DELETE`)
       - Allow headers: `content-type, authorization`
     - Click **Save**.
   - Copy the generated **Function URL** (looks like `https://abc123xyz.lambda-url.eu-north-1.on.aws/`).

---

## 4. Verify & Connect the Mobile App

1. Open `https://<your-lambda-url>/health` in your browser — you should see:
   ```json
   {"status":"ok","service":"nimbus-combined","routes":["auth","users","content","gamification","notifications"]}
   ```
2. Update `Nimbus/.env`:
   ```env
   EXPO_PUBLIC_API_URL=https://abc123xyz.lambda-url.eu-north-1.on.aws
   ```
   *(Do **not** include a trailing `/` at the end of `EXPO_PUBLIC_API_URL`.)*
3. Restart Expo (`npx expo start --lan --clear`) or push to `master` so EAS Update delivers the live backend URL to all users.
