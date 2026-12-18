<?php

namespace App\Services;

use App\Models\DailyLog;
use App\Models\FoodLog;
use App\Models\User;
use Carbon\CarbonImmutable;

class DailyIntakeService
{
    public function getOrCreateTodayLog(User $user): DailyLog
    {
        $today = CarbonImmutable::now('Asia/Jakarta')->toDateString();
        $profile = $user->profile;

        $log = DailyLog::firstOrCreate(
            ['user_id' => $user->id, 'tanggal' => $today],
            [
                'berat_badan_hari_ini' => $profile?->berat_badan_kg,
                'air_ml' => 0,
                'durasi_tidur' => 0,
                'aktivitas_menit' => 0,
                'target_kalori_harian' => $profile?->target_kalori ?? 1900,
                'batas_gula_harian' => $profile?->batas_gula_gram ?? 36,
                'budget_awal' => $profile?->budget_harian_default,
                'bahan_tersedia' => [],
            ]
        );

        return $log->load(['foodLogs.menu']);
    }

    /**
     * Summarize daily sugar, calories, and optional budget status.
     *
     * @return array<string, mixed>
     */
    public function summarize(DailyLog $dailyLog): array
    {
        $foodLogs = $dailyLog->relationLoaded('foodLogs')
            ? $dailyLog->foodLogs
            : $dailyLog->foodLogs()->with('menu')->get();

        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);

        $totalKalori = (int) $foodLogs->sum('kalori_aktual');
        $targetKalori = max(1, (int) $dailyLog->target_kalori_harian);
        $kaloriPersen = (int) round(($totalKalori / $targetKalori) * 100);
        $kaloriStatus = $this->resolveQuotaStatus($totalKalori, $targetKalori);

        $totalGula = round((float) $foodLogs->sum('gula_aktual_gram'), 1);
        $batasGula = max(1, (int) $dailyLog->batas_gula_harian);
        $gulaPersen = (int) round(($totalGula / $batasGula) * 100);
        $gulaStatus = $this->resolveQuotaStatus($totalGula, $batasGula);

        $totalPengeluaran = (int) $foodLogs->sum('harga_aktual');
        $budgetAwal = $dailyLog->budget_awal;

        if ($budgetAwal === null) {
            $budgetSummary = [
                'budget_awal' => null,
                'total_pengeluaran' => $totalPengeluaran,
                'sisa_anggaran' => null,
                'persen' => null,
                'status' => 'tanpa_batas',
                'label' => 'Tanpa Batas Budget',
            ];
        } else {
            $sisaAnggaran = $budgetAwal - $totalPengeluaran;
            $budgetPersen = $budgetAwal > 0
                ? (int) round(($totalPengeluaran / $budgetAwal) * 100)
                : ($totalPengeluaran > 0 ? 100 : 0);

            if ($sisaAnggaran < 0) {
                $budgetStatus = 'melewati_batas';
                $budgetLabel = 'Melewati Budget';
            } elseif ($budgetPersen >= 80) {
                $budgetStatus = 'mendekati_batas';
                $budgetLabel = 'Mendekati Batas';
            } else {
                $budgetStatus = 'aman';
                $budgetLabel = 'Aman';
            }

            $budgetSummary = [
                'budget_awal' => $budgetAwal,
                'total_pengeluaran' => $totalPengeluaran,
                'sisa_anggaran' => $sisaAnggaran,
                'persen' => $budgetPersen,
                'status' => $budgetStatus,
                'label' => $budgetLabel,
            ];
        }

        return [
            'daily_log' => [
                'id' => $dailyLog->id,
                'tanggal' => $dailyLog->tanggal->toDateString(),
                'berat_badan_hari_ini' => $dailyLog->berat_badan_hari_ini,
                'air_ml' => $dailyLog->air_ml,
                'durasi_tidur' => $dailyLog->durasi_tidur,
                'aktivitas_menit' => $dailyLog->aktivitas_menit,
                'target_kalori_harian' => $dailyLog->target_kalori_harian,
                'batas_gula_harian' => $dailyLog->batas_gula_harian,
                'budget_awal' => $dailyLog->budget_awal,
                'bahan_tersedia' => $dailyLog->bahan_tersedia ?? [],
            ],
            'gula' => [
                'total_gram' => $totalGula,
                'total_sdt' => round($totalGula / $gramsPerSdt, 1),
                'batas_gram' => $batasGula,
                'batas_sdt' => round($batasGula / $gramsPerSdt, 1),
                'sisa_gram' => round($batasGula - $totalGula, 1),
                'persen' => $gulaPersen,
                'status' => $gulaStatus,
                'label' => $this->quotaLabel($gulaStatus),
            ],
            'kalori' => [
                'total_kkal' => $totalKalori,
                'target_kkal' => $targetKalori,
                'sisa_kkal' => $targetKalori - $totalKalori,
                'persen' => $kaloriPersen,
                'status' => $kaloriStatus,
                'label' => $this->quotaLabel($kaloriStatus),
            ],
            'budget' => $budgetSummary,
            'food_logs' => $foodLogs->sortByDesc('id')->values()->map(fn (FoodLog $item) => [
                'id' => $item->id,
                'menu_id' => $item->menu_id,
                'nama_tampil' => $item->menu?->nama_menu ?? $item->nama_makanan ?? 'Asupan Harian',
                'waktu_makan' => $item->waktu_makan,
                'porsi' => $item->porsi,
                'kalori_aktual' => $item->kalori_aktual,
                'gula_aktual_gram' => $item->gula_aktual_gram,
                'gula_aktual_sdt' => round($item->gula_aktual_gram / $gramsPerSdt, 1),
                'harga_aktual' => $item->harga_aktual,
                'created_at' => $item->created_at?->toISOString(),
            ])->all(),
        ];
    }

    private function resolveQuotaStatus(float $consumed, float $limit): string
    {
        if ($consumed > $limit) {
            return 'melewati_batas';
        }

        if ($consumed >= ($limit * 0.8)) {
            return 'mendekati_batas';
        }

        return 'aman';
    }

    private function quotaLabel(string $status): string
    {
        return match ($status) {
            'melewati_batas' => 'Melewati Batas',
            'mendekati_batas' => 'Mendekati Batas',
            default => 'Aman',
        };
    }
}
