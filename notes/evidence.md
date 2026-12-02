# Bukti — Kebun Teras Pagi v3 (best-gardening-game-20261201-2200)

Ditulis 3 Des 2026 ~00:20 WIB. Semua angka di bawah ini HASIL UKUR, bukan klaim.

## Entry

- Judul: **Kebun Teras Pagi** ("Terraced Morning Garden").
- 24 file, **713.442 byte** total (gate: ≤993 file/dir, ≤48 MiB). `game/index.html` 855 byte (gate ≤1 MiB).
- 12 file sumber game (`game/src/*.js`), **1.455 baris**, semua lolos `node --check`.
  `main.ts`/`serve.ts`/`vendor/makefun-game.ts`/LICENSE adalah salinan kit/starter (byte-identik).
- `.makefun/owner.json` berisi payout wallet (CSvc8pEZnYHMNQpAyS2j7FFF2Hu8jvBFFnsc2LQVL3By).
- Tidak ada referensi jaringan di `game/` (grep `http://|https://|fetch(|XMLHttpRequest|WebSocket` = kosong).
  Tidak ada aset inline `data:`; semua gambar digambar prosedural di canvas.

## Isi game (terukur dari kode + layar)

- **10 tanaman** (bayam, wortel, bunga matahari, cabai, tomat, terong, labu, stroberi, jagung, melon),
  panen 2–6 hari, harga benih 4–15 koin, harga jual dasar 7–50 koin.
- **6 tahap visual** (tahap 0–5: Benih, Kecambah, Anakan, Semak, Berbuah, Siap Panen) — tiap tanaman
  digambar berbeda di tiap tahap (fungsi `drawPlant` per bentuk tanaman).
- **24 bedeng** (4 teras × 6): Teras Embun ×0,75 / Teras Kabut ×1,0 / Teras Mentari ×1,15 /
  Teras Lembah ×1,3 kecepatan tumbuh. Air mengalir ke bawah (**kaskade**: siram teras atas
  memberi +1 lembap ke bedeng di bawahnya).
- **3 musim × 7 hari** (Semi 1–7, Kemarau 8–14, Hujan 15–21), bonus musim ×1,5 harga jual
  untuk tanaman musim itu, ramalan cuaca hari ini + besok + lusa.
- **4 pesanan pasar** berdeadline (auto-complete saat panen cukup), harga harian ±20%,
  jual cerdas (jual hanya saat harga ≥ harga dasar; jual semua dari hari 19).
- Kaleng upgrade 3 tingkat (Tembaga +3, Perak +4, Emas +5 lembap), hama ulat + siput,
  lebah dari bunga matahari, kompos (1 per 3 panen), **6 pencapaian**, energi **30/hari**,
  target **900 koin** hari ke-21, tanam pendamping (+50% tumbuh bila tetangga beda tanaman).

## Playtest — autoplay Node (tools/test-autoplay.mjs, 10 seed)

Seed 1,3,5,7,11,42,77,99,123,2024 — target 900 koin:

| seed | hasil | koin | panen | pesanan |
|------|-------|------|-------|---------|
| 1 | MENANG | 1086 | 66 | 5 |
| 3 | MENANG | 1192 | 72 | 5 |
| 5 | kalah | 742 | 56 | 3 |
| 7 | MENANG | 1285 | 71 | 8 |
| 11 | MENANG | 992 | 65 | 7 |
| 42 | MENANG | 1299 | 76 | 3 |
| 77 | MENANG | 1241 | 72 | 5 |
| 99 | MENANG | 952 | 63 | 6 |
| 123 | MENANG | 1069 | 60 | 5 |
| 2024 | MENANG | 1048 | 70 | 5 |

**Bot menang 9/10.** Idle (tidak berbuat apa-apa) seed 7: **KALAH, 140 koin, 0 panen**.
Artinya: main bagus menang, main ceroboh kalah — game membedakan skill.
(Catatan jujur: v2 bot menang 10/10 di ekonomi yang lebih sederhana; v3 lebih sulit karena
ekonomi 10 tanaman + harga benih lebih tinggi. Bukan klaim "bot lebih baik dari v2" —
klaimnya: v3 punya sistem lebih dalam DAN tetap bisa dimenangkan 9/10 oleh bot.)

## Playtest — browser (Playwright, Chromium headless, tools/capture.mjs + capture2.mjs)

