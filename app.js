'use strict';
const SECRET_VIDEO_URL = 'https://www.youtube.com/watch?v=Pb-HDNUSqrE&t=15155s';
const story = document.querySelector('#story');
const chapters = [...story.querySelectorAll('.chapter')];
const back = document.querySelector('#back');
const forward = document.querySelector('#continue');
const appStatus = document.querySelector('#app-status');
const defaultTitle = document.title;

let current = 0;
let photoIndex = 0;
let loadToken = 0;
let toastTimer = null;
let loaderShown = false;
let loaderRunning = false;
let kuehShown = false;
let showingOriginal = false;
let largeShowingOriginal = false;
let slipTimer = null;
let giftTimer = null;
let height160Dodges = 0;
let heightVerdictShort = 'Belum berani ngaku';
let destroyAttempts = 0;
let zoomTrapArmed = true;

const TOTAL_BAITS = 7;
const baitsTriggered = new Set();

const album = [
  [1, 'Muka nonchalant level maksimal, padahal dalemnya lagi ngantuk.', 'Foto candid berseragam biru.'],
  [35, 'Era sebelum kena Fanum tax. Dikasih kue aja udah W mood.', 'Anak kecil tersenyum di meja di sebelah toples kue.'],
  [40, 'Dari kecil udah mewing streak, siap mogging HRD.', 'Foto masa kecil memakai jas dan dasi.'],
  [36, 'Belum tau artinya cooked. Capek jalan tinggal minta gendong.', 'Balita tersenyum sambil memegang mainan kuning.'],
  [43, 'Untung dulu belum ada istilah minus aura pas foto ini diambil.', 'Foto masa kecil bersama anggota keluarga.'],
  [16, 'The real Sapu Jagat', 'Duduk memakai baju adat, dengan sapu lidi di sebelahnya.'],
  [18, 'Mau balik dari Nemtas malah kena apel. -1000 aura seketika.', 'Duduk di meja sambil memegang kepala.'],
  [22, 'Mode NPC di pojok jendela kelas, pura-pura locked in.', 'Potret duduk di dekat jendela kelas.'],
  [24, 'Minum dulu biar ga putus mewing streak.', 'Candid saat minum dari botol air.'],
  [26, 'Skibidi sleep mode: bantal udah ketemu, kelasnya urusan nanti.', 'Tidur sambil bersandar di bantal oranye.'],
  [28, 'Ekspresi ini kayak pernah gue liat.', 'Duduk memakai kemeja merah muda bermotif.'],
  [32, 'Setup udah kayak pro player, gameplay-nya tetap Ohio.', 'Candid di meja dengan lampu yang terang.'],
  [33, 'Sedang melihat hasil kerja pemerintah.', 'Candid melihat ke dalam bak sampah di luar ruangan.'],
  [13, 'Agak burem, tapi tetep masuk arsip aura.', 'Foto bersama di depan cermin.'],
  [11, 'Nih dikasih satu foto +9999 aura biar ga ngamuk. W fit.', 'Potret memakai setelan jas gelap.'],
  [45, 'Squad locked in. Yang depan paling niat aura farming.', 'Foto bersama di luar ruangan.'],
  [46, 'Era Pramuka sebelum semua masuk unc status.', 'Dua teman berseragam Pramuka.'],
  [47, 'Kamera depan kebuka, langsung mode sigma dadakan.', 'Tiga teman berseragam berfoto di kelas.'],
  [48, 'Pose kompak, dasi aman, zero brainrot (waktu itu).', 'Dua teman berseragam dengan dasi.'],
  [49, 'Satu kelas masuk frame, rare W moment.', 'Foto bersama teman sekolah.'],
  [50, 'Yang lain udah bubar, masih sempet foto. Dedikasi 6-7.', 'Foto bersama di halaman sekolah.'],
  [51, 'Bro’s holding wowo BALLS', 'Foto close-up di ruang gelap memegang bola api di bawah dagu.'],
  [52, 'Toleransi +9999 aura: marbot kehormatan, padahal Kristen. W sigma.', 'Diedit memakai peci hitam, baju koko putih, dan sarung saat merapikan tempat wudhu masjid.'],
  [53, 'Bombastic side-eye pas denger lu bilang "tinggi gue 160".', 'Foto reaksi AI Christian melirik curiga sambil memegang es teh plastik.'],
  [54, 'Reaksi Christian pas liat saldo transferan ultah: Rp 0.', 'Foto reaksi AI Christian kaget melongo sambil memegang kedua sisi kepala.'],
  [55, 'Absolute Cinema. (Pas akhirnya ngaku 150 cm).', 'Foto reaksi AI Christian hitam putih bergaya Absolute Cinema memakai jas.'],
  [56, '“Gapapa kok bro, aman.” (Padahal udah -5000 aura).', 'Foto reaksi AI Christian mengacungkan jempol datar dengan ekspresi pasrah.']
];
const aiVariants = {
  11: ['assets/photo-11-ai.webp', 'assets/photo-11.webp'],
  16: ['assets/photo-16-ai.webp', 'assets/photo-16.webp'],
  26: ['assets/photo-26-ai.webp', 'assets/photo-26.webp'],
  33: ['assets/photo-33-ai.webp', 'assets/photo-33.webp'],
  51: ['assets/photo-51-ai.webp', 'assets/photo-51.webp'],
  52: ['assets/photo-52.webp', 'assets/photo-52-orig.webp']
};
const aiReactionPhotos = {
  53: 'assets/photo-react-sideeye.webp',
  54: 'assets/photo-react-shock.webp',
  55: 'assets/photo-react-cinema.webp',
  56: 'assets/photo-react-thumbsup.webp'
};
const hasAiVariant = id => Boolean(aiVariants[id]);
const isAiReaction = id => Boolean(aiReactionPhotos[id]);
const memePhotoId = 28;
const photos = [1, 53, 52, 54, 33, 16, memePhotoId, 55, 26, 51, 56, 11].map(id => album.find(photo => photo[0] === id));
const photoSfxMap = {
  1: 'npc',
  53: 'sideeye',
  52: 'mogging',
  54: 'cooked',
  33: 'skull',
  16: 'cook',
  28: 'teto',
  55: 'cinema',
  26: 'grass',
  51: 'fire',
  56: 'cry',
  11: 'rizz'
};
const photoStickerMap = {
  1: 'assets/christian-npc.webp',
  53: 'assets/christian-sideeye.webp',
  52: 'assets/christian-mogging.webp',
  54: 'assets/christian-cooked.webp',
  33: 'assets/christian-skull.webp',
  16: 'assets/christian-cook.webp',
  28: 'assets/christian-67.webp',
  55: 'assets/christian-cinema.webp',
  26: 'assets/christian-grass.webp',
  51: 'assets/christian-fire.webp',
  56: 'assets/christian-cry.webp',
  11: 'assets/christian-rizz.webp'
};
const photoPath = (id, showOriginal = false) => {
  if (aiReactionPhotos[id]) return aiReactionPhotos[id];
  if (aiVariants[id]) return aiVariants[id][showOriginal ? 1 : 0];
  return `assets/photo-${String(id).padStart(2, '0')}.webp`;
};

function showToast(message, duration = 3800) {
  appStatus.textContent = message;
  appStatus.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { appStatus.hidden = true; }, duration);
}

function triggerShake(element) {
  if (!effectsEnabledForStory() || !element) return;
  element.classList.remove('shake-hit');
  void element.offsetWidth;
  element.classList.add('shake-hit');
}

let auraScore = 0;
let auraHudTimer = null;
const auraHud = document.querySelector('#aura-hud');
const auraFloatLayer = document.querySelector('#aura-float-layer');

function addAura(delta) {
  auraScore += delta;
  if (auraHud) {
    auraHud.textContent = `AURA: ${auraScore >= 0 ? '+' : ''}${auraScore}`;
    auraHud.classList.remove('is-up', 'is-down');
    void auraHud.offsetWidth;
    auraHud.classList.add(delta >= 0 ? 'is-up' : 'is-down');
    clearTimeout(auraHudTimer);
    auraHudTimer = setTimeout(() => auraHud.classList.remove('is-up', 'is-down'), 420);
  }
  if (auraFloatLayer && effectsEnabledForStory()) {
    const pill = document.createElement('span');
    pill.className = `aura-delta ${delta >= 0 ? 'pos' : 'neg'}`;
    pill.textContent = `${delta >= 0 ? '+' : ''}${delta} AURA`;
    auraFloatLayer.append(pill);
    setTimeout(() => pill.remove(), 1350);
  }
  renderBaitScore();
}

function recordBait(id) {
  baitsTriggered.add(id);
  if (id === 'tolak-kueh' || id === 'kado-duit') {
    addAura(-500);
    triggerMemePop('fanum');
  } else if (id === 'kejar-160') {
    addAura(-500);
  } else {
    addAura(-1000);
    triggerMemePop('cooked');
  }
  renderBaitScore();
}

function renderBaitScore() {
  const box = document.querySelector('#bait-score');
  if (!box) return;
  const count = baitsTriggered.size;
  let roast = 'Tumben locked in, zero jebakan yang kena. Curiga lu udah tau duluan, no cap.';
  if (count >= 1 && count <= 2) roast = 'Lumayan sigma, tapi tetep aja sempet kena minus aura.';
  else if (count >= 3 && count <= 4) roast = 'Setengah jebakan dimakan semua. Bro mulai cooked, santai jangan emosi.';
  else if (count >= 5) roast = 'Bro is completely cooked (-9999 aura). Gampang banget dikerjain buat unc umur 19.';
  box.innerHTML = `<strong>SKOR KEPANCING: ${count} / ${TOTAL_BAITS} · TOTAL AURA: ${auraScore >= 0 ? '+' : ''}${auraScore}</strong>${roast}`;
  const uncStats = document.querySelector('#unc-card-stats');
  if (uncStats) {
    const title = auraScore >= 2000 ? 'Marbot Kehormatan + Sigma Unc' : auraScore >= 0 ? 'Short King Semi-Locked In' : 'Korban Fanum Tax & Brainrot';
    uncStats.innerHTML = `Nama: Christian Siregar · Status: Unc Lv.19<br>Tinggi Valid: ${heightVerdictShort}<br>Gelar Hari Ini: ${title}`;
  }
}

