const BUILTIN_FALLBACK = [
  {
    id: 'Master Cuter',
    name: 'Master Cuter',
    khubi: 'Hila hila ky maar doga',
    image: './assets/faces/shooter_normal.png',
    fireAlt: './assets/faces/shooter_fire.png',
    voicePool: 'enemy1',
  },
  {
    id: 'Beard Bhai',
    name: 'Beard Bhai',
    khubi: 'So jao ek baj raha hai',
    image: './assets/faces/mosquito1_normal.png',
    cryingAlt: './assets/faces/mosquito1_crying.png',
    voicePool: 'enemy1',
  },
  {
    id: 'Spiky Star',
    name: 'Spiky Star',
    khubi: 'Neend nahi aa rahi kya tujhe',
    image: './assets/faces/mosquito2_normal.png',
    cryingAlt: './assets/faces/mosquito2_crying.png',
    voicePool: 'enemy2',
  },
];

const ROSTER_ORDER = [
  'aura farmer',
  'nezuko chan',
  'chinese chomu',
  'nigerian rangila gay',
  'bauna',
  'ghop ghop expert',
  'nigerian president',
  'barely on mode',
  'weak as ass',
];

function getRosterRank(name) {
  const key = (name || '').trim().toLowerCase();
  const idx = ROSTER_ORDER.indexOf(key);
  return idx !== -1 ? idx : ROSTER_ORDER.length;
}

const ALT_EXPRESSIONS_BY_NAME = {
  'master cuter': { fireAlt: './assets/faces/shooter_fire.png', voicePool: 'enemy1' },
  'beard bhai': { cryingAlt: './assets/faces/mosquito1_crying.png', voicePool: 'enemy1' },
  'spiky star': { cryingAlt: './assets/faces/mosquito2_crying.png', voicePool: 'enemy2' },
  'weak as ass': { cryingAlt: './assets/memes/naruto_shock.png' },
};

const HEAD_FRAMING_BY_NAME = {
  'barely on mode': { scale: 1.15, yOffset: 0.02 },
  'weak as ass': { scale: 1.10, yOffset: 0.01 },
};

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

export class FaceManager {
  constructor() {
    this.roster = [];
    this.slots = {
      menu: { normal: null, alt: null, voicePool: 'enemy1', character: null },
      shooter: { normal: null, alt: null, voicePool: 'enemy1', character: null },
      mosquito1: { normal: null, alt: null, voicePool: 'enemy1', character: null },
      mosquito2: { normal: null, alt: null, voicePool: 'enemy2', character: null },
    };
  }

