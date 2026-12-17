import Assets from './assets.json';

const score = new Audio(Assets.audio.frostboundTheme.url);
score.loop = true;
score.preload = 'auto';

let context;
let ambience;
let ambienceGain;
let muted = false;
let master = 0.72;
let music = 0.62;
const sceneTones = { menu: 74, memory: 58, collection: 82, battle: 46 };

function ensureAmbience() {
  if (context) return true;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return false;
  try {
    context = new AudioContextClass();
    ambience = context.createOscillator();
    ambience.type = 'sine';
    ambience.frequency.value = sceneTones.menu;
    ambienceGain = context.createGain();
    ambienceGain.gain.value = 0.012;
    ambience.connect(ambienceGain);
    ambienceGain.connect(context.destination);
    ambience.start();
    return true;
  } catch (error) {
    context = null;
    ambience = null;
    ambienceGain = null;
    return false;
  }
}

async function unlock() {
  try {
    ensureAmbience();
    if (context?.state === 'suspended') await context.resume();
    if (score.paused) await score.play();
    applyLevels();
  } catch (error) {
    // Playback can wait for the next user gesture in restrictive browsers.
  }
}

function applyLevels() {
  score.volume = muted ? 0 : Math.max(0, Math.min(1, master * music));
  if (ambienceGain && context) {
    ambienceGain.gain.setTargetAtTime(muted ? 0 : 0.012 * master, context.currentTime, 0.4);
  }
}

function setLevels(levels = {}) {
  if (Number.isFinite(levels.master)) master = levels.master;
  if (Number.isFinite(levels.music)) music = levels.music;
  if (typeof levels.muted === 'boolean') muted = levels.muted;
  applyLevels();
  if (!muted && score.paused) unlock();
}

function setScene(name) {
  ensureAmbience();
  const frequency = sceneTones[name] || sceneTones.menu;
  if (context && ambience) {
    if (context.state === 'suspended') context.resume().catch(() => {});
    ambience.frequency.setTargetAtTime(frequency, context.currentTime, 1.2);
  }
  if (!muted && score.paused) score.play().catch(() => {});
  applyLevels();
}

window.RDAudio = { setLevels, setScene, unlock };
document.addEventListener('pointerdown', unlock, { once: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) score.pause();
  else if (!muted) score.play().catch(() => {});
});
