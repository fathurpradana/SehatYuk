<?php

namespace App\Services;

use App\Models\Menu;
use Illuminate\Support\Collection;

class RecommendationService
{
    /**
     * Evaluate 3-Tier recommendations based on available tools, ingredients, and remaining budget.
     *
     * @param  array<int, string>  $alatMasak
     * @param  array<int, string>  $bahanTersedia
     * @return array<string, mixed>
     */
    public function evaluate(array $alatMasak, array $bahanTersedia, int $sisaAnggaran = 25000): array
    {
        $ownedTools = array_values(array_unique($alatMasak));
        $availableIngredients = array_values(array_unique($bahanTersedia));
        $hasNoTools = in_array('tanpa_alat', $ownedTools, true) || count($ownedTools) === 0;
        $isOverBudget = $sisaAnggaran < 0;
        $budgetStatus = $this->resolveBudgetStatus($sisaAnggaran);

        $activeMenus = Menu::aktif()->orderBy('estimasi_harga')->orderBy('id')->get();

        $tier1 = collect();
        $tier2 = collect();
        $tier3 = collect();

        foreach ($activeMenus as $menu) {
            if ($menu->kategori === 'warteg') {
                if (! $isOverBudget && $menu->estimasi_harga <= $sisaAnggaran) {
                    $tier3->push($this->formatMenu($menu, 'tier_3', []));
                }

                continue;
            }

            if ($hasNoTools) {
                continue;
            }

            $priceAllowed = $isOverBudget
                ? $menu->estimasi_harga === 0
                : $menu->estimasi_harga <= $sisaAnggaran;

            if (! $priceAllowed) {
                continue;
            }

            $requiredTools = $menu->alat_masak ?? [];
            $toolsMatched = count($requiredTools) > 0
                && count(array_diff($requiredTools, $ownedTools)) === 0;

            if (! $toolsMatched) {
                continue;
            }

            $requiredIngredients = $menu->bahan_utama ?? [];
            $totalRequired = count($requiredIngredients);
            if ($totalRequired === 0) {
                continue;
            }

            $matchedIngredients = array_values(array_intersect($requiredIngredients, $availableIngredients));
            $missingIngredients = array_values(array_diff($requiredIngredients, $availableIngredients));
            $matchRatio = count($matchedIngredients) / $totalRequired;

            if ($matchRatio >= 1.0) {
                $tier1->push($this->formatMenu($menu, 'tier_1', []));
            } elseif ($matchRatio >= 0.5) {
                $tier2->push($this->formatMenu($menu, 'tier_2', $missingIngredients));
            }
        }

        $primaryTier = $this->resolvePrimaryTier($hasNoTools, $tier1, $tier2);
        $readiness = $this->buildReadinessSummary($hasNoTools, $ownedTools, $availableIngredients, $tier1, $tier2, $tier3);

        return [
            'budget_status' => $budgetStatus,
            'sisa_anggaran' => $sisaAnggaran,
            'primary_tier' => $primaryTier,
            'readiness' => $readiness,
            'counts' => [
                'tier_1' => $tier1->count(),
                'tier_2' => $tier2->count(),
                'tier_3' => $tier3->count(),
            ],
            'tiers' => [
                'tier_1_siap_masak' => $tier1->values()->all(),
                'tier_2_beli_tambahan' => $tier2->values()->all(),
                'tier_3_terpaksa_beli' => $tier3->values()->all(),
            ],
        ];
    }

