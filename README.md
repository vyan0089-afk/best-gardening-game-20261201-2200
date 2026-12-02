# Kebun Senja — Taman Pasar Musim (v2)

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/vyan0089-afk/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/vyan0089-afk/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Tukang kebun pasar di bawah langit senja: tanam mengikuti pesanan
berdeadline dan bonus musim, di atas tanah yang mengingat air dan
kesuburannya, sementara harga pasar bergerak tiap hari. Raih 900 Koin
sebelum Festival Panen di Hari 21.

## Cara main

- **Tanam:** klik benih di bar bawah (atau tekan 1–8), lalu klik bedeng
  kosong. Benih dibeli dengan koin; tanam memakai 1 energi.
- **Siram:** pilih alat 💧 Siram (W), klik bedeng. Tanaman hanya tumbuh
  bila tanahnya basah. Hujan menyiram semua bedeng gratis; hari panas
  mengeringkan tanah 2× lebih cepat.
- **Panen:** pilih alat 🧺 Panen (E), klik tanaman matang (berkilau,
  label PANEN!). Panen memakai 1 energi dan mengurangi kesuburan.
- **Kompos:** pilih alat 🍂 Kompos (C), klik bedeng — kesuburan +1 dan
  tumbuh +1 langsung (atau suburkan bedeng kosong). Kompos didapat 1
  tiap 3 panen.
- **Hama:** ulat (Semi/Kemarau) dan siput (Hujan) memakan pertumbuhan —
  klik bedeng berhama dengan alat apa pun untuk mengusirnya (1 energi).
- **Pesanan pasar:** klik kartu pesanan bila panenmu cukup — hadiah
  1,5× harga. Pesanan kedaluwarsa hilang.
- **Jual:** klik "Jual Semua Panen" atau klik item panen untuk menjual
  per jenis — harga bergerak tiap hari, tanaman bonus musim +50%.
- **Toko:** upgrade kaleng (Tembaga +3, Perak +4 kelembapan) dan
  perluasan +6 bedeng (150 koin).
- **Akhiri hari:** tombol "Akhiri Hari ▶" atau Spasi. Energi 20 aksi
  per hari.

## Kontrol

| Tombol | Fungsi |
|---|---|
| Klik mouse | Pilih alat/benih/pesanan, kerjakan bedeng |
| 1–8 | Pilih benih |
| Q / W / E / C | Tanam / Siram / Panen / Kompos |
| Spasi / Enter | Akhiri hari / lanjut / mulai |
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

- 8 tanaman dengan jadwal panen berbeda (2–6 hari), harga dan musim
  favorit masing-masing.
- 18 bedeng (12 + 6 perluasan) dengan kelembapan dan kesuburan yang
  terbawa antar hari; lebah dari bunga matahari matang mempercepat
  bedeng tetangga.
- 3 musim yang TERLIHAT (langit, tanah, cuaca berubah) + kalender musim
  21 hari; tanaman bonus tiap musim +50%.
- 4 pesanan pasar berdeadline dengan hadiah 1,5×; harga harian bergerak
  ±20% dengan panah naik/turun.
- Cuaca harian (cerah/hujan/panas/berangin), hama ulat & siput, kompos,
  upgrade kaleng, 6 pencapaian.
- Langit senja animasi: matahari rendah, awan bergerak, lampion,
  kunang-kunang, hujan; partikel tetes air dan kilau panen.
- Suara sintetis WebAudio (tanam, siram, panen, koin, pesanan, festival).
- Skor terbaik tersimpan lokal.

## Batasan yang diketahui

- Game 2D canvas, tanpa aset gambar/suara eksternal — semua digambar
  dan dibunyikan dari kode.
- Perlu browser desktop (Chrome) untuk bermain; tidak ada versi mobile.
