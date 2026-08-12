# Full-Stack Auth + CRUD + RBAC + Uploads + Notifications API

Node.js + Express + MongoDB (Mongoose) backend implementing JWT auth,
role-based access control, file uploads, and email + real-time notifications.

## 1. Prerequisites

- Node.js 18+ and npm
- MongoDB running locally, or a MongoDB Atlas connection string
- (Optional) MongoDB Compass to view your data
- (Optional) an SMTP account (e.g. Gmail with an App Password) to send email

## 2. Setup

```bash
# 1. Install dependencies
npm install

# 2. Copy the env template and fill in your own values
cp .env.example .env

# 3. Make sure MongoDB is running, then seed the default roles (admin/manager/user)
npm run seed

# 4. Start the dev server (auto-restarts on changes)
npm run dev

# or for a plain start:
npm start
```

The API will be live at `http://localhost:5000` (or whatever `PORT` you set).

Check it's alive: `GET http://localhost:5000/api/health`

## 3. Project Structure

```
project-root/
├── src/
│   ├── config/        # DB connection, mailer
│   ├── models/        # Mongoose schemas (User, Role, File, Notification)
│   ├── controllers/    # Route handler logic
│   ├── middleware/     # authMiddleware, roleMiddleware, uploadMiddleware, errorMiddleware
│   ├── routes/         # Express routers
│   ├── utils/          # token generation, response helper, role seeder
│   ├── sockets/        # Socket.io wiring
│   └── app.js          # Express app (middleware + routes)
├── uploads/             # local file storage (dev only)
├── server.js            # entry point (HTTP + Socket.io server)
├── .env.example
└── package.json
```

## 4. API Reference

### Auth
| Method | Route | Access | Body |
|---|---|---|---|
| POST | `/api/auth/register` | public | `{ name, email, password }` |
| POST | `/api/auth/login` | public | `{ email, password }` |
| POST | `/api/auth/refresh` | public (uses httpOnly cookie) | - |
| POST | `/api/auth/logout` | public | - |
| GET | `/api/auth/me` | authenticated | - |

Register/login return an `accessToken` in the JSON body (send it as
`Authorization: Bearer <accessToken>` on protected routes) and set a
`refreshToken` httpOnly cookie.

### Users (RBAC)
| Method | Route | Access |
|---|---|---|
| GET | `/api/users` | admin, manager |
| GET | `/api/users/:id` | self, admin |
| POST | `/api/users` | admin |
| PUT | `/api/users/:id` | self, admin |
| DELETE | `/api/users/:id` | admin |

### Uploads
| Method | Route | Access |
|---|---|---|
| POST | `/api/uploads` | authenticated — form-data field name: `file` |
| GET | `/api/uploads` | authenticated (own files; admin sees all) |
| DELETE | `/api/uploads/:id` | owner or admin |

### Notifications
| Method | Route | Access |
|---|---|---|
| GET | `/api/notifications` | authenticated (own) |
| PATCH | `/api/notifications/:id/read` | authenticated (own) |
| POST | `/api/notifications` | admin, manager — `{ recipient, type, message }` |

## 5. Trying it in Postman

1. Import `postman_collection.json` (included in this project).
2. Set the collection variable `baseUrl` to `http://localhost:5000/api`.
3. Run **Register** or **Login** — the response includes `accessToken`.
   Copy it into the `accessToken` collection variable (or set up a
   Postman test script to do this automatically on login).
4. All protected requests already send `Authorization: Bearer {{accessToken}}`.

## 6. Real-time notifications (Socket.io)

On the client, connect with the JWT access token:

```js
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: { token: accessToken },
});

socket.on('notification', (notification) => {
  console.log('New notification:', notification);
});
```

When an admin/manager calls `POST /api/notifications`, the server persists
the notification in MongoDB **and** emits it live to the recipient's socket
if they're currently connected.

## 7. Notes / next steps

- Swap local disk storage (`src/middleware/uploadMiddleware.js`) for
  `multer-storage-cloudinary` or `multer-s3` when you move to production.
- Add a `changePassword` / `forgotPassword` flow using Nodemailer for reset emails.
- Add request validation (e.g. `express-validator` or `zod`) on all POST/PUT bodies.
- Add rate limiting (`express-rate-limit`) on `/api/auth/*` to slow brute-force attempts.
- Write Jest tests under a `tests/` folder and wire them to the existing `npm test` script.
