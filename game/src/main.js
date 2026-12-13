// TIDEPOOL LEDGER main: input, cast/hook/reel flow, screens, demo seeds.
// Space (or mouse hold) casts and reels; arrows lean; L/S/H open panels.
import { STRATA, SPECIES, POOLS, LURES, speciesById } from './data-species.js';
import {
  newGame, currentStrata, rollSpecies, rollCatch, spendCast, recordCatch,
  buyLure, buyUpgrade, endDay, startNextDay, newFight, reelTick, logCount,
} from './tide-engine.js';
import { W, H, SCENE, WATER_Y, BAND_H, INK, PAPER, CORAL, LIME, bandY, drawWorld, roundRect } from './render-scene.js';
import {
  drawHud, drawLeftPanel, drawRightPanel, drawBottomBar,
  drawLogScreen, drawShopScreen, drawLedgerScreen, drawHelpScreen, clickZones,
} from './render-panels.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7) || 7;
const shot = params.get('shot') || '';

const state = newGame(seed);
let screen = 'fishing'; // fishing | log | shop | ledger | help
let ledger = null;
const view = {
  time: 0, phase: 'idle', tension: 0, lean: 0,
  hook: { x: SCENE.x + 300, y: WATER_Y + 40 },
  hookedFish: null, biteFlash: false, banner: '', lureColor: LIME,
};
let power = 0;
let powerDir = 1;
let castX = SCENE.x + 560;
let waitTimer = 0;
let biteTimer = 0;
let bannerTimer = 0;
let pending = null; // {species, caught} rolled at cast time
let fight = null;
let holding = false;
const keys = new Set();
let audio = null;

function beep(freq, dur = 0.12, type = 'sine', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + dur);
  } catch { /* sound is a garnish, never a gate */ }
}

function setPhase(phase, message) {
  view.phase = phase;
  state.phase = phase;
  if (message) state.message = message;
}

function startCharge() {
  if (screen !== 'fishing' || view.phase !== 'idle') return;
  if (state.castsLeft <= 0) { openLedger(); return; }
  power = 0; powerDir = 1;
  setPhase('charging', `Charging… release SPACE to cast into the ${STRATA[currentStrata(state)].name}.`);
}

function releaseCast() {
  if (view.phase !== 'charging') return;
  const species = rollSpecies(state);
  pending = { species, caught: rollCatch(state, species) };
  castX = SCENE.x + 380 + power * 430;
  const pool = POOLS[state.poolIndex];
  waitTimer = (1.1 + state.rng() * 2.6) / pool.bite;
  view.hook = { x: castX, y: bandY(currentStrata(state)) + BAND_H / 2 };
  setPhase('waiting', `Lure down in the ${STRATA[currentStrata(state)].name} at ${POOLS[state.poolIndex].name}. Watch the bobber…`);
  beep(520, 0.1, 'triangle');
}

function tryHook() {
  if (view.phase === 'waiting') {
    resolveCast('escaped', 'Too soon — the rings scatter. The tide moves on.');
    beep(180, 0.18, 'sawtooth', 0.03);
    return;
  }
  if (view.phase !== 'bite') return;
  fight = newFight(state, pending.species);
  view.biteFlash = false;
  setPhase('reeling', `${pending.species.name} on! Hold SPACE to reel, ease off in the red, lean ←/→ against its run.`);
  beep(880, 0.14, 'triangle', 0.07);
}

function resolveCast(kind, message) {
  spendCast(state);
  pending = null; fight = null;
  view.hookedFish = null; view.biteFlash = false; view.tension = 0;
  view.banner = kind === 'escaped' ? 'IT SLIPPED AWAY…' : '';
  bannerTimer = kind === 'escaped' ? 1.4 : 0;
  setPhase('idle', message);
  view.hook = { x: SCENE.x + 300, y: WATER_Y + 40 };
  if (state.castsLeft <= 0) setTimeout(openLedger, 900);
}

