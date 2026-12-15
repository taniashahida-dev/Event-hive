# 🎉 EventHive – Event & Ticket Booking Platform

EventHive is a scalable and modular backend API for managing community events, ticket reservations, and role-based event organization. It allows attendees to discover events, book tickets, and manage their bookings, while organizers can create and manage their own events.

The platform is built with Node.js, TypeScript, Express.js, and PostgreSQL, following a modular and layered architecture.

## 🔗 Important Links

- **Live Deployment URL:** https://eventhive-amber.vercel.app
- **GitHub Repository:** https://github.com/taniashahida-dev/Event-hive
- **Technical Interview Videos:**
  - [Interview Video 1](https://drive.google.com/file/d/1uQp8ijCEEATvJBwYQCcWq6k-_b1Zvhp3/view?usp=drive_link)
  - [Interview Video 2](https://drive.google.com/file/d/1uWIFAS9My_mZhTkq0wdmF_4hlsZGcI9f/view?usp=drive_link)

---

## ✨ Features

### Authentication & Authorization
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control (RBAC).
- Two user roles: `attendee` and `organizer`.

### Event Management
- Organizers can create new events.
- Organizers can update and delete their own events.
- Public event listing and event details.
- Search events by title or description.
- Automatic seat availability management.
- Event ownership verification.

### Ticket Booking
- Attendees can book tickets for available events.
- Automatic ticket price calculation.
- Real-time available seat validation.
- Users can view their booking history.
- Users can cancel their own bookings.
- Cancelled tickets are returned to available seat inventory.
- Organizers cannot book their own events.

### Security & Error Handling
- Protected routes using JWT middleware.
- Role-based permission checks.
- Parameterized SQL queries to prevent SQL injection.
- Centralized error handling.
- Input validation and meaningful HTTP status codes.

---

## 🛠 Technology Stack

| Technology | Purpose |
|---|---|
| Node.js (LTS) | JavaScript Runtime |
| TypeScript | Strict Type Safety |
| Express.js 5 | Backend Framework |
| PostgreSQL | Relational Database |
| Native `pg` | Database Connection Pool |
| bcrypt | Password Hashing |
| jsonwebtoken | JWT Authentication |
| Zod | Request Validation (if implemented) |

---

## 🏗 Project Architecture

The project follows a modular and layered architecture to keep the code organized, reusable, and maintainable.

```text
src/
├── app.ts
├── server.ts
│
├── config/
│   ├── db.ts
│   └── env.ts
│
├── middleware/
│   ├── auth.middleware.ts
│   └── error.middleware.ts
│
├── utils/
│
└── modules/
    ├── auth/
    │   ├── auth.route.ts
    │   ├── auth.controller.ts
    │   └── auth.service.ts
    │
    ├── event/
    │   ├── event.route.ts
    │   ├── event.controller.ts
    │   └── event.service.ts
    │
    └── booking/
        ├── booking.route.ts
        ├── booking.controller.ts
        └── booking.service.ts
```

Each module handles its own business logic, while middleware and utility functions provide reusable functionality.

---

## ⚙️ Local Setup Instructions

Follow these steps to run EventHive locally.

### 1. Clone the Repository

```bash
git clone https://github.com/taniashahida-dev/Event-hive.git

cd Event-hive
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory.

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

### 4. Database Setup

- Create a PostgreSQL database named `eventhive`.
- Configure the `DATABASE_URL` with your database credentials.
- Ensure the required database tables and constraints are created.

### 5. Start the Development Server

```bash
npm run dev
```

The server will run at:

```text
http://localhost:5000
```

---

## 🗄️ Database Schema

EventHive uses PostgreSQL with three main relational tables.

### 1. Users Table

| Field | Description |
|---|---|
| `id` | Primary key |
| `name` | User's full name |
| `email` | Unique email address |
| `password` | Hashed password |
| `role` | `attendee` or `organizer` |
| `created_at` | Account creation timestamp |
| `updated_at` | Last update timestamp |

### 2. Events Table

| Field | Description |
|---|---|
| `id` | Primary key |
| `title` | Event title |
| `description` | Event description |
| `category` | Event category |
| `date` | Event date and time |
| `location` | Event location |
| `total_seats` | Total ticket capacity |
| `available_seats` | Remaining available seats |
| `price` | Price per ticket |
| `organizer_id` | References the event organizer |
| `created_at` | Event creation timestamp |
| `updated_at` | Last update timestamp |

### 3. Bookings Table

| Field | Description |
|---|---|
| `id` | Primary key |
| `event_id` | References the event |
| `attendee_id` | References the user |
| `tickets_booked` | Number of reserved tickets |
| `total_price` | Automatically calculated booking price |
| `status` | `confirmed` or `cancelled` |
| `created_at` | Booking creation timestamp |
| `updated_at` | Last update timestamp |

---

# 🌐 API Documentation

**Base URL**

```text
/api/v1
```

### Authentication

Public endpoints do not require authentication.

For protected endpoints, include the JWT token in the request header:

```http
Authorization: Bearer <JWT_TOKEN>
```

The API also accepts the token without the `Bearer` prefix.

### Standard Response Format

**Success Response**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

**Error Response**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

---

## 🔐 Authentication Endpoints

### 1. User Registration

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/signup`
- **Access:** Public

**Request Body**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@example.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

The `role` field is optional. If omitted, the default role is `attendee`.

**Success Response – 201 Created**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@example.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Error Responses**

- `400` – Validation failure.
- `409` – Email already registered.

### 2. User Login

- **Method:** `POST`
- **Endpoint:** `/api/v1/auth/login`
- **Access:** Public

**Request Body**

```json
{
  "email": "sarah@example.com",
  "password": "securePassword123"
}
```

**Success Response – 200 OK**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "your_jwt_token",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@example.com",
      "role": "organizer"
    }
  }
}
```

**Error Responses**

- `400` – Validation failure.
- `401` – Invalid email or password.

---

## 📅 Event Endpoints

### 3. Create Event

- **Method:** `POST`
- **Endpoint:** `/api/v1/events`
- **Access:** Protected (Organizer only)

**Headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Request Body**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

**Success Response – 201 Created**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error Responses**

- `400` – Validation failure.
- `401` – Missing or invalid token.
- `403` – User is not an organizer.

### 4. Get All Events

- **Method:** `GET`
- **Endpoint:** `/api/v1/events`
- **Access:** Public

**Optional Query Parameter**

```http
GET /api/v1/events?search=TypeScript
```

The search parameter performs a case-insensitive partial search on event titles and descriptions.

Without a search parameter, all events are returned, ordered by newest first.

**Success Response – 200 OK**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200 OK` with an empty array.