function goTo(index) {
  if (index < 0 || index >= chapters.length || index === current) return;
  const direction = index > current ? 'forward' : 'back';
  stopExternalSfx();
  chapters[current].hidden = true;
  current = index;
  const chapter = chapters[current];
  chapter.dataset.direction = direction;
  chapter.hidden = false;
  story.scrollTop = 0;
  back.disabled = current === 0;
  forward.disabled = current === chapters.length - 1;
  const chapterProgressEl = document.querySelector('#chapter-progress');
  if (chapterProgressEl) chapterProgressEl.textContent = `${String(current + 1).padStart(2, '0')} / 06`;
  const chapterNameEl = document.querySelector('#chapter-name');
  if (chapterNameEl) chapterNameEl.textContent = chapter.dataset.title;
  const heading = chapter.querySelector('#saved:not([hidden]) #saved-title') || chapter.querySelector('h1,h2');
  heading.focus({ preventScroll: true });
  if (index === 1 && !kuehShown) {
    kuehShown = true;
    document.querySelector('#kueh-banner').hidden = false;
  }
  if (index === 2 || index === 4) showPageStamp();
}

const pageStamp = document.querySelector('#page-stamp');
function showPageStamp() {
  if (!effectsEnabledForStory() || typeof pageStamp.animate !== 'function') return;
  pageStamp.getAnimations().forEach(animation => animation.cancel());
  pageStamp.animate([
    { opacity: 0, transform: 'translateY(10px) rotate(-12deg) scale(.85)' },
    { opacity: 1, offset: .25, transform: 'translateY(0) rotate(-8deg) scale(1)' },
    { opacity: 1, offset: .65 },
    { opacity: 0, transform: 'translateY(-10px) rotate(-8deg) scale(.95)' }
  ], { duration: 650, easing: 'ease-out' });
}

// Troll 1 & 2: Checkbox Anti Kang Tidur + Fake 99% Loader
const awakeCheck = document.querySelector('#awake-check');
const awakeWrap = document.querySelector('#awake-check-wrap');
const awakeError = document.querySelector('#awake-error');
const openPackage = document.querySelector('#open-package');
const fakeLoader = document.querySelector('#fake-loader');
const loaderPercent = document.querySelector('#loader-percent');
const loaderFill = document.querySelector('#loader-fill');
const loaderMsg = document.querySelector('#loader-msg');

function runFakeLoaderThenGo() {
  if (loaderRunning) return;
  if (loaderShown) { goTo(1); return; }
  loaderRunning = true;
  loaderShown = true;
  fakeLoader.hidden = false;
  loaderPercent.textContent = '18%';
  loaderFill.style.width = '18%';
  loaderMsg.textContent = 'Loading arsip aura Christian...';
  setTimeout(() => {
    loaderPercent.textContent = '99%';
    loaderFill.style.width = '99%';
    loaderMsg.textContent = '99,4% : nunggu tinggi lu nyampe 6-7 dulu...';
  }, 500);
  setTimeout(() => {
    loaderPercent.textContent = '99,9%';
    loaderFill.style.width = '99.9%';
    loaderMsg.textContent = 'Bro is cooked. Kelamaan, skip aja lah.';
  }, 1900);
  setTimeout(() => {
    loaderRunning = false;
    fakeLoader.hidden = true;
    goTo(1);
    addAura(100);
    triggerMemePop('unc');
  }, 2900);
}

openPackage.addEventListener('click', () => {
  if (!awakeCheck.checked) {
    recordBait('kang-tidur');
    awakeError.textContent = 'Centang dulu bro, jangan jadi NPC merem.';
    awakeError.hidden = false;
    triggerShake(awakeWrap);
    awakeCheck.focus();
    return;
  }
  awakeError.hidden = true;
  runFakeLoaderThenGo();
});

awakeCheck.addEventListener('change', () => {
  if (awakeCheck.checked) {
    awakeError.hidden = true;
    addAura(250);
    triggerMemePop('lockedin', true);
  }
});

// Troll 3: Banner Kueh (Cookies)
const kuehBanner = document.querySelector('#kueh-banner');
const kuehText = document.querySelector('#kueh-text');
const kuehAccept = document.querySelector('#kueh-accept');
const kuehReject = document.querySelector('#kueh-reject');

kuehReject.addEventListener('click', () => {
  recordBait('tolak-kueh');
  kuehReject.hidden = true;
  kuehText.innerHTML = 'Maaf, opini lu L + Ratio hari ini. <strong>Wajib bayar Fanum Tax Kueh.</strong>';
  triggerShake(kuehBanner);
});
kuehAccept.addEventListener('click', () => {
  kuehBanner.hidden = true;
  addAura(500);
  triggerMemePop('sigma');
});

const replyTrigger = document.querySelector('#reply-trigger');
const christianReply = document.querySelector('#christian-reply');
const chatReaction = document.querySelector('#chat-reaction');
const chatChoices = christianReply.querySelectorAll('[data-response]');
const chatResponses = {
  chill: ['assets/stickers/chill-guy.png', 'Chill Guy berdiri dengan tangan di saku.', 'Dunia tinggal lima menit lagi. Christ masih “ntar aja”.'],
  teto: ['assets/stickers/fat-teto.gif', 'Boneka Fat Teto di sebelah pesanan burger.', 'Gue minta bala bantuan. Yang dateng pesenan makan.']
};
replyTrigger.addEventListener('click', () => {
  const showReply = christianReply.hidden;
  christianReply.hidden = !showReply;
  if (!showReply) stopExternalSfx();
  replyTrigger.setAttribute('aria-expanded', String(showReply));
  replyTrigger.textContent = showReply ? 'Sembunyikan balasannya' : 'Lihat balasan Christian';
});
chatChoices.forEach(button => button.addEventListener('click', () => {
  const [src, alt, caption] = chatResponses[button.dataset.response];
  const image = chatReaction.querySelector('img');
  image.src = button.dataset.response === 'teto' && !effectsEnabledForStory() ? 'assets/stickers/fat-teto-no-motion.png' : src;
  image.alt = alt;
  chatReaction.hidden = false;
  chatReaction.querySelector('figcaption').textContent = caption;
  chatChoices.forEach(choice => choice.setAttribute('aria-pressed', String(choice === button)));
  playExternalSfx(button.dataset.response);
}));

document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => goTo(current + 1)));
back.addEventListener('click', () => goTo(current - 1));
forward.addEventListener('click', () => {
  if (current === 0 && !awakeCheck.checked) {
    openPackage.click();
    return;
  }
  if (current === 0 && !loaderShown) {
    runFakeLoaderThenGo();
    return;
  }
  goTo(current + 1);
});
document.querySelector('#restart-link').addEventListener('click', event => { event.preventDefault(); goTo(0); });

const galleryImage = document.querySelector('#gallery-image');
const photoStatus = document.querySelector('#photo-status');
const photoStage = document.querySelector('#photo-stage');
const wrapProgress = document.querySelector('#wrap-progress');
const wrapHint = document.querySelector('#wrap-hint');
const wrapStickerBtn = document.querySelector('#wrap-sticker-btn');
const wrapStickerImg = document.querySelector('#wrap-sticker-img');
const photoPrevBtn = document.querySelector('#photo-prev');
const photoNextBtn = document.querySelector('#photo-next');
const bundleCaptionCopy = document.querySelector('.bundle-caption-copy');
const photoEnlarge = document.querySelector('#photo-enlarge');
const aiToggle = document.querySelector('#ai-toggle');
const photoModeBadge = document.querySelector('#photo-mode-badge');
const memeClue = document.querySelector('#meme-clue');
const memeToggle = document.querySelector('#meme-toggle');

function syncAiUi(id) {
  const isReact = isAiReaction(id);
  const isAi = hasAiVariant(id);
  if (isReact) {
    aiToggle.hidden = true;
    photoModeBadge.hidden = false;
    photoModeBadge.textContent = 'REAKSI AI';
    photoModeBadge.classList.remove('is-original');
    photoModeBadge.classList.add('is-reaction');
    return;
  }
  photoModeBadge.classList.remove('is-reaction');
  aiToggle.hidden = !isAi;
  photoModeBadge.hidden = !isAi;
  if (!isAi) return;
  aiToggle.setAttribute('aria-pressed', String(showingOriginal));
  aiToggle.textContent = showingOriginal ? '↔ Lihat versi edit AI' : '↔ Lihat foto asli';
  photoModeBadge.textContent = showingOriginal ? 'FOTO ASLI' : 'EDIT AI';
  photoModeBadge.classList.toggle('is-original', showingOriginal);
}

const aiRevealRoasts = {
  52: 'Yah ketauan aslinya. Tapi jujur tetep pantes banget jadi marbot sih, Christ.',
  33: 'Aslinya ga pake helm proyek, tapi tetep lagi sidak hasil kerja pemerintah.',
  16: 'Aslinya di kelas, bukan di candi. Sapu lidinya tetep legend.',
  26: 'Aslinya tidur di kelas, bukan di atas awan. Mimpi doang bro.',
  11: 'Wkwk aslinya bukan red carpet, tapi tetep W fit lah biar ga ngamuk.',
  51: 'Aslinya cuma lilin kecil doang, sok-sokan aura horror jam 3 pagi.'
};

aiToggle.addEventListener('click', () => {
  const entry = photos[photoIndex];
  if (!entry || !hasAiVariant(entry[0])) return;
  showingOriginal = !showingOriginal;
  syncAiUi(entry[0]);
  galleryImage.src = photoPath(entry[0], showingOriginal);
  if (showingOriginal) {
    playVineBoom();
    if (aiRevealRoasts[entry[0]]) showToast(aiRevealRoasts[entry[0]], 4200);
  }
});
function setMemeClue(open) {
  memeClue.hidden = !open;
  memeToggle.setAttribute('aria-expanded', String(open));
  memeToggle.textContent = open ? 'Tutup pembanding' : 'Bandingin sama meme';
}
memeToggle.addEventListener('click', () => {
  setMemeClue(memeClue.hidden);
});
const wrapSegments = photos.map(() => {
  const seg = document.createElement('span');
  seg.className = 'wrap-seg';
  const fill = document.createElement('i');
  fill.className = 'wrap-seg-fill';
  seg.append(fill);
  if (wrapProgress) wrapProgress.append(seg);
  return seg;
});

