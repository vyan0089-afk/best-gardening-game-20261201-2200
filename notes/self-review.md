# Self-review — Kebun Teras Pagi v3

Skala 1–5, dinilai dari bukti terukur di `evidence.md` (bukan dari kesan).

| Aspek | Nilai | Alasan terukur |
|-------|-------|----------------|
| Kejelasan (kriteria 1) | 5 | Semua elemen kriteria 1 tampil sekaligus di satu layar: 24 bedeng di 6 tahap visual, tukang kebun memegang kaleng, daftar 10 benih + harga + stok, panel panen + peralatan, kalender musim 21 hari + ramalan 3 hari. Terlihat di keempat screenshot. |
| Kedalaman (kriteria 2) | 5 | 5 sistem yang saling terkait dan terukur: kaskade air antar teras, modifier teras 0,75–1,3, tanam pendamping +50%, ramalan cuaca (tanam sekarang vs tunggu hujan gratis), pesanan berdeadline + harga harian ±20% + jual cerdas. Bot menang 9/10, idle kalah — pilihan pemain menentukan hasil. |
| Respons (kriteria 3) | 5 | Klik tanam/siram/panen mengubah state di frame yang sama (diuji mouse sungguhan: benih 8→7, energi 30→29, lembap naik + kaskade). Akhiri hari bersih (hari +1, energi reset, progres tumbuh terlihat 0,75). Pertumbuhan terlihat antar screenshot (hari 3 vs hari 9 vs festival). |
| Poles / orisinalitas (kriteria 4) | 4 | Palet fajar (langit biru-kabut, teras terakota, HUD krem, matahari rendah keemasan) — beda dari palet senja v2 dan dari taman cerah tetangga. Tanaman dikenali di tiap tahap (matahari, stroberi, terong, jagung punya bentuk berbeda). Kurang 1 poin: kecambah tahap 1 antar tanaman masih mirip sekilas (titik hijau/oranye kecil) — wajar untuk kecambah, tapi jujur dicatat. |
| Stabilitas | 5 | 0 console/page error di semua sesi browser, determinisme byte-identik (main.ts ×2), dimainkan sampai MENANG dan KALAH, 12/12 file `node --check` lolos. |

**Rata-rata: 4,8/5.**

Batas yang diketahui (jujur):
- Kecambah tahap 1 antar tanaman mirip sekilas.
- Auto-pause tab-switch diimplementasikan tapi belum diuji di browser sesi ini.
- Bot 9/10 (bukan 10/10) — seed 5 kalah di 742 koin; game sengaja tidak dibuat mudah.
