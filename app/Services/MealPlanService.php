<?php

namespace App\Services;

use App\Models\Menu;
use App\Models\User;
use Illuminate\Support\Collection;

class MealPlanService
{
    /**
     * Generate a balanced 1-day meal plan (or shuffle a single slot) respecting
     * diet goal, daily calorie target, sugar limit, kitchen tools, and optional budget.
     *
     * @param  array<int, int>  $excludeMenuIds
     * @param  array<int, string>|null  $alatMasakOverride
     * @return array<string, mixed>
     */
    public function generate(
        User $user,
        string $slot = 'all',
        array $excludeMenuIds = [],
        ?int $budgetHarian = null,
        ?array $alatMasakOverride = null
    ): array {
        $profile = $user->profile;
        $tujuanDiet = $profile?->tujuan_diet ?? 'jaga_bb';
        $targetKalori = (int) ($profile?->target_kalori ?? 1900);
        $batasGula = (float) ($profile?->batas_gula_gram ?? 25);
        $effectiveBudget = $budgetHarian ?? $profile?->budget_harian_default;
        $ownedTools = $alatMasakOverride ?? ($profile?->alat_masak ?? ['tanpa_alat']);
        $hasNoTools = in_array('tanpa_alat', $ownedTools, true) || count($ownedTools) === 0;

        $candidates = Menu::aktif()
            ->get()
            ->filter(function (Menu $menu) use ($tujuanDiet, $ownedTools, $hasNoTools): bool {
                $cocokDiet = $menu->cocok_diet ?? [];
                if (! in_array($tujuanDiet, $cocokDiet, true)) {
                    return false;
                }

                if ($tujuanDiet !== 'naik_bb' && $menu->level_gula === 'tinggi') {
                    return false;
                }

                if ($menu->kategori_penyajian === 'beli_sehat') {
                    return true;
                }

                if ($hasNoTools) {
                    return false;
                }

                $requiredTools = $menu->alat_masak ?? [];

                return count($requiredTools) > 0 && count(array_diff($requiredTools, $ownedTools)) === 0;
            })
            ->values();

        // Fallback if strict tool/diet filter yielded too few items
        if ($candidates->count() < 4) {
            $candidates = Menu::aktif()
                ->where('level_gula', '!=', 'tinggi')
                ->get()
                ->values();
        }

        $slotSpecs = [
            'pagi' => ['jenis' => 'makanan', 'calorie_share' => 0.24, 'budget_share' => 0.25],
            'siang' => ['jenis' => 'makanan', 'calorie_share' => 0.36, 'budget_share' => 0.35],
            'malam' => ['jenis' => 'makanan', 'calorie_share' => 0.28, 'budget_share' => 0.25],
            'minuman_camilan' => ['jenis' => 'minuman', 'calorie_share' => 0.12, 'budget_share' => 0.15],
        ];

        $usedIds = array_map('intval', $excludeMenuIds);
        $plan = [];
        $remainingSugar = $batasGula;
        $remainingBudget = $effectiveBudget !== null ? (int) $effectiveBudget : null;

        $slotsToPick = $slot === 'all' ? array_keys($slotSpecs) : [$slot];

        foreach ($slotsToPick as $currentSlot) {
            $spec = $slotSpecs[$currentSlot];
            $slotTargetCal = (int) round($targetKalori * $spec['calorie_share']);
            $slotMaxBudget = $remainingBudget !== null
                ? (int) max(5000, round($remainingBudget * ($slot === 'all' ? $spec['budget_share'] * 1.45 : 0.45)))
                : null;

            $picked = $this->pickForSlot(
                candidates: $candidates,
                jenis: $spec['jenis'],
                targetCal: $slotTargetCal,
                maxSugar: max(5.0, $remainingSugar),
                maxBudget: $slotMaxBudget,
                excludeIds: $usedIds,
            );

            if ($picked) {
                $usedIds[] = $picked->id;
                $remainingSugar = max(0, $remainingSugar - (float) $picked->gula_gram);
                if ($remainingBudget !== null) {
                    $remainingBudget = max(0, $remainingBudget - $picked->estimasi_harga);
                }
                $plan[$currentSlot] = $this->formatSlotMenu($picked);
            } else {
                $plan[$currentSlot] = null;
            }
        }

        $selected = collect($plan)->filter();
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);
        $totalKalori = (int) $selected->sum('kalori_kkal');
        $totalGula = round((float) $selected->sum('gula_gram'), 1);
        $totalProtein = round((float) $selected->sum('protein_gram'), 1);
        $totalHarga = (int) $selected->sum('estimasi_harga');

