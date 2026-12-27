# Christian, spare the universe.

ChatGPT edition. An independent birthday website built beside the existing Gemini version.

## Buka dan lanjutkan website

Ekstrak ZIP, lalu buka `index.html` dari folder hasil ekstrak di browser. Untuk mengedit, buka seluruh folder di VS Code atau editor lain. Tidak perlu instalasi atau build. Pertahankan struktur folder agar semua aset tetap terbaca.

- `index.html` untuk teks, tombol, dan struktur adegan.
- `styles.css`, `ambience.css`, dan `story-motion.css` untuk tampilan dan animasi.
- `app.js` untuk interaksi, album, caption foto, dan reaksi meme. `ambience.js` mengatur musik dan efek suasana.
- `assets/` berisi foto yang dipakai website, stiker, video, dan efek suara.

Kalau ingin preview lewat server lokal, jalankan `python3 -m http.server 4173` dari folder ini lalu buka `http://localhost:4173`. Google Fonts dan tautan arsip YouTube memerlukan internet. Tampilan tetap punya font cadangan saat offline.

## Publish to GitHub Pages

1. Create a repository and upload the contents of **this directory** to its root, including `assets` and `.nojekyll`.
2. Open repository Settings, Pages.
3. Under Build and deployment, select Deploy from a branch, `main`, `/ (root)`, then Save.
4. Wait for GitHub to show the published link. Share it privately with Valen first to check the actual laptop/phone.

Do not upload the whole parent directory, the chat ZIP, or original photos. The optimized selected photos here are sufficient.

The site and its photos can be accessed by anyone who has the published URL. `noindex` discourages search indexing; it is not access control.

## Content

The main story makes sense without knowing Fate. The optional Mordred detour is personal to Christian. The private-moment letter is optional to open; it is not password protected.

The universe exchange uses the two WhatsApp messages supplied by Eral. The photo captions are written for the site.

The selected supplied images have been resized, encoded as WebP and stripped of source metadata. Original files remain in the parent directory. `assets/selection.json` records the original filenames for future edits.

See `DESIGN.md` for design decisions and `REVIEW.md` for verification evidence.

## Musik dan efek

Soundtrack yang disediakan tersimpan di `assets/music/kita-ke-sana.mp3`. Pastikan penggunaan dan publikasi audio memiliki izin yang sesuai.

Tombol Musik membuka kontrol putar/jeda, ulang dari awal, volume, dan pemilih file audio lokal untuk mencoba lagu. Memilih file lokal tidak menyalinnya ke project atau mengunggahnya. Musik mencoba autoplay saat halaman dibuka; jika browser memblokir audio bersuara, musik mencoba lagi pada klik/tap atau interaksi keyboard pertama. Volume awal backsound 18%, sedangkan efek/video 70% dari level masing-masing. Musik berulang dan tetap berjalan antar-chapter, serta mengecil otomatis saat soundboard atau video aktif tanpa menghentikan lagu.

Tombol Efek mematikan partikel dan confetti. Reduced motion mematikan animasi; efek juga dijeda ketika tab tidak terlihat.

Website berbahasa Indonesia dan terdiri dari enam bagian yang dibuka berurutan, dari sampul paket hingga kartu ulang tahun dan album.

## Sumber meme untuk pilihan cerita

- Chill Guy, gambar Phillip Banks dari [arsip unggahan asli](https://knowyourmeme.com/photos/2897913-just-a-chill-guy-my-new-character). Bingkai postingan dan latar dilepas untuk PNG lokal. Audio pendek dari [Myinstants](https://www.myinstants.com/en/instant/chill-guy-14363/).
- Fat Teto, [GIF meme dari Tenor](https://tenor.com/view/fat-teto-teto-fatass-teto-fatteto-gif-3179709170918698747) dan [cuplikan suara Kasane Teto](https://www.myinstants.com/en/instant/kasane-teto-9241/).
- Rigby, [PNG dari PNGAAA](https://www.pngaaa.com/detail/4364780). Reaksi penggaris memakai [Vine Boom HD](https://www.myinstants.com/en/instant/vine-boom-hd-80742/) dan [cuplikan Rigby dari Regular Show](https://www.myinstants.com/en/instant/stop-talking-regular-show/).
- Klip OIIA, gabungan [animasi XertXetin](https://giphy.com/gifs/oiia-oiiaoiia-sBl9SjHCuh7tIj9slm) dan [efek suara Myinstants](https://www.myinstants.com/en/instant/oiia-oiia-sound-92058/). Kedua jalur disimpan bersama di MP4 lokal.
