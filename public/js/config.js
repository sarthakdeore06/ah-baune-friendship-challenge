// ===========================================================
// AH BAUNE — game data & tunables
// Everything gameplay-related is centralised here so difficulty,
// copy, or the roster can be tweaked without touching game logic.
// ===========================================================

const AHB_CONFIG = {
  API_BASE: '/api/leaderboard',
  TIMER_SECONDS: 60,
  LIVES: 3,
  HEARTBEAT_THRESHOLD: 10, // seconds remaining when the timer starts pulsing
  POINTS_PER_MATCH: 10,
  EASTER_EGG_CLICKS: 5,
};

// slug is used for the placeholder image filename: assets/images/<slug>.jpg
const AHB_FRIENDS = [
  { id: 'shravani', slug: 'shravani', name: 'Shravani', emoji: '📚', caption: `"Bas aali!"... Coming soon since forever. 🤣` },
  { id: 'avani', slug: 'avani', name: 'Avani', emoji: '🌸', caption: 'Looks innocent... but starts the chaos. 🌸😂' },
  { id: 'jaggu', slug: 'jaggu', name: 'Jaggu', emoji: '🏳️‍🌈', caption: 'Drama level: Unlimited. Entertainment level: 1000%. 🎭😂' },
  { id: 'appu', slug: 'appu', name: 'Appu', emoji: '💃', caption: 'Camera opens... Appu automatically finds the pose. 🤳🤣' },
  { id: 'chaitanya', slug: 'chaitanya', name: 'Chaitanya', emoji: '🩺', caption: 'Future Doctor... stethoscope loading... ⏳🩺' },
  { id: 'rahul', slug: 'rahul', name: 'Rahul', emoji: '🚗', caption: 'Believes every road is a racing track. 🏎️' },
  { id: 'krushna', slug: 'krushna', name: 'Krushna', emoji: '🛵', caption: 'Scooty has more attendance than him. 😂' },
  { id: 'prashant', slug: 'prashant', name: 'Prashant', emoji: '🚭', caption: 'Self-appointed Anti-Smoking Department. 🚭' },
  { id: 'sarthak_n', slug: 'sarthak_n', name: 'Sarthak N.', emoji: '🦒', caption: `Doesn't need a selfie stick — his height is enough. 🦒🤣` },
  { id: 'sarthak_d', slug: 'sarthak_d', name: 'Sarthak D.', emoji: '😎', caption: `The group's unpaid event manager. 🤣` },
];

const AHB_BOOT_LINES = [
  'Initializing AH Baune...',
  'Loading Memories...',
  'Friendship Protocol Activated...',
];

const AHB_RANDOM_POPUPS = [
  'Squad radar detecting high chaos levels 📡',
  'Warning: nostalgia levels rising 📈',
  'Someone is definitely late to this mission ⏳',
  'Group chat notifications incoming 💬',
  'Friendship.exe is running smoothly ✅',
];

const AHB_BADGES = [
  {
    id: 'perfect',
    icon: '🏅',
    name: 'Flawless Squad',
    test: (r) => r.correctAnswers === 10 && r.remainingLives === AHB_CONFIG.LIVES,
  },
  {
    id: 'speed',
    icon: '⚡',
    name: 'Speed Demon',
    test: (r) => r.correctAnswers === 10 && r.completionTime <= 30,
  },
  {
    id: 'survivor',
    icon: '🛡️',
    name: 'One Life Left',
    test: (r) => r.remainingLives === 1 && r.correctAnswers === 10,
  },
  {
    id: 'complete',
    icon: '🎯',
    name: 'Full Roster',
    test: (r) => r.correctAnswers === 10,
  },
  {
    id: 'trying',
    icon: '💪',
    name: 'Still Friends',
    test: (r) => r.correctAnswers >= 5,
  },
];

function ahbVerdict(result) {
  const { correctAnswers, remainingLives } = result;
  if (correctAnswers === 10 && remainingLives === AHB_CONFIG.LIVES) {
    return { headline: 'Legendary. Certified Bestie. 🏆', sub: 'You know this squad better than they know themselves.' };
  }
  if (correctAnswers === 10) {
    return { headline: 'Mission Complete! 🎉', sub: 'Bruised but victorious — the squad approves.' };
  }
  if (remainingLives === 0) {
    return { headline: 'Eliminated. Friendship suspended. 😅', sub: 'The group chat has been notified of your performance.' };
  }
  if (correctAnswers >= 6) {
    return { headline: 'Solid effort, operative. 🙌', sub: 'A few faces slipped past you — happens to the best of us.' };
  }
  return { headline: 'Time\u2019s up! Back to the group chat archives. 🕵️', sub: 'Might be time to rewatch those old stories.' };
}
