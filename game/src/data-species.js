// TIDEPOOL LEDGER data: 4 tide strata, 24 species, 4 tidepools,
// 12 lures and 12 harbour orders. Names, colours and numbers are original.
export const STRATA = [
  { id: 'surface', name: 'SURFACE', note: 'dawn skim, fast small fish', top: '#7a3b69', deep: '#5d2a55' },
  { id: 'reef', name: 'REEF', note: 'coral shelves, bright grazers', top: '#5d2a55', deep: '#47204a' },
  { id: 'wreck', name: 'WRECK', note: 'sunken ribs, heavy hunters', top: '#47204a', deep: '#33173d' },
  { id: 'abyss', name: 'ABYSS', note: 'ink dark, glowing rarities', top: '#33173d', deep: '#1d0f2b' },
];

// fight = how hard it pulls (0..1), kg = [min,max], coins = base value,
// rarity 1 common .. 5 legendary, pattern picks the flank markings.
export const SPECIES = [
  // SURFACE — dawn skim
  { id: 'dawn-sardine', name: 'Dawn Sardine', strata: 0, rarity: 1, kg: [0.1, 0.4], coins: 4, fight: 0.18, body: '#b8e62e', belly: '#f4ffd6', fin: '#ff7a59', pattern: 'stripe' },
  { id: 'coral-mackerel', name: 'Coral Mackerel', strata: 0, rarity: 1, kg: [0.4, 1.1], coins: 7, fight: 0.28, body: '#8fe388', belly: '#fff3c9', fin: '#ff5d73', pattern: 'bars' },
  { id: 'plum-skipper', name: 'Plum Skipper', strata: 0, rarity: 2, kg: [0.3, 0.9], coins: 11, fight: 0.38, body: '#c86dd7', belly: '#ffe3f2', fin: '#ffd166', pattern: 'spots' },
  { id: 'sunlip-bream', name: 'Sunlip Bream', strata: 0, rarity: 2, kg: [0.8, 2.0], coins: 15, fight: 0.34, body: '#ffd166', belly: '#fff8e1', fin: '#ff7a59', pattern: 'stripe' },
  { id: 'glass-gar', name: 'Glass Gar', strata: 0, rarity: 3, kg: [0.6, 1.6], coins: 24, fight: 0.5, body: '#a8dadc', belly: '#ffffff', fin: '#b8e62e', pattern: 'plain', long: true },
  { id: 'ember-koi', name: 'Ember Koi', strata: 0, rarity: 4, kg: [1.2, 3.0], coins: 45, fight: 0.55, body: '#ff8c42', belly: '#fff1d6', fin: '#d90429', pattern: 'spots' },
  // REEF — coral shelves
  { id: 'lime-grazer', name: 'Lime Grazer', strata: 1, rarity: 1, kg: [0.5, 1.4], coins: 9, fight: 0.3, body: '#b8e62e', belly: '#eaffb0', fin: '#2a9d8f', pattern: 'bars' },
  { id: 'anemone-clown', name: 'Anemone Clown', strata: 1, rarity: 2, kg: [0.2, 0.6], coins: 14, fight: 0.26, body: '#ff9f1c', belly: '#ffffff', fin: '#ffffff', pattern: 'bars' },
  { id: 'violet-tang', name: 'Violet Tang', strata: 1, rarity: 2, kg: [0.6, 1.8], coins: 18, fight: 0.42, body: '#7b2cbf', belly: '#e0aaff', fin: '#ffd166', pattern: 'stripe' },
  { id: 'parrot-ledger', name: 'Parrot Ledgerfish', strata: 1, rarity: 3, kg: [1.0, 2.8], coins: 30, fight: 0.48, body: '#06d6a0', belly: '#caffbf', fin: '#ef476f', pattern: 'spots' },
  { id: 'rose-moray', name: 'Rose Moray', strata: 1, rarity: 3, kg: [1.4, 3.6], coins: 36, fight: 0.62, body: '#ef476f', belly: '#ffd6e0', fin: '#7b2cbf', pattern: 'spots', long: true },
  { id: 'crown-grouper', name: 'Crown Grouper', strata: 1, rarity: 5, kg: [3.0, 7.5], coins: 85, fight: 0.78, body: '#5a189a', belly: '#ffd166', fin: '#ff7a59', pattern: 'crown' },
  // WRECK — sunken ribs
  { id: 'rust-perch', name: 'Rust Perch', strata: 2, rarity: 1, kg: [0.8, 2.2], coins: 13, fight: 0.4, body: '#bc6c25', belly: '#faedcd', fin: '#606c38', pattern: 'bars' },
  { id: 'anchor-cod', name: 'Anchor Cod', strata: 2, rarity: 2, kg: [1.6, 4.2], coins: 24, fight: 0.52, body: '#8d99ae', belly: '#edf2f4', fin: '#2b2d42', pattern: 'spots' },
  { id: 'bell-eel', name: 'Ship-Bell Eel', strata: 2, rarity: 3, kg: [1.2, 3.4], coins: 38, fight: 0.68, body: '#4361ee', belly: '#caf0f8', fin: '#ffd166', pattern: 'stripe', long: true },
  { id: 'gilded-pike', name: 'Gilded Pike', strata: 2, rarity: 3, kg: [2.0, 5.0], coins: 48, fight: 0.66, body: '#e9c46a', belly: '#fff8e1', fin: '#264653', pattern: 'plain', long: true },
  { id: 'harbour-ray', name: 'Harbour Ray', strata: 2, rarity: 4, kg: [3.5, 8.0], coins: 72, fight: 0.72, body: '#6d6875', belly: '#ffcdb2', fin: '#b5838d', pattern: 'spots', ray: true },
  { id: 'captain-sturgeon', name: 'Captain Sturgeon', strata: 2, rarity: 5, kg: [6.0, 14.0], coins: 130, fight: 0.88, body: '#3a506b', belly: '#d9e2ec', fin: '#ffd166', pattern: 'crown', long: true },
  // ABYSS — ink dark
  { id: 'ink-squidling', name: 'Ink Squidling', strata: 3, rarity: 2, kg: [0.4, 1.2], coins: 22, fight: 0.45, body: '#9d4edd', belly: '#e0aaff', fin: '#ff7a59', pattern: 'spots' },
  { id: 'lantern-fish', name: 'Lantern Ledgerfish', strata: 3, rarity: 3, kg: [0.7, 2.0], coins: 42, fight: 0.55, body: '#3a0ca3', belly: '#b8e62e', fin: '#ffd166', pattern: 'glow' },
  { id: 'velvet-angler', name: 'Velvet Angler', strata: 3, rarity: 4, kg: [1.8, 4.6], coins: 68, fight: 0.7, body: '#240046', belly: '#7b2cbf', fin: '#b8e62e', pattern: 'glow' },
  { id: 'moon-jellyfish', name: 'Moon Jellyfish', strata: 3, rarity: 3, kg: [0.3, 0.9], coins: 40, fight: 0.35, body: '#caf0f8', belly: '#ffffff', fin: '#ffafcc', pattern: 'glow', jelly: true },
  { id: 'abyss-ribbon', name: 'Abyss Ribbon', strata: 3, rarity: 4, kg: [2.4, 6.0], coins: 95, fight: 0.8, body: '#7209b7', belly: '#f72585', fin: '#4cc9f0', pattern: 'stripe', long: true },
  { id: 'tide-king', name: 'The Tide King', strata: 3, rarity: 5, kg: [8.0, 18.0], coins: 220, fight: 0.96, body: '#10002b', belly: '#ffd166', fin: '#b8e62e', pattern: 'crown' },
];

