<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\VisionMealAnalyzerService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use RuntimeException;

class VisionAnalyzerController extends Controller
{
    public function analyze(Request $request, VisionMealAnalyzerService $service): JsonResponse
    {
        $validated = $request->validate([
            'image' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'mode' => ['nullable', Rule::in(['plate', 'nutrition_label'])],
            'waktu_makan' => ['nullable', Rule::in(['pagi', 'siang', 'malam', 'minuman_camilan'])],
        ]);

        try {
            $result = $service->analyze(
                user: $request->user(),
                image: $request->file('image'),
                mode: $validated['mode'] ?? 'plate',
                waktuMakan: $validated['waktu_makan'] ?? null,
            );
        } catch (RuntimeException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], 503);
        }

        return response()->json([
            'message' => 'Analisis foto gizi berhasil diproses.',
            'data' => $result,
        ]);
    }
}
