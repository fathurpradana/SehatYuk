# Business Requirements Document (BRD) — SehatYuk Padang v4.0

**Nama Proyek:** SehatYuk Padang — *Asisten Diet Proporsi Tubuh Ideal, Analisis Gizi Kuliner Padang & Pemantau Gula Harian*  
**Versi Dokumen:** 4.0 (Pembaruan Fokus Wilayah Kota Padang, Referensi Ilmiah Resmi & 4 Fitur Unggulan AI/Lokal)  
**Platform:** Web Application (Laravel 13 + React 19 + Tailwind CSS v4) & Mobile Application (Flutter) terhubung ke **1 REST API Laravel (`/api/v1`) & 1 Database Supabase PostgreSQL**  
**Wilayah Fokus:** Kota Padang, Sumatera Barat  

---

## 1. Latar Belakang & Tujuan Proyek
Kota Padang dan Sumatera Barat dikenal luas dengan kekayaan kuliner tradisionalnya (*Nasi Padang, Rendang, Gulai, Sate Padang, Soto Padang, Teh Talua, Bubur Kampiun, Es Tebak, Lamang Tapai*). Meski lezat dan mudah diakses sehari-hari oleh masyarakat dan mahasiswa di Padang, banyak hidangan lokal tersebut memiliki kepadatan kalori, santan, serta gula tambahan yang tinggi jika dikonsumsi tanpa kontrol porsi.

**SehatYuk Padang v4.0** hadir sebagai asisten digital kesehatan berbasis **Web & Mobile** yang:
1. Membantu masyarakat umum & mahasiswa di **Kota Padang** menghitung proporsi tubuh ideal (IMT, target kalori, dan batas gula harian) menggunakan rumus & standar ilmiah resmi.
2. Menyediakan **4 Fitur Unggulan** yang praktis, interaktif, dan terhubung ke database bersama:
   - **Snap & Cek Gizi (`AI Vision + Grounding TKPI`):** Foto piring makanan/minuman atau label gizi kemasan → otomatis mengenali komponen makanan, estimasi gizi, keseimbangan *Isi Piringku*, serta status kecocokan terhadap sisa kuota kalori & gula hari itu.
   - **Tukar Menu Padang + Setara Olahraga Lokal:** Analisis kalori & gula kuliner khas Padang lengkap dengan konversi aktivitas fisik di lokasi ikonik Padang (*GOR H. Agus Salim*, *Pantai Padang*) serta saran tukar ke versi lebih sehat.
   - **Auto Meal Plan Harian:** Generator rencana makan 1 hari (*Pagi, Siang, Malam, Minuman/Camilan*) yang otomatis menyesuaikan target kalori, batas gula, alat masak, bahan, dan budget opsional, lengkap dengan fitur ganti menu per waktu makan.
   - **Cek Label Gula Kemasan (Nutri-Grade A–D & Anti Jebakan Sajian):** Kalkulator cepat untuk mendeteksi total gula sebenarnya pada kemasan dengan lebih dari 1 sajian per botol/bungkus.
3. Memastikan seluruh angka gizi, batas gula, dan edukasi memiliki **referensi ilmiah yang jelas dan dapat dipertanggungjawabkan secara akademis** tanpa melakukan klaim diagnosis medis klinis (*non-diagnostik*).

---

## 2. Landasan Referensi Ilmiah & Standar Gizi Resmi
Seluruh perhitungan dan nilai gizi pada SehatYuk Padang v4.0 mengacu pada 5 rujukan primer berikut (juga terekspos melalui API `GET /api/v1/references/slugs`):

| Kode | Sumber Resmi | Digunakan Untuk |
| --- | --- | --- |
| **REF-01** | **TKPI (Tabel Komposisi Pangan Indonesia) — Kementerian Kesehatan RI (`panganku.org`)** | Nilai kalori (kkal), protein (g), serat (g), dan gula (g) per sajian pada katalog 130+ menu & grounding estimasi hasil foto piring. |
| **REF-02** | **Permenkes RI No. 28 Tahun 2019 (Angka Kecukupan Gizi / AKG)** | Standar kecukupan energi, protein, serat, dan cairan harian (35 ml/kg BB) penduduk Indonesia. |
| **REF-03** | **Permenkes RI No. 41 Tahun 2014 (Pedoman Gizi Seimbang — "Isi Piringku")** | Evaluasi keseimbangan 4 komponen piring (Makanan Pokok, Lauk Protein, Sayur, Buah) pada hasil analisis foto dan rekomendasi menu. |
| **REF-04** | **Permenkes RI No. 30 Tahun 2013 (G4-G1-L5) & WHO Sugars Intake Guideline (2015)** | Batas gula harian nasional maks **50 g/hari (~12,5 sdt)**, target optimal diet WHO **25 g/hari (~6 sdt)**, serta klasifikasi **Sugar Grade A–D**. |
| **REF-05** | **Klasifikasi IMT Kemenkes RI (P2PTM) & Persamaan Mifflin-St Jeor (1990, *AJCN*)** | Klasifikasi IMT populasi Indonesia (Normal 18,5–25,0; Gemuk >25,0; Obesitas >27,0) dan kalkulasi BMR/TDEE dengan batas aman defisit minimal 1200 kkal (wanita) / 1500 kkal (pria). |

