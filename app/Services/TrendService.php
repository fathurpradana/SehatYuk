<?php

namespace App\Services;

use App\Models\DailyLog;
use App\Models\User;
use Carbon\CarbonImmutable;

class TrendService
{
    public function __construct(
        private readonly DailyIntakeService $dailyIntakeService,
        private readonly HabitRadarService $habitRadarService,
    ) {}

    /**
     * Build 7-day trend summary for Sugar, Calories, Body Weight, Water & Activity charts.
     *
     * @return array<string, mixed>
     */
    public function getWeeklyTrend(User $user): array
    {
        $profile = $user->profile;
        $today = CarbonImmutable::now('Asia/Jakarta')->startOfDay();
        $startDate = $today->subDays(6);

        $logs = DailyLog::with('foodLogs')
            ->where('user_id', $user->id)
            ->whereBetween('tanggal', [$startDate->toDateString(), $today->toDateString()])
            ->orderBy('tanggal')
            ->get()
            ->keyBy(fn (DailyLog $log) => $log->tanggal->toDateString());

        $days = [];
        $totalGula = 0.0;
        $totalKalori = 0;
        $totalAir = 0;
        $totalAktivitas = 0;
        $loggedDaysCount = 0;
        $latestWeight = $profile?->berat_badan_kg;

        for ($i = 0; $i < 7; $i++) {
            $date = $startDate->addDays($i);
            $dateKey = $date->toDateString();
            /** @var DailyLog|null $log */
            $log = $logs->get($dateKey);

            $gulaGram = 0.0;
            $kaloriKkal = 0;
            $pengeluaran = 0;

            if ($log) {
                $intake = $this->dailyIntakeService->summarize($log);
                $gulaGram = $intake['gula']['total_gram'];
                $kaloriKkal = $intake['kalori']['total_kkal'];
                $pengeluaran = $intake['budget']['total_pengeluaran'];

                $loggedDaysCount++;
                $totalGula += $gulaGram;
                $totalKalori += $kaloriKkal;
                $totalAir += $log->air_ml;
                $totalAktivitas += $log->aktivitas_menit;

                if ($log->berat_badan_hari_ini !== null) {
                    $latestWeight = $log->berat_badan_hari_ini;
                }
            }

            $days[] = [
                'tanggal' => $dateKey,
                'label' => $date->translatedFormat('D, d M'),
                'gula_gram' => $gulaGram,
                'batas_gula_gram' => $log?->batas_gula_harian ?? $profile?->batas_gula_gram ?? 36,
                'kalori_kkal' => $kaloriKkal,
                'target_kalori_kkal' => $log?->target_kalori_harian ?? $profile?->target_kalori ?? 1900,
                'berat_badan_kg' => $log?->berat_badan_hari_ini,
                'air_ml' => $log?->air_ml ?? 0,
                'durasi_tidur' => (float) ($log?->durasi_tidur ?? 0),
                'aktivitas_menit' => $log?->aktivitas_menit ?? 0,
                'total_pengeluaran' => $pengeluaran,
                'has_log' => $log !== null,
            ];
        }

        $todayLog = $logs->get($today->toDateString());
        $radarCards = $this->habitRadarService->evaluate($todayLog, $profile);
        $divisor = max($loggedDaysCount, 1);
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);
        $avgGula = round($totalGula / $divisor, 1);

        return [
            'user_name' => $user->name,
            'targets' => [
                'target_kalori' => $profile?->target_kalori ?? 1900,
                'batas_gula_gram' => $profile?->batas_gula_gram ?? 36,
                'batas_gula_sdt' => round(($profile?->batas_gula_gram ?? 36) / $gramsPerSdt, 1),
                'target_berat_kg' => $profile?->target_berat_kg ?? 60.0,
                'target_air_ml' => $profile?->target_air_ml ?? 2200,
                'target_tidur_jam' => $profile?->target_tidur_jam ?? 7.5,
            ],
            'summary' => [
                'logged_days' => $loggedDaysCount,
                'avg_gula_gram' => $avgGula,
                'avg_gula_sdt' => round($avgGula / $gramsPerSdt, 1),
                'avg_kalori_kkal' => (int) round($totalKalori / $divisor),
                'berat_terakhir_kg' => $latestWeight,
                'avg_air_ml' => (int) round($totalAir / $divisor),
                'total_aktivitas_menit' => $totalAktivitas,
            ],
            'days' => $days,
            'radar_cards' => $radarCards,
        ];
    }
}
