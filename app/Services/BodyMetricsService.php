<?php

namespace App\Services;

class BodyMetricsService
{
    /**
     * Calculate Kemenkes BMI, ideal weight range, Mifflin-St Jeor calories,
     * optimal sugar limit (grams & teaspoons), protein target, and water target.
     *
     * @return array<string, mixed>
     */
    public function calculate(
        float $tinggiBadanCm,
        float $beratBadanKg,
        int $usia,
        string $jenisKelamin,
        string $levelAktivitas,
        string $tujuanDiet,
        ?float $targetBeratKg = null
    ): array {
        $tinggiMeter = $tinggiBadanCm / 100.0;
        $imt = round($beratBadanKg / ($tinggiMeter * $tinggiMeter), 1);

        [$kategoriImt, $rekomendasiTujuan, $statusImtTone] = $this->classifyBmi($imt);

        $bbIdealMin = round(18.5 * ($tinggiMeter * $tinggiMeter), 1);
        $bbIdealMax = round(24.9 * ($tinggiMeter * $tinggiMeter), 1);

        $bmr = $jenisKelamin === 'wanita'
            ? (10 * $beratBadanKg) + (6.25 * $tinggiBadanCm) - (5 * $usia) - 161
            : (10 * $beratBadanKg) + (6.25 * $tinggiBadanCm) - (5 * $usia) + 5;

        $multiplier = match ($levelAktivitas) {
            'ringan' => 1.2,
            'aktif' => 1.55,
            default => 1.375,
        };

        $tdee = (int) round($bmr * $multiplier);

        $minSafeCalories = $jenisKelamin === 'wanita' ? 1200 : 1500;
        $targetKalori = match ($tujuanDiet) {
            'turun_bb' => max($tdee - 400, $minSafeCalories),
            'naik_bb' => $tdee + 300,
            default => $tdee,
        };

        $batasGulaGram = match ($tujuanDiet) {
            'turun_bb' => 25,
            'naik_bb' => 50,
            default => 36,
        };

        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);
        $batasGulaSdt = round($batasGulaGram / $gramsPerSdt, 1);

        $proteinFactor = match ($tujuanDiet) {
            'naik_bb' => 1.6,
            'turun_bb' => 1.4,
            default => 1.1,
        };
        $targetProteinGram = (int) round($beratBadanKg * $proteinFactor);

        $targetAirMl = max(1500, (int) (round(($beratBadanKg * 35) / 100) * 100));

        $selisihTargetKg = $targetBeratKg !== null
            ? round($targetBeratKg - $beratBadanKg, 1)
            : null;

        return [
            'imt' => $imt,
            'kategori_imt' => $kategoriImt,
            'tone_imt' => $statusImtTone,
            'rekomendasi_tujuan' => $rekomendasiTujuan,
            'rentang_bb_ideal' => [
                'min_kg' => $bbIdealMin,
                'max_kg' => $bbIdealMax,
            ],
            'selisih_target_kg' => $selisihTargetKg,
            'bmr_kkal' => (int) round($bmr),
            'tdee_kkal' => $tdee,
            'target_kalori' => $targetKalori,
            'target_protein_gram' => $targetProteinGram,
            'batas_gula_gram' => $batasGulaGram,
            'batas_gula_sdt' => $batasGulaSdt,
            'target_air_ml' => $targetAirMl,
        ];
    }

    /**
     * @return array{0: string, 1: string, 2: string}
     */
    private function classifyBmi(float $imt): array
    {
        if ($imt < 18.5) {
            return ['Berat Badan Kurang', 'naik_bb', 'amber'];
        }

        if ($imt <= 25.0) {
            return ['Berat Badan Normal / Ideal', 'jaga_bb', 'emerald'];
        }

        if ($imt <= 27.0) {
            return ['Kelebihan Berat Badan Ringan', 'turun_bb', 'amber'];
        }

        return ['Kelebihan Berat Badan Berat', 'turun_bb', 'rose'];
    }
}
