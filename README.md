# 🎉 EventHive – Event & Ticket Booking Platform

A scalable, modular backend API for managing community events, ticket reservations, and role-based event organization (`attendee` and `organizer`).

## 🔗 Important Links
- **Live Deployment URL:** https://onrender.com
- **GitHub Repository:** github.com/taniashahida-dev/Event-hive
- **Technical Interview Video:** https://google.com

---

## 🛠 Technology Stack
- **Runtime:** Node.js (LTS), TypeScript (Strict Mode)
- **Framework:** Express.js (v5.x)
- **Database:** PostgreSQL (Raw SQL using native `pg` connection pool)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`) & `bcrypt`

---

## ⚙️ Local Setup Instructions
1. **Clone & Install:**
   ```bash
   git clone https://github.com/taniashahida-dev/Event-hive.git
   cd Event-hive
   npm install
   ```
2. **Environment Setup (.env):**
   ```env
   PORT=5000
   DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRES_IN=7d
   ```
3. **Run Server:**
   ```bash
   npm run dev
   ```

---

## 🌐 API Endpoints Overview
- **Auth (`/api/v1/auth`):** `POST /signup`, `POST /login`
- **Events (`/api/v1/events`):** `GET /`, `POST /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`
- **Bookings (`/api/v1/bookings`):** `POST /`, `GET /`, `PATCH /:id/cancel`


