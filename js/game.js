import { FaceManager } from './faces.js';
import { AudioManager } from './audio.js';
import { getShooterPerk, getShooterKit, getMosquitoTrait, isBarelyOnMode, isWeakAsAss } from './perks.js';
import {
  MENU_QUOTES,
  drawMenuScene,
  getBedLayout,
  drawBedAndShooter,
  getSplitScreenLayouts,
  drawSplitScreenArena,
  drawAimLine,
  drawCooldownBar,
  drawLaserBeam,
  drawFlyingEnemy,
  drawMummyPeek,
  drawWardenPeek,
  drawPowerCutOverlay,
  drawFlyingChappalSprite,
  drawBoss,
  drawProjectile,
  drawHazard,
  drawPowerup,
  drawRagdollPiece,
  drawUltimateArenaEffects,
  drawEffects,
  drawMilestoneCard,
  drawBackgroundDoodle,
} from './art.js';

const KILLS_KEY = 'mastercuter_total_kills_v1';
const BEST_SCORE_KEY = 'muthmonsters_best_score_v1';
const SCOREBOARD_KEY = 'muthmonsters_shooter_scoreboard_v1';
const THEME_KEY = 'muthmonsters_theme_v1';
const POWERS_KEY = 'powersEnabled';
const BACKGROUND_KEY = 'selectedBackground';
const BED_SKIN_KEY = 'selectedBedSkin';

const BACKGROUND_OPTIONS = [
  { id: 'default', icon: '✨', title: 'Default', desc: 'Clean original background' },
  { id: 'bedroom', icon: '🌀', title: 'Classic Bedroom', desc: 'Spinning fan & ticking wall clock' },
  { id: 'hostel', icon: '🛏️', title: 'Hostel Room', desc: 'Bunk bed, messy books & crooked poster' },
  { id: 'terrace', icon: '🌙', title: 'Chhat / Terrace', desc: 'Twinkling stars, moon & charpai' },
];

const BED_OPTIONS = [
  { id: 'default', icon: '🛏️', title: 'Classic Bed', desc: 'Original grey hostel blanket & headboard' },
  { id: 'charpai', icon: '🪢', title: 'Desi Charpai (Khatia)', desc: 'Woven rope frame & rolled gamcha pillow' },
  { id: 'machardani', icon: '🕸️', title: 'Machardani Fortress', desc: 'Protective mosquito net canopy dome' },
  { id: 'rgb', icon: '🎮', title: 'Gamer RGB Bed', desc: 'Neon cyber-frame & rainbow LED underglow' },
];

const BARELY_PANIC_ROASTS = [
  { title: '🆘 WTF KURAMA?! BACHA LE!', sub: '5-Min Hero ka stamina khatam 💀' },
  { title: '🪫 1% BATTERY — CHUD GAYE GURU!', sub: 'Barely On Mode begging for carry 😭' },
  { title: '🤡 AURA ZERO! CALL LOMDI!', sub: 'Skill issue overload — tap to beg 🦊' },
  { title: '😭 5 MIN BAAKI HAI BHAI?!', sub: 'Fraud alert — panic nuke ready 🔥' },
  { title: '💤 SO JAA 5-MIN HERO!', sub: 'Kurama bhi sharma gaya tujhpe 💀' },
];

const KURAMA_FREEZE_LINES = [
  'KURAMA: YE KYA 5-MIN BAKCHODI HAI?! 😭',
  '5-MIN HERO FIRSE BHEEK MANG RAHA 💀',
  'KURAMA: SO JAA BHAI, MAIN DEKHTA HUN 🦊',
  'BATTERY 0%! EMERGENCY LOMDI TAX 🔥',
];

const KURAMA_NUKE_FLOATERS = [
  '🦊 KURAMA SAVED YOU AGAIN! 💀',
  '💨 VAPORIZED! +LOMDI TAX 😭',
  '🔥 5-MIN HERO CARRIED BY KURAMA!',
  '🪫 BATTERY CHARGED BY LOMDI! 🦊',
];
const MILESTONE_INTERVAL = 20;
const FIRE_COOLDOWN = 0.65;
const MIN_PULL_DIST = 24;
const MAX_PULL_DIST = 120;
const MAX_PARTICLES = 90;
const MAX_RAGDOLLS = 36;
const MAX_LASERS = 18;

const GAME_MODES = [
  {
    id: 'classic',
    icon: '🌙',
    title: 'Classic Mode',
    desc: 'Endless late-night survival. 3 hearts, rising speed, chase the high score.',
    storageKey: 'bestScore_classic',
  },
  {
    id: 'stealth',
    icon: '👀',
    title: 'Mummy Aa Gayi!',
    desc: 'Pretend to sleep when Mummy checks the door—get caught aiming and eat a chappal.',
    storageKey: 'bestScore_stealth',
  },
  {
    id: 'boss',
    icon: '👹',
    title: '3 AM Boss Rush',
    desc: 'Take down giant late-night bosses with health bars. Perks shine here.',
    storageKey: 'bestScore_boss',
  },
  {
    id: 'swarm',
    icon: '⚡',
    title: 'Hostel Swarm (60s Blitz)',
    desc: '60 seconds, zero hearts, pure chaos. Piercing lasers for massive multi-kills.',
    storageKey: 'bestScore_swarm',
  },
  {
    id: 'passplay',
    icon: '📱',
    title: 'Pass & Play (1v1)',
    desc: 'Take turns on one phone. 60 seconds each, random mosquitoes, highest score wins.',
    storageKey: 'bestScore_passplay',
    isPvp: true,
    badge: '👥 60s EACH',
  },
  {
    id: 'splitscreen',
    icon: '⚔️',
    title: 'Split-Screen 1v1',
    desc: 'Two players, one screen. Hold opposite ends of the phone and steal each other\'s kills.',
    storageKey: 'bestScore_splitscreen',
    isPvp: true,
    badge: '⚔️ SAME SCREEN',
  },
];

const LOSER_ROASTS = [
  'Skill issue detected 💀',
  'So jaa bhai, tere bas ka nahi 😭',
  'Machar bhi has rahe honge tujhpe 🦟😂',
  'Aim assist lagwa le bhai 🎯😭',
  'Chappal se khel leta isse achha 🩴💀',
];

function getModeConfig(modeId) {
  return GAME_MODES.find((m) => m.id === modeId) || GAME_MODES[0];
}

const CONFETTI_COLORS = ['#ef4444', '#facc15', '#fb7185', '#6b7280', '#f97316', '#38bdf8', '#141414'];

const SELECT_STEPS = [
  {
    role: 'shooter',
    title: 'Choose Shooter',
    sub: 'Bed pe let ke laser maarega',
    nextLabel: 'NEXT: MACHAR 1 →',
  },
  {
    role: 'mosquito1',
    title: 'Choose Machar 1',
    sub: 'Pehla udne wala target',
    nextLabel: 'NEXT: MACHAR 2 →',
  },
  {
    role: 'mosquito2',
    title: 'Choose Machar 2',
    sub: 'Doosra udne wala target',
    nextLabel: '▶ START GAME',
  },
];

function isAuraFarmer(ch) {
  return Boolean(ch && ch.name && ch.name.trim().toLowerCase() === 'aura farmer');
}

function rayCircleHit(rx, ry, dx, dy, cx, cy, radius) {
  const fx = cx - rx;
  const fy = cy - ry;
  const t = fx * dx + fy * dy;
  if (t < 0) return null;
  const px = rx + dx * t;
  const py = ry + dy * t;
  const dist = Math.hypot(px - cx, py - cy);
  if (dist <= radius) {
    return { t, hx: px, hy: py };
  }
  return null;
}

function raySegmentCircleHit(rx, ry, dx, dy, maxDist, cx, cy, radius) {
  const fx = cx - rx;
  const fy = cy - ry;
  const t = fx * dx + fy * dy;
  if (t < 0 || t > maxDist) return null;
  const px = rx + dx * t;
  const py = ry + dy * t;
  const dist = Math.hypot(px - cx, py - cy);
  if (dist <= radius) {
    return { t, hx: px, hy: py };
  }
  return null;
}

class MuthMonstersGame {
  constructor() {
    this.faces = new FaceManager();
    this.audio = new AudioManager();

    this.state = 'LOADING';
    this.gameMode = 'classic';
    this.theme = this._loadTheme();
    this.powersEnabled = this._loadPowersEnabled();
    this.selectedBackground = this._loadSelectedBackground();
    this.selectedBedSkin = this._loadSelectedBedSkin();
    this.totalKills = this._loadKills();
    this.modeBestScores = this._loadModeBestScores();
    this.bestScore = this._loadBestScore();
    this.scoreboard = this._loadScoreboard();
    this.score = 0;
    this.hearts = 3;
    this.combo = 0;
    this.lastHitBy = null;
    this.isNewBest = false;
    this.lastMilestoneShownAt = this.totalKills >= MILESTONE_INTERVAL ? Math.floor(this.totalKills / MILESTONE_INTERVAL) * MILESTONE_INTERVAL : 0;

    this.time = 0;
    this.lastFrame = performance.now();

    // Menu state
    this.menuQuoteIdx = 0;
    this.menuQuoteTimer = 0;

    // Character selection state
    this.selectStepIdx = 0;
    this.pickedCharacters = [null, null, null];
    this.highlightedChar = null;

    // Gameplay state
    this.enemies = [];
    this.macharDeck = [];
    this.lastDeckMacharId = null;
    this.spawnTimer = 0.4;
    this.lastEnemyRole = 'mosquito2';
    this.isAiming = false;
    this.activeAimPointerId = null;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.dragCurX = 0;
    this.dragCurY = 0;
    this.aimDirX = 0;
    this.aimDirY = -1;
    this.pullDist = 0;
    this.hasAimedOnce = false;
    this.fireTimer = 0;
    this.cooldownTimer = 0;
    this.activeFireCooldown = FIRE_COOLDOWN;
    this.auraClutchCooldown = 0;
    this.shakeTimer = 0;
    this.bedShakeTimer = 0;
    this.lasers = [];
    this.ragdolls = [];
    this.effects = {
      rings: [],
      shockwaves: [],
      particles: [],
      floaters: [],
    };

    // Ultimate system state
    this.ultCharge = 0;
    this.activeUltId = null;
    this.ultTimer = 0;
    this.ultDuration = 0;
    this.gunAutoTimer = 0;
    this.gunAngle = -Math.PI * 0.5;
    this.gunFlashTimer = 0;
    this.weakShotCount = 0;
    this.cloneFireTimer = 0;
    this.ultFlashTimeout = null;
    this.milestoneTimeout = null;
    this.damageFlashTimeout = null;
    this.killsBumpTimeout = null;
    this.comboBumpTimeout = null;
    this.memeToastTimeout = null;

    // Stealth mode state
    this.stealthPhase = 'IDLE'; // 'IDLE' | 'WARNING' | 'WATCHING' | 'FAKEOUT_WAIT' | 'CAUGHT'
    this.stealthTimer = 7;
    this.stealthIsFakeout = false;
    this.stealthInspector = 'mummy';
    this.chappalAttack = null;

    // Hostile room events state ("Light Chali Gayi" & "Hostel Warden")
    this.powerCutTimer = 0;
    this.powerCutCooldown = 20;
    this.wardenPhase = 'IDLE'; // 'IDLE' | 'WARNING' | 'WATCHING'
    this.wardenTimer = 26;
    this.wardenBustedThisVisit = false;

    // Barely On Mode Kurama Panic state
    this.kuramaPanicUsed = false;
    this.kuramaPanicFreezeTimer = 0;
    this.panicWasVisible = false;
    this.panicRoastTimer = 0;
    this.panicRoastIdx = 0;
    this.panicRoastTimer = 0;
    this.kuramaFreezeIdx = 0;
    this.kuramaFloaterIdx = 0;

    // Boss mode state
    this.boss = null;
    this.bossIdx = 0;
    this.bossCycle = 0;
    this.bossSpawnTimer = 0.6;
    this.bossMiniTimer = 3.5;
    this.bossDamagedPlayer = false;
    this.projectiles = [];

    // Swarm mode state
    this.swarmTimer = 60.0;
    this.hazards = [];
    this.hazardSpawnTimer = 4.5;

    // Power-up drops state
    this.powerups = [];
    this.powerupSpawnTimer = 15 + Math.random() * 7;
    this.chaiBuffTimer = 0;

    // 1v1 PvP state
    this.pvpTurn = 1;
    this.p1Shooter = null;
    this.p2Shooter = null;
    this.p1Score = 0;
    this.p2Score = 0;
    this.splitPlayers = {
      1: this._makeEmptySplitPlayer(1),
      2: this._makeEmptySplitPlayer(2),
    };

    this._bindDOM();
    this._applyTheme(this.theme);
    this._bindEvents();
  }

  _makeEmptySplitPlayer(pIdx) {
    return {
      score: 0,
      fireTimer: 0,
      cooldownTimer: 0,
      activeCooldown: FIRE_COOLDOWN,
      chaiBuffTimer: 0,
      aim: {
        active: false,
        pointerId: null,
        startX: 0,
        startY: 0,
        curX: 0,
        curY: 0,
        dirX: 0,
        dirY: pIdx === 1 ? -1 : 1,
        pullDist: 0,
      },
    };
  }

  _loadTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  _loadPowersEnabled() {
    try {
      return localStorage.getItem(POWERS_KEY) === 'true';
    } catch {
      return false;
    }
  }

  _savePowersEnabled(enabled) {
    this.powersEnabled = Boolean(enabled);
    try {
      localStorage.setItem(POWERS_KEY, this.powersEnabled ? 'true' : 'false');
    } catch {
      // Ignore
    }
  }

  _loadSelectedBackground() {
    try {
      const val = localStorage.getItem(BACKGROUND_KEY) || 'default';
      return BACKGROUND_OPTIONS.some((o) => o.id === val) ? val : 'default';
    } catch {
      return 'default';
    }
  }

  _saveSelectedBackground(bgId) {
    this.selectedBackground = BACKGROUND_OPTIONS.some((o) => o.id === bgId) ? bgId : 'default';
    try {
      localStorage.setItem(BACKGROUND_KEY, this.selectedBackground);
    } catch {
      // Ignore
    }
  }

  _loadSelectedBedSkin() {
    try {
      const val = localStorage.getItem(BED_SKIN_KEY) || 'default';
      return BED_OPTIONS.some((o) => o.id === val) ? val : 'default';
    } catch {
      return 'default';
    }
  }

  _saveSelectedBedSkin(bedId) {
    this.selectedBedSkin = BED_OPTIONS.some((o) => o.id === bedId) ? bedId : 'default';
    try {
      localStorage.setItem(BED_SKIN_KEY, this.selectedBedSkin);
    } catch {
      // Ignore
    }
  }