### Skala Nutri-Grade Gula SehatYuk (`sugar_grade`)
- **Grade A (`rendah`):** ≤ 1,0 g gula/sajian (Air putih, Teh tawar, Kopi Kawa tawar, lauk kukus/panggang).
- **Grade B (`rendah`):** > 1,0 g – 5,0 g gula/sajian (Menu diet seimbang & rendah gula).
- **Grade C (`sedang`):** > 5,0 g – 15,0 g gula/sajian (Buah segar, susu plain, bumbu kacang tipis).
- **Grade D (`tinggi`):** > 15,0 g gula/sajian (Teh Talua manis, Bubur Kampiun, Es Tebak, Boba, Kopi Susu Gula Aren, Soda).

---

## 3. Ruang Lingkup Fitur (In-Scope v4.0)
### A. Fitur Inti (Dipertahankan dari v3.0)
- Autentikasi Sanctum (`register`, `login`, `me`, `logout`) + RBAC Admin Console terpisah (`/admin`).
- Kalkulator Proporsi Tubuh (IMT Kemenkes, Berat Ideal, TDEE, Batas Gula, Target Air).
- Rekomendasi Menu Diet 3-Tier (Bikin Sendiri / Tambah Bahan / Beli Sehat) + Katalog 130+ Menu Indonesia & Khas Padang.
- Pemantau Gula & Kalori Harian (`daily_logs`, `food_logs`), Radar Kebiasaan Sehat (WIB), Grafik Tren 7 Hari, Artikel Edukasi bersumber resmi.

### B. Fitur Unggulan Baru (v4.0 — SehatYuk Padang)
1. **FR-15 — Snap & Cek Gizi (`POST /api/v1/vision/analyze-meal`):**
   - Mendukung upload foto kamera/galeri (`plate` untuk foto piring/makanan, `nutrition_label` untuk foto tabel Informasi Nilai Gizi kemasan).
   - Menggunakan Gemini Vision API di backend Laravel (API key aman di server) + grounding TKPI Kemenkes RI.
   - Mengembalikan struktur JSON seragam (`detected_items`, `totals`, `diet_fit`, `isi_piringku`, `disclaimer`) agar parser Web & Flutter konsisten.
2. **FR-16 — Tukar Menu Padang + Setara Olahraga (`GET /api/v1/padang/swap-menus`):**
   - Dapat diakses **tanpa login (optional auth)** untuk demo pameran cepat (< 30 detik).
   - Menampilkan kuliner khas Padang, gula (g & sdt), Grade A–D, konversi menit jalan cepat & jogging di konteks lokasi Padang (*GOR H. Agus Salim*, *Pantai Padang*), dan alternatif lokal lebih sehat beserta penghematan kalori & gulanya.
3. **FR-17 — Auto Meal Plan Harian (`POST /api/v1/meal-plan/generate`):**
   - Otomatis meracik 4 slot (`pagi`, `siang`, `malam`, `minuman_camilan`) sesuai target kalori, batas gula, alat masak, bahan, dan budget opsional.
   - Mendukung parameter `slot` & `exclude_menu_ids` untuk tombol **Ganti Menu / Shuffle** per waktu makan.
4. **FR-18 — Cek Label Gula Kemasan (`POST /api/v1/sugar-label/check`):**
   - Mendukung **optional auth** (guest menggunakan default batas optimal WHO 25 g & Kemenkes 50 g; user login menggunakan batas gula profilnya).
   - Mendeteksi *jebakan sajian* (`jumlah_sajian > 1`), menghitung total gula (g & sdt), Grade A–D, dan persentase batas harian.

### C. Batasan (Out-of-Scope / Guardrail Non-Diagnostik)
- Tidak memberikan diagnosis klinis penyakit (diabetes, hipertensi, GERD, gangguan ginjal) maupun resep obat/suplemen medis.
- Tidak mengintegrasikan transaksi pembayaran/pesan-antar makanan (fokus murni pada edukasi gizi, analisis, dan pemantauan diet).

---

## 4. Kontrak REST API v4.0 (Web React & Mobile Flutter)
Base URL: `/api/v1`

| Method | Endpoint | Auth | Fungsi |
| --- | --- | --- | --- |
| `GET` | `/references/slugs` | Public | Master slug alat/bahan + `scientific_sources` + aturan `sugar_grades` |
| `GET` | `/padang/swap-menus` | **Optional Auth** | Daftar Tukar Menu Padang + Setara Olahraga Lokal |
| `POST` | `/sugar-label/check` | **Optional Auth** | Cek Label Gula Kemasan (Anti Jebakan Sajian + Grade A–D) |
| `POST` | `/vision/analyze-meal` | `auth:sanctum` | Analisis Foto Piring (`plate`) / Label Kemasan (`nutrition_label`) |
| `POST` | `/meal-plan/generate` | `auth:sanctum` | Generator Rencana Makan 1 Hari + Shuffle per slot |
| `GET` | `/menus` | `auth:sanctum` | Katalog 130+ menu (+ `sumber_gizi`, `sugar_grade`, `is_padang_local`) |

*(Seluruh endpoint v3.0 sebelumnya tetap aktif dan 100% backward-compatible).*
