<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MealPlanService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MealPlanController extends Controller
{
    public function generate(Request $request, MealPlanService $service): JsonResponse
    {
        $validTools = array_column(config('sehatyuk.master_slugs.alat_masak', []), 'slug');

        $validated = $request->validate([
            'slot' => ['nullable', Rule::in(['all', 'pagi', 'siang', 'malam', 'minuman_camilan'])],
            'exclude_menu_ids' => ['nullable', 'array'],
            'exclude_menu_ids.*' => ['integer'],
            'budget_harian' => ['nullable', 'integer', 'min:0', 'max:5000000'],
            'alat_masak' => ['nullable', 'array'],
            'alat_masak.*' => [Rule::in($validTools)],
        ]);

        $plan = $service->generate(
            user: $request->user(),
            slot: $validated['slot'] ?? 'all',
            excludeMenuIds: $validated['exclude_menu_ids'] ?? [],
            budgetHarian: array_key_exists('budget_harian', $validated) ? $validated['budget_harian'] : null,
            alatMasakOverride: $validated['alat_masak'] ?? null,
        );

        return response()->json([
            'message' => 'Rencana makan harian berhasil disusun.',
            'data' => $plan,
        ]);
    }
}
