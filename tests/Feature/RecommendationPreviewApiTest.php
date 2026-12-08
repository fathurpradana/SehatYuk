<?php

namespace Tests\Feature;

use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RecommendationPreviewApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_evaluates_three_tiers_including_missing_ingredients(): void
    {
        $response = $this->postJson('/api/v1/recommendations/preview', [
            'alat_masak' => ['rice_cooker'],
            'bahan_tersedia' => ['beras', 'telur', 'kecap', 'bawang'],
            'sisa_anggaran' => 25000,
        ]);

        $response->assertOk()
            ->assertJsonPath('data.budget_status', 'safe')
            ->assertJsonPath('data.primary_tier', 'tier_1')
            ->assertJsonPath('data.readiness.status_code', 'siap_masak');

        $tier1Names = collect($response->json('data.tiers.tier_1_siap_masak'))->pluck('nama_menu')->all();
        $this->assertContains('Nasi Telur Kecap Rice Cooker', $tier1Names);

        $tier2 = collect($response->json('data.tiers.tier_2_beli_tambahan'));
        $sarden = $tier2->firstWhere('nama_menu', 'Nasi Sarden Praktis Rice Cooker');
        $this->assertNotNull($sarden);
        $this->assertSame(['sarden'], $sarden['bahan_kurang']);

        $this->assertGreaterThan(0, $response->json('data.counts.tier_3'));
    }

    public function test_tanpa_alat_highlights_tier_three_and_hides_cooking_tiers(): void
    {
        $response = $this->postJson('/api/v1/recommendations/preview', [
            'alat_masak' => ['tanpa_alat'],
            'bahan_tersedia' => ['beras', 'telur', 'kecap'],
            'sisa_anggaran' => 20000,
        ]);

        $response->assertOk()
            ->assertJsonPath('data.primary_tier', 'tier_3')
            ->assertJsonPath('data.readiness.status_code', 'terpaksa_beli')
            ->assertJsonPath('data.counts.tier_1', 0)
            ->assertJsonPath('data.counts.tier_2', 0);

        $this->assertGreaterThan(0, $response->json('data.counts.tier_3'));
    }

    public function test_budget_boundaries_safe_survival_mode_and_over_budget(): void
    {
        $safeBoundary = $this->postJson('/api/v1/recommendations/preview', [
            'alat_masak' => ['rice_cooker'],
            'bahan_tersedia' => ['beras', 'telur', 'kecap'],
            'sisa_anggaran' => 15000,
        ]);
        $safeBoundary->assertOk()->assertJsonPath('data.budget_status', 'safe');

        $survivalBoundary = $this->postJson('/api/v1/recommendations/preview', [
            'alat_masak' => ['rice_cooker'],
            'bahan_tersedia' => ['beras', 'telur', 'kecap'],
            'sisa_anggaran' => 14999,
        ]);
        $survivalBoundary->assertOk()->assertJsonPath('data.budget_status', 'survival_mode');

        $zeroBudget = $this->postJson('/api/v1/recommendations/preview', [
            'alat_masak' => ['rice_cooker'],
            'bahan_tersedia' => ['beras', 'telur', 'kecap'],
            'sisa_anggaran' => 0,
        ]);
        $zeroBudget->assertOk()
            ->assertJsonPath('data.budget_status', 'survival_mode')
            ->assertJsonPath('data.counts.tier_1', 1)
            ->assertJsonPath('data.counts.tier_3', 0);

        $overBudget = $this->postJson('/api/v1/recommendations/preview', [
            'alat_masak' => ['rice_cooker'],
            'bahan_tersedia' => ['beras', 'telur', 'kecap'],
            'sisa_anggaran' => -5000,
        ]);
        $overBudget->assertOk()
            ->assertJsonPath('data.budget_status', 'over_budget')
            ->assertJsonPath('data.sisa_anggaran', -5000)
            ->assertJsonPath('data.counts.tier_1', 1)
            ->assertJsonPath('data.counts.tier_3', 0);
    }

    public function test_rejects_non_standard_slugs_with_422(): void
    {
        $response = $this->postJson('/api/v1/recommendations/preview', [
            'alat_masak' => ['air_fryer_bebas'],
            'bahan_tersedia' => ['salmon_wagyu'],
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['alat_masak.0', 'bahan_tersedia.0']);
    }
}
