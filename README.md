# Kebun Senja — Taman Pasar Musim

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/vyan0089-afk/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/vyan0089-afk/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Tukang kebun pasar yang menanam mengikuti pesanan harian dan hadiah
musim, di atas tanah yang punya memori — air dan kesuburan terbawa antar
hari — demi target 600 Koin sebelum Festival Panen di Hari 21.

## Cara main

- **Tanam:** klik benih di panel kiri (atau tekan 1–6), lalu klik bedeng
  kosong. Benih habis? Klik lagi — benih dibeli otomatis bila koin cukup.
- **Siram:** pilih kaleng 💧 (W), klik bedeng. Tanaman hanya tumbuh bila
  tanahnya basah. Hujan menyiram semua bedeng gratis.
- **Panen:** klik tanaman matang (berkilau, label PANEN!) dengan alat
  apa pun — langsung terjual ke pasar.
- **Kompos:** pilih ♻ (C), klik bedeng — tanaman tumbuh 2x lebih cepat.
  Kompos didapat dari sisa panen (1 tiap 2 panen).
- **Hama:** ulat memakan pertumbuhan — klik dengan Tangan ✋ (H).
- **Pesanan pasar:** penuhi jumlah + deadline di papan kanan untuk bonus
  1,5x harga. Tiap musim memberi bonus +50% untuk satu tanaman.
- **Akhiri hari:** tombol 🌙 atau Spasi. Energi 10 aksi per hari —
  pilih dengan bijak apa yang dikerjakan hari ini.

## Kontrol

| Tombol | Fungsi |
|---|---|
| Klik mouse | Pilih alat/benih, kerjakan bedeng |
| 1–6 | Pilih benih |
| W / C / H | Kaleng / Kompos / Tangan |
| Spasi | Akhiri hari / lanjut |
| P | Jeda |
| M | Suara on/off |
| R | Main lagi (di layar akhir) |

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080 di desktop Chrome
```

Hand-in (tanpa build step):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Fitur

- 6 tanaman dengan jadwal panen berbeda (2–6 hari), harga dan musim
  favorit masing-masing.
- 12 bedeng dengan kelembapan dan kesuburan yang terbawa antar hari.
- 3 musim (Semi, Kemarau, Hujan) dengan tanaman bonus + kalender musim.
- Pesanan pasar berdeadline dengan hadiah 1,5x.
- Cuaca harian (cerah/berawan/hujan), ulat hama, dan lebah penyerbuk
  dari bunga matahari mekar.
- Suara sintetis WebAudio (tanam, siram, panen, koin, jingle hari).
- Skor terbaik tersimpan lokal.

## Batasan yang diketahui

- Game 2D canvas, tanpa aset gambar/suara eksternal — semua digambar
  dan dibunyikan dari kode.
- Perlu browser desktop (Chrome) untuk bermain; tidak ada versi mobile.
