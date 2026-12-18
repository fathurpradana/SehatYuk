<?php

namespace App\Services;

use App\Models\DailyLog;
use App\Models\UserProfile;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

class HabitRadarService
{
    /**
     * Evaluate non-diagnostic in-app diet, sugar & habit reminders in Asia/Jakarta (WIB).
     *
     * @return array<int, array{code: string, tone: string, title: string, message: string, timezone: string}>
     */
    public function evaluate(?DailyLog $dailyLog, ?UserProfile $profile, ?CarbonInterface $now = null): array
    {
        $clock = ($now ? CarbonImmutable::instance($now) : CarbonImmutable::now('Asia/Jakarta'))
            ->setTimezone('Asia/Jakarta');

        $tzLabel = 'WIB (Asia/Jakarta)';
        $targetAir = $profile?->target_air_ml ?? 2200;
        $targetTidur = $profile?->target_tidur_jam ?? 7.5;
        $batasGula = $dailyLog?->batas_gula_harian ?? $profile?->batas_gula_gram ?? 36;
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);

        $airMl = $dailyLog?->air_ml ?? 0;
        $durasiTidur = $dailyLog?->durasi_tidur ?? 0.0;
        $foodLogs = $dailyLog
            ? ($dailyLog->relationLoaded('foodLogs') ? $dailyLog->foodLogs : $dailyLog->foodLogs()->get())
            : collect();

        $totalGula = round((float) $foodLogs->sum('gula_aktual_gram'), 1);
        $totalSdt = round($totalGula / $gramsPerSdt, 1);

        $cards = [];

        if ($batasGula > 0 && $totalGula > $batasGula) {
            $cards[] = [
                'code' => 'sugar_over_limit',
                'tone' => 'rose',
                'title' => 'Asupan Gula Melewati Batas Harian',
                'message' => sprintf(
                    'Total gula tercatat %.1f g (~%.1f sdt) dari batas harian %d g. Pilih air putih dan menu rendah gula untuk sisa hari ini.',
                    $totalGula,
                    $totalSdt,
                    $batasGula
                ),
                'timezone' => $tzLabel,
            ];
        } elseif ($batasGula > 0 && $totalGula >= ($batasGula * 0.8)) {
            $cards[] = [
                'code' => 'sugar_near_limit',
                'tone' => 'amber',
                'title' => 'Asupan Gula Mendekati Batas',
                'message' => sprintf(
                    'Asupan gula sudah mencapai %.1f g (~%.1f sdt) dari batas %d g. Batasi minuman manis tambahan agar target diet tetap terjaga.',
                    $totalGula,
                    $totalSdt,
                    $batasGula
                ),
                'timezone' => $tzLabel,
            ];
        }

        if ($clock->hour >= 15 && $targetAir > 0 && $airMl < ($targetAir * 0.5)) {
            $cards[] = [
                'code' => 'hydration_afternoon',
                'tone' => 'info',
                'title' => 'Pengingat Air Putih Sore',
                'message' => sprintf(
                    'Asupan air putih hari ini %d ml dari target %d ml. Minum air bertahap sore ini membantu menjaga rasa kenyang dan hidrasi harian.',
                    $airMl,
                    $targetAir
                ),
                'timezone' => $tzLabel,
            ];
        }

        if ($durasiTidur < $targetTidur) {
            $cards[] = [
                'code' => 'sleep_schedule',
                'tone' => 'amber',
                'title' => 'Pengingat Pola Istirahat',
                'message' => sprintf(
                    'Durasi tidur tercatat %.1f jam dari target %.1f jam. Tidur cukup membantu mengatur rasa lapar dan konsistensi diet keesokan hari.',
                    $durasiTidur,
                    $targetTidur
                ),
                'timezone' => $tzLabel,
            ];
        }

        if ($foodLogs->count() === 0) {
            $cards[] = [
                'code' => 'meal_log_reminder',
                'tone' => 'neutral',
                'title' => 'Belum Ada Catatan Asupan Hari Ini',
                'message' => 'Sudah makan atau minum hari ini? Catat asupanmu di Menu Diet & Gula agar kuota kalori dan sendok teh gula tetap terpantau.',
                'timezone' => $tzLabel,
            ];
        }

        if ($cards === []) {
            $cards[] = [
                'code' => 'on_track',
                'tone' => 'success',
                'title' => 'Ritme Diet & Gula Terjaga Baik',
                'message' => 'Asupan gula masih dalam batas aman serta catatan minum, tidur, dan makan hari ini sudah terisi rapi.',
                'timezone' => $tzLabel,
            ];
        }

        return $cards;
    }
}