// Troll 4: Zoom Foto Aib Saat Klik Tutup Pertama
let largePhotos = photos;
let largeIndex = 0;
const photoLarge = document.querySelector('#photo-large');
const photoLargeCaption = document.querySelector('#photo-large-caption');
const photoDialog = document.querySelector('#photo-dialog');
const photoDialogTitle = document.querySelector('#photo-dialog-title');
const photoCloseBtn = document.querySelector('#photo-close-btn');
const largeAiToggle = document.querySelector('#large-ai-toggle');

function syncLargeAiUi(id) {
  const isAi = hasAiVariant(id);
  largeAiToggle.hidden = !isAi;
  if (!isAi) {
    photoDialogTitle.textContent = 'Arsip foto';
    return;
  }
  largeAiToggle.setAttribute('aria-pressed', String(largeShowingOriginal));
  largeAiToggle.textContent = largeShowingOriginal ? 'Lihat versi edit AI' : 'Lihat foto asli';
  photoDialogTitle.textContent = largeShowingOriginal ? 'Arsip foto · Foto asli' : 'Arsip foto · Edit AI';
}

largeAiToggle.addEventListener('click', () => {
  const entry = largePhotos[largeIndex];
  if (!entry || !hasAiVariant(entry[0])) return;
  largeShowingOriginal = !largeShowingOriginal;
  syncLargeAiUi(entry[0]);
  photoLarge.src = photoPath(entry[0], largeShowingOriginal);
  if (largeShowingOriginal) {
    playVineBoom();
    if (aiRevealRoasts[entry[0]]) showToast(aiRevealRoasts[entry[0]], 4200);
  }
});

function showLargePhoto(index, initialOriginal = false) {
  largeIndex = (index + largePhotos.length) % largePhotos.length;
  largeShowingOriginal = Boolean(initialOriginal);
  const [id, caption, alt] = largePhotos[largeIndex];
  photoLarge.classList.remove('is-zoomed');
  syncLargeAiUi(id);
  photoLarge.src = photoPath(id, largeShowingOriginal);
  photoLarge.alt = alt;
  photoLargeCaption.textContent = caption;
}

function enlargePhoto(collection, index, initialOriginal = false) {
  largePhotos = collection;
  showLargePhoto(index, initialOriginal);
  openDialog('photo-dialog');
}

photoCloseBtn.addEventListener('click', () => {
  const currentId = largePhotos[largeIndex]?.[0];
  if (zoomTrapArmed && (currentId === 1 || currentId === 28)) {
    zoomTrapArmed = false;
    recordBait('zoom-aib');
    photoLarge.classList.add('is-zoomed');
    photoLargeCaption.textContent = 'Liat dulu yang bener, -5000 aura kalau kabur. Klik tutup sekali lagi baru boleh keluar.';
    triggerShake(photoDialog);
    return;
  }
  photoLarge.classList.remove('is-zoomed');
  photoDialog.close();
});
photoDialog.addEventListener('close', () => { photoLarge.classList.remove('is-zoomed'); });

photoEnlarge.addEventListener('click', () => enlargePhoto(photos, photoIndex, showingOriginal));
document.querySelector('#large-prev').addEventListener('click', () => showLargePhoto(largeIndex - 1));
document.querySelector('#large-next').addEventListener('click', () => showLargePhoto(largeIndex + 1));
photoDialog.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  showLargePhoto(largeIndex + (event.key === 'ArrowLeft' ? -1 : 1));
});

document.querySelector('#album-open').addEventListener('click', () => {
  const grid = document.querySelector('#album-grid');
  if (!grid.hasChildNodes()) {
    for (const [index, photo] of album.entries()) {
      const [id, caption, alt] = photo;
      const button = document.createElement('button');
      button.type = 'button';
      const image = document.createElement('img');
      image.src = photoPath(id);
      image.alt = alt;
      image.loading = 'lazy';
      image.width = 320;
      image.height = 240;
      const label = document.createElement('span');
      label.textContent = caption;
      button.append(image, label);
      button.addEventListener('click', () => enlargePhoto(album, index));
      grid.append(button);
    }
  }
  openDialog('album-dialog');
});

