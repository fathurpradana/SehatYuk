<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\DietRecommendationRequest;
use App\Services\DailyIntakeService;
use App\Services\DietRecommendationService;
use Illuminate\Http\JsonResponse;

class RecommendationController extends Controller
{
    public function __construct(
        private readonly DietRecommendationService $dietRecommendationService,
        private readonly DailyIntakeService $dailyIntakeService,
    ) {}

    public function diet(DietRecommendationRequest $request): JsonResponse
    {
        $user = $request->user()->load('profile');
        $profile = $user->profile;
        $todayLog = $this->dailyIntakeService->getOrCreateTodayLog($user);
        $intake = $this->dailyIntakeService->summarize($todayLog);

        $v = $request->validated();

        $tujuanDiet = $v['tujuan_diet'] ?? ($profile?->tujuan_diet ?? 'jaga_bb');
        $alatMasak = array_key_exists('alat_masak', $v)
            ? $v['alat_masak']
            : ($profile?->alat_masak ?? ['rice_cooker']);
        $bahanTersedia = array_key_exists('bahan_tersedia', $v)
            ? ($v['bahan_tersedia'] ?? [])
            : ($todayLog->bahan_tersedia ?? []);
        $sisaAnggaran = array_key_exists('sisa_anggaran', $v)
            ? $v['sisa_anggaran']
            : $intake['budget']['sisa_anggaran'];
        $sisaGula = array_key_exists('sisa_gula_gram', $v)
            ? ($v['sisa_gula_gram'] !== null ? (float) $v['sisa_gula_gram'] : null)
            : null;
        $sisaKalori = array_key_exists('sisa_kalori', $v)
            ? ($v['sisa_kalori'] !== null ? (int) $v['sisa_kalori'] : null)
            : null;

        $result = $this->dietRecommendationService->evaluate(
            $tujuanDiet,
            $alatMasak,
            $bahanTersedia,
            $sisaAnggaran,
            $sisaGula,
            $sisaKalori,
        );

        return response()->json([
            'message' => 'Rekomendasi menu diet 3-tier berhasil dievaluasi.',
            'data' => $result,
        ]);
    }
}
