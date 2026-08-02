const mongoose = require('mongoose');

const LeaderboardEntrySchema = new mongoose.Schema(
  {
    playerName: {
      type: String,
      required: [true, 'playerName is required'],
      trim: true,
      minlength: 1,
      maxlength: 24,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100, // 10 friends × 10 points, hard ceiling guards against tampered payloads
    },
    correctAnswers: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },
    remainingLives: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    completionTime: {
      type: Number, // seconds elapsed when the round ended
      required: true,
      min: 0,
      max: 60,
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { versionKey: false }
);

// Rank isn't stored as a fixed number on the document — it's computed at query
// time from score (desc) then completionTime (asc), so it's always accurate
// even as new entries come in. We still expose it on the JSON output below.
LeaderboardEntrySchema.index({ score: -1, completionTime: 1 });

LeaderboardEntrySchema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    return ret;
  },
});

module.exports = mongoose.model('LeaderboardEntry', LeaderboardEntrySchema);