function mediaMessage(message) {
  photoStatus.textContent = message;
  photoStatus.hidden = false;
}
function showPhoto(index, { withSound = false } = {}) {
  if (!photos.length) {
    mediaMessage('Belum ada foto di arsip ini. Ceritanya bisa lanjut dulu.');
    return;
  }
  photoIndex = (index + photos.length) % photos.length;
  showingOriginal = false;
  const [id, caption, alt] = photos[photoIndex];
  syncAiUi(id);
  const token = ++loadToken;
  const number = String(photoIndex + 1).padStart(2, '0');
  wrapSegments.forEach((seg, idx) => {
    seg.classList.toggle('is-done', idx < photoIndex);
    seg.classList.remove('is-active');
    if (idx === photoIndex) {
      void seg.offsetWidth;
      seg.classList.add('is-active');
    }
  });
  if (photoPrevBtn) photoPrevBtn.disabled = photoIndex === 0;
  if (photoNextBtn) {
    photoNextBtn.textContent = photoIndex === photos.length - 1 ? 'Ulang dari awal ↺' : 'Buka berikutnya →';
  }
  if (wrapHint) {
    const left = photos.length - 1 - photoIndex;
    wrapHint.textContent = left === 0 ? 'Arsip terakhir kebuka!' : `Sisa ${left} arsip tersembunyi`;
  }
  if (wrapStickerImg && wrapStickerBtn) {
    wrapStickerImg.src = photoStickerMap[id] || 'assets/christian-67.webp';
    wrapStickerBtn.classList.remove('is-slap');
    void wrapStickerBtn.offsetWidth;
    wrapStickerBtn.classList.add('is-slap');
  }
  if (withSound) {
    playExternalSfx(photoSfxMap[id] || 'vine-boom', playVineBoom);
  }
  photoEnlarge.disabled = true;
  memeToggle.hidden = true;
  setMemeClue(false);
  document.querySelector('#photo-count').textContent = `${number} / ${String(photos.length).padStart(2, '0')}`;
  document.querySelector('#photo-caption').textContent = caption;
  if (bundleCaptionCopy && effectsEnabledForStory()) {
    bundleCaptionCopy.classList.remove('wrap-reveal-copy');
    void bundleCaptionCopy.offsetWidth;
    bundleCaptionCopy.classList.add('wrap-reveal-copy');
  }
  photoStage.setAttribute('aria-busy', 'true');
  mediaMessage('Bentar, fotonya lagi dibuka...');
  galleryImage.onload = () => {
    if (token !== loadToken) return;
    photoStage.setAttribute('aria-busy', 'false');
    photoStatus.hidden = true;
    photoEnlarge.disabled = false;
    memeToggle.hidden = id !== memePhotoId;
    if (effectsEnabledForStory() && typeof galleryImage.animate === 'function') {
      galleryImage.getAnimations().forEach(animation => animation.cancel());
      galleryImage.animate(
        [{ opacity: 0.15, transform: 'translateY(10px) scale(0.95)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }],
        { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  };
  galleryImage.onerror = () => {
    if (token !== loadToken) return;
    photoStage.setAttribute('aria-busy', 'false');
    mediaMessage('Fotonya belum kebuka. Coba foto berikutnya dulu.');
  };
  galleryImage.alt = alt;
  const source = photoPath(id, showingOriginal);
  if (galleryImage.getAttribute('src') === source && galleryImage.complete && galleryImage.naturalWidth) {
    galleryImage.onload();
  } else {
    galleryImage.src = source;
  }
}
if (photoNextBtn) photoNextBtn.addEventListener('click', () => showPhoto(photoIndex + 1, { withSound: true }));
if (photoPrevBtn) photoPrevBtn.addEventListener('click', () => {
  if (photoIndex > 0) showPhoto(photoIndex - 1, { withSound: true });
});
if (wrapStickerBtn) {
  wrapStickerBtn.addEventListener('click', () => {
    const entry = photos[photoIndex];
    const id = entry ? entry[0] : 1;
    const sfxKey = photoSfxMap[id] || 'vine-boom';
    const stickerSrc = photoStickerMap[id] || 'assets/christian-67.webp';
    const preset = memePresets[sfxKey];
    wrapStickerBtn.classList.remove('is-slap');
    void wrapStickerBtn.offsetWidth;
    wrapStickerBtn.classList.add('is-slap');
    playExternalSfx(sfxKey, playVineBoom);
    showMemePopMarquee({
      src: stickerSrc,
      alt: preset ? preset.alt : 'Stiker reaksi AI Christian',
      label: preset ? preset.label : 'STIKER REAKSI CHRISTIAN · +19 AURA',
      mode: preset ? sfxKey : 'sigma',
      tags: preset ? preset.tags : []
    });
    addAura(19);
  });
}
function bindHorizontalSwipe(el, onSwipe) {
  if (!el) return;
  let startX = null;
  let startY = null;
  el.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) return;
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
  }, { passive: true });
  el.addEventListener('touchend', event => {
    if (startX === null || event.changedTouches.length !== 1) return;
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    startX = null;
    startY = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      onSwipe(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
}

bindHorizontalSwipe(photoStage, dir => {
  if (dir > 0) showPhoto(photoIndex + 1, { withSound: true });
  else if (photoIndex > 0) showPhoto(photoIndex - 1, { withSound: true });
});
bindHorizontalSwipe(photoLarge, dir => {
  if (!photoLarge.classList.contains('is-zoomed')) showLargePhoto(largeIndex + dir);
});

document.addEventListener('keydown', event => {
  if (current !== 2 || document.querySelector('dialog[open]')) return;
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(photoIndex + 1, { withSound: true });
  } else if (event.key === 'ArrowLeft' && photoIndex > 0) {
    event.preventDefault();
    showPhoto(photoIndex - 1, { withSound: true });
  }
});
showPhoto(0);

// Troll 5: Tombol 160 cm Kabur 3x + Penggaris Melorot
const heights = {
  '150': ['Akhirnya jujur. W honesty, respect short king.', '0%'],
  '160': ['Oke, klaim 160 diterima dulu (agak delulu sih)...', '100%'],
  'classified': ['Mode nonchalant, ga mau jawab. Tetep ketebak sih bro.', '45%']
};
const dodgeLabels = ['Cap banget bro', 'Sepatunya lepas dulu', 'Delulu +100, catet 150,5 cm'];
const dodgeOffsets = ['translate(18px, -10px)', 'translate(-14px, 10px)', 'translate(14px, 6px)'];
const dodgeMobileOffsets = ['translate(10px, -6px)', 'translate(-10px, 6px)', 'translate(8px, 5px)'];
const heightMarker = document.querySelector('#height-marker');
const heightVerdict = document.querySelector('#height-verdict');
const btn150 = document.querySelector('[data-height="150"]');
const rigbyReaction = document.querySelector('#rigby-reaction');

document.querySelectorAll('[data-height]').forEach(button => button.addEventListener('click', () => {
  clearTimeout(slipTimer);
  heightMarker.classList.remove('slip-down');

  if (button.dataset.height === '160' && height160Dodges < 3) {
    rigbyReaction.hidden = false;
    if (height160Dodges === 0) playExternalSfx('rigby', playVineBoom);
    else if (height160Dodges === 1) playBoing();
    else playVineBoom();
    recordBait('kejar-160');
    button.textContent = dodgeLabels[height160Dodges];
    button.style.transform = (window.innerWidth <= 560 ? dodgeMobileOffsets : dodgeOffsets)[height160Dodges];
    btn150.classList.add('tempt-grow');
    heightVerdict.textContent = `Percobaan cap 160 cm ke-${height160Dodges + 1} gagal. Stop delulu, klik 150 cm.`;
    height160Dodges++;
    return;
  }

  rigbyReaction.hidden = true;

  if (button.dataset.height === '160') {
    button.style.transform = '';
    button.textContent = 'Udah 160 lah.';
  }
  btn150.classList.remove('tempt-grow');

  const [text, position] = heights[button.dataset.height];
  heightVerdict.textContent = text;
  heightMarker.style.bottom = position;
  if (button.dataset.height === '150') {
    heightVerdictShort = '150 cm (Short King Jujur)';
    addAura(1000);
    triggerMemePop('sigma');
  } else if (button.dataset.height === 'classified') {
    heightVerdictShort = 'Rahasia Negara (Nonchalant)';
    addAura(-100);
    triggerMemePop('npc');
  } else {
    heightVerdictShort = '152 cm (Melorot kena gravitasi)';
  }
  document.querySelectorAll('[data-height]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));

  if (button.dataset.height === '160') {
    slipTimer = setTimeout(() => {
      heightMarker.classList.add('slip-down');
      heightMarker.style.bottom = '22%';
      playExternalSfx('delulu', playWompWomp);
      heightVerdict.textContent = 'Eh melorot ke 152 cm. -2000 aura, gravitasi ga bisa diboongin.';
    }, 950);
  }
}));

function openDialog(id) { document.getElementById(id).showModal(); }
function effectsEnabledForStory() {
  return !document.body.classList.contains('effects-off') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const bonusDialog = document.querySelector('#bonus-dialog');
document.querySelector('#bonus-open').addEventListener('click', () => openDialog('bonus-dialog'));
bonusDialog.addEventListener('close', () => {
  showToast('Ketauan: langsung nge-glaze Mordred (+0 aura).');
});

document.querySelector('#letter-open').addEventListener('click', () => openDialog('letter-dialog'));
document.querySelector('#letter-open-again').addEventListener('click', () => openDialog('letter-dialog'));
document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => document.getElementById(button.dataset.close).close()));
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
});

// Troll 6: Opsi Hancurin Dunia Gagal (Error 403)
const spareBtn = document.querySelector('#spare');
const destroyBtn = document.querySelector('#destroy-btn');
const destroyError = document.querySelector('#destroy-error');
const finaleChoices = document.querySelector('#finale-choices');
const finaleSection = document.querySelector('.finale');

function triggerSavedState() {
  finaleChoices.hidden = true;
  destroyError.hidden = true;
  document.querySelector('#finale-copy').hidden = true;
  document.querySelector('#saved').hidden = false;
  document.body.classList.add('saved-state');
  renderBaitScore();
  const savedTitle = document.querySelector('#saved-title');
  savedTitle.closest('.chapter').setAttribute('aria-labelledby', savedTitle.id);
  savedTitle.focus();
  if (effectsEnabledForStory()) {
    const container = document.querySelector('#confetti');
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('i');
      piece.style.setProperty('--x', `${Math.random() * 100}%`);
      piece.style.setProperty('--r', `${Math.random() * 180}deg`);
      piece.style.setProperty('--delay', `${Math.random() * .3}s`);
      container.append(piece);
    }
    setTimeout(() => container.replaceChildren(), 3400);
  }
}

spareBtn.addEventListener('click', () => {
  addAura(1900);
  triggerSavedState();
  triggerMemePop('sigma');
  triggerStickerRain();
});

destroyBtn.addEventListener('click', () => {
  if (destroyAttempts > 0) {
    triggerSavedState();
    return;
  }
  destroyAttempts++;
  recordBait('hancurin-dunia');
  destroyBtn.disabled = true;
  triggerShake(finaleSection);
  destroyError.hidden = false;
  destroyError.textContent = 'Mengurangi 10.000 aura lu dalam 3...';
  setTimeout(() => { destroyError.textContent = 'Mengurangi 10.000 aura lu dalam 2...'; }, 550);
  setTimeout(() => { destroyError.textContent = 'Mengurangi 10.000 aura lu dalam 1...'; }, 1100);
  setTimeout(() => {
    playWompWomp();
    triggerShake(finaleSection);
    destroyError.textContent = 'ERROR 403 L + RATIO: Stok Kueh & arsip foto aib lu belum selesai di-backup. Klik W aja udah.';
    destroyBtn.disabled = false;
    destroyBtn.textContent = 'Yaudah deh, W.';
  }, 1650);
});

// Troll 7: Klaim Kado Uang Tunai Rp 0
const giftOpen = document.querySelector('#gift-open');
const giftLoading = document.querySelector('#gift-loading');
const giftResult = document.querySelector('#gift-result');
giftOpen.addEventListener('click', () => {
  recordBait('kado-duit');
  clearTimeout(giftTimer);
  giftLoading.hidden = false;
  giftResult.hidden = true;
  openDialog('gift-dialog');
  giftTimer = setTimeout(() => {
    giftLoading.hidden = true;
    giftResult.hidden = false;
    playWompWomp();
  }, 1350);
});

// Troll 8: Link Arsip Rahasia 10 Jam Joget (04:12:35)
const secretOpen = document.querySelector('#secret-open');
const secretLink = document.querySelector('#secret-link');
secretLink.href = SECRET_VIDEO_URL;
secretOpen.addEventListener('click', () => {
  recordBait('video-10jam');
  openDialog('secret-dialog');
});
secretLink.addEventListener('click', () => {
  recordBait('video-10jam');
  document.querySelector('#secret-dialog').close();
});

// Troll 9: Judul Tab Nyindir Pas Pindah Tab
document.addEventListener('visibilitychange', () => {
  document.title = document.hidden ? 'Woy balik sini unc, -1000 aura kalau kabur!' : defaultTitle;
});

const fullscreenButton = document.querySelector('#fullscreen');
fullscreenButton.addEventListener('click', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen();
    else throw new Error('Unavailable');
  } catch {
    showToast('Layar penuh belum bisa dibuka di sini. Lanjut di jendela ini aja.', 4500);
  }
});
document.addEventListener('fullscreenchange', () => {
  const active = Boolean(document.fullscreenElement);
  fullscreenButton.textContent = active ? 'Keluar layar penuh' : 'Layar penuh';
  fullscreenButton.setAttribute('aria-label', active ? 'Keluar dari layar penuh' : 'Buka layar penuh');
});
document.querySelectorAll('img:not(#gallery-image):not(#photo-large):not(.six-seven-sticker):not(.meme-pop-img):not(.kueh-sticker):not(#wrap-sticker-img):not(#subway-runner)').forEach(image => image.addEventListener('error', () => {
  image.hidden = true;
  const message = document.createElement('p');
  message.className = 'small-note';
  message.textContent = 'Gambarnya belum kebuka. Ceritanya bisa lanjut di bawah.';
  image.after(message);
}));

// Animasi Meme 6-7 (Tombol header, Chapter 4, atau ketik '67')
const sixSevenStage = document.querySelector('#six-seven-stage');
const sixSevenBurst = document.querySelector('#six-seven-burst');
const sixSevenBanner = document.querySelector('#six-seven-banner');
const sixSevenBtn = document.querySelector('#six-seven-trigger');
let sixSevenTimer = null;
let sixSevenCount = 0;
let keyBuffer = '';

function playSixSevenSynth() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    const notes = [392, 523.25, 392, 523.25];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.22;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.075, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.19);
      osc.connect(gain);
      gain.connect(effectMaster);
      osc.start(start);
      osc.stop(start + 0.2);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch {}
}

function triggerSixSeven(withSound = true) {
  if (!sixSevenStage) return;
  sixSevenCount++;
  addAura(67);
  clearTimeout(sixSevenTimer);
  sixSevenStage.classList.remove('is-playing');
  sixSevenBurst.replaceChildren();
  sixSevenBanner.innerHTML = sixSevenCount > 1
    ? `SIIIX · SEVEEEN!! <small>+${sixSevenCount * 67} AURA</small>`
    : 'SIIIX · SEVEEEN!! <small>+67 AURA</small>';

  const tags = ['6-7', '67', 'SIIIX', 'SEVEEEN', '+67 AURA', 'UNC', '6-7', 'NO CAP'];
  if (effectsEnabledForStory()) {
    tags.forEach((label, i) => {
      const tag = document.createElement('i');
      tag.textContent = label;
      tag.style.setProperty('--x', `${10 + (i * 11) % 82}%`);
      tag.style.setProperty('--y', `${22 + (i * 17) % 56}%`);
      tag.style.setProperty('--r', `${(i % 2 === 0 ? -1 : 1) * (6 + (i * 3) % 12)}deg`);
      tag.style.setProperty('--delay', `${i * 0.12}s`);
      sixSevenBurst.append(tag);
    });
  }

  sixSevenStage.hidden = false;
  void sixSevenStage.offsetWidth;
  sixSevenStage.classList.add('is-playing');
  if (withSound) { playExternalSfx('67', playVineBoom); }

  sixSevenTimer = setTimeout(() => {
    sixSevenStage.classList.remove('is-playing');
    sixSevenStage.hidden = true;
    sixSevenBurst.replaceChildren();
  }, 2600);
}

