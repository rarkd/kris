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
audio.volume = 0.25;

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
musicPlay.addEventListener('click', async () => {
  if (waitingForMusic) return;
  if (!audio.paused) {audio.pause(); return;}
  // No request is made before the listener explicitly chooses to play.
  if (!audio.getAttribute('src')) audio.src = 'assets/music/kita-ke-sana.mp3';
  waitingForMusic = true;
  musicPlay.disabled = true;
  musicStatus.textContent = 'Bentar, musiknya lagi disiapin…';
  try {
    await audio.play();
    musicStatus.textContent = `${audioTitle} lagi diputar. Volumenya bisa diatur di bawah.`;
  } catch {
    musicStatus.textContent = 'Musiknya belum bisa diputar. Pilih file lagu di bawah, lalu coba lagi.';
  } finally {
    waitingForMusic = false;
    musicPlay.disabled = false;
    updateMusicControls();
  }
});
document.getElementById('music-restart').addEventListener('click', () => {
  if (!audio.getAttribute('src') || audio.error) {
    musicStatus.textContent = 'Pilih atau putar lagunya dulu, ya.';
    return;
  }
  audio.currentTime = 0;
  musicStatus.textContent = 'Balik ke awal lagu.';
});
document.getElementById('music-volume').addEventListener('input', event => {
  audio.volume = Number(event.target.value) / 100;
});
musicFile.addEventListener('change', () => {
  const file = musicFile.files?.[0];
  if (!file) return;
  if (file.type && !file.type.startsWith('audio/')) {
    musicStatus.textContent = 'Pilih file audio seperti MP3 atau M4A, ya.';
    return;
  }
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
