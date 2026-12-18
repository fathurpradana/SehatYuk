# SEHATYUK — Business Requirements Document (BRD v3.0)
**Asisten Diet Proporsi Tubuh Ideal, Gizi Makanan & Pemantau Gula Harian**

| Informasi Dokumen | Keterangan |
| :--- | :--- |
| **Nama Produk** | **SehatYuk** — Asisten Diet Proporsi Ideal, Gizi & Kontrol Gula Harian |
| **Tagline** | *Proporsi Ideal, Gula Terkontrol — Sehat Nggak Harus Mahal.* |
| **Sasaran Pengguna** | Masyarakat Umum (Pelajar, Mahasiswa, Pekerja, Keluarga Muda, & Umum) |
| **Jenis Platform** | Aplikasi Mobile (**Flutter**) & Website (**React.js + Tailwind CSS + Chart.js**) terintegrasi **Laravel REST API** & **Supabase PostgreSQL** |
| **Versi Dokumen** | Versi 3.0 — Desember 2026 (Pembaruan Fokus Kesehatan: Antropometri TB/BB, Diet Gizi, & Pemantau Gula) |
| **Status** | Dokumen Kebutuhan Bisnis & Konsep Produk Lengkap (Siap Implementasi Proyek & Pameran) |

> [!IMPORTANT]
> **Batasan Keselamatan & Etika Kesehatan (Non-Diagnostik):**
> SehatYuk adalah aplikasi edukasi gizi, pemantauan kebiasaan sehat, dan perencanaan pola makan harian berbasis rumus gizi standar (**Indeks Massa Tubuh Kemenkes RI**, **Mifflin-St Jeor**, serta **Pedoman Gula Kemenkes RI & WHO**). Aplikasi ini **bukan alat diagnosis medis/klinis**, tidak memberikan resep obat atau terapi penyakit (seperti diabetes klinis), dan bukan pengganti konsultasi dokter atau ahli gizi klinis.

---

## BAGIAN I — KONSEP PRODUK & ARAH STRATEGIS

### 1. Gambaran Umum Produk
**SehatYuk** adalah platform pendamping kesehatan harian untuk masyarakat umum yang membantu pengguna mencapai dan menjaga **proporsi berat badan ideal** sekaligus **mengontrol asupan gula harian** secara realistis.

Berbeda dari aplikasi penghitung kalori konvensional yang hanya mencatat makanan setelah dikonsumsi, SehatYuk memandu pengguna sejak awal:
1. Menghitung **proporsi tubuh ideal (IMT/BMI)**, **kebutuhan kalori harian**, **target protein**, **batas aman gula harian (dalam gram & takaran sendok teh)**, serta **target air putih** berdasarkan input **Tinggi Badan (TB)**, **Berat Badan Awal (BB)**, dan **Tujuan Diet** pengguna (*Turun Berat Badan*, *Jaga Berat Ideal*, atau *Naik Berat Badan Sehat*).
2. Merekomendasikan **menu makanan dan minuman sehat bergizi** yang sesuai dengan target kalori dan batas gula tersebut—dengan mengutamakan menu yang **bisa dibuat sendiri sesuai alat masak & bahan di rumah** (agar takaran gula, garam, dan minyak lebih terkontrol) maupun opsi **beli sehat yang tetap terjangkau sesuai budget**.
3. Memantau **asupan gula tersembunyi**, **kalori makan**, **konsumsi air putih**, **olahraga/aktivitas fisik**, dan **durasi tidur** dalam grafik tren mingguan yang terpadu antara Web dan Mobile.

