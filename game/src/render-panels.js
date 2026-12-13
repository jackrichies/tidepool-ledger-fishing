// TIDEPOOL LEDGER paper UI: HUD, ORDERS checklist, TIDE meter, TENSION bar,
// LOG and SHOP panels, plus full LOG / SHOP / LEDGER / HELP screens.
import { STRATA, SPECIES, POOLS, LURES, ORDERS, UPGRADES, speciesById, lureById } from './data-species.js';
import { currentStrata, nextStrata, logCount, dayKg, tideDirection } from './tide-engine.js';
import { W, H, INK, PAPER, CORAL, LIME, roundRect, drawFishShape } from './render-scene.js';

const PURPLE = '#5a189a';
const MUTED = '#7a6486';

function paperPanel(ctx, x, y, w, h) {
  ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  roundRect(ctx, x, y, w, h, 14); ctx.fill(); ctx.stroke();
}
function label(ctx, text, x, y, size = 14, color = INK, align = 'left', weight = 800) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}
function chip(ctx, text, x, y, fill) {
  ctx.font = '800 14px system-ui, sans-serif';
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = fill; ctx.strokeStyle = INK; ctx.lineWidth = 2;
  roundRect(ctx, x, y - 15, w, 30, 15); ctx.fill(); ctx.stroke();
  label(ctx, text, x + w / 2, y + 1, 14, INK, 'center');
  return w;
}

export function drawHud(ctx, state) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = INK; ctx.fillRect(0, 52, W, 3);
  label(ctx, 'TIDEPOOL LEDGER', 16, 27, 23, INK, 'left', 900);
  label(ctx, 'dawn keeper · every cast drops the tide', 252, 28, 13, MUTED, 'left', 700);
  let x = 520;
  x += chip(ctx, `DAY ${state.day}`, x, 27, '#ffe3f2') + 8;
  x += chip(ctx, `CASTS ${state.castsLeft}/${state.castsPerDay}`, x, 27, '#d8f3dc') + 8;
  x += chip(ctx, `CATCH ${state.dayCatches.length} · ${dayKg(state).toFixed(1)} kg`, x, 27, '#fff3c9') + 8;
  x += chip(ctx, `LOG ${logCount(state)}/24`, x, 27, '#e0aaff') + 8;
  chip(ctx, `● ${state.coins} coins`, x, 27, '#ffd166');
}

export function drawTideMeter(ctx, state, x, y, w) {
  const active = currentStrata(state);
  label(ctx, `TIDE meter — ${tideDirection(state.castIndex)}`, x, y, 15, INK, 'left', 900);
  const segW = (w - 18) / 4;
  for (let s = 0; s < 4; s++) {
    const sx = x + s * (segW + 6);
    ctx.fillStyle = s === active ? LIME : s === nextStrata(state) ? '#ffd166' : '#e9ddf2';
    ctx.strokeStyle = INK; ctx.lineWidth = s === active ? 3 : 1.8;
    roundRect(ctx, sx, y + 14, segW, 34, 9); ctx.fill(); ctx.stroke();
    label(ctx, ['SURF', 'REEF', 'WRECK', 'ABYSS'][s], sx + segW / 2, y + 27, 11, INK, 'center', 900);
    label(ctx, s === active ? 'NOW' : s === nextStrata(state) ? 'NEXT' : '·', sx + segW / 2, y + 41, 10, PURPLE, 'center', 900);
  }
  label(ctx, STRATA[active].note, x, y + 62, 12.5, MUTED, 'left', 700);
}