function landFish() {
  const caught = pending.caught;
  const species = pending.species;
  const finished = recordCatch(state, caught);
  spendCast(state);
  view.banner = `${species.name.toUpperCase()} · ${caught.kg.toFixed(1)} kg · +${caught.coins}●`;
  bannerTimer = 2.4;
  view.hookedFish = { species, x: SCENE.x + 252, y: WATER_Y - 58, size: 52 + caught.kg * 4, dir: 1 };
  view.hook = { x: SCENE.x + 252 + (52 + caught.kg * 4) * 0.5, y: WATER_Y - 58 };
  const orderNote = finished.length ? ` Order stamped: ${finished.map((o) => o.who).join(', ')} (+${finished.reduce((s, o) => s + o.reward, 0)}●)!` : '';
  setPhase('caught', `Counted! Catch #${state.dayCatches.length} today, LOG ${logCount(state)}/24.${orderNote}`);
  pending = null; fight = null; view.tension = 0;
  beep(660, 0.14, 'triangle', 0.07);
  setTimeout(() => beep(990, 0.2, 'triangle', 0.07), 130);
}

function openLedger() {
  ledger = endDay(state);
  screen = 'ledger';
}

function cycleLure(step) {
  const owned = LURES.filter((l) => state.ownedLures.includes(l.id));
  const i = owned.findIndex((l) => l.id === state.lureId);
  state.lureId = owned[(i + step + owned.length) % owned.length].id;
  const lure = owned[(i + step + owned.length) % owned.length];
  state.message = `${lure.name} tied on — ${lure.note}.`;
}

function pressAction() {
  if (screen !== 'fishing') return;
  if (view.phase === 'idle') startCharge();
  else if (view.phase === 'waiting' || view.phase === 'bite') tryHook();
}
function releaseAction() {
  if (view.phase === 'charging') releaseCast();
}

function handleZone(id) {
  if (id === 'close') { screen = ledger && state.castsLeft <= 0 ? 'ledger' : 'fishing'; return; }
  if (id === 'open-log') screen = 'log';
  else if (id === 'open-shop') screen = 'shop';
  else if (id === 'open-help') screen = 'help';
  else if (id.startsWith('pool:')) {
    state.poolIndex = Number(id.slice(5));
    state.message = `${POOLS[state.poolIndex].name} — ${POOLS[state.poolIndex].note}.`;
  } else if (id === 'tide-pass') passTide();
  else if (id.startsWith('lure:')) {
    const lureId = id.slice(5);
    if (state.ownedLures.includes(lureId)) {
      state.lureId = lureId;
      state.message = `${LURES.find((l) => l.id === lureId).name} tied on.`;
    } else {
      const result = buyLure(state, lureId);
      state.message = result.ok ? result.why : `Cannot buy: ${result.why}.`;
      if (result.ok) beep(760, 0.12, 'triangle');
    }
  } else if (id.startsWith('upgrade:')) {
    const result = buyUpgrade(state, id.slice(8));
    state.message = result.ok ? result.why : `Cannot fit: ${result.why}.`;
  } else if (id === 'next-day') {
    startNextDay(state);
    ledger = null; screen = 'fishing';
    view.hookedFish = null; view.banner = '';
    setPhase('idle');
  }
}

function passTide() {
  if (screen !== 'fishing' || view.phase !== 'idle' || state.castsLeft <= 0) return;
  spendCast(state);
  state.message = `You let the tide pass. Now the ${STRATA[currentStrata(state)].name} — ${STRATA[currentStrata(state)].note}.`;
  if (state.castsLeft <= 0) openLedger();
}

window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  keys.add(key);
  if (event.key === ' ') { event.preventDefault(); holding = true; pressAction(); }
  else if (key === 'l') screen = screen === 'log' ? 'fishing' : 'log';
  else if (key === 's') screen = screen === 'shop' ? 'fishing' : 'shop';
  else if (key === 'h') screen = screen === 'help' ? 'fishing' : 'help';
  else if (key === 'escape') screen = 'fishing';
  else if (key === 't') passTide();
  else if (key === 'q') cycleLure(-1);
  else if (key === 'e') cycleLure(1);
  else if (['1', '2', '3', '4'].includes(key) && screen === 'fishing') {
    state.poolIndex = Number(key) - 1;
    state.message = `${POOLS[state.poolIndex].name} — ${POOLS[state.poolIndex].note}.`;
  } else if (event.key === 'Enter' && screen === 'ledger') handleZone('next-day');
});
window.addEventListener('keyup', (event) => {
  keys.delete(event.key.toLowerCase());
  if (event.key === ' ') { holding = false; releaseAction(); }
});

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
canvas.addEventListener('pointerdown', (event) => {
  const p = canvasPoint(event);
  const zone = clickZones(state, screen).find((z) => p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h);
  if (zone && zone.id !== 'water') { handleZone(zone.id); return; }
  holding = true;
  pressAction();
});
window.addEventListener('pointerup', () => { holding = false; releaseAction(); });

