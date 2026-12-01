# Nimbus Microservices API Contracts & DynamoDB Schema

All backend services run on **Python (FastAPI)** with **Amazon DynamoDB** and are fronted by the **API Gateway** on port `8000`.

## DynamoDB Tables

| Table | Partition Key | Sort Key | Global Secondary Indexes |
| :--- | :--- | :--- | :--- |
| `nimbus_users` | `userId` (S) | — | `email-index` (`email` S) |
| `nimbus_verifications` | `email` (S) | — | — |
| `nimbus_lessons` | `lessonId` (S) | — | `service-index` (`service` S) |
| `nimbus_adventures` | `adventureId` (S) | — | — |
| `nimbus_progress` | `userId` (S) | `itemId` (S) | — |
| `nimbus_social` | `userId` (S) | — | — |
| `nimbus_notifications` | `userId` (S) | `notificationId` (S) | — |

## Gateway Routes (`http://localhost:8000`)

- **Auth (`/auth/*` → `auth-service:8001`)**
  - `POST /auth/signup`
  - `POST /auth/verify-email`
  - `POST /auth/resend-code`
  - `POST /auth/login`
- **Users (`/users/*` → `user-service:8002`)**
  - `GET /users/users/{user_id}`
  - `PATCH /users/users/{user_id}`
  - `POST /users/users/{user_id}/follow/{target_id}`
  - `DELETE /users/users/{user_id}/follow/{target_id}`
  - `GET /users/users/{user_id}/friends`
- **Content (`/content/*` → `content-service:8003`)**
  - `GET /content/lessons?service=&role=`
  - `GET /content/lessons/{lesson_id}`
  - `POST /content/lessons`
  - `GET /content/adventures?service=`
  - `GET /content/adventures/{adventure_id}`
  - `POST /content/adventures`
  - `POST /content/sync/aws-docs?service=`
  - `GET /content/whats-new?limit=10`
- **Gamification (`/gamification/*` → `gamification-service:8004`)**
  - `POST /gamification/lessons/{lesson_id}/complete`
  - `POST /gamification/hearts/refill`
  - `GET /gamification/leaderboard`
  - `GET /gamification/quests/{user_id}`
  - `POST /gamification/mistakes/{user_id}`
  - `GET /gamification/mistakes/{user_id}`
  - `POST /gamification/mistakes/{user_id}/resolve`
  - `POST /gamification/adventures/{adventure_id}/verify`
- **Notifications (`/notifications/*` → `notification-service:8005`)**
  - `GET /notifications/notifications/{user_id}`
  - `POST /notifications/notifications/{user_id}`
  - `PATCH /notifications/notifications/{user_id}/{notification_id}/read`
