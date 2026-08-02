const LeaderboardEntry = require('../models/LeaderboardEntry');

const NAME_PATTERN = /^[a-zA-Z0-9 _.'-]{1,24}$/;

// POST /api/leaderboard
async function submitScore(req, res) {
  try {
    const { playerName, score, correctAnswers, remainingLives, completionTime } = req.body;

    if (typeof playerName !== 'string' || !NAME_PATTERN.test(playerName.trim())) {
      return res.status(400).json({ success: false, message: 'Enter a valid name (1-24 characters, letters/numbers only).' });
    }

    const nums = { score, correctAnswers, remainingLives, completionTime };
    for (const [key, value] of Object.entries(nums)) {
      if (typeof value !== 'number' || Number.isNaN(value) || value < 0) {
        return res.status(400).json({ success: false, message: `Invalid value for ${key}.` });
      }
    }

    if (score > 100 || correctAnswers > 10 || remainingLives > 3 || completionTime > 60) {
      return res.status(400).json({ success: false, message: 'Score payload out of allowed range.' });
    }

    const entry = await LeaderboardEntry.create({
      playerName: playerName.trim(),
      score,
      correctAnswers,
      remainingLives,
      completionTime,
    });

    // Work out this entry's live rank among everyone.
    const rank =
      1 +
      (await LeaderboardEntry.countDocuments({
        $or: [
          { score: { $gt: entry.score } },
          { score: entry.score, completionTime: { $lt: entry.completionTime } },
        ],
      }));

    return res.status(201).json({ success: true, entry, rank });
  } catch (err) {
    console.error('submitScore error:', err.message);
    return res.status(500).json({ success: false, message: 'Could not save score. Try again.' });
  }
}

// GET /api/leaderboard/top
async function getTopScores(_req, res) {
  try {
    const top = await LeaderboardEntry.find()
      .sort({ score: -1, completionTime: 1, date: 1 })
      .limit(10)
      .lean();

    const ranked = top.map((entry, index) => ({ ...entry, id: entry._id, rank: index + 1 }));
    return res.json({ success: true, leaderboard: ranked });
  } catch (err) {
    console.error('getTopScores error:', err.message);
    return res.status(500).json({ success: false, message: 'Could not load leaderboard.' });
  }
}

module.exports = { submitScore, getTopScores };
