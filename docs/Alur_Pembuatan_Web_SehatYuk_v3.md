# Alur Sistem & Rencana Pembuatan Web SehatYuk v3.0
**Panduan Arsitektur, Alur UI/UX, Kontrak API & Tahapan Pengerjaan Web (Laravel + React + Tailwind + Chart.js + Supabase)**

---

## 1. Gambaran Alur Pengguna (*End-to-End User Flow*)

```mermaid
flowchart TD
    S["Buka Website SehatYuk"] --> SP["Splash Screen Sinematik (~2,3 detik)"]
    SP --> AUTH{"Sudah Login?"}
    AUTH -- "Belum" --> LG["Halaman Login / Daftar Terpisah"]
    LG -- "Daftar Akun Baru" --> REG["Registrasi Berhasil -> Arahkan ke Tab Login"]
    REG --> LG
    LG -- "Login Berhasil (User)" --> HOME["1. Beranda Kesehatan & Ringkasan Diet"]
    LG -- "Login Berhasil (Admin)" --> ADM["5. Panel Admin CRUD Menu Gizi & Artikel"]
    AUTH -- "Sudah (User)" --> HOME

    HOME --> STEP1["2. Halaman Proporsi & Target Diet\n(Input TB, BB Awal, Target BB, Tujuan, Alat Dapur & Budget)"]
    STEP1 --> CALC["Backend Menghitung:\nIMT, Rentang BB Ideal, Target Kalori, Batas Gula (sdt) & Target Air"]
    CALC --> STEP2["3. Halaman Menu Diet & Cek Gula\n(Rekomendasi 3-Tier Bergizi + Tracker Sendok Teh Gula & Kalori)"]
    STEP2 --> STEP3["4. Halaman Tren & Edukasi\n(Grafik Chart.js 7 Hari: Gula, Kalori, BB, Air, Olahraga + Artikel Resmi)"]
```

---

## 2. Peta Halaman & Struktur UI Website Baru

Seluruh halaman mempertahankan identitas visual **Navy (`#0d224f`) + Royal Blue (`#1d5bd6`) + Aksen Amber/Emas (`#f59e0b`) + Putih Bersih** serta indikator gizi **Hijau (Aman/Rendah Gula)**, **Kuning (Sedang/Waspada)**, dan **Merah (Tinggi Gula/Melewati Batas)**.

### A. Gerbang Masuk (Terpisah dari Aplikasi Utama)
1. **Splash Screen Sinematik (`AppSplashScreen.jsx`)** *(Sudah Ada — Tinggal Sesuaikan Teks Pill)*
   - Menampilkan emblem `SY`, animasi huruf `SehatYuk`, tagline *"Proporsi Ideal, Gula Terkontrol"*, dan 3 pil nilai inti: `✓ Hitung Proporsi TB & BB`, `⚡ Menu Diet & Kontrol Gula`, `✦ Sehat Sesuai Budget`.
2. **Halaman Login & Registrasi Terpisah (`AuthPage.jsx`)** *(Sudah Ada)*
   - Kartu split modern: panel kiri menjelaskan alur 3 langkah menuju badan ideal & gula terkontrol; panel kanan berisi form Masuk & Daftar (dilengkapi tombol mata kata sandi dan aturan wajib login setelah daftar).

### B. Halaman Utama Aplikasi (Top Navbar setelah Login)
Top Navbar terdiri dari: **`Beranda`** | **`Proporsi & Target`** | **`Menu Diet & Gula`** | **`Tren & Edukasi`** | *(khusus Admin: **`Panel Admin`**)* + Nama User & Tombol **`Keluar`**.

#### 1. Halaman `Beranda` (`/`)
- **Hero Kesehatan & Diet:** Headline *"Capai Berat Badan Ideal lewat Gizi Terukur & Gula Terkontrol"* + kartu ringkasan status profil tubuh user (jika sudah mengisi TB & BB, langsung menampilkan IMT, Target Kalori, dan Batas Gula hariannya; jika belum, tombol CTA menuju `Proporsi & Target`).
- **4 Kartu Langkah Utama:**
  1. *Cek Proporsi TB & BB* (temukan rentang BB ideal & target kalori),
  2. *Batasi Gula Tersembunyi* (pantau takaran sendok teh gula minuman/makanan),
  3. *Bikin Sendiri atau Beli Sehat* (sesuaikan dengan alat dapur & budget harian),
  4. *Jaga Air, Gerak & Tidur* (dukung metabolisme diet secara konsisten).