export function drawLeftPanel(ctx, state) {
  ctx.fillStyle = '#f3e8ff'; ctx.fillRect(0, 54, 212, 602);
  ctx.fillStyle = INK; ctx.fillRect(209, 54, 3, 602);
  label(ctx, 'ORDERS — harbour', 14, 76, 16, INK, 'left', 900);
  state.orders.forEach((slot, i) => {
    const order = ORDERS.find((o) => o.id === slot.orderId);
    const y = 92 + i * 66;
    paperPanel(ctx, 10, y, 192, 60);
    ctx.fillStyle = slot.done ? '#2a9d8f' : PAPER;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2;
    roundRect(ctx, 18, y + 10, 24, 24, 7); ctx.fill(); ctx.stroke();
    if (slot.done) label(ctx, '✓', 30, y + 23, 19, '#ffffff', 'center', 900);
    label(ctx, order.who, 50, y + 16, 13, INK, 'left', 900);
    label(ctx, truncate(ctx, order.text, 142, 12), 50, y + 34, 12, MUTED, 'left', 700);
    label(ctx, `${slot.got}/${order.need} · +${order.reward}●`, 18, y + 50, 12, slot.done ? '#2a9d8f' : PURPLE, 'left', 900);
  });
  label(ctx, 'TIDEPOOLS  [1-4]', 14, 372, 16, INK, 'left', 900);
  POOLS.forEach((pool, i) => {
    const y = 388 + i * 50;
    const sel = state.poolIndex === i;
    ctx.fillStyle = sel ? pool.accent : PAPER;
    ctx.strokeStyle = INK; ctx.lineWidth = sel ? 3.2 : 2;
    roundRect(ctx, 10, y, 192, 44, 11); ctx.fill(); ctx.stroke();
    label(ctx, `${i + 1}  ${pool.name}`, 20, y + 15, 14.5, INK, 'left', 900);
    label(ctx, pool.note, 20, y + 32, 11.5, sel ? INK : MUTED, 'left', 700);
  });
  ctx.fillStyle = '#341243'; roundRect(ctx, 10, 592, 192, 46, 11); ctx.fill();
  label(ctx, 'Let tide pass  [T]', 106, 608, 14.5, PAPER, 'center', 900);
  label(ctx, 'spend a cast, move a layer', 106, 626, 11, '#e0aaff', 'center', 700);
}

export function drawRightPanel(ctx, state) {
  const x0 = 1056;
  ctx.fillStyle = '#fff3e2'; ctx.fillRect(x0, 54, 224, 602);
  ctx.fillStyle = INK; ctx.fillRect(x0, 54, 3, 602);
  drawTideMeter(ctx, state, x0 + 14, 78, 196);
  label(ctx, `CATCH LOG  ${logCount(state)}/24`, x0 + 14, 168, 16, INK, 'left', 900);
  SPECIES.forEach((sp, i) => {
    const cx = x0 + 14 + (i % 6) * 34;
    const cy = 184 + Math.floor(i / 6) * 40;
    const got = state.log[sp.id];
    ctx.fillStyle = got ? '#ffffff' : '#e9ddf2';
    ctx.strokeStyle = got ? sp.fin : '#c9b3d9'; ctx.lineWidth = got ? 2.4 : 1.6;
    roundRect(ctx, cx, cy, 30, 34, 8); ctx.fill(); ctx.stroke();
    if (got) drawFishShape(ctx, sp, cx + 15, cy + 17, 15, 1, i, 1);
    else label(ctx, '?', cx + 15, cy + 18, 16, MUTED, 'center', 900);
  });
  label(ctx, 'SHOP — lure tin', x0 + 14, 364, 16, INK, 'left', 900);
  const lure = lureById(state.lureId);
  paperPanel(ctx, x0 + 12, 380, 200, 62);
  ctx.fillStyle = LIME; ctx.beginPath(); ctx.ellipse(x0 + 36, 411, 9, 15, 0.5, 0, 7); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, `${lure.name} ✓`, x0 + 56, 400, 14.5, INK, 'left', 900);
  label(ctx, `tied on · ${lure.note}`, x0 + 56, 420, 12, MUTED, 'left', 700);
  label(ctx, `${state.ownedLures.length}/12 lures owned`, x0 + 56, 434, 12, PURPLE, 'left', 800);
  const next = LURES.find((l) => !state.ownedLures.includes(l.id));
  if (next) label(ctx, `Next: ${next.name} · ${next.cost}●`, x0 + 14, 462, 13, INK, 'left', 800);
  const buttons = [['L  LOG', 486], ['S  SHOP', 540], ['H  HELP', 594]];
  for (const [text, y] of buttons) {
    ctx.fillStyle = PAPER; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    roundRect(ctx, x0 + 12, y, 200, 44, 11); ctx.fill(); ctx.stroke();
    label(ctx, text, x0 + 112, y + 23, 16, INK, 'center', 900);
  }
}