        return [
            'slot' => $slot,
            'target' => [
                'tujuan_diet' => $tujuanDiet,
                'kalori_harian' => $targetKalori,
                'batas_gula_gram' => $batasGula,
                'budget_harian' => $effectiveBudget,
            ],
            'plan' => $plan,
            'summary' => [
                'total_kalori' => $totalKalori,
                'total_gula_gram' => $totalGula,
                'total_gula_sdt' => round($totalGula / $gramsPerSdt, 1),
                'total_protein_gram' => $totalProtein,
                'total_estimasi_harga' => $totalHarga,
                'status_gula' => $totalGula <= $batasGula ? 'aman' : 'melebihi_batas',
            ],
        ];
    }

    /**
     * @param  Collection<int, Menu>  $candidates
     * @param  array<int, int>  $excludeIds
     */
    private function pickForSlot(
        Collection $candidates,
        string $jenis,
        int $targetCal,
        float $maxSugar,
        ?int $maxBudget,
        array $excludeIds
    ): ?Menu {
        $pool = $candidates->filter(fn (Menu $m) => $m->jenis === $jenis && ! in_array($m->id, $excludeIds, true));

        if ($pool->isEmpty()) {
            $pool = $candidates->filter(fn (Menu $m) => $m->jenis === $jenis);
        }

        if ($pool->isEmpty()) {
            $pool = $candidates;
        }

        $filtered = $pool->filter(function (Menu $m) use ($maxSugar, $maxBudget): bool {
            if ((float) $m->gula_gram > $maxSugar) {
                return false;
            }

            if ($maxBudget !== null && $m->estimasi_harga > $maxBudget) {
                return false;
            }

            return true;
        });

        if ($filtered->isEmpty()) {
            $filtered = $pool;
        }

        // Rank by closeness to slot target calories + low sugar preference, then randomize among top 6 for lively shuffle
        $topPool = $filtered
            ->sortBy(fn (Menu $m) => abs($m->kalori_kkal - $targetCal) + ($m->gula_gram * 8))
            ->take(6)
            ->values();

        if ($topPool->isEmpty()) {
            return null;
        }

        return $topPool->random();
    }

    /**
     * @return array<string, mixed>
     */
    private function formatSlotMenu(Menu $menu): array
    {
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);

        return [
            'id' => $menu->id,
            'nama_menu' => $menu->nama_menu,
            'jenis' => $menu->jenis,
            'kategori_penyajian' => $menu->kategori_penyajian,
            'kalori_kkal' => $menu->kalori_kkal,
            'gula_gram' => (float) $menu->gula_gram,
            'gula_sdt' => round(((float) $menu->gula_gram) / $gramsPerSdt, 1),
            'protein_gram' => (float) $menu->protein_gram,
            'serat_gram' => (float) ($menu->serat_gram ?? 0),
            'level_gula' => $menu->level_gula,
            'sugar_grade' => $menu->sugar_grade,
            'estimasi_harga' => $menu->estimasi_harga,
            'sumber_gizi' => $menu->sumber_gizi ?? 'TKPI Kemenkes RI',
            'is_padang_local' => (bool) $menu->is_padang_local,
            'tag' => $menu->tag,
            'deskripsi' => $menu->deskripsi,
            'cara_buat' => $menu->cara_buat,
        ];
    }
}
