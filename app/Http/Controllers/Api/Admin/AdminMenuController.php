<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveMenuRequest;
use App\Models\Menu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class AdminMenuController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Menu::query()->latest('id');

        if ($search = $request->string('search')->trim()->toString()) {
            $keyword = mb_strtolower($search);
            $query->where(function ($builder) use ($keyword) {
                $builder->whereRaw('LOWER(nama_menu) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(COALESCE(tag, \'\')) LIKE ?', ["%{$keyword}%"]);
            });
        }

        if ($status = $request->string('status')->trim()->toString()) {
            if (in_array($status, ['aktif', 'nonaktif'], true)) {
                $query->where('status', $status);
            }
        }

        $menus = $query->get();

        return response()->json([
            'message' => 'Data manajemen menu gizi berhasil dimuat.',
            'data' => [
                'stats' => [
                    'total' => Menu::count(),
                    'aktif' => Menu::where('status', 'aktif')->count(),
                    'nonaktif' => Menu::where('status', 'nonaktif')->count(),
                ],
                'menus' => $menus->map(fn (Menu $menu) => $this->formatMenu($menu))->all(),
            ],
        ]);
    }

    public function store(SaveMenuRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['serat_gram'] = $data['serat_gram'] ?? 0;
        $data['level_gula'] = Menu::resolveSugarLevel((float) $data['gula_gram']);

        $menu = Menu::create($data);

        return response()->json([
            'message' => 'Menu diet & gizi baru berhasil ditambahkan.',
            'data' => $this->formatMenu($menu),
        ], Response::HTTP_CREATED);
    }

    public function update(SaveMenuRequest $request, Menu $menu): JsonResponse
    {
        $data = $request->validated();
        $data['serat_gram'] = $data['serat_gram'] ?? 0;
        $data['level_gula'] = Menu::resolveSugarLevel((float) $data['gula_gram']);

        $menu->update($data);

        return response()->json([
            'message' => 'Data menu diet & gizi berhasil diperbarui.',
            'data' => $this->formatMenu($menu->fresh()),
        ]);
    }

    public function updateStatus(Request $request, Menu $menu): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['aktif', 'nonaktif'])],
        ]);

        $menu->update(['status' => $validated['status']]);

        return response()->json([
            'message' => $validated['status'] === 'aktif'
                ? 'Menu berhasil diaktifkan kembali.'
                : 'Menu berhasil dinonaktifkan.',
            'data' => $this->formatMenu($menu->fresh()),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatMenu(Menu $menu): array
    {
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);

        return [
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
            'estimasi_harga' => $menu->estimasi_harga,
            'alat_masak' => $menu->alat_masak,
            'bahan_utama' => $menu->bahan_utama,
            'tag' => $menu->tag,
            'deskripsi' => $menu->deskripsi,
            'cara_buat' => $menu->cara_buat,
            'status' => $menu->status,
            'updated_at' => $menu->updated_at?->toISOString(),
        ];
    }
}
