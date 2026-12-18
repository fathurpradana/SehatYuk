<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateProfileRequest;
use App\Models\UserProfile;
use App\Services\BodyMetricsService;
use App\Services\DailyIntakeService;
use Illuminate\Http\JsonResponse;

class ProfileController extends Controller
{
    public function __construct(
        private readonly BodyMetricsService $bodyMetricsService,
        private readonly DailyIntakeService $dailyIntakeService,
    ) {}

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $v = $request->validated();

        $metrics = $this->bodyMetricsService->calculate(
            (float) $v['tinggi_badan_cm'],
            (float) $v['berat_badan_kg'],
            (int) $v['usia'],
            $v['jenis_kelamin'],
            $v['level_aktivitas'],
            $v['tujuan_diet'],
            (float) $v['target_berat_kg'],
        );

        $profile = UserProfile::updateOrCreate(
            ['user_id' => $user->id],
            [
                'tinggi_badan_cm' => $v['tinggi_badan_cm'],
                'berat_badan_kg' => $v['berat_badan_kg'],
                'target_berat_kg' => $v['target_berat_kg'],
                'usia' => $v['usia'],
                'jenis_kelamin' => $v['jenis_kelamin'],
                'level_aktivitas' => $v['level_aktivitas'],
                'tujuan_diet' => $v['tujuan_diet'],
                'target_kalori' => $metrics['target_kalori'],
                'batas_gula_gram' => $metrics['batas_gula_gram'],
                'target_air_ml' => $metrics['target_air_ml'],
                'target_tidur_jam' => $v['target_tidur_jam'] ?? ($user->profile?->target_tidur_jam ?? 7.5),
                'budget_harian_default' => $v['budget_harian_default'] ?? null,
                'alat_masak' => array_values($v['alat_masak']),
            ]
        );

        // Synchronize today's daily log targets and optional available ingredients
        $todayLog = $this->dailyIntakeService->getOrCreateTodayLog($user->setRelation('profile', $profile));
        $logUpdates = [
            'berat_badan_hari_ini' => $v['berat_badan_kg'],
            'target_kalori_harian' => $metrics['target_kalori'],
            'batas_gula_harian' => $metrics['batas_gula_gram'],
            'budget_awal' => $v['budget_harian_default'] ?? null,
        ];

        if (array_key_exists('bahan_tersedia', $v)) {
            $logUpdates['bahan_tersedia'] = $v['bahan_tersedia'] ?? [];
        }

        $todayLog->update($logUpdates);

        return response()->json([
            'message' => 'Profil tubuh, target diet, dan kesiapan dapur berhasil disimpan.',
            'data' => [
                'profile' => $profile->fresh(),
                'body_metrics' => $metrics,
                'today_bahan_tersedia' => $todayLog->fresh()->bahan_tersedia ?? [],
            ],
        ]);
    }
}
