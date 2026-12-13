// TIDEPOOL LEDGER scene: coral dawn sky, plum sea in four labelled strata,
// the keeper on the rocks, rod, line, bobber and fish drawn per species.
import { STRATA, SPECIES } from './data-species.js';
import { currentStrata } from './tide-engine.js';

export const W = 1280;
export const H = 720;
export const SCENE = { x: 212, y: 54, w: 844, h: 602 }; // between side panels
export const WATER_Y = 214;
export const BAND_H = 110;
export const INK = '#341243';
export const PAPER = '#fff8ec';
export const CORAL = '#ff7a59';
export const LIME = '#b8e62e';

export function bandY(strata) { return WATER_Y + strata * BAND_H; }

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { roundRect };

export function drawFishShape(ctx, species, x, y, size, dir, wiggle, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.sin(wiggle) * 0.08);
  const L = size * (species.long ? 1.7 : species.ray ? 1.25 : 1);
  const B = size * (species.ray ? 0.34 : species.jelly ? 0.62 : 0.46);
  if (species.jelly) {
    ctx.fillStyle = species.body;
    ctx.beginPath(); ctx.arc(0, 0, L * 0.42, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = species.fin; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * L * 0.16, 0);
      ctx.quadraticCurveTo(i * L * 0.16 + Math.sin(wiggle + i) * 6, B * 0.7, i * L * 0.14, B * 1.15); ctx.stroke();
    }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(L * 0.16, -B * 0.28, 3.4, 0, 7); ctx.fill();
    ctx.restore(); return;
  }
  // tail
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.quadraticCurveTo(-L * 0.72, -B * 0.75 + Math.sin(wiggle * 2) * 4, -L * 0.78, -B * 0.62);
  ctx.quadraticCurveTo(-L * 0.62, 0, -L * 0.78, B * 0.62);
  ctx.quadraticCurveTo(-L * 0.72, B * 0.75, -L * 0.42, 0);
  ctx.fill();
  // body
  const grad = ctx.createLinearGradient(0, -B, 0, B);
  grad.addColorStop(0, species.body); grad.addColorStop(0.62, species.body); grad.addColorStop(1, species.belly);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.18, -B, -L * 0.3, -B * 0.72);
  ctx.quadraticCurveTo(-L * 0.52, 0, -L * 0.3, B * 0.72);
  ctx.quadraticCurveTo(L * 0.18, B, L * 0.52, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,18,67,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  // dorsal + pectoral fins
  ctx.fillStyle = species.fin;
  ctx.beginPath(); ctx.moveTo(-L * 0.05, -B * 0.82);
  ctx.quadraticCurveTo(L * 0.12, -B * 1.35, L * 0.3, -B * 0.7);
  ctx.quadraticCurveTo(L * 0.1, -B * 0.62, -L * 0.05, -B * 0.82); ctx.fill();
  ctx.beginPath(); ctx.moveTo(L * 0.08, B * 0.3);
  ctx.quadraticCurveTo(-L * 0.08, B * 0.95, -L * 0.22, B * 0.85);
  ctx.quadraticCurveTo(-L * 0.05, B * 0.35, L * 0.08, B * 0.3); ctx.fill();
  // flank pattern, clipped to body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(L * 0.52, 0);
  ctx.quadraticCurveTo(L * 0.18, -B, -L * 0.3, -B * 0.72);
  ctx.quadraticCurveTo(-L * 0.52, 0, -L * 0.3, B * 0.72);
  ctx.quadraticCurveTo(L * 0.18, B, L * 0.52, 0);
  ctx.clip();
  ctx.fillStyle = species.fin; ctx.globalAlpha = alpha * 0.75;
  if (species.pattern === 'bars') for (let i = 0; i < 4; i++) ctx.fillRect(-L * 0.34 + i * L * 0.2, -B, L * 0.09, B * 2);
  if (species.pattern === 'stripe') ctx.fillRect(-L * 0.55, -B * 0.16, L * 1.1, B * 0.32);
  if (species.pattern === 'spots') for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.arc(-L * 0.35 + (i % 3) * L * 0.26, -B * 0.45 + Math.floor(i / 3) * B * 0.45, size * 0.07, 0, 7); ctx.fill();
  }
  if (species.pattern === 'glow') for (let i = 0; i < 6; i++) {
    ctx.fillStyle = LIME; ctx.shadowColor = LIME; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(-L * 0.38 + i * L * 0.16, Math.sin(i * 1.7) * B * 0.4, 3.6, 0, 7); ctx.fill();
  }
  ctx.restore();
  if (species.pattern === 'crown') {
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath();
    const cx = L * 0.3, cy = -B * 0.95;
    ctx.moveTo(cx - 14, cy); ctx.lineTo(cx - 14, cy - 12); ctx.lineTo(cx - 5, cy - 4);
    ctx.lineTo(cx, cy - 16); ctx.lineTo(cx + 6, cy - 4); ctx.lineTo(cx + 14, cy - 12); ctx.lineTo(cx + 14, cy);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  // gill, eye, mouth
  ctx.strokeStyle = 'rgba(52,18,67,0.6)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(L * 0.24, 0, B * 0.52, -1.1, 1.1); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(L * 0.36, -B * 0.24, size * 0.1, 0, 7); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(L * 0.39, -B * 0.24, size * 0.052, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(L * 0.5, B * 0.14, size * 0.07, 0.4, 2.4); ctx.stroke();
  ctx.restore();
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, SCENE.y, 0, WATER_Y);
  g.addColorStop(0, '#3d1a56'); g.addColorStop(0.55, '#a03d63'); g.addColorStop(1, '#ff9e64');
  ctx.fillStyle = g; ctx.fillRect(SCENE.x, SCENE.y, SCENE.w, WATER_Y - SCENE.y);
  // sun low on the horizon
  const sunX = SCENE.x + 610, sunY = WATER_Y - 26;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, 'rgba(255,209,102,0.95)'); glow.addColorStop(0.35, 'rgba(255,122,89,0.55)'); glow.addColorStop(1, 'rgba(255,122,89,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 160, sunY - 160, 320, 320);
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff3c9'; ctx.beginPath(); ctx.arc(sunX, sunY, 25, 0, 7); ctx.fill();
  // distant headland + lighthouse silhouette
  ctx.fillStyle = '#2b1235';
  ctx.beginPath();
  ctx.moveTo(SCENE.x + SCENE.w, WATER_Y); ctx.lineTo(SCENE.x + SCENE.w, WATER_Y - 58);
  ctx.quadraticCurveTo(SCENE.x + 700, WATER_Y - 86, SCENE.x + 640, WATER_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(SCENE.x + 742, WATER_Y - 118, 16, 62);
  ctx.beginPath(); ctx.moveTo(SCENE.x + 738, WATER_Y - 118); ctx.lineTo(SCENE.x + 750, WATER_Y - 136); ctx.lineTo(SCENE.x + 762, WATER_Y - 118); ctx.fill();
  ctx.fillStyle = Math.sin(t * 2) > 0 ? '#ffe66d' : '#c98a2d';
  ctx.fillRect(SCENE.x + 745, WATER_Y - 114, 10, 10);
  // birds
  ctx.strokeStyle = 'rgba(43,18,53,0.85)'; ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = SCENE.x + 120 + i * 92 + Math.sin(t * 0.4 + i) * 14;
    const by = 92 + (i % 3) * 22 + Math.cos(t * 0.7 + i * 2) * 4;
    const flap = Math.sin(t * 6 + i * 1.6) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 11, by + flap); ctx.quadraticCurveTo(bx - 3, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 3, by - 5, bx + 11, by + flap); ctx.stroke();
  }
}

