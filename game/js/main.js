// Lantern Tactics main: input (tap-first), turn flow, banners, shot scenes.
import { MAPS } from './data.js';
import {
  newGame, loadMap, unitAt, tileAt, heroes, foes, moveRange, targetsInRange,
  hitChance, attack, useSkill, useFlask, enemyAct, startPlayerTurn, checkEnd,
} from './engine.js';
import { render, showPreview, showBanner, titleBanner, floatText, flashUnit } from './render.js';
import { playCue, setSound, soundOn } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || (Date.now() % 100000) + 1;
const state = newGame(seed);
const ui = { selectedId: null, mode: 'idle', moveTiles: null, attackTiles: null, skillTiles: null };
const el = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));

function selected() { return state.units.find(u => u.id === ui.selectedId && u.hp > 0) || null; }

function refreshHints() {
  const u = selected();
  ui.moveTiles = null; ui.attackTiles = null; ui.skillTiles = null;
  if (!u || state.phase !== 'player') return;
  if (ui.mode === 'skill' && u.skill && u.cooldown === 0 && !u.acted) {
    ui.skillTiles = new Set();
    if (u.skill.aoe) {
      for (let y = 0; y < 10; y++) for (let x = 0; x < 8; x++) {
        if (Math.abs(x - u.x) + Math.abs(y - u.y) <= u.skill.range && !tileAt(state, x, y).blocked) {
          ui.skillTiles.add(x + ',' + y);
        }
      }
    } else {
      for (const t of targetsInRange(state, u, [1, u.skill.range])) ui.skillTiles.add(t.x + ',' + t.y);
    }
    return;
  }
  if (!u.moved) ui.moveTiles = new Set(moveRange(state, u).keys());
  if (!u.acted) {
    ui.attackTiles = new Set(targetsInRange(state, u).map(t => t.x + ',' + t.y));
  }
}

function draw() {
  refreshHints();
  render(state, ui);
  updateButtons();
  drainEvents();
}

function drainEvents() {
  for (const ev of state.events.splice(0)) {
    if (ev.type === 'float') floatText(ev.x, ev.y, ev.text, ev.cls);
    if (ev.type === 'hurt') { flashUnit(ev.id); playCue('hurt'); }
    if (ev.type === 'strike') playCue('strike');
    if (ev.type === 'flare') playCue('flare');
    if (ev.type === 'down') playCue('down');
    if (ev.type === 'move') playCue('move');
  }
}

function updateButtons() {
  const u = selected();
  const player = state.phase === 'player';
  el('btn-skill').disabled = !(player && u && u.skill && u.cooldown === 0 && !u.acted);
  el('btn-skill').textContent = u && u.skill ? `✨ ${u.skill.name}` : '✨ Skill';
  el('btn-skill').classList.toggle('armed', ui.mode === 'skill');
  el('btn-item').disabled = !(player && u && !u.acted && state.flasks > 0 && u.hp < u.maxHp);
  el('btn-wait').disabled = !(player && u);
  el('btn-end').disabled = !player;
  el('hint').textContent = state.phase === 'enemy' ? 'Enemy phase — watch their moves…'
    : ui.mode === 'skill' ? 'Tap a gold tile to use the skill. Tap Skill again to cancel.'
    : u ? `${u.name}: blue = move, red = attack. ${u.skill ? u.skill.desc : ''}`
    : 'Tap a unit, tap a blue tile to move, tap a red enemy to attack.';
}

function deselect() { ui.selectedId = null; ui.mode = 'idle'; showPreview(null); }

function select(unit) {
  ui.selectedId = unit.id;
  ui.mode = 'idle';
  showPreview(null);
  playCue('select');
  draw();
}

function afterAction(unit) {
  if (unit && unit.moved && unit.acted) deselect();
  draw();
  maybeEndBanner();
}

