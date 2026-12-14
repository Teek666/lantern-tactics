// Lantern Tactics data: terrain, unit classes, skills and the three maps.
// Grid is 8 wide x 10 tall (portrait phone board).
// Terrain chars: . floor  ~ water (blocked)  r reeds (cover, cost 2)
//                # crate (blocked)  L lamp (heals)  = bridge

export const COLS = 8;
export const ROWS = 10;

export const TERRAIN = {
  '.': { name: 'Stone steps', cost: 1, cover: 0, blocked: false, cls: '' },
  '=': { name: 'Bridge planks', cost: 1, cover: 0, blocked: false, cls: 'bridge' },
  'r': { name: 'Reeds — cover', cost: 2, cover: 25, blocked: false, cls: 'reeds' },
  'L': { name: 'Lamp — heals 3/turn', cost: 1, cover: 0, blocked: false, cls: 'lamp', heal: 3 },
  '~': { name: 'Flood water', cost: 99, cover: 0, blocked: true, cls: 'water' },
  '#': { name: 'Crates', cost: 99, cover: 0, blocked: true, cls: 'crate' },
};

// Player squad classes. range is [min, max] Manhattan distance.
export const HEROES = {
  teek: {
    kind: 'teek', name: 'Teek', title: 'Lantern frog leader',
    hp: 22, move: 4, atk: 6, range: [1, 2], hit: 90,
    skill: { id: 'flare', name: 'Lantern Flare', desc: 'Blast a 3×3 area for 5 damage (range 3).', range: 3, dmg: 5, aoe: 1, cooldown: 3 },
  },
  pip: {
    kind: 'pip', name: 'Pip', title: 'Sparrow scout, reed bow',
    hp: 15, move: 5, atk: 5, range: [2, 3], hit: 88,
    skill: { id: 'pierce', name: 'Piercing Shot', desc: 'One shot, 8 damage, ignores cover (range 4).', range: 4, dmg: 8, pierce: true, cooldown: 3 },
  },
  bram: {
    kind: 'bram', name: 'Bram', title: 'Tortoise shield-bearer',
    hp: 30, move: 3, atk: 7, range: [1, 1], hit: 92,
    skill: { id: 'bash', name: 'Shield Bash', desc: '4 damage and shove the enemy 2 tiles back.', range: 1, dmg: 4, push: 2, cooldown: 2 },
  },
};

export const ENEMIES = {
  imp:    { kind: 'imp',    name: 'Silt Imp',    hp: 12, move: 4, atk: 4, range: [1, 1], hit: 85, score: 100 },
  moth:   { kind: 'moth',   name: 'Gloom Moth',  hp: 10, move: 4, atk: 4, range: [2, 3], hit: 82, score: 150 },
  brute:  { kind: 'brute',  name: 'Mire Brute',  hp: 26, move: 3, atk: 7, range: [1, 1], hit: 85, score: 250 },
  warden: { kind: 'warden', name: 'Bell Warden', hp: 34, move: 3, atk: 7, range: [1, 2], hit: 88, score: 600, boss: true },
};

// Each map: terrain rows (top = enemy side), hero spawns, enemy spawns.
export const MAPS = [
  {
    name: 'Map 1 · The Flooded Steps',
    intro: 'Silt imps have snuffed the stair lamps. Relight the steps!',
    rows: [
      '........',
      '.r....r.',
      '...##...',
      '~~....~~',
      '~~.==.~~',
      '...##...',
      '.r.L..r.',
      '........',
      '..r..r..',
      '........',
    ],
    heroes: [['teek', 3, 9], ['pip', 1, 9], ['bram', 6, 9]],
    foes: [['imp', 2, 1], ['imp', 5, 1], ['moth', 4, 0], ['imp', 3, 3]],
  },
  {
    name: 'Map 2 · The Reed Market',
    intro: 'Gloom moths nest in the market reeds. Mind their range — use cover.',
    rows: [
      '.r....r.',
      '...##...',
      'r......r',
      '.~~==~~.',
      '.~~..~~.',
      'r..LL..r',
      '...##...',
      '.r....r.',
      '........',
      '........',
    ],
    heroes: [['teek', 3, 9], ['pip', 1, 8], ['bram', 6, 9]],
    foes: [['moth', 1, 1], ['moth', 6, 1], ['imp', 3, 2], ['imp', 4, 5], ['brute', 4, 0]],
  },
  {
    name: 'Map 3 · The Drowned Bell',
    intro: 'The Bell Warden tolls below. End the tolling, relight the tower.',
    rows: [
      '...LL...',
      '..####..',
      '.r....r.',
      '~~....~~',
      '~~.==.~~',
      '.r....r.',
      '...##...',
      '.r.LL.r.',
      '........',
      '........',
    ],
    heroes: [['teek', 3, 9], ['pip', 1, 9], ['bram', 6, 9]],
    foes: [['warden', 4, 0], ['moth', 1, 2], ['moth', 6, 2], ['imp', 2, 5], ['imp', 5, 5]],
  },
];