if (sixSevenBtn) {
  sixSevenBtn.addEventListener('click', () => triggerSixSeven(true));
}
document.addEventListener('keydown', event => {
  if (event.target && ['INPUT', 'TEXTAREA'].includes(event.target.tagName)) return;
  if (event.key === '6' || event.key === '7') {
    keyBuffer = (keyBuffer + event.key).slice(-2);
    if (keyBuffer === '67') {
      keyBuffer = '';
      triggerSixSeven(true);
    }
  }
});

// Sistem Pop-Up Stiker AI (Sigma Mewing, Cooked, Unc Status, Fanum Tax)
const memePopStage = document.querySelector('#meme-pop-stage');
const memePopTrack = document.querySelector('#meme-pop-track');
const memePopBurst = document.querySelector('#meme-pop-burst');
const sigmaBtn = document.querySelector('#sigma-trigger');
const uncTrigger = document.querySelector('#unc-trigger');
let memePopTimer = null;
let memePopRaf = null;

const memePresets = {
  sigma: {
    src: 'assets/christian-sigma.webp',
    alt: 'Stiker AI Christian gaya mewing sigma',
    label: '+1000 AURA · MEWING STREAK',
    tags: ['SHHH', 'MEWING', '+1000 AURA', 'SIGMA', 'LOCKED IN', 'W RIZZ'],
    notes: [440, 554.37, 659.25]
  },
  cooked: {
    src: 'assets/christian-cooked.webp',
    alt: 'Stiker AI Christian kaget minus aura',
    label: 'BRO IS COOKED · -1000 AURA',
    tags: ['COOKED', '-1000 AURA', 'L + RATIO', 'OHIO', 'KEPANCING', 'RIP AURA'],
    notes: [330, 293.66, 220]
  },
  unc: {
    src: 'assets/christian-unc.webp',
    alt: 'Stiker AI Christian kacamata unc status level 19',
    label: 'UNC STATUS UNLOCKED · LVL 19',
    tags: ['UNC', 'LVL 19', 'KOPI DULU', 'NO CAP', 'TUA BRO', '6-7'],
    notes: [349.23, 440, 523.25]
  },
  fanum: {
    src: 'assets/christian-fanum.webp',
    alt: 'Stiker AI Christian peluk piring kueh Fanum Tax',
    label: 'KENA FANUM TAX · KUEH AMAN?',
    tags: ['FANUM TAX', 'PAJAK KUEH', '-500 AURA', 'L + RATIO', 'NASTAR', 'COOKIES'],
    notes: [523.25, 392, 329.63]
  },
  rizz: {
    src: 'assets/christian-rizz.webp',
    alt: 'Stiker AI Christian kacamata hitam W Rizz',
    label: 'W RIZZ DETECTED · +500 AURA',
    tags: ['W RIZZ', 'NONCHALANT', '+500 AURA', 'SMOOTH', 'NO CAP', 'FIT CHECK'],
    notes: [493.88, 587.33, 739.99]
  },
  delulu: {
    src: 'assets/christian-delulu.webp',
    alt: 'Stiker AI Christian bermahkota Delulu Short King',
    label: '100% DELULU · SHORT KING',
    tags: ['DELULU', 'SHORT KING', '160 CAP', 'METERS?', '-500 AURA', 'DREAMING'],
    notes: [440, 392, 440, 349.23]
  },
  lockedin: {
    src: 'assets/christian-lockedin.webp',
    alt: 'Stiker AI Christian mode anime Locked In',
    label: 'LOCKED IN MODE · +250 AURA',
    tags: ['LOCKED IN', 'POWER UP', '+250 AURA', 'FOCUS', 'NO NPC', 'SIGMA'],
    notes: [261.63, 392, 523.25, 659.25]
  },
  npc: {
    src: 'assets/christian-npc.webp',
    alt: 'Stiker AI Christian mode NPC buffering',
    label: 'NPC BUFFERING · 99% LOADING',
    tags: ['NPC MODE', 'LOADING...', 'BRAINROT', '???', '-100 AURA', 'HELLO?'],
    notes: [293.66, 293.66, 246.94]
  },
  mogging: {
    src: 'assets/christian-mogging.webp',
    alt: 'Stiker AI Christian gaya Gigachad mogging',
    label: 'MOGGING STREAK · +1500 AURA',
    tags: ['MOGGED', 'JAWLINE', '+1500 AURA', 'CHAD', 'W FIT', 'SIGMA'],
    notes: [440, 554.37, 659.25, 880]
  },
  skull: {
    src: 'assets/christian-skull.webp',
    alt: 'Stiker AI Christian ketawa parah skull emoji',
    label: 'NAH BRO IM DEAD 💀 · +67 AURA',
    tags: ['SKULL', 'IM DEAD', 'NGAKAK', 'NO CAP', 'FR FR', 'BROO'],
    notes: [330, 392, 330, 293.66]
  },
  cook: {
    src: 'assets/christian-cook.webp',
    alt: 'Stiker AI Christian mode chef Let Him Cook',
    label: 'LET HIM COOK 🔥 · +999 AURA',
    tags: ['LET HIM COOK', 'CHEF', '+999 AURA', 'GAS TERUS', 'PEAK', 'W'],
    notes: [392, 493.88, 587.33, 783.99]
  },
  grass: {
    src: 'assets/christian-grass.webp',
    alt: 'Stiker AI Christian kaget disuruh sentuh rumput',
    label: 'TOUCH GRASS BRO · -500 AURA',
    tags: ['TOUCH GRASS', 'ONLINE TERUS', '-500 AURA', 'KELUAR RUMAH', 'OHIO', 'HELP'],
    notes: [311.13, 277.18, 233.08]
  },
  sideeye: {
    src: 'assets/christian-sideeye.webp',
    alt: 'Stiker AI Christian melirik Bombastic Side-Eye',
    label: 'BOMBASTIC SIDE-EYE · -250 AURA',
    tags: ['SIDE-EYE', 'CURIGA', 'CAP BRO', 'ES TEH', '-250 AURA', 'SUS'],
    notes: [329.63, 311.13, 293.66]
  },
  cinema: {
    src: 'assets/christian-cinema.webp',
    alt: 'Stiker AI Christian gaya Absolute Cinema',
    label: 'ABSOLUTE CINEMA · +1000 AURA',
    tags: ['CINEMA', 'PEAK', '+1000 AURA', 'MASTERPIECE', 'W MOMENT', 'GOAT'],
    notes: [261.63, 329.63, 392, 523.25]
  },
  fire: {
    src: 'assets/christian-fire.webp',
    alt: 'Stiker AI Christian memegang bola api wowo BALLS',
    label: 'WOWO BALLS MODE · +670 AURA',
    tags: ['WOWO BALLS', 'MINECRAFT', '+670 AURA', 'FIREBALL', 'COOKING', 'EPIC'],
    notes: [392, 493.88, 587.33]
  },
  cry: {
    src: 'assets/christian-cry.webp',
    alt: 'Stiker AI Christian menangis sambil mengacungkan jempol',
    label: 'AMAN KOK BRO · -500 AURA',
    tags: ['AMAN BRO', 'NANGIS', '-500 AURA', 'PAIN', 'PASRAH', 'STAY STRONG'],
    notes: [392, 349.23, 311.13, 261.63]
  }
};

function playMemeSynth(notes) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.065, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.13);
      osc.connect(gain);
      gain.connect(effectMaster);
      osc.start(start);
      osc.stop(start + 0.14);
    });
    setTimeout(() => ctx.close(), 900);
  } catch {}
}

const MEME_POP_MODES = ['sigma', 'cooked', 'unc', 'fanum', 'rizz', 'delulu', 'lockedin', 'npc', 'mogging', 'skull', 'cook', 'grass', 'sideeye', 'cinema', 'fire', 'cry'];

function createMemeCard(src, alt, labelText, withIds = false) {
  const card = document.createElement('div');
  card.className = 'meme-pop-card';
  const img = document.createElement('img');
  if (withIds) img.id = 'meme-pop-img';
  img.className = 'meme-pop-img';
  img.src = src;
  img.width = 320;
  img.height = 320;
  img.alt = withIds ? alt : '';
  const label = document.createElement('p');
  if (withIds) label.id = 'meme-pop-label';
  label.className = 'meme-pop-label';
  label.textContent = labelText;
  card.append(img, label);
  return card;
}

function startMarqueeLoop({ trackEl, groupEl, speed = 260, isActive = () => true, isPaused = () => false }) {
  let offset = 0;
  let lastTs = 0;
  let rafId = 0;
  const step = (ts) => {
    if (!isActive()) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    if (!isPaused()) {
      const loopWidth = groupEl.offsetWidth || (trackEl.scrollWidth / 2);
      if (loopWidth > 0) {
        offset = (offset + speed * dt) % loopWidth;
        trackEl.style.transform = `translate3d(${-offset}px, 0, 0)`;
      }
    }
    rafId = requestAnimationFrame(step);
  };
  rafId = requestAnimationFrame(step);
  return () => cancelAnimationFrame(rafId);
}

function showMemePopMarquee({ src, alt, label, mode, tags = [], duration = 3200 }) {
  if (!memePopStage || !memePopTrack) return;
  clearTimeout(memePopTimer);
  if (typeof memePopRaf === 'function') memePopRaf();
  memePopStage.classList.remove('is-playing', ...MEME_POP_MODES.map(m => `mode-${m}`));
  memePopStage.style.setProperty('--pop-dur', `${duration}ms`);
  memePopTrack.style.transform = 'translate3d(0, 0, 0)';
  memePopTrack.replaceChildren();
  if (memePopBurst) memePopBurst.replaceChildren();

  if (mode) memePopStage.classList.add(`mode-${mode}`);

  const copies = Math.max(3, Math.ceil((window.innerWidth || 1280) / 280));
  const halfGroup = document.createElement('div');
  halfGroup.className = 'meme-pop-group';
  const cloneGroup = document.createElement('div');
  cloneGroup.className = 'meme-pop-group';
  for (let i = 0; i < copies; i++) {
    halfGroup.append(createMemeCard(src, alt, label, i === 0));
    cloneGroup.append(createMemeCard(src, alt, label, false));
  }
  memePopTrack.append(halfGroup, cloneGroup);

  if (memePopBurst && effectsEnabledForStory()) {
    tags.forEach((text, i) => {
      const tag = document.createElement('i');
      tag.textContent = text;
      tag.style.setProperty('--x', `${10 + (i * 15) % 80}%`);
      tag.style.setProperty('--y', `${22 + (i * 13) % 56}%`);
      tag.style.setProperty('--r', `${(i % 2 === 0 ? -1 : 1) * (5 + i * 2)}deg`);
      tag.style.setProperty('--delay', `${i * 0.1}s`);
      memePopBurst.append(tag);
    });
    memePopBurst.hidden = false;
  }

  memePopStage.hidden = false;
  void memePopStage.offsetWidth;
  memePopStage.classList.add('is-playing');

  memePopRaf = startMarqueeLoop({
    trackEl: memePopTrack,
    groupEl: halfGroup,
    speed: 260,
    isActive: () => !memePopStage.hidden
  });

  memePopTimer = setTimeout(() => {
    if (typeof memePopRaf === 'function') memePopRaf();
    memePopRaf = null;
    memePopStage.classList.remove('is-playing');
    memePopStage.hidden = true;
    memePopTrack.style.transform = 'translate3d(0, 0, 0)';
    if (memePopBurst) {
      memePopBurst.hidden = true;
      memePopBurst.replaceChildren();
    }
  }, duration);
}

