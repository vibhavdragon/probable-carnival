# Muth Monsters — Complete Project Handoff Prompt

Copy and paste everything below into your new AI session (along with the project folder `c:\Games\game for mobile`):

---

I am continuing development on my mobile web game **"Muth Monsters"** located at `c:\Games\game for mobile`.

### Tech Stack & How to Run
- **Backend**: Zero-dependency Node.js HTTP server (`server.js`) running on `http://localhost:3000` (`node server.js`).
  - Serves static files (`index.html`, `css/style.css`, `js/*.js`, `assets/`, `characters/`, `sounds/`).
  - `GET /api/characters`: dynamically scans `characters/` for cutouts named `Name -- Khubi.png` (or `Name__Khubi.png`).
  - `GET /api/select-sounds`: lists audio files in `sounds/` (if any exist) so missing voice clips never throw 404 console errors.
- **Frontend**: Vanilla HTML5 Canvas + ES Modules (`index.html`, `css/style.css`, `js/game.js`, `js/art.js`, `js/faces.js`, `js/audio.js`, `js/perks.js`, `manifest.json`).

### Implemented Features & Rules (Do Not Break)
1. **Main Menu & Theme**:
   - Top status bar (`🌙 3 AM EDITION • 💀 <Total Kills>` + Dark/Light Mode toggle) and animated buzzing mini-machars + twinkling stars above **Aura Farmer** (`faceMgr.slots.menu` locked to Aura Farmer) with rotating quotes (4.8s).
   - Main button: **`▶ Chalo Mare`** (opens Mode Selection).
   - **Light / Dark Mode** persisted in `localStorage`. In Dark Mode, bed shooter stickman, flying Machars, and Mummy peek render in `#f1f5f9`.
   - **Permanent Shooter Scoreboard** (`🏆 SCOREBOARD` on Home Screen -> `#overlay-scoreboard`) saved in `localStorage` (`muthmonsters_shooter_scoreboard_v1`) tracking `Best Score`, `Max Streak`, `Total Kills`, and `Runs` per shooter (never resets).

2. **Mode Selection Menu (`#screen-modes`) & 4 Playable Modes**:
   - **Classic Mode** (`bestScore_classic`): Full 3-step character selection (`Shooter` -> `Machar 1` -> `Machar 2`). 3-heart Sleep Meter, 1 Machar (`<10`) -> 2 (`>=10`) -> 3 (`>=25`), sudden bed dashes, `0.8s` hover grace, rising speed, and 20-kill `"So Jaa Bhai 😭🙏"` milestone.
   - **Mummy Aa Gayi! (Stealth Mode)** (`bestScore_stealth`): Shooter-only select + random Machars. Unpredictable 5–11s checks, `0.9s` warning (down to `0.65s`), 25% Fake-Out Double Check (`👀 STILL WATCHING!`), Machars creep at 30% speed while hiding under blanket (`Zzz...`). Touching/aiming/firing while watched triggers flying chappal & `"Caught awake by Mummy! 🩴😭"`.
   - **3 AM Boss Rush** (`bestScore_boss`): Shooter-only select. Giant bosses with `+50%` HP & `+40%` speed + Boss HP Bar cycling through **6:00 AM Alarm Clock (15 HP)** (smart sideways dodge if aimed >=0.6s, soundwave projectile), **Mega-Machar (23 HP)** (spawns mini-machars), and **The Flying Chappal (18 HP)** (twin mini-chappals + telegraph/charge, knockback on hit). No free heals: only restores +1 heart on flawless defeat.
   - **Hostel Swarm (60s Blitz)** (`bestScore_swarm`): Shooter-only select + random Machars. 60s countdown timer (red pulse last 10s), 6–8 fast erratic Machars, piercing lasers for multi-kills (`DOUBLE KILL!`, `TRIPLE KILL!`, `QUADRA KILL!`), `-3s!` penalty when Machars hit bed, and **Phone/Water** hazard decoys (`-5` points & combo break if shot).

3. **Characters, Perks & Audio**:
   - 11 characters including `Chinese Chomu -- MOMO bechta hai.png` and `Aura Farmer` (cannot be selected as Machar: `"aura to high to be a machar"`).
   - Bow-and-arrow bottom-half drag aiming + `0.65s` fire cooldown (`RECHARGING...` bar). Tighter base hitboxes (23/19px) except `Wide Beam` (`2.1x`).
   - 15 Machar entry MP3s (`enemy1_1..7.mp3`, `enemy2_1..8.mp3`) + `fire.mp3` in `assets/audio/`, plus `CHARACTER_SELECT_SOUNDS` hooks in `js/audio.js`.

### Current Request
Now help me with: [WRITE YOUR NEW IDEA HERE]
