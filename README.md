# 🕵️‍♂️ AH Baune – Friendship Challenge

A cinematic, dark-neon, glassmorphic Friendship Day mission: drag each operative's
name onto their matching emoji before the 60-second timer (and your 3 lives) run out.
Built with **vanilla HTML/CSS/JS** on the front end and **Node.js + Express + MongoDB
Atlas** on the back end — no React, no Tailwind, no TypeScript.

---

## ✨ What's inside

- Cinematic boot sequence ("Initializing AH Baune... Loading Memories... Friendship
  Protocol Activated...") with an animated radar-ring logo
- Dark neon + glassmorphism UI, animated gradient background, floating particles
- Pointer-events drag engine — works identically on mouse, touch and pen
- 60s timer, 3 lives, correct/wrong feedback with confetti, screen shake, and a
  synthesized "fahhh" meme sound (all audio is generated live via the Web Audio
  API — zero binary sound files to host)
- Fireworks + emoji rain on a full clear, achievement badges, random funny popups,
  a secret easter egg (tap the logo 5×), and a heartbeat pulse on the last 10 seconds
- Express + Mongoose API that stores every run (name, score, correct answers,
  lives left, completion time, date, rank) and serves a live Top 10 leaderboard

---

## 📁 Folder structure

```
ah-baune-friendship-challenge/
├── package.json
├── .env.example
├── .gitignore
├── server/
│   ├── server.js                    # Express app entry point
│   ├── config/
│   │   ├── db.js                    # MongoDB Atlas connection
│   │   └── seed.js                  # optional demo-data seeder
│   ├── models/
│   │   └── LeaderboardEntry.js      # Mongoose schema
│   ├── controllers/
│   │   └── leaderboardController.js # submit / fetch top-10 logic
│   └── routes/
│       └── leaderboardRoutes.js
└── public/
    ├── index.html
    ├── css/
    │   ├── variables.css            # design tokens (color, type, motion)
    │   ├── base.css                 # reset + animated gradient background
    │   ├── components.css           # buttons, HUD, targets, chips, modals…
    │   ├── animations.css           # screen transitions
    │   └── responsive.css           # tablet/desktop breakpoints
    ├── js/
    │   ├── config.js                # friend roster, captions, tunables
    │   ├── audio.js                 # synthesized sound engine
    │   ├── particles.js             # ambient floating particles
    │   ├── effects.js               # confetti / fireworks / emoji rain / toasts
    │   ├── drag.js                  # pointer-events drag engine
    │   ├── leaderboard.js           # API calls + rendering
    │   ├── boot.js                  # loading sequence
    │   ├── game.js                  # gameplay state machine
    │   └── main.js                  # screen navigation + wiring
    └── assets/
        └── images/
            ├── shravani.jpg
            ├── avani.jpg
            ├── jaggu.jpg
            ├── appu.jpg
            ├── chaitanya.jpg
            ├── rahul.jpg
            ├── krushna.jpg
            ├── prashant.jpg
            ├── sarthak_n.jpg
            ├── sarthak_d.jpg
            └── group.jpg
```

Every image above already ships with a stylised placeholder photo (neon dossier
card with initials). **Drop in real photos with the exact same filenames** to
personalize the game — no code changes needed. If a file is ever missing, the
UI gracefully falls back to the emoji + caption instead of a broken image.

---

## 🚀 Setup instructions

### 1. Prerequisites
- Node.js ≥ 18
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or any MongoDB URI)

### 2. Install dependencies
```bash
cd ah-baune-friendship-challenge
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```
Edit `.env`:
```
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/ahbaune?retryWrites=true&w=majority
PORT=5000
CLIENT_ORIGIN=http://localhost:5000
```

### 4. (Optional) Seed a few demo leaderboard rows
```bash
npm run seed
```

### 5. Run it
```bash
npm start        # production
npm run dev       # auto-restart with nodemon
```
Open **http://localhost:5000** — the Express server serves the API *and* the
static frontend from the same port, so there's nothing else to configure.

---

## 🔌 API reference

| Method | Endpoint               | Description                              |
|--------|-------------------------|-------------------------------------------|
| GET    | `/api/health`           | Health check                              |
| POST   | `/api/leaderboard`      | Submit a completed run                    |
| GET    | `/api/leaderboard/top`  | Top 10 entries, ranked by score then time |

**POST body:**
```json
{
  "playerName": "Appu",
  "score": 100,
  "correctAnswers": 10,
  "remainingLives": 3,
  "completionTime": 27
}
```
The server re-validates and clamps every field server-side (names are
regex-checked, numeric fields are range-checked against the game's own rules),
so a tampered client payload can't corrupt the leaderboard. The submit route
is also rate-limited (12 requests/minute per IP).

---

## 🎮 Gameplay rules (as configured in `public/js/config.js`)

- 60-second timer, 3 lives, 10 operatives — tune all three in `AHB_CONFIG`
- +10 points per correct match, confetti + photo/caption reveal
- Wrong match → screen shake, synthesized "fahhh" cue, lose one life
- Full clear → fireworks + emoji rain; 0 lives or timeout → mission-over screen
- Badges (`AHB_BADGES`) and the funny popups (`AHB_RANDOM_POPUPS`) are all
  data-driven — add or edit entries without touching game logic

---

## 🛠️ Customizing the roster

Everything about the 10 friends — name, emoji, caption, and photo slug — lives
in one array at the top of `public/js/config.js`:

```js
{ id: 'appu', slug: 'appu', name: 'Appu', emoji: '💃', caption: 'Camera opens... Appu automatically finds the pose. 🤳🤣' }
```

Add, remove, or rename entries there and the board, chip tray, scoring, and
badges all adapt automatically.

---

## 📱 Design notes

- Mobile-first, built and tested down to a 360px viewport, scales up to desktop
- Drag works via the Pointer Events API — no native HTML5 drag-and-drop, so it
  behaves identically on a phone, a trackpad, or a stylus
- Respects `prefers-reduced-motion` (particles, confetti, and fireworks are
  disabled automatically)
- All sound is synthesized client-side with the Web Audio API — no audio
  assets to host, and it never blocks first paint
