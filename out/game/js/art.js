// Hand-drawn inline SVG unit art — no image files, no network.
// The leader is Teek the lamplighter frog in his set outfit: round yellow
// face, big round green eyes with black pupils set in the face, a thin
// smile, brown newsboy cap, white shirt, grey buttoned waistcoat and a
// long brown herringbone overcoat. Never a green face, never stalk eyes.

// Teek, the lantern frog leader (bust view, fits one grid tile).
export function frogSVG(mood = 'idle') {
  const mouth = mood === 'hurt' ? 'M42 62 q8 -6 16 0'
    : mood === 'win' ? 'M40 59 q10 9 20 0' : 'M42 60 q8 5 16 0';
  return `<svg viewBox="0 0 100 100" aria-label="Teek the lamplighter frog">
  <path d="M22 100 q-4 -26 8 -36 l40 0 q12 10 8 36z" fill="#5d4630"/>
  <path d="M34 66 l16 12 l16 -12 l-4 34 l-24 0z" fill="#6b7076"/>
  <path d="M43 66 l7 8 l7 -8 l-2 12 l-10 0z" fill="#ffffff"/>
  <circle cx="50" cy="86" r="2.2" fill="#2e3236"/><circle cx="50" cy="94" r="2.2" fill="#2e3236"/>
  <ellipse cx="50" cy="44" rx="27" ry="26" fill="#ffd83d"/>
  <circle cx="39" cy="42" r="8.6" fill="#1f9d4d"/><circle cx="61" cy="42" r="8.6" fill="#1f9d4d"/>
  <circle cx="39" cy="42" r="4.1" fill="#101410"/><circle cx="61" cy="42" r="4.1" fill="#101410"/>
  <circle cx="41.5" cy="39" r="1.5" fill="#ffffff"/><circle cx="63.5" cy="39" r="1.5" fill="#ffffff"/>
  <path d="${mouth}" stroke="#8a6d1a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M23 30 q27 -22 54 0 l-3 7 q-24 -13 -48 0z" fill="#5d4630"/>
  <path d="M30 23 q20 -14 40 0 l0 6 q-20 -10 -40 0z" fill="#6d543a"/>
  <rect x="68" y="27" width="20" height="5" rx="2.5" fill="#4c3823" transform="rotate(5 68 27)"/>
  <circle cx="50" cy="13" r="3" fill="#4c3823"/>
  <g>
    <rect x="80" y="70" width="15" height="19" rx="3" fill="#2b2b26" stroke="#c98a2e" stroke-width="2"/>
    <circle cx="87.5" cy="79.5" r="4.6" fill="#ffd97a"/>
    <path d="M83 70 q4.5 -6 9 0" stroke="#3a2c1c" stroke-width="2.4" fill="none"/>
  </g>
</svg>`;
}

// Pip, a sparrow scout with a reed bow (ranged ally).
export function sparrowSVG() {
  return `<svg viewBox="0 0 100 100" aria-label="Pip the sparrow scout">
  <ellipse cx="48" cy="62" rx="24" ry="27" fill="#a9713f"/>
  <ellipse cx="48" cy="70" rx="15" ry="18" fill="#f3e2c2"/>
  <circle cx="48" cy="34" r="19" fill="#b97f47"/>
  <path d="M34 22 q14 -13 28 0 q-14 -6 -28 0z" fill="#7a4a21"/>
  <circle cx="41" cy="34" r="3.4" fill="#14100a"/><circle cx="55" cy="34" r="3.4" fill="#14100a"/>
  <path d="M44 41 l4 6 l4 -6z" fill="#e89b3c"/>
  <path d="M27 58 q-13 8 -11 24 q11 -2 16 -14z" fill="#8a5a30"/>
  <path d="M74 30 q16 22 0 44" stroke="#6d4c2f" stroke-width="4" fill="none" stroke-linecap="round"/>
  <line x1="74" y1="30" x2="74" y2="74" stroke="#e8dcc0" stroke-width="1.8"/>
  <line x1="58" y1="52" x2="80" y2="52" stroke="#c9a24a" stroke-width="3"/>
  <path d="M80 52 l-7 -4 l0 8z" fill="#d8d8d8"/>
  <path d="M40 90 l0 7 M56 90 l0 7" stroke="#e89b3c" stroke-width="3.4" stroke-linecap="round"/>
</svg>`;
}

// Bram, a tortoise shield-bearer (melee tank ally).
export function tortoiseSVG() {
  return `<svg viewBox="0 0 100 100" aria-label="Bram the tortoise shield-bearer">
  <ellipse cx="46" cy="64" rx="30" ry="27" fill="#4d6b3a"/>
  <ellipse cx="46" cy="60" rx="23" ry="20" fill="#6d8a4e"/>
  <path d="M30 48 l32 0 M26 64 l40 0 M38 42 l0 38 M54 42 l0 38" stroke="#42592f" stroke-width="3"/>
  <circle cx="78" cy="46" r="13" fill="#8aa864"/>
  <circle cx="82" cy="43" r="2.8" fill="#141a10"/>
  <path d="M84 52 q5 2 8 -1" stroke="#42592f" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  <path d="M14 44 q-9 22 2 40 l13 0 q-7 -20 -3 -40z" fill="#8a8f94" stroke="#c9a24a" stroke-width="2.4"/>
  <circle cx="19" cy="64" r="4.4" fill="#c9a24a"/>
  <ellipse cx="34" cy="93" rx="9" ry="5" fill="#8aa864"/><ellipse cx="60" cy="93" rx="9" ry="5" fill="#8aa864"/>
</svg>`;
}