### 5. Get Single Event

- **Method:** `GET`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Public

**Example Request**

```http
GET /api/v1/events/1
```

**Success Response – 200 OK**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@example.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Error Responses**

- `400` – Invalid event ID.
- `404` – Event not found.

### 6. Update Event

- **Method:** `PATCH`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Protected (Event owner only)

**Headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Request Body**

Only the fields that need updating should be included.

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

Supported fields:

- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `price`

At least one field must be provided.

**Business Rules**

- Only the event owner can update the event.
- If `total_seats` changes, available seats must be recalculated based on confirmed tickets already sold.
- The new total seat count cannot be lower than the number of confirmed tickets.
- Updating the event price does not change the price of existing bookings.

**Success Response – 200 OK**

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Error Responses**

- `400` – Invalid input, empty request body, or total seats below tickets sold.
- `401` – Missing or invalid token.
- `403` – User is not the event owner.
- `404` – Event not found.

### 7. Delete Event

- **Method:** `DELETE`
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Protected (Event owner only)

**Headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Example Request**

```http
DELETE /api/v1/events/1
```

**Business Rules**

- Only the event owner can delete the event.
- Events with confirmed bookings cannot be deleted.
- Cancelled bookings are removed along with their event.

**Success Response – 200 OK**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Error Responses**

