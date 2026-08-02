// Optional convenience script: populates a handful of demo leaderboard
// entries so the leaderboard screen isn't empty on a fresh Atlas cluster.
// Run with: npm run seed

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const LeaderboardEntry = require('../models/LeaderboardEntry');

const demoEntries = [
  { playerName: 'Appu', score: 100, correctAnswers: 10, remainingLives: 3, completionTime: 27 },
  { playerName: 'Sarthak D.', score: 90, correctAnswers: 9, remainingLives: 2, completionTime: 34 },
  { playerName: 'Jaggu', score: 80, correctAnswers: 8, remainingLives: 1, completionTime: 41 },
  { playerName: 'Avani', score: 70, correctAnswers: 7, remainingLives: 2, completionTime: 45 },
  { playerName: 'Krushna', score: 50, correctAnswers: 5, remainingLives: 1, completionTime: 55 },
];

(async () => {
  await connectDB();
  await LeaderboardEntry.deleteMany({});
  await LeaderboardEntry.insertMany(demoEntries);
  console.log(`✔ Seeded ${demoEntries.length} demo leaderboard entries.`);
  await mongoose.disconnect();
  process.exit(0);
})();