function maybeEndBanner() {
  if (state.phase === 'mapclear') {
    playCue('win');
    showBanner(`<h2>✅ Map cleared!</h2>
      <p>${MAPS[state.mapIndex].name} is relit. Score ${state.score}.</p>
      <p>The squad catches its breath (+half HP, +1 oil flask).</p>
      <p class="big">👆 Tap for ${MAPS[state.mapIndex + 1].name.split('·')[1].trim()}</p>`);
  } else if (state.phase === 'victory') {
    playCue('win');
    const teek = state.units.find(u => u.kind === 'teek');
    if (teek) teek.mood = 'win';
    draw();
    showBanner(`<h2>🏆 The tower is relit!</h2>
      <p>The Bell Warden falls silent and every lamp on the stair burns again.</p>
      <p class="big">Final score ${state.score}</p>
      <p>👆 Tap to play again</p>`);
  } else if (state.phase === 'defeat') {
    playCue('lose');
    showBanner(`<h2>🌑 The lamps go dark…</h2>
      <p>The squad is washed back down the stair on ${MAPS[state.mapIndex].name}.</p>
      <p class="big">Score ${state.score}</p>
      <p>👆 Tap to try again</p>`);
  }
}

function startRun() {
  state.score = 0;
  state.flasks = 2;
  state.log = [];
  loadMap(state, 0);
  state.log.push(MAPS[0].intro);
  deselect();
  showBanner(null);
  draw();
}

function nextMap() {
  const keepHp = {};
  for (const u of heroes(state)) keepHp[u.kind] = Math.min(u.maxHp, u.hp + Math.ceil(u.maxHp / 2));
  state.flasks += 1;
  loadMap(state, state.mapIndex + 1, keepHp);
  state.log.push(MAPS[state.mapIndex].intro);
  deselect();
  showBanner(null);
  draw();
}

async function enemyPhase() {
  if (state.phase !== 'player') return;
  deselect();
  state.phase = 'enemy';
  state.log.push('— Enemy turn —');
  playCue('turn');
  draw();
  await sleep(550);
  for (const foe of [...foes(state)]) {
    if (state.phase !== 'enemy') break;
    enemyAct(state, foe);
    draw();
    await sleep(650);
  }
  if (state.phase === 'enemy') {
    startPlayerTurn(state);
    playCue('turn');
    draw();
  } else {
    draw();
    maybeEndBanner();
  }
}

function onTileTap(x, y) {
  if (state.phase !== 'player') return;
  const unit = unitAt(state, x, y);
  const sel = selected();
  const key = x + ',' + y;

  if (ui.mode === 'skill' && sel && ui.skillTiles && ui.skillTiles.has(key)) {
    ui.mode = 'idle';
    useSkill(state, sel, x, y);
    afterAction(sel);
    return;
  }
  if (unit && unit.side === 'hero') {
    if (!(unit.moved && unit.acted)) select(unit);
    else { ui.selectedId = unit.id; draw(); }
    return;
  }
  if (!sel) return;
  if (unit && unit.side === 'foe' && ui.attackTiles && ui.attackTiles.has(key) && !sel.acted) {
    const chance = hitChance(state, sel, unit);
    const cover = tileAt(state, unit.x, unit.y).cover;
    const canCounter = Math.abs(sel.x - unit.x) + Math.abs(sel.y - unit.y) >= unit.range[0]
      && Math.abs(sel.x - unit.x) + Math.abs(sel.y - unit.y) <= unit.range[1];
    showPreview(
      `<b>${sel.name} → ${unit.name}</b> (HP ${unit.hp}/${unit.maxHp})<br>
       ${sel.atk} damage · ${chance}% to hit${cover ? ` (reeds cover −${cover}%)` : ''}` +
      (canCounter ? `<br>⚠ Counterattack: ${Math.max(1, Math.floor(unit.atk / 2))} damage back.` : '<br>No counterattack from that range.'),
      [['⚔ Attack', () => {
        showPreview(null);
        sel.acted = true;
        attack(state, sel, unit);
        afterAction(sel);
      }], ['Cancel', () => { showPreview(null); draw(); }]],
    );
    draw();
    return;
  }
  if (ui.moveTiles && ui.moveTiles.has(key) && !sel.moved) {
    sel.x = x; sel.y = y; sel.moved = true;
    playCue('move');
    showPreview(null);
    afterAction(sel);
  }
}