export const POOLS = [
  { id: 'dawn-steps', name: 'Dawn Steps', note: 'surface fish bite fast', bite: 1.35, weight: 0.95, rarity: 0.9, accent: '#ff7a59' },
  { id: 'coral-court', name: 'Coral Court', note: 'reef colours, steady weight', bite: 1.0, weight: 1.1, rarity: 1.05, accent: '#06d6a0' },
  { id: 'wreck-mouth', name: 'Wreck Mouth', note: 'heavy fish, slow bite', bite: 0.8, weight: 1.3, rarity: 1.1, accent: '#e9c46a' },
  { id: 'ink-hollow', name: 'Ink Hollow', note: 'rare glow, shy bite', bite: 0.7, weight: 1.0, rarity: 1.45, accent: '#9d4edd' },
];

// strata: -1 any, else the layer it fishes best; luck lifts rarity rolls.
export const LURES = [
  { id: 'bread-crumb', name: 'Bread Crumb', cost: 0, strata: 0, luck: 0.0, note: 'surface staple' },
  { id: 'coral-bead', name: 'Coral Bead', cost: 0, strata: 1, luck: 0.05, note: 'reef glint' },
  { id: 'iron-spoon', name: 'Iron Spoon', cost: 0, strata: 2, luck: 0.05, note: 'wreck flash' },
  { id: 'dawn-fly', name: 'Dawn Fly', cost: 90, strata: 0, luck: 0.16, note: 'skims the light' },
  { id: 'anemone-jig', name: 'Anemone Jig', cost: 120, strata: 1, luck: 0.18, note: 'reef tease' },
  { id: 'rust-anchor', name: 'Rust Anchor', cost: 150, strata: 2, luck: 0.2, note: 'sinks to ribs' },
  { id: 'glow-moth', name: 'Glow Moth', cost: 200, strata: 3, luck: 0.24, note: 'abyss lantern' },
  { id: 'plum-spinner', name: 'Plum Spinner', cost: 170, strata: -1, luck: 0.14, note: 'any layer' },
  { id: 'lime-grub', name: 'Lime Grub', cost: 140, strata: -1, luck: 0.12, note: 'keeper favourite' },
  { id: 'bell-chime', name: 'Bell Chime', cost: 260, strata: 2, luck: 0.3, note: 'rings the wreck' },
  { id: 'moon-pearl', name: 'Moon Pearl', cost: 320, strata: 3, luck: 0.36, note: 'pale abyss moon' },
  { id: 'ledger-seal', name: 'Ledger Seal', cost: 450, strata: -1, luck: 0.45, note: 'stamps rare fish' },
];

