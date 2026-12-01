export const SHOOTER_PERKS = {
  wide: {
    id: 'wide',
    label: 'Wide Beam',
    tag: '⚡ Wide Beam: Thicker laser hitbox',
  },
  ricochet: {
    id: 'ricochet',
    label: 'Ricochet Beam',
    tag: '↩️ Ricochet: Bounces off side walls',
  },
  double: {
    id: 'double',
    label: 'Double Shot',
    tag: '🔱 Double Shot: Fires 2 angled lasers',
  },
  sniper: {
    id: 'sniper',
    label: 'Sniper Focus',
    tag: '🎯 Sniper Focus: Steady aim +2 pts',
  },
};

export const MOSQUITO_TRAITS = {
  speedster: {
    id: 'speedster',
    label: 'Speedster',
    tag: '⚡ Speedster: Fast sharp zig-zags',
  },
  tank: {
    id: 'tank',
    label: 'Tank',
    tag: '🛡️ Tank: Takes 2 hits to kill',
  },
  teleporter: {
    id: 'teleporter',
    label: 'Teleporter',
    tag: '✨ Teleporter: Blinks to new spots',
  },
  swooper: {
    id: 'swooper',
    label: 'Swooper',
    tag: '🦅 Swooper: Dives fast at the bed',
  },
};

export const SHOOTER_KITS = {
  'aura farmer': {
    id: 'aura_farmer',
    laserStyle: 'haki',
    laserName: 'Red-Black Haki',
    laserTag: '⚡ Laser: Black-Red Lightning',
    ult: {
      id: 'conquerors_haki',
      name: "Conqueror's Haki",
      callout: "⚡ CONQUEROR'S HAKI!",
      icon: '⚡',
      color: '#ef4444',
      duration: 6.5,
      tag: "👑 Ult: Conqueror's Haki (6.5s Kill Aura + 5 Boss DMG)",
    },
  },
  'bauna': {
    id: 'bauna',
    laserStyle: 'rakhi',
    laserName: 'Golden-Red Sparkle',
    laserTag: '✨ Laser: Golden-Red Sparkle',
    ult: {
      id: 'rakhi_shield',
      name: 'Rakhi Shield',
      callout: '🛡️ RAKHI SHIELD!',
      icon: '🛡️',
      color: '#f59e0b',
      duration: 6.0,
      tag: '🛡️ Ult: Rakhi Shield (6s Invincible Dome)',
    },
  },
  'beard bhai': {
    id: 'beard_bhai',
    laserStyle: 'curfew',
    laserName: 'Sleepy Cyan Zzz',
    laserTag: '💤 Laser: Cyan Zzz Beam',
    ult: {
      id: 'curfew_1am',
      name: '1 AM Curfew',
      callout: '😴 1 AM CURFEW!',
      icon: '😴',
      color: '#06b6d4',
      duration: 5.0,
      tag: '😴 Ult: 1 AM Curfew (5s 60% Slow + Pauses Mummy)',
    },
  },
  'chinese chomu': {
    id: 'chinese_chomu',
    laserStyle: 'momo',
    laserName: 'Spicy Steam Red',
    laserTag: '🥟 Laser: Spicy Steam Red',
    ult: {
      id: 'momo_barrage',
      name: 'Momo Barrage',
      callout: '🥟 MOMO BARRAGE!',
      icon: '🥟',
      color: '#dc2626',
      duration: 5.0,
      tag: '🥟 Ult: Momo Barrage (5s 5-Way Fan Spread)',
    },
  },
  'ghop ghop expert': {
    id: 'ghop_ghop',
    laserStyle: 'hyper',
    laserName: 'Hydro Jet Beam',
    laserTag: '💦 Laser: High-Pressure Hydro',
    ult: {
      id: 'hyper_overdrive',
      name: 'Hyper Overdrive',
      callout: '💦 HYPER OVERDRIVE!',
      icon: '💦',
      color: '#0ea5e9',
      duration: 4.5,
      tag: '💦 Ult: Hyper Overdrive (4.5s Zero Cooldown)',
    },
  },
  'master cuter': {
    id: 'master_cuter',
    laserStyle: 'electric',
    laserName: 'Electric Yellow',
    laserTag: '⚡ Laser: Jagged Electric Yellow',
    ult: {
      id: 'earthquake_beam',
      name: 'Earthquake Beam',
      callout: '🌋 EARTHQUAKE BEAM!',
      icon: '🌋',
      color: '#eab308',
      duration: 0,
      tag: '🌋 Ult: Earthquake Beam (Mega Pierce + 3x Boss DMG)',
    },
  },
  'muthal jackson': {
    id: 'muthal_jackson',
    laserStyle: 'disco',
    laserName: 'Silver-Purple Disco',
    laserTag: '🎵 Laser: Silver-Purple Disco',
    ult: {
      id: 'moonwalk_ricochet',
      name: 'Moonwalk Ricochet',
      callout: '🕺 HEE-HEE MOONWALK!',
      icon: '🕺',
      color: '#a855f7',
      duration: 0,
      tag: '🕺 Ult: Moonwalk Ricochet (5-Wall Bounce Laser)',
    },
  },
  'nezuko chan': {
    id: 'nezuko_chan',
    laserStyle: 'blood',
    laserName: 'Neon Pink Flame',
    laserTag: '🌸 Laser: Neon Pink Flame',
    ult: {
      id: 'exploding_blood',
      name: 'Exploding Blood',
      callout: '🌸 EXPLODING BLOOD!',
      icon: '🌸',
      color: '#ec4899',
      duration: 0,
      tag: '🌸 Ult: Exploding Blood (Screen Wipe + 5 Boss DMG)',
    },
  },
  'nigerian president': {
    id: 'nigerian_president',
    laserStyle: 'jungle',
    laserName: 'Emerald Spear',
    laserTag: '🌿 Laser: Emerald Leaf Spear',
    ult: {
      id: 'golden_ak47',
      name: 'Golden AK-47',
      callout: '🔫 PRESIDENTIAL AK-47!!',
      icon: '🔫',
      color: '#eab308',
      duration: 6.0,
      tag: '🔫 Ult: Golden AK-47 (6s Auto-Aim + 3-Round Bullets)',
    },
  },
  'nigerian rangila gay': {
    id: 'nigerian_rangila_gay',
    laserStyle: 'rainbow',
    laserName: 'RGB Rainbow Star',
    laserTag: '🌈 Laser: RGB Rainbow Star',
    ult: {
      id: 'prism_camouflage',
      name: 'Prism Camouflage',
      callout: '🌈 PRISM CAMOUFLAGE!',
      icon: '🌈',
      color: '#f43f5e',
      duration: 6.0,
      tag: '🌈 Ult: Prism Camo (6s Mummy Immune + Wide Pierce)',
    },
  },
  'spiky star': {
    id: 'spiky_star',
    laserStyle: 'rage',
    laserName: 'Red-Orange Star',
    laserTag: '🔥 Laser: Spiky Red-Orange',
    ult: {
      id: 'insomnia_rage',
      name: 'Insomnia Rage',
      callout: '🔥 INSOMNIA RAGE!',
      icon: '🔥',
      color: '#f97316',
      duration: 5.0,
      tag: '🔥 Ult: Insomnia Rage (5s 2x Width, 2x Pts & Pierce)',
    },
  },
  'barely on mode': {
    id: 'barely_on_mode',
    laserStyle: 'baryon',
    laserName: 'Baryon Crimson-Gold',
    laserTag: '🦊 Laser: Baryon Crimson-Gold',
    ult: {
      id: 'barely_on_burst',
      name: 'Barely On Burst',
      callout: '🔥 BARELY ON BURST!',
      icon: '🔥',
      color: '#f97316',
      duration: 5.0,
      tag: '🔥 Ult: 5s Hero Burst (Rapid + 2x Boss, then 1.5s Tired)',
    },
  },
  'weak as ass': {
    id: 'weak_as_ass',
    laserStyle: 'rasengan',
    laserName: 'Tiny Rasengan Blue',
    laserTag: '🍥 Laser: Rasengan + 4th Kurama Shot',
    ult: {
      id: 'lomdi_carry',
      name: 'Lomdi Carry!',
      callout: '🦊 KURAMA SAVE ME!!',
      icon: '🐺',
      color: '#fb923c',
      duration: 6.0,
      tag: '🐺 Ult: 2 Shadow Clones + Bijuu Blast (6s)',
    },
  },
};

