<?php

namespace App\Services;

use App\Models\Menu;
use Illuminate\Support\Str;

class PadangSwapService
{
    /**
     * Return Padang local culinary items with sugar/calorie breakdown,
     * local Padang exercise equivalents, and healthier swap recommendations.
     *
     * @return array<int, array<string, mixed>>
     */
    public function list(?string $search = null, ?string $kategori = null): array
    {
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);
        $menusByName = Menu::aktif()->get()->keyBy('nama_menu');

        $catalog = [
            [
                'id' => 1,
                'nama_kuliner' => 'Teh Talua Manis (1 Gelas)',
                'kategori' => 'minuman',
                'kalori_kkal' => 265,
                'gula_gram' => 26.0,
                'sumber_gizi' => 'TKPI Kemenkes RI & Estimasi Sajian Lokal Padang',
                'lokasi_olahraga' => 'GOR H. Agus Salim atau Pantai Padang',
                'swap_target_name' => 'Khas Padang: Kopi Kawa Daun Tawar (Aia Kawa No Sugar)',
                'fallback_swap' => [
                    'nama_menu' => 'Kopi Kawa Daun Tawar (Aia Kawa No Sugar)',
                    'kalori_kkal' => 10,
                    'gula_gram' => 0.0,
                ],
                'tips_pesan' => 'Pesan Aia Kawa tawar tanpa kental manis, atau minta Teh Talua 1/3 gula tanpa SKM agar batas gula harian tetap aman.',
            ],
            [
                'id' => 2,
                'nama_kuliner' => 'Nasi Rendang + Kuah Gulai Lengkap (1 Bungkus)',
                'kategori' => 'makanan',
                'kalori_kkal' => 760,
                'gula_gram' => 6.0,
                'sumber_gizi' => 'TKPI Kemenkes RI & Estimasi Sajian Lokal Padang',
                'lokasi_olahraga' => 'Pantai Padang sampai Jembatan Siti Nurbaya',
                'swap_target_name' => 'Khas Padang: Asam Padeh Ikan Tongkol/Kakap + Daun Singkong',
                'fallback_swap' => [
                    'nama_menu' => 'Asam Padeh Ikan Tongkol/Kakap + Daun Singkong',
                    'kalori_kkal' => 365,
                    'gula_gram' => 2.5,
                ],
                'tips_pesan' => 'Minta nasi setengah porsi, pilih lauk Asam Padeh atau Ayam Pop tanpa kulit, dan hindari siraman kuah gulai santan.',
            ],
            [
                'id' => 3,
                'nama_kuliner' => 'Bubur Kampiun 1 Mangkuk (Santan & Gula Merah)',
                'kategori' => 'makanan',
                'kalori_kkal' => 420,
                'gula_gram' => 30.0,
                'sumber_gizi' => 'TKPI Kemenkes RI & Estimasi Sajian Lokal Padang',
                'lokasi_olahraga' => 'GOR H. Agus Salim Padang',
                'swap_target_name' => 'Oat Hangat Telur Rebus & Sayur Hijau',
                'fallback_swap' => [
                    'nama_menu' => 'Oat Hangat Telur Rebus & Sayur Hijau',
                    'kalori_kkal' => 320,
                    'gula_gram' => 2.0,
                ],
                'tips_pesan' => 'Untuk sarapan rutin, ganti ke bubur oat gurih + telur rebus; jika ingin Bubur Kampiun, bagi 1 porsi untuk 2 orang.',
            ],
            [
                'id' => 4,
                'nama_kuliner' => 'Es Tebak Sirup & Kental Manis (1 Gelas)',
                'kategori' => 'minuman',
                'kalori_kkal' => 340,
                'gula_gram' => 34.0,
                'sumber_gizi' => 'TKPI Kemenkes RI & Estimasi Sajian Lokal Padang',
                'lokasi_olahraga' => 'Pantai Padang (Taplau)',
                'swap_target_name' => 'Beli Sehat: Air Kelapa Muda Murni Tanpa Sirup',
                'fallback_swap' => [
                    'nama_menu' => 'Air Kelapa Muda Murni Tanpa Sirup',
                    'kalori_kkal' => 65,
                    'gula_gram' => 8.0,
                ],
                'tips_pesan' => 'Ganti es campur bersirup dengan air kelapa muda murni tanpa gula merah cair atau potongan buah segar dingin.',
            ],
            [
                'id' => 5,
                'nama_kuliner' => 'Sate Padang Kuah Kental + Ketupat Penuh (10 Tusuk)',
                'kategori' => 'makanan',
                'kalori_kkal' => 580,
                'gula_gram' => 5.5,
                'sumber_gizi' => 'TKPI Kemenkes RI & Estimasi Sajian Lokal Padang',
                'lokasi_olahraga' => 'GOR H. Agus Salim Padang',
                'swap_target_name' => 'Khas Padang: Soto Padang Kuah Bening (Tanpa Kerupuk Merah)',
                'fallback_swap' => [
                    'nama_menu' => 'Soto Padang Kuah Bening (Tanpa Kerupuk Merah)',
                    'kalori_kkal' => 390,
                    'gula_gram' => 3.0,
                ],
                'tips_pesan' => 'Pilih Soto Padang kuah bening tanpa kerupuk merah, atau pesan Sate Padang dengan ketupat setengah dan kuah secukupnya.',
            ],
            [
                'id' => 6,
                'nama_kuliner' => 'Lamang Tapai 1 Porsi (Ketan Santan & Tapai Manis)',
                'kategori' => 'makanan',
                'kalori_kkal' => 355,
                'gula_gram' => 24.0,
                'sumber_gizi' => 'TKPI Kemenkes RI & Estimasi Sajian Lokal Padang',
                'lokasi_olahraga' => 'Taman Imam Bonjol Padang',
                'swap_target_name' => 'Beli Sehat: Buah Potong Segar Minimarket (Pepaya/Melon/Apel)',
                'fallback_swap' => [
                    'nama_menu' => 'Buah Potong Segar (Pepaya/Melon/Apel)',
                    'kalori_kkal' => 110,
                    'gula_gram' => 11.0,
                ],
                'tips_pesan' => 'Nikmati Lamang Tapai cukup 1–2 potong kecil sebagai selingan khusus; untuk camilan harian pilih buah potong segar.',
            ],
            [
                'id' => 7,
                'nama_kuliner' => 'Lontong Sayur Padang Kuah Santan + Kerupuk Merah',
                'kategori' => 'makanan',
                'kalori_kkal' => 540,
                'gula_gram' => 6.5,
                'sumber_gizi' => 'TKPI Kemenkes RI & Estimasi Sajian Lokal Padang',
                'lokasi_olahraga' => 'Pantai Padang (Taplau)',
                'swap_target_name' => 'Beli Sehat: Ayam Pop Tanpa Kulit + Daun Singkong + Nasi Setengah',
                'fallback_swap' => [
                    'nama_menu' => 'Ayam Pop Tanpa Kulit + Daun Singkong + Nasi Setengah',
                    'kalori_kkal' => 440,
                    'gula_gram' => 2.5,
                ],
                'tips_pesan' => 'Kurangi siraman kuah gulai santan dan kerupuk merah; tambahkan 1 telur rebus agar protein sarapan tercukupi.',
            ],
            [
                'id' => 8,
                'nama_kuliner' => 'Es Kopi Susu Gula Aren Reguler (Kedai Kopi Padang)',
                'kategori' => 'minuman',
                'kalori_kkal' => 240,
                'gula_gram' => 24.0,
                'sumber_gizi' => 'TKPI Kemenkes RI & Informasi Nilai Gizi Minuman',
                'lokasi_olahraga' => 'GOR H. Agus Salim Padang',
                'swap_target_name' => 'Beli Sehat: Es Americano / Kopi Hitam Tanpa Gula',
                'fallback_swap' => [
                    'nama_menu' => 'Es Americano / Kopi Hitam Tanpa Gula',
                    'kalori_kkal' => 10,
                    'gula_gram' => 0.0,
                ],
                'tips_pesan' => 'Pesan Iced Americano no sugar atau Latte susu rendah lemak tanpa sirup untuk menghemat hingga 6 sendok teh gula.',
            ],
            [
                'id' => 9,
                'nama_kuliner' => 'Boba Brown Sugar Milk Tea Reguler',
                'kategori' => 'minuman',
                'kalori_kkal' => 380,
                'gula_gram' => 38.0,
                'sumber_gizi' => 'Informasi Nilai Gizi Minuman & WHO Sugar Reference',
                'lokasi_olahraga' => 'Pantai Padang atau GOR H. Agus Salim',
                'swap_target_name' => 'Khas Padang: Smoothie Pisang Kepok & Susu Low Fat (Tanpa Gula)',
                'fallback_swap' => [
                    'nama_menu' => 'Khas Padang: Smoothie Pisang Kepok & Susu Low Fat (Tanpa Gula)',
                    'kalori_kkal' => 210,
                    'gula_gram' => 11.0,
                ],
                'tips_pesan' => 'Satu gelas boba reguler setara ~9,5 sdt gula! Ganti dengan smoothie buah tanpa sirup atau teh hijau tawar dingin.',
            ],
            [
                'id' => 10,
                'nama_kuliner' => 'Dendeng Balado Goreng Minyak + Nasi Penuh',
                'kategori' => 'makanan',
                'kalori_kkal' => 640,
                'gula_gram' => 5.0,
                'sumber_gizi' => 'TKPI Kemenkes RI & Estimasi Sajian Lokal Padang',
                'lokasi_olahraga' => 'Jembatan Siti Nurbaya & Pantai Padang',
                'swap_target_name' => 'Khas Padang: Dendeng Bakar/Batokok Minim Minyak + Lalapan',
                'fallback_swap' => [
                    'nama_menu' => 'Dendeng Bakar/Batokok Minim Minyak + Lalapan',
                    'kalori_kkal' => 420,
                    'gula_gram' => 3.5,
                ],
                'tips_pesan' => 'Pilih dendeng batokok bakar (bukan goreng kering berminyak), ambil nasi setengah porsi, dan tambahkan rebusan daun singkong.',
            ],
        ];