function triggerMemePop(mode, withSound = true) {
  const preset = memePresets[mode];
  if (!memePopStage || !preset) return;
  showMemePopMarquee({
    src: preset.src,
    alt: preset.alt,
    label: preset.label,
    mode,
    tags: preset.tags,
    duration: 3200
  });
  if (withSound) playSoundboardVoiceAndSfx(mode);
}

if (sigmaBtn) {
  sigmaBtn.addEventListener('click', () => {
    addAura(1000);
    triggerMemePop('sigma', true);
  });
}
if (uncTrigger) {
  uncTrigger.addEventListener('click', () => {
    addAura(19);
    triggerMemePop('unc', true);
  });
}

// Hujan Stiker AI (Semua 9 Stiker Christian) + Meme Soundboard Dock
const stickerRainLayer = document.querySelector('#sticker-rain');
const memeDockToggle = document.querySelector('#meme-dock-toggle');
const memeDockPanel = document.querySelector('#meme-dock-panel');
const stickerRainBtn = document.querySelector('#sticker-rain-btn');

const allStickerAssets = [
  'assets/christian-67.webp',
  'assets/christian-sigma.webp',
  'assets/christian-cooked.webp',
  'assets/christian-unc.webp',
  'assets/christian-fanum.webp',
  'assets/christian-rizz.webp',
  'assets/christian-delulu.webp',
  'assets/christian-lockedin.webp',
  'assets/christian-npc.webp',
  'assets/christian-mogging.webp',
  'assets/christian-skull.webp',
  'assets/christian-cook.webp',
  'assets/christian-grass.webp',
  'assets/christian-sideeye.webp',
  'assets/christian-cinema.webp',
  'assets/christian-fire.webp',
  'assets/christian-cry.webp'
];

const MAX_RAIN_STICKERS = 24;
let rainCooldown = false;
let rainCountdownTimer = null;

function triggerStickerRain() {
  if (!stickerRainLayer || !effectsEnabledForStory()) return;
  if (rainCooldown || stickerRainLayer.childElementCount >= MAX_RAIN_STICKERS) {
    showToast('Sabar unc, hujan stikernya masih jalan!', 2200);
    return;
  }
  rainCooldown = true;
  if (stickerRainBtn) {
    stickerRainBtn.disabled = true;
    let left = 5;
    stickerRainBtn.textContent = `Cooldown (${left}d)...`;
    clearInterval(rainCountdownTimer);
    rainCountdownTimer = setInterval(() => {
      left--;
      if (left <= 0) {
        clearInterval(rainCountdownTimer);
        rainCooldown = false;
        stickerRainBtn.disabled = false;
        stickerRainBtn.textContent = 'HUJAN STIKER!!';
      } else {
        stickerRainBtn.textContent = `Cooldown (${left}d)...`;
      }
    }, 1000);
  } else {
    setTimeout(() => { rainCooldown = false; }, 5000);
  }

  addAura(670);
  playExternalSfx('lockedin', playAirhorn);
  const slots = Math.max(0, MAX_RAIN_STICKERS - stickerRainLayer.childElementCount);
  for (let i = 0; i < slots; i++) {
    const img = document.createElement('img');
    img.src = allStickerAssets[i % allStickerAssets.length];
    img.alt = '';
    img.style.setProperty('--x', `${Math.random() * 90}%`);
    img.style.setProperty('--size', `${68 + Math.floor(Math.random() * 54)}px`);
    img.style.setProperty('--dur', `${2.4 + Math.random() * 1.8}s`);
    img.style.setProperty('--delay', `${Math.random() * 0.9}s`);
    img.style.setProperty('--r0', `${Math.floor(Math.random() * 60 - 30)}deg`);
    img.style.setProperty('--r1', `${Math.floor(Math.random() * 520 - 260)}deg`);
    stickerRainLayer.append(img);
    setTimeout(() => img.remove(), 5200);
  }
}

const memeDockLabelMarkup = memeDockToggle ? memeDockToggle.innerHTML : 'Stiker AI (17) ▾';

function setMemeDockOpenState(open) {
  if (!memeDockToggle || !memeDockPanel) return;
  memeDockPanel.hidden = !open;
  memeDockToggle.setAttribute('aria-expanded', String(open));
  if (open) {
    memeDockToggle.textContent = 'Tutup Stiker ▴';
  } else {
    memeDockToggle.innerHTML = memeDockLabelMarkup;
  }
}

function closeMemeDock() {
  if (!memeDockPanel || memeDockPanel.hidden) return;
  setMemeDockOpenState(false);
}

if (memeDockToggle && memeDockPanel) {
  memeDockToggle.addEventListener('click', event => {
    event.stopPropagation();
    setMemeDockOpenState(memeDockPanel.hidden);
  });
  document.addEventListener('click', event => {
    if (!memeDockPanel.hidden && !memeDockPanel.contains(event.target) && !memeDockToggle.contains(event.target)) {
      closeMemeDock();
    }
  });
}

document.querySelectorAll('[data-meme]').forEach(btn => {
  btn.addEventListener('click', () => {
    const m = btn.dataset.meme;
    if (window.innerWidth <= 720) closeMemeDock();
    if (m === '67') {
      triggerSixSeven(true);
      return;
    }
    const deltaMap = { sigma: 1000, rizz: 500, lockedin: 250, unc: 19, delulu: -500, cooked: -1000, fanum: -500, npc: -100, mogging: 1500, skull: 67, cook: 999, grass: -500, sideeye: -250, cinema: 1000, fire: 670, cry: -500 };
    addAura(deltaMap[m] ?? 0);
    triggerMemePop(m, true);
  });
});

if (stickerRainBtn) {
  stickerRainBtn.addEventListener('click', () => {
    if (window.innerWidth <= 720) closeMemeDock();
    triggerStickerRain();
  });
}

// Comedy Audio Engine (Vine Boom, Womp-Womp, Boing, Airhorn, Six-Seven TTS)
function playVineBoom() {
  playExternalSfx('vine-boom', synthesizeBoom);
}

function synthesizeBoom() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(34, ctx.currentTime + 0.45);
    gain.gain.setValueAtTime(0.32, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    osc.connect(gain);
    gain.connect(effectMaster);
    osc.start();
    osc.stop(ctx.currentTime + 0.56);
    setTimeout(() => ctx.close(), 700);
  } catch {}
}

function playWompWomp() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    const freqs = [233.08, 220, 207.65, 196];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const t = ctx.currentTime + i * 0.24;
      osc.frequency.setValueAtTime(f, t);
      if (i === 3) osc.frequency.exponentialRampToValueAtTime(165, t + 0.45);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.06, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (i === 3 ? 0.5 : 0.22));
      osc.connect(gain);
      gain.connect(effectMaster);
      osc.start(t);
      osc.stop(t + (i === 3 ? 0.52 : 0.23));
    });
    setTimeout(() => ctx.close(), 1400);
  } catch {}
}

function playBoing() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(520, ctx.currentTime + 0.14);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.28);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(effectMaster);
    osc.start();
    osc.stop(ctx.currentTime + 0.31);
    setTimeout(() => ctx.close(), 450);
  } catch {}
}

function playAirhorn() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    [0, 0.16, 0.34].forEach((offset, idx) => {
      const dur = idx === 2 ? 0.55 : 0.13;
      [440, 446, 554.37].forEach(freq => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        const t = ctx.currentTime + offset;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.035, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(gain);
        gain.connect(effectMaster);
        osc.start(t);
        osc.stop(t + dur + 0.02);
      });
    });
    setTimeout(() => ctx.close(), 1100);
  } catch {}
}



// Roast Generator (10 Fakta Pahit Gen Alpha + Vine Boom)
const uncRoasts = [
  'Umur udah 19, tapi tinggi badan masih nunggu patch update.',
  'Kristen paling toleran se-Indonesia: foto marbot masjidnya terlalu natural.',
  'Ngaku nonchalant, padahal tadi klik tombol 160 cm sampe ngejar-ngejar.',
  'Mewing streak boleh jalan terus, tapi bantal oranye tetep nomor satu.',
  'Kena Fanum Tax 100%, transferan ultah cair Rp 0 no cap.',
  'Kacamata Unc udah siap, tinggal nunggu bilang "zaman gue dulu..."',
  'Foto bak sampah udah kayak pejabat lagi sidak proyek pemerintah.',
  'Setup udah kayak pro player, tapi refleks masih kena jebakan Kueh.',
  'Satu-satunya orang yang aura-nya naik gara-gara megang sapu lidi di baju adat.',
  'Selamat 19 tahun bro, tetep locked in biar ga jadi NPC selamanya.'
];
let roastIdx = 0;
const roastNextBtn = document.querySelector('#roast-next-btn');
const uncRoastLine = document.querySelector('#unc-roast-line');
if (roastNextBtn && uncRoastLine) {
  roastNextBtn.addEventListener('click', () => {
    uncRoastLine.textContent = uncRoasts[roastIdx % uncRoasts.length];
    roastIdx++;
    playVineBoom();
    triggerShake(document.querySelector('#unc-card'));
    addAura(19);
  });
}

// Suara & SFX unik buat setiap tombol di Soundboard Stiker AI (9)