const CHAR_ALIASES = {
  'chinese chutiya': 'chinese chomu',
};

export function resolveCharKey(character) {
  const raw = (character?.name || '').trim().toLowerCase();
  return CHAR_ALIASES[raw] || raw;
}

export function isBarelyOnMode(character) {
  return resolveCharKey(character) === 'barely on mode';
}

export function isWeakAsAss(character) {
  return resolveCharKey(character) === 'weak as ass';
}

const SHOOTER_MAP = {
  'aura farmer': 'sniper',
  'master cuter': 'wide',
  'ghop ghop expert': 'double',
  'muthal jackson': 'ricochet',
  'nezuko chan': 'sniper',
  'bauna': 'wide',
  'beard bhai': 'ricochet',
  'chinese chomu': 'double',
  'nigerian president': 'wide',
  'nigerian rangila gay': 'ricochet',
  'spiky star': 'double',
  'barely on mode': 'double',
  'weak as ass': 'ricochet',
};

const MOSQUITO_MAP = {
  'beard bhai': 'tank',
  'spiky star': 'speedster',
  'bauna': 'speedster',
  'chinese chomu': 'teleporter',
  'ghop ghop expert': 'swooper',
  'master cuter': 'tank',
  'muthal jackson': 'teleporter',
  'nezuko chan': 'speedster',
  'nigerian president': 'tank',
  'nigerian rangila gay': 'swooper',
  'barely on mode': 'swooper',
  'weak as ass': 'teleporter',
};

function hashIndex(str, mod) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h) % mod;
}

export function getShooterPerk(character) {
  const key = resolveCharKey(character);
  if (key === 'aura farmer') {
    // Secret dev cover tag: keep +2 pts & OP passives hidden from UI
    return {
      id: 'sniper',
      label: 'Sniper Focus',
      tag: '🎯 Sniper Focus: Steady aim',
    };
  }
  const keys = Object.keys(SHOOTER_PERKS);
  const perkId = SHOOTER_MAP[key] || keys[hashIndex(key || 'default', keys.length)];
  return SHOOTER_PERKS[perkId] || SHOOTER_PERKS.wide;
}

export function getShooterKit(character) {
  const key = resolveCharKey(character);
  if (SHOOTER_KITS[key]) return SHOOTER_KITS[key];
  const kitList = Object.values(SHOOTER_KITS);
  return kitList[hashIndex(key || 'default', kitList.length)];
}

export function getMosquitoTrait(character) {
  const key = resolveCharKey(character);
  const keys = Object.keys(MOSQUITO_TRAITS);
  const traitId = MOSQUITO_MAP[key] || keys[hashIndex(key || 'default', keys.length)];
  return MOSQUITO_TRAITS[traitId] || MOSQUITO_TRAITS.speedster;
}