### 2. Latar Belakang & Masalah Nyata yang Diselesaikan
1. **Bingung menentukan target diet yang tepat untuk tubuh sendiri:** Banyak orang menjalani diet ekstrem tanpa mengetahui rentang berat badan ideal, kebutuhan kalori dasar, dan target defisit/surplus sehat sesuai tinggi serta berat badannya.
2. **Tingginya konsumsi gula tersembunyi sehari-hari:** Minuman kekinian (kopi susu, teh kemasan, boba) dan jajanan harian sering mengandung 20–40 gram gula dalam satu porsi tanpa disadari, menggagalkan program diet dan meningkatkan risiko gangguan metabolik.
3. **Anggapan bahwa makanan diet selalu mahal dan rumit dibuat:** Banyak orang gagal konsisten diet karena mengira makanan sehat harus berupa katering mahal atau memakai peralatan dapur khusus, padahal banyak menu tinggi protein & rendah gula bisa dibuat dengan alat dapur sederhana dan biaya terjangkau.
4. **Kurangnya informasi gizi praktis pada menu lokal:** Masyarakat kesulitan memperkirakan kalori, protein, dan setara berapa sendok teh gula pada makanan/minuman lokal sehari-hari.
5. **Kebiasaan pendukung diet terabaikan:** Kurang minum air putih, kurang gerak fisik, dan kurang tidur memperlambat metabolisme tubuh, namun jarang dipantau bersama pola makan dalam satu aplikasi.

### 3. Visi & Misi Produk
- **Visi:** Menjadi pendamping kesehatan harian pilihan masyarakat umum untuk mencapai proporsi tubuh ideal, mengendalikan konsumsi gula, dan membangun pola makan bergizi yang realistis serta terjangkau.
- **Misi 1 (Proporsi Tubuh Personal):** Menyediakan perhitungan proporsi berat badan ideal, target kalori, dan batas gula harian berbasis profil TB, BB, usia, aktivitas, dan tujuan pengguna.
- **Misi 2 (Transparansi Gizi & Gula):** Menampilkan kandungan kalori, protein, dan konversi gula ke satuan **sendok teh** dengan indikator warna yang mudah dipahami masyarakat awam.
- **Misi 3 (Diet Realistis & Terjangkau):** Merekomendasikan menu sehat 3-Tier dengan mengutamakan olahan mandiri sesuai alat masak/bahan tersedia serta menjaga kesesuaian dengan anggaran harian pengguna.
- **Misi 4 (Ritme Hidup Sehat Utuh):** Memantau keseimbangan air minum, aktivitas fisik, durasi tidur, dan progres berat badan melalui pengingat edukatif non-diagnostik serta laporan grafik mingguan.

### 4. Target Pengguna & Persona (Khalayak Umum)

| Persona | Karakteristik & Situasi | Kebutuhan Utama di SehatYuk |
| :--- | :--- | :--- |
| **Pejuang Berat Badan Ideal (Umum)** | Pekerja, mahasiswa, atau masyarakat umum yang ingin menurunkan atau menaikkan berat badan secara sehat dan terukur. | Hitung rentang BB ideal dari TB & BB awal, target kalori defisit/surplus aman, rekomendasi menu diet jelas gizinya, & pantauan progres BB. |
| **Pengontrol Gula Harian** | Sering mengonsumsi minuman manis/kemasan atau ingin membatasi gula demi kesehatan jangka panjang. | Konversi gram gula ke **sendok teh**, lampu indikator gula (Hijau/Kuning/Merah), dan bar batas gula harian (25g–50g). |
| **Pelaku Diet Hemat & Praktis di Rumah** | Ingin makan bergizi tinggi protein & rendah gula tanpa harus membeli katering diet mahal, menyesuaikan alat dapur yang dimiliki. | Penyaringan menu diet berdasarkan alat masak & bahan yang ada di rumah (Tier 1 & 2) atau pilihan beli sehat sesuai budget (Tier 3). |
| **Penjaga Kebugaran & Rutinitas Sehat** | Berat badan sudah ideal namun ingin menjaga pola makan bersih, kecukupan air putih, olahraga, dan kualitas tidur. | Mode *Jaga Berat Ideal (Maintenance)*, target air minum sesuai BB, Radar Kebiasaan Harian, dan Grafik Tren Mingguan. |