- **Live Preview Menu Diet Rendah Gula (3 Kartu dari Database):** Menampilkan badge **`kkal`**, **`gram gula (setara X sdt)`**, **`protein`**, lampu indikator gula, alat masak, dan harga.
- **Live Preview Artikel Gizi & Kesehatan:** 3 artikel terbaru bersumber Kemenkes RI / WHO + Footer Non-Diagnostik.

#### 2. Halaman `Proporsi & Target` (`/proporsi-target`)
Terbagi menjadi 2 panel bersih + 1 banner hasil kalkulasi real-time:
- **Panel Kiri (Data Tubuh & Tujuan Diet):**
  - Input **Tinggi Badan (`cm`)**, **Berat Badan Saat Ini (`kg`)**, **Target Berat Badan (`kg`)**, **Usia**, **Jenis Kelamin**, **Aktivitas Harian**, serta pilihan kartu **Tujuan Diet**:
    - `Turun Berat Badan (Defisit Kalori & Rendah Gula)`
    - `Jaga Berat Ideal (Gizi Seimbang)`
    - `Naik Berat Badan Sehat (Surplus Tinggi Protein)`
- **Panel Kanan (Kesiapan Dapur & Budget Realistis):**
  - Chip **Alat Dapur yang Dimiliki** (Master Slug: `rice_cooker`, `teko_listrik`, `kompor`, `wajan`, `blender`, `kulkas`, atau `tanpa_alat`) + chip **Bahan Sehat Tersedia** + input **Budget Makan Harian**.
- **Banner Hasil Analisis Proporsi Tubuh (Live dari Backend Service):**
  - Menampilkan **Skor IMT & Kategori Kemenkes**, **Rentang Berat Badan Ideal (`XX kg – YY kg`)**, **Target Kalori Harian (`XXXX kkal`)**, **Batas Maksimal Gula (`XX g` / `~X sendok teh`)**, dan **Target Air Putih (`XXXX ml`)** + tombol simpan ke profil & lanjut ke **`Lihat Rekomendasi Menu Diet`**.

#### 3. Halaman `Menu Diet & Gula` (`/menu-diet`)
Dilengkapi 3 tab terstruktur:
- **Tab 1 — Rekomendasi Menu Diet 3-Tier (Utama):**
  - Menyaring menu sesuai **Tujuan Diet**, **Sisa Kuota Kalori & Gula**, **Alat/Bahan Dapur**, dan **Budget**:
    - **Tier 1 — Siap Bikin Sendiri (Gizi & Gula Paling Terkontrol)**: 100% alat & bahan sehat tersedia di rumah.
    - **Tier 2 — Bikin Sendiri + Tambah Bahan Sehat**: Alat cocok & $\ge 50\%$ bahan tersedia (menampilkan chip `bahan_kurang`).
    - **Tier 3 — Pilihan Beli Makanan/Minuman Sehat di Luar**: Tetap masuk batas gula, kalori diet, & budget.
  - Setiap kartu menu memiliki tombol **`+ Catat ke Asupan Hari Ini`** dan **`Lihat Gizi & Cara Buat`**.
- **Tab 2 — Pemantau Gula & Kalori Hari Ini (*Daily Sugar & Diet Tracker*):**
  - Visualisasi **3 Progress Bar Utama**:
    1. **Asupan Gula Hari Ini:** `XX / YY gram` (**setara `X,X` sendok teh** — Hijau Aman / Kuning Mendekati Batas / Merah Melewati Batas).
    2. **Asupan Kalori Diet:** `XXXX / YYYY kkal`.
    3. **Pengeluaran Makan:** `RpXX.XXX / RpYY.YYY`.
  - Daftar makanan/minuman yang sudah dikonsumsi hari ini + form cepat tambah makanan/minuman (dari katalog maupun input manual).
- **Tab 3 — Katalog Gizi Makanan & Minuman Lengkap:**
  - Cari & filter seluruh makanan/minuman berdasarkan *Rendah Gula (Hijau)*, *Tinggi Protein*, *Cocok Turun BB*, *Minuman Kemasan/Kopi*, atau *Alat Masak*.

#### 4. Halaman `Tren & Edukasi` (`/tren-edukasi`)
- **Tab 1 — Grafik Tren Mingguan (`Chart.js`) & Radar Diet:**
  - Kartu **Radar Diet & Kebiasaan Hari Ini** (peringatan edukatif bila gula mendekati batas, air minum kurang di sore hari, atau tidur kurang).
  - **4 Grafik Chart.js Interaktif (7 Hari Terakhir):**
    1. *Tren Asupan Gula Harian (gram) vs Garis Batas Gula*,
    2. *Tren Asupan Kalori (kkal) vs Target Kalori Diet*,
    3. *Tren Berat Badan (kg) vs Target BB Ideal*,
    4. *Tren Air Minum (ml) & Aktivitas Fisik (menit)*.
