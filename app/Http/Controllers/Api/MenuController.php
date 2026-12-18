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
            'jenis' => ['sometimes', 'nullable', Rule::in(['makanan', 'minuman'])],
            'kategori_penyajian' => ['sometimes', 'nullable', Rule::in(['masak', 'beli_sehat'])],
            'level_gula' => ['sometimes', 'nullable', Rule::in(['rendah', 'sedang', 'tinggi'])],
            'cocok_diet' => ['sometimes', 'nullable', Rule::in(['turun_bb', 'jaga_bb', 'naik_bb'])],
            'alat_masak' => ['sometimes', 'nullable', 'string', Rule::in($validTools)],
            'bahan_utama' => ['sometimes', 'nullable', 'string', Rule::in($validIngredients)],
            'max_harga' => ['sometimes', 'nullable', 'integer', 'min:0'],
            'padang_only' => ['sometimes', 'nullable', 'boolean'],
        ]);

        $query = Menu::aktif()
            ->orderByDesc('is_padang_local')
            ->orderBy('gula_gram')
            ->orderBy('estimasi_harga')
            ->orderBy('id');

        if (! empty($validated['padang_only'])) {
            $query->where('is_padang_local', true);
        }

        if (! empty($validated['search'])) {
            $keyword = mb_strtolower($validated['search']);
            $query->where(function ($builder) use ($keyword) {
                $builder->whereRaw('LOWER(nama_menu) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(deskripsi) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(COALESCE(tag, \'\')) LIKE ?', ["%{$keyword}%"]);
            });
        }

        if (! empty($validated['jenis'])) {
            $query->where('jenis', $validated['jenis']);
        }

        if (! empty($validated['kategori_penyajian'])) {
            $query->where('kategori_penyajian', $validated['kategori_penyajian']);
        }

        if (! empty($validated['level_gula'])) {
            $query->where('level_gula', $validated['level_gula']);
        }

        if (isset($validated['max_harga'])) {
            $query->where('estimasi_harga', '<=', (int) $validated['max_harga']);
        }

        $menus = $query->get();

        // Filter JSON slug arrays in PHP for 100% consistent behavior across Supabase PostgreSQL, MySQL, and SQLite.
        if (! empty($validated['cocok_diet'])) {
            $goal = $validated['cocok_diet'];
            $menus = $menus->filter(fn (Menu $m) => in_array($goal, $m->cocok_diet ?? [], true));
        }

        if (! empty($validated['alat_masak'])) {
            $tool = $validated['alat_masak'];
            $menus = $menus->filter(fn (Menu $m) => in_array($tool, $m->alat_masak ?? [], true));
        }

        if (! empty($validated['bahan_utama'])) {
            $ingredient = $validated['bahan_utama'];
            $menus = $menus->filter(fn (Menu $m) => in_array($ingredient, $m->bahan_utama ?? [], true));
        }

        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);

        return response()->json([
            'message' => 'Katalog gizi makanan & minuman berhasil dimuat.',
            'data' => $menus->values()->map(fn (Menu $menu) => [
                'id' => $menu->id,
                'nama_menu' => $menu->nama_menu,
                'jenis' => $menu->jenis,
                'kategori_penyajian' => $menu->kategori_penyajian,
                'cocok_diet' => $menu->cocok_diet,
                'kalori_kkal' => $menu->kalori_kkal,
                'gula_gram' => $menu->gula_gram,
                'gula_sdt' => round($menu->gula_gram / $gramsPerSdt, 1),
                'protein_gram' => $menu->protein_gram,
                'serat_gram' => $menu->serat_gram ?? 0,
                'level_gula' => $menu->level_gula,
                'sugar_grade' => $menu->sugar_grade,
                'sumber_gizi' => $menu->sumber_gizi ?? 'TKPI Kemenkes RI',
                'is_padang_local' => (bool) $menu->is_padang_local,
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