const ENEMY_ART = {
  // Silt imp: a muddy melee skitterer.
  imp: `<svg viewBox="0 0 100 100" aria-label="Silt imp">
    <path d="M50 92 q-26 -4 -24 -34 q2 -26 24 -28 q22 2 24 28 q2 30 -24 34z" fill="#5d7d43"/>
    <path d="M32 34 q-12 -16 -22 -18 M68 34 q12 -16 22 -18" stroke="#4a6634" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="40" cy="52" r="5" fill="#12211a"/><circle cx="60" cy="52" r="5" fill="#12211a"/>
    <path d="M38 70 q12 8 24 0" stroke="#12211a" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <path d="M44 74 l3 7 l3 -7 M54 74 l3 7 l3 -7" fill="#e8e4d2"/>
  </svg>`,
  // Gloom moth: a ranged flutterer with lamp-dust wings.
  moth: `<svg viewBox="0 0 100 100" aria-label="Gloom moth">
    <ellipse cx="24" cy="44" rx="23" ry="14" fill="#8a7ab8" opacity=".85" transform="rotate(-26 24 44)"/>
    <ellipse cx="76" cy="44" rx="23" ry="14" fill="#8a7ab8" opacity=".85" transform="rotate(26 76 44)"/>
    <ellipse cx="50" cy="60" rx="14" ry="27" fill="#5d4a7a"/>
    <circle cx="50" cy="34" r="13" fill="#6d5890"/>
    <circle cx="45" cy="33" r="3.4" fill="#ffd97a"/><circle cx="55" cy="33" r="3.4" fill="#ffd97a"/>
    <path d="M42 23 q-6 -13 -16 -16 M58 23 q6 -13 16 -16" stroke="#5d4a7a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M40 62 q10 6 20 0 M40 74 q10 6 20 0" stroke="#46365e" stroke-width="3.4" fill="none"/>
  </svg>`,
  // Mire brute: a slow wall of muscle.
  brute: `<svg viewBox="0 0 100 100" aria-label="Mire brute">
    <path d="M22 96 q-7 -48 12 -64 q16 -11 32 0 q19 16 12 64z" fill="#6b7a4a"/>
    <circle cx="50" cy="34" r="16" fill="#7d8c58"/>
    <circle cx="44" cy="34" r="3.2" fill="#1d2410"/><circle cx="56" cy="34" r="3.2" fill="#1d2410"/>
    <path d="M40 47 h20" stroke="#1d2410" stroke-width="4" stroke-linecap="round"/>
    <path d="M42 51 l3 6 l3 -6 M54 51 l3 6 l3 -6" fill="#e8e4d2"/>
    <path d="M20 50 q-16 18 -11 40 M80 50 q16 18 11 40" stroke="#6b7a4a" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M34 66 q16 8 32 0" stroke="#55653a" stroke-width="4" fill="none"/>
  </svg>`,
  // The Bell Warden: boss of the drowned bell tower.
  warden: `<svg viewBox="0 0 100 100" aria-label="The Bell Warden">
    <path d="M50 4 q27 9 25 44 l10 52 l-70 0 l10 -52 q-2 -35 25 -44z" fill="#33302e"/>
    <path d="M38 12 q12 -7 24 0 l4 12 q-16 -7 -32 0z" fill="#c9a24a"/>
    <circle cx="50" cy="40" r="17" fill="#cfc4b4"/>
    <circle cx="43" cy="40" r="3.6" fill="#ff5a3c"/><circle cx="57" cy="40" r="3.6" fill="#ff5a3c"/>
    <path d="M40 54 q10 6 20 0" stroke="#241d16" stroke-width="3.2" fill="none"/>
    <path d="M80 42 q20 8 17 34 l-21 0 q-2 -22 4 -34z" fill="#4a4238" stroke="#8a7a5c" stroke-width="2.6"/>
    <circle cx="50" cy="78" r="9" fill="#3a3a36" stroke="#c9a24a" stroke-width="2.6"/>
    <circle cx="50" cy="78" r="3.4" fill="#ff8a5c"/>
  </svg>`,
};

export function unitSVG(unit) {
  if (unit.kind === 'teek') return frogSVG(unit.mood || 'idle');
  if (unit.kind === 'pip') return sparrowSVG();
  if (unit.kind === 'bram') return tortoiseSVG();
  return ENEMY_ART[unit.kind] || ENEMY_ART.imp;
}
