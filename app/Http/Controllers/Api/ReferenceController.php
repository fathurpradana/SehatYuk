<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class ReferenceController extends Controller
{
    public function slugs(): JsonResponse
    {
        return response()->json([
            'message' => 'Daftar master slug baku berhasil dimuat.',
            'data' => config('sehatyuk.master_slugs'),
        ]);
    }
}
