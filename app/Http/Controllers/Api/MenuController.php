<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class MenuController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validTools = array_column(config('sehatyuk.master_slugs.alat_masak', []), 'slug');
        $validIngredients = array_column(config('sehatyuk.master_slugs.bahan_utama', []), 'slug');

        $validated = $request->validate([
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'kategori' => ['sometimes', 'nullable', Rule::in(['masak', 'warteg'])],
            'alat_masak' => ['sometimes', 'nullable', 'string', Rule::in($validTools)],
            'bahan_utama' => ['sometimes', 'nullable', 'string', Rule::in($validIngredients)],
            'max_harga' => ['sometimes', 'nullable', 'integer', 'min:0'],
        ]);

        $query = Menu::aktif()->orderBy('estimasi_harga')->orderBy('id');

        if (! empty($validated['search'])) {
            $keyword = mb_strtolower($validated['search']);
            $query->where(function ($builder) use ($keyword) {
                $builder->whereRaw('LOWER(nama_menu) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(deskripsi) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(COALESCE(tag, \'\')) LIKE ?', ["%{$keyword}%"]);
            });
        }

        if (! empty($validated['kategori'])) {
            $query->where('kategori', $validated['kategori']);
        }

        if (isset($validated['max_harga'])) {
            $query->where('estimasi_harga', '<=', (int) $validated['max_harga']);
        }

        $menus = $query->get();

        // Filter JSON slug arrays in PHP so behavior is 100% identical across MySQL, PostgreSQL (Supabase), and SQLite tests.
        if (! empty($validated['alat_masak'])) {
            $tool = $validated['alat_masak'];
            $menus = $menus->filter(fn (Menu $menu) => in_array($tool, $menu->alat_masak ?? [], true));
        }

        if (! empty($validated['bahan_utama'])) {
            $ingredient = $validated['bahan_utama'];
            $menus = $menus->filter(fn (Menu $menu) => in_array($ingredient, $menu->bahan_utama ?? [], true));
        }

        return response()->json([
            'message' => 'Daftar katalog menu berhasil dimuat.',
            'data' => $menus->values()->map(fn (Menu $menu) => [
                'id' => $menu->id,
                'nama_menu' => $menu->nama_menu,
                'kategori' => $menu->kategori,
                'estimasi_harga' => $menu->estimasi_harga,
                'alat_masak' => $menu->alat_masak,
                'bahan_utama' => $menu->bahan_utama,
                'tag' => $menu->tag,
                'deskripsi' => $menu->deskripsi,
                'cara_buat' => $menu->cara_buat,
            ])->all(),
        ]);
    }
}
