<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\DailyLog;
use App\Models\User;
use App\Models\UserProfile;
use App\Services\BudgetService;
use App\Services\HabitRadarService;
use Carbon\CarbonImmutable;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HabitsAndArticlesApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_articles_endpoint_filters_and_excludes_archived(): void
    {
        $this->seed(DatabaseSeeder::class);

        Article::create([
            'judul' => 'Artikel Arsip Tidak Tampil',
            'kategori' => 'Anggaran Hemat',
            'isi_konten' => 'Konten arsip.',
            'sumber' => 'OJK',
            'url_sumber' => 'https://sikapiuangmu.ojk.go.id',
            'status' => 'arsip',
        ]);

        $response = $this->getJson('/api/v1/articles?kategori=Anggaran%20Hemat');

        $response->assertOk()
            ->assertJsonCount(2, 'data.articles')
            ->assertJsonMissing(['judul' => 'Artikel Arsip Tidak Tampil']);
    }

    public function test_weekly_trend_endpoint_requires_auth_and_returns_seven_days(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/v1/trends/weekly')->assertUnauthorized();

        $user = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/v1/trends/weekly');

        $response->assertOk()
            ->assertJsonPath('data.is_demo_preview', false)
            ->assertJsonCount(7, 'data.days')
            ->assertJsonStructure([
                'data' => [
                    'targets' => ['target_air_ml', 'target_tidur_jam', 'budget_harian_default'],
                    'summary' => ['logged_days', 'avg_air_ml', 'avg_tidur_jam', 'total_aktivitas_menit', 'total_pengeluaran_7_hari'],
                    'days',
                    'radar_cards',
                ],
            ]);
    }

    public function test_habit_radar_checks_1500_asia_jakarta_boundary_and_is_non_diagnostic(): void
    {
        $radar = app(HabitRadarService::class);
        $profile = new UserProfile([
            'target_air_ml' => 2000,
            'target_tidur_jam' => 7.5,
            'budget_harian_default' => 25000,
            'alat_masak' => ['rice_cooker'],
        ]);

        $dailyLog = new DailyLog([
            'air_ml' => 800,
            'durasi_tidur' => 6.0,
            'aktivitas_menit' => 15,
            'budget_awal' => 25000,
            'bahan_tersedia' => ['beras'],
        ]);
        $dailyLog->setRelation('foodLogs', collect());

        $before1500 = CarbonImmutable::create(2026, 12, 8, 14, 30, 0, 'Asia/Jakarta');
        $cardsBefore = $radar->evaluate($dailyLog, $profile, $before1500);
        $codesBefore = array_column($cardsBefore, 'code');

        $this->assertNotContains('hydration_afternoon', $codesBefore);
        $this->assertContains('sleep_schedule', $codesBefore);
        $this->assertContains('meal_log_reminder', $codesBefore);

        $after1500 = CarbonImmutable::create(2026, 12, 8, 15, 30, 0, 'Asia/Jakarta');
        $cardsAfter = $radar->evaluate($dailyLog, $profile, $after1500);
        $codesAfter = array_column($cardsAfter, 'code');

        $this->assertContains('hydration_afternoon', $codesAfter);

        $allText = mb_strtolower(implode(' ', array_column($cardsAfter, 'message')));
        $this->assertStringNotContainsString('gerd', $allText);
        $this->assertStringNotContainsString('dehidrasi', $allText);
        $this->assertStringNotContainsString('diagnosis', $allText);
    }

    public function test_budget_service_preserves_negative_over_budget_and_thresholds(): void
    {
        $budget = app(BudgetService::class);

        $this->assertSame('safe', $budget->evaluate(25000, 10000)['status']);
        $this->assertSame('survival_mode', $budget->evaluate(25000, 10001)['status']);
        $this->assertSame('survival_mode', $budget->evaluate(15000, 15000)['status']);

        $over = $budget->evaluate(15000, 18000);
        $this->assertSame('over_budget', $over['status']);
        $this->assertSame(-3000, $over['sisa_anggaran']);
    }
}
