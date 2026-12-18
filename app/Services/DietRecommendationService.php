<?php

namespace App\Services;

use App\Models\Menu;
use Illuminate\Support\Collection;

class DietRecommendationService
{
    /**
     * Evaluate 3-Tier healthy diet recommendations based on diet goal,
     * sugar safety, tools, available ingredients, and optional remaining budget.
     *
     * @param  array<int, string>  $alatMasak
     * @param  array<int, string>  $bahanTersedia
     * @return array<string, mixed>
     */
    public function evaluate(
        string $tujuanDiet,
        array $alatMasak,
        array $bahanTersedia = [],
        ?int $sisaAnggaran = null,
        ?float $sisaGulaGram = null,
        ?int $sisaKalori = null
    ): array {
        $ownedTools = array_values(array_unique($alatMasak));
        $availableIngredients = array_values(array_unique($bahanTersedia));
        $hasNoTools = in_array('tanpa_alat', $ownedTools, true) || count($ownedTools) === 0;
        $hasNoIngredients = count($availableIngredients) === 0;
        $hasBudgetLimit = $sisaAnggaran !== null;

        $activeMenus = Menu::aktif()
            ->orderByDesc('is_padang_local')
            ->orderBy('gula_gram')
            ->orderBy('estimasi_harga')
            ->orderBy('id')
            ->get();

        $tier1 = collect();
        $tier2 = collect();
        $tier3 = collect();

        foreach ($activeMenus as $menu) {
            // Respect diet goal suitability
            $cocokDiet = $menu->cocok_diet ?? [];
            if (! in_array($tujuanDiet, $cocokDiet, true)) {
                continue;
            }

            // Never recommend high-sugar items during weight-loss diet
            if ($tujuanDiet === 'turun_bb' && $menu->level_gula === 'tinggi') {
                continue;
            }

            // Optional remaining sugar/calorie awareness (if still positive)
            if ($sisaGulaGram !== null && $sisaGulaGram >= 0 && $menu->gula_gram > max($sisaGulaGram, 5)) {
                continue;
            }

            if ($sisaKalori !== null && $sisaKalori >= 250 && $menu->kalori_kkal > ($sisaKalori + 100)) {
                continue;
            }

            // Optional budget filter (fallback: if budget is null, show all healthy options regardless of price)
            if ($hasBudgetLimit) {
                $priceAllowed = $sisaAnggaran < 0
                    ? $menu->estimasi_harga === 0
                    : $menu->estimasi_harga <= $sisaAnggaran;

                if (! $priceAllowed) {
                    continue;
                }
            }

            if ($menu->kategori_penyajian === 'beli_sehat') {
                $tier3->push($this->formatMenu($menu, 'tier_3', []));

                continue;
            }

            if ($hasNoTools) {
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

            if ($hasNoIngredients) {
                $tier2->push($this->formatMenu($menu, 'tier_2', $requiredIngredients));

                continue;
            }

            $matched = array_values(array_intersect($requiredIngredients, $availableIngredients));
            $missing = array_values(array_diff($requiredIngredients, $availableIngredients));
            $ratio = count($matched) / $totalRequired;

            if ($ratio >= 1.0) {
                $tier1->push($this->formatMenu($menu, 'tier_1', []));
            } elseif ($ratio >= 0.5) {
                $tier2->push($this->formatMenu($menu, 'tier_2', $missing));
            }
        }

        $primaryTier = $this->resolvePrimaryTier($hasNoTools, $hasNoIngredients, $tier1, $tier2);
        $fallbackNotice = null;

        if ($hasNoTools) {
            $fallbackNotice = 'Mode Tanpa Alat Masak aktif: sistem langsung menyorot pilihan Beli Makanan Sehat di Kota Padang (Tier 3) yang ramah diet dan rendah gula.';
        } elseif ($hasNoIngredients) {
            $fallbackNotice = 'Bahan di rumah belum dipilih: pilih chip bahan di bawah untuk membuka Tier 1 (bisa langsung dimasak), atau cek ide masak sehat di Tier 2 & opsi Beli Sehat Padang di Tier 3.';
        }

        return [
            'tujuan_diet' => $tujuanDiet,
            'primary_tier' => $primaryTier,
            'has_budget_limit' => $hasBudgetLimit,
            'sisa_anggaran' => $sisaAnggaran,
            'fallback_notice' => $fallbackNotice,
            'counts' => [
                'tier_1' => $tier1->count(),
                'tier_2' => $tier2->count(),
                'tier_3' => $tier3->count(),
            ],
            'tiers' => [
                'tier_1_bikin_sendiri' => $tier1->values()->all(),
                'tier_2_tambah_bahan' => $tier2->values()->all(),
                'tier_3_beli_sehat' => $tier3->values()->all(),
            ],
        ];
    }

    /**
     * @param  Collection<int, array<string, mixed>>  $tier1
     * @param  Collection<int, array<string, mixed>>  $tier2
     */
    private function resolvePrimaryTier(
        bool $hasNoTools,
        bool $hasNoIngredients,
        Collection $tier1,
        Collection $tier2
    ): string {
        if ($hasNoTools || $hasNoIngredients) {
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
     * @param  array<int, string>  $missingIngredients
     * @return array<string, mixed>
     */
    private function formatMenu(Menu $menu, string $tier, array $missingIngredients): array
    {
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);

        return [
            'id' => $menu->id,
            'tier' => $tier,
            'nama_menu' => $menu->nama_menu,
            'jenis' => $menu->jenis,
            'kategori_penyajian' => $menu->kategori_penyajian,
            'cocok_diet' => $menu->cocok_diet,
            'kalori_kkal' => $menu->kalori_kkal,
            'gula_gram' => $menu->gula_gram,
            'gula_sdt' => round($menu->gula_gram / $gramsPerSdt, 1),
            'protein_gram' => $menu->protein_gram,
            'serat_gram' => $menu->serat_gram ?? 0,
            'level_gula' => $menu->level_gula,
            'sugar_grade' => $menu->sugar_grade,
            'sumber_gizi' => $menu->sumber_gizi ?? 'TKPI Kemenkes RI',
            'is_padang_local' => (bool) $menu->is_padang_local,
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
