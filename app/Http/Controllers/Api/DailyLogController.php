<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateDailyLogRequest;
use App\Services\DailyIntakeService;
use App\Services\HabitRadarService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DailyLogController extends Controller
{
    public function __construct(
        private readonly DailyIntakeService $dailyIntakeService,
        private readonly HabitRadarService $habitRadarService,
    ) {}

    public function today(Request $request): JsonResponse
    {
        $user = $request->user()->load('profile');
        $todayLog = $this->dailyIntakeService->getOrCreateTodayLog($user);
        $summary = $this->dailyIntakeService->summarize($todayLog);
        $summary['radar_cards'] = $this->habitRadarService->evaluate($todayLog, $user->profile);

        return response()->json([
            'message' => 'Ringkasan diet & gula hari ini berhasil dimuat.',
            'data' => $summary,
        ]);
    }

    public function updateToday(UpdateDailyLogRequest $request): JsonResponse
    {
        $user = $request->user()->load('profile');
        $todayLog = $this->dailyIntakeService->getOrCreateTodayLog($user);
        $todayLog->update($request->validated());

        $freshLog = $todayLog->fresh()->load(['foodLogs.menu']);
        $summary = $this->dailyIntakeService->summarize($freshLog);
        $summary['radar_cards'] = $this->habitRadarService->evaluate($freshLog, $user->profile);

        return response()->json([
            'message' => 'Catatan harian berhasil diperbarui.',
            'data' => $summary,
        ]);
    }
}
