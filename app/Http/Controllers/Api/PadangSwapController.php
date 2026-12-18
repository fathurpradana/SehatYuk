<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\PadangSwapService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PadangSwapController extends Controller
{
    public function index(Request $request, PadangSwapService $service): JsonResponse
    {
        $user = $request->user('sanctum');
        $items = $service->list(
            search: $request->query('search'),
            kategori: $request->query('kategori'),
        );

        return response()->json([
            'message' => 'Daftar Tukar Menu Padang & setara olahraga berhasil dimuat.',
            'meta' => [
                'region' => config('sehatyuk.region'),
                'is_authenticated' => $user !== null,
                'batas_gula_harian_gram' => $user?->profile?->batas_gula_gram ?? 25,
                'total' => count($items),
            ],
            'data' => $items,
        ]);
    }
}
