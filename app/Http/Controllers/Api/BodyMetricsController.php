<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CalculateBodyMetricsRequest;
use App\Services\BodyMetricsService;
use Illuminate\Http\JsonResponse;

class BodyMetricsController extends Controller
{
    public function __construct(private readonly BodyMetricsService $bodyMetricsService) {}

    public function calculate(CalculateBodyMetricsRequest $request): JsonResponse
    {
        $v = $request->validated();

        $metrics = $this->bodyMetricsService->calculate(
            (float) $v['tinggi_badan_cm'],
            (float) $v['berat_badan_kg'],
            (int) $v['usia'],
            $v['jenis_kelamin'],
            $v['level_aktivitas'],
            $v['tujuan_diet'],
            isset($v['target_berat_kg']) ? (float) $v['target_berat_kg'] : null,
        );

        return response()->json([
            'message' => 'Kalkulasi proporsi tubuh, kalori, dan batas gula berhasil.',
            'data' => $metrics,
        ]);
    }
}