    private function resolveBudgetStatus(int $sisaAnggaran): string
    {
        $threshold = (int) config('sehatyuk.survival_mode_threshold', 15000);

        if ($sisaAnggaran < 0) {
            return 'over_budget';
        }

        if ($sisaAnggaran < $threshold) {
            return 'survival_mode';
        }

        return 'safe';
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $tier1
     * @param  Collection<int, array<string, mixed>>  $tier2
     */
    private function resolvePrimaryTier(bool $hasNoTools, Collection $tier1, Collection $tier2): string
    {
        if ($hasNoTools) {
            return 'tier_3';
        }

        if ($tier1->isNotEmpty()) {
            return 'tier_1';
        }

        if ($tier2->isNotEmpty()) {
            return 'tier_2';
        }

        return 'tier_3';
    }

    /**
     * @param  array<int, string>  $ownedTools
     * @param  array<int, string>  $availableIngredients
     * @param  Collection<int, array<string, mixed>>  $tier1
     * @param  Collection<int, array<string, mixed>>  $tier2
     * @param  Collection<int, array<string, mixed>>  $tier3
     * @return array<string, mixed>
     */
    private function buildReadinessSummary(
        bool $hasNoTools,
        array $ownedTools,
        array $availableIngredients,
        Collection $tier1,
        Collection $tier2,
        Collection $tier3
    ): array {
        $ingredientCount = count($availableIngredients);
        $toolCount = $hasNoTools ? 0 : count($ownedTools);

        if ($hasNoTools) {
            return [
                'status_code' => 'terpaksa_beli',
                'headline' => 'JALUR TERPAKSA BELI / WARTEG (Tanpa Alat Masak)',
                'description' => sprintf(
                    'Karena alat masak belum tersedia, sistem langsung menyorot %d pilihan warteg/beli yang hemat sesuai sisa anggaran.',
                    $tier3->count()
                ),
            ];
        }

        if ($tier1->isNotEmpty()) {
            return [
                'status_code' => 'siap_masak',
                'headline' => sprintf(
                    'BISA MASAK DARI STOK (%d Bahan + %d Alat)',
                    $ingredientCount,
                    $toolCount
                ),
                'description' => sprintf(
                    'Ditemukan %d menu Siap Masak (Tier 1), %d menu Beli Tambahan Ringan (Tier 2), dan %d opsi Terpaksa Beli (Tier 3) sebagai cadangan.',
                    $tier1->count(),
                    $tier2->count(),
                    $tier3->count()
                ),
            ];
        }

        if ($tier2->isNotEmpty()) {
            return [
                'status_code' => 'beli_tambahan',
                'headline' => sprintf(
                    'MASAK + BELI TAMBAHAN RINGAN (%d Bahan + %d Alat)',
                    $ingredientCount,
                    $toolCount
                ),
                'description' => sprintf(
                    'Stok bahan sudah mencukupi ≥ 50%% untuk %d menu masak (Tier 2). Kamu cukup membeli bahan yang kurang saja, atau pilih %d opsi warteg.',
                    $tier2->count(),
                    $tier3->count()
                ),
            ];
        }

        return [
            'status_code' => 'stok_belum_cocok',
            'headline' => sprintf(
                'STOK BELUM CUKUP UNTUK MASAK (%d Bahan + %d Alat)',
                $ingredientCount,
                $toolCount
            ),
            'description' => sprintf(
                'Belum ada menu masak yang cocok dengan kombinasi bahan & alat saat ini. Sistem menyiapkan %d opsi Terpaksa Beli / Warteg yang terukur harganya.',
                $tier3->count()
            ),
        ];
    }

    /**
     * @param  array<int, string>  $missingIngredients
     * @return array<string, mixed>
     */
    private function formatMenu(Menu $menu, string $tier, array $missingIngredients): array
    {
        return [
            'id' => $menu->id,
            'tier' => $tier,
            'nama_menu' => $menu->nama_menu,
            'kategori' => $menu->kategori,
            'estimasi_harga' => $menu->estimasi_harga,
            'alat_masak' => $menu->alat_masak,
            'bahan_utama' => $menu->bahan_utama,
            'bahan_kurang' => $missingIngredients,
            'tag' => $menu->tag,
            'deskripsi' => $menu->deskripsi,
            'cara_buat' => $menu->cara_buat,
        ];
    }
}
