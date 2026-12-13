// TIDEPOOL LEDGER engine: pure day/tide/catch/order/shop rules.
// No canvas, no DOM — the same functions drive play and headless tests.
import { SPECIES, POOLS, LURES, ORDERS, UPGRADES, speciesById, lureById } from './data-species.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The tide drops one layer per cast, then rises: 0,1,2,3,2,1,0,1,...
export function tideAt(castIndex) {
  const cycle = [0, 1, 2, 3, 2, 1];
  return cycle[((castIndex % 6) + 6) % 6];
}
export function tideDirection(castIndex) {
  return tideAt(castIndex + 1) > tideAt(castIndex) ? 'falling ▼' : 'rising ▲';
}

export function newGame(seed = 7) {
  const rng = makeRng(seed);
  const state = {
    seed, rng,
    day: 1, castIndex: 0, castsLeft: 20, castsPerDay: 20,
    coins: 60, poolIndex: 1, lureId: 'coral-bead',
    ownedLures: ['bread-crumb', 'coral-bead', 'iron-spoon'],
    upgrades: [],
    log: {},            // speciesId -> {count, bestKg}
    dayCatches: [],     // {speciesId, kg, coins}
    totalCatches: 0, totalKg: 0, dayCoins: 0, bestEver: null,
    orders: [],         // {orderId, got, done, paid}
    message: 'Dawn. The tide is at the SURFACE — cast when ready.',
    phase: 'idle',      // idle | charging | waiting | bite | reeling | caught | escaped | ledger
  };
  state.orders = pickOrders(state);
  return state;
}

export function pickOrders(state) {
  const pool = [...ORDERS];
  const picked = [];
  while (picked.length < 4 && pool.length) {
    const i = Math.floor(state.rng() * pool.length);
    picked.push({ orderId: pool.splice(i, 1)[0].id, got: 0, done: false, paid: false });
  }
  return picked;
}

export const currentStrata = (state) => tideAt(state.castIndex);
export const nextStrata = (state) => tideAt(state.castIndex + 1);
export const logCount = (state) => Object.keys(state.log).length;
export const dayKg = (state) => state.dayCatches.reduce((sum, c) => sum + c.kg, 0);

// Which species can bite now: the current stratum, weighted by rarity,
// pool rarity bias and the equipped lure (matching layer = big lift).
export function biteWeights(state) {
  const strata = currentStrata(state);
  const pool = POOLS[state.poolIndex];
  const lure = lureById(state.lureId);
  return SPECIES.filter((s) => s.strata === strata).map((s) => {
    let w = Math.pow(0.42, s.rarity - 1) * Math.pow(pool.rarity, s.rarity - 1);
    if (lure.strata === strata) w *= 1 + lure.luck * (1 + s.rarity);
    else if (lure.strata === -1) w *= 1 + lure.luck * s.rarity;
    else w *= 0.55;
    return { species: s, weight: w };
  });
}

export function rollSpecies(state) {
  const rows = biteWeights(state);
  const total = rows.reduce((sum, r) => sum + r.weight, 0);
  let roll = state.rng() * total;
  for (const row of rows) {
    roll -= row.weight;
    if (roll <= 0) return row.species;
  }
  return rows[rows.length - 1].species;
}

export function rollCatch(state, species) {
  const pool = POOLS[state.poolIndex];
  const span = species.kg[1] - species.kg[0];
  const kg = Math.round((species.kg[0] + Math.pow(state.rng(), 1.8) * span) * pool.weight * 10) / 10;
  const coins = Math.max(1, Math.round(species.coins * 0.55 * (0.7 + kg / Math.max(0.2, species.kg[1]))));
  return { speciesId: species.id, kg, coins };
}

// Spend one cast (also used to deliberately let the tide move on).
export function spendCast(state) {
  if (state.castsLeft <= 0) return false;
  state.castsLeft -= 1;
  state.castIndex += 1;
  return true;
}

