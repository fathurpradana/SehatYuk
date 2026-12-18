<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\SugarLabelService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SugarLabelController extends Controller
{
    public function check(Request $request, SugarLabelService $service): JsonResponse
    {
        $validated = $request->validate([
            'nama_produk' => ['nullable', 'string', 'max:120'],
            'gula_per_sajian_gram' => ['required', 'numeric', 'min:0', 'max:300'],
            'jumlah_sajian' => ['required', 'numeric', 'min:0.1', 'max:50'],
            'kalori_per_sajian' => ['nullable', 'numeric', 'min:0', 'max:5000'],
        ]);

        $user = $request->user('sanctum');

        $result = $service->evaluate(
            gulaPerSajianGram: (float) $validated['gula_per_sajian_gram'],
            jumlahSajian: (float) $validated['jumlah_sajian'],
            namaProduk: $validated['nama_produk'] ?? null,
            kaloriPerSajian: isset($validated['kalori_per_sajian']) ? (float) $validated['kalori_per_sajian'] : null,
            user: $user,
        );

        return response()->json([
            'message' => 'Analisis label gula kemasan berhasil dihitung.',
            'data' => $result,
        ]);
    }
}
