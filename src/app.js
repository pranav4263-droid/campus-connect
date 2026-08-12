const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const campusDataRoutes = require('./routes/campusDataRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

const allowedOrigins = [
  process.env.CLIENT_URL,
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'http://0.0.0.0:5173',
  'http://0.0.0.0:5174',
].filter(Boolean);

const isAllowedOrigin = (origin) => {
  if (!origin) return true;
  return allowedOrigins.includes(origin) ||
    /^http:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0):\d+$/.test(origin);
};

// ---- Core middleware ----
app.use(cors({
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
      return;
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve uploaded files statically (dev only — use cloud storage in prod)
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ---- Health check ----
app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'API is running' });
});

// ---- Landing page ----
app.get('/', (req, res) => {
  res.status(200).send(`<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Campus Connect</title>
    <style>
      :root {
        color-scheme: dark;
        --bg: #07111f;
        --panel: rgba(10, 24, 43, 0.92);
        --accent: #4f84ff;
        --accent-2: #2dd4bf;
        --text: #f5f7fb;
        --muted: #9fb0c8;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
        color: var(--text);
        background: linear-gradient(135deg, var(--bg), #13294d 60%, #23406b);
        min-height: 100vh;
      }
      .hero {
        max-width: 1200px;
        margin: 0 auto;
        padding: 64px 24px 24px;
        display: grid;
        gap: 24px;
        grid-template-columns: 1.1fr 0.9fr;
        align-items: center;
      }
      .card {
        background: var(--panel);
        border: 1px solid rgba(255,255,255,0.08);
        border-radius: 24px;
        box-shadow: 0 20px 60px rgba(0,0,0,0.24);
        padding: 28px;
      }
      h1 { font-size: 2.6rem; margin: 0 0 12px; }
      p { color: var(--muted); line-height: 1.7; }
      .pill {
        display: inline-block;
        padding: 8px 12px;
        border-radius: 999px;
        background: rgba(79,132,255,0.18);
        color: #b6ccff;
        font-size: 0.95rem;
        margin-bottom: 16px;
      }
      .actions { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 18px; }
      .btn {
        text-decoration: none;
        padding: 12px 18px;
        border-radius: 999px;
        font-weight: 600;
      }
      .btn-primary { background: linear-gradient(135deg, var(--accent), var(--accent-2)); color: white; }
      .btn-secondary { background: rgba(255,255,255,0.08); color: var(--text); }
      .stats {
        display: grid;
        gap: 12px;
        margin-top: 18px;
      }
      .stat {
        display: flex;
        justify-content: space-between;
        padding: 12px 14px;
        border-radius: 12px;
        background: rgba(255,255,255,0.05);
      }
      .grid { display: grid; gap: 16px; }
      .mini-card { padding: 18px; border-radius: 18px; background: rgba(255,255,255,0.05); }
      @media (max-width: 900px) { .hero { grid-template-columns: 1fr; } }
    </style>
  </head>
  <body>
    <section class="hero">
      <div class="card">
        <div class="pill">Student • Faculty • Campus life</div>
        <h1>Campus Connect</h1>
        <p>Welcome to a modern campus hub built for students and faculty to connect, communicate, and collaborate with ease. The experience is fast, friendly, and designed for everyday academic life.</p>
        <div class="actions">
          <a class="btn btn-primary" href="/api/health">Check API</a>
          <a class="btn btn-secondary" href="https://localhost:5000/api/auth/login">Explore Auth</a>
        </div>
        <div class="stats">
          <div class="stat"><span>Live API</span><strong>Ready</strong></div>
          <div class="stat"><span>Role-based access</span><strong>Enabled</strong></div>
          <div class="stat"><span>Notifications</span><strong>Real-time</strong></div>
        </div>
      </div>
      <div class="grid">
        <div class="mini-card">
          <h3>For students</h3>
          <p>Access your profile, upload files, and stay updated with campus notifications.</p>
        </div>
        <div class="mini-card">
          <h3>For faculty</h3>
          <p>Manage users, share updates, and coordinate academic activity from one place.</p>
        </div>
      </div>
    </section>
  </body>
</html>`);
});

// ---- Routes ----
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/campus', campusDataRoutes);

// ---- Error handling (must be last) ----
app.use(notFound);
app.use(errorHandler);

module.exports = app;
