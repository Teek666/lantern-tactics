// Lantern Tactics engine: pure game logic, no DOM. The renderer and the
// Node smoke test both drive this same state machine.
import { COLS, ROWS, TERRAIN, HEROES, ENEMIES, MAPS } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

let nextId = 1;
function spawn(def, side, x, y) {
  return {
    id: nextId++, kind: def.kind, name: def.name, title: def.title || '',
    side, x, y, hp: def.hp, maxHp: def.hp, move: def.move, atk: def.atk,
    range: def.range, hit: def.hit, skill: def.skill || null,
    score: def.score || 0, boss: !!def.boss,
    moved: false, acted: false, cooldown: 0, mood: 'idle',
  };
}

export function newGame(seed = 1) {
  return {
    seed, rng: makeRng(seed), mapIndex: 0, round: 1, phase: 'title',
    units: [], terrain: [], flasks: 2, score: 0, log: [], events: [],
  };
}

export function loadMap(state, index, keepHp = null) {
  const map = MAPS[index];
  state.mapIndex = index;
  state.round = 1;
  state.terrain = map.rows.map(row => [...row]);
  state.units = [];
  for (const [kind, x, y] of map.heroes) {
    const u = spawn(HEROES[kind], 'hero', x, y);
    if (keepHp && keepHp[kind] != null) u.hp = Math.min(u.maxHp, keepHp[kind]);
    state.units.push(u);
  }
  for (const [kind, x, y] of map.foes) state.units.push(spawn(ENEMIES[kind], 'foe', x, y));
  state.phase = 'player';
  return map;
}

export const inBounds = (x, y) => x >= 0 && y >= 0 && x < COLS && y < ROWS;
export const tileAt = (state, x, y) => TERRAIN[state.terrain[y][x]];
export const unitAt = (state, x, y) => state.units.find(u => u.hp > 0 && u.x === x && u.y === y) || null;
export const heroes = state => state.units.filter(u => u.side === 'hero' && u.hp > 0);
export const foes = state => state.units.filter(u => u.side === 'foe' && u.hp > 0);
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

// Dijkstra over terrain costs; occupied tiles block, own tile is free.
export function moveRange(state, unit) {
  const best = new Map([[unit.x + ',' + unit.y, 0]]);
  const queue = [[0, unit.x, unit.y]];
  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [cost, x, y] = queue.shift();
    if (cost > best.get(x + ',' + y)) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (!inBounds(nx, ny)) continue;
      const t = tileAt(state, nx, ny);
      if (t.blocked) continue;
      const occ = unitAt(state, nx, ny);
      if (occ && occ.id !== unit.id) continue;
      const nc = cost + t.cost;
      if (nc > unit.move) continue;
      const key = nx + ',' + ny;
      if (best.has(key) && best.get(key) <= nc) continue;
      best.set(key, nc);
      queue.push([nc, nx, ny]);
    }
  }
  best.delete(unit.x + ',' + unit.y);
  return best; // Map "x,y" -> cost
}

export function targetsInRange(state, unit, range = unit.range) {
  return state.units.filter(u => u.hp > 0 && u.side !== unit.side
    && dist(unit, u) >= range[0] && dist(unit, u) <= range[1]);
}

export function hitChance(state, attacker, defender, pierce = false) {
  const cover = pierce ? 0 : tileAt(state, defender.x, defender.y).cover;
  return Math.max(30, Math.min(98, attacker.hit - cover));
}

function log(state, text) { state.log.push(text); if (state.log.length > 40) state.log.shift(); }
function float(state, unit, text, cls) { state.events.push({ type: 'float', x: unit.x, y: unit.y, text, cls }); }

function dealDamage(state, target, dmg, sourceName) {
  target.hp = Math.max(0, target.hp - dmg);
  if (target.kind === 'teek') target.mood = target.hp > 0 ? 'hurt' : 'idle';
  float(state, target, '-' + dmg, target.side === 'hero' ? 'bad' : '');
  state.events.push({ type: 'hurt', id: target.id });
  if (target.hp === 0) {
    log(state, `💀 ${target.name} is down!`);
    if (target.side === 'foe') state.score += target.score;
    state.events.push({ type: 'down', id: target.id });
  } else {
    log(state, `${sourceName} hits ${target.name} for ${dmg} (${target.hp}/${target.maxHp}).`);
  }
}

// One attack; defender counterattacks at half strength if it can reach.
export function attack(state, attacker, defender, opts = {}) {
  const dmg = opts.dmg ?? attacker.atk;
  const chance = opts.guaranteed ? 100 : hitChance(state, attacker, defender, opts.pierce);
  const roll = Math.floor(state.rng() * 100);
  state.events.push({ type: 'strike', id: attacker.id });
  if (roll < chance) {
    dealDamage(state, defender, dmg, attacker.name);
  } else {
    float(state, defender, 'MISS', 'good');
    log(state, `${attacker.name} misses ${defender.name} (${chance}% to hit, cover helped).`);
  }
  if (!opts.noCounter && defender.hp > 0 && attacker.hp > 0
      && dist(attacker, defender) >= defender.range[0]
      && dist(attacker, defender) <= defender.range[1]) {
    const counter = Math.max(1, Math.floor(defender.atk / 2));
    const cChance = hitChance(state, defender, attacker);
    if (Math.floor(state.rng() * 100) < cChance) dealDamage(state, attacker, counter, defender.name + ' counter');
    else log(state, `${defender.name} counterattacks and misses.`);
  }
  checkEnd(state);
}