el('board').addEventListener('pointerdown', event => {
  const tile = event.target.closest('.tile');
  if (tile) onTileTap(Number(tile.dataset.x), Number(tile.dataset.y));
});

el('banner').addEventListener('pointerdown', () => {
  if (state.phase === 'title' || state.phase === 'victory' || state.phase === 'defeat') startRun();
  else if (state.phase === 'mapclear') nextMap();
});

el('btn-skill').addEventListener('click', () => {
  ui.mode = ui.mode === 'skill' ? 'idle' : 'skill';
  showPreview(null);
  draw();
});
el('btn-item').addEventListener('click', () => {
  const u = selected();
  if (u && useFlask(state, u)) { playCue('heal'); afterAction(u); }
});
el('btn-wait').addEventListener('click', () => {
  const u = selected();
  if (u) { u.moved = true; u.acted = true; deselect(); draw(); }
});
el('btn-end').addEventListener('click', enemyPhase);
el('btn-sound').addEventListener('click', event => {
  setSound(!soundOn());
  event.currentTarget.textContent = soundOn() ? '🔊' : '🔇';
});

window.addEventListener('keydown', event => {
  if (event.code === 'KeyE' || event.code === 'Enter') {
    if (state.phase === 'player') enemyPhase();
    else el('banner').dispatchEvent(new Event('pointerdown'));
  } else if (event.code === 'Escape') { deselect(); draw(); }
  else if (event.code === 'Tab') {
    event.preventDefault();
    const ready = heroes(state).filter(u => !(u.moved && u.acted));
    if (ready.length) {
      const i = ready.findIndex(u => u.id === ui.selectedId);
      select(ready[(i + 1) % ready.length]);
    }
  }
});

// --- Screenshot scenes (?shot=cover|battle|skill|victory) ---
function shotScene(name) {
  loadMap(state, name === 'skill' || name === 'victory' ? 2 : 0);
  state.log.push(MAPS[state.mapIndex].intro);
  if (name === 'cover') {
    state.phase = 'title';
    draw();
    showBanner(titleBanner());
  } else if (name === 'battle') {
    // Mid-battle: squad advanced, Teek selected with move + attack hints.
    const [teek, pip, bram] = heroes(state);
    teek.x = 3; teek.y = 6; pip.x = 2; pip.y = 7; bram.x = 5; bram.y = 6;
    const imp = foes(state).find(u => u.kind === 'imp');
    imp.x = 3; imp.y = 4;
    state.round = 2;
    state.log.push('Teek hits Silt Imp for 6 (6/12).', '— Round 2: your turn —');
    ui.selectedId = teek.id;
    draw();
  } else if (name === 'skill') {
    const [teek, pip, bram] = heroes(state);
    teek.x = 4; teek.y = 5; pip.x = 2; pip.y = 7; bram.x = 6; bram.y = 6;
    const warden = foes(state).find(u => u.kind === 'warden');
    warden.x = 4; warden.y = 3; warden.hp = 29;
    state.round = 3;
    state.score = 850;
    state.log.push('The Bell Warden tolls…', '— Round 3: your turn —');
    ui.selectedId = teek.id;
    ui.mode = 'skill';
    draw();
  } else if (name === 'victory') {
    for (const f of foes(state)) f.hp = 0;
    state.score = 1750;
    state.phase = 'player';
    checkEnd(state);
    draw();
    maybeEndBanner();
  }
}

const shot = params.get('shot');
if (shot) {
  shotScene(shot);
} else {
  loadMap(state, 0);
  state.phase = 'title';
  draw();
  showBanner(titleBanner());
}