export function recordCatch(state, caught) {
  const species = speciesById(caught.speciesId);
  state.dayCatches.push(caught);
  state.totalCatches += 1;
  state.totalKg = Math.round((state.totalKg + caught.kg) * 10) / 10;
  state.coins += caught.coins;
  state.dayCoins += caught.coins;
  const entry = state.log[caught.speciesId] || { count: 0, bestKg: 0 };
  entry.count += 1;
  entry.bestKg = Math.max(entry.bestKg, caught.kg);
  state.log[caught.speciesId] = entry;
  if (!state.bestEver || caught.kg > state.bestEver.kg) {
    state.bestEver = { speciesId: caught.speciesId, kg: caught.kg };
  }
  const finished = [];
  for (const slot of state.orders) {
    if (slot.done) continue;
    const order = ORDERS.find((o) => o.id === slot.orderId);
    let hit = 0;
    if (order.kind === 'species' && order.target === caught.speciesId) hit = 1;
    if (order.kind === 'strata' && order.target === species.strata) hit = 1;
    if (order.kind === 'kg' && caught.kg >= order.target) hit = 1;
    if (order.kind === 'rarity' && species.rarity >= order.target) hit = 1;
    if (order.kind === 'daykg') hit = caught.kg;
    if (hit > 0) {
      slot.got = Math.min(order.need, Math.round((slot.got + hit) * 10) / 10);
      if (slot.got >= order.need) {
        slot.done = true;
        slot.paid = true;
        state.coins += order.reward;
        state.dayCoins += order.reward;
        finished.push(order);
      }
    }
  }
  return finished;
}

export function buyLure(state, lureId) {
  const lure = LURES.find((l) => l.id === lureId);
  if (!lure || state.ownedLures.includes(lureId)) return { ok: false, why: 'already in the tin' };
  if (state.coins < lure.cost) return { ok: false, why: 'not enough coins' };
  state.coins -= lure.cost;
  state.ownedLures.push(lureId);
  state.lureId = lureId;
  return { ok: true, why: `${lure.name} tied on` };
}

export function buyUpgrade(state, upgradeId) {
  const up = UPGRADES.find((u) => u.id === upgradeId);
  if (!up || state.upgrades.includes(upgradeId)) return { ok: false, why: 'already fitted' };
  if (state.coins < up.cost) return { ok: false, why: 'not enough coins' };
  state.coins -= up.cost;
  state.upgrades.push(upgradeId);
  if (upgradeId === 'wide-basket') { state.castsPerDay += 4; state.castsLeft += 4; }
  return { ok: true, why: `${up.name} fitted` };
}

export function endDay(state) {
  const ledger = {
    day: state.day,
    catches: state.dayCatches.length,
    kg: Math.round(dayKg(state) * 10) / 10,
    coins: state.dayCoins,
    ordersDone: state.orders.filter((o) => o.done).length,
    ordersTotal: state.orders.length,
    logCount: logCount(state),
    best: state.dayCatches.reduce((a, c) => (!a || c.kg > a.kg ? c : a), null),
    rows: [...state.dayCatches],
  };
  return ledger;
}

export function startNextDay(state) {
  state.day += 1;
  state.castIndex = 0;
  state.castsLeft = state.castsPerDay;
  state.dayCatches = [];
  state.dayCoins = 0;
  state.orders = pickOrders(state);
  state.phase = 'idle';
  state.message = `Day ${state.day}. Dawn again — tide at the SURFACE.`;
  return state;
}

// Reel physics, one tick: holding Space pulls the fish in and strains the
// line; letting go eases tension but the fish takes line back. Leaning
// against the fish's run (lean = -1/0/1 vs run = -1/1) calms tension.
export function reelTick(fight, input, dt) {
  const pull = input.holding ? 0.145 * (input.gloves ? 1.2 : 1) : -0.035;
  fight.progress = Math.max(0, Math.min(1, fight.progress + (pull - fight.species.fight * 0.075) * dt));
  let strain = input.holding ? 0.38 + fight.species.fight * 0.46 : -0.52;
  if (input.lean !== 0 && input.lean === -fight.run) strain -= 0.22;
  if (input.lean !== 0 && input.lean === fight.run) strain += 0.18;
  if (input.strongLine) strain *= strain > 0 ? 0.75 : 1;
  fight.tension = Math.max(0, Math.min(1.15, fight.tension + strain * dt));
  fight.runTimer -= dt;
  if (fight.runTimer <= 0) {
    fight.run = fight.rng() < 0.5 ? -1 : 1;
    fight.runTimer = 0.9 + fight.rng() * 1.4;
  }
  if (fight.tension >= 1) fight.snapTimer += dt; else fight.snapTimer = Math.max(0, fight.snapTimer - dt * 2);
  if (fight.snapTimer > 0.55) return 'snapped';
  if (fight.progress >= 1) return 'landed';
  if (fight.progress <= 0 && fight.elapsed > 2.5) return 'escaped';
  fight.elapsed += dt;
  return 'fighting';
}

export function newFight(state, species) {
  return {
    species, progress: 0.22, tension: 0.35,
    run: state.rng() < 0.5 ? -1 : 1, runTimer: 1.2,
    snapTimer: 0, elapsed: 0, rng: state.rng,
  };
}