function playPowerUp() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(920, ctx.currentTime + 0.45);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(effectMaster);
    osc.start();
    osc.stop(ctx.currentTime + 0.52);
    setTimeout(() => ctx.close(), 650);
  } catch {}
}

function playChaChing() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    [987.77, 1318.51].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = ctx.currentTime + i * 0.11;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.14, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(effectMaster);
      osc.start(t);
      osc.stop(t + 0.36);
    });
    setTimeout(() => ctx.close(), 600);
  } catch {}
}

function playRizzChord() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    [349.23, 440, 523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = ctx.currentTime + i * 0.06;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(effectMaster);
      osc.start(t);
      osc.stop(t + 0.46);
    });
    setTimeout(() => ctx.close(), 900);
  } catch {}
}

function playNpcBloop() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    [320, 240, 320, 180].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      const t = ctx.currentTime + i * 0.12;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      osc.connect(gain);
      gain.connect(effectMaster);
      osc.start(t);
      osc.stop(t + 0.11);
    });
    setTimeout(() => ctx.close(), 700);
  } catch {}
}

const SFX_BASE_PATH = 'assets/sfx/';
const SFX_VOLUMES = {
  '67': 0.20,
  lockedin: 0.26,
  cooked: 0.42,
  unc: 0.42,
  delulu: 0.45,
  sigma: 0.45,
  mogging: 0.42,
  rizz: 0.45,
  fanum: 0.42,
  npc: 0.42,
  chill: 0.34,
  teto: 0.34,
  rigby: 0.42,
  sideeye: 0.42,
  cinema: 0.36,
  cry: 0.38,
  fire: 0.45,
  cook: 0.42,
  grass: 0.42,
  'metal-pipe': 0.36,
  skull: 0.42,
  'vine-boom': 0.30,
};
const sfxAudioPool = {};
let activeSfxAudio = null;

function stopExternalSfx() {
  if (!activeSfxAudio || activeSfxAudio.paused) return;
  activeSfxAudio.pause();
  activeSfxAudio.currentTime = 0;
}

function playExternalSfx(key, fallbackFn) {
  try {
    stopExternalSfx();
    let audio = sfxAudioPool[key];
    if (!audio) {
      audio = new Audio(`${SFX_BASE_PATH}${key}.mp3`);
      audio.preload = 'auto';
      sfxAudioPool[key] = audio;
    }
    audio.currentTime = 0;
    const baseVolume = SFX_VOLUMES[key] ?? 0.42;
    if (window.krisAudioMixer) window.krisAudioMixer.trackMedia(audio, baseVolume);
    else audio.volume = baseVolume;
    activeSfxAudio = audio;
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (typeof fallbackFn === 'function') fallbackFn();
      });
    }
  } catch {
    if (typeof fallbackFn === 'function') fallbackFn();
  }
}

function playSoundboardVoiceAndSfx(mode) {
  const key = mode;
  const fallbacks = {
    sigma: () => { playVineBoom(); playRizzChord(); },
    mogging: () => { playVineBoom(); playRizzChord(); },
    rizz: () => { playRizzChord(); },
    lockedin: () => { playPowerUp(); },
    delulu: () => { playBoing(); },
    cooked: () => { playVineBoom(); playWompWomp(); },
    unc: () => { playWompWomp(); },
    fanum: () => { playChaChing(); },
    npc: () => { playNpcBloop(); },
    sideeye: () => { playVineBoom(); },
    cinema: () => { playRizzChord(); },
    fire: () => { playPowerUp(); },
    cook: () => { playPowerUp(); playChaChing(); },
    grass: () => { playBoing(); },
    cry: () => { playWompWomp(); },
    skull: () => { playVineBoom(); },
    'metal-pipe': () => { playMetalPipe(); },
  };
  const fb = fallbacks[key] || playVineBoom;
  playExternalSfx(key, fb);
}

// Lore Terlarang Pop-Up Modal (Silly Apple + Vine Boom)
const loreOpenBtn = document.querySelector('#lore-open');
const loreDialog = document.querySelector('#lore-dialog');
if (loreOpenBtn && loreDialog) {
  loreOpenBtn.addEventListener('click', () => {
    addAura(-5000);
    playVineBoom();
    openDialog('lore-dialog');
    triggerShake(loreDialog);
  });
}

// Rick Roll Modal & Bonus Video Meme Fullscreen
const rickrollDialog = document.querySelector('#rickroll-dialog');
const rickrollVideo = document.querySelector('#rickroll-video');
const rickrollReplay = document.querySelector('#rickroll-replay');
const rickrollTriggers = document.querySelectorAll('#rickroll-btn, #sb-rickroll-btn');
const memeVideoOpenBtn = document.querySelector('#meme-video-open');
const memeVideoDialog = document.querySelector('#meme-video-dialog');
const memeVideo = document.querySelector('#meme-video');
const memeVideoReplay = document.querySelector('#meme-video-replay');

function enterVideoFullscreen(video) {
  if (!video) return;
  if (document.fullscreenElement === video || document.webkitFullscreenElement === video) return;
  if (video.requestFullscreen) {
    video.requestFullscreen().catch(() => {});
  } else if (video.webkitRequestFullscreen) {
    video.webkitRequestFullscreen();
  } else if (video.webkitEnterFullscreen) {
    try { video.webkitEnterFullscreen(); } catch {}
  }
}

function exitVideoFullscreen(video) {
  if (!video) return;
  if (document.fullscreenElement === video && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  } else if (document.webkitFullscreenElement === video && document.webkitExitFullscreen) {
    try { document.webkitExitFullscreen(); } catch {}
  } else if (video.webkitDisplayingFullscreen && video.webkitExitFullscreen) {
    try { video.webkitExitFullscreen(); } catch {}
  }
}

function stopOtherAudioForVideo() {
  if (typeof closeMemeDock === 'function') closeMemeDock();
  if (activeSfxAudio && !activeSfxAudio.paused) {
    activeSfxAudio.pause();
    activeSfxAudio.currentTime = 0;
  }
  // Keep the soundtrack running; the mixer ducks it while the video plays.
}

function playFullscreenModalVideo(dialog, video, volume = 0.6) {
  if (!dialog || !video) return;
  if (!dialog.open) dialog.showModal();
  video.currentTime = 0;
  if (window.krisAudioMixer) window.krisAudioMixer.trackMedia(video, volume, true);
  else video.volume = volume;
  video.play().catch(() => {});
  enterVideoFullscreen(video);
}

function bindFullscreenModalVideo(dialog, video, replayBtn, volume = 0.6) {
  if (!dialog || !video) return;
  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      stopOtherAudioForVideo();
      playFullscreenModalVideo(dialog, video, volume);
    });
  }
  video.addEventListener('ended', () => {
    exitVideoFullscreen(video);
  });
  dialog.addEventListener('close', () => {
    exitVideoFullscreen(video);
    video.pause();
    video.currentTime = 0;
  });
}

function openRickroll() {
  if (!rickrollDialog || !rickrollVideo) return;
  stopOtherAudioForVideo();
  addAura(-999);
  if (typeof recordTrap === 'function') recordTrap('rickroll');
  showToast('KENA RICKROLL DI UMUR 19!! (-999 AURA)');
  playFullscreenModalVideo(rickrollDialog, rickrollVideo, 0.6);
}

rickrollTriggers.forEach((btn) => {
  btn.addEventListener('click', openRickroll);
});
bindFullscreenModalVideo(rickrollDialog, rickrollVideo, rickrollReplay, 0.6);

if (memeVideoOpenBtn && memeVideoDialog && memeVideo) {
  memeVideoOpenBtn.addEventListener('click', () => {
    stopOtherAudioForVideo();
    playFullscreenModalVideo(memeVideoDialog, memeVideo, 0.7);
  });
  bindFullscreenModalVideo(memeVideoDialog, memeVideo, memeVideoReplay, 0.7);
}


// === WHOLE HOUSE MAD ENGINE (GEN ALPHA & GEN Z MEME HUB) ===
function playMetalPipe() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    [780, 1175, 1620, 2340].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i % 2 === 0 ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.86, ctx.currentTime + 0.55);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.62);
      osc.connect(gain);
      gain.connect(effectMaster);
      osc.start();
      osc.stop(ctx.currentTime + 0.65);
    });
    setTimeout(() => ctx.close(), 800);
  } catch {}
}

function playAchievementChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const effectMaster = ctx.createGain();
    effectMaster.gain.value = window.krisAudioMixer?.effectLevel() ?? 1;
    effectMaster.connect(ctx.destination);
    window.krisAudioMixer?.pulse();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = ctx.currentTime + i * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(gain);
      gain.connect(effectMaster);
      osc.start(t);
      osc.stop(t + 0.3);
    });
    setTimeout(() => ctx.close(), 700);
  } catch {}
}

const unlockedAchievements = new Set();
let achTimer = null;
function unlockAchievement(id, title, desc) {
  if (unlockedAchievements.has(id)) return;
  unlockedAchievements.add(id);
  const el = document.querySelector('#achievement-toast');
  const t = document.querySelector('#ach-title');
  const d = document.querySelector('#ach-desc');
  if (!el || !t || !d) return;
  t.textContent = title;
  d.textContent = desc;
  el.hidden = false;
  playAchievementChime();
  clearTimeout(achTimer);
  achTimer = setTimeout(() => { el.hidden = true; }, 3400);
}

// Quick SFX buttons in Soundboard
document.querySelectorAll('[data-sfx]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.sfx;
    if (window.innerWidth <= 720) closeMemeDock();
    if (key === 'metal-pipe') {
      playExternalSfx('metal-pipe', playMetalPipe);
      triggerShake(document.querySelector('#story'));
      addAura(-67);
      return;
    }
    playExternalSfx(key, playVineBoom);
  });
});

// Live Breaking Brainrot Ticker click -> random AI sticker + Vine Boom
const memeTicker = document.querySelector('#meme-ticker');
const tickerTrack = document.querySelector('#ticker-track');
if (tickerTrack) {
  const baseGroup = tickerTrack.querySelector('.ticker-group');
  if (baseGroup) {
    const cloneGroup = baseGroup.cloneNode(true);
    cloneGroup.setAttribute('aria-hidden', 'true');
    tickerTrack.append(cloneGroup);
    let tickerPaused = false;
    if (memeTicker && matchMedia('(hover: hover)').matches) {
      memeTicker.addEventListener('mouseenter', () => { tickerPaused = true; });
      memeTicker.addEventListener('mouseleave', () => { tickerPaused = false; });
    }
    startMarqueeLoop({
      trackEl: tickerTrack,
      groupEl: baseGroup,
      speed: 72,
      isPaused: () => tickerPaused
    });
  }
}
if (memeTicker) {
  const triggerTickerMeme = () => {
    const modes = Object.keys(memePresets);
    const pick = modes[Math.floor(Math.random() * modes.length)];
    addAura(67);
    triggerMemePop(pick, true);
  };
  memeTicker.addEventListener('click', triggerTickerMeme);
  memeTicker.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); triggerTickerMeme(); }
  });
}

