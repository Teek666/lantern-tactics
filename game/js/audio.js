// Tiny WebAudio synth cues — no audio files, works offline.
let ctx = null;
let enabled = true;

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (!enabled) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* audio is optional */ }
}

export function playCue(name) {
  if (name === 'select') tone(660, 0.07, 'triangle', 0.06);
  else if (name === 'move') tone(330, 0.09, 'triangle', 0.07, 120);
  else if (name === 'strike') tone(180, 0.14, 'square', 0.08, -90);
  else if (name === 'hurt') tone(140, 0.16, 'sawtooth', 0.07, -60);
  else if (name === 'flare') { tone(880, 0.22, 'sine', 0.1, 440); tone(1320, 0.3, 'sine', 0.06, 220); }
  else if (name === 'heal') tone(520, 0.2, 'sine', 0.08, 260);
  else if (name === 'down') tone(220, 0.35, 'triangle', 0.1, -140);
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.24, 'triangle', 0.1), i * 130));
  else if (name === 'lose') [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 170));
  else if (name === 'turn') tone(494, 0.1, 'triangle', 0.06);
}