function drawWater(ctx, state, t) {
  const active = currentStrata(state);
  for (let s = 0; s < 4; s++) {
    const y = bandY(s);
    const g = ctx.createLinearGradient(0, y, 0, y + BAND_H);
    g.addColorStop(0, STRATA[s].top); g.addColorStop(1, STRATA[s].deep);
    ctx.fillStyle = g; ctx.fillRect(SCENE.x, y, SCENE.w, BAND_H);
    if (s === active) {
      ctx.fillStyle = 'rgba(184,230,46,0.13)'; ctx.fillRect(SCENE.x, y, SCENE.w, BAND_H);
      ctx.strokeStyle = LIME; ctx.lineWidth = 3;
      ctx.strokeRect(SCENE.x + 2, y + 2, SCENE.w - 4, BAND_H - 4);
    }
    // stratum label tab
    ctx.fillStyle = s === active ? LIME : 'rgba(255,248,236,0.82)';
    const tabW = s === active ? 168 : 104;
    const tabX = SCENE.x + SCENE.w - tabW - 10;
    roundRect(ctx, tabX, y + 8, tabW, 26, 8); ctx.fill();
    ctx.fillStyle = INK; ctx.font = '800 15px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(s === active ? `▼ ${STRATA[s].name} · NOW` : STRATA[s].name, tabX + 12, y + 22);
  }
  // sun glitter path
  ctx.fillStyle = 'rgba(255,209,102,0.35)';
  for (let i = 0; i < 26; i++) {
    const gy = WATER_Y + 6 + i * 7;
    const gw = 14 + Math.sin(t * 3 + i * 2.1) * 9 + i * 0.7;
    ctx.fillRect(SCENE.x + 610 - gw / 2 + Math.sin(i * 7.3) * 12, gy, gw, 3);
  }
  // surface wave line
  ctx.strokeStyle = '#ffd9a0'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = 0; x <= SCENE.w; x += 14) {
    const y = WATER_Y + Math.sin(t * 2.2 + x * 0.045) * 3.4;
    if (x === 0) ctx.moveTo(SCENE.x + x, y); else ctx.lineTo(SCENE.x + x, y);
  }
  ctx.stroke();
  drawReefAndWreck(ctx, t);
  drawAmbientFish(ctx, state, t);
  // bubbles
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 22; i++) {
    const bx = SCENE.x + ((i * 173) % 800) + 24;
    const by = WATER_Y + 430 - ((t * (14 + (i % 5) * 5) + i * 61) % 430);
    ctx.beginPath(); ctx.arc(bx, by, 2 + (i % 3), 0, 7); ctx.stroke();
  }
}