- **Tab 2 — Artikel Edukasi Diet, Gizi & Gula:**
  - Filter kategori (*Kontrol Gula*, *Strategi Diet Sehat*, *Gizi Makanan*, *Olahraga & Metabolisme*) + modal baca lengkap dengan tautan resmi Kemenkes RI / WHO.

#### 5. Halaman `Panel Admin` (`/admin` — Khusus Role `admin`)
- **Tab Manajemen Menu & Gizi:** Tambah/Edit/Nonaktifkan makanan & minuman dengan validasi wajib nilai gizi (`kalori_kkal`, `gula_gram`, `protein_gram`, `cocok_diet`), harga, dan chip **Master Slug** (tanpa *free-text*).
- **Tab Manajemen Artikel Kesehatan:** Tambah/Edit/Terbitkan/Arsipkan artikel dengan validasi wajib sumber resmi (`sumber` & `url_sumber`).

---

## 3. Arsitektur Backend Laravel (Service Layer & Kontrak API)

Sesuai standar *Clean Architecture* proyek, seluruh rumus kesehatan dan penyaringan diletakkan di **`app/Services/`** (bukan di Controller atau dihitung terpisah di Frontend) agar **Web React** dan **Mobile Flutter** mendapatkan angka yang 100% identik:

### Daftar Service Inti Laravel
1. **`BodyMetricsService.php`**: Menghitung IMT, kategori IMT Kemenkes, rentang BB ideal, BMR (*Mifflin-St Jeor*), TDEE, target kalori diet, batas gula (`gram` & `sdt`), dan target air minum (`ml`).
2. **`DietRecommendationService.php`**: Menyusun rekomendasi menu 3-Tier dengan mempertimbangkan `tujuan_diet`, kuota `kalori` & `gula`, kecocokan `alat_masak` & `bahan_tersedia`, serta `sisa_anggaran`.
3. **`DailyIntakeService.php`**: Mengelola `daily_logs` dan `food_logs` serta merangkum status kuota gula, kalori, dan budget harian secara real-time.
4. **`HabitRadarService.php`**: Mengevaluasi pengingat gula harian, hidrasi sore (`Asia/Jakarta`), tidur, dan pencatatan makan secara non-diagnostik.
5. **`TrendService.php`**: Mengagregasi data 7 hari terakhir untuk ke-4 grafik Chart.js.

### Peta Endpoint REST API (`/api/v1`)

| Method & Endpoint | Akses | Fungsi |
| :--- | :--- | :--- |
| `POST /api/v1/auth/register` | Publik | Registrasi akun baru (`role = user`) + profil awal (wajib login setelah daftar) |
| `POST /api/v1/auth/login` | Publik | Login & terbitkan Bearer token Sanctum |
| `GET /api/v1/auth/me` | `auth:sanctum` | Ambil data user aktif + profil TB/BB & target diet |
| `POST /api/v1/auth/logout` | `auth:sanctum` | Cabut token sesi aktif |
| `GET /api/v1/references/slugs` | Publik | Daftar Master Slug baku (`alat_masak`, `bahan_utama`, & opsi `tujuan_diet`) |
| `GET /api/v1/home-summary` | `auth:sanctum` | Ringkasan Beranda, preview menu rendah gula, & artikel terbaru |
| `POST /api/v1/body-metrics/calculate` | `auth:sanctum` | Kalkulasi instan IMT, BB ideal, target kalori, batas gula (`sdt`), & air dari TB/BB |
| `PUT /api/v1/profile` | `auth:sanctum` | Simpan pembaruan TB, BB, target BB, tujuan diet, alat dapur, & budget user |
| `GET /api/v1/daily-logs/today` | `auth:sanctum` | Ambil log hari ini beserta ringkasan kuota gula, kalori, budget, & food logs |
| `PUT /api/v1/daily-logs/today` | `auth:sanctum` | Simpan check-in harian (BB hari ini, air, tidur, olahraga, bahan sehat, budget) |
| `POST /api/v1/food-logs` | `auth:sanctum` | Catat makanan/minuman yang dikonsumsi (otomatis potong kuota gula, kalori, & budget) |
| `DELETE /api/v1/food-logs/{id}` | `auth:sanctum` | Hapus item catatan makan hari itu & hitung ulang kuota |
| `POST /api/v1/recommendations/diet` | `auth:sanctum` | Evaluasi rekomendasi menu diet 3-Tier sesuai profil gizi, gula, alat, & budget |
| `GET /api/v1/menus` | `auth:sanctum` | Katalog gizi makanan & minuman dengan filter `jenis`, `level_gula`, `cocok_diet`, `alat_masak`, `search` |
| `GET /api/v1/articles` | `auth:sanctum` | Katalog artikel edukasi diet & gula bersumber resmi |
| `GET /api/v1/trends/weekly` | `auth:sanctum` | Data grafik mingguan 7 hari (gula, kalori, BB, air, olahraga) + Radar harian |
| `GET/POST/PUT/PATCH /api/v1/admin/*` | `auth:sanctum` + `role:admin` | CRUD Menu Gizi & CRUD Artikel Kesehatan (menolak user biasa dengan `403`) |