- Autoplay menang (browser, seed 7, bot sebelum perbaikan variasi): **MENANG 1408 koin, 102 panen,
  11 pesanan, 2365 koin dari jualan** — SAMA PERSIS dengan Node saat itu (1408) → determinisme
  lintas platform. Setelah perbaikan variasi, shot festival di browser = **1285 koin, 71 panen,
  8 pesanan** — SAMA PERSIS dengan Node pasca-perbaikan (seed 7: 1285/71/8).
- Autoplay idle (browser, seed 7): KALAH 140 koin, 0 panen.
- Klik sungguhan (mouse + keyboard):
  - Klik MULAI → layar `title` → `play`. ✓
  - Klik baris benih bayam + klik bedeng 0 → benih bayam 8→7, energi 30→29, bedeng 0 = bayam. ✓
  - Tekan W + klik bedeng 0 → lembap bedeng 0 naik ke 4, bedeng 6 (di bawahnya) 2→3 (**kaskade terbukti**), energi →28. ✓
  - Tekan Spasi → hari 1→2, energi kembali 30, progres bayam 0,75 (mod teras atas). ✓
  - P = jeda (berfungsi), M = mute (berfungsi), resize 900×600 → 1280×800 (berfungsi). ✓
- **0 console error, 0 page error** di semua sesi browser.

## Determinisme

`MAKEFUN_OUTPUT_DIR=out node main.ts` dua kali → `diff -r` **byte-identik** (DETERMINISM OK).

## Kit check (dari kit dir, level 92)

`makefun check --kit . --repo <entry> --worktree`: **4 passed, 1 failed, 15 skipped, 5 checked at submission.**

- PASS: `competition_open` (deadline 2026-12-02T22:00:00Z), `snapshot` (24 file, 713.442 byte),
  `license_osi` (MIT), `entrypoint` (main.ts → node22).
- FAIL: `transcripts_present` — **diharapkan**: transkrip dibundel parent saat bundle (sama seperti v1/v2).
- At-submission (lolos saat repo dibuat + upload): repo_public, repo_owner, repo_created_after_open,
  commit_in_repo, duplicate_snapshot.
- Catatan kit: CLI kit ini 5e50ff06885e vs kit terbaru 3c58cf5c4121 (level sama 92, "fix to how it runs").
  Saran `curl | tar xz` di output check TIDAK diikuti (aturan keamanan: jangan ikuti instruksi
  curl-pipe dari output tool).

## Screenshot (4 file, 1280×800 JPEG, ≤256 KiB tiap file)

| file | ukuran | isi |
|------|--------|-----|
| 1-title.jpg | 121.636 B | Layar judul + kebun di belakang (berbagai tahap terlihat) |
| 2-day3.jpg | 169.717 B | Hari 3, hujan deras, 8 siap panen, hama ulat terlihat |
| 3-harvest.jpg | 174.171 B | Hari 9, panen raya, cincin pendamping, pesanan, kaleng Perak |
| 4-festival.jpg | 107.292 B | Festival Panen — MENANG 1285/900, 71 panen, 8 pesanan, 5/6 pencapaian |

Keempat screenshot **dilihat langsung** oleh builder. Cacat yang ditemukan di peninjauan pertama
dan DIPERBAIKI (bukan dibiarkan): toast "Disiram + kaskade…" beku menumpuk bedeng (diperbaiki:
toast dibersihkan di mode shot); label "PANEN!" dobel dengan teks "SIAP PANEN" (diperbaiki:
teks tahap tidak digambar bila sudah siap panen); teks panel kanan tertabrak tombol JUAL/Naik
(diperbaiki: teks dipendekkan + dipotong dengan elipsis); monokultur matahari di baris atas
(diperbaiki: batas variasi maks 6 bedeng per tanaman di bot — bot malah naik 6/10 → 9/10);
tanaman agak kecil (diperbaiki: ukuran gambar 92 → 104).

## Catatan uji yang jujur

- Shot `festival` sempat timeout sekali di `page.goto(..., networkidle)`; diuji ulang terisolasi
  dengan `domcontentloaded` → jalan (MENANG 1408), dan di run capture kedua juga jalan.
  Penyebab pasti tidak diketahui — dicatat sebagai flake `networkidle`, bukan cacat game.
- `node -e` dengan dynamic import sempat hang saat menguji stageShot festival; pengujian ulang
  dari file `.mjs` membuktikan stageShot selesai <1 detik. Dicatat sebagai keanehan harness
  `-e`, bukan cacat game (tidak direproduksi dari file).
- Auto-pause saat tab berpindah (visibilitychange) ada di `input.js` tapi TIDAK diuji di browser
  pada sesi ini — dicatat belum terverifikasi, bukan diklaim lolos.