### 5. Proposisi Nilai Utama (Keunggulan Dibanding Aplikasi Lain)
- **Dibanding aplikasi kalori luar negeri (misal MyFitnessPal):** SehatYuk fokus pada **makanan/minuman lokal Indonesia**, menampilkan **visualisasi sendok teh gula**, serta langsung **merekomendasikan menu diet yang cocok dengan alat dapur & budget** pengguna—bukan sekadar buku catatan kosong.
- **Dibanding aplikasi telemedisin (misal Halodoc):** SehatYuk bekerja di ranah **preventif harian** setiap waktu makan, minum, olahraga, dan tidur agar masyarakat tetap bugar sebelum jatuh sakit.

### 6. Pembagian Peran Platform

| Komponen | Pengguna | Fungsi Utama |
| :--- | :--- | :--- |
| **Website (React.js + Tailwind + Chart.js)** | Pengguna Umum & Admin | Gerbang Login/Registrasi, Dashboard Beranda Kesehatan, Kalkulator Proporsi Tubuh & Target Diet, Rekomendasi Menu Diet 3-Tier & Simulasi Cek Gula, Katalog Gizi Makanan/Minuman, Artikel Edukasi Bersumber, Grafik Tren Mingguan (Chart.js), serta Panel Admin CRUD Menu Gizi & Artikel. |
| **Aplikasi Mobile (Flutter)** | Pengguna Umum | Login/Registrasi, Pengaturan Profil TB/BB & Alat Dapur, *Daily Diet & Habit Check-In* (BB, air, tidur, olahraga, bahan tersedia, budget), Rekomendasi Menu Diet 3-Tier, Pencatatan Makan & Gula Harian (*Diet Log*), serta *Radar Kebiasaan & Gula In-App*. |
| **Backend (Laravel REST API + Sanctum)** | Sistem Terpusat | Autentikasi token Sanctum, RBAC (`user`/`admin`), Service kalkulasi IMT/Kalori/Batas Gula, Service penyaringan rekomendasi diet 3-Tier, evaluasi Radar non-diagnostik, dan agregasi data tren mingguan. |
| **Database (Supabase PostgreSQL / MySQL)** | Sistem Terpusat | Penyimpanan tunggal lintas platform (Web & Mobile) untuk 6 tabel inti: `users`, `user_profiles`, `menus`, `daily_logs`, `food_logs`, dan `articles`. |

---

## BAGIAN II — KEBUTUHAN BISNIS & SPESIFIKASI SISTEM

### 7. Pemangku Kepentingan & Hak Akses

| Peran | Tanggung Jawab | Hak Akses Sistem |
| :--- | :--- | :--- |
| **Pengguna (`user`)** | Mengisi profil tubuh (TB/BB/tujuan diet) & alat dapur, mengecek rekomendasi menu diet, mencatat konsumsi makan/minum/gula, serta memantau tren mingguan. | Akses penuh hanya ke profil, `daily_logs`, `food_logs`, rekomendasi, dan grafik tren miliknya sendiri (`auth()->id()`). |
| **Administrator (`admin`)** | Menjaga akurasi nilai gizi (`kalori_kkal`, `gula_gram`, `protein_gram`), estimasi harga, kecocokan slug alat/bahan pada katalog menu, serta memvalidasi sumber resmi artikel kesehatan. | Akses Panel Admin (`/admin`) untuk CRUD & ubah status `menus` serta `articles`. Dilarang mengubah catatan pribadi pengguna. |

