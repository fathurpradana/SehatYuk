<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\RecommendationPreviewRequest;
use App\Services\RecommendationService;
use Illuminate\Http\JsonResponse;

class RecommendationController extends Controller
{
    public function __construct(private readonly RecommendationService $recommendationService) {}

    public function preview(RecommendationPreviewRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $result = $this->recommendationService->evaluate(
            $validated['alat_masak'],
            $validated['bahan_tersedia'],
            (int) ($validated['sisa_anggaran'] ?? 25000),
        );

        return response()->json([
            'message' => 'Rekomendasi 3-tier berhasil dievaluasi.',
            'data' => $result,
        ]);
    }
}
