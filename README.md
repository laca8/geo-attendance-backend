# 🗺️ Geo Attendance Backend

Production-ready REST API for the Geolocation Attendance System built with **Node.js + Express + TypeScript + TypeORM + PostgreSQL**.

---

## 📁 Project Structure

```
src/
├── config/
│   ├── database.ts        # TypeORM DataSource + connection helper
│   └── env.ts             # Typed environment variables (throws on missing required keys)
├── controllers/
│   ├── AuthController.ts
│   ├── AttendanceController.ts
│   └── AdminController.ts
├── entities/
│   ├── User.ts            # uuid PK, bcrypt hook, role enum
│   ├── Attendance.ts      # Check-in/out, GPS coords, status
│   └── AttendanceSetting.ts # HR-controlled policy config
├── middleware/
│   ├── auth.ts            # authenticate + authorize(roles)
│   ├── errorHandler.ts    # Global error + 404 handler
│   ├── httpLogger.ts      # Morgan → Winston bridge
│   ├── rateLimiter.ts     # Global + strict auth limiter
│   ├── requestId.ts       # X-Request-Id tracing header
│   └── validate.ts        # Joi schema validation factory
├── repositories/
│   ├── UserRepository.ts
│   ├── AttendanceRepository.ts
│   └── SettingRepository.ts
├── routes/
│   ├── auth.routes.ts
│   ├── attendance.routes.ts
│   ├── admin.routes.ts
│   └── index.ts
├── services/
│   ├── AuthService.ts
│   ├── AttendanceService.ts
│   └── AdminService.ts
├── types/
│   └── express.d.ts       # Augments Request with user, requestId
├── utils/
│   ├── AppError.ts        # Custom error hierarchy
│   ├── geo.ts             # Haversine distance + time window checks
│   ├── jwt.ts             # Sign + verify helpers
│   ├── logger.ts          # Winston (dev: colorized, prod: JSON)
│   └── response.ts        # Uniform JSON response helpers
├── app.ts                 # Express app factory
└── server.ts              # Bootstrap + graceful shutdown
```

---

## ⚙️ Setup

### 1. Clone & Install
```bash
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
# Fill in DB credentials and JWT_SECRET
```

### 3. Create the database
```sql
CREATE DATABASE geo_attendance;
```

### 4. Run in development
```bash
npm run dev
```
TypeORM will auto-sync the schema on first run in development mode.

### 5. Build for production
```bash
npm run build
npm start
```

---

## 🔌 API Reference

### Base URL
```
http://localhost:3000/api
```

### Authentication

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Create employee account |
| POST | `/auth/login` | Public | Login with email + password |
| GET | `/auth/me` | Private | Get current user profile |

**Login Body:**
```json
{ "email": "user@company.com", "password": "password123" }
```
**Response includes `token`** → use as `Authorization: Bearer <token>`.

---

### Attendance (Employee)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/attendance/checkin` | Check in with GPS coordinates |
| POST | `/attendance/checkout` | Check out with GPS coordinates |
| GET | `/attendance/today` | Get today's attendance record |
| GET | `/attendance/my-week?weekStart=YYYY-MM-DD&weekEnd=YYYY-MM-DD` | Weekly history |

**Check-in / Check-out Body:**
```json
{ "latitude": 24.7136, "longitude": 46.6753 }
```

The system will:
1. ✅ Validate GPS is within `allowedRadiusMeters` of the office
2. ✅ Validate current time is within the check-in window
3. ✅ Mark status as `present` or `late` based on `lateThreshold`
4. ✅ Block duplicate check-ins on the same day

---

### Admin

All admin routes require `role: admin`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/admin/users` | Create a new user |
| GET | `/admin/users` | List all users (paginated) |
| GET | `/admin/users/:id` | Get user by ID |
| PATCH | `/admin/users/:id` | Update user (name, role, isActive) |
| DELETE | `/admin/users/:id` | Soft-delete user |
| GET | `/admin/attendance` | All attendance (filters: userId, dateFrom, dateTo) |
| GET | `/admin/settings` | Get current attendance policy |
| POST | `/admin/settings` | Create/update attendance policy |

**Settings Body:**
```json
{
  "officeLatitude": 24.7136,
  "officeLongitude": 46.6753,
  "allowedRadiusMeters": 200,
  "checkInWindowStart": "08:00",
  "checkInWindowEnd": "10:00",
  "workDayEnd": "17:00",
  "lateThreshold": "09:00"
}
```

---

## 🔐 Security Features

| Feature | Implementation |
|---------|---------------|
| Authentication | JWT (HS256, configurable expiry) |
| Authorization | Role-based (employee / admin) |
| Password hashing | bcrypt (cost 12) |
| Rate limiting | Global 100 req/15min + Auth 10 req/15min |
| Request body size | Limited to 10kb |
| Security headers | Helmet.js |
| Input validation | Joi schemas on all endpoints |
| Error leakage | Only `AppError` messages sent to client |
| Request tracing | `X-Request-Id` header on every response |

---

## 🧭 GPS Logic

Uses the **Haversine formula** to calculate great-circle distance between two GPS coordinates. Employee location is validated against the configured office coordinates at both check-in and check-out.

```
Distance = Haversine(employee_lat, employee_lon, office_lat, office_lon)
if Distance > allowedRadiusMeters → rejected
```

---

## 📊 Database Schema

### users
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| name | varchar(100) | |
| username | varchar(100) | unique |
| email | varchar(255) | unique |
| password | varchar(255) | bcrypt hashed, never returned |
| role | enum | employee / admin |
| isActive | boolean | soft delete flag |

### attendance
| Column | Type | Notes |
|--------|------|-------|
| id | uuid | PK |
| userId | uuid | FK → users |
| date | date | YYYY-MM-DD, unique per user |
| checkInTime | timestamptz | |
| checkOutTime | timestamptz | |
| checkInLatitude/Longitude | decimal(10,7) | |
| checkOutLatitude/Longitude | decimal(10,7) | |
| checkInDistanceMeters | integer | distance from office |
| status | enum | present / late / absent |

### attendance_settings
| Column | Type |
|--------|------|
| officeLatitude/Longitude | decimal(10,7) |
| allowedRadiusMeters | integer |
| checkInWindowStart/End | varchar(5) HH:MM |
| lateThreshold | varchar(5) HH:MM |
| workDayEnd | varchar(5) HH:MM |

---

## 🛡️ Error Response Format

```json
{
  "success": false,
  "message": "You are 350m from the office. Must be within 200m."
}
```

## ✅ Success Response Format

```json
{
  "success": true,
  "message": "Checked in successfully",
  "data": { ... },
  "meta": { "total": 100, "page": 1 }
}
```