### 8. Ruang Lingkup MVP & Batasan
#### 8.1 Termasuk dalam MVP (In-Scope)
1. Registrasi akun (wajib login setelah daftar), login, dan logout berbasis token Sanctum dengan gerbang halaman login terpisah saat awal membuka Web.
2. Pengaturan profil fisik & diet: Tinggi Badan (`cm`), Berat Badan Awal (`kg`), Target Berat Badan (`kg`), Usia, Jenis Kelamin, Tingkat Aktivitas, Tujuan Diet (`turun_bb`, `jaga_bb`, `naik_bb`), peralatan dapur (master slug), dan anggaran makan harian opsional.
3. Perhitungan otomatis: Skor & Kategori IMT (standar Kemenkes RI), Rentang BB Ideal, Kebutuhan Kalori Harian (`kkal`), Target Protein (`g`), Batas Gula Harian (`gram` & `sendok teh`), serta Target Air Minum (`ml`).
4. Katalog & Rekomendasi Menu Diet 3-Tier berbasis kecocokan gizi/gula dengan tujuan diet, ketersediaan alat & bahan masak di rumah, serta kesesuaian budget.
5. Indikator Lampu Gula pada setiap makanan/minuman (`Rendah Gula`, `Gula Sedang`, `Tinggi Gula`) beserta konversi sendok teh.
6. Pencatatan konsumsi makanan/minuman harian (*Diet & Sugar Log*) beserta perhitungan real-time sisa kuota kalori, batas gula, dan anggaran.
7. Radar Diet & Kebiasaan Sehat in-app secara edukatif non-diagnostik.
8. Grafik Tren Mingguan (Chart.js) untuk asupan gula, kalori, berat badan, air minum, dan aktivitas fisik, ditambah Artikel Edukasi Gizi bersumber resmi & Panel Admin CRUD.

#### 8.2 Tidak Termasuk dalam MVP (Out-of-Scope)
- Diagnosis klinis penyakit (diabetes melitus, gangguan makan klinis, GERD, hipertensi), resep obat/suplemen, atau terapi medis rumah sakit.
- Pemindaian foto makanan menggunakan AI kamera, integrasi *smartwatch*/timbangan Bluetooth otomatis, konsultasi live chat dokter, dan pembayaran *e-commerce* katering.

### 9. Daftar Kebutuhan Fungsional Inti (14 FR)

| ID | Nama Fitur | Deskripsi Kebutuhan | Platform | Prioritas |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | Autentikasi & Gerbang Akses | Registrasi (diarahkan login setelah berhasil), login sesuai peran (`user`/`admin`), dan logout dengan token Sanctum. | Web & Mobile | Wajib |
| **FR-02** | Profil Tubuh (TB/BB) & Preferensi Diet | Menyimpan `tinggi_badan_cm`, `berat_badan_kg`, `target_berat_kg`, `usia`, `jenis_kelamin`, `level_aktivitas`, `tujuan_diet`, `alat_masak` (slug), dan `budget_harian_default`. | Web & Mobile | Wajib |
| **FR-03** | Kalkulator Proporsi Ideal, Kalori & Batas Gula | Menghitung IMT, kategori IMT Kemenkes, rentang BB ideal, target kalori harian (`kkal`), target protein (`g`), batas gula harian (`g` & `sdt`), dan target air (`ml`). | Backend, Web & Mobile | Wajib |
| **FR-04** | Daily Diet & Habit Check-In | Mencatat BB harian, air minum (`ml`), durasi tidur (`jam`), olahraga (`menit`), budget hari itu, serta chip bahan sehat yang tersedia (1 log/user/tanggal). | Mobile & Web | Wajib |
| **FR-05** | Rekomendasi Menu Diet 3-Tier | Menyusun menu bergizi sesuai tujuan diet & batas gula dalam 3 urutan: **Tier 1** (Bikin Sendiri dari Stok & Alat), **Tier 2** (Bikin Sendiri + Tambah Bahan Sehat), **Tier 3** (Beli Makanan Sehat Terukur). | Backend, Web & Mobile | Wajib |
| **FR-06** | Indikator Gula & Informasi Gizi Menu | Menampilkan `kalori_kkal`, `gula_gram` (beserta setara sendok teh), `protein_gram`, dan badge warna level gula (`rendah`, `sedang`, `tinggi`) pada tiap menu. | Web & Mobile | Wajib |
| **FR-07** | Pencatatan Makan & Minuman (*Diet Log*) | Mencatat makanan/minuman dari katalog maupun input bebas beserta `kalori_aktual`, `gula_aktual_gram`, dan `harga_aktual` ($\ge 0$). | Mobile & Web | Wajib |
| **FR-08** | Pantauan Kuota Gula, Kalori & Budget | Menghitung akumulasi gula (`g` & `sdt`), kalori (`kkal`), dan pengeluaran harian ke dalam 3 status: *Aman*, *Mendekati Batas / Waspada*, dan *Melewati Batas*. | Backend, Web & Mobile | Wajib |
| **FR-09** | Radar Diet & Kebiasaan (Non-Diagnostik) | Menampilkan kartu pengingat suportif saat gula harian $\ge 80\%$ batas, air minum $< 50\%$ setelah pukul 15.00 WIB, tidur kurang dari target, atau belum mencatat makan. | Mobile & Web | Wajib |
| **FR-10** | Grafik Tren Mingguan Diet & Gula | Visualisasi Chart.js 7 hari terakhir meliputi: Asupan Gula vs Batas, Kalori vs Target, Tren Berat Badan, serta Air Minum & Olahraga. | Web | Wajib |
| **FR-11** | Katalog Gizi Makanan & Minuman | Pencarian dan penyaringan makanan/minuman berdasarkan kategori, tujuan diet, level gula, batas kalori, serta alat/bahan masak. | Web | Wajib |
| **FR-12** | Artikel Edukasi Diet & Gula Bersumber | Membaca dan memfilter artikel gizi, kontrol gula, serta pola hidup sehat yang wajib mencantumkan sumber referensi resmi. | Web | Wajib |
| **FR-13** | Panel Admin CRUD Menu & Gizi | Admin menambah, mengubah, dan mengaktifkan/menonaktifkan menu beserta data `kalori_kkal`, `gula_gram`, `protein_gram`, harga, dan chip Master Slug. | Web Admin | Wajib |
| **FR-14** | Panel Admin CRUD Artikel Kesehatan | Admin menambah, mengubah, menerbitkan, dan mengarsipkan artikel kesehatan lengkap dengan validasi URL sumber resmi. | Web Admin | Wajib |