- `400` – Event has confirmed bookings.
- `401` – Missing or invalid token.
- `403` – User is not the event owner.
- `404` – Event not found.

---

## 🎟️ Booking Endpoints

### 8. Book Event Tickets

- **Method:** `POST`
- **Endpoint:** `/api/v1/bookings`
- **Access:** Protected (Attendee or Organizer)

**Headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Request Body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Business Rules**

1. The requested event must exist.
2. Organizers cannot book their own events.
3. Events that have already passed cannot be booked.
4. Available seats must be sufficient.
5. Total price is calculated automatically using `tickets_booked * event.price`.
6. Available seats are decreased after successful booking.

**Success Response – 201 Created**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Error Responses**

- `400` – Validation failure, insufficient seats, or event already passed.
- `401` – Missing or invalid token.
- `403` – Organizer attempting to book their own event.
- `404` – Event not found.

### 9. Get User Bookings

- **Method:** `GET`
- **Endpoint:** `/api/v1/bookings`
- **Access:** Protected (Authenticated users)

**Headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

Returns only the bookings belonging to the authenticated user, ordered by newest first.

**Success Response – 200 OK**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty booking history returns `200 OK` with an empty array.

**Error Responses**

- `401` – Missing or invalid token.

### 10. Cancel Booking

- **Method:** `PATCH`
- **Endpoint:** `/api/v1/bookings/:id/cancel`
- **Access:** Protected (Booking owner only)

**Headers**

```http
Authorization: Bearer <JWT_TOKEN>
```

**Example Request**

```http
PATCH /api/v1/bookings/1/cancel
```

**Business Rules**

1. The booking must exist.
2. Only the booking owner can cancel it.
3. An already cancelled booking cannot be cancelled again.
4. Bookings cannot be cancelled after the event has started.
5. The booking status changes to `cancelled`.
6. Cancelled tickets are returned to the event's available seat inventory.

**Success Response – 200 OK**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Error Responses**

- `400` – Invalid booking ID or event already passed.
- `401` – Missing or invalid token.
- `403` – Booking belongs to another user.
- `404` – Booking not found.
- `409` – Booking already cancelled.

---

## 📊 HTTP Status Codes

| Status Code | Description |
|---|---|
| `200 OK` | Successful GET, PATCH, or DELETE request |
| `201 Created` | Resource successfully created |
| `400 Bad Request` | Invalid input or business rule violation |
| `401 Unauthorized` | Missing, expired, or invalid JWT |
| `403 Forbidden` | Insufficient permissions |
| `404 Not Found` | Requested resource does not exist |
| `409 Conflict` | Duplicate email or conflicting resource state |
| `500 Internal Server Error` | Unexpected server or database error |

---

## 🔒 Security Considerations

- Passwords are hashed before being stored in the database.
- Passwords are never included in API responses.
- JWT tokens are used to authenticate protected routes.
- Role-based authorization prevents unauthorized actions.
- Parameterized SQL queries protect against SQL injection.
- Resource ownership is checked before updating, deleting, or cancelling resources.
- Sensitive environment variables are stored in `.env` and should never be committed to GitHub.

---

## 🎤 Technical Interview

The technical interview videos cover two topics from the assignment's interview question list.

- [Technical Interview – Video 1](https://drive.google.com/file/d/1uQp8ijCEEATvJBwYQCcWq6k-_b1Zvhp3/view?usp=drive_link)
- [Technical Interview – Video 2](https://drive.google.com/file/d/1uWIFAS9My_mZhTkq0wdmF_4hlsZGcI9f/view?usp=drive_link)

---

## 👩‍💻 Author

**Tania Shahida**

- GitHub: [taniashahida-dev](https://github.com/taniashahida-dev)
- Project: [EventHive](https://github.com/taniashahida-dev/Event-hive)

---

⭐ If you find this project interesting, feel free to explore the repository!

