<?php

namespace App\Services;

use App\Models\DailyLog;
use App\Models\UserProfile;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;

class HabitRadarService
{
    /**
     * Evaluate non-diagnostic in-app habit reminders in Asia/Jakarta time.
     *
     * @return array<int, array{code: string, tone: string, title: string, message: string}>
     */
    public function evaluate(?DailyLog $dailyLog, ?UserProfile $profile, ?CarbonInterface $now = null): array
    {
        $clock = ($now ? CarbonImmutable::instance($now) : CarbonImmutable::now('Asia/Jakarta'))
            ->setTimezone('Asia/Jakarta');

        $targetAir = $profile?->target_air_ml ?? 2000;
        $targetTidur = $profile?->target_tidur_jam ?? 7.5;

        $airMl = $dailyLog?->air_ml ?? 0;
        $durasiTidur = $dailyLog?->durasi_tidur ?? 0.0;
        $foodCount = $dailyLog
            ? ($dailyLog->relationLoaded('foodLogs') ? $dailyLog->foodLogs->count() : $dailyLog->foodLogs()->count())
            : 0;

        $cards = [];

        if ($clock->hour >= 15 && $targetAir > 0 && $airMl < ($targetAir * 0.5)) {
            $cards[] = [
                'code' => 'hydration_afternoon',
                'tone' => 'info',
                'title' => 'Pengingat Asupan Air Minum',
                'message' => sprintf(
                    'Catatan minummu hari ini %d ml dari target %d ml. Sempatkan minum air secara bertahap sore ini agar target harian lebih dekat.',
                    $airMl,
                    $targetAir
                ),
            ];
        }

        if ($durasiTidur < $targetTidur) {
            $cards[] = [
                'code' => 'sleep_schedule',
                'tone' => 'amber',
                'title' => 'Pengingat Pola Istirahat',
                'message' => sprintf(
                    'Durasi tidur tercatat %.1f jam dari target pribadi %.1f jam. Coba siapkan waktu istirahat sedikit lebih awal malam ini.',
                    $durasiTidur,
                    $targetTidur
                ),
            ];
        }

        if ($foodCount === 0) {
            $cards[] = [
                'code' => 'meal_log_reminder',
                'tone' => 'neutral',
                'title' => 'Catatan Makan Hari Ini',
                'message' => 'Sudah sempat makan? Catat makananmu jika sudah agar sisa anggaran harian tetap terpantau rapi.',
            ];
        }

        if ($cards === []) {
            $cards[] = [
                'code' => 'on_track',
                'tone' => 'success',
                'title' => 'Ritme Kebiasaan Terjaga',
                'message' => 'Catatan minum, tidur, dan makan hari ini sudah terisi dengan baik. Pertahankan ritme harianmu.',
            ];
        }

        return $cards;
    }
}