function update(dt) {
  if (!shot) view.time += dt;
  const lean = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
  view.lean = view.phase === 'reeling' ? lean : 0;
  if (bannerTimer > 0) {
    bannerTimer -= dt;
    if (bannerTimer <= 0) {
      view.banner = '';
      if (view.phase === 'caught') {
        view.hookedFish = null;
        view.hook = { x: SCENE.x + 300, y: WATER_Y + 40 };
        setPhase('idle', state.castsLeft > 0
          ? `Tide now at the ${STRATA[currentStrata(state)].name}. Cast, swap lure/pool, or let it pass [T].`
          : 'Basket full — time to write the ledger.');
        if (state.castsLeft <= 0) openLedger();
      }
    }
  }
  if (screen !== 'fishing' || shot) return;
  if (view.phase === 'charging') {
    power += powerDir * dt * 1.15;
    if (power >= 1) { power = 1; powerDir = -1; }
    if (power <= 0) { power = 0; powerDir = 1; }
    view.hook = { x: SCENE.x + 300 + power * 130, y: WATER_Y - 30 - power * 60 };
  } else if (view.phase === 'waiting') {
    castX = Math.max(SCENE.x + 300, Math.min(SCENE.x + 800, castX + lean * 130 * dt));
    view.hook = { x: castX, y: bandY(currentStrata(state)) + BAND_H / 2 + Math.sin(view.time * 2.4) * 8 };
    waitTimer -= dt;
    if (waitTimer <= 0) {
      biteTimer = 0.9;
      view.biteFlash = true;
      setPhase('bite', 'BITE! Press SPACE to hook it!');
      beep(1175, 0.12, 'square', 0.04);
    }
  } else if (view.phase === 'bite') {
    biteTimer -= dt;
    view.hook.y += Math.sin(view.time * 26) * 1.6;
    if (biteTimer <= 0) resolveCast('escaped', 'It spat the lure. The tide drops a layer anyway.');
  } else if (view.phase === 'reeling' && fight) {
    const result = reelTick(fight, {
      holding, lean,
      strongLine: state.upgrades.includes('strong-line'),
      gloves: state.upgrades.includes('keeper-gloves'),
    }, dt);
    view.tension = fight.tension;
    const fishX = SCENE.x + 760 - fight.progress * 470 + fight.run * 46;
    const fishY = bandY(pending.species.strata) + BAND_H / 2 - fight.progress * (pending.species.strata * 46 + 30)
      + Math.sin(view.time * 7) * 10;
    const size = 44 + pending.caught.kg * 5;
    view.hookedFish = { species: pending.species, x: fishX, y: fishY, size, dir: fight.run > 0 ? 1 : -1 };
    view.hook = { x: fishX + fight.run * size * 0.52, y: fishY - 6 };
    if (result === 'landed') landFish();
    else if (result === 'snapped') resolveCast('escaped', 'SNAP! Tension stayed in the red and the line parted.');
    else if (result === 'escaped') resolveCast('escaped', 'It took all the line back and vanished into the plum dark.');
  }
}

