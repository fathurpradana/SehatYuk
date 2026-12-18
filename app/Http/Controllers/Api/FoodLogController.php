<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreFoodLogRequest;
use App\Models\FoodLog;
use App\Models\Menu;
use App\Services\DailyIntakeService;
use App\Services\HabitRadarService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class FoodLogController extends Controller
{
    public function __construct(
        private readonly DailyIntakeService $dailyIntakeService,
        private readonly HabitRadarService $habitRadarService,
    ) {}

    public function store(StoreFoodLogRequest $request): JsonResponse
    {
        $user = $request->user()->load('profile');
        $todayLog = $this->dailyIntakeService->getOrCreateTodayLog($user);
        $v = $request->validated();

        $porsi = (float) ($v['porsi'] ?? 1.0);
        $menu = isset($v['menu_id']) ? Menu::find($v['menu_id']) : null;

        if ($menu) {
            $kalori = isset($v['kalori_aktual'])
                ? (int) $v['kalori_aktual']
                : (int) round($menu->kalori_kkal * $porsi);
            $gula = isset($v['gula_aktual_gram'])
                ? round((float) $v['gula_aktual_gram'], 1)
                : round($menu->gula_gram * $porsi, 1);
            $harga = isset($v['harga_aktual'])
                ? (int) $v['harga_aktual']
                : (int) round($menu->estimasi_harga * $porsi);
            $nama = null;
        } else {
            $kalori = (int) round(((int) $v['kalori_aktual']) * $porsi);
            $gula = round(((float) $v['gula_aktual_gram']) * $porsi, 1);
            $harga = (int) round(((int) ($v['harga_aktual'] ?? 0)) * $porsi);
            $nama = $v['nama_makanan'];
        }

        FoodLog::create([
            'user_id' => $user->id,
            'daily_log_id' => $todayLog->id,
            'menu_id' => $menu?->id,
            'nama_makanan' => $nama,
            'waktu_makan' => $v['waktu_makan'],
            'porsi' => $porsi,
            'kalori_aktual' => $kalori,
            'gula_aktual_gram' => $gula,
            'harga_aktual' => $harga,
        ]);

        $freshLog = $todayLog->fresh()->load(['foodLogs.menu']);
        $summary = $this->dailyIntakeService->summarize($freshLog);
        $summary['radar_cards'] = $this->habitRadarService->evaluate($freshLog, $user->profile);

        return response()->json([
            'message' => 'Asupan makanan/minuman berhasil dicatat.',
            'data' => $summary,
        ], Response::HTTP_CREATED);
    }

    public function destroy(Request $request, FoodLog $foodLog): JsonResponse
    {
        $user = $request->user()->load('profile');

        if ($foodLog->user_id !== $user->id) {
            return response()->json([
                'message' => 'Anda tidak memiliki izin menghapus catatan milik pengguna lain.',
            ], Response::HTTP_FORBIDDEN);
        }

        $dailyLog = $foodLog->dailyLog;
        $foodLog->delete();

        $freshLog = $dailyLog->fresh()->load(['foodLogs.menu']);
        $summary = $this->dailyIntakeService->summarize($freshLog);
        $summary['radar_cards'] = $this->habitRadarService->evaluate($freshLog, $user->profile);

        return response()->json([
            'message' => 'Catatan asupan berhasil dihapus.',
            'data' => $summary,
        ]);
    }
}