export function drawBottomBar(ctx, state, view) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 656, W, 64);
  ctx.fillStyle = INK; ctx.fillRect(0, 656, W, 3);
  wrapText(ctx, state.message, 16, 678, 420, 15, INK, 900);
  // TENSION bar
  const bx = 470, bw = 400, by = 686;
  label(ctx, 'TENSION', bx, 672, 14, INK, 'left', 900);
  label(ctx, view.tension > 0.78 ? 'LINE SINGING — ease off!' : view.phase === 'reeling' ? 'hold SPACE · lean ←/→ against its run' : 'SPACE cast / reel', bx + bw, 672, 12.5, view.tension > 0.78 ? '#d90429' : MUTED, 'right', 800);
  ctx.fillStyle = '#e9ddf2'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  roundRect(ctx, bx, by, bw, 20, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(42,157,143,0.4)'; ctx.fillRect(bx + bw * 0.3, by + 2, bw * 0.42, 16);
  const fill = Math.min(1, view.tension || 0);
  ctx.fillStyle = fill > 0.78 ? '#ff3355' : fill > 0.55 ? '#ff9f1c' : '#2a9d8f';
  if (fill > 0.01) { roundRect(ctx, bx + 2, by + 2, (bw - 4) * fill, 16, 8); ctx.fill(); }
  label(ctx, 'SAFE', bx + bw * 0.51, by + 11, 10, INK, 'center', 900);
  label(ctx, '←/→ lure & lean · Q/E lure · 1-4 pool', 1264, 676, 13, MUTED, 'right', 800);
  label(ctx, 'L log · S shop · T tide · H help', 1264, 698, 13, MUTED, 'right', 800);
}

function truncate(ctx, text, maxW, size) {
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  if (ctx.measureText(text).width <= maxW) return text;
  let cut = text;
  while (cut.length && ctx.measureText(`${cut}…`).width > maxW) cut = cut.slice(0, -1);
  return `${cut.trim()}…`;
}

function wrapText(ctx, text, x, y, maxW, size, color, weight = 700) {
  ctx.fillStyle = color; ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const words = String(text).split(' ');
  let line = '', ly = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, ly); line = word; ly += size + 3; }
    else line = test;
  }
  if (line) ctx.fillText(line, x, ly);
  return ly;
}

function sheet(ctx, title, sub) {
  ctx.fillStyle = 'rgba(29,15,43,0.72)'; ctx.fillRect(0, 54, W, 602);
  paperPanel(ctx, 36, 70, 1208, 572);
  label(ctx, title, 64, 104, 30, INK, 'left', 900);
  label(ctx, sub, 64, 132, 15, MUTED, 'left', 700);
  ctx.fillStyle = CORAL; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  roundRect(ctx, 1152, 84, 64, 40, 11); ctx.fill(); ctx.stroke();
  label(ctx, '✕ Esc', 1184, 105, 15, INK, 'center', 900);
}

export function drawLogScreen(ctx, state) {
  sheet(ctx, `CATCH LOG — ${logCount(state)} of 24 species`, 'Four strata, six fish each. Silhouettes wait in their layer: read the TIDE meter, tie the right lure.');
  STRATA.forEach((strata, s) => {
    const y = 158 + s * 118;
    label(ctx, strata.name, 64, y + 52, 17, PURPLE, 'left', 900);
    SPECIES.filter((sp) => sp.strata === s).forEach((sp, i) => {
      const x = 168 + i * 176;
      const got = state.log[sp.id];
      ctx.fillStyle = got ? '#ffffff' : '#efe6f7';
      ctx.strokeStyle = got ? sp.fin : '#c9b3d9'; ctx.lineWidth = got ? 3 : 2;
      roundRect(ctx, x, y, 164, 104, 14); ctx.fill(); ctx.stroke();
      if (got) {
        drawFishShape(ctx, sp, x + 82, y + 38, 44, 1, i * 1.3, 1);
        label(ctx, sp.name, x + 82, y + 72, 14.5, INK, 'center', 900);
        label(ctx, `×${got.count} · best ${got.bestKg.toFixed(1)} kg · ${'★'.repeat(sp.rarity)}`, x + 82, y + 91, 12, PURPLE, 'center', 800);
      } else {
        label(ctx, '?', x + 82, y + 40, 40, MUTED, 'center', 900);
        label(ctx, 'not yet logged', x + 82, y + 74, 13, MUTED, 'center', 800);
        label(ctx, `${'★'.repeat(sp.rarity)}${'☆'.repeat(5 - sp.rarity)}`, x + 82, y + 92, 12, MUTED, 'center', 800);
      }
    });
  });
}

