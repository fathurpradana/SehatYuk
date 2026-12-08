<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\TrendService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TrendController extends Controller
{
    public function __construct(private readonly TrendService $trendService) {}

    public function weekly(Request $request): JsonResponse
    {
        $user = $request->user()->load('profile');

        return response()->json([
            'message' => 'Tren mingguan akun berhasil dimuat.',
            'data' => $this->trendService->getWeeklyTrend($user, false),
        ]);
    }
}
