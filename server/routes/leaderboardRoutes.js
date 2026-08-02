const express = require('express');
const { submitScore, getTopScores } = require('../controllers/leaderboardController');

const router = express.Router();

router.post('/', submitScore);
router.get('/top', getTopScores);

module.exports = router;
