# Content Broadcasting System (Backend)

Backend-only implementation for a teacher-principal workflow where teachers upload subject content and principals approve/reject it before public broadcasting.

## Tech Stack
- Node.js + Express
- PostgreSQL (Sequelize ORM)
- JWT authentication
- bcrypt password hashing
- Multer local file upload
- Redis caching
- Express rate limiting
- Optional S3 file upload

## Features Implemented
- Authentication and role-based access control (`principal`, `teacher`)
- Teacher content upload with scheduling window and rotation duration
- Principal approval/rejection workflow with mandatory rejection reason
- Teacher-specific public live API with rotation logic
- Subject filtering on public live endpoint
- Redis caching on public live endpoint
- Public API rate limiting
- Subject-wise analytics (most active subject + content usage tracking)
- Pagination and filters on listing endpoints
- Edge-case handling for no active content / invalid subject
- Required architecture notes in `architecture-notes.txt`

## Folder Structure
```
src/
  config/
  controllers/
  middlewares/
  models/
  routes/
  services/
  utils/
uploads/
```

## Setup
1. Install dependencies:
   - `npm install`
2. Create `.env` from `.env.example`
3. Make sure PostgreSQL database exists
4. Start server:
   - dev: `npm run dev`
   - prod: `npm start`

## Environment Variables
- `PORT`
- `DB_HOST`
- `DB_PORT`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `REDIS_URL`
- `LIVE_CACHE_TTL_SECONDS`
- `PUBLIC_RATE_LIMIT_WINDOW_MS`
- `PUBLIC_RATE_LIMIT_MAX`
- `STORAGE_DRIVER` (`local` or `s3`)
- `AWS_REGION`
- `AWS_S3_BUCKET`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

## API Base URL
- `http://localhost:4000/api`

## API Endpoints

### Auth
- `POST /api/auth/signup`
  - body: `name`, `email`, `password`, `role` (`principal`/`teacher`)
- `POST /api/auth/login`
  - body: `email`, `password`

### Teacher
- `POST /api/content` (protected, teacher only, multipart/form-data)
  - fields:
    - required: `title`, `subject`, `file`, `startTime`, `endTime`
    - optional: `description`, `rotationDuration` (minutes, default 5)
- `GET /api/content/my` (protected, teacher only)
  - supports filters: `subject`, `status`
  - supports pagination: `page`, `limit`

### Principal
- `GET /api/content` (protected, principal only)
  - filters: `subject`, `teacherId`, `status`
  - pagination: `page`, `limit`
- `GET /api/content/pending` (protected, principal only)
  - filters: `subject`, `teacherId`
  - pagination: `page`, `limit`
- `PATCH /api/approval/:id/approve` (protected, principal only)
- `PATCH /api/approval/:id/reject` (protected, principal only; body: `reason`)

### Analytics (Principal)
- `GET /api/analytics/subjects`
  - optional: `from`, `to` (ISO datetime)
  - returns `mostActiveSubject` + per-subject views
- `GET /api/analytics/content-usage`
  - optional filters: `from`, `to`, `teacherId`, `subject`
  - pagination: `page`, `limit`

### Public Broadcast
- `GET /api/content/live/:teacherId`
- `GET /api/content/live/:teacherId?subject=maths`

Returns currently active approved content for that teacher based on schedule/rotation.
If none is eligible, response message is `No content available`.
This endpoint is cache-enabled (Redis) and protected by rate-limiter.

## Scheduling Logic
- Only `approved` content is considered.
- Content must be within `startTime <= now <= endTime`.
- Each item has a duration in minutes via schedule.
- Eligible items are ordered by `rotationOrder`.
- Current item is selected using modulo over cumulative duration, then looped continuously.

## Edge Cases Covered
- No approved content for teacher -> `No content available`
- Approved but outside schedule window -> `No content available`
- Invalid subject filter -> `No content available`
- Missing file/invalid format/oversize file -> validation errors
- Cache failure fallback -> API still serves from DB
- Redis unavailable fallback -> API still functions without caching

## Assumptions
- Teachers must provide `startTime` and `endTime`; otherwise content is not considered active.
- Rotation is deterministic per teacher content list.
- For S3 mode, credentials and bucket are configured in env.

## Optional Features Implemented
- Redis caching for `/api/content/live/:teacherId`
- Rate limiting on public live endpoint
- S3 upload support through `STORAGE_DRIVER=s3`
- Subject-wise analytics and content usage tracking
- Pagination and filters for teacher/principal list APIs