        $items = [];
        foreach ($catalog as $entry) {
            if ($kategori && in_array($kategori, ['makanan', 'minuman'], true) && $entry['kategori'] !== $kategori) {
                continue;
            }

            if ($search && ! Str::contains(Str::lower($entry['nama_kuliner']), Str::lower($search))) {
                continue;
            }

            /** @var Menu|null $matchedMenu */
            $matchedMenu = $menusByName->get($entry['swap_target_name']);
            $altKalori = $matchedMenu ? $matchedMenu->kalori_kkal : $entry['fallback_swap']['kalori_kkal'];
            $altGula = $matchedMenu ? (float) $matchedMenu->gula_gram : (float) $entry['fallback_swap']['gula_gram'];
            $altNama = $matchedMenu ? $matchedMenu->nama_menu : $entry['fallback_swap']['nama_menu'];

            // Conservative exercise burn estimates for ~65kg adult (brisk walk ~5 kkal/min, jogging ~9.5 kkal/min)
            $jalanCepatMenit = (int) max(5, round($entry['kalori_kkal'] / 5.0));
            $joggingMenit = (int) max(3, round($entry['kalori_kkal'] / 9.5));

            $hematKalori = max(0, $entry['kalori_kkal'] - $altKalori);
            $hematGulaGram = round(max(0, $entry['gula_gram'] - $altGula), 1);

            $items[] = [
                'id' => $entry['id'],
                'nama_kuliner' => $entry['nama_kuliner'],
                'kategori' => $entry['kategori'],
                'kalori_kkal' => $entry['kalori_kkal'],
                'gula_gram' => $entry['gula_gram'],
                'gula_sdt' => round($entry['gula_gram'] / $gramsPerSdt, 1),
                'level_gula' => Menu::resolveSugarLevel((float) $entry['gula_gram']),
                'sugar_grade' => Menu::resolveSugarGrade((float) $entry['gula_gram']),
                'sumber_gizi' => $entry['sumber_gizi'],
                'setara_olahraga' => [
                    'jalan_cepat_menit' => $jalanCepatMenit,
                    'jogging_menit' => $joggingMenit,
                    'konteks_lokal' => "Setara jogging ~{$joggingMenit} menit atau jalan cepat ~{$jalanCepatMenit} menit di {$entry['lokasi_olahraga']}.",
                ],
                'alternatif_sehat' => [
                    'menu_id' => $matchedMenu?->id,
                    'nama_menu' => $altNama,
                    'kalori_kkal' => $altKalori,
                    'gula_gram' => $altGula,
                    'gula_sdt' => round($altGula / $gramsPerSdt, 1),
                    'sugar_grade' => Menu::resolveSugarGrade($altGula),
                    'hemat_kalori' => $hematKalori,
                    'hemat_gula_gram' => $hematGulaGram,
                    'hemat_gula_sdt' => round($hematGulaGram / $gramsPerSdt, 1),
                    'tips_pesan' => $entry['tips_pesan'],
                ],
            ];
        }

        return $items;
    }
}