---

## 4. Urutan Tahapan Pengerjaan Web (Strategi Upgrade Bersih Tanpa Mulai dari Nol)

> [!TIP]
> **Aset Kode yang Langsung Dipertahankan (Hemat Waktu Pengerjaan):**
> `AppSplashScreen.jsx`, `RouteTransitionLoader.jsx`, `AuthPage.jsx` (halaman login/daftar terpisah + tombol mata sandi), `ProtectedRoute.jsx`, `AdminRoute.jsx`, `AuthContext.jsx`, `EnsureUserRole.php`, serta konfigurasi GitHub Actions CI (`tests.yml`) **tetap dipakai** sehingga fondasi aplikasi sudah sangat kokoh.

### Tahap 1 — Pembaruan Skema Database, Master Slug & Seeder Gizi
- Perbarui `config/sehatyuk.php` (Master Slug bahan diet sehat, alat dapur, dan batas level gula).
- Perbarui migrasi 6 tabel (`user_profiles`, `menus`, `daily_logs`, `food_logs`) agar memuat atribut antropometri (`TB/BB/tujuan_diet`) dan nilai gizi (`kalori_kkal`, `gula_gram`, `protein_gram`, `level_gula`).
- Isi `DatabaseSeeder.php` dengan katalog realistis makanan & minuman lokal (mulai dari menu diet rendah gula seperti *Dada Ayam Kukus Rempah*, *Oat Pisang Susu Rendah Lemak*, *Tumis Tempe Sayur Hijau*, hingga contoh minuman manis seperti *Kopi Susu Gula Aren 24g gula / 6 sdt* sebagai pembanding edukatif) + artikel Kemenkes/WHO.

### Tahap 2 — Pembuatan Service Gizi, Proporsi Tubuh & Pemantau Gula (Backend)
- Bangun `BodyMetricsService`, `DietRecommendationService`, `DailyIntakeService`, serta pembaruan `HabitRadarService` dan `TrendService`.
- Sediakan seluruh endpoint `/api/v1/*` beserta FormRequest validasi ketat dan pengujian PHPUnit (*happy path* & *adversarial cases*).

### Tahap 3 — Halaman `Beranda` & `Proporsi & Target` (Frontend React)
- Sesuaikan teks pil pada Splash Screen & Login agar mencerminkan *Diet Proporsi Ideal & Kontrol Gula*.
- Perbarui `HomePage.jsx` dengan ringkasan profil IMT/kalori/batas gula user & preview menu rendah gula.
- Bangun halaman `ProporsiTargetPage.jsx` (kalkulator interaktif TB, BB, Target BB, Tujuan Diet + Alat Dapur & simpan langsung ke profil database).

### Tahap 4 — Halaman `Menu Diet & Gula` (Rekomendasi 3-Tier + Tracker Sendok Teh Gula)
- Bangun `MenuDietGulaPage.jsx` lengkap dengan kartu indikator gizi (`kkal`, `gram gula / sdt`, `protein`), rekomendasi 3-Tier, pencatatan makan/minuman harian dengan 3 *progress bar* (Gula, Kalori, Budget), serta katalog pencarian gizi lengkap.

### Tahap 5 — Pembaruan `Tren & Edukasi` (Chart.js) & `Panel Admin Gizi`
- Perbarui ke-4 grafik `Chart.js` di halaman `Tren & Edukasi` agar menampilkan tren **Gula Harian vs Batas**, **Kalori vs Target**, **Berat Badan**, serta **Air & Olahraga**.
- Perbarui form `MenuFormModal.jsx` di Panel Admin agar mendukung input `kalori_kkal`, `gula_gram`, `protein_gram`, `jenis` (makanan/minuman), dan `cocok_diet`.

### Tahap 6 — Pengujian Menyeluruh & Sinkronisasi Supabase
- Jalankan gerbang verifikasi wajib: `npm run lint`, `npm run build`, `php artisan test`, dan `./vendor/bin/pint --test`.
- Uji skenario demo pameran dari registrasi → input TB/BB → rekomendasi menu diet → catat minuman manis/makanan sehat → pantau grafik gula & kalori → siap dihubungkan ke Supabase bersama tim Mobile Flutter.
