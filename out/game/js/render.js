// Lantern Tactics renderer: board tiles, units, highlights, HUD and banners.
import { COLS, ROWS, MAPS } from './data.js';
import { tileAt, unitAt, heroes, foes } from './engine.js';
import { unitSVG, frogSVG } from './art.js';

const el = id => document.getElementById(id);

export function render(state, ui) {
  const board = el('board');
  board.innerHTML = '';
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const tile = document.createElement('div');
      const t = tileAt(state, x, y);
      tile.className = 'tile ' + t.cls;
      tile.dataset.x = x; tile.dataset.y = y;
      tile.setAttribute('role', 'gridcell');
      const key = x + ',' + y;
      if (ui.moveTiles && ui.moveTiles.has(key)) tile.classList.add('move-hint');
      if (ui.attackTiles && ui.attackTiles.has(key)) tile.classList.add('attack-hint');
      if (ui.skillTiles && ui.skillTiles.has(key)) tile.classList.add('skill-hint');
      const unit = unitAt(state, x, y);
      if (unit) {
        if (ui.selectedId === unit.id) tile.classList.add('selected');
        const done = unit.side === 'hero' && unit.moved && unit.acted;
        const div = document.createElement('div');
        div.className = 'unit' + (done ? ' done' : '');
        div.dataset.unitId = unit.id;
        div.innerHTML = unitSVG(unit);
        tile.appendChild(div);
        const bar = document.createElement('div');
        bar.className = 'hpbar' + (unit.side === 'foe' ? ' enemy' : '');
        bar.innerHTML = `<i style="width:${Math.round(unit.hp / unit.maxHp * 100)}%"></i>`;
        tile.appendChild(bar);
        const num = document.createElement('div');
        num.className = 'hpnum';
        num.textContent = unit.hp;
        tile.appendChild(num);
      }
      board.appendChild(tile);
    }
  }
  renderHud(state, ui);
}

function renderHud(state, ui) {
  el('map-name').textContent = MAPS[state.mapIndex].name + ` · Score ${state.score}`;
  const phase = el('phase-label');
  phase.textContent = state.phase === 'enemy' ? 'Enemy turn'
    : state.phase === 'player' ? 'Your turn'
    : state.phase === 'title' ? 'The Sunken Watch' : 'Battle over';
  phase.className = state.phase === 'enemy' ? 'enemy' : '';
  el('round-label').textContent = `Round ${state.round} · Foes left ${foes(state).length}`;
  el('btn-item').textContent = `🧴 Oil flask ×${state.flasks}`;

  const sel = state.units.find(u => u.id === ui.selectedId && u.hp > 0);
  const card = el('unit-card');
  if (sel) {
    const skill = sel.skill
      ? ` · ✨ ${sel.skill.name}${sel.cooldown > 0 ? ` (ready in ${sel.cooldown})` : ' ready'}`
      : '';
    card.innerHTML = `<b>${sel.name}</b> ${sel.title || ''}<br>
      <span class="sub">HP ${sel.hp}/${sel.maxHp} · Move ${sel.move} · Atk ${sel.atk} · Range ${sel.range[0]}–${sel.range[1]}${skill}</span>`;
  } else if (state.phase === 'player') {
    const ready = heroes(state).filter(u => !(u.moved && u.acted)).length;
    card.innerHTML = `<b>Your move</b><br><span class="sub">${ready} unit${ready === 1 ? '' : 's'} can still act. Reeds 🌿 give cover, lamps 🏮 heal.</span>`;
  } else {
    card.innerHTML = `<b>${state.phase === 'enemy' ? 'Enemy phase…' : 'Lantern Tactics'}</b>`;
  }

  const log = el('log');
  log.innerHTML = state.log.slice(-6).map(line => `<div>${line}</div>`).join('');
  log.scrollTop = log.scrollHeight;

  const endBtn = el('btn-end');
  const allDone = heroes(state).every(u => u.moved && u.acted);
  endBtn.classList.toggle('pulse', state.phase === 'player' && allDone && heroes(state).length > 0);
}

export function showPreview(html, buttons) {
  const box = el('preview');
  if (!html) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = html + '<div class="row"></div>';
  const row = box.querySelector('.row');
  for (const [label, fn] of buttons) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.addEventListener('click', fn);
    row.appendChild(b);
  }
}

export function showBanner(html) {
  const banner = el('banner');
  if (!html) { banner.hidden = true; banner.innerHTML = ''; return; }
  banner.hidden = false;
  banner.innerHTML = `<div class="card">${html}</div>`;
}

export function titleBanner() {
  return `<div class="hero">${frogSVG('win')}</div>
    <h2>Lantern Tactics</h2>
    <p>Teek the lantern frog leads Pip and Bram up the flooded tower.
    Move on the grid, strike from range, use reeds for cover and lamps to heal.
    Clear 3 maps and silence the Bell Warden.</p>
    <p class="big">👆 Tap to start</p>`;
}

export function floatText(x, y, text, cls) {
  const tile = document.querySelector(`.tile[data-x="${x}"][data-y="${y}"]`);
  if (!tile) return;
  const span = document.createElement('span');
  span.className = 'float-num ' + (cls || '');
  span.textContent = text;
  tile.appendChild(span);
  setTimeout(() => span.remove(), 1050);
}

export function flashUnit(id) {
  const div = document.querySelector(`.unit[data-unit-id="${id}"]`);
  if (div) { div.classList.remove('hurt-flash'); void div.offsetWidth; div.classList.add('hurt-flash'); }
}
