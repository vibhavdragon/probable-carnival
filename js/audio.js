const AUDIO_FILES = {
  fire: './assets/audio/fire.mp3',
  enemy1: [
    './assets/audio/enemy1_1.mp3',
    './assets/audio/enemy1_2.mp3',
    './assets/audio/enemy1_3.mp3',
    './assets/audio/enemy1_4.mp3',
    './assets/audio/enemy1_5.mp3',
    './assets/audio/enemy1_6.mp3',
    './assets/audio/enemy1_7.mp3',
  ],
  enemy2: [
    './assets/audio/enemy2_1.mp3',
    './assets/audio/enemy2_2.mp3',
    './assets/audio/enemy2_3.mp3',
    './assets/audio/enemy2_4.mp3',
    './assets/audio/enemy2_5.mp3',
    './assets/audio/enemy2_6.mp3',
    './assets/audio/enemy2_7.mp3',
    './assets/audio/enemy2_8.mp3',
  ],
};

export const CHARACTER_SELECT_SOUNDS = {
  'aura farmer': './sounds/select_aura_farmer.mp3',
  'bauna': './sounds/select_bauna.mp3',
  'beard bhai': './sounds/select_beard_bhai.mp3',
  'chinese chomu': './sounds/select_chinese_chomu.mp3',
  'ghop ghop expert': './sounds/select_ghop_ghop_expert.mp3',
  'master cuter': './sounds/select_master_cuter.mp3',
  'muthal jackson': './sounds/select_muthal_jackson.mp3',
  'nezuko chan': './sounds/select_nezuko_chan.mp3',
  'nigerian president': './sounds/select_nigerian_president.mp3',
  'nigerian rangila gay': './sounds/select_nigerian_rangila_gay.mp3',
  'spiky star': './sounds/select_spiky_star.mp3',
};

function getSelectSoundUrl(characterName) {
  const key = (characterName || '').trim().toLowerCase();
  if (CHARACTER_SELECT_SOUNDS[key]) return CHARACTER_SELECT_SOUNDS[key];
  const slug = key.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return slug ? `./sounds/select_${slug}.mp3` : null;
}

export class AudioManager {
  constructor() {
    this.ctx = null;
    this.sfxBus = null;
    this.noiseBuffer = null;
    this.lastKillSfxAt = 0;
    this.buffers = {
      fire: null,
      enemy1: [],
      enemy2: [],
      select: {},
    };
    this.availableSelectFiles = new Set();
    this.activeTracks = []; // { id, buffer, source, startedAt, offset, pausedAtOffset, gain }
    this.isPaused = false;
    this.lastPlayedIdx = { enemy1: -1, enemy2: -1 };
  }

