<?php

namespace App\Services;

use App\Models\DailyLog;

class BudgetService
{
    /**
     * Calculate spending summary and 3-state budget status for a daily log.
     *
     * @return array{budget_awal: int, total_pengeluaran: int, sisa_anggaran: int, status: string, label: string}
     */
    public function summarize(DailyLog $dailyLog): array
    {
        $totalPengeluaran = (int) ($dailyLog->relationLoaded('foodLogs')
            ? $dailyLog->foodLogs->sum('harga_aktual')
            : $dailyLog->foodLogs()->sum('harga_aktual'));

        return $this->evaluate((int) $dailyLog->budget_awal, $totalPengeluaran);
    }

    /**
     * @return array{budget_awal: int, total_pengeluaran: int, sisa_anggaran: int, status: string, label: string}
     */
    public function evaluate(int $budgetAwal, int $totalPengeluaran): array
    {
        $sisaAnggaran = $budgetAwal - $totalPengeluaran;
        $threshold = (int) config('sehatyuk.survival_mode_threshold', 15000);

        if ($sisaAnggaran < 0) {
            $status = 'over_budget';
            $label = 'Melewati Anggaran';
        } elseif ($sisaAnggaran < $threshold) {
            $status = 'survival_mode';
            $label = 'Mode Tanggal Tua';
        } else {
            $status = 'safe';
            $label = 'Aman';
        }

        return [
            'budget_awal' => $budgetAwal,
            'total_pengeluaran' => $totalPengeluaran,
            'sisa_anggaran' => $sisaAnggaran,
            'status' => $status,
            'label' => $label,
        ];
    }
}