function drawReefAndWreck(ctx, t) {
  // coral fans on the reef shelf
  const reefY = bandY(2);
  const corals = ['#ff7a59', '#ef476f', '#ffd166', '#06d6a0'];
  for (let i = 0; i < 9; i++) {
    const cx = SCENE.x + 70 + i * 96;
    ctx.strokeStyle = corals[i % 4]; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath(); ctx.moveTo(cx, reefY + 4);
      ctx.quadraticCurveTo(cx + b * 9, reefY - 22, cx + b * 15 + Math.sin(t + i + b) * 3, reefY - 36 - Math.abs(2 - Math.abs(b)) * 7);
      ctx.stroke();
    }
  }
  // wreck hull, ribs + mast in the WRECK band
  const wy = bandY(3);
  ctx.fillStyle = 'rgba(20,8,28,0.92)';
  ctx.beginPath();
  ctx.moveTo(SCENE.x + 520, wy + 6);
  ctx.quadraticCurveTo(SCENE.x + 640, wy + 58, SCENE.x + 790, wy + 2);
  ctx.lineTo(SCENE.x + 770, wy - 20);
  ctx.quadraticCurveTo(SCENE.x + 645, wy + 26, SCENE.x + 545, wy - 24);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(233,196,106,0.5)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(SCENE.x + 565 + i * 48, wy - 16);
    ctx.quadraticCurveTo(SCENE.x + 575 + i * 48, wy + 22, SCENE.x + 600 + i * 44, wy + 34);
    ctx.stroke();
  }
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(SCENE.x + 648, wy + 18); ctx.lineTo(SCENE.x + 622, wy - 92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(SCENE.x + 634, wy - 58); ctx.lineTo(SCENE.x + 694, wy - 44); ctx.stroke();
  // abyss glow dots
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = i % 3 ? 'rgba(184,230,46,0.75)' : 'rgba(76,201,240,0.8)';
    ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(SCENE.x + 40 + ((i * 211) % 780), bandY(3) + 24 + ((i * 47) % 78) + Math.sin(t * 1.4 + i) * 4, 2.6, 0, 7);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
}

