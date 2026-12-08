<?php

namespace App\Services;

use App\Models\DailyLog;
use App\Models\User;
use Carbon\CarbonImmutable;

class TrendService
{
    public function __construct(
        private readonly BudgetService $budgetService,
        private readonly HabitRadarService $habitRadarService,
    ) {}

    /**
     * Build 7-day trend summary for charts and radar cards.
     *
     * @return array<string, mixed>
     */
    public function getWeeklyTrend(User $user, bool $isDemoPreview = false): array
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
        $totalAir = 0;
        $totalTidur = 0.0;
        $totalAktivitas = 0;
        $totalPengeluaran = 0;
        $loggedDaysCount = 0;

        for ($i = 0; $i < 7; $i++) {
            $date = $startDate->addDays($i);
            $dateKey = $date->toDateString();
            /** @var DailyLog|null $log */
            $log = $logs->get($dateKey);

            $budget = $log
                ? $this->budgetService->summarize($log)
                : $this->budgetService->evaluate($profile?->budget_harian_default ?? 25000, 0);

            $airMl = $log?->air_ml ?? 0;
            $tidurJam = (float) ($log?->durasi_tidur ?? 0);
            $aktivitasMenit = $log?->aktivitas_menit ?? 0;

            if ($log) {
                $loggedDaysCount++;
                $totalAir += $airMl;
                $totalTidur += $tidurJam;
                $totalAktivitas += $aktivitasMenit;
                $totalPengeluaran += $budget['total_pengeluaran'];
            }

            $days[] = [
                'tanggal' => $dateKey,
                'label' => $date->translatedFormat('D, d M'),
                'air_ml' => $airMl,
                'durasi_tidur' => $tidurJam,
                'aktivitas_menit' => $aktivitasMenit,
                'budget_awal' => $budget['budget_awal'],
                'total_pengeluaran' => $budget['total_pengeluaran'],
                'sisa_anggaran' => $budget['sisa_anggaran'],
                'budget_status' => $budget['status'],
                'has_log' => $log !== null,
            ];
        }

        $todayLog = $logs->get($today->toDateString());
        $radarCards = $this->habitRadarService->evaluate($todayLog, $profile);
        $divisor = max($loggedDaysCount, 1);

        return [
            'is_demo_preview' => $isDemoPreview,
            'user_name' => $user->name,
            'targets' => [
                'target_air_ml' => $profile?->target_air_ml ?? 2000,
                'target_tidur_jam' => $profile?->target_tidur_jam ?? 7.5,
                'budget_harian_default' => $profile?->budget_harian_default ?? 25000,
            ],
            'summary' => [
                'logged_days' => $loggedDaysCount,
                'avg_air_ml' => (int) round($totalAir / $divisor),
                'avg_tidur_jam' => round($totalTidur / $divisor, 1),
                'total_aktivitas_menit' => $totalAktivitas,
                'total_pengeluaran_7_hari' => $totalPengeluaran,
            ],
            'days' => $days,
            'radar_cards' => $radarCards,
        ];
    }
}
