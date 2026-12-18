<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;

class ReferenceController extends Controller
{
    public function slugs(): JsonResponse
    {
        return response()->json([
            'message' => 'Daftar master slug & referensi diet berhasil dimuat.',
            'data' => [
                'region' => config('sehatyuk.region'),
                'alat_masak' => config('sehatyuk.master_slugs.alat_masak'),
                'bahan_utama' => config('sehatyuk.master_slugs.bahan_utama'),
                'diet_goals' => config('sehatyuk.diet_goals'),
                'activity_levels' => config('sehatyuk.activity_levels'),
                'sugar_grades' => config('sehatyuk.sugar_grades'),
                'scientific_sources' => config('sehatyuk.scientific_sources'),
            ],
        ]);
    }
}