export function useSkill(state, unit, tx, ty) {
  const skill = unit.skill;
  if (!skill || unit.cooldown > 0) return false;
  unit.cooldown = skill.cooldown;
  unit.acted = true;
  if (skill.aoe) {
    log(state, `✨ ${unit.name} uses ${skill.name}!`);
    state.events.push({ type: 'flare', x: tx, y: ty });
    for (const u of [...state.units]) {
      if (u.hp > 0 && u.side !== unit.side && Math.abs(u.x - tx) <= skill.aoe && Math.abs(u.y - ty) <= skill.aoe) {
        dealDamage(state, u, skill.dmg, skill.name);
      }
    }
  } else {
    const target = unitAt(state, tx, ty);
    if (!target) return false;
    log(state, `✨ ${unit.name} uses ${skill.name} on ${target.name}!`);
    attack(state, unit, target, { dmg: skill.dmg, pierce: skill.pierce, guaranteed: skill.id === 'bash' });
    if (skill.push && target.hp > 0) {
      const dx = Math.sign(target.x - unit.x), dy = Math.sign(target.y - unit.y);
      for (let i = 0; i < skill.push; i++) {
        const nx = target.x + dx, ny = target.y + dy;
        if (!inBounds(nx, ny) || tileAt(state, nx, ny).blocked || unitAt(state, nx, ny)) break;
        target.x = nx; target.y = ny;
      }
      log(state, `${target.name} is shoved back!`);
    }
  }
  checkEnd(state);
  return true;
}

export function useFlask(state, unit) {
  if (state.flasks <= 0 || unit.hp >= unit.maxHp) return false;
  state.flasks--;
  const healed = Math.min(10, unit.maxHp - unit.hp);
  unit.hp += healed;
  unit.acted = true;
  float(state, unit, '+' + healed, 'good');
  log(state, `🧴 ${unit.name} drinks an oil flask, +${healed} HP.`);
  return true;
}

export function checkEnd(state) {
  if (state.phase !== 'player' && state.phase !== 'enemy') return;
  if (heroes(state).length === 0) { state.phase = 'defeat'; log(state, 'The lamps go dark…'); }
  else if (foes(state).length === 0) {
    state.phase = state.mapIndex >= MAPS.length - 1 ? 'victory' : 'mapclear';
    log(state, state.phase === 'victory' ? '🏆 The tower is relit!' : '✅ Map cleared!');
  }
}

export function startPlayerTurn(state) {
  state.round++;
  state.phase = 'player';
  for (const u of heroes(state)) {
    u.moved = false; u.acted = false;
    if (u.cooldown > 0) u.cooldown--;
    if (u.kind === 'teek') u.mood = 'idle';
    const heal = tileAt(state, u.x, u.y).heal;
    if (heal && u.hp < u.maxHp) {
      u.hp = Math.min(u.maxHp, u.hp + heal);
      float(state, u, '+' + heal, 'good');
      log(state, `🏮 ${u.name} rests by a lamp, +${heal} HP.`);
    }
  }
  log(state, `— Round ${state.round}: your turn —`);
}

// Enemy AI: one foe acts. Returns true while foes remain to act.
export function enemyAct(state, foe) {
  if (foe.hp <= 0) return;
  const targets = heroes(state);
  if (!targets.length) return;
  const nearest = targets.reduce((a, b) => (dist(foe, a) <= dist(foe, b) ? a : b));
  let inRange = targetsInRange(state, foe);
  if (!inRange.length) {
    // Move to the reachable tile closest to the nearest hero.
    const range = moveRange(state, foe);
    let bestTile = null, bestScore = Infinity;
    for (const key of range.keys()) {
      const [x, y] = key.split(',').map(Number);
      const d = Math.abs(x - nearest.x) + Math.abs(y - nearest.y);
      const coverBonus = tileAt(state, x, y).cover > 0 ? 0.4 : 0;
      if (d - coverBonus < bestScore) { bestScore = d - coverBonus; bestTile = { x, y }; }
    }
    if (bestTile && (bestTile.x !== foe.x || bestTile.y !== foe.y)) {
      foe.x = bestTile.x; foe.y = bestTile.y;
      state.events.push({ type: 'move', id: foe.id });
    }
    inRange = targetsInRange(state, foe);
  }
  if (inRange.length && state.phase === 'enemy') {
    // Prefer the weakest reachable hero; ranged foes keep their distance.
    const target = inRange.reduce((a, b) => (a.hp <= b.hp ? a : b));
    attack(state, foe, target);
  }
}
