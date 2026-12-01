import { isBarelyOnMode } from './perks.js';

export const MENU_QUOTES = [
  { side: 'right', lines: ['TUMHARI', 'MAA KA', 'BHAROSAAAA!'], pose: 'cycle_right' },
  { side: 'left', lines: ['RISHTY', 'MEIN', 'HAM', 'TUMHARY', 'BAAP HA'], pose: 'dramatic' },
  { side: 'right', lines: ["I'M", 'MUTH', 'MONSTER!'], pose: 'point' },
  { side: 'left', lines: ['HILA HILA', 'KY MAAR', 'DOGAAAA!'], pose: 'idle' },
];

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawMenuScene(ctx, w, h, faceMgr, time, quoteIndex, isDark = false) {
  ctx.clearRect(0, 0, w, h);

  const stickColor = isDark ? '#f1f5f9' : '#111111';
  const q = MENU_QUOTES[quoteIndex % MENU_QUOTES.length];
  const stickX = w * 0.49;

  // Background buzzers + subtle aura stars filling upper scene
  ctx.save();
  const stars = [
    [w * 0.14, h * 0.16, 2.5],
    [w * 0.28, h * 0.10, 1.8],
    [w * 0.74, h * 0.12, 2.2],
    [w * 0.87, h * 0.22, 2.6],
  ];
  for (let i = 0; i < stars.length; i++) {
    const [sx, sy, sr] = stars[i];
    ctx.globalAlpha = 0.35 + Math.sin(time * 3 + i * 1.4) * 0.25;
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 0.85;
  for (let m = 0; m < 2; m++) {
    const bx = m === 0 ? w * 0.18 + Math.sin(time * 2.2) * 14 : w * 0.82 + Math.cos(time * 2.0) * 14;
    const by = h * 0.20 + Math.sin(time * 4.2 + m * 2) * 8;
    const wing = Math.sin(time * 28 + m) * 5;
    ctx.strokeStyle = isDark ? 'rgba(241, 245, 249, 0.55)' : 'rgba(20, 20, 20, 0.45)';
    ctx.fillStyle = isDark ? '#f1f5f9' : '#1f2937';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(bx - 5, by - 4 + wing * 0.4, 5, 2.5, -0.5, 0, Math.PI * 2);
    ctx.ellipse(bx + 5, by - 4 - wing * 0.4, 5, 2.5, 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  const footY = h * 0.91;
  const hipY = h * 0.71;
  const shoulderY = h * 0.445;
  const headY = h * 0.295;

  const bob = Math.sin(time * 3.4) * 2.5;
  const headTilt = Math.sin(time * 2.2) * 0.08;

  // Stickman body
  ctx.save();
  ctx.strokeStyle = stickColor;
  ctx.fillStyle = stickColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4.6;

  // Legs
  ctx.beginPath();
  ctx.moveTo(stickX, hipY);
  ctx.lineTo(stickX - 18, footY);
  ctx.moveTo(stickX, hipY);
  ctx.lineTo(stickX + 18, footY);
  ctx.stroke();

  // Shoes
  ctx.beginPath();
  ctx.ellipse(stickX - 22, footY + 1, 7.5, 3.2, -0.08, 0, Math.PI * 2);
  ctx.ellipse(stickX + 22, footY + 1, 7.5, 3.2, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Torso
  ctx.beginPath();
  ctx.moveTo(stickX, shoulderY + bob * 0.35);
  ctx.lineTo(stickX, hipY);
  ctx.stroke();

  let pose = q.pose;
  if (pose === 'cycle_right') {
    const phase = Math.floor((time % 2.4) / 0.8);
    pose = phase === 1 ? 'peace' : phase === 2 ? 'point' : 'idle';
  }

  const sy = shoulderY + bob * 0.35;
  if (pose === 'peace') {
    ctx.beginPath();
    ctx.moveTo(stickX, sy);
    ctx.lineTo(stickX - 18, sy + 16);
    ctx.lineTo(stickX - 27, sy - 6);
    ctx.stroke();
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(stickX - 27, sy - 6);
    ctx.lineTo(stickX - 31, sy - 16);
    ctx.moveTo(stickX - 27, sy - 6);
    ctx.lineTo(stickX - 22, sy - 16);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(stickX - 27, sy - 5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4.6;

    ctx.beginPath();
    ctx.moveTo(stickX, sy);
    ctx.quadraticCurveTo(stickX + 16, sy + 22, stickX + 18, sy + 44);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(stickX + 18, sy + 44, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose === 'point') {
    ctx.beginPath();
    ctx.moveTo(stickX, sy);
    ctx.quadraticCurveTo(stickX - 11, sy + 12, stickX - 15, sy + 5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(stickX - 15, sy + 4, 5.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(stickX, sy);
    ctx.quadraticCurveTo(stickX + 16, sy + 22, stickX + 18, sy + 44);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(stickX + 18, sy + 44, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (pose === 'dramatic') {
    ctx.beginPath();
    ctx.moveTo(stickX, sy);
    ctx.lineTo(stickX - 21, sy + 18);
    ctx.lineTo(stickX - 31, sy + 1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(stickX - 31, sy + 1, 4.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(stickX, sy);
    ctx.lineTo(stickX + 18, sy + 20);
    ctx.lineTo(stickX + 7, sy + 10);
    ctx.stroke();
  } else {
    const sway = Math.sin(time * 4.5) * 2;
    ctx.beginPath();
    ctx.moveTo(stickX, sy);
    ctx.quadraticCurveTo(stickX - 16, sy + 22, stickX - 18 + sway, sy + 44);
    ctx.moveTo(stickX, sy);
    ctx.quadraticCurveTo(stickX + 16, sy + 22, stickX + 18 - sway, sy + 44);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(stickX - 18 + sway, sy + 44, 4, 0, Math.PI * 2);
    ctx.arc(stickX + 18 - sway, sy + 44, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Head (always Aura Farmer on Main Menu)
  faceMgr.drawHead(ctx, 'menu', 'normal', stickX + 2, headY + bob, h * 0.29, headTilt, time);

  // Speech bubble with bold, super-readable font
  const fontSize = Math.max(12.5, Math.min(14.5, w * 0.038));
  ctx.save();
  ctx.font = `900 ${fontSize}px "Poppins", "Segoe UI", Arial, sans-serif`;
  const lineH = fontSize * 1.28;
  let maxTextW = 0;
  for (const line of q.lines) {
    maxTextW = Math.max(maxTextW, ctx.measureText(line).width);
  }
  const padX = 14;
  const padY = 12;
  const bw = Math.max(94, maxTextW + padX * 2);
  const bh = q.lines.length * lineH + padY * 2 - 4;
  const by = headY - 8 + bob;
  const bx = q.side === 'right'
    ? Math.min(w - bw - 8, stickX + 44)
    : Math.max(8, stickX - 44 - bw);
  const tiltRad = q.side === 'right' ? 0.025 : -0.025;

  ctx.translate(bx + bw / 2, by + bh / 2);
  ctx.rotate(tiltRad);
  const lx = -bw / 2;
  const ly = -bh / 2;

  // Yellow offset drop shadow
  ctx.fillStyle = '#FCD32B';
  roundRectPath(ctx, lx + 4.5, ly + 4.5, bw, bh, 15);
  ctx.fill();

  // Bubble fill & stroke
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = isDark ? '#facc15' : '#141414';
  ctx.lineWidth = 2.6;
  const r = 15;
  const tailY = bh * 0.42;

  ctx.beginPath();
  ctx.moveTo(lx + r, ly);
  ctx.lineTo(lx + bw - r, ly);
  ctx.quadraticCurveTo(lx + bw, ly, lx + bw, ly + r);
  if (q.side === 'left') {
    ctx.lineTo(lx + bw, ly + tailY - 8);
    ctx.lineTo(lx + bw + 12, ly + tailY);
    ctx.lineTo(lx + bw, ly + tailY + 8);
  }
  ctx.lineTo(lx + bw, ly + bh - r);
  ctx.quadraticCurveTo(lx + bw, ly + bh, lx + bw - r, ly + bh);
  ctx.lineTo(lx + r, ly + bh);
  ctx.quadraticCurveTo(lx, ly + bh, lx, ly + bh - r);
  if (q.side === 'right') {
    ctx.lineTo(lx, ly + tailY + 8);
    ctx.lineTo(lx - 12, ly + tailY);
    ctx.lineTo(lx, ly + tailY - 8);
  }
  ctx.lineTo(lx, ly + r);
  ctx.quadraticCurveTo(lx, ly, lx + r, ly);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bold dialogue text
  ctx.fillStyle = '#111111';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  q.lines.forEach((line, idx) => {
    const ty = ly + padY + lineH * (idx + 0.5) - 2;
    ctx.fillText(line, 0, ty);
  });
  ctx.restore();
}

export function getBedLayout(w, h) {
  const s = Math.min(w / 420, h / 860);
  const cx = w * 0.48;
  const cy = h * 0.725;
  const muzzleX = cx + 6 * s;
  const muzzleY = cy - 6 * s;
  return { s, cx, cy, muzzleX, muzzleY };
}

function drawBedUnit(ctx, cx, cy, s, rotation, faceMgr, headTarget, state, isDark) {
  const recoil = state.fireTimer > 0 ? Math.sin((state.fireTimer / 0.34) * Math.PI) * 3.5 * s : 0;
  const bedShakeX = state.bedShakeTimer > 0 ? (Math.random() - 0.5) * 8 * s : 0;
  const bedShakeY = state.bedShakeTimer > 0 ? (Math.random() - 0.5) * 5 * s : 0;
  const skin = state.bedSkin || 'default';
  const outlineColor = skin === 'charpai'
    ? (isDark ? '#fde68a' : '#451a03')
    : (isDark ? '#cbd5e1' : '#111111');
  const dirSign = Math.cos(rotation) >= 0 ? 1 : -1;

  ctx.save();
  ctx.translate(cx + bedShakeX, cy + (recoil + bedShakeY) * dirSign);
  if (rotation) ctx.rotate(rotation);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Gamer RGB bed neon floor underglow
  if (skin === 'rgb') {
    const hue = (state.time * 110) % 360;
    const under = ctx.createRadialGradient(8, 38, 12, 8, 38, 175);
    under.addColorStop(0, `hsla(${hue}, 95%, 58%, 0.42)`);
    under.addColorStop(0.55, `hsla(${(hue + 90) % 360}, 95%, 55%, 0.18)`);
    under.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = under;
    ctx.beginPath();
    ctx.ellipse(8, 42, 172, 46, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bed legs
  ctx.fillStyle = skin === 'charpai' ? '#78350f' : (skin === 'rgb' ? '#0f172a' : outlineColor);
  ctx.fillRect(-140, 25, 16, 36);
  ctx.fillRect(-105, 16, 13, 28);
  ctx.fillRect(92, 42, 16, 34);
  ctx.fillRect(148, 22, 14, 30);

  if (skin === 'charpai') {
    // Bamboo corner posts & khatia frame
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 4.5;
    ctx.fillRect(-146, -54, 14, 80);
    ctx.strokeRect(-146, -54, 14, 80);
    ctx.fillRect(-48, -82, 14, 72);
    ctx.strokeRect(-48, -82, 14, 72);

    // Top bamboo bar & decorative lathe knobs
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(-148, -50);
    ctx.lineTo(-38, -78);
    ctx.lineTo(-34, -64);
    ctx.lineTo(-144, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rolled Gamcha / Desi Takiya pillow
    ctx.fillStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-132, 16);
    ctx.lineTo(-128, -14);
    ctx.quadraticCurveTo(-78, -32, -24, -52);
    ctx.lineTo(14, -40);
    ctx.lineTo(-78, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Gamcha white check stripes
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-114, -2);
    ctx.lineTo(-26, -34);
    ctx.moveTo(-98, 12);
    ctx.lineTo(-10, -24);
    ctx.stroke();

    // Bamboo side rail + Woven rope mattress
    ctx.strokeStyle = outlineColor;
    ctx.fillStyle = '#78350f';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-138, 28);
    ctx.lineTo(-138, 10);
    ctx.lineTo(-82, 22);
    ctx.lineTo(-82, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(-82, 22);
    ctx.lineTo(16, -42);
    ctx.quadraticCurveTo(95, -18, 166, 8);
    ctx.lineTo(106, 44);
    ctx.quadraticCurveTo(22, 52, -82, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Woven rope criss-cross lines
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2.2;
    for (let i = -3; i <= 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-40 + i * 24, 16 - i * 3);
      ctx.lineTo(28 + i * 22, -22 + i * 5);
      ctx.stroke();
    }
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-64 + i * 18, 14 - i * 10);
      ctx.lineTo(94 + i * 14, 34 - i * 8);
      ctx.stroke();
    }

    // Wooden bottom rail overhang
    ctx.fillStyle = '#92400e';
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-82, 26);
    ctx.lineTo(106, 46);
    ctx.lineTo(164, 12);
    ctx.lineTo(164, 28);
    ctx.lineTo(104, 60);
    ctx.lineTo(-82, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    const isRgb = skin === 'rgb';
    const isNet = skin === 'machardani';
    const rgbHue = (state.time * 110) % 360;

    // Headboard outer frame
    ctx.fillStyle = isRgb ? '#090d16' : (isNet ? '#0f766e' : (isDark ? '#1e293b' : '#ffffff'));
    ctx.strokeStyle = isRgb ? `hsl(${rgbHue}, 95%, 60%)` : outlineColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-144, 24);
    ctx.lineTo(-148, -68);
    ctx.lineTo(-42, -96);
    ctx.lineTo(-39, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Headboard inner panel
    ctx.fillStyle = isRgb ? '#111827' : (isNet ? '#115e59' : (isDark ? '#334155' : '#4b5056'));
    ctx.strokeStyle = isRgb ? `hsl(${(rgbHue + 120) % 360}, 95%, 62%)` : outlineColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-132, 4);
    ctx.lineTo(-135, -52);
    ctx.lineTo(-55, -75);
    ctx.lineTo(-54, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pillow / upper blanket collar
    ctx.fillStyle = isRgb ? '#312e81' : (isNet ? '#0ea5e9' : '#3f5553');
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-134, 20);
    ctx.lineTo(-130, -14);
    ctx.quadraticCurveTo(-80, -34, -24, -56);
    ctx.lineTo(14, -44);
    ctx.lineTo(-78, 30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mattress side under blanket
    ctx.fillStyle = isRgb ? '#1e293b' : (isDark ? '#475569' : '#ffffff');
    ctx.beginPath();
    ctx.moveTo(-138, 28);
    ctx.lineTo(-138, 8);
    ctx.lineTo(-82, 22);
    ctx.lineTo(-82, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Main blanket top
    ctx.fillStyle = isRgb ? '#1e1b4b' : (isNet ? '#38bdf8' : (isDark ? '#64748b' : '#9ca3af'));
    ctx.beginPath();
    ctx.moveTo(-82, 22);
    ctx.lineTo(16, -42);
    ctx.quadraticCurveTo(95, -18, 166, 8);
    ctx.lineTo(106, 44);
    ctx.quadraticCurveTo(22, 52, -82, 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // RGB LED trim stripe across blanket edge
    if (isRgb) {
      ctx.strokeStyle = `hsl(${(rgbHue + 180) % 360}, 95%, 62%)`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-78, 22);
      ctx.quadraticCurveTo(22, 49, 105, 42);
      ctx.lineTo(162, 8);
      ctx.stroke();
    }

    // Blanket side fold & wavy bottom overhang
    ctx.fillStyle = isRgb ? '#0f172a' : (isNet ? '#0284c7' : (isDark ? '#475569' : '#7b8086'));
    ctx.strokeStyle = isRgb ? `hsl(${rgbHue}, 95%, 60%)` : outlineColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-82, 22);
    ctx.quadraticCurveTo(-48, 36, -18, 36);
    ctx.quadraticCurveTo(18, 52, 48, 44);
    ctx.quadraticCurveTo(80, 56, 108, 46);
    ctx.lineTo(162, 12);
    ctx.lineTo(164, 34);
    ctx.lineTo(104, 62);
    ctx.quadraticCurveTo(60, 68, 22, 54);
    ctx.quadraticCurveTo(-30, 56, -82, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (state.isHiding) {
    ctx.fillStyle = skin === 'charpai' ? '#b45309' : (skin === 'rgb' ? '#312e81' : (isDark ? '#64748b' : '#9ca3af'));
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-118, 8);
    ctx.quadraticCurveTo(-78, -80, 12, -52);
    ctx.lineTo(148, 8);
    ctx.lineTo(-82, 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const zBob = Math.sin(state.time * 4) * 5;
    ctx.font = '900 22px Poppins, sans-serif';
    ctx.fillStyle = isDark ? '#93c5fd' : '#2563eb';
    ctx.textAlign = 'center';
    ctx.fillText('Zzz...', -68, -86 + zBob);

    if (skin === 'machardani') {
      drawMachardaniCanopy(ctx, state.time, isDark);
    }
    ctx.restore();
    return;
  }

  const stickColor = isDark ? '#f1f5f9' : '#111111';
  ctx.strokeStyle = stickColor;
  ctx.fillStyle = stickColor;
  ctx.lineWidth = 4.6;

  const neckTopX = -68;
  const neckTopY = -34;
  const shoulderX = -54;
  const shoulderY = -27;
  const pelvisX = 6;
  const pelvisY = -6;

  ctx.beginPath();
  ctx.moveTo(neckTopX, neckTopY);
  ctx.lineTo(pelvisX, pelvisY);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(pelvisX, pelvisY);
  ctx.lineTo(92, 12);
  ctx.moveTo(pelvisX, pelvisY);
  ctx.lineTo(84, 22);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(94, 10, 5, 2.5, -0.5, 0, Math.PI * 2);
  ctx.ellipse(86, 20, 5, 2.5, -0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(-14, -27);
  ctx.stroke();

  const handPump = state.isAiming
    ? Math.sin(state.time * 22) * 3.5
    : state.fireTimer > 0
      ? -6
      : 0;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(-28, -4);
  ctx.lineTo(pelvisX + handPump, pelvisY - 7 + handPump * 0.4);
  ctx.stroke();

  faceMgr.drawHead(ctx, headTarget, 'normal', -75, -45, 54, -0.22, state.time);

  // Nigerian President Golden AK-47 Gun Sprite when Ult active
  if (state.activeUltId === 'golden_ak47') {
    const gunAng = Number.isFinite(state.gunAngle) ? state.gunAngle : -Math.PI * 0.5;
    const gunRecoil = state.gunFlashTimer > 0 ? Math.sin((state.gunFlashTimer / 0.14) * Math.PI) * 7 : 0;
    ctx.save();
    ctx.translate(pelvisX - 6, pelvisY - 12);
    ctx.rotate(gunAng);
    ctx.translate(-gunRecoil, 0);

    // Wooden buttstock + pistol grip
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-26, -3);
    ctx.lineTo(-8, -5);
    ctx.lineTo(-8, 6);
    ctx.lineTo(-27, 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-2, 4);
    ctx.lineTo(5, 4);
    ctx.lineTo(1, 17);
    ctx.lineTo(-6, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curved Golden Banana Magazine
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.moveTo(11, 4);
    ctx.quadraticCurveTo(18, 16, 26, 22);
    ctx.lineTo(18, 25);
    ctx.quadraticCurveTo(10, 18, 5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shiny Gold AK Receiver & Barrel
    ctx.fillStyle = '#facc15';
    roundRectPath(ctx, -9, -6, 36, 11, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    roundRectPath(ctx, 27, -4, 24, 5.5, 2);
    ctx.fill();
    ctx.stroke();

    // Top sight + barrel muzzle tip
    ctx.fillStyle = '#111111';
    ctx.fillRect(46, -7, 4, 4);

    // Bright star muzzle flash when firing bullets
    if (state.gunFlashTimer > 0) {
      const fScale = 0.8 + (state.gunFlashTimer / 0.14) * 0.65;
      ctx.save();
      ctx.translate(54, -1.5);
      ctx.scale(fScale, fScale);
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? 15 : 5.5;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  if (state.fireTimer > 0) {
    const p = state.fireTimer / 0.34;
    ctx.save();
    ctx.globalAlpha = Math.min(1, p * 1.4);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.78)';
    ctx.beginPath();
    ctx.arc(pelvisX, pelvisY, 15, 0, Math.PI * 2);
    ctx.fill();

    if (state.fireTimer > 0.19) {
      const sp = 1 - (state.fireTimer - 0.19) / 0.15;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#111111';
      ctx.lineWidth = 2.4;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(pelvisX + side * (7 + sp * 7), pelvisY - 12 - sp * 4, 6.5, 5.5, side * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(pelvisX - 8 - sp * 5, pelvisY - 12 - sp * 3, 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (skin === 'machardani') {
    drawMachardaniCanopy(ctx, state.time, isDark);
  }

  ctx.restore();
}

function drawMachardaniCanopy(ctx, time, isDark) {
  ctx.save();
  const netStroke = isDark ? 'rgba(125, 211, 252, 0.42)' : 'rgba(14, 165, 233, 0.34)';
  const netFill = isDark ? 'rgba(56, 189, 248, 0.08)' : 'rgba(186, 230, 253, 0.14)';

  // Canopy poles on corners
  ctx.strokeStyle = isDark ? '#38bdf8' : '#0284c7';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-144, 20);
  ctx.lineTo(-144, -128);
  ctx.moveTo(156, 16);
  ctx.lineTo(156, -108);
  ctx.stroke();

  // Arched mesh dome
  ctx.fillStyle = netFill;
  ctx.strokeStyle = netStroke;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-148, 22);
  ctx.lineTo(-144, -128);
  ctx.quadraticCurveTo(10, -172, 156, -108);
  ctx.lineTo(164, 24);
  ctx.quadraticCurveTo(12, 48, -148, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle top mesh rib lines (leaving face center crisp)
  ctx.lineWidth = 1.3;
  ctx.setLineDash([5, 6]);
  for (let rx = -105; rx <= 115; rx += 55) {
    ctx.beginPath();
    ctx.moveTo(rx, -138 + Math.abs(rx) * 0.14);
    ctx.quadraticCurveTo(rx + 8, -110, rx, -86);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

export function getSplitScreenLayouts(w, h) {
  const s = Math.min(w / 420, h / 860);
  const sb = s * 0.84;
  const cx1 = w * 0.48;
  const cy1 = h * 0.815;
  const cx2 = w * 0.52;
  const cy2 = h * 0.185;
  return {
    s,
    sb,
    p1: { cx: cx1, cy: cy1, muzzleX: cx1 + 6 * sb, muzzleY: cy1 - 6 * sb },
    p2: { cx: cx2, cy: cy2, muzzleX: cx2 - 6 * sb, muzzleY: cy2 + 6 * sb },
  };
}

export function drawSplitScreenArena(ctx, w, h, faceMgr, splitState, isDark = false) {
  const { s, sb, p1, p2 } = getSplitScreenLayouts(w, h);

  // Subtle horizontal divider line at center
  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(100, 116, 139, 0.35)';
  ctx.lineWidth = 2.5 * s;
  ctx.setLineDash([10 * s, 8 * s]);
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5);
  ctx.lineTo(w, h * 0.5);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Player 1 (bottom upright)
  drawBedUnit(ctx, p1.cx, p1.cy, sb, 0, faceMgr, splitState.p1Char || 'shooter', {
    isAiming: splitState.p1Aiming,
    fireTimer: splitState.p1FireTimer,
    bedShakeTimer: 0,
    isHiding: false,
    bedSkin: splitState.bedSkin || 'default',
    time: splitState.time,
  }, isDark);

  // Player 2 (top rotated 180 deg)
  drawBedUnit(ctx, p2.cx, p2.cy, sb, Math.PI, faceMgr, splitState.p2Char || 'shooter', {
    isAiming: splitState.p2Aiming,
    fireTimer: splitState.p2FireTimer,
    bedShakeTimer: 0,
    isHiding: false,
    bedSkin: splitState.bedSkin || 'default',
    time: splitState.time,
  }, isDark);

  return { p1, p2 };
}

export function drawBedAndShooter(ctx, w, h, faceMgr, state, isDark = false) {
  const { s, cx, cy, muzzleX, muzzleY } = getBedLayout(w, h);
  drawBedUnit(ctx, cx, cy, s, 0, faceMgr, 'shooter', state, isDark);

  if (!state.isHiding && state.activeUltId === 'prism_camouflage') {
    const hue = (state.time * 260) % 360;
    ctx.save();
    ctx.globalAlpha = 0.26 + Math.sin(state.time * 10) * 0.08;
    ctx.strokeStyle = `hsl(${hue}, 95%, 60%)`;
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.arc(cx - 25 * s, cy - 22 * s, 96 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  return { muzzleX, muzzleY };
}

export function drawAimLine(ctx, w, h, muzzleX, muzzleY, aimState, s, isDark = false) {
  const { dirX, dirY, pullDist, minPull, maxPull, startX, startY, curX, curY, onCooldown } = aimState;
  const charge = Math.max(0, Math.min(1, (pullDist - minPull) / Math.max(1, maxPull - minPull)));
  const isCharged = pullDist >= minPull;

  ctx.save();

  // Dashed aim line from shooter muzzle when pulled enough
  if (isCharged) {
    const maxDist = Math.hypot(w, h) * 1.4;
    const endX = muzzleX + dirX * maxDist;
    const endY = muzzleY + dirY * maxDist;

    ctx.strokeStyle = onCooldown
      ? '#f97316'
      : (isDark ? '#facc15' : '#181818');
    ctx.lineWidth = (3.4 + charge * 2.0) * s;
    ctx.setLineDash([12 * s, 10 * s]);
    ctx.lineCap = 'butt';
    ctx.globalAlpha = onCooldown ? 0.55 : 0.92;
    ctx.beginPath();
    ctx.moveTo(muzzleX, muzzleY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Bow / Slingshot pull indicator at the bottom drag zone
  ctx.globalAlpha = 1;
  ctx.strokeStyle = isCharged ? (onCooldown ? '#f97316' : '#22c55e') : (isDark ? '#94a3b8' : '#64748b');
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(startX, startY, 18 * s, 0, Math.PI * 2);
  ctx.stroke();

  // Elastic pull line
  ctx.strokeStyle = isCharged ? (onCooldown ? '#fb923c' : '#facc15') : (isDark ? '#cbd5e1' : '#334155');
  ctx.lineWidth = 4 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(curX, curY);
  ctx.stroke();

  // Finger handle circle + charge ring
  ctx.fillStyle = isCharged ? (onCooldown ? 'rgba(249,115,22,0.35)' : 'rgba(34,197,94,0.32)') : 'rgba(148,163,184,0.28)';
  ctx.beginPath();
  ctx.arc(curX, curY, 16 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isCharged ? (onCooldown ? '#f97316' : '#22c55e') : (isDark ? '#e2e8f0' : '#1f2937');
  ctx.lineWidth = 2.6 * s;
  ctx.stroke();

  if (isCharged) {
    ctx.beginPath();
    ctx.arc(startX, startY, 23 * s, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.12, charge));
    ctx.strokeStyle = onCooldown ? '#f97316' : '#facc15';
    ctx.lineWidth = 3.5 * s;
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCooldownBar(ctx, w, h, s, cooldownTimer, maxCooldown, isDark = false) {
  if (cooldownTimer <= 0) return;
  const frac = Math.max(0, Math.min(1, 1 - cooldownTimer / maxCooldown));
  const bw = 116 * s;
  const bh = 8 * s;
  const bx = (w - bw) / 2;
  const by = h - 28 * s;

  ctx.save();
  ctx.fillStyle = isDark ? 'rgba(30, 41, 59, 0.85)' : 'rgba(226, 232, 240, 0.9)';
  roundRectPath(ctx, bx, by, bw, bh, 4 * s);
  ctx.fill();

  ctx.fillStyle = '#f97316';
  roundRectPath(ctx, bx, by, bw * frac, bh, 4 * s);
  ctx.fill();

  ctx.font = `800 ${Math.round(10.5 * s)}px Poppins, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillStyle = isDark ? '#cbd5e1' : '#334155';
  ctx.fillText('RECHARGING...', w / 2, by - 7 * s);
  ctx.restore();
}

const LASER_PALETTES = {
  classic: { outer: 'rgba(239, 68, 68, 0.48)', mid: 'rgba(251, 146, 60, 0.9)', core: '#fef9c3' },
  haki: { outer: 'rgba(220, 38, 38, 0.62)', mid: 'rgba(239, 68, 68, 0.95)', core: '#09090b' },
  rakhi: { outer: 'rgba(245, 158, 11, 0.55)', mid: 'rgba(220, 38, 38, 0.92)', core: '#fef08a' },
  curfew: { outer: 'rgba(34, 211, 238, 0.48)', mid: 'rgba(56, 189, 248, 0.9)', core: '#ecfeff' },
  momo: { outer: 'rgba(239, 68, 68, 0.55)', mid: 'rgba(249, 115, 22, 0.95)', core: '#fff7ed' },
  hyper: { outer: 'rgba(6, 182, 212, 0.54)', mid: 'rgba(103, 232, 249, 0.94)', core: '#ffffff' },
  electric: { outer: 'rgba(250, 204, 21, 0.56)', mid: 'rgba(253, 224, 71, 0.98)', core: '#ffffff', jagged: true },
  disco: { outer: 'rgba(168, 85, 247, 0.55)', mid: 'rgba(216, 180, 254, 0.92)', core: '#f8fafc' },
  blood: { outer: 'rgba(236, 72, 153, 0.58)', mid: 'rgba(244, 114, 182, 0.95)', core: '#fdf2f8' },
  jungle: { outer: 'rgba(16, 185, 129, 0.52)', mid: 'rgba(5, 150, 105, 0.95)', core: '#bbf7d0' },
  rage: { outer: 'rgba(239, 68, 68, 0.62)', mid: 'rgba(249, 115, 22, 0.95)', core: '#fef08a' },
  baryon: { outer: 'rgba(239, 68, 68, 0.60)', mid: 'rgba(249, 115, 22, 0.96)', core: '#fef08a' },
  rasengan: { outer: 'rgba(56, 189, 248, 0.56)', mid: 'rgba(14, 165, 233, 0.95)', core: '#f0f9ff' },
  kurama: { outer: 'rgba(220, 38, 38, 0.64)', mid: 'rgba(249, 115, 22, 0.98)', core: '#111827' },
  bullet: { outer: 'rgba(234, 179, 8, 0.44)', mid: 'rgba(250, 204, 21, 0.96)', core: '#ffffff' },
};

function getLaserPoints(laser) {
  if (Array.isArray(laser.points) && laser.points.length >= 2) return laser.points;
  const pts = [{ x: laser.x1, y: laser.y1 }, { x: laser.x2, y: laser.y2 }];
  if (laser.x3 !== undefined && laser.y3 !== undefined) {
    pts.push({ x: laser.x3, y: laser.y3 });
  }
  return pts;
}

const RAINBOW_BANDS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7'];

export function drawLaserBeam(ctx, laser, s, time = 0) {
  const alpha = Math.max(0, laser.timer / laser.duration);
  const wMul = laser.widthMul || 1;
  const style = laser.style || 'classic';
  const pts = getLaserPoints(laser);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = alpha;

  const traceSegments = (jaggedAmp = 0) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1];
      const b = pts[i];
      if (jaggedAmp <= 0) {
        ctx.lineTo(b.x, b.y);
        continue;
      }
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const steps = Math.max(4, Math.min(18, Math.floor(len / (32 * s))));
      for (let st = 1; st < steps; st++) {
        const f = st / steps;
        const jit = Math.sin(time * 85 + st * 2.7 + i) * jaggedAmp;
        ctx.lineTo(a.x + dx * f + nx * jit, a.y + dy * f + ny * jit);
      }
      ctx.lineTo(b.x, b.y);
    }
  };

  // True multi-color Rainbow beam: 7 parallel rainbow stripes visible simultaneously in one beam
  if (style === 'rainbow') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 24 * s * wMul;
    traceSegments(0);
    ctx.stroke();

    const bandStep = 2.65 * s * wMul;
    const bandWidth = 3.2 * s * wMul;
    const shift = Math.floor(time * 14) % RAINBOW_BANDS.length;
    for (let idx = 0; idx < RAINBOW_BANDS.length; idx++) {
      const offset = (idx - 3) * bandStep;
      ctx.strokeStyle = RAINBOW_BANDS[(idx + shift) % RAINBOW_BANDS.length];
      ctx.lineWidth = bandWidth;
      ctx.beginPath();
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1];
        const b = pts[i];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        if (i === 1) ctx.moveTo(a.x + nx * offset, a.y + ny * offset);
        ctx.lineTo(b.x + nx * offset, b.y + ny * offset);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  const pal = LASER_PALETTES[style] || LASER_PALETTES.classic;

  // High-speed Golden Bullet tracer streaks + flying slug tip
  if (style === 'bullet') {
    ctx.strokeStyle = pal.outer;
    ctx.lineWidth = 10 * s * wMul;
    ctx.setLineDash([22 * s, 16 * s]);
    traceSegments(0);
    ctx.stroke();

    ctx.strokeStyle = pal.mid;
    ctx.lineWidth = 4.6 * s * wMul;
    ctx.setLineDash([18 * s, 18 * s]);
    traceSegments(0);
    ctx.stroke();

    ctx.strokeStyle = pal.core;
    ctx.lineWidth = 2.0 * s * wMul;
    ctx.setLineDash([12 * s, 24 * s]);
    traceSegments(0);
    ctx.stroke();
    ctx.setLineDash([]);

    const last = pts[pts.length - 1];
    const prev = pts[pts.length - 2];
    const ang = Math.atan2(last.y - prev.y, last.x - prev.x);
    ctx.save();
    ctx.translate(last.x, last.y);
    ctx.rotate(ang);
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.ellipse(-4 * s, 0, 7 * s, 3.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    return;
  }

  ctx.strokeStyle = pal.outer;
  ctx.lineWidth = 17 * s * wMul;
  traceSegments(pal.jagged ? 5 * s : 0);
  ctx.stroke();

  ctx.strokeStyle = pal.mid;
  ctx.lineWidth = 8.5 * s * wMul;
  traceSegments(pal.jagged ? 4 * s : 0);
  ctx.stroke();

  ctx.strokeStyle = pal.core;
  ctx.lineWidth = (style === 'haki' ? 4.4 : 3.2) * s * wMul;
  traceSegments(pal.jagged ? 2.5 * s : 0);
  ctx.stroke();

  // Aura Farmer Haki lightning & Baryon crimson-gold flame crackles
  if (style === 'haki' || style === 'baryon') {
    ctx.strokeStyle = style === 'baryon' ? '#991b1b' : '#ef4444';
    ctx.lineWidth = 2.0 * s * Math.min(2.2, wMul);
    traceSegments(7.5 * s);
    ctx.stroke();
  } else if (style === 'kurama') {
    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.2 * s * Math.min(2.2, wMul);
    traceSegments(6.2 * s);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawFlyingEnemy(ctx, faceMgr, enemy, s, time, isDark = false) {
  const f = enemy.facing;
  const flap = Math.sin(time * 16 + enemy.seed) * 6 * s;
  const legWiggle = Math.cos(time * 14 + enemy.seed) * 4.5 * s;
  const isFlashing = enemy.hitFlashTimer > 0;
  const stickColor = isFlashing ? '#ef4444' : (isDark ? '#f1f5f9' : '#111111');

  ctx.save();
  ctx.translate(enemy.x, enemy.y);

  // Subtle orange aura (not too bright) when Barely On Mode spawns as a Machar
  if (isBarelyOnMode(enemy.character)) {
    const pulse = 1 + Math.sin(time * 6 + enemy.seed) * 0.06;
    const auraGrad = ctx.createRadialGradient(0, 4 * s, 8 * s, 0, 4 * s, 44 * s * pulse);
    auraGrad.addColorStop(0, 'rgba(249, 115, 22, 0.24)');
    auraGrad.addColorStop(0.65, 'rgba(234, 88, 12, 0.11)');
    auraGrad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, 4 * s, 44 * s * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  if (enemy.blinkVisualTimer > 0) {
    ctx.globalAlpha = 0.45 + Math.sin(time * 40) * 0.35;
  }
  ctx.strokeStyle = stickColor;
  ctx.fillStyle = stickColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4.2 * s;

  const neckX = -f * 4 * s;
  const neckY = 12 * s;
  const hipX = -f * 26 * s;
  const hipY = 26 * s;

  const fwdHandX = f * 36 * s;
  const fwdHandY = -4 * s + flap * 0.4;
  ctx.beginPath();
  ctx.moveTo(neckX, neckY);
  ctx.quadraticCurveTo(f * 16 * s, 8 * s, fwdHandX, fwdHandY);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(fwdHandX, fwdHandY, 5.2 * s, 0, Math.PI * 2);
  ctx.fill();

  const backHandX = -f * 40 * s;
  const backHandY = 26 * s - flap * 0.5;
  ctx.beginPath();
  ctx.moveTo(neckX, neckY);
  ctx.quadraticCurveTo(-f * 20 * s, 20 * s, backHandX, backHandY);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(backHandX, backHandY, 4.6 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(neckX, neckY);
  ctx.lineTo(hipX, hipY);
  ctx.stroke();

  const f1X = -f * 50 * s;
  const f1Y = 33 * s + legWiggle * 0.5;
  const f2X = -f * 45 * s;
  const f2Y = 44 * s - legWiggle * 0.5;

  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(-f * 36 * s, 28 * s, f1X, f1Y);
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(-f * 33 * s, 38 * s, f2X, f2Y);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(f1X, f1Y, 6 * s, 3.2 * s, f * 0.5, 0, Math.PI * 2);
  ctx.ellipse(f2X, f2Y, 6 * s, 3.2 * s, f * 0.5, 0, Math.PI * 2);
  ctx.fill();

  faceMgr.drawHead(ctx, enemy.character || enemy.role, 'normal', -f * 1 * s, -3 * s, 52 * s, f * 0.08, time);

  if (enemy.frozenTimer > 0) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath();
    ctx.arc(0, 6 * s, 34 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 1.6 * s;
    ctx.beginPath();
    ctx.arc(0, 6 * s, 38 * s, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawRagdollPiece(ctx, faceMgr, piece, s, time, isDark = false) {
  const stickColor = isDark ? '#f1f5f9' : '#111111';
  ctx.save();
  ctx.translate(piece.x, piece.y);
  ctx.rotate(piece.angle);

  if (piece.kind === 'head') {
    faceMgr.drawHead(ctx, piece.character || piece.role, 'crying', 0, 0, 54 * s, 0, time);
    ctx.strokeStyle = stickColor;
    ctx.lineWidth = 2 * s;
    ctx.lineCap = 'round';
    for (const [sx, sy, ex, ey] of [
      [-26, -18, -34, -24],
      [-22, -26, -28, -35],
      [26, -16, 34, -22],
      [22, -26, 29, -33],
    ]) {
      ctx.beginPath();
      ctx.moveTo(sx * s, sy * s);
      ctx.lineTo(ex * s, ey * s);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = stickColor;
    ctx.fillStyle = stickColor;
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.4 * s;

    if (piece.kind === 'torso') {
      ctx.beginPath();
      ctx.moveTo(0, -11 * s);
      ctx.lineTo(0, 11 * s);
      ctx.stroke();
    } else if (piece.kind === 'arm') {
      ctx.beginPath();
      ctx.moveTo(-12 * s, 2 * s);
      ctx.quadraticCurveTo(0, -6 * s, 14 * s, -2 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(14 * s, -2 * s, 5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.arc(4 * s, -2 * s, 14 * s, -0.9, -0.2);
      ctx.stroke();
    } else if (piece.kind === 'leg') {
      ctx.beginPath();
      ctx.moveTo(-12 * s, 0);
      ctx.lineTo(2 * s, 4 * s);
      ctx.lineTo(13 * s, -4 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(14 * s, -4 * s, 6.2 * s, 3.2 * s, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.arc(2 * s, 0, 13 * s, 0.2, 1.0);
      ctx.stroke();
    }
  }

  ctx.restore();
}

export function drawMummyPeek(ctx, w, h, s, time, isDark, peekAlpha = 1) {
  const px = 44 * s;
  const py = 195 * s;
  const stickColor = isDark ? '#f1f5f9' : '#111111';

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, peekAlpha));

  // Door frame edge peeking from left
  ctx.fillStyle = isDark ? '#1e293b' : '#78350f';
  ctx.fillRect(0, py - 70 * s, 26 * s, 145 * s);

  // Mummy stickman peeking out
  ctx.translate(px, py);
  ctx.strokeStyle = stickColor;
  ctx.fillStyle = stickColor;
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = 'round';

  // Body & peeking arm
  ctx.beginPath();
  ctx.moveTo(-14 * s, 18 * s);
  ctx.lineTo(2 * s, 68 * s);
  ctx.moveTo(-4 * s, 26 * s);
  ctx.lineTo(20 * s, 14 * s);
  ctx.stroke();

  // Head + Hair bun
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(0, 0, 22 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isDark ? '#475569' : '#1f2937';
  ctx.beginPath();
  ctx.arc(-18 * s, -8 * s, 10 * s, 0, Math.PI * 2);
  ctx.fill();

  // Suspicious wide eyes
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(-4 * s, -2 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.arc(9 * s, -2 * s, 3.2 * s, 0, Math.PI * 2);
  ctx.fill();

  // Angry brow
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  ctx.moveTo(-10 * s, -9 * s);
  ctx.lineTo(14 * s, -6 * s);
  ctx.stroke();

  // Ready Chappal in hand
  ctx.save();
  ctx.translate(25 * s, 10 * s);
  ctx.rotate(-0.4 + Math.sin(time * 12) * 0.12);
  ctx.fillStyle = '#2563eb';
  roundRectPath(ctx, -7 * s, -15 * s, 14 * s, 30 * s, 6 * s);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawWardenPeek(ctx, w, h, s, time, isDark, peekAlpha = 1) {
  const px = w - 46 * s;
  const py = 195 * s;
  const stickColor = isDark ? '#f1f5f9' : '#111111';

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, peekAlpha));

  // Sweeping flashlight beam from right door
  const torch = ctx.createLinearGradient(px - 20 * s, py + 10 * s, w * 0.25, h * 0.65);
  torch.addColorStop(0, 'rgba(250, 204, 21, 0.34)');
  torch.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = torch;
  ctx.beginPath();
  ctx.moveTo(px - 18 * s, py + 6 * s);
  ctx.lineTo(w * 0.14, h * 0.56);
  ctx.lineTo(w * 0.56, h * 0.72);
  ctx.closePath();
  ctx.fill();

  // Right door frame edge
  ctx.fillStyle = isDark ? '#1e293b' : '#475569';
  ctx.fillRect(w - 26 * s, py - 70 * s, 26 * s, 145 * s);

  // Warden / Padosi Uncle peeking from right
  ctx.translate(px, py);
  ctx.strokeStyle = stickColor;
  ctx.fillStyle = stickColor;
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(14 * s, 18 * s);
  ctx.lineTo(-2 * s, 68 * s);
  ctx.moveTo(4 * s, 26 * s);
  ctx.lineTo(-22 * s, 14 * s);
  ctx.stroke();

  // Head + graying hair
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, 0, 22 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(14 * s, -11 * s, 8 * s, 0, Math.PI * 2);
  ctx.fill();

  // Glasses + bushy mustache
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 2.4 * s;
  ctx.strokeRect(-15 * s, -7 * s, 11 * s, 9 * s);
  ctx.strokeRect(-1 * s, -7 * s, 11 * s, 9 * s);
  ctx.fillStyle = '#111111';
  ctx.beginPath();
  ctx.arc(-9.5 * s, -2.5 * s, 2.2 * s, 0, Math.PI * 2);
  ctx.arc(4.5 * s, -2.5 * s, 2.2 * s, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(-2 * s, 8 * s, 11 * s, 4 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Torch / Flashlight in hand
  ctx.save();
  ctx.translate(-26 * s, 12 * s);
  ctx.rotate(0.45 + Math.sin(time * 8) * 0.08);
  ctx.fillStyle = '#f59e0b';
  roundRectPath(ctx, -14 * s, -5 * s, 24 * s, 10 * s, 3 * s);
  ctx.fill();
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawPowerCutOverlay(ctx, w, h, s, state) {
  const { cx, cy, muzzleX, muzzleY } = getBedLayout(w, h);
  const flicker = state.powerCutTimer < 0.75 ? (Math.sin(state.time * 46) > 0 ? 0.42 : 0.88) : 0.88;

  ctx.save();
  const darkGrad = ctx.createRadialGradient(cx - 20 * s, cy - 20 * s, 68 * s, cx - 20 * s, cy - 20 * s, Math.max(w, h) * 0.48);
  darkGrad.addColorStop(0, 'rgba(3, 6, 16, 0.14)');
  darkGrad.addColorStop(0.55, `rgba(3, 6, 16, ${flicker * 0.86})`);
  darkGrad.addColorStop(1, `rgba(2, 4, 12, ${flicker})`);
  ctx.fillStyle = darkGrad;
  ctx.fillRect(0, 0, w, h);

  if (state.isAiming && state.pullDist >= state.minPull) {
    const beamLen = Math.hypot(w, h) * 0.85;
    const angle = Math.atan2(state.aimDirY, state.aimDirX);
    const cone = ctx.createLinearGradient(muzzleX, muzzleY, muzzleX + state.aimDirX * beamLen, muzzleY + state.aimDirY * beamLen);
    cone.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
    cone.addColorStop(0.6, 'rgba(254, 240, 138, 0.10)');
    cone.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(muzzleX, muzzleY);
    ctx.lineTo(muzzleX + Math.cos(angle - 0.19) * beamLen, muzzleY + Math.sin(angle - 0.19) * beamLen);
    ctx.lineTo(muzzleX + Math.cos(angle + 0.19) * beamLen, muzzleY + Math.sin(angle + 0.19) * beamLen);
    ctx.closePath();
    ctx.fill();
  }

  // Glowing eyes on every mosquito in the dark
  for (const e of state.enemies) {
    const eyeX = e.x + e.facing * 5 * s;
    const eyeY = e.y - 5 * s;
    const glow = ctx.createRadialGradient(eyeX, eyeY, 2 * s, eyeX, eyeY, 22 * s);
    glow.addColorStop(0, 'rgba(239, 68, 68, 0.62)');
    glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 22 * s, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(eyeX - 5 * s, eyeY, 3.1 * s, 0, Math.PI * 2);
    ctx.arc(eyeX + 5 * s, eyeY, 3.1 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  if (state.boss) {
    const b = state.boss;
    const bglow = ctx.createRadialGradient(b.x, b.y, 12 * s, b.x, b.y, 68 * s);
    bglow.addColorStop(0, 'rgba(249, 115, 22, 0.50)');
    bglow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = bglow;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 68 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawFlyingChappalSprite(ctx, x, y, s, angle, isTelegraph = false, isFlashing = false, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(s * scale, s * scale);

  if (isTelegraph) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sole
  ctx.fillStyle = isFlashing ? '#ef4444' : '#2563eb';
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner footbed
  ctx.fillStyle = isFlashing ? '#fca5a5' : '#93c5fd';
  ctx.beginPath();
  ctx.ellipse(0, 2, 14, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  // V-Strap
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, 6);
  ctx.lineTo(0, -16);
  ctx.lineTo(14, 6);
  ctx.stroke();

  ctx.restore();
}

export function drawBoss(ctx, faceMgr, boss, s, time, isDark = false) {
  const isFlashing = boss.hitFlashTimer > 0;
  ctx.save();

  if (boss.kind === 'alarm') {
    const vibX = Math.sin(time * 52) * 3.5 * s;
    const vibY = Math.cos(time * 47) * 2.5 * s;
    ctx.translate(boss.x + vibX, boss.y + vibY);
    ctx.scale(s, s);

    // Twin bells
    ctx.fillStyle = isFlashing ? '#fca5a5' : '#facc15';
    ctx.strokeStyle = isDark ? '#f1f5f9' : '#111111';
    ctx.lineWidth = 4;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(side * 34, -36, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Main clock body
    ctx.fillStyle = isFlashing ? '#ef4444' : '#ef2b2d';
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner dial
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 33, 0, Math.PI * 2);
    ctx.fill();

    // 6:00 text + hands
    ctx.fillStyle = '#111111';
    ctx.font = '900 18px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('6:00', 0, 12);

    ctx.strokeStyle = '#ef2b2d';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -2);
    ctx.lineTo(0, -22);
    ctx.moveTo(0, -2);
    ctx.lineTo(0, 14);
    ctx.stroke();
  } else if (boss.kind === 'mega_machar') {
    drawFlyingEnemy(ctx, faceMgr, {
      ...boss,
      facing: boss.facing || 1,
      seed: 0,
    }, s * 1.8, time, isDark);
  } else if (boss.kind === 'chappal') {
    const isTelegraph = boss.chappalState === 'telegraph';
    const rot = boss.chappalState === 'charging' ? Math.sin(time * 28) * 0.35 : Math.sin(time * 4) * 0.25;
    drawFlyingChappalSprite(ctx, boss.x, boss.y, s, rot, isTelegraph, isFlashing, 1.35);
  } else if (boss.kind === 'dengue_don') {
    const bob = Math.sin(time * 5.2) * 5 * s;
    const flap = Math.sin(time * 22) * 10 * s;
    ctx.translate(boss.x, boss.y + bob);
    ctx.scale(s, s);

    const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, 74);
    aura.addColorStop(0, 'rgba(234, 179, 8, 0.36)');
    aura.addColorStop(0.65, 'rgba(220, 38, 38, 0.22)');
    aura.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();

    // Buzzing wings
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.strokeStyle = isDark ? '#f1f5f9' : '#111111';
    ctx.lineWidth = 3.2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 42, -16 + flap * 0.35 * side, 28, 12, side * -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Buff Don body
    ctx.fillStyle = isFlashing ? '#ef4444' : '#7f1d1d';
    ctx.strokeStyle = isDark ? '#fef08a' : '#111111';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 14, 24, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gold Chain + $ Medallion
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(0, 6, 17, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = '#eab308';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 25, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#111111';
    ctx.font = '900 11px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('$', 0, 25.5);

    // Head + Fedora + Sunglasses + Stinger
    ctx.fillStyle = isFlashing ? '#fca5a5' : '#991b1b';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.arc(0, -18, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, -26, -38, 52, 8, 4);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, -15, -52, 30, 16, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#09090b';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    roundRectPath(ctx, -18, -24, 15, 9, 2);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, 3, -24, 15, 9, 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, -20);
    ctx.lineTo(3, -20);
    ctx.stroke();

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 10);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawProjectile(ctx, proj, s, time, isDark = false) {
  ctx.save();
  ctx.translate(proj.x, proj.y);

  if (proj.kind === 'soundwave') {
    const pulse = 1 + Math.sin(time * 24) * 0.15;
    ctx.scale(s * pulse, s * pulse);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 12px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🔊', 0, 0);
  } else if (proj.kind === 'mini_chappal') {
    drawFlyingChappalSprite(ctx, 0, 0, s, time * 14, false, false, 0.58);
  } else if (proj.kind === 'syringe') {
    const ang = Math.atan2(proj.vy || 1, proj.vx || 0);
    ctx.rotate(ang);
    ctx.scale(s, s);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(22, 0);
    ctx.stroke();
    ctx.fillStyle = '#22c55e';
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, -14, -6, 24, 12, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(-14, 0);
    ctx.moveTo(-20, -6);
    ctx.lineTo(-20, 6);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawHazard(ctx, haz, s, time, isDark = false) {
  ctx.save();
  ctx.translate(haz.x, haz.y + Math.sin(time * 5 + haz.seed) * 6 * s);
  ctx.scale(s, s);

  // Subtle warning halo
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 28, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (haz.kind === 'phone') {
    // Smartphone
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = isDark ? '#f8fafc' : '#111111';
    ctx.lineWidth = 3;
    roundRectPath(ctx, -12, -20, 24, 40, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    roundRectPath(ctx, -9, -15, 18, 28, 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 9px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MSG', 0, 0);
  } else {
    // Glass of Water
    ctx.fillStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.strokeStyle = isDark ? '#e2e8f0' : '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-13, -18);
    ctx.lineTo(13, -18);
    ctx.lineTo(10, 18);
    ctx.lineTo(-10, 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-11, -4);
    ctx.lineTo(11, -4);
    ctx.lineTo(9, 16);
    ctx.lineTo(-9, 16);
    ctx.closePath();
    ctx.fill();
  }

  ctx.font = '900 9.5px Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#111111';
  const label = haz.kind === 'phone' ? 'PHONE!' : 'WATER!';
  ctx.strokeText(label, 0, -25);
  ctx.fillStyle = '#fca5a5';
  ctx.fillText(label, 0, -25);

  ctx.restore();
}

export function drawPowerup(ctx, pu, s, time, isDark = false) {
  const bob = Math.sin(time * 4.2 + pu.seed) * 6 * s;
  const pulse = 1 + Math.sin(time * 7 + pu.seed) * 0.08;
  const styles = {
    coil: { aura: 'rgba(34, 197, 94, 0.36)', ring: '#22c55e', bg: '#dcfce7', icon: '🌀', label: 'COIL' },
    chai: { aura: 'rgba(245, 158, 11, 0.36)', ring: '#f59e0b', bg: '#fef3c7', icon: '☕', label: 'CHAI' },
    pillow: { aura: 'rgba(236, 72, 153, 0.36)', ring: '#ec4899', bg: '#fce7f3', icon: '🛏️', label: 'HEAL' },
  };
  const cfg = styles[pu.kind] || styles.coil;

  ctx.save();
  ctx.translate(pu.x, pu.y + bob);
  ctx.scale(s, s);

  // Subtle glowing aura
  const grad = ctx.createRadialGradient(0, 0, 8, 0, 0, 36 * pulse);
  grad.addColorStop(0, cfg.aura);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, 36 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isDark ? '#1e293b' : cfg.bg;
  ctx.strokeStyle = cfg.ring;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.font = '20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cfg.icon, 0, 1);

  ctx.font = '900 9px Poppins, sans-serif';
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#111111';
  ctx.strokeText(cfg.label, 0, -27);
  ctx.fillStyle = cfg.ring;
  ctx.fillText(cfg.label, 0, -27);

  ctx.restore();
}

export function drawUltimateArenaEffects(ctx, w, h, s, state, isDark = false) {
  if (state.activeUltId === 'conquerors_haki') {
    const { cx, cy } = getBedLayout(w, h);
    const auraY = cy - 22 * s;
    const auraR = 245 * s;
    const pulse = 1 + Math.sin(state.time * 11) * 0.035;
    ctx.save();

    const grad = ctx.createRadialGradient(cx, auraY, auraR * 0.15, cx, auraY, auraR * pulse);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.06)');
    grad.addColorStop(0.68, 'rgba(153, 27, 27, 0.18)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0.42)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, auraY, auraR * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Black + red Conqueror's Haki double rings
    ctx.strokeStyle = '#111111';
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.arc(cx, auraY, auraR * pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.8 * s;
    ctx.setLineDash([16 * s, 10 * s]);
    ctx.lineDashOffset = -state.time * 120;
    ctx.beginPath();
    ctx.arc(cx, auraY, (auraR + 4 * s) * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (state.activeUltId === 'rakhi_shield') {
    const { cx, cy } = getBedLayout(w, h);
    const domeR = 160 * s;
    const pulse = 1 + Math.sin(state.time * 8) * 0.025;
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy - 10 * s, domeR * 0.25, cx, cy - 10 * s, domeR * pulse);
    grad.addColorStop(0, 'rgba(250, 204, 21, 0.04)');
    grad.addColorStop(0.75, 'rgba(245, 158, 11, 0.16)');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0.36)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy - 10 * s, domeR * pulse, Math.PI * 0.95, Math.PI * 2.05);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.arc(cx, cy - 10 * s, domeR * pulse, Math.PI * 0.95, Math.PI * 2.05);
    ctx.stroke();

    ctx.setLineDash([8 * s, 7 * s]);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.arc(cx, cy - 10 * s, (domeR + 6 * s) * pulse, Math.PI * 0.96, Math.PI * 2.04);
    ctx.stroke();
    ctx.restore();
  } else if (state.activeUltId === 'curfew_1am') {
    ctx.save();
    ctx.fillStyle = isDark ? 'rgba(6, 182, 212, 0.10)' : 'rgba(14, 165, 233, 0.09)';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  } else if (state.activeUltId === 'barely_on_burst') {
    const { cx, cy } = getBedLayout(w, h);
    const pulse = 1 + Math.sin(state.time * 14) * 0.05;
    const auraR = 148 * s * pulse;
    ctx.save();
    const grad = ctx.createRadialGradient(cx, cy - 18 * s, 18 * s, cx, cy - 18 * s, auraR);
    grad.addColorStop(0, 'rgba(249, 115, 22, 0.26)');
    grad.addColorStop(0.7, 'rgba(239, 68, 68, 0.16)');
    grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy - 18 * s, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (state.activeUltId === 'lomdi_carry') {
    const { cx, cy } = getBedLayout(w, h);
    const cloneOffsets = [-124 * s, 124 * s];
    const stickCol = isDark ? '#fed7aa' : '#9a3412';
    for (let i = 0; i < cloneOffsets.length; i++) {
      const clX = Math.max(42 * s, Math.min(w - 42 * s, cx + cloneOffsets[i]));
      const clY = cy - 14 * s + Math.sin(state.time * 7 + i * 2) * 4 * s;
      ctx.save();
      ctx.translate(clX, clY);
      const glow = ctx.createRadialGradient(0, -10 * s, 6 * s, 0, -10 * s, 44 * s);
      glow.addColorStop(0, 'rgba(251, 146, 60, 0.34)');
      glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -10 * s, 44 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 0.92;
      ctx.strokeStyle = stickCol;
      ctx.lineWidth = 3.6 * s;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -4 * s);
      ctx.lineTo(0, 20 * s);
      ctx.moveTo(-12 * s, 6 * s);
      ctx.lineTo(12 * s, 2 * s);
      ctx.moveTo(0, 20 * s);
      ctx.lineTo(-9 * s, 36 * s);
      ctx.moveTo(0, 20 * s);
      ctx.lineTo(9 * s, 36 * s);
      ctx.stroke();

      if (state.faceMgr) {
        state.faceMgr.drawHead(ctx, 'shooter', 'normal', 0, -22 * s, 40 * s, 0, state.time);
      }
      ctx.restore();
    }
  }
}

export function drawEffects(ctx, effects, s) {
  if (Array.isArray(effects.shockwaves)) {
    for (const sw of effects.shockwaves) {
      const p = 1 - sw.timer / sw.duration;
      const r = (24 + p * sw.maxRadius) * s;
      const alpha = Math.max(0, 1 - p);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = sw.outerColor || '#111111';
      ctx.lineWidth = (16 - p * 10) * s;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = sw.innerColor || '#ef4444';
      ctx.lineWidth = (7 - p * 4) * s;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, r * 0.95, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  for (const ring of effects.rings) {
    const p = 1 - ring.timer / ring.duration;
    const r = (18 + p * 74) * s;
    const alpha = Math.max(0, 1 - p);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = ring.color || (p < 0.35 ? '#fbbf24' : '#fde68a');
    ctx.lineWidth = (7 - p * 4.5) * s;
    ctx.beginPath();
    ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  for (const pt of effects.particles) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(pt.x, pt.y);
    ctx.rotate(pt.rot);
    ctx.fillStyle = pt.color;
    if (pt.shape === 'text' && pt.text) {
      ctx.font = `900 ${Math.round(pt.size * s)}px Poppins, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pt.text, 0, 0);
    } else if (pt.shape === 'star') {
      const rOuter = pt.size * 0.72 * s;
      const rInner = pt.size * 0.30 * s;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? rOuter : rInner;
        const a = (i * Math.PI) / 4;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
    } else if (pt.shape === 'momo') {
      const mr = pt.size * 0.58 * s;
      // Steamed Momo dumpling crescent + pleated ridges + spicy chutney dot
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#1f2937';
      ctx.lineWidth = 1.9 * s;
      ctx.beginPath();
      ctx.ellipse(0, mr * 0.25, mr * 1.1, mr * 0.65, 0, Math.PI, Math.PI * 2);
      ctx.quadraticCurveTo(mr * 1.1, mr * 0.72, 0, mr * 0.72);
      ctx.quadraticCurveTo(-mr * 1.1, mr * 0.72, -mr * 1.1, mr * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top pleats
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.3 * s;
      for (const pxOff of [-0.42, 0, 0.42]) {
        ctx.beginPath();
        ctx.moveTo(0, -mr * 0.32);
        ctx.lineTo(mr * pxOff, mr * 0.34);
        ctx.stroke();
      }
      // Spicy red chutney dip dot
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(0, -mr * 0.26, mr * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'leaf') {
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.size * 0.75 * s, pt.size * 0.32 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (pt.shape === 'rect') {
      ctx.fillRect(-pt.size * 0.65 * s, -pt.size * 0.4 * s, pt.size * 1.3 * s, pt.size * 0.8 * s);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, pt.size * 0.55 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const viewW = ctx.canvas?._logicalW || (ctx.canvas ? ctx.canvas.width : 360);
  for (const fl of effects.floaters) {
    const p = 1 - fl.timer / fl.duration;
    const fadeStart = fl.holdLonger ? 0.82 : 0.7;
    const alpha = p < fadeStart ? 1 : Math.max(0, (1 - p) / (1 - fadeStart));
    const fontScale = fl.fontScale || 1;
    let pxSize = Math.round(28 * s * fontScale);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 ${pxSize}px Poppins, sans-serif`;
    const maxAllowedW = Math.max(120, viewW - 24 * s);
    const measuredW = ctx.measureText(fl.text).width;
    if (measuredW > maxAllowedW) {
      pxSize = Math.max(12, Math.floor(pxSize * (maxAllowedW / measuredW)));
      ctx.font = `900 ${pxSize}px Poppins, sans-serif`;
    }
    const finalHalfW = ctx.measureText(fl.text).width * 0.5;
    const drawX = Math.max(finalHalfW + 12 * s, Math.min(viewW - finalHalfW - 12 * s, fl.x));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = (fl.boldStroke ? 6.5 : 5) * s;
    ctx.strokeStyle = fl.strokeColor || '#141414';
    ctx.strokeText(fl.text, drawX, fl.y);
    ctx.fillStyle = fl.color || '#ffffff';
    ctx.fillText(fl.text, drawX, fl.y);
    ctx.restore();
  }
}

export function drawMilestoneCard(ctx, w, h, faceMgr, time, isDark = false) {
  ctx.clearRect(0, 0, w, h);

  const bx = 12;
  const by = 10;
  const bw = w - 24;
  const bh = 62;
  const r = 30;

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = isDark ? '#facc15' : '#141414';
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(bx + r, by);
  ctx.lineTo(bx + bw - r, by);
  ctx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
  ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
  ctx.lineTo(w * 0.70 + 10, by + bh);
  ctx.lineTo(w * 0.70, by + bh + 15);
  ctx.lineTo(w * 0.70 - 10, by + bh);
  ctx.lineTo(w * 0.30 + 10, by + bh);
  ctx.lineTo(w * 0.30, by + bh + 15);
  ctx.lineTo(w * 0.30 - 10, by + bh);

  ctx.lineTo(bx + r, by + bh);
  ctx.quadraticCurveTo(bx, by + bh, bx, by + r);
  ctx.quadraticCurveTo(bx, by, bx + r, by);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const yTxt = by + bh * 0.53;
  ctx.font = '800 23px Poppins, sans-serif';
  ctx.textBaseline = 'middle';
  const part1 = 'So Jaa ';
  const part2 = 'Bhai ';
  const part3 = '😭🙏';
  const w1 = ctx.measureText(part1).width;
  const w2 = ctx.measureText(part2).width;
  const w3 = ctx.measureText(part3).width;
  let curX = (w - (w1 + w2 + w3)) / 2;

  ctx.textAlign = 'left';
  ctx.fillStyle = '#141414';
  ctx.fillText(part1, curX, yTxt);
  curX += w1;

  ctx.fillStyle = '#ef2b2d';
  ctx.fillText(part2, curX, yTxt);
  curX += w2;

  ctx.fillStyle = '#141414';
  ctx.fillText(part3, curX, yTxt);
  ctx.restore();

  drawKneelingPrayingStickman(ctx, w * 0.28, h * 0.90, 1, 'mosquito1', faceMgr, time, isDark);
  drawKneelingPrayingStickman(ctx, w * 0.72, h * 0.90, -1, 'mosquito2', faceMgr, time, isDark);
}

function drawKneelingPrayingStickman(ctx, x, groundY, dir, role, faceMgr, time, isDark) {
  const tremble = Math.sin(time * 24 + (dir > 0 ? 0 : 1.5)) * 1.2;
  const stickColor = isDark ? '#f1f5f9' : '#111111';

  ctx.save();
  ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.14)' : '#d1d5db';
  ctx.beginPath();
  ctx.ellipse(x - dir * 8, groundY + 4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = stickColor;
  ctx.fillStyle = stickColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 4.6;

  const hipX = x - dir * 10;
  const hipY = groundY - 22;
  const kneeX = x + dir * 12;
  const kneeY = groundY - 3;
  const footX = x - dir * 24;
  const footY = groundY - 1;
  const shoulderX = x + dir * 2;
  const shoulderY = groundY - 62;

  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(footX - dir * 3, footY - 4, 9, 4.5, dir * 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(shoulderX, shoulderY);
  ctx.stroke();

  const handX = x + dir * 15;
  const handY = shoulderY + 6 + tremble;
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 2);
  ctx.lineTo(x + dir * 18, shoulderY + 22);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(handX, handY, 6, 10, dir * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = stickColor;
  ctx.lineWidth = 1.6;
  for (const dy of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(handX + dir * 11, handY + dy);
    ctx.lineTo(handX + dir * 18, handY + dy * 1.2);
    ctx.stroke();
  }

  ctx.restore();

  faceMgr.drawHead(ctx, role, 'crying', x + dir * 4, groundY - 98 + tremble * 0.5, 76, dir * 0.05, time);
}

export function drawBackgroundDoodle(ctx, w, h, bgId, time, isDark = false) {
  ctx.clearRect(0, 0, w, h);
  if (!bgId || bgId === 'default') return;

  const s = Math.min(w / 420, h / 860);
  const strokeCol = isDark ? 'rgba(203, 213, 225, 0.20)' : 'rgba(30, 41, 59, 0.16)';
  const accentCol = isDark ? 'rgba(250, 204, 21, 0.22)' : 'rgba(100, 116, 139, 0.22)';

  ctx.save();
  ctx.strokeStyle = strokeCol;
  ctx.fillStyle = strokeCol;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2.4 * s;

  if (bgId === 'bedroom') {
    // Slowly spinning MS-Paint style ceiling fan at top center
    const fx = w * 0.5;
    const fy = 52 * s;
    ctx.beginPath();
    ctx.moveTo(fx, 0);
    ctx.lineTo(fx, fy);
    ctx.stroke();

    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(time * 1.45);
    for (let i = 0; i < 3; i++) {
      ctx.rotate((Math.PI * 2) / 3);
      ctx.beginPath();
      ctx.ellipse(36 * s, 0, 32 * s, 7.5 * s, 0.12, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(fx, fy, 11 * s, 0, Math.PI * 2);
    ctx.stroke();

    // Minimal wall clock ticking on upper-right
    const clX = w * 0.82;
    const clY = h * 0.22;
    const clR = 30 * s;
    ctx.beginPath();
    ctx.arc(clX, clY, clR, 0, Math.PI * 2);
    ctx.stroke();
    for (let t = 0; t < 4; t++) {
      const a = (t * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(clX + Math.cos(a) * (clR - 6 * s), clY + Math.sin(a) * (clR - 6 * s));
      ctx.lineTo(clX + Math.cos(a) * clR, clY + Math.sin(a) * clR);
      ctx.stroke();
    }
    const secAng = (Math.floor(time) / 60) * Math.PI * 2 - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(clX, clY);
    ctx.lineTo(clX + Math.cos(secAng) * (clR - 8 * s), clY + Math.sin(secAng) * (clR - 8 * s));
    ctx.moveTo(clX, clY);
    ctx.lineTo(clX - 11 * s, clY - 12 * s);
    ctx.stroke();

    // Sketchy bedroom window outline on left
    const winX = w * 0.08;
    const winY = h * 0.26;
    ctx.strokeRect(winX, winY, 54 * s, 68 * s);
    ctx.beginPath();
    ctx.moveTo(winX + 27 * s, winY);
    ctx.lineTo(winX + 27 * s, winY + 68 * s);
    ctx.moveTo(winX, winY + 34 * s);
    ctx.lineTo(winX + 54 * s, winY + 34 * s);
    ctx.stroke();
  } else if (bgId === 'hostel') {
    // Doodle bunk bed outline on left
    const bx = 22 * s;
    const by = h * 0.26;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by + 150 * s);
    ctx.moveTo(bx + 76 * s, by + 10 * s);
    ctx.lineTo(bx + 76 * s, by + 150 * s);
    ctx.strokeRect(bx, by + 24 * s, 76 * s, 14 * s);
    ctx.strokeRect(bx, by + 98 * s, 76 * s, 14 * s);
    for (let r = 0; r < 4; r++) {
      ctx.moveTo(bx + 54 * s, by + (38 + r * 22) * s);
      ctx.lineTo(bx + 76 * s, by + (38 + r * 22) * s);
    }
    ctx.stroke();

    // Crooked wall poster at top right
    ctx.save();
    ctx.translate(w * 0.72, h * 0.19);
    ctx.rotate(-0.11);
    ctx.strokeRect(-30 * s, -36 * s, 60 * s, 72 * s);
    ctx.beginPath();
    ctx.arc(0, -4 * s, 12 * s, 0, Math.PI * 2);
    ctx.moveTo(-18 * s, 20 * s);
    ctx.lineTo(18 * s, 20 * s);
    ctx.stroke();
    ctx.restore();

    // Messy stacked books & mug on lower right
    const skX = w * 0.74;
    const skY = h * 0.56;
    ctx.strokeRect(skX - 18 * s, skY, 52 * s, 12 * s);
    ctx.strokeRect(skX - 12 * s, skY - 12 * s, 44 * s, 12 * s);
    ctx.strokeRect(skX - 15 * s, skY - 23 * s, 40 * s, 11 * s);
    ctx.beginPath();
    ctx.arc(skX + 26 * s, skY - 31 * s, 7 * s, 0, Math.PI * 2);
    ctx.stroke();
  } else if (bgId === 'terrace') {
    // Twinkling stars & crescent moon
    ctx.fillStyle = accentCol;
    const stars = [
      [0.14, 0.11], [0.28, 0.18], [0.44, 0.09], [0.60, 0.15],
      [0.88, 0.24], [0.19, 0.30], [0.68, 0.29], [0.40, 0.24],
    ];
    stars.forEach(([sx, sy], idx) => {
      const tw = 0.55 + 0.45 * Math.sin(time * 2.4 + idx * 1.3);
      ctx.save();
      ctx.globalAlpha = tw;
      const px = w * sx;
      const py = h * sy;
      ctx.beginPath();
      ctx.moveTo(px - 5 * s, py);
      ctx.lineTo(px + 5 * s, py);
      ctx.moveTo(px, py - 5 * s);
      ctx.lineTo(px, py + 5 * s);
      ctx.stroke();
      ctx.restore();
    });

    // Crescent moon
    const mx = w * 0.80;
    const my = h * 0.14;
    ctx.beginPath();
    ctx.arc(mx, my, 22 * s, 0.35, Math.PI * 1.75);
    ctx.quadraticCurveTo(mx - 6 * s, my - 2 * s, mx + 20 * s, my + 7 * s);
    ctx.stroke();

    // Terrace railing & charpai outline
    const railY = h * 0.56;
    ctx.beginPath();
    ctx.moveTo(0, railY);
    ctx.lineTo(w, railY);
    ctx.moveTo(0, railY + 28 * s);
    ctx.lineTo(w, railY + 28 * s);
    for (let x = 22 * s; x < w; x += 48 * s) {
      ctx.moveTo(x, railY);
      ctx.lineTo(x, railY + 28 * s);
    }
    // Charpai silhouette lower left
    ctx.strokeRect(20 * s, h * 0.84, 92 * s, 10 * s);
    ctx.moveTo(26 * s, h * 0.84 + 10 * s);
    ctx.lineTo(26 * s, h * 0.84 + 28 * s);
    ctx.moveTo(106 * s, h * 0.84 + 10 * s);
    ctx.lineTo(106 * s, h * 0.84 + 28 * s);
    ctx.stroke();
  }

  ctx.restore();
}
