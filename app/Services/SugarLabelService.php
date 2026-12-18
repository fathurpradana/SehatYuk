<?php

namespace App\Services;

use App\Models\Menu;
use App\Models\User;

class SugarLabelService
{
    /**
     * Evaluate packaged food/drink nutrition label sugar and serving-count trap.
     *
     * @return array<string, mixed>
     */
    public function evaluate(
        float $gulaPerSajianGram,
        float $jumlahSajian,
        ?string $namaProduk = null,
        ?float $kaloriPerSajian = null,
        ?User $user = null
    ): array {
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);
        $kemenkesLimit = (float) config('sehatyuk.max_sugar_national_gram', 50);
        $whoOptimalLimit = 25.0;

        $userLimit = $whoOptimalLimit;
        if ($user && $user->profile && $user->profile->batas_gula_gram > 0) {
            $userLimit = (float) $user->profile->batas_gula_gram;
        }

        $totalGulaGram = round($gulaPerSajianGram * $jumlahSajian, 1);
        $totalGulaSdt = round($totalGulaGram / $gramsPerSdt, 1);
        $totalKalori = $kaloriPerSajian !== null ? (int) round($kaloriPerSajian * $jumlahSajian) : 0;

        $sugarGrade = Menu::resolveSugarGrade($totalGulaGram);
        $levelGula = Menu::resolveSugarLevel($totalGulaGram);

        $persenUser = round(($totalGulaGram / max(1, $userLimit)) * 100, 1);
        $persenWho = round(($totalGulaGram / $whoOptimalLimit) * 100, 1);
        $persenKemenkes = round(($totalGulaGram / $kemenkesLimit) * 100, 1);

        $peringatanSajian = null;
        if ($jumlahSajian > 1) {
            $sajianLabel = rtrim(rtrim(number_format($jumlahSajian, 1, ',', ''), '0'), ',');
            $peringatanSajian = "Waspada jebakan sajian: 1 kemasan berisi {$sajianLabel} sajian, total gulanya {$sajianLabel}x lipat dari angka per sajian di label!";
        }

        $rekomendasi = match ($sugarGrade) {
            'A' => 'Sangat aman (nyaris 0 g gula). Pilihan terbaik untuk menjaga kuota gula harian.',
            'B' => 'Rendah gula dan ramah diet. Tetap perhatikan total asupan gula dari makanan lain hari ini.',
            'C' => 'Gula kategori sedang. Boleh dikonsumsi sesekali, namun perhatikan sisa kuota gula harianmu.',
            default => $persenWho >= 100
                ? 'Melebihi batas optimal WHO (25 g/hari) dalam 1 kemasan! Pertimbangkan berbagi atau ganti ke minuman tawar/air putih.'
                : 'Tinggi gula (Grade D). Sebaiknya batasi porsi atau tukar ke alternatif rendah gula seperti teh tawar / Kopi Kawa tawar.',
        };

        return [
            'nama_produk' => $namaProduk ?: 'Produk Kemasan',
            'gula_per_sajian_gram' => round($gulaPerSajianGram, 1),
            'jumlah_sajian' => round($jumlahSajian, 1),
            'total_gula_gram' => $totalGulaGram,
            'total_gula_sdt' => $totalGulaSdt,
            'total_kalori_kkal' => $totalKalori,
            'sugar_grade' => $sugarGrade,
            'level_gula' => $levelGula,
            'batas_harian_user_gram' => $userLimit,
            'persen_batas_harian_user' => $persenUser,
            'persen_batas_who_25g' => $persenWho,
            'persen_batas_kemenkes_50g' => $persenKemenkes,
            'peringatan_sajian' => $peringatanSajian,
            'rekomendasi_edukatif' => $rekomendasi,
            'sumber_referensi' => 'Permenkes RI No. 30/2013 (G4-G1-L5) & WHO Sugars Intake Guideline (2015)',
        ];
    }
}