// kind: species | strata | kg | rarity. 12 harbour orders, 4 shown per day.
export const ORDERS = [
  { id: 'o1', who: 'Mara the Baker', text: '3 Dawn Sardine for dawn pies', kind: 'species', target: 'dawn-sardine', need: 3, reward: 35 },
  { id: 'o2', who: 'Old Fen, Ferryman', text: '2 REEF fish for the crossing', kind: 'strata', target: 1, need: 2, reward: 40 },
  { id: 'o3', who: 'Sister Bell', text: '1 fish over 3 kg for the feast', kind: 'kg', target: 3, need: 1, reward: 55 },
  { id: 'o4', who: 'Pell the Net-Mender', text: '2 WRECK fish, heavy ones', kind: 'strata', target: 2, need: 2, reward: 65 },
  { id: 'o5', who: 'Ink-Merchant Rua', text: '1 ABYSS fish, still glowing', kind: 'strata', target: 3, need: 1, reward: 80 },
  { id: 'o6', who: 'Captain Sora', text: '4 SURFACE fish before noon', kind: 'strata', target: 0, need: 4, reward: 45 },
  { id: 'o7', who: 'Widow Plum', text: '2 Lime Grazer for soup', kind: 'species', target: 'lime-grazer', need: 2, reward: 50 },
  { id: 'o8', who: 'Harbour Clerk', text: '1 rare fish (rarity 4+)', kind: 'rarity', target: 4, need: 1, reward: 90 },
  { id: 'o9', who: 'Tomas the Smith', text: '1 Rust Perch, iron-rich', kind: 'species', target: 'rust-perch', need: 1, reward: 38 },
  { id: 'o10', who: 'Little Nia', text: '1 Anemone Clown, alive please', kind: 'species', target: 'anemone-clown', need: 1, reward: 42 },
  { id: 'o11', who: 'Ledger Guild', text: '18 kg total in one day', kind: 'daykg', target: 18, need: 18, reward: 100 },
  { id: 'o12', who: 'The Tide Watch', text: '2 ABYSS fish for the record', kind: 'strata', target: 3, need: 2, reward: 140 },
];

export const UPGRADES = [
  { id: 'strong-line', name: 'Braided Line', cost: 180, note: 'tension climbs 25% slower' },
  { id: 'wide-basket', name: 'Wide Basket', cost: 150, note: '+4 casts every day' },
  { id: 'keeper-gloves', name: 'Keeper Gloves', cost: 230, note: 'reeling pulls 20% harder' },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);
export const lureById = (id) => LURES.find((l) => l.id === id);
