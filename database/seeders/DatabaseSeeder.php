<?php

namespace Database\Seeders;

use App\Models\Article;
use App\Models\DailyLog;
use App\Models\FoodLog;
use App\Models\Menu;
use App\Models\User;
use App\Models\UserProfile;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@gmail.com'],
            [
                'name' => 'Admin SehatYuk',
                'password' => Hash::make('admin123'),
                'role' => 'admin',
            ]
        );

        $demoUser = User::updateOrCreate(
            ['email' => 'mahasiswa@sehatyuk.test'],
            [
                'name' => 'Raka Pratama',
                'password' => Hash::make('UserSehatYuk123!'),
                'role' => 'user',
            ]
        );

        UserProfile::updateOrCreate(
            ['user_id' => $demoUser->id],
            [
                'tinggi_badan_cm' => 170.0,
                'berat_badan_kg' => 76.0,
                'target_berat_kg' => 66.0,
                'usia' => 23,
                'jenis_kelamin' => 'pria',
                'level_aktivitas' => 'sedang',
                'tujuan_diet' => 'turun_bb',
                'target_kalori' => 1950,
                'batas_gula_gram' => 25,
                'target_air_ml' => 2700,
                'target_tidur_jam' => 7.5,
                'budget_harian_default' => 40000,
                'alat_masak' => ['rice_cooker', 'kompor', 'wajan', 'blender'],
            ]
        );

        $this->call(MenuCatalogSeeder::class);

        $articles = [
            [
                'judul' => 'Memahami Batas Gula Harian G4-G1-L5 dan Cara Membaca Sendok Teh Gula',
                'kategori' => 'Kontrol Gula',
                'isi_konten' => 'Kementerian Kesehatan RI menetapkan batas konsumsi gula harian maksimal 50 gram atau setara 4 sendok makan (sekitar 12,5 sendok teh), sementara WHO merekomendasikan target optimal 25 gram (~6 sendok teh) untuk dukungan kesehatan dan pengelolaan berat badan. Mengonversi gram gula pada label minuman ke satuan sendok teh membantu kita sadar seberapa besar gula tersembunyi yang masuk tiap hari.',
                'sumber' => 'Kementerian Kesehatan RI — Ayo Sehat (Pedoman G4G1L5)',
                'url_sumber' => 'https://ayosehat.kemkes.go.id',
                'status' => 'terbit',
            ],
            [
                'judul' => 'Cara Sehat Menurunkan Berat Badan Tanpa Diet Ekstrem Berdasarkan IMT',
                'kategori' => 'Strategi Diet Sehat',
                'isi_konten' => 'Mengetahui Indeks Massa Tubuh (IMT) dan kebutuhan energi harian (TDEE) adalah langkah awal menyusun defisit kalori yang aman. Defisit moderat sekitar 300–500 kkal per hari disertai asupan protein cukup dan sayur tinggi serat membantu penurunan berat badan lebih stabil tanpa rasa lemas berlebihan.',
                'sumber' => 'World Health Organization (WHO) — Healthy Diet Fact Sheet',
                'url_sumber' => 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet',
                'status' => 'terbit',
            ],
            [
                'judul' => 'Peran Protein, Serat, dan Masak Mandiri dalam Menjaga Kenyang Lebih Lama',
                'kategori' => 'Gizi Makanan',
                'isi_konten' => 'Memasak menu sederhana seperti dada ayam kukus, telur rebus, tempe, dan sayur hijau dengan peralatan dapur yang ada membuat takaran gula, garam, dan minyak jauh lebih terkontrol dibandingkan membeli makanan siap saji tinggi kalori secara terus-menerus.',
                'sumber' => 'Kementerian Kesehatan RI — Isi Piringku',
                'url_sumber' => 'https://ayosehat.kemkes.go.id/isi-piringku-kebutuhan-gizi-harian-seimbang',
                'status' => 'terbit',
            ],
            [
                'judul' => 'Hubungan Asupan Air Putih, Durasi Tidur, dan Olahraga Ringan Terhadap Diet',
                'kategori' => 'Olahraga & Metabolisme',
                'isi_konten' => 'Kurang tidur dan kurang minum air putih sering memicu keinginan mengonsumsi makanan manis pada sore dan malam hari. Memadukan target air minum sesuai berat badan, aktivitas fisik minimal 20–30 menit, serta jam tidur teratur membantu menjaga konsistensi program diet jangka panjang.',
                'sumber' => 'World Health Organization (WHO) — Physical Activity Guidelines',
                'url_sumber' => 'https://www.who.int/news-room/fact-sheets/detail/physical-activity',
                'status' => 'terbit',
            ],
        ];

        foreach ($articles as $article) {
            Article::updateOrCreate(['judul' => $article['judul']], $article);
        }

        // Seed 7-day realistic diet, sugar, calorie, weight & habit history for demo exhibition account
        $today = CarbonImmutable::now('Asia/Jakarta')->startOfDay();
        $menuAyam = Menu::where('nama_menu', 'Dada Ayam Kukus Rempah & Nasi Merah')->first();
        $menuOat = Menu::where('nama_menu', 'Oat Hangat Telur Rebus & Sayur Hijau')->first();
        $menuTempe = Menu::where('nama_menu', 'Khas Padang: Gulai Tahu Tempe Daun Singkong Tanpa Santan')->first();
        $menuPecel = Menu::where('nama_menu', 'Khas Padang: Asam Padeh Ikan Tongkol/Kakap + Daun Singkong')->first();
        $menuKopi = Menu::where('nama_menu', 'Khas Padang: Teh Talua Manis Reguler (Pembanding Gula Tinggi)')->first();

        $weeklyFixtures = [
            ['offset' => 6, 'bb' => 76.6, 'air' => 2200, 'tidur' => 6.8, 'aktivitas' => 25, 'budget' => 40000, 'meals' => [
                ['menu' => $menuOat, 'waktu' => 'pagi', 'porsi' => 1],
                ['menu' => $menuAyam, 'waktu' => 'siang', 'porsi' => 1],
                ['menu' => $menuKopi, 'waktu' => 'minuman_camilan', 'porsi' => 1],
                ['menu' => $menuTempe, 'waktu' => 'malam', 'porsi' => 1],
            ]],
            ['offset' => 5, 'bb' => 76.5, 'air' => 2500, 'tidur' => 7.4, 'aktivitas' => 35, 'budget' => 40000, 'meals' => [
                ['menu' => $menuOat, 'waktu' => 'pagi', 'porsi' => 1],
                ['menu' => $menuPecel, 'waktu' => 'siang', 'porsi' => 1],
                ['menu' => $menuAyam, 'waktu' => 'malam', 'porsi' => 1],
            ]],
            ['offset' => 4, 'bb' => 76.3, 'air' => 2400, 'tidur' => 7.0, 'aktivitas' => 30, 'budget' => 35000, 'meals' => [
                ['menu' => $menuOat, 'waktu' => 'pagi', 'porsi' => 1],
                ['menu' => $menuAyam, 'waktu' => 'siang', 'porsi' => 1.5],
                ['menu' => $menuTempe, 'waktu' => 'malam', 'porsi' => 1],
            ]],
            ['offset' => 3, 'bb' => 76.2, 'air' => 2700, 'tidur' => 7.8, 'aktivitas' => 45, 'budget' => 40000, 'meals' => [
                ['menu' => $menuOat, 'waktu' => 'pagi', 'porsi' => 1],
                ['menu' => $menuAyam, 'waktu' => 'siang', 'porsi' => 1],
                ['menu' => $menuPecel, 'waktu' => 'malam', 'porsi' => 1],
            ]],
            ['offset' => 2, 'bb' => 76.1, 'air' => 2600, 'tidur' => 7.5, 'aktivitas' => 30, 'budget' => 40000, 'meals' => [
                ['menu' => $menuOat, 'waktu' => 'pagi', 'porsi' => 1],
                ['menu' => $menuPecel, 'waktu' => 'siang', 'porsi' => 1],
                ['menu' => $menuTempe, 'waktu' => 'malam', 'porsi' => 1.5],
            ]],
            ['offset' => 1, 'bb' => 76.0, 'air' => 2800, 'tidur' => 7.6, 'aktivitas' => 40, 'budget' => 40000, 'meals' => [
                ['menu' => $menuOat, 'waktu' => 'pagi', 'porsi' => 1],
                ['menu' => $menuAyam, 'waktu' => 'siang', 'porsi' => 1],
                ['menu' => $menuTempe, 'waktu' => 'malam', 'porsi' => 1],
            ]],
            ['offset' => 0, 'bb' => 75.8, 'air' => 1800, 'tidur' => 7.2, 'aktivitas' => 25, 'budget' => 40000, 'meals' => [
                ['menu' => $menuOat, 'waktu' => 'pagi', 'porsi' => 1],
                ['menu' => $menuAyam, 'waktu' => 'siang', 'porsi' => 1],
            ]],
        ];

        foreach ($weeklyFixtures as $fixture) {
            $tanggal = $today->subDays($fixture['offset'])->toDateString();

            $dailyLog = DailyLog::updateOrCreate(
                ['user_id' => $demoUser->id, 'tanggal' => $tanggal],
                [
                    'berat_badan_hari_ini' => $fixture['bb'],
                    'air_ml' => $fixture['air'],
                    'durasi_tidur' => $fixture['tidur'],
                    'aktivitas_menit' => $fixture['aktivitas'],
                    'target_kalori_harian' => 1950,
                    'batas_gula_harian' => 25,
                    'budget_awal' => $fixture['budget'],
                    'bahan_tersedia' => ['dada_ayam', 'telur', 'tempe', 'sayur_hijau', 'oat_gandum', 'beras_merah', 'bawang_rempah'],
                ]
            );

            if ($dailyLog->foodLogs()->count() === 0) {
                foreach ($fixture['meals'] as $meal) {
                    /** @var Menu|null $menu */
                    $menu = $meal['menu'];
                    if (! $menu) {
                        continue;
                    }
                    $porsi = (float) $meal['porsi'];

                    FoodLog::create([
                        'user_id' => $demoUser->id,
                        'daily_log_id' => $dailyLog->id,
                        'menu_id' => $menu->id,
                        'nama_makanan' => null,
                        'waktu_makan' => $meal['waktu'],
                        'porsi' => $porsi,
                        'kalori_aktual' => (int) round($menu->kalori_kkal * $porsi),
                        'gula_aktual_gram' => round($menu->gula_gram * $porsi, 1),
                        'harga_aktual' => (int) round($menu->estimasi_harga * $porsi),
                    ]);
                }
            }
        }
    }
}