export function drawShopScreen(ctx, state) {
  sheet(ctx, `HARBOUR SHOP — ● ${state.coins} coins`, 'Lures fish one layer best (matching lure = rarer fish). Click or press the number row; Q/E cycles owned lures.');
  LURES.forEach((lure, i) => {
    const x = 64 + (i % 4) * 292;
    const y = 156 + Math.floor(i / 4) * 118;
    const owned = state.ownedLures.includes(lure.id);
    const tied = state.lureId === lure.id;
    ctx.fillStyle = tied ? '#eaffb0' : owned ? '#ffffff' : '#f7f0ff';
    ctx.strokeStyle = tied ? '#5a8f00' : INK; ctx.lineWidth = tied ? 3.4 : 2.2;
    roundRect(ctx, x, y, 276, 104, 14); ctx.fill(); ctx.stroke();
    ctx.fillStyle = [CORAL, '#06d6a0', '#e9c46a', LIME][i % 4];
    ctx.beginPath(); ctx.ellipse(x + 34, y + 42, 11, 19, 0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, lure.name, x + 60, y + 26, 17, INK, 'left', 900);
    label(ctx, lure.note, x + 60, y + 48, 13, MUTED, 'left', 700);
    label(ctx, lure.strata === -1 ? 'any layer' : `best: ${STRATA[lure.strata].name}`, x + 60, y + 68, 13, PURPLE, 'left', 900);
    label(ctx, tied ? 'TIED ON ✓' : owned ? 'click to tie on' : `${lure.cost} ●  click to buy`,
      x + 20, y + 90, 14, tied ? '#5a8f00' : state.coins >= lure.cost || owned ? INK : '#d90429', 'left', 900);
  });
  UPGRADES.forEach((up, i) => {
    const x = 64 + i * 292;
    const owned = state.upgrades.includes(up.id);
    ctx.fillStyle = owned ? '#d8f3dc' : '#fff3c9';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    roundRect(ctx, x, 522, 276, 92, 14); ctx.fill(); ctx.stroke();
    label(ctx, up.name, x + 20, 548, 17, INK, 'left', 900);
    label(ctx, up.note, x + 20, 572, 13, MUTED, 'left', 700);
    label(ctx, owned ? 'FITTED ✓' : `${up.cost} ●  click to fit`, x + 20, 596, 14, INK, 'left', 900);
  });
  wrapText(ctx, 'Day ledger is written at cast 20 — orders pay on completion.', 952, 556, 252, 14, MUTED, 800);
}

export function drawLedgerScreen(ctx, state, ledger) {
  sheet(ctx, `DAY ${ledger.day} LEDGER — what the tide paid`, 'Every catch counted, every order stamped. The keeper writes it in purple ink.');
  const stats = [
    [`${ledger.catches}`, 'fish counted'], [`${ledger.kg.toFixed(1)} kg`, 'total weight'],
    [`${ledger.coins} ●`, 'coins earned'], [`${ledger.ordersDone}/${ledger.ordersTotal}`, 'orders stamped'],
    [`${ledger.logCount}/24`, 'species in log'],
  ];
  stats.forEach(([big, small], i) => {
    const x = 64 + i * 232;
    ctx.fillStyle = ['#ffe3f2', '#d8f3dc', '#fff3c9', '#e0aaff', '#caf0f8'][i];
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    roundRect(ctx, x, 156, 214, 96, 14); ctx.fill(); ctx.stroke();
    label(ctx, big, x + 107, 192, 34, INK, 'center', 900);
    label(ctx, small, x + 107, 228, 14, PURPLE, 'center', 800);
  });
  label(ctx, 'The day’s catch, line by line:', 64, 288, 17, INK, 'left', 900);
  if (!ledger.rows.length) label(ctx, 'An empty basket. The tide keeps its secrets — cast into the layer your lure loves.', 64, 322, 15, MUTED, 'left', 700);
  ledger.rows.slice(0, 14).forEach((row, i) => {
    const sp = speciesById(row.speciesId);
    const x = 64 + (i % 2) * 580;
    const y = 316 + Math.floor(i / 2) * 38;
    drawFishShape(ctx, sp, x + 30, y, 24, 1, i, 1);
    label(ctx, `${i + 1}. ${sp.name} — ${STRATA[sp.strata].name}`, x + 72, y, 15, INK, 'left', 800);
    label(ctx, `${row.kg.toFixed(1)} kg · ${row.coins} ●`, x + 540, y, 15, PURPLE, 'right', 900);
  });
  const ordersY = 316 + Math.ceil(Math.min(14, ledger.rows.length) / 2) * 38 + 22;
  if (ordersY < 540) {
    label(ctx, 'Harbour orders:', 64, ordersY, 16, INK, 'left', 900);
    state.orders.forEach((slot, i) => {
      const order = ORDERS.find((o) => o.id === slot.orderId);
      label(ctx, `${slot.done ? '✓ stamped' : '· open'} — ${order.who}: ${order.text} (${slot.got}/${order.need}, +${order.reward}●)`,
        64 + (i % 2) * 580, ordersY + 30 + Math.floor(i / 2) * 30, 14,
        slot.done ? '#2a9d8f' : MUTED, 'left', 800);
    });
  }
  if (ledger.best) {
    const sp = speciesById(ledger.best.speciesId);
    label(ctx, `Best of the day: ${sp.name}, ${ledger.best.kg.toFixed(1)} kg.`, 64, 596, 16, INK, 'left', 900);
  }
  ctx.fillStyle = LIME; ctx.strokeStyle = INK; ctx.lineWidth = 3;
  roundRect(ctx, 952, 566, 264, 56, 14); ctx.fill(); ctx.stroke();
  label(ctx, `Start day ${ledger.day + 1}  [Enter]`, 1084, 595, 18, INK, 'center', 900);
}