---

### 10. Rumus Perhitungan Gizi Edukatif, Aturan Bisnis & Master Slug

#### 10.1 Rumus IMT & Rentang Berat Badan Ideal (Standar Kemenkes RI)
$$\text{IMT} = \frac{\text{Berat Badan (kg)}}{\left(\frac{\text{Tinggi Badan (cm)}}{100}\right)^2}$$
- **Klasifikasi IMT Kemenkes RI:**
  - `< 18,5` : Berat Badan Kurang (*disarankan tujuan: Naik BB Sehat*)
  - `18,5 – 25,0` : Berat Badan Normal / Ideal (*disarankan tujuan: Jaga BB Ideal*)
  - `25,1 – 27,0` : Kelebihan Berat Badan Tingkat Ringan (*disarankan tujuan: Turun BB Sehat*)
  - `> 27,0` : Kelebihan Berat Badan Tingkat Berat (*disarankan tujuan: Turun BB Sehat*)
- **Rentang Berat Badan Ideal:** $\text{BB}_{\min} = 18,5 \times (\text{TB}_{\text{m}})^2$ hingga $\text{BB}_{\max} = 24,9 \times (\text{TB}_{\text{m}})^2$.

#### 10.2 Rumus Kebutuhan Kalori Harian (*Mifflin-St Jeor*) & Tujuan Diet
- **BMR Pria:** $(10 \times \text{BB}) + (6,25 \times \text{TB}) - (5 \times \text{Usia}) + 5$
- **BMR Wanita:** $(10 \times \text{BB}) + (6,25 \times \text{TB}) - (5 \times \text{Usia}) - 161$
- **TDEE (Total Energi Harian):** $\text{BMR} \times \text{Faktor Aktivitas}$ (`ringan = 1,2`, `sedang = 1,375`, `aktif = 1,55`).
- **Target Kalori Berdasarkan Tujuan User:**
  - `turun_bb` (Defisit Sehat): $\max(\text{TDEE} - 400,\ 1200\text{ kkal})$
  - `jaga_bb` (Maintenance): $\text{TDEE}$
  - `naik_bb` (Surplus Bersih): $\text{TDEE} + 300\text{ kkal}$

