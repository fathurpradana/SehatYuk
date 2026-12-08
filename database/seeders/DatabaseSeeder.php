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
            ['email' => 'admin@sehatyuk.test'],
            [
                'name' => 'Admin SehatYuk',
                'password' => Hash::make('AdminSehatYuk123!'),
                'role' => 'admin',
            ]
        );

        $mahasiswa = User::updateOrCreate(
            ['email' => 'mahasiswa@sehatyuk.test'],
            [
                'name' => 'Raka Pratama',
                'password' => Hash::make('UserSehatYuk123!'),
                'role' => 'user',
            ]
        );

        UserProfile::updateOrCreate(
            ['user_id' => $mahasiswa->id],
            [
                'target_air_ml' => 2000,
                'target_tidur_jam' => 7.5,
                'budget_harian_default' => 25000,
                'alat_masak' => ['rice_cooker', 'teko_listrik'],
            ]
        );

        $menus = [
            [
                'nama_menu' => 'Nasi Telur Kecap Rice Cooker',
                'kategori' => 'masak',
                'estimasi_harga' => 0,
                'alat_masak' => ['rice_cooker'],
                'bahan_utama' => ['beras', 'telur', 'kecap'],
                'tag' => 'Stok Kos Rp0',
                'deskripsi' => 'Menu andalan anak kos saat stok beras, telur, dan kecap sudah ada di kamar. Praktis dimasak sekali jalan di rice cooker.',
                'cara_buat' => 'Masak beras seperti biasa di rice cooker. Saat air hampir surut, pecahkan telur di atas nasi, tambahkan kecap, tutup kembali 8 menit hingga matang.',
                'status' => 'aktif',
            ],
            [
                'nama_menu' => 'Mie Kuah Telur & Sayur Teko Listrik',
                'kategori' => 'masak',
                'estimasi_harga' => 0,
                'alat_masak' => ['teko_listrik'],
                'bahan_utama' => ['mie_instan', 'telur', 'sayur_hijau'],
                'tag' => 'Cepat 10 Menit',
                'deskripsi' => 'Olahan cepat memakai teko listrik dengan tambahan protein telur dan serat sayur hijau agar lebih mengenyangkan.',
                'cara_buat' => 'Didihkan air di teko listrik, masukkan mie instan dan telur, lalu masukkan sayur hijau 1 menit terakhir. Sajikan dengan bumbu secukupnya.',
                'status' => 'aktif',
            ],
            [
                'nama_menu' => 'Tumis Tempe Bawang Kecap',
                'kategori' => 'masak',
                'estimasi_harga' => 6000,
                'alat_masak' => ['kompor', 'wajan'],
                'bahan_utama' => ['tempe', 'bawang', 'kecap'],
                'tag' => 'Beli Tambahan Ringan',
                'deskripsi' => 'Protein nabati terjangkau yang awet untuk dua kali makan. Cukup beli tempe Rp5.000 jika bawang dan kecap sudah tersedia.',
                'cara_buat' => 'Potong dadu tempe, tumis bawang hingga harum di wajan, masukkan tempe dan sedikit air, tambahkan kecap lalu masak hingga meresap.',
                'status' => 'aktif',
            ],
            [
                'nama_menu' => 'Sup Tahu Sayur Hijau Hangat',
                'kategori' => 'masak',
                'estimasi_harga' => 7000,
                'alat_masak' => ['rice_cooker'],
                'bahan_utama' => ['tahu', 'sayur_hijau', 'bawang'],
                'tag' => 'Ringan & Segar',
                'deskripsi' => 'Pilihan berkuah hangat tanpa kompor, cocok untuk malam hari agar makan tetap teratur dan ramah di kantong.',
                'cara_buat' => 'Didihkan air dan irisan bawang di rice cooker, masukkan potongan tahu 5 menit, lalu masukkan sayur hijau hingga layu dan koreksi rasa.',
                'status' => 'aktif',
            ],
            [
                'nama_menu' => 'Nasi Sarden Praktis Rice Cooker',
                'kategori' => 'masak',
                'estimasi_harga' => 11000,
                'alat_masak' => ['rice_cooker'],
                'bahan_utama' => ['beras', 'sarden', 'bawang'],
                'tag' => 'Lauk Instan Hemat',
                'deskripsi' => 'Satu kaleng sarden bisa dibagi untuk dua porsi makan bersama nasi hangat dari stok beras kos.',
                'cara_buat' => 'Hangatkan sarden bersama irisan bawang di panci rice cooker selama 5 menit, lalu sajikan bersama nasi hangat.',
                'status' => 'aktif',
            ],
            [
                'nama_menu' => 'Warteg: Nasi + Orek Tempe + Tumis Sayur',
                'kategori' => 'warteg',
                'estimasi_harga' => 10000,
                'alat_masak' => ['tanpa_alat'],
                'bahan_utama' => ['beras', 'tempe', 'sayur_hijau'],
                'tag' => 'Mode Tanggal Tua',
                'deskripsi' => 'Pilihan terpaksa beli paling aman untuk dompet saat tidak sempat masak atau tidak memiliki alat masak di kamar.',
                'cara_buat' => 'Pesan porsi nasi sedang dengan orek tempe dan satu jenis sayur tumis di warteg terdekat.',
                'status' => 'aktif',
            ],
            [
                'nama_menu' => 'Warteg: Nasi + Telur Balado + Sayur Sop',
                'kategori' => 'warteg',
                'estimasi_harga' => 13000,
                'alat_masak' => ['tanpa_alat'],
                'bahan_utama' => ['beras', 'telur', 'sayur_hijau'],
                'tag' => 'Hemat < Rp15.000',
                'deskripsi' => 'Kombinasi lauk telur dan kuah sayur hangat yang tetap masuk batas Mode Tanggal Tua di bawah Rp15.000.',
                'cara_buat' => 'Pilih lauk telur balado/dadar ditambah sayur sop atau bening agar asupan cairan dan serat tetap terjaga.',
                'status' => 'aktif',
            ],
            [
                'nama_menu' => 'Warteg: Nasi + Ayam Suwir + Tahu Bacem',
                'kategori' => 'warteg',
                'estimasi_harga' => 15000,
                'alat_masak' => ['tanpa_alat'],
                'bahan_utama' => ['beras', 'ayam', 'tahu'],
                'tag' => 'Terpaksa Beli Seimbang',
                'deskripsi' => 'Opsi beli di luar dengan sumber protein hewani dan nabati seimbang ketika jadwal kuliah sedang padat.',
                'cara_buat' => 'Pesan paket nasi ayam suwir dan tahu bacem, lalu catat harga aktual di food log agar sisa budget tetap terpantau.',
                'status' => 'aktif',
            ],
        ];

        foreach ($menus as $menu) {
            Menu::updateOrCreate(['nama_menu' => $menu['nama_menu']], $menu);
        }

        $articles = [
            [
                'judul' => 'Strategi Cek Stok & Alat Kos Sebelum Beli Makanan di Luar',
                'kategori' => 'Anggaran Hemat',
                'isi_konten' => 'Kebocoran uang makan anak kos sering terjadi karena keputusan spontan membeli makanan sebelum memeriksa bahan yang masih ada di kamar. Dengan mencatat stok dasar seperti beras, telur, dan kecap serta menyesuaikan menu dengan alat masak yang dimiliki, pengeluaran harian bisa ditekan secara realistis tanpa melewatkan waktu makan.',
                'sumber' => 'Otoritas Jasa Keuangan (OJK) — Sikapi Uangmu',
                'url_sumber' => 'https://sikapiuangmu.ojk.go.id',
                'status' => 'terbit',
            ],
            [
                'judul' => 'Panduan Praktis Menjaga Asupan Air Minum Saat Jadwal Kuliah Padat',
                'kategori' => 'Kebiasaan Sehat',
                'isi_konten' => 'Membawa botol minum isi ulang dan membagi target minum ke beberapa sesi (pagi, siang, dan sore) membantu menjaga rutinitas hidrasi harian. Catatan minum sederhana membantu Anda menyadari kapan asupan air masih jauh dari target pribadi.',
                'sumber' => 'Kementerian Kesehatan RI — Ayo Sehat',
                'url_sumber' => 'https://ayosehat.kemkes.go.id',
                'status' => 'terbit',
            ],
            [
                'judul' => 'Aktivitas Fisik Ringan 15–30 Menit dan Pola Tidur Teratur untuk Mahasiswa',
                'kategori' => 'Gerak & Istirahat',
                'isi_konten' => 'Jalan kaki ke kampus, peregangan di kamar kos, atau olahraga ringan secara konsisten mendukung kebugaran harian. Memadukan gerak rutin dengan jam tidur yang stabil membantu menjaga energi sepanjang hari kuliah tanpa membebani jadwal.',
                'sumber' => 'World Health Organization (WHO) — Physical Activity Guidelines',
                'url_sumber' => 'https://www.who.int/news-room/fact-sheets/detail/physical-activity',
                'status' => 'terbit',
            ],
            [
                'judul' => 'Mengatur Menu Sederhana dengan Rice Cooker Saat Mode Tanggal Tua',
                'kategori' => 'Anggaran Hemat',
                'isi_konten' => 'Ketika sisa anggaran makan menipis menjelang kiriman berikutnya, memanfaatkan rice cooker untuk memasak nasi sekaligus lauk sederhana seperti telur atau tahu membantu menjaga porsi makan tetap teratur tanpa harus memaksakan pengeluaran di luar batas.',
                'sumber' => 'Kementerian Kesehatan RI — Isi Piringku',
                'url_sumber' => 'https://ayosehat.kemkes.go.id/isi-piringku-kebutuhan-gizi-harian-seimbang',
                'status' => 'terbit',
            ],
        ];

        foreach ($articles as $article) {
            Article::updateOrCreate(['judul' => $article['judul']], $article);
        }

        $today = CarbonImmutable::now('Asia/Jakarta')->startOfDay();
        $menuRiceCooker = Menu::where('nama_menu', 'Nasi Telur Kecap Rice Cooker')->first();
        $menuWartegOrek = Menu::where('nama_menu', 'Warteg: Nasi + Orek Tempe + Tumis Sayur')->first();
        $menuWartegTelur = Menu::where('nama_menu', 'Warteg: Nasi + Telur Balado + Sayur Sop')->first();

        $weeklyFixtures = [
            ['offset' => 6, 'air' => 1800, 'tidur' => 7.0, 'aktivitas' => 25, 'budget' => 25000, 'meals' => [
                ['menu_id' => $menuRiceCooker?->id, 'nama' => null, 'waktu' => 'pagi', 'harga' => 0],
                ['menu_id' => $menuWartegOrek?->id, 'nama' => null, 'waktu' => 'siang', 'harga' => 10000],
                ['menu_id' => null, 'nama' => 'Bubur Kacang Hijau Kos', 'waktu' => 'malam', 'harga' => 8000],
            ]],
            ['offset' => 5, 'air' => 2100, 'tidur' => 7.5, 'aktivitas' => 35, 'budget' => 25000, 'meals' => [
                ['menu_id' => $menuRiceCooker?->id, 'nama' => null, 'waktu' => 'pagi', 'harga' => 0],
                ['menu_id' => $menuWartegTelur?->id, 'nama' => null, 'waktu' => 'siang', 'harga' => 13000],
            ]],
            ['offset' => 4, 'air' => 1650, 'tidur' => 6.5, 'aktivitas' => 20, 'budget' => 20000, 'meals' => [
                ['menu_id' => $menuWartegOrek?->id, 'nama' => null, 'waktu' => 'siang', 'harga' => 10000],
                ['menu_id' => null, 'nama' => 'Nasi Goreng Telur Depan Kos', 'waktu' => 'malam', 'harga' => 12000],
            ]],
            ['offset' => 3, 'air' => 2200, 'tidur' => 8.0, 'aktivitas' => 40, 'budget' => 25000, 'meals' => [
                ['menu_id' => $menuRiceCooker?->id, 'nama' => null, 'waktu' => 'pagi', 'harga' => 0],
                ['menu_id' => $menuWartegOrek?->id, 'nama' => null, 'waktu' => 'malam', 'harga' => 10000],
            ]],
            ['offset' => 2, 'air' => 1950, 'tidur' => 7.2, 'aktivitas' => 30, 'budget' => 25000, 'meals' => [
                ['menu_id' => $menuWartegTelur?->id, 'nama' => null, 'waktu' => 'siang', 'harga' => 13000],
                ['menu_id' => $menuRiceCooker?->id, 'nama' => null, 'waktu' => 'malam', 'harga' => 0],
            ]],
            ['offset' => 1, 'air' => 2050, 'tidur' => 7.5, 'aktivitas' => 30, 'budget' => 20000, 'meals' => [
                ['menu_id' => $menuRiceCooker?->id, 'nama' => null, 'waktu' => 'pagi', 'harga' => 0],
                ['menu_id' => $menuWartegOrek?->id, 'nama' => null, 'waktu' => 'siang', 'harga' => 10000],
            ]],
            ['offset' => 0, 'air' => 1400, 'tidur' => 6.8, 'aktivitas' => 20, 'budget' => 25000, 'meals' => [
                ['menu_id' => $menuRiceCooker?->id, 'nama' => null, 'waktu' => 'pagi', 'harga' => 0],
                ['menu_id' => $menuWartegOrek?->id, 'nama' => null, 'waktu' => 'siang', 'harga' => 10000],
            ]],
        ];

        foreach ($weeklyFixtures as $fixture) {
            $tanggal = $today->subDays($fixture['offset'])->toDateString();

            $dailyLog = DailyLog::updateOrCreate(
                ['user_id' => $mahasiswa->id, 'tanggal' => $tanggal],
                [
                    'air_ml' => $fixture['air'],
                    'durasi_tidur' => $fixture['tidur'],
                    'aktivitas_menit' => $fixture['aktivitas'],
                    'budget_awal' => $fixture['budget'],
                    'bahan_tersedia' => ['beras', 'telur', 'tempe', 'sayur_hijau', 'bawang', 'kecap'],
                ]
            );

            if ($dailyLog->foodLogs()->count() === 0) {
                foreach ($fixture['meals'] as $meal) {
                    FoodLog::create([
                        'user_id' => $mahasiswa->id,
                        'daily_log_id' => $dailyLog->id,
                        'menu_id' => $meal['menu_id'],
                        'nama_makanan' => $meal['nama'],
                        'waktu_makan' => $meal['waktu'],
                        'harga_aktual' => $meal['harga'],
                    ]);
                }
            }
        }
    }
}