  async loadRoster(onProgress) {
    let items = [];
    if (!window.__MUTH_STATIC__) {
      try {
        const res = await fetch(`./api/characters?t=${Date.now()}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.characters) && data.characters.length > 0) {
            items = data.characters;
          }
        }
      } catch {
        // Fallback to static manifest if API server is unavailable
      }
    }

    if (items.length === 0) {
      try {
        const res = await fetch(`./characters/manifest.json?t=${Date.now()}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.characters) && data.characters.length > 0) {
            items = data.characters;
          }
        }
      } catch {
        // Fallback to built-in minimal roster
      }
    }

    if (items.length === 0) {
      items = BUILTIN_FALLBACK;
    }

    const total = items.length;
    let loaded = 0;

    const loadedRoster = await Promise.all(
      items.map(async (item) => {
        const known = ALT_EXPRESSIONS_BY_NAME[item.name.toLowerCase()] || {};
        const fireUrl = item.fireAlt || known.fireAlt || null;
        const cryingUrl = item.cryingAlt || known.cryingAlt || null;

        let normalImg = null;
        let fireImg = null;
        let cryingImg = null;
        try {
          normalImg = await loadImage(item.image);
        } catch {
          // Ignore broken image
        }
        if (fireUrl) {
          try {
            fireImg = await loadImage(fireUrl);
          } catch {
            // Optional alt
          }
        }
        if (cryingUrl) {
          try {
            cryingImg = await loadImage(cryingUrl);
          } catch {
            // Optional alt
          }
        }

        loaded++;
        if (onProgress) onProgress(loaded / Math.max(1, total));

        return {
          id: item.id,
          name: item.name,
          khubi: item.khubi,
          image: item.image,
          normalImg,
          fireImg,
          cryingImg,
          voicePool: item.voicePool || known.voicePool || null,
        };
      })
    );

    this.roster = loadedRoster
      .filter((c) => c.normalImg !== null)
      .sort((a, b) => {
        const ra = getRosterRank(a.name);
        const rb = getRosterRank(b.name);
        if (ra !== rb) return ra - rb;
        return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
      });

    // Ensure initial slots are populated for Main Menu / preview
    if (this.roster.length > 0) {
      const auraChar = this.roster.find((c) => c.name.trim().toLowerCase() === 'aura farmer') || this.roster[0];
      this.assignRole('menu', auraChar);

      if (!this.slots.shooter.character) {
        this.assignRole('shooter', auraChar);
      }
      if (!this.slots.mosquito1.character) {
        this.assignRole('mosquito1', this.roster[Math.min(1, this.roster.length - 1)]);
      }
      if (!this.slots.mosquito2.character) {
        this.assignRole('mosquito2', this.roster[Math.min(2, this.roster.length - 1)]);
      }
    }

    return this.roster;
  }

  assignRole(role, character) {
    if (!character) return;
    const altImg = role === 'shooter' ? character.fireImg : character.cryingImg;
    const defaultPool = role === 'mosquito2' ? 'enemy2' : 'enemy1';
    this.slots[role] = {
      normal: character.normalImg,
      alt: altImg || null,
      voicePool: character.voicePool || defaultPool,
      character,
    };
  }

  getVoicePool(role) {
    return this.slots[role]?.voicePool || (role === 'mosquito2' ? 'enemy2' : 'enemy1');
  }

  /**
   * Draws a character head centered at (x, y) scaled to targetHeight.
   * Automatically handles reaction overlays when a character has only 1 cutout photo.
   */
  drawHead(ctx, role, expression, x, y, targetHeight, angle = 0, time = 0) {
    const slot = (role && typeof role === 'object')
      ? {
          normal: role.normalImg,
          alt: expression === 'crying' ? role.cryingImg : role.fireImg,
          character: role,
        }
      : this.slots[role];
    if (!slot || !slot.normal) return;

    const useAlt = expression !== 'normal' && slot.alt;
    const img = useAlt ? slot.alt : slot.normal;

    const charKey = (slot.character?.name || '').trim().toLowerCase();
    const framing = HEAD_FRAMING_BY_NAME[charKey] || null;
    const scaleMul = framing ? framing.scale : 1;

    const aspect = img.width / Math.max(1, img.height);
    let drawH = targetHeight * scaleMul;
    let drawW = drawH * aspect;
    const offsetY = framing ? drawH * framing.yOffset : 0;

    let extraTilt = 0;
    let jitterX = 0;
    let jitterY = 0;
    if (expression === 'crying' && !useAlt) {
      jitterX = Math.sin(time * 38) * 1.8;
      jitterY = Math.cos(time * 44) * 1.2;
    }

    ctx.save();
    ctx.translate(x + jitterX, y + jitterY);
    ctx.rotate(angle + extraTilt);

    ctx.drawImage(img, -drawW / 2, -drawH / 2 + offsetY, drawW, drawH);

    if (expression === 'crying' && !useAlt) {
      this._drawCartoonTears(ctx, drawW, drawH, time);
    }

    ctx.restore();
  }

  _drawCartoonTears(ctx, w, h, time) {
    const dropOffset = (time * 32) % 10;
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.4;
    for (const side of [-1, 1]) {
      const tx = side * w * 0.21;
      const ty = h * 0.04 + dropOffset * 0.6;
      ctx.beginPath();
      ctx.moveTo(tx, ty - 5);
      ctx.quadraticCurveTo(tx + 5, ty + 3, tx, ty + 6);
      ctx.quadraticCurveTo(tx - 5, ty + 3, tx, ty - 5);
      ctx.fill();
      ctx.stroke();
    }
  }
}