#### 10.3 Aturan Batas Gula Harian & Konversi Sendok Teh (WHO & Kemenkes RI)
- **Konversi Visual:** $1\text{ sendok teh (sdt)} \approx 4\text{ gram gula}$.
- **Batas Maksimal Nasional (Kemenkes RI G4G1L5):** $50\text{ gram/hari}$ ($\approx 12,5\text{ sdt}$).
- **Target Optimal Sesuai Tujuan Diet:**
  - Tujuan `turun_bb`: maksimal **$25\text{ gram/hari}$** ($\approx 6\text{ sdt}$, rekomendasi optimal WHO untuk penurunan berat badan).
  - Tujuan `jaga_bb` & `naik_bb`: maksimal **$36\text{ – }50\text{ gram/hari}$** ($9\text{ – }12\text{ sdt}$, mencegah kenaikan lemak berlebih).
- **Klasifikasi Indikator Gula per Porsi Menu:**
  - **Hijau (`rendah`)**: $\le 5\text{ g}$ gula per porsi ($\le 1,25\text{ sdt}$)
  - **Kuning (`sedang`)**: $6\text{ – }15\text{ g}$ gula per porsi ($1,5\text{ – }3,75\text{ sdt}$)
  - **Merah (`tinggi`)**: $> 15\text{ g}$ gula per porsi ($> 3,75\text{ sdt}$ — dibatasi/dihindari saat mode `turun_bb`)

#### 10.4 Target Air Putih Harian Berdasarkan Berat Badan
$$\text{Target Air (ml)} = \text{pembulatan}_{100}(\text{Berat Badan (kg)} \times 35\text{ ml})$$

#### 10.5 Standarisasi Master Slug Baku (Sinkron Web, API, Seeder & Mobile)
- **`alat_masak`**: `rice_cooker`, `teko_listrik`, `kompor`, `wajan`, `blender`, `kulkas`, `tanpa_alat`.
- **`bahan_utama`**: `dada_ayam`, `ikan`, `telur`, `tempe`, `tahu`, `sayur_hijau`, `buah_segar`, `oat_gandum`, `beras_merah`, `beras_putih`, `kentang_ubi`, `susu_rendah_lemak`, `bawang_rempah`.

---

### 11. Rancangan Database Terpusat (6 Tabel Inti — PostgreSQL Supabase & MySQL)

