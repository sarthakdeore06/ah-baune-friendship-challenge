const mongoose = require('mongoose');

// Keeps the connection logic in one place so server.js stays clean,
// and so we can log a friendly, on-brand message either way.
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('✖ MONGO_URI is missing. Copy .env.example to .env and add your Atlas connection string.');
    process.exit(1);
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log('✔ MongoDB Atlas connected — Friendship Protocol database online.');
  } catch (err) {
    console.error('✖ MongoDB connection failed:', err.message);
    process.exit(1);
  }

  mongoose.connection.on('disconnected', () => {
    console.warn('⚠ MongoDB disconnected.');
  });
}

module.exports = connectDB;