export function drawHelpScreen(ctx) {
  sheet(ctx, 'HOW THE TIDE KEEPS ITS LEDGER', 'A day is 20 casts. Every cast drops the tide one layer — SURFACE → REEF → WRECK → ABYSS — then it rises again.');
  const cols = [
    ['READ THE TIDE', [
      'The TIDE meter shows NOW and NEXT layer.',
      'Only that layer’s 6 species can bite.',
      'Plan: match lure + pool to the layer,',
      'or press T to let a cast pass and',
      'move the tide where you want it.',
      '',
      'Pools bend the odds: Dawn Steps bites',
      'fast, Wreck Mouth weighs heavy,',
      'Ink Hollow glows rare.',
    ]],
    ['CAST & HOOK', [
      'Hold SPACE to charge, release to cast.',
      '←/→ nudges the lure while it waits.',
      'Watch the bobber: rings tighten,',
      'then “!” — press SPACE to hook.',
      'Too early or too late and it is gone,',
      'but the cast (and tide) is spent.',
      '',
      'Q/E cycles lures · 1–4 pools',
      'L log · S shop · H help',
    ]],
    ['REEL BY READING', [
      'Hold SPACE to reel: progress rises,',
      'so does TENSION. Red = line sings;',
      'stay there and it snaps.',
      'Release to ease tension — the fish',
      'takes line back. Lean ←/→ against',
      'its run (watch which way it surges)',
      'to calm the line.',
      '',
      'Land it: counted, weighed, sold,',
      'logged, and stamped on ORDERS.',
    ]],
  ];
  cols.forEach(([title, lines], i) => {
    const x = 64 + i * 392;
    label(ctx, title, x, 178, 19, PURPLE, 'left', 900);
    lines.forEach((line, j) => label(ctx, line, x, 214 + j * 30, 15.5, INK, 'left', 700));
  });
  label(ctx, 'Fill the 24-species LOG, stamp harbour ORDERS, spend coins in the SHOP — then read the day-end LEDGER.', 64, 592, 16, INK, 'left', 900);
}

// Click zones matching the drawings above.
export function clickZones(state, screen) {
  const zones = [];
  if (screen === 'fishing') {
    POOLS.forEach((pool, i) => zones.push({ id: `pool:${i}`, x: 10, y: 388 + i * 50, w: 192, h: 44 }));
    zones.push({ id: 'tide-pass', x: 10, y: 592, w: 192, h: 46 });
    zones.push({ id: 'open-log', x: 1068, y: 486, w: 200, h: 44 });
    zones.push({ id: 'open-shop', x: 1068, y: 540, w: 200, h: 44 });
    zones.push({ id: 'open-help', x: 1068, y: 594, w: 200, h: 44 });
    zones.push({ id: 'water', x: 212, y: 54, w: 844, h: 602 });
  } else {
    zones.push({ id: 'close', x: 1152, y: 84, w: 64, h: 40 });
    if (screen === 'shop') {
      LURES.forEach((lure, i) => zones.push({
        id: `lure:${lure.id}`, x: 64 + (i % 4) * 292, y: 156 + Math.floor(i / 4) * 118, w: 276, h: 104,
      }));
      UPGRADES.forEach((up, i) => zones.push({ id: `upgrade:${up.id}`, x: 64 + i * 292, y: 522, w: 276, h: 92 }));
    }
    if (screen === 'ledger') zones.push({ id: 'next-day', x: 952, y: 566, w: 264, h: 56 });
  }
  return zones;
}
