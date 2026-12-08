<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\HomeSummaryService;
use Illuminate\Http\JsonResponse;

class HomeController extends Controller
{
    public function __construct(private readonly HomeSummaryService $homeSummaryService) {}

    public function index(): JsonResponse
    {
        return response()->json([
            'message' => 'Ringkasan beranda berhasil dimuat.',
            'data' => $this->homeSummaryService->getSummary(),
        ]);
    }
}