// Chaos Mode + Combo Counter + Click Sparks + Attention Span Helper Mini-Game
let chaosActive = false;
let chaosNotifTimer = null;
let comboCount = 0;
let comboResetTimer = null;
const chaosToggleBtn = document.querySelector('#chaos-toggle');
const chaosDockBtn = document.querySelector('#chaos-dock-btn');
const comboHud = document.querySelector('#combo-hud');
const subwayWidget = document.querySelector('#subway-widget');
const subwayRunner = document.querySelector('#subway-runner');
const subwayObs = document.querySelector('#subway-obs');
const subwayJumpBtn = document.querySelector('#subway-jump');
const subwayCloseBtn = document.querySelector('#subway-close');
const subwayScoreEl = document.querySelector('#subway-score');
let subwayScore = 0;
const obsLabels = ['160cm', 'Fanum Tax', 'Gladi', 'NPC', 'L+Ratio'];
let obsIdx = 0;

const sparkWords = ['6-7', 'NO CAP', 'W RIZZ', 'LOCKED IN', 'FR FR', 'SKIBIDI', '+100 AURA', 'MOGGED', 'UNC 19', 'PEAK', 'COOKING'];
const chaosNotifs = [
  '📱 Valen: "woy cepet buka suratnya bro"',
  '⚠️ Sistem: Terdeteksi 0% Chill di Chapter 4',
  '🔥 Breaking: Mewing streak Christian tembus 19 tahun',
  '💀 Alert: Tombol 160cm kabur lagi ke Ohio',
  '🏆 Info Valid: Marbot kehormatan +9999 aura aktif'
];
let notifIdx = 0;

function setChaosMode(on) {
  chaosActive = Boolean(on);
  document.body.classList.toggle('chaos-active', chaosActive);
  if (chaosToggleBtn) {
    chaosToggleBtn.setAttribute('aria-pressed', String(chaosActive));
    chaosToggleBtn.textContent = chaosActive ? '🔥 Chaos ON' : '⚡ Chaos';
  }
  if (chaosDockBtn) chaosDockBtn.textContent = chaosActive ? '🔥 Chaos ON' : '⚡ Chaos Mode';
  if (subwayWidget) subwayWidget.hidden = !chaosActive;
  clearInterval(chaosNotifTimer);
  if (chaosActive) {
    unlockAchievement('whole-house-mad', 'Whole House Mad!', 'Mode Sarang Meme Gen Alpha & Gen Z aktif!');
    playExternalSfx('lockedin', playAirhorn);
    triggerMemePop('cook', false);
    chaosNotifTimer = setInterval(() => {
      if (chaosActive && !document.hidden) {
        showToast(chaosNotifs[notifIdx % chaosNotifs.length], 3200);
        notifIdx++;
      }
    }, 10500);
  } else {
    showToast('Chaos Mode dimatikan. Balik mode santai dulu.', 2400);
  }
}

if (chaosToggleBtn) chaosToggleBtn.addEventListener('click', () => setChaosMode(!chaosActive));
if (chaosDockBtn) chaosDockBtn.addEventListener('click', () => {
  if (window.innerWidth <= 720) closeMemeDock();
  setChaosMode(!chaosActive);
});
if (subwayCloseBtn && subwayWidget) subwayCloseBtn.addEventListener('click', () => { subwayWidget.hidden = true; });
if (subwayJumpBtn && subwayRunner) {
  const doJump = () => {
    if (subwayRunner.classList.contains('is-jumping')) return;
    subwayRunner.classList.add('is-jumping');
    playBoing();
    subwayScore += 19;
    if (subwayScoreEl) subwayScoreEl.textContent = `Skor: ${subwayScore}`;
    addAura(19);
    if (subwayObs) {
      obsIdx = (obsIdx + 1) % obsLabels.length;
      subwayObs.textContent = obsLabels[obsIdx];
    }
    setTimeout(() => subwayRunner.classList.remove('is-jumping'), 360);
  };
  subwayJumpBtn.addEventListener('click', doJump);
  const stage = document.querySelector('#subway-stage');
  if (stage) stage.addEventListener('click', doJump);
}

document.addEventListener('click', event => {
  if (!chaosActive) return;
  if (effectsEnabledForStory()) {
    const spark = document.createElement('span');
    spark.className = 'meme-spark';
    spark.textContent = sparkWords[Math.floor(Math.random() * sparkWords.length)];
    spark.style.left = `${event.clientX}px`;
    spark.style.top = `${event.clientY}px`;
    spark.style.setProperty('--r', `${Math.floor(Math.random() * 24 - 12)}deg`);
    document.body.append(spark);
    setTimeout(() => spark.remove(), 960);
  }
  comboCount++;
  clearTimeout(comboResetTimer);
  if (comboHud && comboCount >= 3) {
    const rank = comboCount >= 15 ? 'WHOLE HOUSE MAD!!' : comboCount >= 10 ? 'MAX BRAINROT!' : comboCount >= 5 ? 'LOCKED IN!' : 'COMBO!';
    comboHud.textContent = `${comboCount}x ${rank}`;
    comboHud.hidden = false;
    if (comboCount === 15) {
      triggerStickerRain();
      unlockAchievement('combo-15', '15x Brainrot Combo', 'Tembus 15 klik cepat di Chaos Mode!');
    }
  }
  comboResetTimer = setTimeout(() => {
    comboCount = 0;
    if (comboHud) comboHud.hidden = true;
  }, 1900);
});

// Gacha Aura 19 (3-Reel Slot Machine Stiker AI)
const gachaDialog = document.querySelector('#gacha-dialog');
const gachaSpinBtn = document.querySelector('#gacha-spin-btn');
const gachaResult = document.querySelector('#gacha-result');
const gachaOpenBtns = document.querySelectorAll('#gacha-open-btn, #gacha-open-finale');
let gachaSpinning = false;

gachaOpenBtns.forEach(btn => btn.addEventListener('click', () => {
  closeMemeDock();
  openDialog('gacha-dialog');
}));

if (gachaSpinBtn && gachaResult) {
  gachaSpinBtn.addEventListener('click', () => {
    if (gachaSpinning) return;
    gachaSpinning = true;
    gachaSpinBtn.disabled = true;
    unlockAchievement('kang-gacha', 'Kang Gacha Lv.19', 'Mencoba peruntungan di Mesin Gacha Aura.');
    const reels = [0, 1, 2].map(i => document.querySelector(`#gacha-reel-${i}`));
    const slots = document.querySelectorAll('.gacha-slot');
    slots.forEach(s => s.classList.add('is-spinning'));
    gachaResult.textContent = 'Lagi muter nasib aura lu...';

    let ticks = 0;
    const spinIv = setInterval(() => {
      ticks++;
      reels.forEach(img => {
        if (img) img.src = allStickerAssets[Math.floor(Math.random() * allStickerAssets.length)];
      });
      if (ticks >= 11) {
        clearInterval(spinIv);
        slots.forEach(s => s.classList.remove('is-spinning'));
        const picks = [0, 1, 2].map(() => allStickerAssets[Math.floor(Math.random() * allStickerAssets.length)]);
        if (Math.random() < 0.22) picks[1] = picks[0];
        if (Math.random() < 0.14) picks[2] = picks[0];
        picks.forEach((src, i) => { if (reels[i]) reels[i].src = src; });

        if (picks[0] === picks[1] && picks[1] === picks[2]) {
          addAura(6700);
          gachaResult.textContent = 'JACKPOT 3 SAMA!! +6700 AURA · KENA RICKROLL!!';
          openRickroll();
        } else if (picks[0] === picks[1] || picks[1] === picks[2] || picks[0] === picks[2]) {
          addAura(1000);
          gachaResult.textContent = 'W PULL (2 SAMA)! +1000 AURA · KENA RICKROLL!!';
          openRickroll();
        } else if (picks.some(p => p.includes('cooked') || p.includes('cry') || p.includes('grass'))) {
          addAura(-500);
          playExternalSfx('metal-pipe', playMetalPipe);
          triggerShake(gachaDialog);
          gachaResult.textContent = 'ZONK! Kena Metal Pipe (-500 AURA). Coba spin lagi unc!';
        } else {
          addAura(190);
          playVineBoom();
          gachaResult.textContent = 'Campur aduk (+190 AURA). Lumayan buat pemanasan umur 19!';
        }
        gachaSpinning = false;
        gachaSpinBtn.disabled = false;
      }
    }, 85);
  });
}

// Secret Keyboard Cheat Codes (unc, sigma, pipe, wowo, cook)
let cheatBuf = '';
document.addEventListener('keydown', e => {
  if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.key.length === 1 && /[a-z]/i.test(e.key)) {
    cheatBuf = (cheatBuf + e.key.toLowerCase()).slice(-6);
    if (cheatBuf.endsWith('sigma')) { cheatBuf = ''; addAura(1000); triggerMemePop('mogging', true); }
    else if (cheatBuf.endsWith('pipe')) { cheatBuf = ''; playExternalSfx('metal-pipe', playMetalPipe); triggerShake(document.querySelector('#story')); }
    else if (cheatBuf.endsWith('wowo')) { cheatBuf = ''; addAura(670); triggerMemePop('fire', true); }
    else if (cheatBuf.endsWith('cook')) { cheatBuf = ''; addAura(999); triggerMemePop('cook', true); }
    else if (cheatBuf.endsWith('unc')) { cheatBuf = ''; addAura(19); triggerMemePop('unc', true); }
  }
});

// Hook extra achievements on letter open
const letterOpenHook = document.querySelector('#letter-open');
if (letterOpenHook) {
  letterOpenHook.addEventListener('click', () => {
    unlockAchievement('w-brother', 'W Brother', 'Buka titipan surat tulus di Chapter 5.');
  });
}