function drawPowerMeter() {
  if (view.phase !== 'charging') return;
  const x = SCENE.x + 270, y = 150, w = 300;
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  roundRect(ctx, x, y, w, 34, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = power > 0.82 ? CORAL : LIME;
  roundRect(ctx, x + 4, y + 4, (w - 8) * power, 26, 9); ctx.fill();
  ctx.fillStyle = INK; ctx.font = '900 15px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(`CAST POWER ${Math.round(power * 100)}% — release!`, x + w / 2, y + 18);
}

function draw() {
  ctx.clearRect(0, 0, W, H);
  drawWorld(ctx, state, view);
  drawLeftPanel(ctx, state);
  drawRightPanel(ctx, state);
  drawHud(ctx, state);
  drawBottomBar(ctx, state, view);
  drawPowerMeter();
  if (screen === 'log') drawLogScreen(ctx, state);
  else if (screen === 'shop') drawShopScreen(ctx, state);
  else if (screen === 'help') drawHelpScreen(ctx);
  else if (screen === 'ledger' && ledger) drawLedgerScreen(ctx, state, ledger);
}

// --- Demo seed states: real renders of real game state for screenshots ---
function seedDemo(kind) {
  document.body.style.padding = '0';
  document.getElementById('stage').style.width = '1280px';
  document.getElementById('fallback').style.display = 'none';
  canvas.style.border = 'none';
  canvas.style.borderRadius = '0';
  const caught = (id, kg, coins) => ({ speciesId: id, kg, coins });
  state.day = 2;
  state.coins = 186;
  state.poolIndex = 1;
  state.ownedLures = ['bread-crumb', 'coral-bead', 'iron-spoon', 'dawn-fly', 'anemone-jig'];
  state.lureId = 'anemone-jig';
  state.dayCatches = [
    caught('dawn-sardine', 0.3, 5), caught('coral-mackerel', 0.9, 8), caught('lime-grazer', 1.2, 10),
    caught('anemone-clown', 0.5, 15), caught('violet-tang', 1.6, 19), caught('sunlip-bream', 1.8, 16),
    caught('parrot-ledger', 2.4, 31),
  ];
  state.totalCatches = 19;
  state.log = {};
  for (const c of [...state.dayCatches,
    caught('plum-skipper', 0.7, 12), caught('rust-perch', 1.9, 14), caught('ink-squidling', 0.8, 24)]) {
    const entry = state.log[c.speciesId] || { count: 0, bestKg: 0 };
    entry.count += 1; entry.bestKg = Math.max(entry.bestKg, c.kg);
    state.log[c.speciesId] = entry;
  }
  state.orders = [
    { orderId: 'o2', got: 2, done: true, paid: true },
    { orderId: 'o7', got: 1, done: false, paid: false },
    { orderId: 'o3', got: 0, done: false, paid: false },
    { orderId: 'o5', got: 0, done: false, paid: false },
  ];
  state.castsLeft = 13;
  state.castIndex = 7; // tide cycle index 7 -> REEF now, WRECK next
  view.time = 2.4;
  if (kind === 'cover') {
    const species = speciesById('crown-grouper');
    pending = { species, caught: caught('crown-grouper', 5.6, 92) };
    fight = newFight(state, species);
    fight.progress = 0.64; fight.tension = 0.87; fight.run = 1;
    view.phase = 'reeling'; state.phase = 'reeling';
    view.tension = 0.87; view.lean = -1;
    view.hookedFish = { species, x: SCENE.x + 520, y: bandY(1) + 52, size: 86, dir: 1 };
    view.hook = { x: SCENE.x + 520 + 46, y: bandY(1) + 44 };
    view.banner = 'CROWN GROUPER ON!';
    state.message = 'Reeling! Tension in the red — ease off, lean ← against its run.';
  } else if (kind === 'log') {
    screen = 'log';
    state.message = 'Log open — 10 of 24 species stamped in purple ink.';
  } else if (kind === 'shop') {
    screen = 'shop';
    state.message = 'Shop open — the Glow Moth would open the ABYSS.';
  } else if (kind === 'ledger') {
    state.castsLeft = 0;
    state.dayCoins = 164;
    ledger = endDay(state);
    screen = 'ledger';
    state.message = 'Day 2 ledger written.';
  } else if (kind === 'help') {
    screen = 'help';
  }
}
if (shot) seedDemo(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless playtest hooks (also handy in devtools).
window.__tidepool = { state, view, pressAction, releaseAction, handleZone, passTide, species: SPECIES };
