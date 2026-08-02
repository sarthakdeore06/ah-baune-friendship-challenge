require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const leaderboardRoutes = require('./routes/leaderboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

connectDB();

app.use(express.json({ limit: '10kb' }));
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || '*',
  })
);

// Basic abuse protection on the score-writing endpoint.
const submitLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many submissions — slow down, operative.' },
});
app.use('/api/leaderboard', submitLimiter, leaderboardRoutes);

// Static frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/health', (_req, res) => {
  res.json({ success: true, status: 'Friendship Protocol operational.' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Something broke in the mission control room.' });
});

app.listen(PORT, () => {
  console.log(`🚀 AH Baune – Friendship Challenge running at http://localhost:${PORT}`);
});