  _applyTheme(theme) {
    this.theme = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', this.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', this.theme === 'dark' ? '#0f1420' : '#ffffff');
    }
    if (this.themeIcon && this.themeLabel) {
      if (this.theme === 'dark') {
        this.themeIcon.textContent = '☀️';
        this.themeLabel.textContent = 'Light';
      } else {
        this.themeIcon.textContent = '🌙';
        this.themeLabel.textContent = 'Dark';
      }
    }
    try {
      localStorage.setItem(THEME_KEY, this.theme);
    } catch {
      // Ignore
    }
  }

  _loadKills() {
    try {
      const val = parseInt(localStorage.getItem(KILLS_KEY) || '0', 10);
      return Number.isFinite(val) && val >= 0 ? val : 0;
    } catch {
      return 0;
    }
  }

  _saveKills() {
    try {
      localStorage.setItem(KILLS_KEY, String(this.totalKills));
    } catch {
      // Ignore
    }
  }

  _loadBestScore() {
    try {
      const val = parseInt(localStorage.getItem(BEST_SCORE_KEY) || '0', 10);
      const maxMode = Math.max(0, ...Object.values(this.modeBestScores || {}));
      return Math.max(Number.isFinite(val) && val >= 0 ? val : 0, maxMode);
    } catch {
      return 0;
    }
  }

  _saveBestScore() {
    try {
      localStorage.setItem(BEST_SCORE_KEY, String(this.bestScore));
    } catch {
      // Ignore
    }
  }

  _loadModeBestScores() {
    const res = {};
    for (const m of GAME_MODES) {
      let val = 0;
      try {
        val = parseInt(localStorage.getItem(m.storageKey) || '0', 10);
        if (!Number.isFinite(val) || val < 0) val = 0;
        if (m.id === 'classic' && val === 0) {
          const legacy = parseInt(localStorage.getItem(BEST_SCORE_KEY) || '0', 10);
          if (Number.isFinite(legacy) && legacy > 0) val = legacy;
        }
      } catch {
        val = 0;
      }
      res[m.id] = val;
    }
    return res;
  }

  _getCurrentModeBest() {
    return this.modeBestScores[this.gameMode] || 0;
  }

  _saveModeBestScore(scoreVal) {
    const cfg = getModeConfig(this.gameMode);
    if (scoreVal > (this.modeBestScores[this.gameMode] || 0)) {
      this.modeBestScores[this.gameMode] = scoreVal;
      this.isNewBest = true;
      try {
        localStorage.setItem(cfg.storageKey, String(scoreVal));
      } catch {
        // Ignore
      }
    }
    if (scoreVal > this.bestScore) {
      this.bestScore = scoreVal;
      this._saveBestScore();
    }
  }

  _loadScoreboard() {
    try {
      const raw = localStorage.getItem(SCOREBOARD_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  _saveScoreboard() {
    try {
      localStorage.setItem(SCOREBOARD_KEY, JSON.stringify(this.scoreboard));
    } catch {
      // Ignore
    }
  }

  _getShooterStatsEntry(ch) {
    if (!ch) return null;
    const key = (ch.name || ch.id || '').trim().toLowerCase();
    if (!key) return null;
    if (!this.scoreboard[key]) {
      this.scoreboard[key] = {
        name: ch.name,
        image: ch.image,
        bestScore: 0,
        maxStreak: 0,
        totalKills: 0,
        gamesPlayed: 0,
      };
    } else {
      this.scoreboard[key].name = ch.name;
      this.scoreboard[key].image = ch.image;
    }
    return this.scoreboard[key];
  }

  _recordShooterGameStart() {
    const entry = this._getShooterStatsEntry(this.faces.slots.shooter?.character);
    if (!entry) return;
    entry.gamesPlayed += 1;
    this._saveScoreboard();
  }

  _recordShooterKill(runScore, streak) {
    const entry = this._getShooterStatsEntry(this.faces.slots.shooter?.character);
    if (!entry) return;
    entry.totalKills += 1;
    if (runScore > entry.bestScore) entry.bestScore = runScore;
    if (streak > entry.maxStreak) entry.maxStreak = streak;
    this._saveScoreboard();
  }

  _bindDOM() {
    this.screens = {
      LOADING: document.getElementById('screen-loading'),
      MENU: document.getElementById('screen-menu'),
      MODES: document.getElementById('screen-modes'),
      SELECT: document.getElementById('screen-select'),
      GAME: document.getElementById('screen-game'),
    };
    this.overlays = {
      PAUSED: document.getElementById('overlay-pause'),
      MILESTONE: document.getElementById('overlay-milestone'),
      GAMEOVER: document.getElementById('overlay-gameover'),
      SCOREBOARD: document.getElementById('overlay-scoreboard'),
      SETTINGS: document.getElementById('overlay-settings'),
      HANDOFF: document.getElementById('overlay-handoff'),
      PVP_RESULT: document.getElementById('overlay-pvp-result'),
      DEV_GATE: document.getElementById('overlay-dev-gate'),
    };

    this.loadingFill = document.getElementById('loading-fill');
    this.loadingPct = document.getElementById('loading-pct');

    this.bgDoodleCanvas = document.getElementById('bg-doodle-canvas');
    this.bgDoodleCtx = this.bgDoodleCanvas ? this.bgDoodleCanvas.getContext('2d') : null;

    this.btnSettings = document.getElementById('btn-settings');
    this.btnSettingsClose = document.getElementById('btn-settings-close');
    this.bgOptionsList = document.getElementById('bg-options-list');
    this.bedOptionsList = document.getElementById('bed-options-list');

    this.btnThemeToggle = document.getElementById('btn-theme-toggle');
    this.themeIcon = document.getElementById('theme-icon');
    this.themeLabel = document.getElementById('theme-label');

    this.menuCanvas = document.getElementById('menu-canvas');
    this.menuCtx = this.menuCanvas.getContext('2d');

    this.gameCanvas = document.getElementById('game-canvas');
    this.gameCtx = this.gameCanvas.getContext('2d');

    this.milestoneCanvas = document.getElementById('milestone-canvas');
    this.milestoneCtx = this.milestoneCanvas.getContext('2d');

    this.hudKills = document.getElementById('hud-kills');
    this.hudBest = document.getElementById('hud-best');
    this.hudCombo = document.getElementById('hud-combo');
    this.hudModeBadge = document.getElementById('hud-mode-badge');
    this.menuBestScore = document.getElementById('menu-best-score');
    this.menuTotalKills = document.getElementById('menu-total-kills');
    this.damageFlash = document.getElementById('damage-flash');
    this.sleepMeterWrap = document.getElementById('sleep-meter-wrap');
    this.swarmTimerWrap = document.getElementById('swarm-timer-wrap');
    this.swarmTimerVal = document.getElementById('swarm-timer-val');
    this.stealthBanner = document.getElementById('stealth-banner');
    this.roomEventBanner = document.getElementById('room-event-banner');
    this.bossHud = document.getElementById('boss-hud');
    this.bossNameEl = document.getElementById('boss-name');
    this.bossHpTextEl = document.getElementById('boss-hp-text');
    this.bossHpFillEl = document.getElementById('boss-hp-fill');
    this.heartIcons = Array.from(document.querySelectorAll('#sleep-hearts .heart-icon'));
    this.aimHint = document.getElementById('aim-hint');
    this.chaiBuffPill = document.getElementById('chai-buff-pill');
    this.panicHud = document.getElementById('panic-hud');
    this.btnKuramaPanic = document.getElementById('btn-kurama-panic');
    this.panicBtnTitle = document.getElementById('panic-btn-title');
    this.panicBtnSub = document.getElementById('panic-btn-sub');
    this.kuramaFreezeOverlay = document.getElementById('kurama-freeze-overlay');
    this.kuramaFreezeRoast = document.getElementById('kurama-freeze-roast');
    this.splitHud = document.getElementById('split-hud');
    this.splitP1ScoreEl = document.getElementById('split-p1-score');
    this.splitP2ScoreEl = document.getElementById('split-p2-score');
    this.splitTimerPill = document.getElementById('split-timer-pill');

    // Ultimate HUD elements
    this.ultFlash = document.getElementById('ult-flash');
    this.ultRageEdge = document.getElementById('ult-rage-edge');
    this.ultHud = document.getElementById('ult-hud');
    this.ultActiveBar = document.getElementById('ult-active-bar');
    this.ultActiveLabel = document.getElementById('ult-active-label');
    this.ultActiveSecs = document.getElementById('ult-active-secs');
    this.ultActiveFill = document.getElementById('ult-active-fill');
    this.btnUlt = document.getElementById('btn-ult');
    this.ultBtnLabel = document.getElementById('ult-btn-label');
    this.ultBtnPct = document.getElementById('ult-btn-pct');
    this.ultChargeFill = document.getElementById('ult-charge-fill');

    this.btnPlay = document.getElementById('btn-play');
    this.btnModesBack = document.getElementById('btn-modes-back');
    this.modesGrid = document.getElementById('modes-grid');
    this.btnScoreboard = document.getElementById('btn-scoreboard');
    this.btnScoreboardClose = document.getElementById('btn-scoreboard-close');
    this.scoreboardList = document.getElementById('scoreboard-list');
    this.devGatePanel = document.getElementById('dev-gate-panel');
    this.devGateTitle = document.getElementById('dev-gate-title');
    this.btnDevYes = document.getElementById('btn-dev-yes');
    this.btnDevNo = document.getElementById('btn-dev-no');
    this.btnDevSecret = document.getElementById('btn-dev-secret');
    this.btnPause = document.getElementById('btn-pause');
    this.btnResume = document.getElementById('btn-resume');
    this.btnMainMenu = document.getElementById('btn-main-menu');
    this.btnSleepOk = document.getElementById('btn-sleep-ok');
    this.btnSleepNo = document.getElementById('btn-sleep-no');
    this.btnPlayAgain = document.getElementById('btn-play-again');
    this.btnChangeMode = document.getElementById('btn-change-mode');
    this.btnChangeChars = document.getElementById('btn-change-chars');

    this.gameoverModeName = document.getElementById('gameover-mode-name');
    this.gameoverTitle = document.getElementById('gameover-title');
    this.gameoverKillerCard = document.getElementById('gameover-killer-card');
    this.gameoverKillerImg = document.getElementById('gameover-killer-img');
    this.gameoverKillerText = document.getElementById('gameover-killer-text');
    this.gameoverMemeWrap = document.getElementById('gameover-meme-wrap');
    this.gameoverMemeCaption = document.getElementById('gameover-meme-caption');
    this.gameoverScoreEl = document.getElementById('gameover-score');
    this.gameoverBestEl = document.getElementById('gameover-best');
    this.gameoverNewBestEl = document.getElementById('gameover-new-best');

    this.memeReactionToast = document.getElementById('meme-reaction-toast');
    this.memeToastImg = document.getElementById('meme-toast-img');
    this.memeToastText = document.getElementById('meme-toast-text');

    // Handoff & 1v1 Results DOM
    this.handoffP1Img = document.getElementById('handoff-p1-img');
    this.handoffP1Name = document.getElementById('handoff-p1-name');
    this.handoffP1Score = document.getElementById('handoff-p1-score');
    this.btnPassToP2 = document.getElementById('btn-pass-to-p2');

    this.pvpModeBadge = document.getElementById('pvp-mode-badge');
    this.pvpWinnerTitle = document.getElementById('pvp-winner-title');
    this.pvpCard1 = document.getElementById('pvp-card-1');
    this.pvpCard2 = document.getElementById('pvp-card-2');
    this.pvpImg1 = document.getElementById('pvp-img-1');
    this.pvpImg2 = document.getElementById('pvp-img-2');
    this.pvpName1 = document.getElementById('pvp-name-1');
    this.pvpName2 = document.getElementById('pvp-name-2');
    this.pvpScore1 = document.getElementById('pvp-score-1');
    this.pvpScore2 = document.getElementById('pvp-score-2');
    this.pvpMemeImg = document.getElementById('pvp-meme-img');
    this.pvpRoastBox = document.getElementById('pvp-roast-box');
    this.btnPvpRematch = document.getElementById('btn-pvp-rematch');
    this.btnPvpChangeMode = document.getElementById('btn-pvp-change-mode');
    this.btnPvpMenu = document.getElementById('btn-pvp-menu');

    // Selection screen elements
    this.btnSelectBack = document.getElementById('btn-select-back');
    this.btnSelectNext = document.getElementById('btn-select-next');
    this.powersToggleWrap = document.getElementById('powers-toggle-wrap');
    this.togglePowers = document.getElementById('toggle-powers');
    this.selectStepTitle = document.getElementById('select-step-title');
    this.selectStepSub = document.getElementById('select-step-sub');
    this.selectNextLabel = document.getElementById('select-next-label');
    this.spotlightImg = document.getElementById('spotlight-img');
    this.spotlightName = document.getElementById('spotlight-name');
    this.spotlightKhubi = document.getElementById('spotlight-khubi');
    this.spotlightPerk = document.getElementById('spotlight-perk');
    this.spotlightLaser = document.getElementById('spotlight-laser');
    this.spotlightUlt = document.getElementById('spotlight-ult');
    this.selectGrid = document.getElementById('select-grid');
    this.stepPills = Array.from(document.querySelectorAll('.step-pill'));
    this.stepThumbs = [
      document.getElementById('step-thumb-0'),
      document.getElementById('step-thumb-1'),
      document.getElementById('step-thumb-2'),
    ];
  }

  _bindEvents() {
    window.addEventListener('resize', () => this._resizeCanvases());

    if (this.btnSettings) {
      this.btnSettings.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playUiTap();
        this.openSettings();
      });
    }
    if (this.btnSettingsClose) {
      this.btnSettingsClose.addEventListener('click', () => {
        this.audio.playUiTap();
        this._hideOverlay(this.overlays.SETTINGS);
      });
    }

    this.btnThemeToggle.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playUiTap();
      this._applyTheme(this.theme === 'dark' ? 'light' : 'dark');
    });

    this.btnPlay.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playUiTap();
      this.openModeSelect();
    });

    this.btnModesBack.addEventListener('click', () => {
      this.audio.playUiTap();
      this.goToMenu();
    });

    this.btnScoreboard.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playUiTap();
      this.openScoreboard();
    });

    this.btnScoreboardClose.addEventListener('click', () => {
      this.audio.playUiTap();
      this._hideOverlay(this.overlays.SCOREBOARD);
    });

    this.btnSelectBack.addEventListener('click', () => {
      this.audio.playUiTap();
      if (this.gameMode === 'splitscreen' && this.pvpTurn === 2) {
        this.pvpTurn = 1;
        this._renderSelectStep();
      } else if (this.selectStepIdx > 0) {
        this.pickedCharacters[this.selectStepIdx] = null;
        this.selectStepIdx -= 1;
        this.pickedCharacters[this.selectStepIdx] = null;
        this._renderSelectStep();
      } else {
        this.openModeSelect();
      }
    });

    this.btnSelectNext.addEventListener('click', () => {
      this.audio.playUiTap();
      if (!this.highlightedChar) return;
      if (this.selectStepIdx === 0 && isAuraFarmer(this.highlightedChar)) {
        this.openDevGate();
        return;
      }
      this._confirmCharacterSelection();
    });

    if (this.btnDevYes) {
      this.btnDevYes.addEventListener('click', () => {
        this.audio.playDevDeny();
        if (this.devGateTitle) {
          this.devGateTitle.textContent = 'NO YOU ARE NOT!';
          this.devGateTitle.classList.add('denied');
        }
        if (this.devGatePanel) {
          this.devGatePanel.classList.remove('trap-bounce');
          void this.devGatePanel.offsetWidth;
          this.devGatePanel.classList.add('trap-bounce');
        }
      });
    }

    if (this.btnDevNo) {
      this.btnDevNo.addEventListener('click', () => {
        this.audio.playUiTap();
        this._hideOverlay(this.overlays.DEV_GATE);
        const fallback = this.faces.roster.find((c) => !this._isBlockedForCurrentStep(c) && !isAuraFarmer(c));
        if (fallback) {
          this.highlightedChar = fallback;
          this._updateSpotlight(true);
          this._renderCharacterGrid(fallback.id, false);
        }
      });
    }

    if (this.btnDevSecret) {
      this.btnDevSecret.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.audio.playStealthSafe();
        this._hideOverlay(this.overlays.DEV_GATE);
        this._confirmCharacterSelection();
      });
    }

    this.btnPause.addEventListener('pointerdown', (ev) => {
      ev.stopPropagation();
    });
    this.btnPause.addEventListener('click', () => {
      if (this.state !== 'PLAYING') return;
      this.audio.playUiTap();
      this.pauseGame();
    });

    this.btnResume.addEventListener('click', () => {
      this.audio.playUiTap();
      this.resumeGame();
    });

    this.btnMainMenu.addEventListener('click', () => {
      this.audio.playUiTap();
      this.goToMenu();
    });

    this.btnSleepOk.addEventListener('click', () => {
      this.audio.playUiTap();
      this.goToMenu();
    });

    this.btnSleepNo.addEventListener('click', () => {
      this.audio.playUiTap();
      this.dismissMilestone();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      this.audio.playUiTap();
      this.startGame();
    });

    this.btnChangeMode.addEventListener('click', () => {
      this.audio.playUiTap();
      this.openModeSelect();
    });

    this.btnChangeChars.addEventListener('click', () => {
      this.audio.playUiTap();
      this.openCharacterSelect();
    });

    if (this.btnPassToP2) {
      this.btnPassToP2.addEventListener('click', () => {
        this.audio.playUiTap();
        this.pvpTurn = 2;
        this.openCharacterSelect();
      });
    }
    if (this.btnPvpRematch) {
      this.btnPvpRematch.addEventListener('click', () => {
        this.audio.playUiTap();
        this._rematchPvp();
      });
    }
    if (this.btnPvpChangeMode) {
      this.btnPvpChangeMode.addEventListener('click', () => {
        this.audio.playUiTap();
        this.openModeSelect();
      });
    }
    if (this.btnPvpMenu) {
      this.btnPvpMenu.addEventListener('click', () => {
        this.audio.playUiTap();
        this.goToMenu();
      });
    }

    if (this.togglePowers) {
      this.togglePowers.checked = this.powersEnabled;
      this.togglePowers.addEventListener('change', () => {
        this.audio.unlock();
        this.audio.playUiTap();
        this._savePowersEnabled(this.togglePowers.checked);
        this._updateSpotlight(false);
        this._renderCharacterGrid(null);
      });
    }

    if (this.btnUlt) {
      this.btnUlt.addEventListener('touchstart', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
      }, { passive: false });
      this.btnUlt.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        this.audio.unlock();
        this.activateUltimate();
      });
      this.btnUlt.addEventListener('click', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
      });
    }

    if (this.btnKuramaPanic) {
      this.btnKuramaPanic.addEventListener('touchstart', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
      }, { passive: false });
      this.btnKuramaPanic.addEventListener('pointerdown', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        this.audio.unlock();
        this.activateKuramaPanic();
      });
      this.btnKuramaPanic.addEventListener('click', (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
      });
    }

    const toLocalCoords = (ev) => {
      const rect = this.gameCanvas.getBoundingClientRect();
      return {
        x: ev.clientX - rect.left,
        y: ev.clientY - rect.top,
      };
    };

    const updatePullAim = (pos) => {
      const perk = getShooterPerk(this.faces.slots.shooter?.character);
      if (perk.id === 'sniper') {
        this.dragCurX += (pos.x - this.dragCurX) * 0.25;
        this.dragCurY += (pos.y - this.dragCurY) * 0.25;
      } else {
        this.dragCurX = pos.x;
        this.dragCurY = pos.y;
      }
      const pullDx = this.dragStartX - this.dragCurX;
      const pullDy = this.dragStartY - this.dragCurY;
      this.pullDist = Math.hypot(pullDx, pullDy);
      if (this.pullDist >= 4) {
        let ux = pullDx / this.pullDist;
        let uy = pullDy / this.pullDist;
        // Clamp so bow always aims upward into the playfield
        if (uy > -0.18) {
          uy = -0.18;
          const n = Math.hypot(ux, uy) || 1;
          ux /= n;
          uy /= n;
        }
        this.aimDirX = ux;
        this.aimDirY = uy;
      }
    };

    const updateSplitPullAim = (pIdx, pos) => {
      const sp = this.splitPlayers[pIdx];
      const aim = sp.aim;
      const shooter = pIdx === 1 ? this.p1Shooter : this.p2Shooter;
      const perk = getShooterPerk(shooter);
      if (perk.id === 'sniper') {
        aim.curX += (pos.x - aim.curX) * 0.25;
        aim.curY += (pos.y - aim.curY) * 0.25;
      } else {
        aim.curX = pos.x;
        aim.curY = pos.y;
      }
      const pullDx = aim.startX - aim.curX;
      const pullDy = aim.startY - aim.curY;
      aim.pullDist = Math.hypot(pullDx, pullDy);
      if (aim.pullDist >= 4) {
        let ux = pullDx / aim.pullDist;
        let uy = pullDy / aim.pullDist;
        if (pIdx === 1) {
          if (uy > -0.18) {
            uy = -0.18;
            const n = Math.hypot(ux, uy) || 1;
            ux /= n;
            uy /= n;
          }
        } else {
          if (uy < 0.18) {
            uy = 0.18;
            const n = Math.hypot(ux, uy) || 1;
            ux /= n;
            uy /= n;
          }
        }
        aim.dirX = ux;
        aim.dirY = uy;
      }
    };

    this.gameCanvas.addEventListener('pointerdown', (ev) => {
      if (this.state !== 'PLAYING') return;
      this.audio.unlock();
      const pos = toLocalCoords(ev);
      const h = this.gameCanvas._logicalH || 800;

      if (this.gameMode === 'splitscreen') {
        const pIdx = pos.y >= h * 0.5 ? 1 : 2;
        const aim = this.splitPlayers[pIdx].aim;
        if (aim.active) return;
        try { this.gameCanvas.setPointerCapture(ev.pointerId); } catch {}
        aim.active = true;
        aim.pointerId = ev.pointerId;
        aim.startX = pos.x;
        aim.startY = pos.y;
        aim.curX = pos.x;
        aim.curY = pos.y;
        aim.pullDist = 0;
        aim.dirX = 0;
        aim.dirY = pIdx === 1 ? -1 : 1;
        return;
      }

      if (this.gameMode === 'stealth' && this.stealthPhase === 'WATCHING') {
        this._triggerMummyCatch();
        return;
      }

      // Require dragging on the bottom part of the screen to prevent spam-clicking enemies
      if (pos.y < h * 0.45) {
        const s = Math.min((this.gameCanvas._logicalW || 400) / 420, h / 860);
        this.effects.floaters.push({
          text: 'DRAG BOTTOM TO SHOOT!',
          x: (this.gameCanvas._logicalW || 400) * 0.5,
          y: h * 0.42,
          vy: -28 * s,
          timer: 0.7,
          duration: 0.7,
        });
        return;
      }

      try { this.gameCanvas.setPointerCapture(ev.pointerId); } catch {}
      if (this.isAiming) return;
      this.isAiming = true;
      this.activeAimPointerId = ev.pointerId;
      this.dragStartX = pos.x;
      this.dragStartY = pos.y;
      this.dragCurX = pos.x;
      this.dragCurY = pos.y;
      this.pullDist = 0;
      this.aimDirX = 0;
      this.aimDirY = -1;
    });

    this.gameCanvas.addEventListener('pointermove', (ev) => {
      if (this.state !== 'PLAYING') return;
      const pos = toLocalCoords(ev);
      if (this.gameMode === 'splitscreen') {
        for (const pIdx of [1, 2]) {
          const aim = this.splitPlayers[pIdx].aim;
          if (aim.active && aim.pointerId === ev.pointerId) {
            updateSplitPullAim(pIdx, pos);
            if (aim.pullDist >= MIN_PULL_DIST && !this.hasAimedOnce) {
              this.hasAimedOnce = true;
              this.aimHint.classList.add('hidden');
            }
          }
        }
        return;
      }
      if (!this.isAiming || (this.activeAimPointerId !== null && ev.pointerId !== this.activeAimPointerId)) return;
      updatePullAim(pos);
      if (this.pullDist >= MIN_PULL_DIST && !this.hasAimedOnce) {
        this.hasAimedOnce = true;
        this.aimHint.classList.add('hidden');
      }
    });

    const endAim = (ev) => {
      if (this.gameMode === 'splitscreen') {
        for (const pIdx of [1, 2]) {
          const sp = this.splitPlayers[pIdx];
          if (sp.aim.active && sp.aim.pointerId === ev.pointerId) {
            if (ev && Number.isFinite(ev.clientX)) updateSplitPullAim(pIdx, toLocalCoords(ev));
            sp.aim.active = false;
            sp.aim.pointerId = null;
            if (this.state === 'PLAYING' && sp.aim.pullDist >= MIN_PULL_DIST && sp.cooldownTimer <= 0) {
              this._fireSplitLaser(pIdx);
            }
            sp.aim.pullDist = 0;
          }
        }
        return;
      }
      if (!this.isAiming || (this.activeAimPointerId !== null && ev.pointerId !== this.activeAimPointerId)) return;
      if (ev && Number.isFinite(ev.clientX)) {
        updatePullAim(toLocalCoords(ev));
      }
      this.isAiming = false;
      this.activeAimPointerId = null;
      if (this.state === 'PLAYING' && this.pullDist >= MIN_PULL_DIST && this.cooldownTimer <= 0) {
        this.fireLaser();
      }
      this.pullDist = 0;
    };

    this.gameCanvas.addEventListener('pointerup', endAim);
    this.gameCanvas.addEventListener('pointercancel', (ev) => {
      if (this.gameMode === 'splitscreen') {
        for (const pIdx of [1, 2]) {
          const aim = this.splitPlayers[pIdx].aim;
          if (aim.pointerId === ev.pointerId) {
            aim.active = false;
            aim.pointerId = null;
            aim.pullDist = 0;
          }
        }
        return;
      }
      if (this.activeAimPointerId === null || ev.pointerId === this.activeAimPointerId) {
        this.isAiming = false;
        this.activeAimPointerId = null;
        this.pullDist = 0;
      }
    });

    const handleAppHidden = () => {
      this._cancelAllAims();
      if (this.state === 'PLAYING') {
        this.pauseGame();
      } else {
        this.audio.suspend();
      }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        handleAppHidden();
      } else if (this.state !== 'PAUSED') {
        this.audio.resumeContext();
      }
    });

    window.addEventListener('pagehide', handleAppHidden);
    window.addEventListener('blur', () => {
      this._cancelAllAims();
    });
  }

  _resizeCanvases() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const resizeOne = (canvas) => {
      const rect = canvas.getBoundingClientRect();
      const w = canvas.clientWidth || rect.width;
      const h = canvas.clientHeight || rect.height;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvas._logicalW = w;
      canvas._logicalH = h;
    };
    resizeOne(this.menuCanvas);
    resizeOne(this.gameCanvas);
    resizeOne(this.milestoneCanvas);
    if (this.bgDoodleCanvas) resizeOne(this.bgDoodleCanvas);
  }

  async boot() {
    let visualPct = 0;
    let faceFrac = 0;
    let audioFrac = 0;

    const updateBar = () => {
      const target = Math.round((faceFrac * 0.45 + audioFrac * 0.55) * 100);
      visualPct = Math.max(visualPct, target);
      this.loadingFill.style.width = `${visualPct}%`;
      this.loadingPct.textContent = `${visualPct}%`;
    };

    await Promise.all([
      this.faces.loadRoster((p) => { faceFrac = p; updateBar(); }),
      this.audio.preload((p) => { audioFrac = p; updateBar(); }),
      new Promise((r) => setTimeout(r, 700)),
    ]);

    this.loadingFill.style.width = '100%';
    this.loadingPct.textContent = '100%';
    await new Promise((r) => setTimeout(r, 200));

    this._syncKillsUI();
    if (new URLSearchParams(window.location.search).get('preview') === 'milestone') {
      this._showScreen('GAME');
      this.totalKills = MILESTONE_INTERVAL;
      this.hudKills.textContent = String(MILESTONE_INTERVAL);
      this.showMilestone();
      this.totalKills = this._loadKills();
      this.lastMilestoneShownAt = 0;
    } else {
      this.goToMenu();
    }
    requestAnimationFrame((t) => this._loop(t));
  }

  _syncKillsUI() {
    this.hudKills.textContent = String(this.score);
    const modeBest = this._getCurrentModeBest();
    if (this.hudBest) this.hudBest.textContent = String(modeBest);
    if (this.menuBestScore) this.menuBestScore.textContent = String(this.bestScore);
    if (this.menuTotalKills) this.menuTotalKills.textContent = String(this.totalKills);
    if (this.hudModeBadge) {
      const baseTitle = getModeConfig(this.gameMode).title;
      this.hudModeBadge.textContent = this.gameMode === 'passplay'
        ? `${baseTitle} • P${this.pvpTurn}`
        : baseTitle;
    }
    this._syncModeHudVisibility();
    this._syncHeartsUI();
    this._syncComboUI();
  }

  _syncModeHudVisibility() {
    const isSplit = this.gameMode === 'splitscreen';
    const isTimed = this.gameMode === 'swarm' || this.gameMode === 'passplay' || isSplit;
    if (this.screens.GAME) this.screens.GAME.classList.toggle('split-mode', isSplit);
    if (this.splitHud) this.splitHud.classList.toggle('hidden', !isSplit);
    if (isSplit) {
      if (this.splitP1ScoreEl) this.splitP1ScoreEl.textContent = String(this.splitPlayers[1].score);
      if (this.splitP2ScoreEl) this.splitP2ScoreEl.textContent = String(this.splitPlayers[2].score);
      const secs = Math.max(0, Math.ceil(this.swarmTimer));
      if (this.splitTimerPill) {
        this.splitTimerPill.textContent = `⏱️ ${secs}s`;
        this.splitTimerPill.classList.toggle('urgent', secs <= 10);
      }
    }
    if (this.sleepMeterWrap) this.sleepMeterWrap.classList.toggle('hidden', isTimed);
    if (this.swarmTimerWrap) {
      this.swarmTimerWrap.classList.toggle('hidden', !isTimed || isSplit);
      const secs = Math.max(0, Math.ceil(this.swarmTimer));
      if (this.swarmTimerVal) this.swarmTimerVal.textContent = `${secs}s`;
      this.swarmTimerWrap.classList.toggle('urgent', isTimed && secs <= 10);
    }
    if (this.bossHud) {
      const showBoss = this.gameMode === 'boss' && Boolean(this.boss);
      this.bossHud.classList.toggle('hidden', !showBoss);
      if (showBoss && this.boss) {
        if (this.bossNameEl) this.bossNameEl.textContent = this.boss.name;
        if (this.bossHpTextEl) this.bossHpTextEl.textContent = `${Math.max(0, this.boss.hp)} / ${this.boss.maxHp}`;
        if (this.bossHpFillEl) {
          const pct = Math.max(0, Math.min(100, (this.boss.hp / Math.max(1, this.boss.maxHp)) * 100));
          this.bossHpFillEl.style.width = `${pct}%`;
        }
      }
    }
    if (this.stealthBanner) {
      if (this.gameMode !== 'stealth' || this.stealthPhase === 'IDLE' || this.stealthPhase === 'FAKEOUT_WAIT' || this.stealthPhase === 'CAUGHT') {
        this.stealthBanner.classList.add('hidden');
        this.stealthBanner.classList.remove('warning', 'watching');
      } else if (this.stealthPhase === 'WARNING') {
        this.stealthBanner.textContent = this.stealthInspector === 'warden'
          ? '🔦 HEAVY BOOTS... WARDEN COMING!'
          : '⚠️ DOOR CREAKING... MUMMY COMING!';
        this.stealthBanner.classList.remove('hidden', 'watching');
        this.stealthBanner.classList.add('warning');
      } else if (this.stealthPhase === 'WATCHING') {
        if (this.stealthInspector === 'warden') {
          this.stealthBanner.textContent = '🔦 HOSTEL WARDEN IS WATCHING!';
        } else {
          this.stealthBanner.textContent = this.stealthIsFakeout
            ? '👀 STILL WATCHING!'
            : '👀 MUMMY IS WATCHING!';
        }
        this.stealthBanner.classList.remove('hidden', 'warning');
        this.stealthBanner.classList.add('watching');
      }
    }
    this._syncRoomEventBanner();
  }

  _syncRoomEventBanner() {
    if (!this.roomEventBanner) return;
    if (this.state !== 'PLAYING') {
      this.roomEventBanner.classList.add('hidden');
      this.roomEventBanner.classList.remove('powercut', 'warden-warn', 'warden-watch');
      return;
    }
    if (this.powerCutTimer > 0) {
      const secs = Math.max(1, Math.ceil(this.powerCutTimer));
      this.roomEventBanner.textContent = `💡 LIGHT CHALI GAYI! (${secs}s • +2 DARK PTS)`;
      this.roomEventBanner.classList.remove('hidden', 'warden-warn', 'warden-watch');
      this.roomEventBanner.classList.add('powercut');
    } else if (this.wardenPhase === 'WARNING') {
      this.roomEventBanner.textContent = '🔦 WARDEN PATROL! RELEASE FINGERS TO SLEEP!';
      this.roomEventBanner.classList.remove('hidden', 'powercut', 'warden-watch');
      this.roomEventBanner.classList.add('warden-warn');
    } else if (this.wardenPhase === 'WATCHING') {
      this.roomEventBanner.textContent = '😠 PADOSI UNCLE / WARDEN CHECKING! HIDE!';
      this.roomEventBanner.classList.remove('hidden', 'powercut', 'warden-warn');
      this.roomEventBanner.classList.add('warden-watch');
    } else {
      this.roomEventBanner.classList.add('hidden');
      this.roomEventBanner.classList.remove('powercut', 'warden-warn', 'warden-watch');
    }
  }

  _syncHeartsUI() {
    if (!this.heartIcons) return;
    this.heartIcons.forEach((el, idx) => {
      el.classList.toggle('lost', idx >= this.hearts);
    });
  }

  _syncComboUI() {
    if (!this.hudCombo) return;
    if (this.combo >= 2) {
      this.hudCombo.textContent = `${this.combo}x COMBO`;
      this.hudCombo.classList.remove('hidden');
      this.hudCombo.classList.remove('bump');
      void this.hudCombo.offsetWidth;
      this.hudCombo.classList.add('bump');
      clearTimeout(this.comboBumpTimeout);
      this.comboBumpTimeout = setTimeout(() => this.hudCombo && this.hudCombo.classList.remove('bump'), 140);
    } else {
      this.hudCombo.classList.add('hidden');
    }
  }

  _hideOverlay(el) {
    if (!el || el.classList.contains('hidden')) return;
    clearTimeout(el._closeTimer);
    el.classList.add('is-closing');
    el._closeTimer = setTimeout(() => {
      el.classList.remove('is-closing');
      el.classList.add('hidden');
    }, 150);
  }

  _showOverlay(el) {
    if (!el) return;
    clearTimeout(el._closeTimer);
    el.classList.remove('is-closing', 'hidden');
  }

  _showScreen(name) {
    const SCREEN_ORDER = { LOADING: 0, MENU: 1, MODES: 2, SELECT: 3, GAME: 4 };
    const prevName = this._activeScreenName || 'LOADING';
    const nextEl = this.screens[name];
    if (!nextEl) return;

    this._screenLeaveTimers = this._screenLeaveTimers || new Map();

    // Clear all pending leave classes/timers cleanly so rapid taps never overlap
    Object.values(this.screens).forEach((el) => {
      const t = this._screenLeaveTimers.get(el);
      if (t) {
        clearTimeout(t);
        this._screenLeaveTimers.delete(el);
      }
      el.classList.remove(
        'is-leaving-forward',
        'is-leaving-back',
        'is-leaving-fade',
        'nav-enter-forward',
        'nav-enter-back',
        'nav-enter-fade'
      );
    });

    if (prevName !== name && this.screens[prevName]) {
      const prevEl = this.screens[prevName];
      const isBack = (SCREEN_ORDER[name] ?? 0) < (SCREEN_ORDER[prevName] ?? 0);
      const useFade = prevName === 'LOADING' || prevName === 'GAME' || name === 'GAME';

      prevEl.classList.remove('active');
      const leaveClass = useFade ? 'is-leaving-fade' : (isBack ? 'is-leaving-back' : 'is-leaving-forward');
      const enterClass = useFade ? 'nav-enter-fade' : (isBack ? 'nav-enter-back' : 'nav-enter-forward');

      prevEl.classList.add(leaveClass);
      const timer = setTimeout(() => {
        prevEl.classList.remove(leaveClass);
        this._screenLeaveTimers.delete(prevEl);
      }, 220);
      this._screenLeaveTimers.set(prevEl, timer);

      nextEl.classList.add('active', enterClass);
    } else {
      Object.values(this.screens).forEach((el) => {
        if (el !== nextEl) el.classList.remove('active');
      });
      nextEl.classList.add('active');
    }

    this._activeScreenName = name;
    requestAnimationFrame(() => this._resizeCanvases());
  }

  openModeSelect() {
    this.audio.stopAll();
    Object.values(this.overlays).forEach((el) => el.classList.add('hidden'));
    this.state = 'MODES';
    this.isAiming = false;
    this._renderModesGrid();
    this._showScreen('MODES');
  }

  _renderModesGrid() {
    if (!this.modesGrid) return;
    this.modesGrid.innerHTML = '';

    GAME_MODES.forEach((mode, idx) => {
      const best = this.modeBestScores[mode.id] || 0;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mode-card card-stagger';
      card.style.setProperty('--stagger-i', String(idx));
      if (this.gameMode === mode.id) card.classList.add('active-mode');
      card.dataset.modeId = mode.id;

      const pillHtml = mode.isPvp
        ? `<div class="mode-best-pill">${mode.badge}</div>`
        : `<div class="mode-best-pill">🏆 BEST: ${best}</div>`;

      card.innerHTML = `
        <div class="mode-icon-box">${mode.icon}</div>
        <div class="mode-card-body">
          <div class="mode-card-top">
            <div class="mode-card-title">${mode.title}</div>
            ${pillHtml}
          </div>
          <div class="mode-card-desc">${mode.desc}</div>
        </div>
      `;

      card.addEventListener('click', () => {
        this.audio.unlock();
        this.audio.playUiTap();
        this.gameMode = mode.id;
        this.pvpTurn = 1;
        this.p1Score = 0;
        this.p2Score = 0;
        this.openCharacterSelect();
      });

      this.modesGrid.appendChild(card);
    });
  }

  async openCharacterSelect() {
    Object.values(this.overlays).forEach((el) => el.classList.add('hidden'));
    this.state = 'SELECT';
    this.selectStepIdx = 0;
    this.pickedCharacters = [null, null, null];
    this._showScreen('SELECT');
    await this.faces.loadRoster();
    this._renderSelectStep();
  }

  _isBlockedForCurrentStep(ch) {
    if (this.selectStepIdx > 0 && isAuraFarmer(ch)) return true;
    return this.pickedCharacters.some((p, idx) => idx < this.selectStepIdx && p && p.id === ch.id);
  }

  _getEligibleRandomMachars() {
    const shooterId = this.faces.slots.shooter?.character?.id;
    const pool = this.faces.roster.filter((c) => !isAuraFarmer(c) && c.id !== shooterId);
    if (pool.length > 0) return pool;
    return this.faces.roster.filter((c) => !isAuraFarmer(c));
  }

  _drawNextRandomMachar() {
    const pool = this._getEligibleRandomMachars();
    if (pool.length === 0) return null;
    if (this.macharDeck.length === 0) {
      const fresh = pool.slice();
      for (let i = fresh.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
      }
      if (fresh.length > 1 && this.lastDeckMacharId && fresh[0].id === this.lastDeckMacharId) {
        const swapIdx = 1 + Math.floor(Math.random() * (fresh.length - 1));
        [fresh[0], fresh[swapIdx]] = [fresh[swapIdx], fresh[0]];
      }
      this.macharDeck = fresh;
    }
    const picked = this.macharDeck.shift();
    this.lastDeckMacharId = picked?.id || null;
    return picked;
  }

  _assignRandomMachars() {
    const m1 = this._drawNextRandomMachar();
    const m2 = this._drawNextRandomMachar() || m1;
    if (m1) this.faces.assignRole('mosquito1', m1);
    if (m2) this.faces.assignRole('mosquito2', m2);
  }

  _renderSelectStep() {
    const roster = this.faces.roster;
    const stepCfg = SELECT_STEPS[this.selectStepIdx];
    const isClassic = this.gameMode === 'classic';
    const stepPillsWrap = this.stepPills[0]?.parentElement;
    if (stepPillsWrap) stepPillsWrap.classList.toggle('shooter-only', !isClassic);
    if (this.powersToggleWrap) {
      this.powersToggleWrap.classList.toggle('hidden', this.selectStepIdx !== 0);
    }
    if (this.togglePowers) {
      this.togglePowers.checked = this.powersEnabled;
    }

    if (this.gameMode === 'passplay') {
      this.selectStepTitle.textContent = `Player ${this.pvpTurn}: Choose Shooter`;
      this.selectStepSub.textContent = '60s turn • Random machars aayenge';
      this.selectNextLabel.textContent = `▶ START P${this.pvpTurn} TURN`;
    } else if (this.gameMode === 'splitscreen') {
      this.selectStepTitle.textContent = `Player ${this.pvpTurn}: Choose Shooter`;
      this.selectStepSub.textContent = this.pvpTurn === 1
        ? 'Bottom half • Upright player'
        : 'Top half • Rotated 180° player';
      this.selectNextLabel.textContent = this.pvpTurn === 1
        ? 'NEXT: PLAYER 2 →'
        : '▶ START SPLIT-SCREEN';
    } else {
      this.selectStepTitle.textContent = stepCfg.title;
      this.selectStepSub.textContent = !isClassic
        ? 'Random Machars aayenge is mode mein'
        : stepCfg.sub;
      this.selectNextLabel.textContent = !isClassic ? '▶ START GAME' : stepCfg.nextLabel;
    }

    this.stepPills.forEach((pill, idx) => {
      pill.classList.toggle('hidden', !isClassic && idx > 0);
      pill.classList.toggle('active', idx === this.selectStepIdx);
      pill.classList.toggle('done', idx < this.selectStepIdx && Boolean(this.pickedCharacters[idx]));
      const thumb = this.stepThumbs[idx];
      const chosen = this.pickedCharacters[idx];
      if (chosen && idx !== this.selectStepIdx) {
        thumb.src = chosen.image;
        thumb.classList.remove('hidden');
      } else {
        thumb.classList.add('hidden');
      }
    });

    const prevPick = this.pickedCharacters[this.selectStepIdx];
    if (prevPick && !this._isBlockedForCurrentStep(prevPick) && roster.some((c) => c.id === prevPick.id)) {
      this.highlightedChar = roster.find((c) => c.id === prevPick.id);
    } else {
      const available = roster.filter((c) => !this._isBlockedForCurrentStep(c));
      this.highlightedChar = available.length > 0 ? available[0] : null;
    }

    this._updateSpotlight(true);
    this._renderCharacterGrid(null, true);
  }

  _triggerWobble(el) {
    if (!el) return;
    el.classList.remove('wobble-active');
    void el.offsetWidth;
    el.classList.add('wobble-active');
  }

  _triggerSpotlightPop() {
    const box = this.spotlightImg?.closest('.select-spotlight');
    if (!box) return;
    box.classList.remove('spotlight-pop');
    void box.offsetWidth;
    box.classList.add('spotlight-pop');
  }

  _updateSpotlight(animate = false) {
    if (!this.highlightedChar) {
      this.spotlightImg.src = '';
      this.spotlightName.textContent = 'No Available Character';
      this.spotlightKhubi.textContent = 'Add more cutouts to the characters/ folder.';
      if (this.spotlightPerk) this.spotlightPerk.textContent = '';
      this.btnSelectNext.disabled = true;
      return;
    }
    this.btnSelectNext.disabled = false;
    this.spotlightImg.src = this.highlightedChar.image;
    this.spotlightName.textContent = this.highlightedChar.name;
    this.spotlightKhubi.textContent = this.highlightedChar.khubi;
    if (this.spotlightPerk) {
      const perk = this.selectStepIdx === 0
        ? getShooterPerk(this.highlightedChar)
        : getMosquitoTrait(this.highlightedChar);
      this.spotlightPerk.textContent = perk.tag;
    }
    if (this.spotlightLaser && this.spotlightUlt) {
      if (this.selectStepIdx === 0 && this.powersEnabled) {
        const kit = getShooterKit(this.highlightedChar);
        this.spotlightLaser.textContent = kit.laserTag;
        this.spotlightUlt.textContent = kit.ult.tag;
        this.spotlightLaser.classList.remove('hidden');
        this.spotlightUlt.classList.remove('hidden');
      } else {
        this.spotlightLaser.classList.add('hidden');
        this.spotlightUlt.classList.add('hidden');
      }
    }
    if (animate) {
      this._triggerWobble(this.spotlightImg);
      this._triggerSpotlightPop();
    }
  }

  _renderCharacterGrid(wobbleId = null, animateCards = true) {
    this.selectGrid.innerHTML = '';
    if (this.faces.roster.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'select-empty';
      empty.textContent = 'Put face cutout images in the characters/ folder as Name--Khubi.png';
      this.selectGrid.appendChild(empty);
      return;
    }

    const stepShortNames = ['Shooter', 'Machar 1', 'Machar 2'];

    this.faces.roster.forEach((ch, idx) => {
      const usedIdx = this.pickedCharacters.findIndex(
        (p, idx) => idx < this.selectStepIdx && p && p.id === ch.id
      );
      const isUsed = usedIdx !== -1;
      const isAuraBlocked = this.selectStepIdx > 0 && isAuraFarmer(ch);
      const isDisabled = isUsed || isAuraBlocked;

      const card = document.createElement('button');
      card.type = 'button';
      card.className = animateCards ? 'char-card card-stagger' : 'char-card';
      if (animateCards) {
        card.style.setProperty('--stagger-i', String(Math.min(idx, 9)));
      }
      if (isAuraBlocked) {
        card.classList.add('aura-locked');
        card.disabled = true;
      } else if (isUsed) {
        card.classList.add('used');
        card.disabled = true;
      } else if (this.highlightedChar && this.highlightedChar.id === ch.id) {
        card.classList.add('selected');
        if (wobbleId === ch.id) {
          card.classList.add('wobble-active');
        }
      }

      if (isUsed) {
        const badge = document.createElement('span');
        badge.className = 'char-used-badge';
        badge.textContent = `✓ ${stepShortNames[usedIdx]}`;
        card.appendChild(badge);
      }

      const img = document.createElement('img');
      img.className = 'char-card-img';
      img.src = ch.image;
      img.alt = ch.name;

      const nameEl = document.createElement('div');
      nameEl.className = 'char-card-name';
      nameEl.textContent = ch.name;

      const khubiEl = document.createElement('div');
      khubiEl.className = 'char-card-khubi';
      khubiEl.textContent = ch.khubi;

      card.appendChild(img);
      card.appendChild(nameEl);
      card.appendChild(khubiEl);

      if (!isAuraBlocked) {
        if (this.selectStepIdx === 0) {
          if (this.powersEnabled) {
            const kit = getShooterKit(ch);
            const stack = document.createElement('div');
            stack.className = 'char-kit-stack';

            const laserEl = document.createElement('div');
            laserEl.className = 'char-laser-tag';
            laserEl.textContent = kit.laserTag;

            const ultEl = document.createElement('div');
            ultEl.className = 'char-ult-tag';
            ultEl.textContent = kit.ult.tag;

            stack.appendChild(laserEl);
            stack.appendChild(ultEl);
            card.appendChild(stack);
          }
        } else {
          const trait = getMosquitoTrait(ch);
          const perkEl = document.createElement('div');
          perkEl.className = 'char-perk-tag';
          perkEl.textContent = trait.tag;
          card.appendChild(perkEl);
        }
      }

      if (isAuraBlocked) {
        const auraNote = document.createElement('div');
        auraNote.className = 'char-aura-note';
        auraNote.textContent = 'aura to high to be a machar';
        card.appendChild(auraNote);
      }

      if (!isDisabled) {
        card.addEventListener('click', () => {
          this.audio.playCharacterSelect(ch.name);
          this.highlightedChar = ch;
          this._updateSpotlight(true);
          this._renderCharacterGrid(ch.id, false);
        });
      }

      this.selectGrid.appendChild(card);
    });
  }

  goToMenu() {
    this.audio.stopAll();
    Object.values(this.overlays).forEach((el) => el.classList.add('hidden'));
    this.state = 'MENU';
    this._resetGameplayEntities();
    this._syncKillsUI();
    this._showScreen('MENU');
  }

  _clearPendingTimeouts() {
    clearTimeout(this.ultFlashTimeout);
    clearTimeout(this.milestoneTimeout);
    clearTimeout(this.damageFlashTimeout);
    clearTimeout(this.killsBumpTimeout);
    clearTimeout(this.comboBumpTimeout);
    clearTimeout(this.memeToastTimeout);
    this.ultFlashTimeout = null;
    this.milestoneTimeout = null;
    this.damageFlashTimeout = null;
    this.killsBumpTimeout = null;
    this.comboBumpTimeout = null;
    this.memeToastTimeout = null;
  }

  _showMemeToast(caption, imgSrc = './assets/memes/kurama_meme.jpg', durationMs = 1900) {
    if (!this.memeReactionToast) return;
    clearTimeout(this.memeToastTimeout);
    if (this.memeToastImg) this.memeToastImg.src = imgSrc;
    if (this.memeToastText) this.memeToastText.textContent = caption;
    this.memeReactionToast.classList.remove('hidden');
    this.memeToastTimeout = setTimeout(() => {
      if (this.memeReactionToast) this.memeReactionToast.classList.add('hidden');
    }, durationMs);
  }

  _cancelAllAims() {
    this.isAiming = false;
    this.activeAimPointerId = null;
    this.pullDist = 0;
    if (this.splitPlayers) {
      for (const pIdx of [1, 2]) {
        const aim = this.splitPlayers[pIdx]?.aim;
        if (aim) {
          aim.active = false;
          aim.pointerId = null;
          aim.pullDist = 0;
        }
      }
    }
  }

  _resetGameplayEntities() {
    this._clearPendingTimeouts();
    this._cancelAllAims();
    this.fireTimer = 0;
    this.cooldownTimer = 0;
    this.activeFireCooldown = FIRE_COOLDOWN;
    this.auraClutchCooldown = 0;
    this.shakeTimer = 0;
    this.bedShakeTimer = 0;
    this.enemies = [];
    this.macharDeck = [];
    this.lastDeckMacharId = null;
    this.lasers = [];
    this.ragdolls = [];
    this.effects = { rings: [], shockwaves: [], particles: [], floaters: [] };
    this.ultCharge = 0;
    this.activeUltId = null;
    this.ultTimer = 0;
    this.ultDuration = 0;
    this.gunAutoTimer = 0;
    this.gunAngle = -Math.PI * 0.5;
    this.gunFlashTimer = 0;
    this.weakShotCount = 0;
    this.cloneFireTimer = 0;
    if (this.ultFlash) this.ultFlash.classList.remove('active');
    if (this.damageFlash) this.damageFlash.classList.remove('active');
    if (this.hudKills) this.hudKills.classList.remove('bump');
    if (this.hudCombo) this.hudCombo.classList.remove('bump');
    if (this.stealthBanner) {
      this.stealthBanner.classList.add('hidden');
      this.stealthBanner.classList.remove('warning', 'watching');
    }
    if (this.bossHud) this.bossHud.classList.add('hidden');
    if (this.ultRageEdge) this.ultRageEdge.classList.add('hidden');
    if (this.memeReactionToast) this.memeReactionToast.classList.add('hidden');
    if (this.roomEventBanner) this.roomEventBanner.classList.add('hidden');
    if (this.panicHud) this.panicHud.classList.add('hidden');
    if (this.kuramaFreezeOverlay) this.kuramaFreezeOverlay.classList.add('hidden');
    this._syncUltUI();
    this.stealthPhase = 'IDLE';
    this.stealthTimer = 5 + Math.random() * 6;
    this.stealthIsFakeout = false;
    this.stealthInspector = 'mummy';
    this.chappalAttack = null;
    this.powerCutTimer = 0;
    this.powerCutCooldown = this.gameMode === 'swarm' ? (14 + Math.random() * 6) : (18 + Math.random() * 10);
    this.wardenPhase = 'IDLE';
    this.wardenTimer = 22 + Math.random() * 12;
    this.wardenBustedThisVisit = false;
    this.kuramaPanicUsed = false;
    this.kuramaPanicFreezeTimer = 0;
    this.panicWasVisible = false;
    this.panicRoastTimer = 0;
    this.boss = null;
    this.bossIdx = 0;
    this.bossCycle = 0;
    this.bossSpawnTimer = 0.6;
    this.bossMiniTimer = 3.5;
    this.bossDamagedPlayer = false;
    this.projectiles = [];
    this.swarmTimer = 60.0;
    this.hazards = [];
    this.hazardSpawnTimer = 4.2;
    this.powerups = [];
    this.powerupSpawnTimer = 15 + Math.random() * 7;
    this.chaiBuffTimer = 0;
    this._syncChaiBuffUI();
    this.splitPlayers = {
      1: this._makeEmptySplitPlayer(1),
      2: this._makeEmptySplitPlayer(2),
    };
    if (this.screens.GAME) this.screens.GAME.classList.remove('split-mode');
    if (this.splitHud) this.splitHud.classList.add('hidden');
  }

  startGame() {
    Object.values(this.overlays).forEach((el) => el.classList.add('hidden'));
    this._showScreen('GAME');

    this.score = 0;
    this.hearts = 3;
    this.combo = 0;
    this.lastHitBy = null;
    this.isNewBest = false;
    this.hasAimedOnce = false;
    this._resetGameplayEntities();
    this.aimHint.classList.remove('hidden');

    this.state = 'PLAYING';
    if (this.gameMode !== 'classic') {
      this._assignRandomMachars();
    }
    this._recordShooterGameStart();
    this._syncKillsUI();

    if (this.gameMode === 'boss') {
      this._spawnNextBoss();
    } else if (this.gameMode === 'swarm') {
      for (let i = 0; i < 6; i++) {
        this._spawnEnemy(i % 2 === 0 ? 'mosquito1' : 'mosquito2');
      }
      this.spawnTimer = 0.14;
    } else if (this.gameMode === 'splitscreen') {
      if (this.aimHint) {
        this.aimHint.textContent = 'P1 DRAG BOTTOM • P2 DRAG TOP';
      }
      for (let i = 0; i < 4; i++) {
        this._spawnEnemy(i % 2 === 0 ? 'mosquito1' : 'mosquito2');
      }
      this.spawnTimer = 0.25;
    } else {
      if (this.aimHint) {
        this.aimHint.textContent = 'DRAG BOTTOM TO CHARGE \u00A0•\u00A0 RELEASE TO FIRE';
      }
      this._spawnEnemy('mosquito1');
      this.spawnTimer = 0.55;
    }
  }

  showPassPlayHandoff() {
    this.state = 'HANDOFF';
    this.isAiming = false;
    this.activeUltId = null;
    this.ultTimer = 0;
    this.powerCutTimer = 0;
    this.wardenPhase = 'IDLE';
    this.kuramaPanicFreezeTimer = 0;
    if (this.panicHud) this.panicHud.classList.add('hidden');
    if (this.kuramaFreezeOverlay) this.kuramaFreezeOverlay.classList.add('hidden');
    if (this.roomEventBanner) this.roomEventBanner.classList.add('hidden');
    this._syncUltUI();
    this.audio.stopAll();
    this.audio.playBossDefeated(false);

    if (this.handoffP1Img) {
      if (this.p1Shooter?.image) {
        this.handoffP1Img.src = this.p1Shooter.image;
        this.handoffP1Img.style.display = 'block';
      } else {
        this.handoffP1Img.style.display = 'none';
      }
    }
    if (this.handoffP1Name) this.handoffP1Name.textContent = `Player 1 (${this.p1Shooter?.name || 'Shooter'})`;
    if (this.handoffP1Score) this.handoffP1Score.textContent = String(this.p1Score);
    if (this.overlays.HANDOFF) this.overlays.HANDOFF.classList.remove('hidden');
  }

  showPvpResults() {
    this.state = 'GAMEOVER';
    this.isAiming = false;
    this.activeUltId = null;
    this.ultTimer = 0;
    this._syncUltUI();
    this.audio.stopAll();
    this.audio.playBossDefeated(true);

    const cfg = getModeConfig(this.gameMode);
    if (this.pvpModeBadge) this.pvpModeBadge.textContent = `${cfg.icon} ${cfg.title}`;

    const p1Wins = this.p1Score > this.p2Score;
    const p2Wins = this.p2Score > this.p1Score;
    if (this.pvpWinnerTitle) {
      this.pvpWinnerTitle.textContent = p1Wins
        ? '🏆 PLAYER 1 WINS!'
        : (p2Wins ? '🏆 PLAYER 2 WINS!' : '🤝 DRAW MATCH!');
    }

    if (this.pvpCard1) this.pvpCard1.classList.toggle('winner', p1Wins);
    if (this.pvpCard2) this.pvpCard2.classList.toggle('winner', p2Wins);

    if (this.pvpImg1 && this.p1Shooter?.image) this.pvpImg1.src = this.p1Shooter.image;
    if (this.pvpImg2 && this.p2Shooter?.image) this.pvpImg2.src = this.p2Shooter.image;
    if (this.pvpName1) this.pvpName1.textContent = this.p1Shooter?.name || 'Player 1';
    if (this.pvpName2) this.pvpName2.textContent = this.p2Shooter?.name || 'Player 2';
    if (this.pvpScore1) this.pvpScore1.textContent = String(this.p1Score);
    if (this.pvpScore2) this.pvpScore2.textContent = String(this.p2Score);

    if (this.pvpMemeImg) {
      const hasMemeHero = isWeakAsAss(this.p1Shooter) || isWeakAsAss(this.p2Shooter)
        || isBarelyOnMode(this.p1Shooter) || isBarelyOnMode(this.p2Shooter);
      const showPvpMeme = (p1Wins || p2Wins) && (hasMemeHero || Math.abs(this.p1Score - this.p2Score) >= 5);
      this.pvpMemeImg.classList.toggle('hidden', !showPvpMeme);
    }

    if (this.pvpRoastBox) {
      if (p1Wins || p2Wins) {
        const loserLabel = p1Wins ? 'Player 2' : 'Player 1';
        const roast = LOSER_ROASTS[Math.floor(Math.random() * LOSER_ROASTS.length)];
        this.pvpRoastBox.textContent = `${loserLabel}: ${roast}`;
      } else {
        this.pvpRoastBox.textContent = 'Dono barabar ke pro nikle! Rematch karo 🔥';
      }
    }

    if (this.overlays.PVP_RESULT) this.overlays.PVP_RESULT.classList.remove('hidden');
  }

  _rematchPvp() {
    this.p1Score = 0;
    this.p2Score = 0;
    if (this.gameMode === 'passplay') {
      this.pvpTurn = 1;
      if (this.p1Shooter) this.faces.assignRole('shooter', this.p1Shooter);
      this.startGame();
    } else {
      this.startGame();
    }
  }

  openDevGate() {
    this.audio.playDevDeny();
    if (this.devGateTitle) {
      this.devGateTitle.textContent = "THIS IS THE DEV'S SHOOTER (DEV ONLY)";
      this.devGateTitle.classList.remove('denied');
    }
    if (this.devGatePanel) {
      this.devGatePanel.classList.remove('trap-bounce');
    }
    this._showOverlay(this.overlays.DEV_GATE);
  }

  _confirmCharacterSelection() {
    if (!this.highlightedChar) return;
    this.pickedCharacters[this.selectStepIdx] = this.highlightedChar;
    const role = SELECT_STEPS[this.selectStepIdx].role;
    this.faces.assignRole(role, this.highlightedChar);

    const isClassic = this.gameMode === 'classic';
    if (isClassic && this.selectStepIdx < SELECT_STEPS.length - 1) {
      this.selectStepIdx += 1;
      this._renderSelectStep();
    } else if (this.gameMode === 'splitscreen' && this.pvpTurn === 1) {
      this.p1Shooter = this.highlightedChar;
      this.pvpTurn = 2;
      this._renderSelectStep();
    } else {
      if (this.gameMode === 'passplay') {
        if (this.pvpTurn === 1) this.p1Shooter = this.highlightedChar;
        else this.p2Shooter = this.highlightedChar;
      } else if (this.gameMode === 'splitscreen') {
        this.p2Shooter = this.highlightedChar;
      }
      if (!isClassic) {
        this._assignRandomMachars();
      }
      this.startGame();
    }
  }

  openScoreboard() {
    this._renderScoreboard();
    this._showOverlay(this.overlays.SCOREBOARD);
  }

  openSettings() {
    this._renderSettingsBgOptions(true);
    this._renderSettingsBedOptions(true);
    this._showOverlay(this.overlays.SETTINGS);
  }

  _renderSettingsBedOptions(animate = false) {
    if (!this.bedOptionsList) return;
    this.bedOptionsList.innerHTML = '';
    BED_OPTIONS.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = animate ? 'bg-option-card card-stagger' : 'bg-option-card';
      if (animate) btn.style.setProperty('--stagger-i', String(idx + BACKGROUND_OPTIONS.length));
      const isSelected = this.selectedBedSkin === opt.id;
      if (isSelected) btn.classList.add('active');
      btn.innerHTML = `
        <div class="bg-option-icon">${opt.icon}</div>
        <div class="bg-option-body">
          <div class="bg-option-title">${opt.title}</div>
          <div class="bg-option-desc">${opt.desc}</div>
        </div>
        <div class="bg-option-check">${isSelected ? '✓' : ''}</div>
      `;
      btn.addEventListener('click', () => {
        this.audio.playUiTap();
        this._saveSelectedBedSkin(opt.id);
        this._renderSettingsBedOptions(false);
      });
      this.bedOptionsList.appendChild(btn);
    });
  }

  _renderSettingsBgOptions(animate = false) {
    if (!this.bgOptionsList) return;
    this.bgOptionsList.innerHTML = '';
    BACKGROUND_OPTIONS.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = animate ? 'bg-option-card card-stagger' : 'bg-option-card';
      if (animate) btn.style.setProperty('--stagger-i', String(idx));
      const isSelected = this.selectedBackground === opt.id;
      if (isSelected) btn.classList.add('active');
      btn.innerHTML = `
        <div class="bg-option-icon">${opt.icon}</div>
        <div class="bg-option-body">
          <div class="bg-option-title">${opt.title}</div>
          <div class="bg-option-desc">${opt.desc}</div>
        </div>
        <div class="bg-option-check">${isSelected ? '✓' : ''}</div>
      `;
      btn.addEventListener('click', () => {
        this.audio.playUiTap();
        this._saveSelectedBackground(opt.id);
        this._renderSettingsBgOptions(false);
      });
      this.bgOptionsList.appendChild(btn);
    });
  }

  _renderScoreboard() {
    if (!this.scoreboardList) return;
    this.scoreboardList.innerHTML = '';

    const merged = new Map();
    for (const ch of this.faces.roster) {
      const key = (ch.name || ch.id).trim().toLowerCase();
      const saved = this.scoreboard[key] || {};
      merged.set(key, {
        name: ch.name,
        image: ch.image,
        bestScore: saved.bestScore || 0,
        maxStreak: saved.maxStreak || 0,
        totalKills: saved.totalKills || 0,
        gamesPlayed: saved.gamesPlayed || 0,
      });
    }
    for (const [key, saved] of Object.entries(this.scoreboard)) {
      if (!merged.has(key)) {
        merged.set(key, {
          name: saved.name || key,
          image: saved.image || '',
          bestScore: saved.bestScore || 0,
          maxStreak: saved.maxStreak || 0,
          totalKills: saved.totalKills || 0,
          gamesPlayed: saved.gamesPlayed || 0,
        });
      }
    }

    const rows = Array.from(merged.values()).sort(
      (a, b) => (b.bestScore - a.bestScore) || (b.maxStreak - a.maxStreak) || (b.totalKills - a.totalKills) || a.name.localeCompare(b.name)
    );

    rows.forEach((row, idx) => {
      const el = document.createElement('div');
      el.className = 'sb-row';

      const rank = document.createElement('div');
      rank.className = 'sb-rank';
      rank.textContent = idx === 0 && row.bestScore > 0 ? '👑' : `#${idx + 1}`;

      const img = document.createElement('img');
      img.className = 'sb-avatar';
      img.src = row.image;
      img.alt = row.name;

      const info = document.createElement('div');
      info.className = 'sb-info';

      const nameEl = document.createElement('div');
      nameEl.className = 'sb-name';
      nameEl.textContent = row.name;

      const statsEl = document.createElement('div');
      statsEl.className = 'sb-stats';
      statsEl.innerHTML = `
        <span class="sb-pill">🏆 Best: ${row.bestScore}</span>
        <span class="sb-pill">🔥 Max Streak: ${row.maxStreak}x</span>
        <span class="sb-pill">💀 Kills: ${row.totalKills}</span>
        <span class="sb-pill">🎮 Runs: ${row.gamesPlayed}</span>
      `;

      info.appendChild(nameEl);
      info.appendChild(statsEl);
      el.appendChild(rank);
      el.appendChild(img);
      el.appendChild(info);
      this.scoreboardList.appendChild(el);
    });
  }

  showGameOver(killerChar, reason = 'KILLED') {
    this.state = 'GAMEOVER';
    this.isAiming = false;
    this.activeUltId = null;
    this.ultTimer = 0;
    this.gunAutoTimer = 0;
    this.gunFlashTimer = 0;
    this.powerCutTimer = 0;
    this.wardenPhase = 'IDLE';
    this.kuramaPanicFreezeTimer = 0;
    if (this.panicHud) this.panicHud.classList.add('hidden');
    if (this.kuramaFreezeOverlay) this.kuramaFreezeOverlay.classList.add('hidden');
    if (this.roomEventBanner) this.roomEventBanner.classList.add('hidden');
    this._syncUltUI();
    this.audio.stopAll();
    this.audio.playGameOver(reason);
    this._syncModeHudVisibility();

    const modeCfg = getModeConfig(this.gameMode);
    if (this.gameoverModeName) {
      this.gameoverModeName.textContent = `${modeCfg.icon} ${modeCfg.title}`;
    }

    if (reason === 'CAUGHT_AWAKE') {
      if (this.gameoverTitle) this.gameoverTitle.textContent = 'CAUGHT AWAKE! 🩴';
      if (this.gameoverKillerCard) this.gameoverKillerCard.classList.add('hidden');
      if (this.gameoverMemeWrap) {
        this.gameoverMemeWrap.classList.remove('hidden');
        if (this.gameoverMemeCaption) {
          this.gameoverMemeCaption.textContent = 'Mummy at 3 AM seeing you awake 👀🩴';
        }
      }
    } else if (reason === 'TIME_UP') {
      if (this.gameoverTitle) this.gameoverTitle.textContent = "TIME'S UP! ⏰";
      if (this.gameoverKillerCard) this.gameoverKillerCard.classList.add('hidden');
      if (this.gameoverMemeWrap) this.gameoverMemeWrap.classList.add('hidden');
    } else {
      if (this.gameoverTitle) this.gameoverTitle.textContent = 'NEEND KHARAB! 💀';
      if (this.gameoverKillerCard) this.gameoverKillerCard.classList.remove('hidden');
      const killerName = killerChar?.name || 'Machar';
      if (this.gameoverKillerImg) {
        if (killerChar?.image) {
          this.gameoverKillerImg.src = killerChar.image;
          this.gameoverKillerImg.style.display = 'block';
        } else {
          this.gameoverKillerImg.style.display = 'none';
        }
      }
      if (this.gameoverKillerText) {
        this.gameoverKillerText.textContent = `Killed by ${killerName} 😭`;
      }
      if (this.gameoverMemeWrap) {
        const activeShooter = this.faces.slots.shooter?.character;
        const showCustomMeme = isWeakAsAss(activeShooter) || isBarelyOnMode(activeShooter);
        this.gameoverMemeWrap.classList.toggle('hidden', !showCustomMeme);
        if (showCustomMeme && this.gameoverMemeCaption) {
          this.gameoverMemeCaption.textContent = isWeakAsAss(activeShooter)
            ? 'Lomdi bhi nahi bacha paya 💀'
            : '5-Minute Hero down in 5 seconds 💀';
        }
      }
    }

    if (this.gameoverScoreEl) {
      this.gameoverScoreEl.textContent = String(this.score);
    }
    if (this.gameoverBestEl) {
      this.gameoverBestEl.textContent = String(this._getCurrentModeBest());
    }
    if (this.gameoverNewBestEl) {
      this.gameoverNewBestEl.classList.toggle('hidden', !this.isNewBest || this.score === 0);
    }

    this.overlays.GAMEOVER.classList.remove('hidden');
  }

  pauseGame() {
    this.state = 'PAUSED';
    this._cancelAllAims();
    this.audio.pauseAll();
    this.overlays.PAUSED.classList.remove('hidden');
  }

  resumeGame() {
    this.overlays.PAUSED.classList.add('hidden');
    this.state = 'PLAYING';
    this.lastFrame = performance.now();
    this.audio.resumeAll();
  }

  showMilestone() {
    this.state = 'MILESTONE';
    this._cancelAllAims();
    this.lastMilestoneShownAt = this.totalKills;
    this.audio.stopAll();
    this.overlays.MILESTONE.classList.remove('hidden');
    requestAnimationFrame(() => this._resizeCanvases());
  }

  dismissMilestone() {
    this.overlays.MILESTONE.classList.add('hidden');
    this.state = 'PLAYING';
    this.spawnTimer = 0.45;
  }

  _spawnEnemy(forcedRole = null) {
    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const role = forcedRole || (this.lastEnemyRole === 'mosquito1' ? 'mosquito2' : 'mosquito1');
    this.lastEnemyRole = role;

    let charObj = this.faces.slots[role]?.character;
    if (this.gameMode !== 'classic') {
      const drawn = this._drawNextRandomMachar();
      if (drawn) {
        charObj = drawn;
      }
    }
    const trait = getMosquitoTrait(charObj);

    const fromLeft = Math.random() < 0.5;
    const scoreScale = 1 + Math.min(1.6, this.score * 0.025);
    const swarmSpeedBoost = this.gameMode === 'swarm' ? 1.28 : 1;
    let speed = (225 + Math.random() * 85) * scoreScale * swarmSpeedBoost;
    if (trait.id === 'speedster') speed *= 1.42;
    if (trait.id === 'tank') speed *= 0.92;
    const isSwarm = this.gameMode === 'swarm';
    const isSplit = this.gameMode === 'splitscreen';
    const baseY = isSplit
      ? h * (0.37 + Math.random() * 0.26)
      : h * (0.13 + Math.random() * 0.22);
    const spawned = {
      role,
      character: charObj,
      trait: trait.id,
      hp: trait.id === 'tank' ? 2 : 1,
      maxHp: trait.id === 'tank' ? 2 : 1,
      x: fromLeft ? -45 : w + 45,
      y: baseY,
      baseY,
      vx: fromLeft ? speed : -speed,
      facing: fromLeft ? 1 : -1,
      bobAmp: isSwarm ? 30 : (trait.id === 'speedster' ? 25 : 16 + Math.random() * 14),
      bobFreq: isSwarm ? 8.2 : (trait.id === 'speedster' ? 7.2 : 2.8 + Math.random() * 1.4),
      seed: Math.random() * Math.PI * 2,
      age: 0,
      hoverTimer: 0,
      teleportTimer: 1.85,
      dashTimer: 2.0 + Math.random() * 1.8,
      dashActiveTimer: 0,
      hitFlashTimer: 0,
      blinkVisualTimer: 0,
    };

    this.enemies.push(spawned);
    if (this.gameMode !== 'boss') {
      const voicePool = this.faces.getVoicePool(role);
      this.audio.playEnemyVoice(voicePool);
    }
  }

  _spawnNextBoss() {
    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const kindList = ['alarm', 'mega_machar', 'dengue_don', 'chappal'];
    const kind = kindList[this.bossIdx % kindList.length];
    const hpMult = 1.5 * Math.pow(1.25, this.bossCycle);
    const spdMult = 1.4 * (1 + this.bossCycle * 0.18);

    let name = '6:00 AM Alarm Clock';
    let baseHp = 10;
    if (kind === 'mega_machar') {
      const role = this.bossCycle % 2 === 0 ? 'mosquito1' : 'mosquito2';
      const chName = this.faces.slots[role]?.character?.name || 'Machar';
      name = `Mega-${chName}`;
      baseHp = 15;
    } else if (kind === 'dengue_don') {
      name = 'The Giant Dengue Don 🦟🕶️';
      baseHp = 14;
      this._showMemeToast('🕶️ DENGUE DON ENTERED THE ROOM!!', './assets/memes/kurama_shock.png', 2000);
    } else if (kind === 'chappal') {
      name = 'The Flying Chappal';
      baseHp = 12;
      this._showMemeToast('🩴 Flying Chappal spotted!!', './assets/memes/kurama_meme.jpg', 1950);
    }

    const maxHp = Math.max(1, Math.round(baseHp * hpMult));
    const role = this.bossCycle % 2 === 0 ? 'mosquito1' : 'mosquito2';
    this.bossDamagedPlayer = false;

    const bossBaseY = Math.max(h * 0.39, 235);
    this.boss = {
      kind,
      name,
      role,
      character: kind === 'mega_machar' ? this.faces.slots[role]?.character : null,
      hp: maxHp,
      maxHp,
      x: w * 0.5,
      y: bossBaseY,
      baseY: bossBaseY,
      vx: (155 + (kind === 'alarm' ? 35 : 0)) * spdMult * (Math.random() < 0.5 ? 1 : -1),
      facing: 1,
      spdMult,
      hitFlashTimer: 0,
      dodgeCooldown: 0.9,
      aimHoldTime: 0,
      attackTimer: 2.5 + Math.random() * 0.5,
      chappalState: 'patrol',
      stateTimer: 2.4,
      chargeDirX: 0,
      chargeDirY: 1,
      age: 0,
    };
    this.bossMiniTimer = 2.6;
    this._syncModeHudVisibility();
    this.audio.playBossIntro(kind);
  }

  _triggerMummyCatch() {
    if (this.activeUltId === 'prism_camouflage') return;
    if (this.stealthPhase === 'CAUGHT' || this.state !== 'PLAYING') return;
    this.stealthPhase = 'CAUGHT';
    this.isAiming = false;
    this.pullDist = 0;
    this.audio.stopAll();
    this.audio.playChappalSlap();

    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const { s, cx, cy } = getBedLayout(w, h);
    this.chappalAttack = {
      progress: 0,
      startX: 44 * s,
      startY: 195 * s,
      endX: cx - 35 * s,
      endY: cy - 30 * s,
    };
  }

  _addUltCharge(amount) {
    if (!this.powersEnabled || this.activeUltId) return;
    this.ultCharge = Math.min(100, this.ultCharge + amount);
    this._syncUltUI();
  }

  _syncUltUI() {
    if (this.ultHud) {
      this.ultHud.classList.toggle('hidden', !this.powersEnabled || this.gameMode === 'splitscreen');
    }
    if (!this.powersEnabled || this.gameMode === 'splitscreen') {
      if (this.ultActiveBar) this.ultActiveBar.classList.add('hidden');
      if (this.ultRageEdge) this.ultRageEdge.classList.add('hidden');
      if (this.btnUlt) this.btnUlt.classList.remove('ready');
      return;
    }
    if (!this.btnUlt) return;
    const pct = Math.max(0, Math.min(100, Math.round(this.ultCharge)));
    const isReady = pct >= 100 && !this.activeUltId;

    if (this.ultChargeFill) this.ultChargeFill.style.width = `${pct}%`;
    if (this.ultBtnPct) this.ultBtnPct.textContent = `${pct}%`;
    this.btnUlt.classList.toggle('ready', isReady);
    if (this.ultBtnLabel) {
      this.ultBtnLabel.textContent = isReady ? '⚡ ULT READY!' : '⚡ ULT';
    }

    if (this.ultActiveBar) {
      const showActive = Boolean(this.activeUltId && this.ultTimer > 0 && this.ultDuration > 0);
      this.ultActiveBar.classList.toggle('hidden', !showActive);
      if (showActive) {
        const kit = getShooterKit(this.faces.slots.shooter?.character);
        if (this.ultActiveLabel) this.ultActiveLabel.textContent = `${kit.ult.icon} ${kit.ult.name}`;
        if (this.ultActiveSecs) this.ultActiveSecs.textContent = `${this.ultTimer.toFixed(1)}s`;
        if (this.ultActiveFill) {
          const frac = Math.max(0, Math.min(100, (this.ultTimer / this.ultDuration) * 100));
          this.ultActiveFill.style.width = `${frac}%`;
        }
      }
    }

    if (this.ultRageEdge) {
      this.ultRageEdge.classList.toggle('hidden', this.activeUltId !== 'insomnia_rage');
    }
  }

  _isKuramaPanicEligible() {
    if (this.state !== 'PLAYING' || this.gameMode === 'splitscreen') return false;
    if (!isBarelyOnMode(this.faces.slots.shooter?.character)) return false;
    if (this.kuramaPanicUsed || this.kuramaPanicFreezeTimer > 0) return false;
    const isTimed = this.gameMode === 'swarm' || this.gameMode === 'passplay';
    if (!isTimed && this.hearts <= 1) return true;
    if (!isTimed && this.hearts <= 2 && this.enemies.length >= 2) return true;
    if (isTimed && (this.enemies.length >= 4 || this.swarmTimer <= 15)) return true;
    if (this.gameMode === 'boss' && this.boss && (this.hearts <= 2 || this.projectiles.length >= 2)) return true;
    return false;
  }

  _syncPanicUI(dt = 0) {
    if (!this.panicHud) return;
    const show = this._isKuramaPanicEligible();
    this.panicHud.classList.toggle('hidden', !show);
    if (show) {
      if (!this.panicWasVisible) {
        this.panicRoastIdx = (this.panicRoastIdx + 1) % BARELY_PANIC_ROASTS.length;
        this.panicRoastTimer = 2.2;
        const roast = BARELY_PANIC_ROASTS[this.panicRoastIdx];
        if (this.panicBtnTitle) this.panicBtnTitle.textContent = roast.title;
        if (this.panicBtnSub) this.panicBtnSub.textContent = roast.sub;
      } else if (dt > 0) {
        this.panicRoastTimer -= dt;
        if (this.panicRoastTimer <= 0) {
          this.panicRoastTimer = 2.2;
          this.panicRoastIdx = (this.panicRoastIdx + 1) % BARELY_PANIC_ROASTS.length;
          const roast = BARELY_PANIC_ROASTS[this.panicRoastIdx];
          if (this.panicBtnTitle) this.panicBtnTitle.textContent = roast.title;
          if (this.panicBtnSub) this.panicBtnSub.textContent = roast.sub;
        }
      }
    }
    this.panicWasVisible = show;
  }

  activateKuramaPanic() {
    if (!this._isKuramaPanicEligible()) return;
    this.kuramaPanicUsed = true;
    this.kuramaPanicFreezeTimer = 1.15;
    this.panicWasVisible = false;
    this._cancelAllAims();
    this._syncPanicUI(0);
    this.audio.playKuramaPanic();

    const freezeLine = KURAMA_FREEZE_LINES[this.kuramaFreezeIdx % KURAMA_FREEZE_LINES.length];
    this.kuramaFreezeIdx = (this.kuramaFreezeIdx + 1) % KURAMA_FREEZE_LINES.length;
    if (this.kuramaFreezeRoast) {
      this.kuramaFreezeRoast.textContent = freezeLine;
    }
    if (this.kuramaFreezeOverlay) {
      this.kuramaFreezeOverlay.classList.remove('hidden');
    }
  }

  _executeKuramaPanicShockwave() {
    if (this.kuramaFreezeOverlay) {
      this.kuramaFreezeOverlay.classList.add('hidden');
    }
    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const { s, cx, cy } = getBedLayout(w, h);
    const perk = getShooterPerk(this.faces.slots.shooter?.character);

    this.shakeTimer = 0.45;
    if (this.ultFlash) {
      this.ultFlash.classList.add('active');
      clearTimeout(this.ultFlashTimeout);
      this.ultFlashTimeout = setTimeout(() => this.ultFlash && this.ultFlash.classList.remove('active'), 220);
    }

    this.effects.shockwaves.push({
      x: cx,
      y: cy - 30 * s,
      maxRadius: 560,
      outerColor: '#ea580c',
      innerColor: '#fef08a',
      timer: 0.68,
      duration: 0.68,
    });

    const victims = this.enemies.slice();
    for (const e of victims) {
      this.totalKills += 1;
      this.audio.playMosquitoKill();
      const basePts = perk?.id === 'sniper' ? 3 : 1;
      const earned = basePts * Math.max(1, this.combo);
      this.score += earned;
      this._recordShooterKill(this.score, this.combo);

      // Vaporize mosquito into fluffy white cartoon smoke puffs
      this.effects.rings.push({ x: e.x, y: e.y, color: '#ffffff', timer: 0.42, duration: 0.42 });
      for (let p = 0; p < 10; p++) {
        if (this.effects.particles.length >= MAX_PARTICLES) break;
        const ang = (p / 10) * Math.PI * 2 + Math.random() * 0.4;
        const spd = (28 + Math.random() * 68) * s;
        this.effects.particles.push({
          x: e.x + (Math.random() - 0.5) * 14 * s,
          y: e.y + (Math.random() - 0.5) * 14 * s,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 30 * s,
          rot: 0,
          vRot: 0,
          size: 13 + Math.random() * 9,
          color: p % 3 === 0 ? 'rgba(226, 232, 240, 0.92)' : 'rgba(255, 255, 255, 0.96)',
          shape: 'circle',
          gravityScale: -0.35,
          life: 0.62 + Math.random() * 0.25,
          maxLife: 0.87,
        });
      }
      this.effects.floaters.push({
        text: `💨 +${earned}`,
        color: '#f8fafc',
        x: e.x,
        y: e.y - 12 * s,
        vy: -46 * s,
        timer: 0.72,
        duration: 0.72,
      });
    }
    if (victims.length > 0) {
      this._saveKills();
      this._saveModeBestScore(this.score);
      this._syncKillsUI();
    }
    this.enemies = [];
    this.projectiles = [];
    this.hazards = [];
    this.spawnTimer = 0.85;

    if (this.gameMode === 'boss' && this.boss) {
      this._damageBoss(this.boss, this.boss.x, this.boss.y, s, perk, false, 6, true);
    }

    const nukeText = KURAMA_NUKE_FLOATERS[this.kuramaFloaterIdx % KURAMA_NUKE_FLOATERS.length];
    this.kuramaFloaterIdx = (this.kuramaFloaterIdx + 1) % KURAMA_NUKE_FLOATERS.length;
    this.effects.floaters.push({
      text: nukeText,
      color: '#f97316',
      strokeColor: '#431407',
      fontScale: 0.84,
      boldStroke: true,
      holdLonger: true,
      x: w * 0.5,
      y: h * 0.34,
      vy: -20 * s,
      timer: 2.1,
      duration: 2.1,
    });
  }

  _spawnLaserParticles(p1, p2, style, s) {
    if (!this.powersEnabled || style === 'classic') return;
    if (this.effects.particles.length > 92) return;
    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;

    // Clamp endpoint inside visible screen so particles spawn cleanly along visible beam
    let ex = p2.x;
    let ey = p2.y;
    const dx = ex - p1.x;
    const dy = ey - p1.y;
    const len = Math.hypot(dx, dy) || 1;
    const maxVisible = Math.min(len, Math.hypot(w, h) * 0.9);
    ex = p1.x + (dx / len) * maxVisible;
    ey = p1.y + (dy / len) * maxVisible;

    const count = style === 'momo' ? 8 : 6;
    for (let i = 0; i < count; i++) {
      const t = 0.14 + (i / count) * 0.78 + Math.random() * 0.06;
      const px = p1.x + (ex - p1.x) * t;
      const py = p1.y + (ey - p1.y) * t;
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;

      let shape = 'circle';
      let color = '#fde047';
      let text = null;
      let size = 5.5 + Math.random() * 3.5;
      let vx = (Math.random() - 0.5) * 65 * s;
      let vy = (Math.random() - 0.5) * 65 * s;
      let gravityScale = 0.4;

      if (style === 'haki') {
        shape = 'rect';
        color = i % 2 === 0 ? '#ef4444' : '#111111';
        vx = (Math.random() - 0.5) * 110 * s;
        vy = (Math.random() - 0.5) * 110 * s;
      } else if (style === 'rakhi') {
        shape = 'star';
        color = i % 2 === 0 ? '#facc15' : '#ef4444';
        vy = -35 * s;
      } else if (style === 'curfew') {
        shape = 'text';
        text = 'Zzz';
        color = '#22d3ee';
        size = 11 + Math.random() * 3;
        vy = -42 * s;
        gravityScale = -0.15;
      } else if (style === 'momo') {
        if (i % 3 === 2) {
          shape = 'circle';
          color = 'rgba(248, 250, 252, 0.9)';
          size = 8.5 + Math.random() * 4.5;
          vy = -58 * s;
          gravityScale = -0.25;
        } else {
          shape = 'momo';
          color = '#fffbeb';
          size = 16 + Math.random() * 4;
          vx = (Math.random() - 0.5) * 130 * s;
          vy = -65 * s - Math.random() * 45 * s;
          gravityScale = 0.55;
        }
      } else if (style === 'hyper') {
        shape = 'circle';
        color = i % 2 === 0 ? '#22d3ee' : '#e0f2fe';
        vx = (Math.random() - 0.5) * 95 * s;
        vy = -30 * s + Math.random() * 50 * s;
      } else if (style === 'electric') {
        shape = 'star';
        color = '#fef08a';
        vx = (Math.random() - 0.5) * 125 * s;
        vy = (Math.random() - 0.5) * 125 * s;
      } else if (style === 'disco') {
        shape = 'text';
        text = '♪';
        color = i % 2 === 0 ? '#e879f9' : '#e2e8f0';
        size = 14 + Math.random() * 4;
        vy = -48 * s;
        gravityScale = 0;
      } else if (style === 'blood') {
        shape = 'circle';
        color = i % 2 === 0 ? '#ec4899' : '#fbcfe8';
        vy = -52 * s;
        gravityScale = -0.1;
      } else if (style === 'jungle') {
        shape = 'leaf';
        color = i % 2 === 0 ? '#10b981' : '#34d399';
        vx = (Math.random() - 0.5) * 90 * s;
        vy = 25 * s;
      } else if (style === 'rainbow') {
        shape = 'star';
        color = `hsl(${(i * 55 + Math.round(this.time * 240)) % 360}, 95%, 60%)`;
        size = 7 + Math.random() * 3.5;
      } else if (style === 'baryon') {
        shape = 'circle';
        color = i % 3 === 0 ? '#111827' : (i % 2 === 0 ? '#f97316' : '#ef4444');
        size = 6.5 + Math.random() * 4;
        vx = (Math.random() - 0.5) * 115 * s;
        vy = -55 * s - Math.random() * 30 * s;
      } else if (style === 'rasengan') {
        shape = 'circle';
        color = i % 2 === 0 ? '#38bdf8' : '#e0f2fe';
        size = 6.5 + Math.random() * 3.5;
        vx = (Math.random() - 0.5) * 95 * s;
        vy = (Math.random() - 0.5) * 95 * s;
      } else if (style === 'kurama') {
        shape = 'star';
        color = i % 3 === 0 ? '#111827' : '#fb923c';
        size = 8 + Math.random() * 4;
        vx = (Math.random() - 0.5) * 120 * s;
        vy = -45 * s;
      } else {
        shape = 'star';
        color = i % 2 === 0 ? '#ef4444' : '#fb923c';
      }

      this.effects.particles.push({
        x: px,
        y: py,
        vx,
        vy,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 8,
        size,
        color,
        shape,
        text,
        gravityScale,
        life: 0.36 + Math.random() * 0.2,
        maxLife: 0.56,
      });
    }
  }

  _spawnShellCasing(ox, oy, s) {
    if (this.effects.particles.length >= MAX_PARTICLES) return;
    this.effects.particles.push({
      x: ox - 6 * s,
      y: oy - 12 * s,
      vx: (-55 - Math.random() * 65) * s,
      vy: (-95 - Math.random() * 55) * s,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 18,
      size: 5.5,
      color: '#facc15',
      shape: 'rect',
      gravityScale: 1.6,
      life: 0.48,
      maxLife: 0.48,
    });
  }

  _firePresidentialGunBullet() {
    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const { s, muzzleX, muzzleY } = getBedLayout(w, h);
    const perk = getShooterPerk(this.faces.slots.shooter?.character);

    let tx = w * (0.35 + Math.random() * 0.30);
    let ty = h * 0.22;
    if (this.gameMode === 'boss' && this.boss) {
      tx = this.boss.x;
      ty = this.boss.y;
    } else if (this.projectiles.length > 0) {
      tx = this.projectiles[0].x;
      ty = this.projectiles[0].y;
    } else if (this.enemies.length > 0) {
      let bestDist = Infinity;
      for (const e of this.enemies) {
        const d = Math.hypot(e.x - muzzleX, e.y - muzzleY);
        if (d < bestDist) {
          bestDist = d;
          tx = e.x;
          ty = e.y;
        }
      }
    } else {
      return;
    }

    const dx = tx - muzzleX;
    const dy = ty - muzzleY;
    const len = Math.hypot(dx, dy) || 1;
    const rdx = dx / len;
    const rdy = dy / len;
    const maxRay = Math.hypot(w, h) * 1.4;

    this.gunAngle = Math.atan2(rdy, rdx);
    this.gunFlashTimer = 0.14;
    this.fireTimer = 0.22;
    this.shakeTimer = Math.max(this.shakeTimer, 0.08);
    this.audio.playGunshot();
    this._spawnShellCasing(muzzleX, muzzleY, s);

    const hits = this._castSegmentAllTargets(muzzleX, muzzleY, rdx, rdy, maxRay, s, 1.45);
    let endDist = maxRay;
    for (const hObj of hits) {
      if (hObj.type === 'projectile' && this.projectiles.includes(hObj.proj)) {
        endDist = hObj.t;
        this.projectiles = this.projectiles.filter((pr) => pr !== hObj.proj);
        this.score += 1;
        this._saveModeBestScore(this.score);
        this._syncKillsUI();
        this.effects.rings.push({ x: hObj.hx, y: hObj.hy, color: '#facc15', timer: 0.24, duration: 0.24 });
        break;
      } else if (hObj.type === 'boss' && this.boss) {
        endDist = hObj.t;
        this._damageBoss(this.boss, hObj.hx, hObj.hy, s, perk, false, 1, true);
        this.effects.floaters.push({ text: 'BANG! 🔫', color: '#facc15', x: hObj.hx, y: hObj.hy - 38 * s, vy: -42 * s, timer: 0.55, duration: 0.55 });
        break;
      } else if (hObj.type === 'enemy' && this.enemies.includes(hObj.enemy)) {
        endDist = hObj.t;
        hObj.enemy.hp = 1; // Gold rounds punch right through Tank armor
        this._damageOrKillEnemy(hObj.enemy, hObj.hx, hObj.hy, s, perk, true);
        this.effects.floaters.push({ text: 'BANG! 🔫', color: '#facc15', x: hObj.hx, y: hObj.hy - 28 * s, vy: -42 * s, timer: 0.55, duration: 0.55 });
        break;
      }
    }

    const p1 = { x: muzzleX, y: muzzleY };
    const p2 = { x: muzzleX + rdx * endDist, y: muzzleY + rdy * endDist };
    this.lasers.push({ points: [p1, p2], style: 'bullet', widthMul: 1.05, timer: 0.20, duration: 0.20 });
  }

  _fireCloneVolley() {
    if (this.enemies.length === 0 && !(this.gameMode === 'boss' && this.boss)) return;
    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const { s, cx, cy } = getBedLayout(w, h);
    const perk = getShooterPerk(this.faces.slots.shooter?.character);
    const maxRay = Math.hypot(w, h) * 1.4;
    const cloneOffsets = [-124 * s, 124 * s];

    for (let idx = 0; idx < cloneOffsets.length; idx++) {
      const ox = Math.max(42 * s, Math.min(w - 42 * s, cx + cloneOffsets[idx]));
      const oy = cy - 34 * s;
      let tx = w * 0.5;
      let ty = h * 0.22;

      if (this.gameMode === 'boss' && this.boss) {
        tx = this.boss.x;
        ty = this.boss.y;
      } else if (this.enemies.length > 0) {
        const chosen = this.enemies[idx % this.enemies.length] || this.enemies[0];
        tx = chosen.x;
        ty = chosen.y;
      }

      const dx = tx - ox;
      const dy = ty - oy;
      const len = Math.hypot(dx, dy) || 1;
      const rdx = dx / len;
      const rdy = dy / len;

      const hits = this._castSegmentAllTargets(ox, oy, rdx, rdy, maxRay, s, 1.35);
      let endDist = maxRay;
      for (const hObj of hits) {
        if (hObj.type === 'boss' && this.boss) {
          endDist = hObj.t;
          this._damageBoss(this.boss, hObj.hx, hObj.hy, s, perk, false, 1, true);
          break;
        } else if (hObj.type === 'enemy' && this.enemies.includes(hObj.enemy)) {
          endDist = hObj.t;
          this._damageOrKillEnemy(hObj.enemy, hObj.hx, hObj.hy, s, perk, true);
          break;
        }
      }

      const p1 = { x: ox, y: oy };
      const p2 = { x: ox + rdx * endDist, y: oy + rdy * endDist };
      this.lasers.push({ points: [p1, p2], style: 'kurama', widthMul: 1.25, timer: 0.24, duration: 0.24 });
    }
  }

  _fireMultiBounceLaser(startX, startY, dx, dy, maxBounces, style, widthMul, hitMul, isHeeHee = false) {
    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const s = Math.min(w / 420, h / 860);
    const perk = getShooterPerk(this.faces.slots.shooter?.character);

    let cx = startX;
    let cy = startY;
    let vx = dx;
    let vy = dy;
    const points = [{ x: cx, y: cy }];
    const hitEnemies = new Set();
    const hitProjs = new Set();
    let bossHits = 0;

    for (let b = 0; b <= maxBounces; b++) {
      let tMin = Math.hypot(w, h) * 1.4;
      let hitWall = 'none';

      if (vx < -0.001) {
        const tL = (2 - cx) / vx;
        if (tL > 2 && tL < tMin) { tMin = tL; hitWall = 'x'; }
      } else if (vx > 0.001) {
        const tR = (w - 2 - cx) / vx;
        if (tR > 2 && tR < tMin) { tMin = tR; hitWall = 'x'; }
      }
      if (vy < -0.001) {
        const tT = (2 - cy) / vy;
        if (tT > 2 && tT < tMin) { tMin = tT; hitWall = 'y'; }
      } else if (vy > 0.001) {
        const tB = (h - 2 - cy) / vy;
        if (tB > 2 && tB < tMin) { tMin = tB; hitWall = 'y'; }
      }

      const hits = this._castSegmentAllTargets(cx, cy, vx, vy, tMin, s, hitMul);
      for (const hObj of hits) {
        if (hObj.type === 'enemy' && this.enemies.includes(hObj.enemy) && !hitEnemies.has(hObj.enemy)) {
          hitEnemies.add(hObj.enemy);
          this._damageOrKillEnemy(hObj.enemy, hObj.hx, hObj.hy, s, perk, true);
          if (isHeeHee) {
            this.score += 2;
            this._saveModeBestScore(this.score);
            this._syncKillsUI();
            this.effects.floaters.push({ text: 'HEE-HEE! +2', color: '#e879f9', x: hObj.hx, y: hObj.hy - 30 * s, vy: -40 * s, timer: 0.75, duration: 0.75 });
          }
        } else if (hObj.type === 'projectile' && this.projectiles.includes(hObj.proj) && !hitProjs.has(hObj.proj)) {
          hitProjs.add(hObj.proj);
          this.projectiles = this.projectiles.filter((pr) => pr !== hObj.proj);
          this.audio.playArmorClink();
          this.effects.rings.push({ x: hObj.hx, y: hObj.hy, timer: 0.25, duration: 0.25 });
        } else if (hObj.type === 'boss' && this.boss && bossHits < 2) {
          bossHits += 1;
          this._damageBoss(this.boss, hObj.hx, hObj.hy, s, perk, b > 0, 1, true);
          if (isHeeHee) {
            this.effects.floaters.push({ text: 'HEE-HEE!', color: '#e879f9', x: hObj.hx, y: hObj.hy - 48 * s, vy: -40 * s, timer: 0.75, duration: 0.75 });
          }
        }
      }

      const nx = cx + vx * tMin;
      const ny = cy + vy * tMin;
      points.push({ x: nx, y: ny });
      if (b === 0) this._spawnLaserParticles({ x: cx, y: cy }, { x: nx, y: ny }, style, s);
      if (hitWall === 'none') break;
      cx = nx;
      cy = ny;
      if (hitWall === 'x') vx = -vx;
      else if (hitWall === 'y') vy = -vy;
    }

    this.lasers.push({ points, style, widthMul, timer: 0.48, duration: 0.48 });
  }

  activateUltimate() {
    if (!this.powersEnabled || this.state !== 'PLAYING' || this.ultCharge < 100 || this.activeUltId) return;

    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const { s, cx, cy, muzzleX, muzzleY } = getBedLayout(w, h);
    const shooterChar = this.faces.slots.shooter?.character;
    const perk = getShooterPerk(shooterChar);
    const kit = getShooterKit(shooterChar);
    const ult = kit.ult;

    this.ultCharge = 0;
    this.shakeTimer = Math.max(this.shakeTimer, 0.26);
    this.audio.playUltimateActivate(ult.id);

    if (this.ultFlash) {
      this.ultFlash.classList.add('active');
      clearTimeout(this.ultFlashTimeout);
      this.ultFlashTimeout = setTimeout(() => {
        if (this.ultFlash) this.ultFlash.classList.remove('active');
      }, 200);
    }

    this.effects.floaters.push({
      text: ult.callout,
      color: ult.color,
      x: w * 0.5,
      y: h * 0.34,
      vy: -34 * s,
      timer: 1.25,
      duration: 1.25,
    });

    if (ult.duration > 0) {
      this.activeUltId = ult.id;
      this.ultDuration = ult.duration;
      this.ultTimer = ult.duration;
    }

    if (ult.id === 'conquerors_haki') {
      this.effects.shockwaves.push({
        x: cx,
        y: cy - 22 * s,
        maxRadius: 480,
        outerColor: '#111111',
        innerColor: '#ef4444',
        timer: 0.62,
        duration: 0.62,
      });
      // Immediately wipe nearby mosquitoes inside the Haki Kill Aura + clear active projectiles
      const hakiR = 245 * s;
      const survivors = [];
      for (const e of this.enemies) {
        if (Math.hypot(e.x - cx, e.y - (cy - 22 * s)) <= hakiR) {
          this.effects.rings.push({ x: e.x, y: e.y, color: '#ef4444', timer: 0.32, duration: 0.32 });
          this.effects.floaters.push({ text: 'HAKI KO! ⚡', color: '#ef4444', x: e.x, y: e.y - 24 * s, vy: -38 * s, timer: 0.7, duration: 0.7 });
          this._handleKill(e, e.x, e.y, s, perk, true);
        } else {
          survivors.push(e);
        }
      }
      this.enemies = survivors;
      this.projectiles = [];
      if (this.gameMode === 'boss' && this.boss) {
        this._damageBoss(this.boss, this.boss.x, this.boss.y, s, perk, false, 5, true);
      }
    } else if (ult.id === 'hyper_overdrive') {
      this.cooldownTimer = 0;
    } else if (ult.id === 'earthquake_beam') {
      this.shakeTimer = 0.55;
      this.bedShakeTimer = 0.45;
      let tx = w * 0.5;
      let ty = h * 0.2;
      if (this.gameMode === 'boss' && this.boss) {
        tx = this.boss.x;
        ty = this.boss.y;
      } else if (this.enemies.length > 0) {
        tx = this.enemies[0].x;
        ty = this.enemies[0].y;
      }
      const dx = tx - muzzleX;
      const dy = ty - muzzleY;
      const len = Math.hypot(dx, dy) || 1;
      const rdx = dx / len;
      const rdy = dy / len;
      const maxRay = Math.hypot(w, h) * 1.4;
      const hits = this._castSegmentAllTargets(muzzleX, muzzleY, rdx, rdy, maxRay, s, 3.2);
      for (const hObj of hits) {
        if (hObj.type === 'enemy' && this.enemies.includes(hObj.enemy)) {
          hObj.enemy.hp = 1;
          this._damageOrKillEnemy(hObj.enemy, hObj.hx, hObj.hy, s, perk, true);
        } else if (hObj.type === 'projectile' && this.projectiles.includes(hObj.proj)) {
          this.projectiles = this.projectiles.filter((pr) => pr !== hObj.proj);
        } else if (hObj.type === 'boss' && this.boss) {
          const baseDmg = perk?.id === 'sniper' ? 2 : 1;
          this._damageBoss(this.boss, hObj.hx, hObj.hy, s, perk, false, baseDmg * 3, true);
        }
      }
      const p1 = { x: muzzleX, y: muzzleY };
      const p2 = { x: muzzleX + rdx * maxRay, y: muzzleY + rdy * maxRay };
      this.lasers.push({ points: [p1, p2], style: 'electric', widthMul: 3.4, timer: 0.52, duration: 0.52 });
      this._spawnLaserParticles(p1, p2, 'electric', s);
    } else if (ult.id === 'moonwalk_ricochet') {
      let rdx = 0.58;
      let rdy = -0.81;
      if (this.enemies.length > 0 || (this.gameMode === 'boss' && this.boss)) {
        const tgt = this.boss || this.enemies[0];
        const dx = tgt.x - muzzleX;
        const dy = tgt.y - muzzleY;
        const len = Math.hypot(dx, dy) || 1;
        rdx = dx / len;
        rdy = dy / len;
        if (Math.abs(rdx) < 0.25) {
          rdx = rdx >= 0 ? 0.38 : -0.38;
          const n = Math.hypot(rdx, rdy);
          rdx /= n;
          rdy /= n;
        }
      }
      this._fireMultiBounceLaser(muzzleX, muzzleY, rdx, rdy, 5, 'disco', 1.6, 1.5, true);
    } else if (ult.id === 'exploding_blood') {
      this.effects.shockwaves.push({
        x: w * 0.5,
        y: h * 0.42,
        maxRadius: 420,
        outerColor: '#ec4899',
        innerColor: '#fdf2f8',
        timer: 0.55,
        duration: 0.55,
      });
      const victims = this.enemies.slice();
      for (const e of victims) {
        this.effects.rings.push({ x: e.x, y: e.y, color: '#ec4899', timer: 0.4, duration: 0.4 });
        this._handleKill(e, e.x, e.y, s, perk, true);
      }
      this.enemies = [];
      this.projectiles = [];
      this.spawnTimer = 0.7;
      if (this.gameMode === 'boss' && this.boss) {
        this._damageBoss(this.boss, this.boss.x, this.boss.y, s, perk, false, 5, true);
      }
    } else if (ult.id === 'golden_ak47') {
      this.cooldownTimer = 0;
      this.gunAutoTimer = 0.22;
      this.gunFlashTimer = 0.16;
      this.effects.shockwaves.push({
        x: cx,
        y: cy - 22 * s,
        maxRadius: 320,
        outerColor: '#ca8a04',
        innerColor: '#fef08a',
        timer: 0.42,
        duration: 0.42,
      });
      this._firePresidentialGunBullet();
    } else if (ult.id === 'barely_on_burst') {
      this.cooldownTimer = 0;
      this.effects.shockwaves.push({
        x: cx,
        y: cy - 22 * s,
        maxRadius: 340,
        outerColor: '#ea580c',
        innerColor: '#fef08a',
        timer: 0.45,
        duration: 0.45,
      });
    } else if (ult.id === 'lomdi_carry') {
      // Opening Bijuu Blast + start 2 Shadow Clone auto-turrets for 6s
      this.cloneFireTimer = 0.28;
      this.effects.shockwaves.push({
        x: cx,
        y: cy - 30 * s,
        maxRadius: 380,
        outerColor: '#dc2626',
        innerColor: '#fb923c',
        timer: 0.5,
        duration: 0.5,
      });
      const victims = this.enemies.slice();
      for (const e of victims) {
        if (Math.hypot(e.x - cx, e.y - (cy - 30 * s)) <= 260 * s) {
          this.effects.rings.push({ x: e.x, y: e.y, color: '#fb923c', timer: 0.35, duration: 0.35 });
          this._handleKill(e, e.x, e.y, s, perk, true);
          this.enemies = this.enemies.filter((en) => en !== e);
        }
      }
      if (this.gameMode === 'boss' && this.boss) {
        this._damageBoss(this.boss, this.boss.x, this.boss.y, s, perk, false, 4, true);
      }
    }

    this._syncUltUI();
  }

  _castSegmentAllTargets(rx, ry, dx, dy, maxDist, s, hitMul) {
    const hits = [];
    // Tighter base hitboxes (Wide Beam keeps wide radius)
    const headR = 23 * s * hitMul;
    const bodyR = 19 * s * hitMul;

    for (const e of this.enemies) {
      const ex = e.x;
      const ey = e.y;
      const f = e.facing;
      const hitHead = raySegmentCircleHit(rx, ry, dx, dy, maxDist, ex, ey - 3 * s, headR);
      const hitBody = raySegmentCircleHit(rx, ry, dx, dy, maxDist, ex - f * 18 * s, ey + 18 * s, bodyR);
      const hit = hitHead && hitBody
        ? (hitHead.t <= hitBody.t ? hitHead : hitBody)
        : (hitHead || hitBody);
      if (hit) {
        hits.push({ ...hit, enemy: e, type: 'enemy' });
      }
    }
    for (const p of this.projectiles) {
      const pHit = raySegmentCircleHit(rx, ry, dx, dy, maxDist, p.x, p.y, 24 * s * hitMul);
      if (pHit) {
        hits.push({ ...pHit, proj: p, type: 'projectile' });
      }
    }
    for (const haz of this.hazards) {
      const hHit = raySegmentCircleHit(rx, ry, dx, dy, maxDist, haz.x, haz.y, 26 * s * hitMul);
      if (hHit) {
        hits.push({ ...hHit, hazard: haz, type: 'hazard' });
      }
    }
    for (const pu of this.powerups) {
      const puHit = raySegmentCircleHit(rx, ry, dx, dy, maxDist, pu.x, pu.y, 27 * s * hitMul);
      if (puHit) {
        hits.push({ ...puHit, powerup: pu, type: 'powerup' });
      }
    }
    if (this.boss && this.gameMode === 'boss') {
      const baseBossR = this.boss.kind === 'mega_machar' ? 50 : (this.boss.kind === 'dengue_don' ? 46 : 38);
      const bossR = baseBossR * s * hitMul;
      const bHit = raySegmentCircleHit(rx, ry, dx, dy, maxDist, this.boss.x, this.boss.y, bossR);
      if (bHit) {
        hits.push({ ...bHit, boss: this.boss, type: 'boss' });
      }
    }
    hits.sort((a, b) => a.t - b.t);
    return hits;
  }

  _syncChaiBuffUI() {
    if (!this.chaiBuffPill) return;
    const active = this.chaiBuffTimer > 0;
    this.chaiBuffPill.classList.toggle('hidden', !active);
    if (active) {
      this.chaiBuffPill.textContent = `☕ 2x SPEED ${this.chaiBuffTimer.toFixed(1)}s`;
    }
  }

  _activatePowerup(pu, hx, hy, s, perk) {
    if (!this.powerups.includes(pu)) return;
    this.powerups = this.powerups.filter((p) => p !== pu);
    this.audio.playPowerupPickup(pu.kind);

    if (pu.kind === 'coil') {
      this.effects.shockwaves.push({
        x: pu.x,
        y: pu.y,
        maxRadius: 460,
        outerColor: '#15803d',
        innerColor: '#4ade80',
        timer: 0.62,
        duration: 0.62,
      });
      const victims = this.enemies.slice();
      for (const e of victims) {
        this.effects.rings.push({ x: e.x, y: e.y, color: '#22c55e', timer: 0.35, duration: 0.35 });
        this._handleKill(e, e.x, e.y, s, perk, false);
      }
      this.enemies = [];
      this.spawnTimer = 0.7;
      if (this.gameMode === 'boss' && this.boss) {
        this._damageBoss(this.boss, this.boss.x, this.boss.y, s, perk, false, 3, false);
      }
      this.effects.floaters.push({ text: '🌀 ALL-OUT COIL!', color: '#22c55e', x: pu.x, y: pu.y - 16 * s, vy: -40 * s, timer: 1.05, duration: 1.05 });
    } else if (pu.kind === 'chai') {
      this.chaiBuffTimer = 5.0;
      this._syncChaiBuffUI();
      this.effects.rings.push({ x: pu.x, y: pu.y, color: '#f59e0b', timer: 0.35, duration: 0.35 });
      this.effects.floaters.push({ text: '☕ CUTTING CHAI! 2x SPEED', color: '#f59e0b', x: pu.x, y: pu.y - 16 * s, vy: -40 * s, timer: 1.05, duration: 1.05 });
    } else if (pu.kind === 'pillow') {
      this.hearts = Math.min(3, this.hearts + 1);
      this._syncHeartsUI();
      this.effects.rings.push({ x: pu.x, y: pu.y, color: '#ec4899', timer: 0.35, duration: 0.35 });
      this.effects.floaters.push({ text: '🛏️ PILLOW! +1 ❤️', color: '#ec4899', x: pu.x, y: pu.y - 16 * s, vy: -40 * s, timer: 1.05, duration: 1.05 });
    }
  }

  _fireSplitLaser(pIdx) {
    const sp = this.splitPlayers[pIdx];
    if (!sp || sp.cooldownTimer > 0) return;

    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const { s, p1, p2 } = getSplitScreenLayouts(w, h);
    const muzzle = pIdx === 1 ? p1 : p2;
    const shooterChar = pIdx === 1 ? this.p1Shooter : this.p2Shooter;
    const isDevAura = isAuraFarmer(shooterChar);
    const perk = getShooterPerk(shooterChar);
    const kit = getShooterKit(shooterChar);
    const style = this.powersEnabled ? kit.laserStyle : 'classic';

    const dx = sp.aim.dirX;
    const dy = sp.aim.dirY;
    sp.fireTimer = 0.34;
    let baseCd = isDevAura ? FIRE_COOLDOWN * 0.43 : FIRE_COOLDOWN;
    if (sp.chaiBuffTimer > 0) baseCd *= 0.5;
    sp.activeCooldown = baseCd;
    sp.cooldownTimer = baseCd;
    this.shakeTimer = 0.14;
    this.audio.playFire();

    let hitMul = perk.id === 'wide' ? 2.1 : 1.0;
    let widthMul = perk.id === 'wide' ? 1.85 : 1.0;
    if (isDevAura) {
      hitMul = Math.max(hitMul, 2.45);
      widthMul = Math.max(widthMul, 1.45);
    }
    const angles = perk.id === 'double' ? [-0.12, 0.12] : [0];
    const maxRay = Math.hypot(w, h) * 1.4;
    const isPiercing = isDevAura;

    for (const ang of angles) {
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const rdx = dx * cos - dy * sin;
      const rdy = dx * sin + dy * cos;

      const hits = this._castSegmentAllTargets(muzzle.muzzleX, muzzle.muzzleY, rdx, rdy, maxRay, s, hitMul);
      let endDist = maxRay;
      for (const hObj of hits) {
        if (hObj.type === 'powerup' && this.powerups.includes(hObj.powerup)) {
          const pu = hObj.powerup;
          this.powerups = this.powerups.filter((p) => p !== pu);
          this.audio.playPowerupPickup(pu.kind);
          if (pu.kind === 'chai') {
            sp.chaiBuffTimer = 5.0;
            this.effects.floaters.push({ text: `P${pIdx} CHAI! ☕`, color: '#f59e0b', x: pu.x, y: pu.y, vy: -32 * s, timer: 0.9, duration: 0.9 });
          } else {
            this.effects.shockwaves.push({ x: pu.x, y: pu.y, maxRadius: 420, outerColor: '#15803d', innerColor: '#4ade80', timer: 0.55, duration: 0.55 });
            for (const e of this.enemies) {
              sp.score += 1;
              this._handleKill(e, e.x, e.y, s, perk, true, true);
            }
            this.enemies = [];
            this.effects.floaters.push({ text: `P${pIdx} COIL! 🌀`, color: '#22c55e', x: pu.x, y: pu.y, vy: -32 * s, timer: 0.9, duration: 0.9 });
          }
          if (!isPiercing) { endDist = hObj.t; break; }
        } else if (hObj.type === 'enemy' && this.enemies.includes(hObj.enemy)) {
          const en = hObj.enemy;
          const dmg = isDevAura ? 2 : 1;
          if (en.hp > dmg) {
            en.hp -= dmg;
            en.hitFlashTimer = 0.2;
            this.audio.playArmorClink();
          } else {
            const pts = perk?.id === 'sniper' ? 3 : 1;
            sp.score += pts;
            this._handleKill(en, hObj.hx, hObj.hy, s, perk, true, true);
            this.enemies = this.enemies.filter((x) => x !== en);
            this.effects.floaters.push({
              text: `P${pIdx} +${pts}`,
              color: pIdx === 1 ? '#3b82f6' : '#ef4444',
              x: en.x,
              y: en.y - 24 * s,
              vy: pIdx === 1 ? -45 * s : 45 * s,
              timer: 0.72,
              duration: 0.72,
            });
          }
          if (!isPiercing) { endDist = hObj.t; break; }
        }
      }

      const pStart = { x: muzzle.muzzleX, y: muzzle.muzzleY };
      const pEnd = { x: muzzle.muzzleX + rdx * endDist, y: muzzle.muzzleY + rdy * endDist };
      this.lasers.push({ points: [pStart, pEnd], style, widthMul, timer: 0.34, duration: 0.34 });
      this._spawnLaserParticles(pStart, pEnd, style, s);
    }

    this._syncModeHudVisibility();
  }

  fireLaser() {
    const isHyperUlt = this.activeUltId === 'hyper_overdrive';
    const isBarelyUlt = this.powersEnabled && this.activeUltId === 'barely_on_burst';
    if (!isHyperUlt && this.cooldownTimer > 0) return;
    if (this.gameMode === 'stealth' && this.stealthPhase === 'WATCHING' && this.activeUltId !== 'prism_camouflage') {
      this._triggerMummyCatch();
      return;
    }

    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const { s, muzzleX, muzzleY } = getBedLayout(w, h);
    const shooterChar = this.faces.slots.shooter?.character;
    const isDevAura = isAuraFarmer(shooterChar);
    const isWeakChar = isWeakAsAss(shooterChar);
    const perk = getShooterPerk(shooterChar);
    const kit = getShooterKit(shooterChar);
    let style = this.powersEnabled ? kit.laserStyle : 'classic';
    let isKuramaCarryShot = false;
    if (this.powersEnabled && isWeakChar) {
      this.weakShotCount += 1;
      if (this.weakShotCount % 4 === 0) {
        isKuramaCarryShot = true;
        style = 'kurama';
      } else if (this.combo >= 5) {
        style = 'kurama';
      }
    }

    const isMomoUlt = this.powersEnabled && this.activeUltId === 'momo_barrage';
    const isPrismUlt = this.powersEnabled && this.activeUltId === 'prism_camouflage';
    const isRageUlt = this.powersEnabled && this.activeUltId === 'insomnia_rage';
    const isGunUlt = this.powersEnabled && this.activeUltId === 'golden_ak47';

    const dx = this.aimDirX;
    const dy = this.aimDirY;

    this.fireTimer = 0.34;
    let baseCooldown = isDevAura ? FIRE_COOLDOWN * 0.43 : FIRE_COOLDOWN;
    if (isBarelyUlt) baseCooldown = 0.10;
    if (isGunUlt) baseCooldown = 0.16;
    if (this.chaiBuffTimer > 0) baseCooldown *= 0.5;
    this.activeFireCooldown = baseCooldown;
    this.cooldownTimer = isHyperUlt ? 0 : baseCooldown;
    this.shakeTimer = 0.16;
    if (this.powersEnabled && style === 'electric') {
      this.bedShakeTimer = 0.15;
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(25);
    }
    if (isGunUlt) {
      style = 'bullet';
      this.gunAngle = Math.atan2(dy, dx);
      this.gunFlashTimer = 0.14;
      this.audio.playGunshot();
      this._spawnShellCasing(muzzleX, muzzleY, s);
    } else {
      this.audio.playFire();
    }

    let hitMul = perk.id === 'wide' ? 2.1 : 1.0;
    let widthMul = perk.id === 'wide' ? 1.85 : 1.0;
    if (isDevAura) {
      hitMul = Math.max(hitMul, 2.45);
      widthMul = Math.max(widthMul, 1.45);
    }
    if (isBarelyUlt) {
      hitMul *= 1.35;
      widthMul *= 1.5;
    }
    if (isKuramaCarryShot) {
      hitMul *= 1.6;
      widthMul *= 1.85;
      this.effects.floaters.push({
        text: '🦊 KURAMA!',
        color: '#fb923c',
        x: muzzleX,
        y: muzzleY - 28 * s,
        vy: -36 * s,
        timer: 0.65,
        duration: 0.65,
      });
    }
    if (isPrismUlt) {
      hitMul = Math.max(hitMul, 2.0);
      widthMul = Math.max(widthMul, 1.85);
    }
    if (isRageUlt) {
      hitMul *= 1.65;
      widthMul *= 2.0;
    }

    const angles = isMomoUlt
      ? [-0.34, -0.17, 0, 0.17, 0.34]
      : (isGunUlt
        ? [-0.12, 0, 0.12]
        : (perk.id === 'double' ? [-0.12, 0.12] : [0]));
    const maxRay = Math.hypot(w, h) * 1.4;
    const isPiercing = isDevAura || this.gameMode === 'swarm' || isPrismUlt || isRageUlt;

    let anyHit = false;
    let shotKills = 0;

    const handleHazardHit = (haz, hx, hy) => {
      if (!this.hazards.includes(haz)) return;
      this.hazards = this.hazards.filter((hz) => hz !== haz);
      this.score = Math.max(0, this.score - 5);
      this.combo = 0;
      this._syncKillsUI();
      this.audio.playHazardHit(haz.kind);
      if (isWeakChar) {
        this._showMemeToast('Kurama: "I don\'t even know bro 💀"', './assets/memes/kurama_shock.png', 1750);
      }
      this.shakeTimer = 0.22;
      this.effects.rings.push({ x: hx, y: hy, timer: 0.3, duration: 0.3 });
      this.effects.floaters.push({
        text: haz.kind === 'phone' ? '-5! 📵' : '-5! 💧',
        color: '#ef4444',
        x: haz.x,
        y: haz.y - 14 * s,
        vy: -42 * s,
        timer: 0.95,
        duration: 0.95,
      });
    };

    const handleProjectileHit = (proj, hx, hy) => {
      if (!this.projectiles.includes(proj)) return;
      this.projectiles = this.projectiles.filter((pr) => pr !== proj);
      anyHit = true;
      this.score += 1;
      this._saveModeBestScore(this.score);
      this._syncKillsUI();
      this.audio.playArmorClink();
      this.effects.rings.push({ x: hx, y: hy, timer: 0.26, duration: 0.26 });
      this.effects.floaters.push({
        text: 'BLOCKED! +1',
        color: '#38bdf8',
        x: proj.x,
        y: proj.y - 10 * s,
        vy: -36 * s,
        timer: 0.65,
        duration: 0.65,
      });
    };

    const processHitsOnSegment = (hits, isBounce) => {
      if (hits.length === 0) return null;
      if (isPiercing) {
        let bossHitOnce = false;
        for (const hObj of hits) {
          if (hObj.type === 'powerup' && this.powerups.includes(hObj.powerup)) {
            anyHit = true;
            this._activatePowerup(hObj.powerup, hObj.hx, hObj.hy, s, perk);
          } else if (hObj.type === 'hazard' && this.hazards.includes(hObj.hazard)) {
            handleHazardHit(hObj.hazard, hObj.hx, hObj.hy);
          } else if (hObj.type === 'projectile' && this.projectiles.includes(hObj.proj)) {
            handleProjectileHit(hObj.proj, hObj.hx, hObj.hy);
          } else if (hObj.type === 'boss' && !bossHitOnce && this.boss) {
            bossHitOnce = true;
            anyHit = true;
            const bonusDmg = isBarelyUlt ? 2 : (isKuramaCarryShot ? 2 : null);
            this._damageBoss(hObj.boss, hObj.hx, hObj.hy, s, perk, isBounce, bonusDmg);
          } else if (hObj.type === 'enemy' && this.enemies.includes(hObj.enemy)) {
            anyHit = true;
            const died = this._damageOrKillEnemy(hObj.enemy, hObj.hx, hObj.hy, s, perk, false, isKuramaCarryShot ? 2 : 1);
            if (died) shotKills += 1;
          }
        }
        return null; // beam goes full length in piercing mode
      }
      const first = hits[0];
      if (first.type === 'powerup') {
        anyHit = true;
        this._activatePowerup(first.powerup, first.hx, first.hy, s, perk);
        return first;
      }
      if (first.type === 'hazard') {
        handleHazardHit(first.hazard, first.hx, first.hy);
        return first;
      }
      if (first.type === 'projectile') {
        handleProjectileHit(first.proj, first.hx, first.hy);
        return first;
      }
      anyHit = true;
      if (first.type === 'boss') {
        const bonusDmg = isBarelyUlt ? 2 : (isKuramaCarryShot ? 2 : null);
        this._damageBoss(first.boss, first.hx, first.hy, s, perk, isBounce, bonusDmg);
      } else if (first.type === 'enemy') {
        const died = this._damageOrKillEnemy(first.enemy, first.hx, first.hy, s, perk, false, isKuramaCarryShot ? 2 : 1);
        if (died) shotKills += 1;
      }
      return first;
    };

    for (const ang of angles) {
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const rdx = dx * cos - dy * sin;
      const rdy = dx * sin + dy * cos;

      const directHits = this._castSegmentAllTargets(muzzleX, muzzleY, rdx, rdy, maxRay, s, hitMul);
      const stoppedAt = processHitsOnSegment(directHits, false);

      if (stoppedAt) {
        const p1 = { x: muzzleX, y: muzzleY };
        const p2 = { x: muzzleX + rdx * stoppedAt.t, y: muzzleY + rdy * stoppedAt.t };
        this.lasers.push({ points: [p1, p2], style, widthMul, timer: 0.34, duration: 0.34 });
        this._spawnLaserParticles(p1, p2, style, s);
        continue;
      }

      // Ricochet Beam: bounce once off left (x=0) or right (x=w) wall
      if ((isDevAura || perk.id === 'ricochet') && Math.abs(rdx) > 0.02) {
        const wallX = rdx < 0 ? 0 : w;
        const tWall = (wallX - muzzleX) / rdx;
        const hitY = muzzleY + rdy * tWall;
        if (tWall > 0 && hitY >= 0 && hitY <= h) {
          const bdx = -rdx;
          const bdy = rdy;
          const bounceHits = this._castSegmentAllTargets(wallX, hitY, bdx, bdy, maxRay, s, hitMul);
          const bounceStop = processHitsOnSegment(bounceHits, true);
          const endDist = bounceStop ? bounceStop.t : maxRay;
          const p1 = { x: muzzleX, y: muzzleY };
          const p2 = { x: wallX, y: hitY };
          const p3 = { x: wallX + bdx * endDist, y: hitY + bdy * endDist };
          this.lasers.push({ points: [p1, p2, p3], style, widthMul, timer: 0.34, duration: 0.34 });
          this._spawnLaserParticles(p1, p2, style, s);
          continue;
        }
      }

      const p1 = { x: muzzleX, y: muzzleY };
      const p2 = { x: muzzleX + rdx * maxRay, y: muzzleY + rdy * maxRay };
      this.lasers.push({ points: [p1, p2], style, widthMul, timer: 0.34, duration: 0.34 });
      this._spawnLaserParticles(p1, p2, style, s);
    }

    if (this.gameMode === 'swarm' && shotKills >= 2) {
      const tiers = {
        2: { label: 'DOUBLE KILL! +5', pts: 5 },
        3: { label: 'TRIPLE KILL! +10', pts: 10 },
        4: { label: 'QUADRA KILL! +20', pts: 20 },
      };
      const reward = tiers[shotKills] || { label: `MEGA KILL x${shotKills}! +30`, pts: 30 };
      this.score += reward.pts;
      this._saveModeBestScore(this.score);
      this._recordShooterKill(this.score, this.combo);
      this._syncKillsUI();
      this.audio.playMultiKill(shotKills);
      this.shakeTimer = 0.22;
      this.effects.floaters.push({
        text: reward.label,
        x: w * 0.5,
        y: h * 0.32,
        vy: -38 * s,
        timer: 1.1,
        duration: 1.1,
      });
    }

    if (!anyHit) {
      if (this.combo >= 3) {
        this.audio.playComboBreak();
        if (isWeakChar && this.combo >= 5) {
          this._showMemeToast('Combo gone 💀 Kurama shocked!', './assets/memes/kurama_shock.png', 1650);
        }
      }
      this.combo = 0;
      this._syncComboUI();
    }
  }

  _damageBoss(boss, hx, hy, s, perk, isBounce = false, dmgOverride = null, fromUlt = false) {
    if (!this.boss || this.boss !== boss) return;
    this.combo += 1;
    this._syncComboUI();
    this._checkComboCallout(boss, s);

    if (!fromUlt) {
      this._addUltCharge(8);
    }

    let dmg = dmgOverride !== null ? dmgOverride : 1;
    if (dmgOverride === null) {
      if (perk?.id === 'sniper') dmg = 2;
      if (perk?.id === 'ricochet' && isBounce) dmg = 2;
    }

    boss.hp = Math.max(0, boss.hp - dmg);
    boss.hitFlashTimer = 0.2;
    this._syncModeHudVisibility();

    this.effects.rings.push({ x: hx, y: hy, timer: 0.32, duration: 0.32 });
    this.effects.floaters.push({
      text: `-${dmg} HP`,
      x: boss.x,
      y: boss.y - 26 * s,
      vy: -42 * s,
      timer: 0.65,
      duration: 0.65,
    });

    if (boss.kind === 'chappal') {
      // Shooting Flying Chappal knocks it back & interrupts charge without overlapping boss HUD
      const minBossY = Math.max((this.gameCanvas._logicalH || 800) * 0.35, 215 * s);
      boss.y = Math.max(minBossY, boss.y - 75 * s);
      boss.baseY = boss.y;
      boss.chappalState = 'patrol';
      boss.stateTimer = 2.4;
    }

    if (boss.hp > 0) {
      this.audio.playArmorClink();
      return;
    }

    // Boss Defeated!
    this.totalKills += 1;
    this._saveKills();

    const rageMult = this.activeUltId === 'insomnia_rage' ? 2 : 1;
    const bonus = (20 + (perk?.id === 'sniper' ? 5 : 0)) * (this.bossCycle + 1) * rageMult;
    this.score += bonus;
    this._saveModeBestScore(this.score);
    this._recordShooterKill(this.score, this.combo);

    // No free heals: only restore 1 heart if player defeated boss without losing a heart
    let healed = false;
    if (!this.bossDamagedPlayer && this.hearts < 3) {
      this.hearts = Math.min(3, this.hearts + 1);
      healed = true;
    }
    this.audio.playBossDefeated(healed);

    if (healed) {
      this.effects.floaters.push({
        text: 'FLAWLESS! +1 ❤️',
        color: '#22c55e',
        x: boss.x,
        y: boss.y - 68 * s,
        vy: -38 * s,
        timer: 1.25,
        duration: 1.25,
      });
    }

    const bossConfetti = Math.min(36, Math.max(0, MAX_PARTICLES - this.effects.particles.length));
    for (let i = 0; i < bossConfetti; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (95 + Math.random() * 240) * s;
      this.effects.particles.push({
        x: boss.x,
        y: boss.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35 * s,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 14,
        size: 6 + Math.random() * 5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        shape: 'rect',
        life: 0.9 + Math.random() * 0.4,
        maxLife: 1.3,
      });
    }

    this.effects.floaters.push({
      text: `BOSS DEFEATED! +${bonus}`,
      x: (this.gameCanvas._logicalW || 400) * 0.5,
      y: boss.y - 40 * s,
      vy: -34 * s,
      timer: 1.35,
      duration: 1.35,
    });

    this.enemies = [];
    this.boss = null;
    this.bossIdx += 1;
    if (this.bossIdx % 4 === 0) {
      this.bossCycle += 1;
    }
    this.bossSpawnTimer = 1.5;
    this._syncKillsUI();
  }

  _damageOrKillEnemy(enemy, hx, hy, s, perk, fromUlt = false, dmgBonus = 1) {
    if (!this.enemies.includes(enemy)) return false;
    this.combo += 1;
    this._syncComboUI();
    this._checkComboCallout(enemy, s);

    const shotDmg = Math.max(dmgBonus, isAuraFarmer(this.faces.slots.shooter?.character) ? 2 : 1);
    if (enemy.hp > shotDmg) {
      enemy.hp -= shotDmg;
      enemy.hitFlashTimer = 0.22;
      enemy.baseY = Math.max(80 * s, enemy.baseY - 52 * s);
      enemy.y = enemy.baseY;
      enemy.x += (enemy.x < 200 ? -24 : 24) * s;
      this.audio.playArmorClink();
      this.effects.rings.push({ x: hx, y: hy, timer: 0.28, duration: 0.28 });
      this.effects.floaters.push({
        text: 'ARMOR HIT!',
        x: enemy.x,
        y: enemy.y - 18 * s,
        vy: -44 * s,
        timer: 0.65,
        duration: 0.65,
      });
      return false;
    }

    this._handleKill(enemy, hx, hy, s, perk, fromUlt);
    this.enemies = this.enemies.filter((e) => e !== enemy);
    this.spawnTimer = Math.min(this.spawnTimer, this.gameMode === 'swarm' ? 0.15 : 0.65);
    return true;
  }

  _checkComboCallout(enemy, s) {
    const shooterChar = this.faces.slots.shooter?.character;
    const callouts = {
      3: '3x STREAK 🔥',
      5: '5x SYSTEM HANG 💀',
      10: isWeakAsAss(shooterChar) ? '10x 🦊 KURAMA SAVED YOU!' : '10x INSOMNIA KING 👑',
      15: '15x AURA GOD ⚡',
      20: '20x GODLIKE AURA +10,000! 🔱',
    };
    const text = callouts[this.combo];
    if (!text) return;
    this.audio.playComboMilestone(this.combo);
    this.shakeTimer = 0.24;
    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    this.effects.floaters.push({
      text,
      x: w * 0.5,
      y: Math.max(130 * s, (enemy?.y || h * 0.35) - 38 * s),
      vy: -36 * s,
      timer: 1.1,
      duration: 1.1,
    });
  }

  _loseHeart(enemy) {
    if (this.state !== 'PLAYING') return;
    if (isAuraFarmer(this.faces.slots.shooter?.character) && this.auraClutchCooldown <= 0) {
      this.auraClutchCooldown = 15.0;
      this.enemies = this.enemies.filter((e) => e !== enemy);
      this.spawnTimer = Math.min(this.spawnTimer, 0.75);
      this.audio.playBossDodge();
      const w = this.gameCanvas._logicalW || 400;
      const h = this.gameCanvas._logicalH || 800;
      const { s, cx, cy } = getBedLayout(w, h);
      this.effects.rings.push({ x: cx, y: cy - 35 * s, color: '#facc15', timer: 0.34, duration: 0.34 });
      this.effects.floaters.push({ text: 'DODGED!', color: '#facc15', x: cx, y: cy - 72 * s, vy: -38 * s, timer: 0.85, duration: 0.85 });
      return;
    }
    this.bossDamagedPlayer = true;
    const killerChar = enemy?.character || this.faces.slots[enemy?.role]?.character;
    this.lastHitBy = killerChar;
    this.hearts = Math.max(0, this.hearts - 1);
    this.combo = 0;
    this.enemies = this.enemies.filter((e) => e !== enemy);
    this.spawnTimer = Math.min(this.spawnTimer, 0.75);
    this.shakeTimer = 0.28;
    this.audio.stopTag('enemy');
    this.audio.playDamageThud();
    const shooterChar = this.faces.slots.shooter?.character;
    if (isBarelyOnMode(shooterChar) || isWeakAsAss(shooterChar)) {
      const w = this.gameCanvas._logicalW || 400;
      const h = this.gameCanvas._logicalH || 800;
      const { s, cy } = getBedLayout(w, h);
      this.effects.floaters.push({
        text: isBarelyOnMode(shooterChar) ? 'Battery 0% in 5 mins 🔋' : 'Lomdi bhi nahi bacha paya 💀',
        color: '#f97316',
        x: w * 0.5,
        y: cy - 82 * s,
        vy: -26 * s,
        timer: 1.5,
        duration: 1.5,
      });
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([45, 30, 45]);
    }

    if (this.damageFlash) {
      this.damageFlash.classList.add('active');
      clearTimeout(this.damageFlashTimeout);
      this.damageFlashTimeout = setTimeout(() => this.damageFlash && this.damageFlash.classList.remove('active'), 180);
    }

    this._syncHeartsUI();
    this._syncComboUI();

    if (this.hearts <= 0) {
      this.showGameOver(killerChar);
    }
  }

  _handleKill(enemy, hx, hy, s, perk, fromUlt = false, suppressScore = false) {
    this.totalKills += 1;
    this._saveKills();
    this.audio.playMosquitoKill();
    if (!fromUlt && !suppressScore) {
      this._addUltCharge(10);
    }

    if (!suppressScore) {
      const basePts = perk?.id === 'sniper' ? 3 : 1;
      const rageMult = this.activeUltId === 'insomnia_rage' ? 2 : 1;
      const darkBonus = this.powerCutTimer > 0 ? 2 : 0;
      const earned = basePts * Math.max(1, this.combo) * rageMult + darkBonus;
      this.score += earned;
      this._saveModeBestScore(this.score);
      this._recordShooterKill(this.score, this.combo);

      this._syncKillsUI();
      this.hudKills.classList.remove('bump');
      void this.hudKills.offsetWidth;
      this.hudKills.classList.add('bump');
      clearTimeout(this.killsBumpTimeout);
      this.killsBumpTimeout = setTimeout(() => this.hudKills && this.hudKills.classList.remove('bump'), 160);

      this.effects.floaters.push({
        text: darkBonus > 0 ? `🌑 +${earned}` : `+${earned}`,
        color: darkBonus > 0 ? '#fde047' : '#ffffff',
        x: enemy.x,
        y: enemy.y - 12 * s,
        vy: -52 * s,
        timer: 0.72,
        duration: 0.72,
      });
    }

    if (isBarelyOnMode(this.faces.slots.shooter?.character) && this.kuramaPanicUsed && this.combo === 25) {
      this.kuramaPanicUsed = false;
      this.effects.floaters.push({
        text: '🆘 FRAUD PASS RECHARGED (25x)! 🦊',
        color: '#f97316',
        x: enemy.x,
        y: enemy.y - 36 * s,
        vy: -36 * s,
        timer: 1.35,
        duration: 1.35,
      });
    }

    this.effects.rings.push({
      x: enemy.x,
      y: enemy.y + 8 * s,
      timer: 0.38,
      duration: 0.38,
    });

    const availParticles = Math.max(0, MAX_PARTICLES - this.effects.particles.length);
    const spawnCount = Math.min(24, availParticles);
    for (let i = 0; i < spawnCount; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (75 + Math.random() * 210) * s;
      const isBurst = i < 8;
      this.effects.particles.push({
        x: enemy.x + (Math.random() - 0.5) * 16 * s,
        y: enemy.y + (Math.random() - 0.5) * 16 * s,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - (isBurst ? 20 : 45) * s,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 12,
        size: isBurst ? 6 + Math.random() * 5 : 4.5 + Math.random() * 4.5,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        shape: Math.random() < 0.55 ? 'rect' : 'circle',
        life: isBurst ? 0.45 + Math.random() * 0.25 : 0.75 + Math.random() * 0.45,
        maxLife: isBurst ? 0.7 : 1.15,
      });
    }

    const pieces = [
      { kind: 'head', ox: 0, oy: -12, vx: (Math.random() - 0.5) * 110, vy: -130, va: (Math.random() - 0.5) * 5 },
      { kind: 'torso', ox: 0, oy: 12, vx: (Math.random() - 0.5) * 90, vy: -70, va: (Math.random() - 0.5) * 9 },
      { kind: 'arm', ox: -24, oy: -4, vx: -130 - Math.random() * 60, vy: -145, va: -8 },
      { kind: 'arm', ox: 24, oy: -4, vx: 130 + Math.random() * 60, vy: -145, va: 8 },
      { kind: 'leg', ox: -18, oy: 24, vx: -95 - Math.random() * 50, vy: -65, va: -7 },
      { kind: 'leg', ox: 18, oy: 24, vx: 95 + Math.random() * 50, vy: -65, va: 7 },
    ];
    for (const p of pieces) {
      this.ragdolls.push({
        kind: p.kind,
        role: enemy.role,
        character: enemy.character,
        x: enemy.x + p.ox * s,
        y: enemy.y + p.oy * s,
        vx: p.vx * s,
        vy: p.vy * s,
        angle: (Math.random() - 0.5) * 0.6,
        vAngle: p.va,
      });
    }
    if (this.ragdolls.length > MAX_RAGDOLLS) {
      this.ragdolls = this.ragdolls.slice(this.ragdolls.length - MAX_RAGDOLLS);
    }

    if (this.gameMode === 'classic' && this.totalKills > 0 && this.totalKills % MILESTONE_INTERVAL === 0) {
      clearTimeout(this.milestoneTimeout);
      this.milestoneTimeout = setTimeout(() => {
        if (this.state === 'PLAYING' && this.gameMode === 'classic') {
          this.showMilestone();
        }
      }, 950);
    }
  }

  _update(dt) {
    this.time += dt;

    if (this.state === 'MENU') {
      this.menuQuoteTimer += dt;
      if (this.menuQuoteTimer >= 4.8) {
        this.menuQuoteTimer = 0;
        this.menuQuoteIdx = (this.menuQuoteIdx + 1) % MENU_QUOTES.length;
      }
      return;
    }

    if (this.state !== 'PLAYING') return;

    if (this.kuramaPanicFreezeTimer > 0) {
      this.kuramaPanicFreezeTimer = Math.max(0, this.kuramaPanicFreezeTimer - dt);
      if (this.kuramaPanicFreezeTimer <= 0) {
        this._executeKuramaPanicShockwave();
      }
      return;
    }

    const w = this.gameCanvas._logicalW || 400;
    const h = this.gameCanvas._logicalH || 800;
    const s = Math.min(w / 420, h / 860);

    if (this.fireTimer > 0) this.fireTimer = Math.max(0, this.fireTimer - dt);
    if (this.cooldownTimer > 0) this.cooldownTimer = Math.max(0, this.cooldownTimer - dt);
    if (this.auraClutchCooldown > 0) this.auraClutchCooldown = Math.max(0, this.auraClutchCooldown - dt);
    if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    if (this.bedShakeTimer > 0) this.bedShakeTimer = Math.max(0, this.bedShakeTimer - dt);
    if (this.chaiBuffTimer > 0) {
      this.chaiBuffTimer = Math.max(0, this.chaiBuffTimer - dt);
      this._syncChaiBuffUI();
    }
    if (this.gameMode === 'splitscreen') {
      for (const pIdx of [1, 2]) {
        const sp = this.splitPlayers[pIdx];
        if (sp.fireTimer > 0) sp.fireTimer = Math.max(0, sp.fireTimer - dt);
        if (sp.cooldownTimer > 0) sp.cooldownTimer = Math.max(0, sp.cooldownTimer - dt);
        if (sp.chaiBuffTimer > 0) sp.chaiBuffTimer = Math.max(0, sp.chaiBuffTimer - dt);
      }
    }

    // Periodic Random Power-Up Drops (every 15 - 22s)
    this.powerupSpawnTimer -= dt;
    if (this.powerupSpawnTimer <= 0 && this.powerups.length === 0) {
      this.powerupSpawnTimer = 15 + Math.random() * 7;
      const hasHearts = this.gameMode === 'classic' || this.gameMode === 'stealth' || this.gameMode === 'boss';
      const canHeal = hasHearts && this.hearts < 3;
      const pool = ['coil', 'chai'];
      if (canHeal && Math.random() < 0.38) {
        pool.push('pillow');
      }
      const kind = pool[Math.floor(Math.random() * pool.length)];
      const fromLeft = Math.random() < 0.5;
      this.powerups.push({
        kind,
        x: fromLeft ? -35 : w + 35,
        y: this.gameMode === 'splitscreen' ? h * 0.50 : h * (0.24 + Math.random() * 0.20),
        vx: (fromLeft ? 1 : -1) * (76 + Math.random() * 24),
        seed: Math.random() * Math.PI * 2,
      });
    }
    this.powerups = this.powerups.filter((pu) => {
      pu.x += pu.vx * dt;
      return pu.x > -65 && pu.x < w + 65;
    });

    // Active Ultimate timer + Jungle Apex / Barely On Twist / Lomdi Shadow Clones
    if (this.activeUltId && this.ultTimer > 0) {
      this.ultTimer = Math.max(0, this.ultTimer - dt);
      if (this.activeUltId === 'lomdi_carry') {
        this.cloneFireTimer -= dt;
        if (this.cloneFireTimer <= 0) {
          this.cloneFireTimer = 0.55;
          this._fireCloneVolley();
        }
      }
      if (this.ultTimer <= 0) {
        const finishedUlt = this.activeUltId;
        this.activeUltId = null;
        this.ultDuration = 0;
        if (finishedUlt === 'barely_on_burst') {
          this.cooldownTimer = 1.5;
          this.activeFireCooldown = 1.5;
          this._showMemeToast('5-Minute Hero battery dead 🔋', './assets/memes/kurama_meme.jpg', 2100);
          this.effects.floaters.push({
            text: '😮‍💨 5 MIN KHATAM!',
            color: '#f97316',
            strokeColor: '#431407',
            fontScale: 1.24,
            boldStroke: true,
            holdLonger: true,
            x: w * 0.5,
            y: h * 0.44,
            vy: -14 * s,
            timer: 2.8,
            duration: 2.8,
          });
        }
      }
      this._syncUltUI();
    }
    if (this.gunFlashTimer > 0) {
      this.gunFlashTimer = Math.max(0, this.gunFlashTimer - dt);
    }
    if (this.activeUltId === 'golden_ak47') {
      this.gunAutoTimer -= dt;
      if (this.gunAutoTimer <= 0) {
        this.gunAutoTimer = 0.24;
        this._firePresidentialGunBullet();
      }
    }

    const { cx, cy, muzzleX, muzzleY } = getBedLayout(w, h);
    const faceX = cx - 60 * s;
    const faceY = cy - 42 * s;
    const isCurfew = this.activeUltId === 'curfew_1am';
    const isRakhiShield = this.activeUltId === 'rakhi_shield';
    const isHakiAura = this.activeUltId === 'conquerors_haki';
    const isPrismCamo = this.activeUltId === 'prism_camouflage';

    // Stealth Mode state machine ("Mummy Aa Gayi!")
    if (this.gameMode === 'stealth') {
      if (this.stealthPhase === 'CAUGHT') {
        if (this.chappalAttack) {
          this.chappalAttack.progress += dt / 0.55;
          if (this.chappalAttack.progress >= 1) {
            this.chappalAttack = null;
            this.shakeTimer = 0.3;
            if (this.damageFlash) {
              this.damageFlash.classList.add('active');
              clearTimeout(this.damageFlashTimeout);
              this.damageFlashTimeout = setTimeout(() => this.damageFlash && this.damageFlash.classList.remove('active'), 220);
            }
            this.showGameOver(null, 'CAUGHT_AWAKE');
          }
        }
        return;
      }

      if (!isCurfew) {
        this.stealthTimer -= dt;
      }
      if (this.stealthPhase === 'IDLE' && this.stealthTimer <= 0) {
        this.stealthPhase = 'WARNING';
        this.stealthIsFakeout = false;
        this.stealthInspector = Math.random() < 0.35 ? 'warden' : 'mummy';
        this.stealthTimer = Math.max(0.65, 0.9 - Math.min(0.25, this.score * 0.008));
        if (this.stealthInspector === 'warden') {
          this.audio.playWardenWarning();
        } else {
          this.audio.playStealthWarning(false);
        }
        this._syncModeHudVisibility();
      } else if (this.stealthPhase === 'WARNING' && this.stealthTimer <= 0) {
        this.stealthPhase = 'WATCHING';
        this.stealthTimer = 2.5;
        this.audio.playMummyPeek();
        this._syncModeHudVisibility();
      } else if (this.stealthPhase === 'FAKEOUT_WAIT') {
        if (this.stealthTimer <= 0) {
          this.stealthPhase = 'WATCHING';
          this.stealthIsFakeout = true;
          this.stealthInspector = Math.random() < 0.5 ? 'warden' : 'mummy';
          this.stealthTimer = 2.0;
          if (this.stealthInspector === 'warden') {
            this.audio.playWardenWarning();
          } else {
            this.audio.playStealthWarning(true);
          }
          this._syncModeHudVisibility();
        }
      } else if (this.stealthPhase === 'WATCHING') {
        if (!isPrismCamo && (this.isAiming || this.fireTimer > 0.16)) {
          this._triggerMummyCatch();
          return;
        }
        if (this.stealthTimer <= 0) {
          if (!this.stealthIsFakeout && Math.random() < 0.25) {
            // 25% Fake-Out Double Check! Mummy leaves then peeks back in 1.2s
            this.stealthPhase = 'FAKEOUT_WAIT';
            this.stealthTimer = 1.2;
            this._syncModeHudVisibility();
          } else {
            this.stealthPhase = 'IDLE';
            this.stealthIsFakeout = false;
            this.stealthTimer = 5 + Math.random() * 6;
            this._syncModeHudVisibility();
            this.audio.playStealthSafe();
            this.score += 3;
            this._saveModeBestScore(this.score);
            this._syncKillsUI();
            this.effects.floaters.push({
              text: 'SAFE! +3 😴',
              color: '#22c55e',
              x: cx - 30 * s,
              y: cy - 85 * s,
              vy: -36 * s,
              timer: 0.9,
              duration: 0.9,
            });
          }
        }
      }
    }

    // Hostile Room Events: "Light Chali Gayi" (Power Cut) & "Hostel Warden Inspection"
    if (this.gameMode !== 'stealth' && this.gameMode !== 'splitscreen') {
      if (this.powerCutTimer > 0) {
        const prevSec = Math.ceil(this.powerCutTimer);
        this.powerCutTimer = Math.max(0, this.powerCutTimer - dt);
        if (this.powerCutTimer <= 0) {
          this.audio.playPowerCut(false);
          this.powerCutCooldown = this.gameMode === 'swarm' ? (16 + Math.random() * 8) : (22 + Math.random() * 10);
          this._syncRoomEventBanner();
          this.effects.floaters.push({ text: '💡 LIGHT AA GAYI!', color: '#fde047', x: w * 0.5, y: h * 0.30, vy: -32 * s, timer: 1.0, duration: 1.0 });
        } else if (Math.ceil(this.powerCutTimer) !== prevSec) {
          this._syncRoomEventBanner();
        }
      } else if (this.wardenPhase === 'IDLE') {
        this.powerCutCooldown -= dt;
        if (this.powerCutCooldown <= 0) {
          this.powerCutTimer = 6.0;
          this.audio.playPowerCut(true);
          this.shakeTimer = Math.max(this.shakeTimer, 0.16);
          this._syncRoomEventBanner();
          this.effects.floaters.push({ text: '💡 LIGHT CHALI GAYI!', color: '#facc15', x: w * 0.5, y: h * 0.32, vy: -28 * s, timer: 1.2, duration: 1.2 });
        }
      }
    }

    if (this.gameMode === 'classic' && this.powerCutTimer <= 0) {
      if (!isCurfew) {
        this.wardenTimer -= dt;
      }
      if (this.wardenPhase === 'IDLE' && this.wardenTimer <= 0) {
        this.wardenPhase = 'WARNING';
        this.wardenBustedThisVisit = false;
        this.wardenTimer = 1.15;
        this.audio.playWardenWarning();
        this._syncRoomEventBanner();
      } else if (this.wardenPhase === 'WARNING' && this.wardenTimer <= 0) {
        this.wardenPhase = 'WATCHING';
        this.wardenTimer = 2.2;
        this.audio.playMummyPeek();
        this._syncRoomEventBanner();
      } else if (this.wardenPhase === 'WATCHING') {
        if (!isPrismCamo && !this.wardenBustedThisVisit && (this.isAiming || this.fireTimer > 0.16)) {
          this.wardenBustedThisVisit = true;
          this.wardenTimer = Math.min(this.wardenTimer, 0.55);
          this.audio.playWardenBusted();
          this.combo = 0;
          this.score = Math.max(0, this.score - 5);
          this._syncKillsUI();
          this.shakeTimer = Math.max(this.shakeTimer, 0.26);
          this.effects.floaters.push({
            text: 'SO JAA NALAYAK! -5 & COMBO 0 📚😤',
            color: '#ef4444',
            x: w * 0.5,
            y: h * 0.40,
            vy: -28 * s,
            timer: 1.45,
            duration: 1.45,
          });
        }
        if (this.wardenTimer <= 0) {
          const cleanEscape = !this.wardenBustedThisVisit;
          this.wardenPhase = 'IDLE';
          this.wardenBustedThisVisit = false;
          this.wardenTimer = 25 + Math.random() * 12;
          this._syncRoomEventBanner();
          if (cleanEscape) {
            this.audio.playStealthSafe();
            this.score += 5;
            this._saveModeBestScore(this.score);
            this._syncKillsUI();
            this.effects.floaters.push({ text: 'WARDEN FOOLED! +5 😴', color: '#22c55e', x: cx - 20 * s, y: cy - 85 * s, vy: -34 * s, timer: 1.0, duration: 1.0 });
          }
        }
      }
    }

    // Timed 60s countdown (Swarm + Pass & Play + Split-Screen)
    if (this.gameMode === 'swarm' || this.gameMode === 'passplay' || this.gameMode === 'splitscreen') {
      const prevSec = Math.ceil(this.swarmTimer);
      this.swarmTimer = Math.max(0, this.swarmTimer - dt);
      const curSec = Math.ceil(this.swarmTimer);
      if (curSec !== prevSec) {
        this._syncModeHudVisibility();
      }
      if (this.swarmTimer <= 0) {
        if (this.gameMode === 'passplay') {
          if (this.pvpTurn === 1) {
            this.p1Score = this.score;
            this.showPassPlayHandoff();
          } else {
            this.p2Score = this.score;
            this.showPvpResults();
          }
          return;
        }
        if (this.gameMode === 'splitscreen') {
          this.p1Score = this.splitPlayers[1].score;
          this.p2Score = this.splitPlayers[2].score;
          this.showPvpResults();
          return;
        }
        this._saveModeBestScore(this.score);
        this.showGameOver(null, 'TIME_UP');
        return;
      }
    }

    // Swarm Mode Hazard decoys
    if (this.gameMode === 'swarm') {

      this.hazardSpawnTimer -= dt;
      if (this.hazardSpawnTimer <= 0 && this.hazards.length < 2) {
        this.hazardSpawnTimer = 4.2 + Math.random() * 3.5;
        const fromLeft = Math.random() < 0.5;
        const kind = Math.random() < 0.5 ? 'phone' : 'water';
        this.hazards.push({
          kind,
          x: fromLeft ? -35 : w + 35,
          y: h * (0.28 + Math.random() * 0.22),
          vx: (fromLeft ? 1 : -1) * (120 + Math.random() * 60),
          seed: Math.random() * Math.PI * 2,
        });
      }
      this.hazards = this.hazards.filter((hz) => {
        hz.x += hz.vx * dt;
        return hz.x > -60 && hz.x < w + 60;
      });
    }

    // Boss Mode loop & AI
    if (this.gameMode === 'boss') {
      if (!this.boss) {
        this.bossSpawnTimer -= dt;
        if (this.bossSpawnTimer <= 0) {
          this._spawnNextBoss();
        }
      } else {
        const b = this.boss;
        b.age += dt;
        if (b.hitFlashTimer > 0) b.hitFlashTimer = Math.max(0, b.hitFlashTimer - dt);

        // Periodic Boss Projectile Attacks every 2.5 - 3.0s
        b.attackTimer -= dt;
        if (b.attackTimer <= 0) {
          b.attackTimer = 2.5 + Math.random() * 0.5;
          if (b.kind === 'alarm') {
            const dxP = faceX - b.x;
            const dyP = faceY - b.y;
            const lenP = Math.hypot(dxP, dyP) || 1;
            const spdP = 220 * b.spdMult * s;
            this.projectiles.push({
              kind: 'soundwave',
              name: 'Alarm Soundwave',
              x: b.x,
              y: b.y + 24 * s,
              vx: (dxP / lenP) * spdP,
              vy: (dyP / lenP) * spdP,
            });
            this.audio.playBossAttack('alarm');
          } else if (b.kind === 'mega_machar') {
            if (this.enemies.length < 3) {
              this._spawnEnemy(b.role);
            }
          } else if (b.kind === 'dengue_don') {
            for (const spread of [-0.22, 0, 0.22]) {
              const baseAng = Math.atan2(faceY - b.y, faceX - b.x) + spread;
              const spdP = 235 * b.spdMult * s;
              this.projectiles.push({
                kind: 'syringe',
                name: 'Don Syringe',
                x: b.x,
                y: b.y + 18 * s,
                vx: Math.cos(baseAng) * spdP,
                vy: Math.sin(baseAng) * spdP,
              });
            }
            this.audio.playBossAttack('syringe');
            if (this.enemies.length < 2) {
              this._spawnEnemy(b.role);
            }
          } else if (b.kind === 'chappal') {
            for (const spread of [-0.18, 0.18]) {
              const baseAng = Math.atan2(faceY - b.y, faceX - b.x) + spread;
              const spdP = 260 * b.spdMult * s;
              this.projectiles.push({
                kind: 'mini_chappal',
                name: 'Mini Chappal',
                x: b.x,
                y: b.y + 20 * s,
                vx: Math.cos(baseAng) * spdP,
                vy: Math.sin(baseAng) * spdP,
              });
            }
            this.audio.playBossAttack('chappal');
          }
        }

        if (b.kind === 'alarm') {
          b.x += b.vx * dt;
          b.y = b.baseY + Math.sin(b.age * 4.6) * 16 * s;
          if ((b.x < w * 0.16 && b.vx < 0) || (b.x > w * 0.84 && b.vx > 0)) b.vx *= -1;
          b.dodgeCooldown -= dt;

          // Smart dodge: dash sideways if player holds aim near Alarm Clock >= 0.6s
          const aimNearAlarm = this.isAiming
            && this.pullDist >= MIN_PULL_DIST
            && raySegmentCircleHit(muzzleX, muzzleY, this.aimDirX, this.aimDirY, h, b.x, b.y, 65 * s);
          if (aimNearAlarm) {
            b.aimHoldTime += dt;
            if (b.aimHoldTime >= 0.6 && b.dodgeCooldown <= 0) {
              b.dodgeCooldown = 1.6;
              b.aimHoldTime = 0;
              b.vx *= -1;
              const dashDir = b.x < w * 0.5 ? 1 : -1;
              b.x = Math.max(w * 0.16, Math.min(w * 0.84, b.x + dashDir * 95 * s));
              this.effects.rings.push({ x: b.x, y: b.y, timer: 0.24, duration: 0.24 });
              this.audio.playBossDodge();
            }
          } else {
            b.aimHoldTime = Math.max(0, b.aimHoldTime - dt * 2);
          }
        } else if (b.kind === 'mega_machar') {
          b.x += b.vx * dt;
          b.y = b.baseY + Math.sin(b.age * 3.4) * 20 * s;
          if (b.x < w * 0.18 && b.vx < 0) { b.vx = Math.abs(b.vx); b.facing = 1; }
          if (b.x > w * 0.82 && b.vx > 0) { b.vx = -Math.abs(b.vx); b.facing = -1; }
          this.bossMiniTimer -= dt;
          if (this.bossMiniTimer <= 0 && this.enemies.length < 3) {
            this.bossMiniTimer = 3.6;
            this._spawnEnemy(b.role);
          }
        } else if (b.kind === 'dengue_don') {
          b.x += b.vx * 1.1 * dt;
          b.y = b.baseY + Math.sin(b.age * 4.4) * 16 * s;
          if (b.x < w * 0.18 && b.vx < 0) b.vx = Math.abs(b.vx);
          if (b.x > w * 0.82 && b.vx > 0) b.vx = -Math.abs(b.vx);
        } else if (b.kind === 'chappal') {
          b.stateTimer -= dt;
          if (b.chappalState === 'patrol') {
            b.x += b.vx * dt;
            b.y = b.baseY + Math.sin(b.age * 4.0) * 18 * s;
            if ((b.x < w * 0.16 && b.vx < 0) || (b.x > w * 0.84 && b.vx > 0)) b.vx *= -1;
            if (b.stateTimer <= 0) {
              b.chappalState = 'telegraph';
              b.stateTimer = 0.72;
            }
          } else if (b.chappalState === 'telegraph') {
            if (b.stateTimer <= 0) {
              b.chappalState = 'charging';
              const dxB = faceX - b.x;
              const dyB = faceY - b.y;
              const dB = Math.hypot(dxB, dyB) || 1;
              b.chargeDirX = dxB / dB;
              b.chargeDirY = dyB / dB;
              this.audio.playBossAttack('chappal');
            }
          } else if (b.chappalState === 'charging') {
            const cSpd = 380 * b.spdMult * s;
            b.x += b.chargeDirX * cSpd * dt;
            b.y += b.chargeDirY * cSpd * dt;
            if (Math.hypot(b.x - faceX, b.y - faceY) < 55 * s || b.y >= cy - 45 * s) {
              b.y = b.baseY;
              b.x = w * (0.25 + Math.random() * 0.5);
              b.chappalState = 'patrol';
              b.stateTimer = 2.2;
              if (isRakhiShield || isHakiAura) {
                this.audio.playShieldBlock();
                this.effects.rings.push({ x: cx, y: cy - 40 * s, color: isHakiAura ? '#ef4444' : '#facc15', timer: 0.35, duration: 0.35 });
                this.effects.floaters.push({ text: isHakiAura ? 'HAKI BLOCK! ⚡' : 'SHIELDED! 🛡️', color: isHakiAura ? '#ef4444' : '#facc15', x: cx, y: cy - 90 * s, vy: -36 * s, timer: 0.8, duration: 0.8 });
              } else {
                this._loseHeart({ character: { name: 'The Flying Chappal' }, role: b.role });
              }
            }
          }
        }
      }

      // Update active boss projectiles (60% slower during 1 AM Curfew)
      const projSpeedMult = isCurfew ? 0.40 : 1.0;
      const projHits = [];
      this.projectiles = this.projectiles.filter((pr) => {
        pr.x += pr.vx * projSpeedMult * dt;
        pr.y += pr.vy * projSpeedMult * dt;
        if (isRakhiShield && Math.hypot(pr.x - cx, pr.y - (cy - 10 * s)) <= 160 * s) {
          this.audio.playShieldBlock();
          this.effects.rings.push({ x: pr.x, y: pr.y, color: '#facc15', timer: 0.28, duration: 0.28 });
          this.effects.floaters.push({ text: 'BLOCKED! 🛡️', color: '#facc15', x: pr.x, y: pr.y - 10 * s, vy: -34 * s, timer: 0.65, duration: 0.65 });
          return false;
        }
        if (isHakiAura && Math.hypot(pr.x - cx, pr.y - (cy - 22 * s)) <= 245 * s) {
          this.audio.playShieldBlock();
          this.effects.rings.push({ x: pr.x, y: pr.y, color: '#ef4444', timer: 0.28, duration: 0.28 });
          this.effects.floaters.push({ text: 'HAKI CRUSH! ⚡', color: '#ef4444', x: pr.x, y: pr.y - 10 * s, vy: -34 * s, timer: 0.65, duration: 0.65 });
          return false;
        }
        if (Math.hypot(pr.x - faceX, pr.y - faceY) < 42 * s || pr.y >= cy - 44 * s) {
          projHits.push(pr);
          return false;
        }
        return pr.y < h + 40 && pr.x > -50 && pr.x < w + 50;
      });
      for (const pr of projHits) {
        if (this.state === 'PLAYING') {
          this._loseHeart({ character: { name: pr.name || 'Boss Attack' }, role: 'mosquito1' });
        }
      }
    }

    // Continuous spawning (Classic, Stealth, Swarm)
    if (this.gameMode !== 'boss') {
      let maxConcurrent = 2;
      if (this.gameMode === 'classic') {
        maxConcurrent = this.score >= 25 ? 3 : (this.score >= 10 ? 2 : 1);
      } else if (this.gameMode === 'swarm') {
        maxConcurrent = this.swarmTimer < 20 ? 8 : (this.swarmTimer < 40 ? 7 : 6);
      } else if (this.gameMode === 'passplay') {
        maxConcurrent = this.swarmTimer < 25 ? 4 : 3;
      } else if (this.gameMode === 'splitscreen') {
        maxConcurrent = 5;
      }

      if (this.enemies.length < maxConcurrent) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
          const hasM1 = this.enemies.some((e) => e.role === 'mosquito1');
          const hasM2 = this.enemies.some((e) => e.role === 'mosquito2');
          const nextRole = !hasM1 ? 'mosquito1' : (!hasM2 ? 'mosquito2' : null);
          this._spawnEnemy(nextRole);
          this.spawnTimer = this.gameMode === 'swarm' ? 0.12 : 0.78;
        }
      }
    }

    const hitThisFrame = [];
    const shieldKills = [];
    const mummyWatching = this.gameMode === 'stealth' && this.stealthPhase === 'WATCHING';
    const wardenWatching = this.gameMode === 'classic' && this.wardenPhase === 'WATCHING' && !this.wardenBustedThisVisit;
    let moveDtBase = (mummyWatching || wardenWatching) ? dt * 0.30 : dt;
    if (isCurfew) moveDtBase *= 0.40;
    const scoreAggroMult = 1 + Math.min(1.1, this.score * 0.018);

    for (const e of this.enemies) {
      if (e.hitFlashTimer > 0) e.hitFlashTimer = Math.max(0, e.hitFlashTimer - dt);
      if (e.blinkVisualTimer > 0) e.blinkVisualTimer = Math.max(0, e.blinkVisualTimer - dt);
      if (e.frozenTimer > 0) {
        e.frozenTimer = Math.max(0, e.frozenTimer - dt);
        continue;
      }

      const moveDt = moveDtBase;
      e.age += moveDt;

      // Classic mode sudden speed bursts / dashes toward bed
      if (this.gameMode === 'classic') {
        e.dashTimer -= moveDt;
        if (e.dashTimer <= 0 && e.dashActiveTimer <= 0) {
          e.dashActiveTimer = 0.38;
          e.dashTimer = 2.0 + Math.random() * 1.8;
          this.effects.rings.push({ x: e.x, y: e.y, timer: 0.2, duration: 0.2 });
        }
        if (e.dashActiveTimer > 0) {
          e.dashActiveTimer = Math.max(0, e.dashActiveTimer - moveDt);
        }
      }

      const dashMult = e.dashActiveTimer > 0 ? 2.25 : 1.0;

      if (this.gameMode === 'splitscreen') {
        // Middle shared arena: weave horizontally & gently keep within center band
        e.x += e.vx * moveDt;
        const driftY = Math.sin(e.age * 1.9 + e.seed) * 38 * s;
        e.baseY += driftY * moveDt;
        if (e.baseY < h * 0.33) e.baseY = h * 0.33;
        if (e.baseY > h * 0.67) e.baseY = h * 0.67;
      } else if (e.trait === 'swooper') {
        const dxBed = faceX - e.x;
        const dyBed = faceY - e.y;
        const distBed = Math.hypot(dxBed, dyBed) || 1;
        e.x += ((dxBed / distBed) * 215 * s * scoreAggroMult * dashMult + e.vx * 0.25) * moveDt;
        e.baseY += (dyBed / distBed) * 175 * s * scoreAggroMult * dashMult * moveDt;
        e.facing = dxBed >= 0 ? 1 : -1;
      } else {
        e.x += e.vx * dashMult * moveDt;
        const baseDescend = e.age > 0.9 ? 82 * s : 44 * s;
        e.baseY += baseDescend * scoreAggroMult * dashMult * moveDt;
      }

      if (e.trait === 'teleporter' && !mummyWatching) {
        e.teleportTimer -= dt;
        if (e.teleportTimer <= 0) {
          e.teleportTimer = 1.85;
          e.blinkVisualTimer = 0.35;
          e.x = w * (0.18 + Math.random() * 0.64);
          e.baseY = Math.max(h * 0.16, Math.min(cy - 80 * s, e.baseY + (Math.random() - 0.5) * 65 * s));
          this.effects.rings.push({ x: e.x, y: e.y, timer: 0.26, duration: 0.26 });
        }
      }

      e.y = e.baseY + Math.sin(e.age * e.bobFreq) * e.bobAmp * s;

      const minX = w * 0.14;
      const maxX = w * 0.86;
      if (e.age > 0.45 && e.trait !== 'swooper') {
        if (e.x < minX && e.vx < 0) {
          e.vx = Math.abs(e.vx);
          e.facing = 1;
        } else if (e.x > maxX && e.vx > 0) {
          e.vx = -Math.abs(e.vx);
          e.facing = -1;
        }
      }

      // Rakhi Shield dome or Conqueror's Haki Kill Aura destroys any mosquito coming close!
      if (isRakhiShield && Math.hypot(e.x - cx, e.y - (cy - 10 * s)) <= 160 * s) {
        shieldKills.push(e);
        continue;
      }
      if (isHakiAura && Math.hypot(e.x - cx, e.y - (cy - 22 * s)) <= 245 * s) {
        this.effects.floaters.push({ text: 'HAKI KO! ⚡', color: '#ef4444', x: e.x, y: e.y - 24 * s, vy: -38 * s, timer: 0.68, duration: 0.68 });
        shieldKills.push(e);
        continue;
      }

      // Pause bed-damage while Mummy/Warden is actively watching or in Split-Screen shared arena!
      if (mummyWatching || wardenWatching || this.gameMode === 'splitscreen') {
        continue;
      }

      const distToFace = Math.hypot(e.x - faceX, e.y - faceY);
      const inBedZone = Math.abs(e.x - cx) < 150 * s && e.y >= cy - 52 * s;
      const hoveringOverBed = Math.abs(e.x - cx) < 160 * s && e.y >= cy - 120 * s;

      if (hoveringOverBed) {
        e.hoverTimer += dt;
      } else {
        e.hoverTimer = Math.max(0, e.hoverTimer - dt * 0.5);
      }

      if (distToFace < 48 * s || inBedZone || e.hoverTimer >= 0.8) {
        if (this.gameMode === 'swarm' || this.gameMode === 'passplay') {
          if (isAuraFarmer(this.faces.slots.shooter?.character) && this.auraClutchCooldown <= 0) {
            this.auraClutchCooldown = 15.0;
            this.audio.playBossDodge();
            this.effects.floaters.push({ text: 'DODGED!', color: '#facc15', x: e.x, y: cy - 58 * s, vy: -42 * s, timer: 0.85, duration: 0.85 });
            e.baseY = h * (0.14 + Math.random() * 0.16);
            e.hoverTimer = 0;
            continue;
          }
          const penaltySec = this.gameMode === 'passplay' ? 2.0 : 3.0;
          this.swarmTimer = Math.max(0, this.swarmTimer - penaltySec);
          this.audio.playTimePenalty();
          this._syncModeHudVisibility();
          this.effects.floaters.push({
            text: `-${penaltySec}s!`,
            color: '#ef4444',
            x: e.x,
            y: cy - 58 * s,
            vy: -42 * s,
            timer: 0.85,
            duration: 0.85,
          });
          e.baseY = h * (0.14 + Math.random() * 0.16);
          e.hoverTimer = 0;
          this.combo = 0;
          this._syncComboUI();
        } else {
          hitThisFrame.push(e);
        }
      }
    }

    if (shieldKills.length > 0) {
      const shooterPerk = getShooterPerk(this.faces.slots.shooter?.character);
      for (const sk of shieldKills) {
        if (this.enemies.includes(sk)) {
          this.audio.playShieldBlock();
          this._handleKill(sk, sk.x, sk.y, s, shooterPerk, true);
          this.enemies = this.enemies.filter((en) => en !== sk);
        }
      }
    }

    for (const e of hitThisFrame) {
      if (this.state === 'PLAYING') {
        this._loseHeart(e);
      }
    }

    this.lasers = this.lasers.filter((l) => {
      l.timer -= dt;
      return l.timer > 0;
    });
    if (this.lasers.length > MAX_LASERS) {
      this.lasers = this.lasers.slice(this.lasers.length - MAX_LASERS);
    }

    const gravity = 1150 * s;
    this.ragdolls = this.ragdolls.filter((r) => {
      r.vy += gravity * dt;
      r.x += r.vx * dt;
      r.y += r.vy * dt;
      r.angle += r.vAngle * dt;
      return r.y < h + 90;
    });

    this.effects.rings = this.effects.rings.filter((r) => {
      r.timer -= dt;
      return r.timer > 0;
    });
    this.effects.shockwaves = (this.effects.shockwaves || []).filter((sw) => {
      sw.timer -= dt;
      return sw.timer > 0;
    });
    this.effects.floaters = this.effects.floaters.filter((fl) => {
      fl.y += fl.vy * dt;
      fl.timer -= dt;
      return fl.timer > 0;
    });
    const dragFactor = Math.pow(0.40, dt);
    this.effects.particles = this.effects.particles.filter((pt) => {
      const gScale = pt.gravityScale !== undefined ? pt.gravityScale : 1;
      pt.vy += 320 * gScale * s * dt;
      pt.vx *= dragFactor;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.rot += pt.vRot * dt;
      pt.life -= dt;
      return pt.life > 0;
    });

    this._syncPanicUI(dt);
  }

  _render() {
    const isDark = this.theme === 'dark';

    if (this.bgDoodleCtx && this.bgDoodleCanvas) {
      const bw = this.bgDoodleCanvas._logicalW || window.innerWidth;
      const bh = this.bgDoodleCanvas._logicalH || window.innerHeight;
      drawBackgroundDoodle(this.bgDoodleCtx, bw, bh, this.selectedBackground, this.time, isDark);
    }

    if (this.state === 'MENU') {
      const w = this.menuCanvas._logicalW || 360;
      const h = this.menuCanvas._logicalH || 225;
      drawMenuScene(this.menuCtx, w, h, this.faces, this.time, this.menuQuoteIdx, isDark);
      return;
    }

    if (this.state === 'MILESTONE') {
      const mw = this.milestoneCanvas._logicalW || 268;
      const mh = this.milestoneCanvas._logicalH || 268;
      drawMilestoneCard(this.milestoneCtx, mw, mh, this.faces, this.time, isDark);
    }

    if (this.state === 'PLAYING' || this.state === 'PAUSED' || this.state === 'MILESTONE' || this.state === 'GAMEOVER') {
      const ctx = this.gameCtx;
      const w = this.gameCanvas._logicalW || 400;
      const h = this.gameCanvas._logicalH || 800;
      const s = Math.min(w / 420, h / 860);

      ctx.clearRect(0, 0, w, h);

      ctx.save();
      if (this.shakeTimer > 0 && this.state === 'PLAYING') {
        const mag = (this.shakeTimer / 0.16) * 5 * s;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      if (this.gameMode === 'splitscreen') {
        const splitPos = drawSplitScreenArena(ctx, w, h, this.faces, {
          p1Char: this.p1Shooter,
          p2Char: this.p2Shooter,
          p1Aiming: this.splitPlayers[1].aim.active,
          p2Aiming: this.splitPlayers[2].aim.active,
          p1FireTimer: this.splitPlayers[1].fireTimer,
          p2FireTimer: this.splitPlayers[2].fireTimer,
          bedSkin: this.selectedBedSkin,
          time: this.time,
        }, isDark);

        for (const pu of this.powerups) {
          drawPowerup(ctx, pu, s, this.time, isDark);
        }
        for (const e of this.enemies) {
          drawFlyingEnemy(ctx, this.faces, e, s, this.time, isDark);
        }
        if (this.state === 'PLAYING') {
          for (const pIdx of [1, 2]) {
            const sp = this.splitPlayers[pIdx];
            const muz = pIdx === 1 ? splitPos.p1 : splitPos.p2;
            if (sp.aim.active) {
              drawAimLine(ctx, w, h, muz.muzzleX, muz.muzzleY, {
                dirX: sp.aim.dirX,
                dirY: sp.aim.dirY,
                pullDist: sp.aim.pullDist,
                minPull: MIN_PULL_DIST,
                maxPull: MAX_PULL_DIST,
                startX: sp.aim.startX,
                startY: sp.aim.startY,
                curX: sp.aim.curX,
                curY: sp.aim.curY,
                onCooldown: sp.cooldownTimer > 0,
              }, s, isDark);
            }
          }
        }
        for (const laser of this.lasers) {
          drawLaserBeam(ctx, laser, s, this.time);
        }
        for (const piece of this.ragdolls) {
          drawRagdollPiece(ctx, this.faces, piece, s, this.time, isDark);
        }
        drawEffects(ctx, this.effects, s);
        ctx.restore();
        return;
      }

      const isStealthWatching = this.gameMode === 'stealth' && this.stealthPhase === 'WATCHING';
      const isWardenWatching = this.gameMode === 'classic' && this.wardenPhase === 'WATCHING' && !this.wardenBustedThisVisit;
      const isHiding = (isStealthWatching || isWardenWatching)
        && !this.isAiming
        && this.fireTimer <= 0.16;

      const { muzzleX, muzzleY } = drawBedAndShooter(ctx, w, h, this.faces, {
        isAiming: this.isAiming,
        fireTimer: this.fireTimer,
        bedShakeTimer: this.bedShakeTimer,
        activeUltId: this.activeUltId,
        gunAngle: this.isAiming ? Math.atan2(this.aimDirY, this.aimDirX) : this.gunAngle,
        gunFlashTimer: this.gunFlashTimer,
        bedSkin: this.selectedBedSkin,
        isHiding,
        time: this.time,
      }, isDark);

      drawUltimateArenaEffects(ctx, w, h, s, {
        activeUltId: this.activeUltId,
        time: this.time,
        faceMgr: this.faces,
      }, isDark);

      if (this.gameMode === 'stealth' && (this.stealthPhase === 'WATCHING' || this.stealthPhase === 'CAUGHT')) {
        if (this.stealthInspector === 'warden') {
          drawWardenPeek(ctx, w, h, s, this.time, isDark, 1);
        } else {
          drawMummyPeek(ctx, w, h, s, this.time, isDark, 1);
        }
      } else if (this.gameMode === 'classic' && this.wardenPhase === 'WATCHING') {
        drawWardenPeek(ctx, w, h, s, this.time, isDark, 1);
      }

      if (this.gameMode === 'boss' && this.boss) {
        drawBoss(ctx, this.faces, this.boss, s, this.time, isDark);
      }

      for (const haz of this.hazards) {
        drawHazard(ctx, haz, s, this.time, isDark);
      }

      for (const pu of this.powerups) {
        drawPowerup(ctx, pu, s, this.time, isDark);
      }

      for (const pr of this.projectiles) {
        drawProjectile(ctx, pr, s, this.time, isDark);
      }

      for (const e of this.enemies) {
        drawFlyingEnemy(ctx, this.faces, e, s, this.time, isDark);
      }

      if (this.powerCutTimer > 0) {
        drawPowerCutOverlay(ctx, w, h, s, {
          powerCutTimer: this.powerCutTimer,
          time: this.time,
          isAiming: this.isAiming,
          pullDist: this.pullDist,
          minPull: MIN_PULL_DIST,
          aimDirX: this.aimDirX,
          aimDirY: this.aimDirY,
          enemies: this.enemies,
          boss: this.gameMode === 'boss' ? this.boss : null,
        });
      }

      if (this.chappalAttack) {
        const p = Math.min(1, this.chappalAttack.progress);
        const cxP = this.chappalAttack.startX + (this.chappalAttack.endX - this.chappalAttack.startX) * p;
        const cyP = this.chappalAttack.startY + (this.chappalAttack.endY - this.chappalAttack.startY) * p - Math.sin(p * Math.PI) * 65 * s;
        drawFlyingChappalSprite(ctx, cxP, cyP, s, p * 14, false, false, 1.0);
      }

      if (this.isAiming && this.state === 'PLAYING') {
        drawAimLine(ctx, w, h, muzzleX, muzzleY, {
          dirX: this.aimDirX,
          dirY: this.aimDirY,
          pullDist: this.pullDist,
          minPull: MIN_PULL_DIST,
          maxPull: MAX_PULL_DIST,
          startX: this.dragStartX,
          startY: this.dragStartY,
          curX: this.dragCurX,
          curY: this.dragCurY,
          onCooldown: this.cooldownTimer > 0,
        }, s, isDark);
      }

      drawCooldownBar(ctx, w, h, s, this.cooldownTimer, this.activeFireCooldown || FIRE_COOLDOWN, isDark);

      for (const laser of this.lasers) {
        drawLaserBeam(ctx, laser, s, this.time);
      }

      for (const piece of this.ragdolls) {
        drawRagdollPiece(ctx, this.faces, piece, s, this.time, isDark);
      }

      drawEffects(ctx, this.effects, s);

      ctx.restore();
    }
  }

  _loop(now) {
    const dt = Math.min(0.05, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    this._update(dt);
    this._render();
    requestAnimationFrame((t) => this._loop(t));
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const game = new MuthMonstersGame();
  game.boot();
});