  _ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx && !this.sfxBus) {
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 18;
      comp.ratio.value = 6;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;

      const master = this.ctx.createGain();
      master.gain.value = 0.92;
      master.connect(comp);
      comp.connect(this.ctx.destination);
      this.sfxBus = master;
    }
    if (this.ctx && !this.noiseBuffer) {
      const len = Math.floor(this.ctx.sampleRate * 1.5);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buf;
    }
    return this.ctx;
  }

  _sfxDest() {
    const ctx = this._ensureContext();
    return this.sfxBus || (ctx ? ctx.destination : null);
  }

  _playTone({
    type = 'sine',
    freqStart = 440,
    freqEnd = null,
    freqMid = null,
    midFrac = 0.45,
    duration = 0.15,
    startOffset = 0,
    gainPeak = 0.2,
    gainEnd = 0.001,
    attack = 0.008,
    vibratoHz = 0,
    vibratoDepth = 0,
    filterType = null,
    filterFreq = 1800,
    filterQ = 1,
    detune = 0,
  }) {
    const ctx = this._ensureContext();
    const dest = this._sfxDest();
    if (!ctx || !dest) return;

    const t0 = ctx.currentTime + startOffset;
    const t1 = t0 + Math.max(0.02, duration);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    if (detune) osc.detune.setValueAtTime(detune, t0);

    const safeStart = Math.max(20, freqStart);
    osc.frequency.setValueAtTime(safeStart, t0);
    if (freqMid !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqMid), t0 + duration * midFrac);
    }
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t1);
    }

    if (vibratoHz > 0 && vibratoDepth > 0) {
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(vibratoHz, t0);
      lfoGain.gain.setValueAtTime(vibratoDepth, t0);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t1 + 0.02);
    }

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(attack, duration * 0.4));
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0005, gainEnd), t1);

    if (filterType) {
      const flt = ctx.createBiquadFilter();
      flt.type = filterType;
      flt.frequency.setValueAtTime(filterFreq, t0);
      flt.Q.setValueAtTime(filterQ, t0);
      osc.connect(flt);
      flt.connect(gain);
    } else {
      osc.connect(gain);
    }
    gain.connect(dest);
    osc.start(t0);
    osc.stop(t1 + 0.025);
  }

  _playNoiseBurst({
    duration = 0.12,
    startOffset = 0,
    filterType = 'bandpass',
    freqStart = 1200,
    freqEnd = 400,
    q = 1.8,
    gainPeak = 0.25,
    gainEnd = 0.001,
  }) {
    const ctx = this._ensureContext();
    const dest = this._sfxDest();
    if (!ctx || !dest || !this.noiseBuffer) return;

    const t0 = ctx.currentTime + startOffset;
    const t1 = t0 + Math.max(0.02, duration);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const flt = ctx.createBiquadFilter();
    flt.type = filterType;
    flt.frequency.setValueAtTime(Math.max(40, freqStart), t0);
    flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t1);
    flt.Q.setValueAtTime(q, t0);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(gainPeak, t0);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0005, gainEnd), t1);

    src.connect(flt);
    flt.connect(gain);
    gain.connect(dest);
    src.start(t0, Math.random() * 0.4, duration + 0.03);
    src.stop(t1 + 0.03);
  }

  unlock() {
    this._ensureContext();
  }

  async preload(onProgress) {
    const ctx = this._ensureContext();
    const urls = [
      { key: 'fire', url: AUDIO_FILES.fire },
      ...AUDIO_FILES.enemy1.map((url, idx) => ({ key: 'enemy1', idx, url })),
      ...AUDIO_FILES.enemy2.map((url, idx) => ({ key: 'enemy2', idx, url })),
    ];

    let loaded = 0;
    const total = urls.length;

    await Promise.all([
      ...urls.map(async (item) => {
        try {
          const res = await fetch(item.url);
          const arr = await res.arrayBuffer();
          if (ctx) {
            const decoded = await ctx.decodeAudioData(arr);
            if (item.key === 'fire') {
              this.buffers.fire = decoded;
            } else {
              this.buffers[item.key][item.idx] = decoded;
            }
          }
        } catch {
          // Graceful fallback if audio decode fails
        } finally {
          loaded++;
          if (onProgress) onProgress(loaded / total);
        }
      }),
      (async () => {
        if (window.__MUTH_STATIC__) return;
        try {
          const res = await fetch('./api/select-sounds');
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.files)) {
              data.files.forEach((f) => this.availableSelectFiles.add(f.toLowerCase()));
            }
          }
        } catch {
          // Optional endpoint
        }
      })(),
    ]);
  }

  _playBuffer(tag, buffer, volume = 1.0, offset = 0) {
    const ctx = this._ensureContext();
    if (!ctx || !buffer) return;
    if (offset >= buffer.duration - 0.02) return;

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gainNode = ctx.createGain();
    gainNode.gain.value = volume;

    source.connect(gainNode);
    gainNode.connect(ctx.destination);

    const track = {
      tag,
      buffer,
      source,
      gainNode,
      volume,
      startedAt: ctx.currentTime,
      offset,
      pausedOffset: null,
      ended: false,
    };

    source.onended = () => {
      if (!this.isPaused) {
        track.ended = true;
        this.activeTracks = this.activeTracks.filter((t) => t !== track);
      }
    };

    this.activeTracks.push(track);
    source.start(0, offset);
  }

  stopTag(tag) {
    this.activeTracks = this.activeTracks.filter((track) => {
      if (track.tag === tag) {
        try {
          track.source.onended = null;
          track.source.stop();
        } catch {
          // Ignore already stopped
        }
        return false;
      }
      return true;
    });
  }

  stopAll() {
    this.isPaused = false;
    for (const track of this.activeTracks) {
      try {
        track.source.onended = null;
        track.source.stop();
      } catch {
        // Ignore
      }
    }
    this.activeTracks = [];
  }

  pauseAll() {
    if (this.isPaused || !this.ctx) return;
    this.isPaused = true;
    const now = this.ctx.currentTime;
    for (const track of this.activeTracks) {
      const elapsed = Math.max(0, now - track.startedAt);
      track.pausedOffset = track.offset + elapsed;
      try {
        track.source.onended = null;
        track.source.stop();
      } catch {
        // Ignore
      }
    }
    this.suspend();
  }

  resumeAll() {
    if (!this.isPaused || !this.ctx) return;
    this.isPaused = false;
    this.resumeContext();
    const pending = this.activeTracks.slice();
    this.activeTracks = [];
    for (const track of pending) {
      if (track.pausedOffset !== null && track.pausedOffset < track.buffer.duration - 0.04) {
        this._playBuffer(track.tag, track.buffer, track.volume, track.pausedOffset);
      }
    }
  }

  suspend() {
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }

  resumeContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playEnemyVoice(poolName) {
    const list = this.buffers[poolName]?.filter(Boolean);
    if (!list || !list.length) return;
    this.stopTag('enemy');

    let idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === this.lastPlayedIdx[poolName]) {
      idx = (idx + 1) % list.length;
    }
    this.lastPlayedIdx[poolName] = idx;
    this._playBuffer('enemy', list[idx], 1.0, 0);
  }

  playFire() {
    // Keep machar audio playing when firing and balance fire so it is clearly audible over machars
    this.stopTag('fire');
    if (this.buffers.fire) {
      this._playBuffer('fire', this.buffers.fire, 0.64, 0);
    } else {
      this._synthLaserFallback();
    }
  }

  playUiTap() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.055);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  async playCharacterSelect(characterName) {
    this.stopTag('select');
    const url = getSelectSoundUrl(characterName);
    if (!url) {
      this.playUiTap();
      return;
    }

    const fileName = url.split('/').pop().toLowerCase();
    if (this.availableSelectFiles.size === 0 || !this.availableSelectFiles.has(fileName)) {
      this.playUiTap();
      return;
    }

    try {
      const ctx = this._ensureContext();
      if (!ctx) {
        this.playUiTap();
        return;
      }
      if (!this.buffers.select[url]) {
        const res = await fetch(url);
        if (!res.ok) {
          this.playUiTap();
          return;
        }
        const arr = await res.arrayBuffer();
        this.buffers.select[url] = await ctx.decodeAudioData(arr);
      }
      this.stopTag('select');
      this._playBuffer('select', this.buffers.select[url], 0.95, 0);
    } catch {
      this.playUiTap();
    }
  }

  // --- Category 2: Mosquito Kill & Ragdoll Death Comedy SFX ---
  playMosquitoKill() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastKillSfxAt < 110) return;
    this.lastKillSfxAt = nowMs;

    const d = 0.075; // Land right after laser zap
    const r = Math.random();

    if (r < 0.20) {
      // 1. Wet Chappal Squish-Slap (THWACK + bubbly squelch)
      this._playNoiseBurst({ startOffset: d, duration: 0.085, filterType: 'bandpass', freqStart: 1900, freqEnd: 320, q: 1.5, gainPeak: 0.34 });
      this._playTone({ type: 'triangle', startOffset: d, freqStart: 195, freqEnd: 52, duration: 0.11, gainPeak: 0.28 });
      this._playTone({ type: 'sine', startOffset: d + 0.04, freqStart: 780, freqMid: 240, freqEnd: 120, midFrac: 0.55, duration: 0.16, gainPeak: 0.22 });
    } else if (r < 0.38) {
      // 2. "Aayein?!" (Classic Indian confusion sound - rising inquisitive double tone)
      this._playTone({
        type: 'sawtooth',
        startOffset: d,
        freqStart: 280,
        freqMid: 240,
        freqEnd: 480,
        midFrac: 0.35,
        duration: 0.24,
        gainPeak: 0.22,
        filterType: 'bandpass',
        filterFreq: 1100,
        filterQ: 3.2,
      });
      this._playTone({
        type: 'sine',
        startOffset: d + 0.08,
        freqStart: 380,
        freqEnd: 620,
        duration: 0.22,
        gainPeak: 0.18,
      });
    } else if (r < 0.54) {
      // 3. Cartoon Frying Pan / Coconut CLANG!
      this._playTone({ type: 'triangle', startOffset: d, freqStart: 360, freqMid: 490, freqEnd: 195, midFrac: 0.22, duration: 0.18, gainPeak: 0.28 });
      this._playTone({ type: 'sine', startOffset: d, freqStart: 620, freqEnd: 290, duration: 0.14, gainPeak: 0.16 });
      this._playNoiseBurst({ startOffset: d, duration: 0.04, filterType: 'highpass', freqStart: 2200, freqEnd: 1100, gainPeak: 0.22 });
    } else if (r < 0.70) {
      // 4. "Khatam... Tata... Bye Bye!" (High-pitched Chipmunk 3-bounce comedic cue)
      const tata = [
        { off: d + 0.00, f1: 740, f2: 660, dur: 0.09 }, // Kha-
        { off: d + 0.10, f1: 880, f2: 780, dur: 0.10 }, // -tam
        { off: d + 0.22, f1: 990, f2: 920, dur: 0.08 }, // Ta-
        { off: d + 0.31, f1: 990, f2: 880, dur: 0.10 }, // -ta
        { off: d + 0.44, f1: 1180, f2: 680, dur: 0.19 }, // Bye-bye!
      ];
      tata.forEach((s) => {
        this._playTone({
          type: 'sawtooth',
          startOffset: s.off,
          freqStart: s.f1,
          freqEnd: s.f2,
          duration: s.dur,
          gainPeak: 0.15,
          filterType: 'bandpass',
          filterFreq: 1800,
          filterQ: 2.5,
        });
        this._playTone({
          type: 'sine',
          startOffset: s.off,
          freqStart: s.f1 * 0.9,
          freqEnd: s.f2 * 0.9,
          duration: s.dur,
          gainPeak: 0.10,
        });
      });
    } else if (r < 0.85) {
      // 5. Short Reverb Fart / Pffft-Brrr-Echo!
      this._playTone({
        type: 'sawtooth',
        startOffset: d,
        freqStart: 84,
        freqEnd: 42,
        duration: 0.26,
        gainPeak: 0.32,
        vibratoHz: 34,
        vibratoDepth: 25,
        filterType: 'lowpass',
        filterFreq: 480,
      });
      this._playNoiseBurst({
        startOffset: d,
        duration: 0.16,
        filterType: 'bandpass',
        freqStart: 600,
        freqEnd: 180,
        q: 1.8,
        gainPeak: 0.22,
      });
      // Reverb tail
      this._playTone({
        type: 'sawtooth',
        startOffset: d + 0.14,
        freqStart: 62,
        freqEnd: 38,
        duration: 0.22,
        gainPeak: 0.15,
        vibratoHz: 28,
        vibratoDepth: 18,
        filterType: 'lowpass',
        filterFreq: 340,
      });
    } else {
      // 6. Cartoon "Nahiiii!" Squeak Scream
      this._playTone({
        type: 'sawtooth',
        startOffset: d,
        freqStart: 1320,
        freqMid: 760,
        freqEnd: 240,
        midFrac: 0.4,
        duration: 0.32,
        gainPeak: 0.19,
        vibratoHz: 24,
        vibratoDepth: 65,
        filterType: 'bandpass',
        filterFreq: 1050,
        filterQ: 2.2,
      });
    }
  }

  // --- Category 6: Bed Damage, Time Penalty, Hazards & Game Over ---
  playDamageThud() {
    if (!this._ensureContext()) return;
    // Heavy mattress thud
    this._playTone({ type: 'triangle', freqStart: 155, freqEnd: 42, duration: 0.22, gainPeak: 0.34 });
    // Squeaky bed spring BOING-oing-oing
    this._playTone({
      type: 'triangle',
      startOffset: 0.04,
      freqStart: 250,
      freqMid: 380,
      freqEnd: 210,
      midFrac: 0.35,
      duration: 0.34,
      gainPeak: 0.18,
      vibratoHz: 18,
      vibratoDepth: 48,
    });
    // Cheeky mosquito evil snicker ("heh-heh-heh")
    [0.16, 0.24, 0.32].forEach((off, i) => {
      this._playTone({
        type: 'sine',
        startOffset: off,
        freqStart: 780 + i * 55,
        freqEnd: 580 + i * 40,
        duration: 0.055,
        gainPeak: 0.11,
      });
    });
  }

  playTimePenalty() {
    if (!this._ensureContext()) return;
    this._playTone({ type: 'sawtooth', freqStart: 480, freqEnd: 165, duration: 0.18, gainPeak: 0.2, filterType: 'lowpass', filterFreq: 1200 });
    this._playTone({ type: 'triangle', startOffset: 0.11, freqStart: 320, freqEnd: 130, duration: 0.16, gainPeak: 0.18, vibratoHz: 20, vibratoDepth: 35 });
  }

  playHazardHit(kind) {
    if (!this._ensureContext()) return;
    if (kind === 'water') {
      // Glass of water shatter + splash
      this._playNoiseBurst({ duration: 0.24, filterType: 'highpass', freqStart: 2400, freqEnd: 950, q: 0.9, gainPeak: 0.32 });
      [2550, 3380, 4290, 5120, 3890].forEach((freq, i) => {
        this._playTone({
          type: 'sine',
          startOffset: i * 0.025,
          freqStart: freq,
          freqEnd: freq * 0.88,
          duration: 0.14,
          gainPeak: 0.11,
        });
      });
      this._playNoiseBurst({ startOffset: 0.1, duration: 0.22, filterType: 'bandpass', freqStart: 900, freqEnd: 280, q: 1.4, gainPeak: 0.2 });
    } else {
      // Roommate's phone cracked screen + angry notification buzz
      this._playNoiseBurst({ duration: 0.055, filterType: 'bandpass', freqStart: 2800, freqEnd: 900, q: 1.5, gainPeak: 0.34 });
      this._playTone({ type: 'sine', startOffset: 0.05, freqStart: 988, freqEnd: 960, duration: 0.09, gainPeak: 0.17 });
      this._playTone({ type: 'sine', startOffset: 0.14, freqStart: 659, freqEnd: 520, duration: 0.16, gainPeak: 0.18 });
      // Haptic buzz-buzz
      [0.02, 0.18].forEach((off) => {
        this._playTone({ type: 'sawtooth', startOffset: off, freqStart: 105, freqEnd: 92, duration: 0.09, gainPeak: 0.16, filterType: 'lowpass', filterFreq: 350 });
      });
    }
  }

  playGameOver(reason = 'KILLED') {
    if (!this._ensureContext()) return;
    if (reason === 'TIME_UP') {
      // Loud school / exam buzzer + clock wind-down
      [165, 233].forEach((f) => {
        this._playTone({ type: 'sawtooth', freqStart: f, freqEnd: f * 0.94, duration: 0.52, gainPeak: 0.18, filterType: 'lowpass', filterFreq: 1400 });
      });
      this._playTone({ type: 'triangle', startOffset: 0.45, freqStart: 780, freqEnd: 190, duration: 0.35, gainPeak: 0.14 });
      return;
    }
    // GTA "WASTED" deep sub-bass drop + Sad Trombone
    this._playTone({ type: 'sine', freqStart: 125, freqEnd: 32, duration: 0.55, gainPeak: 0.38 });
    this._playNoiseBurst({ duration: 0.25, filterType: 'lowpass', freqStart: 600, freqEnd: 110, gainPeak: 0.22 });

    const notes = [
      { f1: 293.66, f2: 286, off: 0.32, dur: 0.24 },
      { f1: 277.18, f2: 270, off: 0.58, dur: 0.24 },
      { f1: 261.63, f2: 254, off: 0.84, dur: 0.24 },
      { f1: 246.94, f2: 192, off: 1.10, dur: 0.62, vib: true },
    ];
    notes.forEach((n) => {
      this._playTone({
        type: 'sawtooth',
        startOffset: n.off,
        freqStart: n.f1,
        freqEnd: n.f2,
        duration: n.dur,
        gainPeak: 0.17,
        vibratoHz: n.vib ? 7 : 0,
        vibratoDepth: n.vib ? 9 : 0,
        filterType: 'lowpass',
        filterFreq: 1150,
      });
    });
  }

  playArmorClink() {
    if (!this._ensureContext()) return;
    this._playTone({ type: 'square', freqStart: 940, freqEnd: 520, duration: 0.085, gainPeak: 0.13 });
    this._playTone({ type: 'triangle', startOffset: 0.02, freqStart: 1480, freqEnd: 880, duration: 0.075, gainPeak: 0.1 });
  }

  // --- Category 3: "Mummy Aa Gayi!" Stealth Mode ---
  playStealthWarning(isFakeout = false) {
    if (!this._ensureContext()) return;
    // Creaky wooden door ("Krrrrrk...")
    this._playTone({
      type: 'sawtooth',
      freqStart: 170,
      freqMid: 285,
      freqEnd: 145,
      midFrac: 0.55,
      duration: 0.42,
      gainPeak: 0.16,
      vibratoHz: 19,
      vibratoDepth: 34,
      filterType: 'bandpass',
      filterFreq: 880,
      filterQ: 5.5,
    });
    // Approaching chappal footsteps outside room
    const steps = isFakeout ? [0.06, 0.16, 0.26, 0.36] : [0.1, 0.23, 0.36];
    steps.forEach((off, idx) => {
      this._playNoiseBurst({ startOffset: off, duration: 0.045, filterType: 'bandpass', freqStart: 950, freqEnd: 360, gainPeak: 0.16 + idx * 0.03 });
      this._playTone({ type: 'triangle', startOffset: off, freqStart: 120, freqEnd: 55, duration: 0.055, gainPeak: 0.15 + idx * 0.02 });
    });
    if (isFakeout) {
      // Extra dramatic fake-out sting!
      this._playTone({ type: 'sawtooth', startOffset: 0.02, freqStart: 440, freqEnd: 311, duration: 0.24, gainPeak: 0.15, filterType: 'lowpass', filterFreq: 1300 });
    }
  }

  playMummyPeek() {
    if (!this._ensureContext()) return;
    // Indian TV serial "Dhum-Tana" minor drama sting + heartbeat lub-dub
    [220, 311.13, 466.16].forEach((freq) => {
      this._playTone({ type: 'sawtooth', freqStart: freq, freqEnd: freq * 0.98, duration: 0.28, gainPeak: 0.09, filterType: 'lowpass', filterFreq: 1350 });
    });
    [0.05, 0.22].forEach((off) => {
      this._playTone({ type: 'sine', startOffset: off, freqStart: 78, freqEnd: 42, duration: 0.11, gainPeak: 0.24 });
    });
  }

  playStealthSafe() {
    if (!this._ensureContext()) return;
    // Relief sigh + cozy ding
    this._playNoiseBurst({ duration: 0.24, filterType: 'bandpass', freqStart: 920, freqEnd: 340, q: 2.2, gainPeak: 0.12 });
    this._playTone({ type: 'sine', startOffset: 0.04, freqStart: 523.25, freqEnd: 523.25, duration: 0.1, gainPeak: 0.12 });
    this._playTone({ type: 'sine', startOffset: 0.12, freqStart: 783.99, freqEnd: 783.99, duration: 0.18, gainPeak: 0.14 });
  }

  playChappalSlap() {
    if (!this._ensureContext()) return;
    // Soap opera shock crash + triple escalating wet chappal barrage + dizzy bird chirps
    this._playNoiseBurst({ duration: 0.18, filterType: 'highpass', freqStart: 1200, freqEnd: 400, gainPeak: 0.28 });
    this._playTone({ type: 'sine', freqStart: 140, freqEnd: 38, duration: 0.28, gainPeak: 0.34 });

    [0.05, 0.19, 0.33].forEach((off, idx) => {
      this._playNoiseBurst({ startOffset: off, duration: 0.09, filterType: 'bandpass', freqStart: 1650 + idx * 200, freqEnd: 280, q: 1.4, gainPeak: 0.36 });
      this._playTone({ type: 'sawtooth', startOffset: off, freqStart: 310 + idx * 40, freqEnd: 52, duration: 0.13, gainPeak: 0.26, filterType: 'lowpass', filterFreq: 950 });
    });

    [0.44, 0.56, 0.68].forEach((off, i) => {
      this._playTone({ type: 'sine', startOffset: off, freqStart: 1850 + i * 180, freqMid: 2450, freqEnd: 1700, midFrac: 0.45, duration: 0.09, gainPeak: 0.11 });
    });
  }

  // --- Category 4: 3 AM Boss Rush ---
  playBossIntro(kind) {
    if (!this._ensureContext()) return;
    if (kind === 'alarm') {
      // Piercing twin-bell school/alarm clock rattle
      for (let i = 0; i < 8; i++) {
        const off = i * 0.075;
        this._playTone({ type: 'triangle', startOffset: off, freqStart: 2560, freqEnd: 2480, duration: 0.06, gainPeak: 0.16 });
        this._playTone({ type: 'sine', startOffset: off + 0.025, freqStart: 3320, freqEnd: 3250, duration: 0.055, gainPeak: 0.12 });
      }
    } else if (kind === 'mega_machar') {
      // Subwoofer Apache helicopter mosquito buzz + villain drop
      this._playTone({
        type: 'sawtooth',
        freqStart: 88,
        freqMid: 124,
        freqEnd: 74,
        midFrac: 0.45,
        duration: 0.68,
        gainPeak: 0.26,
        vibratoHz: 18,
        vibratoDepth: 16,
        filterType: 'lowpass',
        filterFreq: 520,
      });
      this._playTone({ type: 'sine', startOffset: 0.18, freqStart: 130, freqEnd: 38, duration: 0.35, gainPeak: 0.3 });
    } else if (kind === 'dengue_don') {
      // Swagger mafia bass drop + mosquito whistle + gold bling sparkle
      this._playTone({
        type: 'sawtooth',
        freqStart: 95,
        freqMid: 138,
        freqEnd: 56,
        midFrac: 0.42,
        duration: 0.62,
        gainPeak: 0.28,
        vibratoHz: 16,
        vibratoDepth: 15,
        filterType: 'lowpass',
        filterFreq: 640,
      });
      [0.14, 0.26].forEach((off, i) => {
        this._playTone({ type: 'sine', startOffset: off, freqStart: 1320 + i * 320, freqEnd: 1760 + i * 240, duration: 0.14, gainPeak: 0.15 });
      });
    } else {
      // Flying Chappal boomerang swoosh + slam
      this._playNoiseBurst({ duration: 0.38, filterType: 'bandpass', freqStart: 320, freqEnd: 1650, q: 2.0, gainPeak: 0.26 });
      this._playTone({ type: 'triangle', startOffset: 0.34, freqStart: 160, freqEnd: 46, duration: 0.2, gainPeak: 0.3 });
    }
  }

  playBossAttack(kind) {
    if (!this._ensureContext()) return;
    if (kind === 'alarm') {
      [0, 0.09].forEach((off) => {
        this._playTone({ type: 'square', startOffset: off, freqStart: 1850, freqEnd: 1720, duration: 0.06, gainPeak: 0.11, filterType: 'bandpass', filterFreq: 1800, filterQ: 2 });
      });
    } else if (kind === 'syringe') {
      this._playTone({ type: 'triangle', freqStart: 1120, freqEnd: 380, duration: 0.15, gainPeak: 0.18 });
      this._playNoiseBurst({ duration: 0.12, filterType: 'highpass', freqStart: 1800, freqEnd: 750, gainPeak: 0.16 });
    } else {
      this._playNoiseBurst({ duration: 0.22, filterType: 'bandpass', freqStart: 420, freqEnd: 1450, q: 2.2, gainPeak: 0.2 });
    }
  }

  playBossDodge() {
    if (!this._ensureContext()) return;
    this._playTone({ type: 'sine', freqStart: 420, freqEnd: 1520, duration: 0.14, gainPeak: 0.17 });
  }

  playBossDefeated(healed = false) {
    if (!this._ensureContext()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      this._playTone({ type: 'triangle', startOffset: i * 0.08, freqStart: freq, freqEnd: freq * 1.01, duration: 0.24, gainPeak: 0.2 });
    });
    // Confetti pop
    this._playNoiseBurst({ startOffset: 0.08, duration: 0.09, filterType: 'bandpass', freqStart: 1400, freqEnd: 500, gainPeak: 0.24 });
    if (healed) {
      [1318.5, 1567.98, 1975.53].forEach((freq, i) => {
        this._playTone({ type: 'sine', startOffset: 0.34 + i * 0.07, freqStart: freq, freqEnd: freq, duration: 0.2, gainPeak: 0.14 });
      });
    }
  }

  // --- Category 5: Combos, Streaks & Multi-Kills ---
  playComboMilestone(combo) {
    if (!this._ensureContext()) return;
    if (combo >= 20) {
      // 20x GODLIKE: Super bass-boosted "AURA +10,000!" sub boom + thunderous power synth
      this._playTone({ type: 'sine', freqStart: 130, freqEnd: 24, duration: 0.85, gainPeak: 0.48 });
      this._playNoiseBurst({ duration: 0.35, filterType: 'lowpass', freqStart: 800, freqEnd: 80, gainPeak: 0.35 });
      // Shimmering power chord (C major spread)
      [261.63, 329.63, 392.0, 523.25, 659.25, 1046.5].forEach((f, i) => {
        this._playTone({ type: 'sawtooth', startOffset: 0.08 + i * 0.02, freqStart: f, freqEnd: f * 1.01, duration: 0.65, gainPeak: 0.12, filterType: 'lowpass', filterFreq: 2200 });
      });
    } else if (combo >= 15) {
      // 15x AURA GOD: Deep sub drop + shimmering synth aura chord
      this._playTone({ type: 'sine', freqStart: 115, freqEnd: 36, duration: 0.45, gainPeak: 0.34 });
      [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => {
        this._playTone({ type: 'triangle', startOffset: 0.06 + i * 0.02, freqStart: f, freqEnd: f * 1.01, duration: 0.52, gainPeak: 0.12 });
      });
    } else if (combo >= 10) {
      // 10x INSOMNIA KING: Cricket stadium airhorn ("Peeeee-po-po-po-po!") + crowd cheer
      const hits = [
        { off: 0.00, dur: 0.18, freq: 587.33 }, // Peeeee-
        { off: 0.22, dur: 0.09, freq: 466.16 }, // -po
        { off: 0.33, dur: 0.09, freq: 466.16 }, // -po
        { off: 0.44, dur: 0.09, freq: 466.16 }, // -po
        { off: 0.55, dur: 0.38, freq: 698.46 }, // -poooo!
      ];
      hits.forEach((h) => {
        this._playTone({ type: 'sawtooth', startOffset: h.off, freqStart: h.freq, freqEnd: h.freq * 0.99, duration: h.dur, gainPeak: 0.15, filterType: 'lowpass', filterFreq: 2200 });
        this._playTone({ type: 'square', startOffset: h.off, freqStart: h.freq * 0.5, freqEnd: h.freq * 0.49, duration: h.dur, gainPeak: 0.08, filterType: 'lowpass', filterFreq: 1100 });
      });
      // Crowd cheer / stadium noise
      this._playNoiseBurst({ startOffset: 0.24, duration: 0.75, filterType: 'bandpass', freqStart: 1400, freqEnd: 920, q: 0.6, gainPeak: 0.18 });
    } else if (combo >= 5) {
      // 5x SYSTEM HANG: Glitchy error stutter + heavy bass boom
      [0, 0.055, 0.11, 0.165].forEach((off, i) => {
        const f = i % 2 === 0 ? 580 : 390;
        this._playTone({ type: 'square', startOffset: off, freqStart: f, freqEnd: f, duration: 0.045, gainPeak: 0.11, filterType: 'lowpass', filterFreq: 1800 });
      });
      this._playTone({ type: 'sine', startOffset: 0.21, freqStart: 130, freqEnd: 40, duration: 0.34, gainPeak: 0.32 });
    } else if (combo >= 3) {
      // 3x STREAK: Quick hype arpeggio
      [523.25, 659.25, 783.99].forEach((f, i) => {
        this._playTone({ type: 'triangle', startOffset: i * 0.055, freqStart: f, freqEnd: f, duration: 0.13, gainPeak: 0.16 });
      });
    }
  }

  playMultiKill(count) {
    if (!this._ensureContext()) return;
    // Tiny "Moye Moye" Melancholic Flute Snippet on multi-kills!
    // The famous tragic flute melody: E5 -> D#5 -> E5 -> B4 -> C5
    const moyeMoyeNotes = [
      { f: 659.25, dur: 0.14, off: 0.08 }, // E5
      { f: 622.25, dur: 0.12, off: 0.23 }, // D#5
      { f: 659.25, dur: 0.16, off: 0.36 }, // E5
      { f: 493.88, dur: 0.22, off: 0.53 }, // B4
      { f: 523.25, dur: 0.38, off: 0.76, vibrato: true }, // C5 (held)
    ];

    moyeMoyeNotes.forEach((n) => {
      this._playTone({
        type: 'sine',
        startOffset: n.off,
        freqStart: n.f,
        freqEnd: n.f * 0.995,
        duration: n.dur,
        gainPeak: 0.20,
        gainEnd: 0.005,
        attack: 0.02,
        vibratoHz: n.vibrato ? 5.5 : 0,
        vibratoDepth: n.vibrato ? 8 : 0,
      });
      // Soft breathy harmonic for flute feel
      this._playTone({
        type: 'triangle',
        startOffset: n.off,
        freqStart: n.f * 2,
        freqEnd: n.f * 1.99,
        duration: n.dur * 0.7,
        gainPeak: 0.06,
        attack: 0.03,
      });
    });
  }

  playComboBreak() {
    if (!this._ensureContext()) return;
    // Comedic Sad Trombone / Glass Bottle Pop & Shatter
    // 1. Sudden glass bottle smash
    this._playNoiseBurst({ duration: 0.18, filterType: 'highpass', freqStart: 2800, freqEnd: 1200, q: 1.2, gainPeak: 0.26 });
    [2200, 3100, 4100].forEach((f, i) => {
      this._playTone({ type: 'sine', startOffset: i * 0.03, freqStart: f, freqEnd: f * 0.85, duration: 0.12, gainPeak: 0.09 });
    });
    // 2. Comedic Sad Trombone: Wah-wah-wah-waaaah (descending pitch with vibrato)
    const sadNotes = [
      { f1: 311.13, f2: 300, off: 0.14, dur: 0.16 }, // Wah
      { f1: 293.66, f2: 284, off: 0.32, dur: 0.16 }, // -wah
      { f1: 277.18, f2: 268, off: 0.50, dur: 0.16 }, // -wah
      { f1: 261.63, f2: 205, off: 0.68, dur: 0.44, vib: true }, // -waaaah
    ];
    sadNotes.forEach((n) => {
      this._playTone({
        type: 'sawtooth',
        startOffset: n.off,
        freqStart: n.f1,
        freqEnd: n.f2,
        duration: n.dur,
        gainPeak: 0.15,
        vibratoHz: n.vib ? 6.5 : 0,
        vibratoDepth: n.vib ? 8 : 0,
        filterType: 'lowpass',
        filterFreq: 1100,
      });
    });
  }

  playShieldBlock() {
    if (!this._ensureContext()) return;
    this._playTone({ type: 'sine', freqStart: 1046.5, freqEnd: 1567.98, duration: 0.11, gainPeak: 0.18 });
    this._playTone({ type: 'triangle', startOffset: 0.03, freqStart: 1975.5, freqEnd: 1318.5, duration: 0.09, gainPeak: 0.1 });
  }

  playPowerupPickup(kind) {
    if (!this._ensureContext()) return;
    if (kind === 'coil') {
      this._playNoiseBurst({ duration: 0.28, filterType: 'bandpass', freqStart: 1600, freqEnd: 420, q: 1.5, gainPeak: 0.22 });
      [523.25, 659.25, 1046.5].forEach((f, i) => {
        this._playTone({ type: 'triangle', startOffset: i * 0.06, freqStart: f, freqEnd: f * 1.04, duration: 0.18, gainPeak: 0.18 });
      });
    } else if (kind === 'chai') {
      [659.25, 880, 1174.66, 1318.5].forEach((f, i) => {
        this._playTone({ type: 'sine', startOffset: i * 0.05, freqStart: f, freqEnd: f, duration: 0.14, gainPeak: 0.17 });
      });
    } else {
      // Pillow heal chime
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this._playTone({ type: 'sine', startOffset: i * 0.065, freqStart: f, freqEnd: f, duration: 0.2, gainPeak: 0.18 });
      });
    }
  }

  playUltimateActivate(ultId) {
    if (!this._ensureContext()) return;
    // Universal dramatic anime power-up sub boom + surge
    this._playTone({ type: 'sine', freqStart: 150, freqEnd: 34, duration: 0.48, gainPeak: 0.36 });
    this._playTone({ type: 'sawtooth', freqStart: 180, freqEnd: 920, duration: 0.32, gainPeak: 0.14, filterType: 'lowpass', filterFreq: 2100 });

    if (ultId === 'conquerors_haki') {
      this._playTone({ type: 'sawtooth', startOffset: 0.05, freqStart: 95, freqEnd: 42, duration: 0.65, gainPeak: 0.25, vibratoHz: 18, vibratoDepth: 12, filterType: 'lowpass', filterFreq: 480 });
      this._playNoiseBurst({ startOffset: 0.06, duration: 0.4, filterType: 'bandpass', freqStart: 1800, freqEnd: 240, gainPeak: 0.24 });
    } else if (ultId === 'rakhi_shield' || ultId === 'prism_camouflage') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        this._playTone({ type: 'sine', startOffset: 0.05 + i * 0.05, freqStart: f, freqEnd: f * 1.01, duration: 0.26, gainPeak: 0.15 });
      });
    } else if (ultId === 'curfew_1am') {
      [659.25, 493.88, 392.0].forEach((f, i) => {
        this._playTone({ type: 'triangle', startOffset: 0.08 + i * 0.11, freqStart: f, freqEnd: f * 0.96, duration: 0.3, gainPeak: 0.16 });
      });
    } else if (ultId === 'earthquake_beam' || ultId === 'exploding_blood') {
      this._playNoiseBurst({ duration: 0.45, filterType: 'lowpass', freqStart: 1400, freqEnd: 120, gainPeak: 0.34 });
      this._playTone({ type: 'sawtooth', startOffset: 0.08, freqStart: 220, freqEnd: 48, duration: 0.5, gainPeak: 0.24, filterType: 'lowpass', filterFreq: 900 });
    } else if (ultId === 'moonwalk_ricochet') {
      [392.0, 466.16, 587.33, 783.99].forEach((f, i) => {
        this._playTone({ type: 'square', startOffset: 0.04 + i * 0.045, freqStart: f, freqEnd: f, duration: 0.16, gainPeak: 0.09, filterType: 'lowpass', filterFreq: 1800 });
      });
    } else if (ultId === 'golden_ak47') {
      // Heavy metallic AK-47 slide rack ("CHIK-CHAK!")
      this._playNoiseBurst({ startOffset: 0.02, duration: 0.045, filterType: 'highpass', freqStart: 2400, freqEnd: 1100, gainPeak: 0.28 });
      this._playTone({ type: 'square', startOffset: 0.03, freqStart: 620, freqEnd: 880, duration: 0.055, gainPeak: 0.14 });
      this._playNoiseBurst({ startOffset: 0.14, duration: 0.055, filterType: 'bandpass', freqStart: 2800, freqEnd: 1400, q: 2.0, gainPeak: 0.30 });
      this._playTone({ type: 'square', startOffset: 0.15, freqStart: 940, freqEnd: 1220, duration: 0.06, gainPeak: 0.16 });
    } else if (ultId === 'barely_on_burst') {
      // Baryon flame surge
      this._playNoiseBurst({ duration: 0.38, filterType: 'bandpass', freqStart: 520, freqEnd: 1850, q: 1.4, gainPeak: 0.25 });
      [330, 440, 659.25, 880].forEach((f, i) => {
        this._playTone({ type: 'sawtooth', startOffset: 0.03 + i * 0.04, freqStart: f, freqEnd: f * 1.08, duration: 0.22, gainPeak: 0.12, filterType: 'lowpass', filterFreq: 2100 });
      });
    } else if (ultId === 'lomdi_carry') {
      // Kurama roar + Shadow Clone poof burst
      this._playTone({ type: 'sawtooth', freqStart: 110, freqMid: 155, freqEnd: 52, midFrac: 0.4, duration: 0.55, gainPeak: 0.26, vibratoHz: 20, vibratoDepth: 14, filterType: 'lowpass', filterFreq: 680 });
      this._playNoiseBurst({ startOffset: 0.12, duration: 0.22, filterType: 'bandpass', freqStart: 1200, freqEnd: 380, q: 1.8, gainPeak: 0.22 });
    } else {
      // Momo Barrage, Hyper Overdrive, Insomnia Rage
      [440, 554.37, 659.25, 880].forEach((f, i) => {
        this._playTone({ type: 'sawtooth', startOffset: 0.05 + i * 0.04, freqStart: f, freqEnd: f * 1.04, duration: 0.18, gainPeak: 0.11, filterType: 'lowpass', filterFreq: 2000 });
      });
    }
  }

  _synthLaserFallback() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.25);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playPowerCut(isOut = true) {
    if (!this._ensureContext()) return;
    if (isOut) {
      // Heavy MCB trip switch CLACK + descending power-down hum
      this._playNoiseBurst({ duration: 0.06, filterType: 'bandpass', freqStart: 2200, freqEnd: 650, gainPeak: 0.28 });
      this._playTone({ type: 'sawtooth', startOffset: 0.04, freqStart: 240, freqEnd: 48, duration: 0.52, gainPeak: 0.22, filterType: 'lowpass', filterFreq: 750 });
    } else {
      // Light back on relay click + bright ding
      this._playNoiseBurst({ duration: 0.04, filterType: 'highpass', freqStart: 1800, freqEnd: 900, gainPeak: 0.22 });
      this._playTone({ type: 'sine', startOffset: 0.05, freqStart: 587.33, freqEnd: 880, duration: 0.16, gainPeak: 0.16 });
    }
  }

  playWardenWarning() {
    if (!this._ensureContext()) return;
    // Heavy boots thumping outside + metallic hostel gate rattle
    [0, 0.16, 0.32].forEach((off, idx) => {
      this._playTone({ type: 'triangle', startOffset: off, freqStart: 105 - idx * 6, freqEnd: 42, duration: 0.09, gainPeak: 0.26 });
      this._playNoiseBurst({ startOffset: off, duration: 0.06, filterType: 'lowpass', freqStart: 600, freqEnd: 180, gainPeak: 0.2 });
    });
    this._playTone({ type: 'sawtooth', startOffset: 0.1, freqStart: 392, freqEnd: 311, duration: 0.24, gainPeak: 0.12, filterType: 'lowpass', filterFreq: 1100 });
  }

  playWardenBusted() {
    if (!this._ensureContext()) return;
    // Angry whistle + stern buzzer lecture
    this._playTone({ type: 'sine', freqStart: 2450, freqMid: 2800, freqEnd: 2150, midFrac: 0.4, duration: 0.34, gainPeak: 0.2, vibratoHz: 26, vibratoDepth: 95 });
    this._playTone({ type: 'sawtooth', startOffset: 0.14, freqStart: 195, freqEnd: 130, duration: 0.32, gainPeak: 0.22, filterType: 'lowpass', filterFreq: 900 });
  }

  playKuramaPanic() {
    if (!this._ensureContext()) return;
    // Dramatic anime freeze sting followed by massive Kurama roar shockwave
    this._playTone({ type: 'sawtooth', freqStart: 520, freqEnd: 1180, duration: 0.18, gainPeak: 0.22, filterType: 'bandpass', filterFreq: 1400 });
    this._playTone({ type: 'sine', startOffset: 0.12, freqStart: 145, freqEnd: 28, duration: 0.72, gainPeak: 0.44 });
    this._playTone({ type: 'sawtooth', startOffset: 0.18, freqStart: 118, freqMid: 182, freqEnd: 54, midFrac: 0.38, duration: 0.68, gainPeak: 0.28, vibratoHz: 22, vibratoDepth: 18, filterType: 'lowpass', filterFreq: 720 });
    this._playNoiseBurst({ startOffset: 0.26, duration: 0.48, filterType: 'bandpass', freqStart: 1650, freqEnd: 160, q: 1.2, gainPeak: 0.34 });
  }

  playGunshot() {
    if (!this._ensureContext()) return;
    // Punchy arcade AK-47 crack + thump
    this._playNoiseBurst({ duration: 0.075, filterType: 'bandpass', freqStart: 2200, freqEnd: 380, q: 1.1, gainPeak: 0.32 });
    this._playTone({ type: 'sawtooth', freqStart: 260, freqEnd: 48, duration: 0.09, gainPeak: 0.24, filterType: 'lowpass', filterFreq: 980 });
  }

  playDevDeny() {
    if (!this._ensureContext()) return;
    // Dramatic "Are U Sure About That?!" suspicion / trap buzzer sting
    this._playTone({ type: 'sawtooth', freqStart: 311.13, freqEnd: 290, duration: 0.14, gainPeak: 0.2, filterType: 'lowpass', filterFreq: 1300 });
    this._playTone({ type: 'sawtooth', startOffset: 0.12, freqStart: 233.08, freqEnd: 175, duration: 0.26, gainPeak: 0.22, filterType: 'lowpass', filterFreq: 1100 });
  }
}