| Tabel | Atribut / Kolom Utama | Fungsi & Relasi |
| :--- | :--- | :--- |
| **`users`** | `id`, `name`, `email` (unique), `password`, `role` (`user`/`admin`), `timestamps` | Akun pengguna umum dan administrator (1:1 ke `user_profiles`, 1:N ke `daily_logs` & `food_logs`). |
| **`user_profiles`** | `id`, `user_id` (FK, unique), `tinggi_badan_cm`, `berat_badan_kg`, `target_berat_kg`, `usia`, `jenis_kelamin` (`pria`/`wanita`), `level_aktivitas` (`ringan`/`sedang`/`aktif`), `tujuan_diet` (`turun_bb`/`jaga_bb`/`naik_bb`), `target_kalori`, `batas_gula_gram`, `target_air_ml`, `target_tidur_jam`, `budget_harian_default`, `alat_masak` (JSON slug) | Menyimpan profil antropometri tubuh, target diet hasil kalkulasi, preferensi alat dapur, dan anggaran default. |
| **`menus`** | `id`, `nama_menu`, `jenis` (`makanan`/`minuman`), `kategori_penyajian` (`masak`/`beli_sehat`), `cocok_diet` (JSON: `turun_bb`/`jaga_bb`/`naik_bb`), `kalori_kkal`, `gula_gram`, `protein_gram`, `serat_gram`, `level_gula` (`rendah`/`sedang`/`tinggi`), `estimasi_harga`, `alat_masak` (JSON slug), `bahan_utama` (JSON slug), `tag`, `deskripsi`, `cara_buat`, `status` (`aktif`/`nonaktif`) | Katalog menu makanan & minuman lengkap dengan nilai gizi, kadar gula, estimasi harga, dan resep sehat. |
| **`daily_logs`** | `id`, `user_id` (FK), `tanggal`, `berat_badan_hari_ini` (nullable), `air_ml`, `durasi_tidur`, `aktivitas_menit`, `target_kalori_harian`, `batas_gula_harian`, `budget_awal`, `bahan_tersedia` (JSON slug), `unique(user_id, tanggal)` | Catatan harian kebiasaan sehat, snapshot bahan sehat di rumah, serta kuota kalori, gula, dan budget hari itu. |
| **`food_logs`** | `id`, `user_id` (FK), `daily_log_id` (FK), `menu_id` (FK, nullable), `nama_makanan` (nullable), `waktu_makan` (`pagi`/`siang`/`malam`/`minuman_camilan`), `porsi`, `kalori_aktual`, `gula_aktual_gram`, `harga_aktual`, `created_at` | Riwayat asupan makanan & minuman aktual sebagai dasar perhitungan akumulasi gula, kalori, dan pengeluaran harian. |
| **`articles`** | `id`, `judul`, `kategori`, `isi_konten`, `sumber`, `url_sumber`, `status` (`terbit`/`arsip`), `timestamps` | Artikel edukasi diet sehat, gizi seimbang, dan pengendalian gula bersumber resmi. |

---

### 12. Kebutuhan Nonfungsional & Kriteria Penerimaan MVP

#### Kebutuhan Nonfungsional (NFR)
- **NFR-01 (Keamanan & RBAC):** Password di-hash Bcrypt/Argon2; seluruh endpoint privat dilindungi token Sanctum; endpoint `/api/v1/admin/*` menolak peran `user` dengan `403 Forbidden`.
- **NFR-02 (Isolasi Privasi Kesehatan):** Data ukuran tubuh (`TB/BB`), log makan, dan tren mingguan terisolasi ketat pada `auth()->id()`.
- **NFR-03 (Kemudahan Pameran & Umum):** Simulasi cek proporsi tubuh (TB/BB) dan cek sendok teh gula dapat diselesaikan pengunjung dalam $\le 30$ detik dengan visual yang mudah dipahami semua usia.
- **NFR-04 (Konsistensi Lintas Database & Platform):** Query dan tipe data kompatibel penuh pada **Supabase PostgreSQL** maupun **MySQL** agar Web dan Mobile Flutter berbagi satu basis data secara *real-time*.
- **NFR-05 (Kepatuhan Non-Diagnostik):** Seluruh teks UI bebas klaim diagnosis penyakit klinis dan seluruh artikel wajib mencantumkan URL sumber resmi.

#### Kriteria Penerimaan Utama (Acceptance Criteria)
- **AC-01:** Pengguna baru wajib melalui halaman Login setelah registrasi sebelum dapat mengakses fitur utama aplikasi.
- **AC-02:** Input TB, BB, usia, gender, aktivitas, dan tujuan diet menghasilkan angka IMT, rentang BB ideal, target kalori, batas gula (`gram` & `sdt`), dan target air minum yang akurat.
- **AC-03:** Rekomendasi 3-Tier memprioritaskan menu sehat sesuai tujuan diet & batas gula, mempertimbangkan alat/bahan dapur yang dipilih serta sisa anggaran.
- **AC-04:** Setiap penambahan makanan/minuman pada log harian langsung memperbarui bar progres gula (`gram` & `sendok teh`), kalori (`kkal`), dan sisa anggaran.
- **AC-05:** Grafik Chart.js menampilkan tren 7 hari untuk asupan gula, kalori, berat badan, air minum, dan aktivitas fisik; Admin dapat melakukan CRUD menu gizi (dengan Master Slug) dan artikel bersumber resmi.
