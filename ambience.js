'use strict';

const particleLayer = document.getElementById('particles');

// Sparse paper-like flecks connect the printed-poster chapters without covering photos.
for (let index = 0; index < 18; index++) {
  const particle = document.createElement('i');
  particle.style.setProperty('--px', `${Math.random() * 100}%`);
  particle.style.setProperty('--py', `${Math.random() * 100}%`);
  particle.style.setProperty('--duration', `${12 + Math.random() * 10}s`);
  particle.style.setProperty('--delay', `${-Math.random() * 20}s`);
  particle.style.setProperty('--drift', `${Math.random() * 90 - 45}px`);
  particleLayer.append(particle);
}
document.addEventListener('visibilitychange', () => {
  particleLayer.classList.toggle('is-paused', document.hidden);
});

const audio = document.getElementById('soundtrack');
const musicPlay = document.getElementById('music-play');
const musicStatus = document.getElementById('music-status');
const musicOpen = document.getElementById('music-open');
const musicFile = document.getElementById('music-file');
let localAudioURL = null;
let audioTitle = 'Kita ke Sana';
let waitingForMusic = false;
// One persistent soundtrack; it is never paused by a sound effect or video.
const musicVolume = document.getElementById('music-volume');
const effectsVolume = document.getElementById('effects-volume');
let requestedMusicVolume = Number(musicVolume.value) / 100;
let requestedEffectsVolume = Number(effectsVolume.value) / 100;
const foregroundMedia = new Map();
let pulseTimer = null;
let pulseActive = false;
let fadeFrame = 0;
let musicContext = null;
let musicGain = null;
audio.volume = requestedMusicVolume;

function unlockMusicMixer() {
  // Web Audio gain also handles mobile browsers that ignore element.volume.
  // Keep native playback when opened directly from disk.
  if (location.protocol !== 'file:' && !musicContext) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (Context) {
      try {
        musicContext = new Context();
        const source = musicContext.createMediaElementSource(audio);
        musicGain = musicContext.createGain();
        musicGain.gain.value = requestedMusicVolume;
        source.connect(musicGain).connect(musicContext.destination);
        audio.volume = 1;
      } catch { musicGain = null; }
    }
  }
  if (musicContext?.state === 'suspended') musicContext.resume().catch(() => {});
}

function refreshMusicMix() {
  const videoPlaying = requestedEffectsVolume > 0 && [...foregroundMedia.values()].some(item => item.active && item.video);
  const effectsPlaying = requestedEffectsVolume > 0 && (pulseActive || [...foregroundMedia.values()].some(item => item.active));
  const duck = videoPlaying ? 0.12 : effectsPlaying ? 0.35 : 1;
  const target = requestedMusicVolume * duck;
  if (musicGain) {
    const param = musicGain.gain;
    const now = musicContext.currentTime;
    param.cancelScheduledValues(now);
    param.setTargetAtTime(target, now, target < param.value ? 0.035 : 0.15);
    return;
  }
  cancelAnimationFrame(fadeFrame);
  const start = audio.volume;
  const duration = target < start ? 100 : 450;
  const began = performance.now();
  if (document.hidden) { audio.volume = target; return; }
  function step(now) {
    const progress = Math.min(1, (now - began) / duration);
    audio.volume = start + (target - start) * progress;
    if (progress < 1) fadeFrame = requestAnimationFrame(step);
  }
  fadeFrame = requestAnimationFrame(step);
}

function trackMedia(media, base, video = false) {
  let item = foregroundMedia.get(media);
  if (!item) {
    item = { active: !media.paused && !media.ended, base, video };
    foregroundMedia.set(media, item);
    media.addEventListener('play', () => { item.active = true; refreshMusicMix(); });
    for (const event of ['pause', 'ended', 'error', 'emptied']) {
      media.addEventListener(event, () => { item.active = false; refreshMusicMix(); });
    }
  }
  item.base = base;
  media.volume = Math.min(1, base * requestedEffectsVolume);
  refreshMusicMix();
}

window.krisAudioMixer = {
  trackMedia,
  effectLevel: () => requestedEffectsVolume,
  pulse(ms = 1400) {
    if (!requestedEffectsVolume) return;
    pulseActive = true;
    clearTimeout(pulseTimer);
    refreshMusicMix();
    pulseTimer = setTimeout(() => { pulseActive = false; refreshMusicMix(); }, ms);
  }
};
document.addEventListener('visibilitychange', refreshMusicMix);
effectsVolume.addEventListener('input', () => {
  requestedEffectsVolume = Number(effectsVolume.value) / 100;
  for (const [media, item] of foregroundMedia) media.volume = item.base * requestedEffectsVolume;
  refreshMusicMix();
});