function drawAmbientFish(ctx, state, t) {
  const active = currentStrata(state);
  for (let s = 0; s < 4; s++) {
    const inBand = SPECIES.filter((sp) => sp.strata === s);
    const count = s === active ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const sp = inBand[(i * 2 + s) % inBand.length];
      const speed = 16 + i * 7 + s * 3;
      const dir = (i + s) % 2 ? -1 : 1;
      const span = SCENE.w + 160;
      let x = ((t * speed * dir + i * 197 + s * 170) % span + span) % span - 80;
      const y = bandY(s) + 40 + (i % 3) * 27 + Math.sin(t * 1.6 + i * 2 + s) * 7;
      drawFishShape(ctx, sp, SCENE.x + x, y, s === active ? 30 : 24, dir, t * 5 + i * 2, s === active ? 0.95 : 0.4);
    }
  }
}

export function rodTip() { return { x: SCENE.x + 238, y: 132 }; }

function drawKeeper(ctx, t, lean) {
  const baseX = SCENE.x + 96, baseY = WATER_Y + 6;
  // rocks
  ctx.fillStyle = '#24102f';
  ctx.beginPath();
  ctx.moveTo(SCENE.x, WATER_Y + 34); ctx.lineTo(SCENE.x + 30, WATER_Y - 16);
  ctx.lineTo(SCENE.x + 92, WATER_Y - 30); ctx.lineTo(SCENE.x + 158, WATER_Y - 8);
  ctx.lineTo(SCENE.x + 196, WATER_Y + 30); ctx.lineTo(SCENE.x, WATER_Y + 44);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a1a4d';
  ctx.beginPath(); ctx.ellipse(SCENE.x + 84, WATER_Y - 22, 58, 15, -0.12, 0, 7); ctx.fill();
  // tidepool puddle with a starfish
  ctx.fillStyle = '#7a3b69'; ctx.beginPath(); ctx.ellipse(SCENE.x + 52, WATER_Y - 14, 30, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = CORAL;
  ctx.save(); ctx.translate(SCENE.x + 46, WATER_Y - 15); ctx.rotate(0.5);
  for (let i = 0; i < 5; i++) { ctx.rotate((Math.PI * 2) / 5); ctx.beginPath(); ctx.ellipse(0, -7, 3.4, 8, 0, 0, 7); ctx.fill(); }
  ctx.restore();
  // keeper body: plum coat, coral scarf, paper hat
  const sway = Math.sin(t * 1.3) * 2 + lean * 7;
  ctx.strokeStyle = '#1d0f2b'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(baseX, baseY - 34); ctx.lineTo(baseX - 13, baseY - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(baseX + 4, baseY - 34); ctx.lineTo(baseX + 20, baseY - 2); ctx.stroke();
  ctx.fillStyle = '#4a1e63';
  ctx.beginPath();
  ctx.moveTo(baseX - 17, baseY - 30); ctx.quadraticCurveTo(baseX - 14 + sway, baseY - 86, baseX + sway, baseY - 92);
  ctx.quadraticCurveTo(baseX + 18 + sway, baseY - 86, baseX + 19, baseY - 30);
  ctx.quadraticCurveTo(baseX, baseY - 22, baseX - 17, baseY - 30); ctx.fill();
  ctx.fillStyle = LIME; ctx.fillRect(baseX - 15, baseY - 44, 34, 7);
  // head + hat
  ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(baseX + sway, baseY - 104, 14, 0, 7); ctx.fill();
  ctx.fillStyle = PAPER; ctx.beginPath(); ctx.ellipse(baseX + sway, baseY - 116, 24, 7, -0.08, 0, 7); ctx.fill();
  ctx.fillRect(baseX + sway - 13, baseY - 132, 26, 17);
  ctx.fillStyle = CORAL; ctx.fillRect(baseX + sway - 13, baseY - 121, 26, 6);
  // scarf tail in the dawn wind
  ctx.strokeStyle = CORAL; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(baseX + sway - 8, baseY - 92);
  ctx.quadraticCurveTo(baseX - 34, baseY - 88 + Math.sin(t * 3) * 5, baseX - 52, baseY - 76 + Math.sin(t * 3 + 1) * 7); ctx.stroke();
  // arms to the rod grip
  const grip = { x: baseX + 44 + sway, y: baseY - 78 };
  ctx.strokeStyle = '#4a1e63'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(baseX + sway + 10, baseY - 84); ctx.lineTo(grip.x, grip.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(baseX + sway + 6, baseY - 72); ctx.lineTo(grip.x - 14, grip.y + 12); ctx.stroke();
  ctx.fillStyle = '#f2c29b'; ctx.beginPath(); ctx.arc(grip.x, grip.y, 6, 0, 7); ctx.fill();
  // rod, bending with tension
  const tip = rodTip();
  ctx.strokeStyle = '#1d0f2b'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 20);
  ctx.quadraticCurveTo(grip.x + 92, grip.y - 66 + lean * 16, tip.x, tip.y + lean * 26); ctx.stroke();
  ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 20);
  ctx.quadraticCurveTo(grip.x + 92, grip.y - 66 + lean * 16, tip.x, tip.y + lean * 26); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(grip.x - 8, grip.y + 10, 8, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  // basket of the day's catch beside the keeper
  ctx.fillStyle = '#bc6c25';
  ctx.beginPath(); ctx.moveTo(SCENE.x + 150, WATER_Y - 4); ctx.lineTo(SCENE.x + 196, WATER_Y - 4);
  ctx.lineTo(SCENE.x + 188, WATER_Y + 24); ctx.lineTo(SCENE.x + 158, WATER_Y + 24); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7f4f24'; ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(SCENE.x + 153, WATER_Y + 3 + i * 8); ctx.lineTo(SCENE.x + 193, WATER_Y + 3 + i * 8); ctx.stroke(); }
}

export function drawWorld(ctx, state, view) {
  const t = view.time;
  drawSky(ctx, t);
  drawWater(ctx, state, t);
  drawKeeper(ctx, t, view.lean || 0);
  const tip = rodTip();
  tip.y += (view.lean || 0) * 26;
  if (view.hook) {
    const hx = view.hook.x, hy = view.hook.y;
    ctx.strokeStyle = view.tension > 0.78 ? '#ff3355' : 'rgba(255,248,236,0.92)';
    ctx.lineWidth = view.tension > 0.78 ? 3.4 : 2.4;
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
    const sag = view.phase === 'reeling' ? 8 : 44;
    ctx.quadraticCurveTo((tip.x + hx) / 2, Math.min(hy, tip.y) + sag, hx, hy);
    ctx.stroke();
    // lure + hook
    ctx.fillStyle = view.lureColor || LIME;
    ctx.beginPath(); ctx.ellipse(hx, hy - 8, 6, 10, 0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = '#e8e8f0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(hx, hy + 4, 7, 0.4, 4.6); ctx.stroke();
    if (view.phase === 'waiting' || view.phase === 'bite') {
      const bob = Math.sin(t * 4) * (view.phase === 'bite' ? 7 : 3);
      ctx.fillStyle = CORAL; ctx.beginPath(); ctx.arc(hx, WATER_Y + bob, 9, 0, 7); ctx.fill();
      ctx.fillStyle = PAPER; ctx.beginPath(); ctx.arc(hx, WATER_Y + bob - 3, 5, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,248,236,0.65)'; ctx.lineWidth = 2;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath(); ctx.ellipse(hx, WATER_Y + 4, 14 * i + Math.sin(t * 3 + i) * 4, 5 * i, 0, 0, 7); ctx.stroke();
      }
    }
  }
  if (view.hookedFish) {
    const f = view.hookedFish;
    drawFishShape(ctx, f.species, f.x, f.y, f.size, f.dir, t * 9, 1);
    // splash crown when it breaks the surface band
    if (f.y < WATER_Y + 60) {
      ctx.fillStyle = 'rgba(255,248,236,0.9)';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI;
        ctx.beginPath();
        ctx.arc(f.x + Math.cos(a) * f.size * 0.9, WATER_Y + 2 - Math.sin(a) * (16 + Math.sin(t * 11 + i) * 8), 3.4, 0, 7);
        ctx.fill();
      }
    }
  }
  if (view.biteFlash) {
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    const bx = view.hook ? view.hook.x : SCENE.x + 420;
    ctx.beginPath(); ctx.arc(bx, WATER_Y - 52, 27, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.font = '900 38px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', bx, WATER_Y - 50);
  }
  if (view.banner) {
    ctx.font = '900 40px system-ui, sans-serif';
    const w = ctx.measureText(view.banner).width + 56;
    ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    roundRect(ctx, SCENE.x + SCENE.w / 2 - w / 2, 86, w, 58, 16); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(view.banner, SCENE.x + SCENE.w / 2, 116);
  }
}
