# Kebun Teras Pagi (v3)

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/vyan0089-afk/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/vyan0089-afk/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

Kebun terasering di lereng pagi: air yang disiram di teras atas mengalir
ke bedeng di bawahnya, teras atas dingin dan lambat tapi tanamannya mahal,
teras bawah panas dan cepat. Tanam dengan melihat ramalan cuaca, penuhi
pesanan pasar berdeadline, dan kumpulkan 900 Koin sebelum Festival Panen
di Hari 21.

## Cara main

- **Tanam:** klik benih di panel kanan (atau tekan 1–0), lalu klik bedeng
  kosong. Tanam memakai 1 energi.
- **Siram:** pilih alat Siram (W), klik bedeng. Kaleng Tembaga +3 lembap,
  Perak +4, Emas +5. Siram teras atas memberi +1 lembap ke bedeng tepat
  di bawahnya (kaskade).
- **Panen:** pilih alat Panen (H), klik bedeng berlabel PANEN!. Panen
  memakai 1 energi dan mengurangi kesuburan bedeng.
- **Kompos:** pilih alat Kompos (K), klik bedeng kosong — kesuburan penuh.
  Kompos didapat 1 tiap 3 panen.
- **Tanam pendamping:** tanaman tertentu tumbuh 50% lebih cepat bila
  tetangganya tanaman pendampingnya (mis. Bayam–Wortel, Cabai–Tomat).
- **Lebah:** bunga matahari mekar memanggil lebah yang mempercepat
  bedeng tetangga.
- **Hama:** ulat dan siput (saat hujan) membekukan pertumbuhan — klik
  untuk mengusirnya, gratis.
- **Pesanan pasar:** selesai otomatis begitu inventaris panen mencukupi —
  hadiah 1,5× harga. Pesanan kedaluwarsa diganti.
- **Jual:** tombol "JUAL SEMUA (S)" — harga bergerak tiap hari, tanaman
  bonus musim +50%.
- **Akhiri hari:** tombol "AKHIRI HARI" atau Spasi. Energi 30 aksi
  per hari. Hujan menyiram semua bedeng gratis.

## Kontrol

| Tombol | Fungsi |
|---|---|
| Klik mouse | Pilih benih/alat, kerjakan bedeng |
| 1–0 | Pilih benih |
| W / H / K | Siram / Panen / Kompos |
| Spasi | Akhiri hari |
| P | Jeda |
| M | Suara on/off |
| S | Jual semua panen |
| U | Upgrade kaleng |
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

- 24 bedeng di 4 teras beriklim mikro (atas dingin/lambat, bawah panas/cepat).
- 10 tanaman dengan jadwal panen berbeda (2–6 hari), 6 tahap tumbuh yang
  terlihat, tanaman pendamping, dan lebah.
- Kaskade air antar teras: siram atas mengairi bawah.
- Tanah bermemori: kelembapan 0–4 dan kesuburan 0–2 terbawa antar hari.
- 3 musim (Semi, Kemarau, Hujan) + kalender 21 hari + ramalan cuaca 2 hari.
- 4 pesanan pasar berdeadline, harga harian bergerak ±20%, tanaman bonus
  musim +50%.
- Cuaca harian (cerah/berawan/hujan/deras), hama ulat & siput, kompos,
  upgrade kaleng, 6 pencapaian.
- Langit pagi animasi: matahari rendah, awan bergerak, kabut, hujan;
  partikel air, kaskade, dan kilau panen.
- Suara sintetis WebAudio (tanam, siram, panen, koin, menang, kalah).
- Skor terbaik tersimpan lokal.

## Batasan yang diketahui

- Game 2D canvas, tanpa aset gambar/suara eksternal — semua digambar
  dan dibunyikan dari kode.
- Perlu browser desktop (Chrome) untuk bermain; tidak ada versi mobile.