function updateMusicControls() {
  musicPlay.textContent = audio.paused ? 'Putar musik' : 'Jeda musik';
  musicOpen.textContent = audio.paused ? 'Musik' : 'Musik: diputar';
}
musicOpen.addEventListener('click', () => document.getElementById('music-dialog').showModal());
audio.addEventListener('play', updateMusicControls);
audio.addEventListener('pause', updateMusicControls);
audio.addEventListener('error', () => {
  musicStatus.textContent = 'Lagunya belum tersedia atau formatnya belum bisa diputar. Pilih file lagu dari perangkat ini dulu, ya.';
  waitingForMusic = false;
  musicPlay.disabled = false;
  updateMusicControls();
});
let userTookMusicControl = false;
let gestureRetryAttempted = false;
let playRequestId = 0;

async function startMusic({ gesture = false } = {}) {
  if (!audio.paused && !waitingForMusic) return;
  if (waitingForMusic && !gesture) return;

  // Attempt native audible autoplay first. Do not connect a suspended
  // AudioContext on page load: that could make successful autoplay silent.
  if (gesture) unlockMusicMixer();
  refreshMusicMix();
  if (!audio.getAttribute('src')) audio.src = 'assets/music/kita-ke-sana.mp3';
  const requestId = ++playRequestId;
  waitingForMusic = true;
  musicPlay.disabled = true;
  musicStatus.textContent = 'Bentar, musiknya lagi disiapin…';
  try {
    await audio.play();
    if (requestId !== playRequestId) return;
    musicStatus.textContent = audioTitle + ' lagi diputar. Volumenya bisa diatur di bawah.';
  } catch (error) {
    if (requestId !== playRequestId) return;
    musicStatus.textContent = error?.name === 'NotAllowedError'
      ? 'Browser belum mengizinkan autoplay. Sentuh halaman atau tekan Putar musik.'
      : 'Musiknya belum bisa diputar. Tekan Putar musik untuk mencoba lagi.';
  } finally {
    if (requestId === playRequestId) {
      waitingForMusic = false;
      musicPlay.disabled = false;
      updateMusicControls();
    }
  }
}

musicPlay.addEventListener('click', () => {
  userTookMusicControl = true;
  if (!audio.paused) audio.pause();
  else startMusic({ gesture: true });
});

function retryAutoplayOnGesture(event) {
  if (!event.isTrusted || userTookMusicControl || gestureRetryAttempted) return;
  if (event.target?.closest?.('#music-play, #music-file, input, label')) return;
  if (event.type === 'keydown' && (event.repeat || ['Alt', 'Control', 'Meta', 'Shift', 'Escape'].includes(event.key))) return;
  gestureRetryAttempted = true;
  if (audio.paused || waitingForMusic) startMusic({ gesture: true });
}
document.addEventListener('click', retryAutoplayOnGesture, true);
document.addEventListener('keydown', retryAutoplayOnGesture, true);

// If the browser allows sound immediately, no user gesture is needed.
startMusic();

document.getElementById('music-restart').addEventListener('click', () => {
  if (!audio.getAttribute('src') || audio.error) {
    musicStatus.textContent = 'Pilih atau putar lagunya dulu, ya.';
    return;
  }
  audio.currentTime = 0;
  musicStatus.textContent = 'Balik ke awal lagu.';
});
document.getElementById('music-volume').addEventListener('input', event => {
  requestedMusicVolume = Number(event.target.value) / 100;
  refreshMusicMix();
});
musicFile.addEventListener('change', () => {
  const file = musicFile.files?.[0];
  if (!file) return;
  if (file.type && !file.type.startsWith('audio/')) {
    musicStatus.textContent = 'Pilih file audio seperti MP3 atau M4A, ya.';
    return;
  }
  userTookMusicControl = true;
  ++playRequestId;
  waitingForMusic = false;
  musicPlay.disabled = false;
  audio.pause();
  if (localAudioURL) URL.revokeObjectURL(localAudioURL);
  localAudioURL = URL.createObjectURL(file);
  audio.src = localAudioURL;
  audioTitle = file.name.replace(/\.[^.]+$/, '');
  document.getElementById('music-title').textContent = audioTitle;
  musicStatus.textContent = 'Lagunya siap. Tekan putar kalau udah siap baca.';
  updateMusicControls();
});
window.addEventListener('pagehide', () => {if (localAudioURL) URL.revokeObjectURL(localAudioURL);});
