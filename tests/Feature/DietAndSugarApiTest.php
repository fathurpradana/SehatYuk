<?php

namespace Tests\Feature;

use App\Models\DailyLog;
use App\Models\FoodLog;
use App\Models\Menu;
use App\Models\User;
use App\Models\UserProfile;
use App\Services\BodyMetricsService;
use App\Services\HabitRadarService;
use Carbon\CarbonImmutable;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DietAndSugarApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_body_metrics_respects_kemenkes_bmi_and_safe_calorie_floors(): void
    {
        $service = app(BodyMetricsService::class);

        // Female weight-loss safe floor >= 1200 kcal
        $femaleDeficit = $service->calculate(150, 46, 25, 'wanita', 'ringan', 'turun_bb', 44);
        $this->assertGreaterThanOrEqual(1200, $femaleDeficit['target_kalori']);
        $this->assertSame(25, $femaleDeficit['batas_gula_gram']);
        $this->assertSame(6.3, $femaleDeficit['batas_gula_sdt']);

        // Male weight-loss safe floor >= 1500 kcal
        $maleDeficit = $service->calculate(160, 52, 30, 'pria', 'ringan', 'turun_bb', 50);
        $this->assertGreaterThanOrEqual(1500, $maleDeficit['target_kalori']);

        // Overweight BMI Kemenkes classification
        $overweight = $service->calculate(170, 76, 23, 'pria', 'sedang', 'turun_bb', 66);
        $this->assertSame(26.3, $overweight['imt']);
        $this->assertSame('Kelebihan Berat Badan Ringan', $overweight['kategori_imt']);
        $this->assertSame('turun_bb', $overweight['rekomendasi_tujuan']);
    }

    public function test_profile_update_recalculates_targets_and_syncs_today_log(): void
    {
        $user = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($user);

        $response = $this->putJson('/api/v1/profile', [
            'tinggi_badan_cm' => 172,
            'berat_badan_kg' => 80,
            'target_berat_kg' => 68,
            'usia' => 24,
            'jenis_kelamin' => 'pria',
            'level_aktivitas' => 'sedang',
            'tujuan_diet' => 'turun_bb',
            'budget_harian_default' => null,
            'alat_masak' => ['rice_cooker', 'blender'],
            'bahan_tersedia' => ['dada_ayam', 'beras_merah', 'sayur_hijau', 'bawang_rempah'],
        ]);

        $response->assertOk()
            ->assertJsonPath('data.body_metrics.batas_gula_gram', 25)
            ->assertJsonPath('data.profile.budget_harian_default', null);
    }

    public function test_diet_recommendations_handle_three_tiers_null_budget_and_tanpa_alat(): void
    {
        $user = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($user);

        // Null budget fallback must still return all healthy tiers without price restriction
        $res = $this->postJson('/api/v1/recommendations/diet', [
            'tujuan_diet' => 'turun_bb',
            'alat_masak' => ['rice_cooker', 'kompor', 'wajan'],
            'bahan_tersedia' => ['dada_ayam', 'beras_merah', 'sayur_hijau', 'bawang_rempah', 'tempe', 'tahu'],
            'sisa_anggaran' => null,
        ]);

        $res->assertOk()
            ->assertJsonPath('data.has_budget_limit', false)
            ->assertJsonPath('data.primary_tier', 'tier_1');

        $this->assertGreaterThan(0, $res->json('data.counts.tier_1'));
        $this->assertGreaterThan(0, $res->json('data.counts.tier_3'));

        // High-sugar drinks must never appear in turun_bb recommendations
        $allNames = collect([
            ...$res->json('data.tiers.tier_1_bikin_sendiri'),
            ...$res->json('data.tiers.tier_2_tambah_bahan'),
            ...$res->json('data.tiers.tier_3_beli_sehat'),
        ])->pluck('nama_menu')->all();
        $this->assertNotContains('Khas Padang: Teh Talua Manis Reguler (Pembanding Gula Tinggi)', $allNames);

        // tanpa_alat highlights tier 3
        $noTool = $this->postJson('/api/v1/recommendations/diet', [
            'tujuan_diet' => 'turun_bb',
            'alat_masak' => ['tanpa_alat'],
            'bahan_tersedia' => ['dada_ayam'],
            'sisa_anggaran' => null,
        ]);
        $noTool->assertOk()
            ->assertJsonPath('data.primary_tier', 'tier_3')
            ->assertJsonPath('data.counts.tier_1', 0);
    }

    public function test_food_log_applies_portion_multiplier_and_enforces_user_isolation(): void
    {
        $user = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($user);

        $menu = Menu::where('nama_menu', 'Oat Hangat Telur Rebus & Sayur Hijau')->firstOrFail();

        $created = $this->postJson('/api/v1/food-logs', [
            'menu_id' => $menu->id,
            'waktu_makan' => 'pagi',
            'porsi' => 1.5,
        ]);

        $created->assertCreated();
        $latestLog = $created->json('data.food_logs.0');
        $this->assertSame(480, $latestLog['kalori_aktual']);
        $this->assertEquals(3.0, $latestLog['gula_aktual_gram']);

        // Another user cannot delete this food log (403)
        $otherUser = User::factory()->create(['role' => 'user']);
        Sanctum::actingAs($otherUser);
        $this->deleteJson("/api/v1/food-logs/{$latestLog['id']}")->assertForbidden();
    }

    public function test_habit_radar_flags_sugar_limit_and_1500_wib_hydration_non_diagnostically(): void
    {
        $radar = app(HabitRadarService::class);
        $profile = new UserProfile([
            'target_air_ml' => 2400,
            'target_tidur_jam' => 7.5,
            'batas_gula_gram' => 25,
            'alat_masak' => ['rice_cooker'],
        ]);

        $dailyLog = new DailyLog([
            'air_ml' => 800,
            'durasi_tidur' => 6.0,
            'batas_gula_harian' => 25,
        ]);
        $dailyLog->setRelation('foodLogs', collect([
            new FoodLog(['gula_aktual_gram' => 28.0]),
        ]));

        $after1500 = CarbonImmutable::create(2026, 12, 9, 15, 30, 0, 'Asia/Jakarta');
        $cards = $radar->evaluate($dailyLog, $profile, $after1500);
        $codes = array_column($cards, 'code');

        $this->assertContains('sugar_over_limit', $codes);
        $this->assertContains('hydration_afternoon', $codes);
        $this->assertContains('sleep_schedule', $codes);

        $text = mb_strtolower(implode(' ', array_column($cards, 'message')));
        $this->assertStringNotContainsString('diabetes', $text);
        $this->assertStringNotContainsString('diagnosis', $text);
        $this->assertStringNotContainsString('dehidrasi', $text);
    }
}
