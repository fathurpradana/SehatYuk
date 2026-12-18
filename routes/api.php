<?php

use App\Http\Controllers\Api\Admin\AdminArticleController;
use App\Http\Controllers\Api\Admin\AdminMenuController;
use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BodyMetricsController;
use App\Http\Controllers\Api\DailyLogController;
use App\Http\Controllers\Api\FoodLogController;
use App\Http\Controllers\Api\HomeController;
use App\Http\Controllers\Api\MealPlanController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\PadangSwapController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\RecommendationController;
use App\Http\Controllers\Api\ReferenceController;
use App\Http\Controllers\Api\SugarLabelController;
use App\Http\Controllers\Api\TrendController;
use App\Http\Controllers\Api\VisionAnalyzerController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public & optional-auth endpoints (fast exhibition demo < 30s)
    Route::get('/references/slugs', [ReferenceController::class, 'slugs']);
    Route::get('/padang/swap-menus', [PadangSwapController::class, 'index']);
    Route::post('/sugar-label/check', [SugarLabelController::class, 'check']);
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Authenticated endpoints (Web React & Mobile Flutter)
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);

        Route::get('/home-summary', [HomeController::class, 'index']);
        Route::post('/body-metrics/calculate', [BodyMetricsController::class, 'calculate']);
        Route::put('/profile', [ProfileController::class, 'update']);

        Route::get('/daily-logs/today', [DailyLogController::class, 'today']);
        Route::put('/daily-logs/today', [DailyLogController::class, 'updateToday']);

        Route::post('/food-logs', [FoodLogController::class, 'store']);
        Route::delete('/food-logs/{foodLog}', [FoodLogController::class, 'destroy']);

        Route::post('/recommendations/diet', [RecommendationController::class, 'diet']);
        Route::post('/meal-plan/generate', [MealPlanController::class, 'generate']);
        Route::post('/vision/analyze-meal', [VisionAnalyzerController::class, 'analyze']);
        Route::get('/menus', [MenuController::class, 'index']);
        Route::get('/articles', [ArticleController::class, 'index']);
        Route::get('/trends/weekly', [TrendController::class, 'weekly']);
    });

    // Admin-only CRUD endpoints (FR-13, FR-14 — RBAC protected)
    Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
        Route::get('/status', fn () => response()->json([
            'message' => 'Akses panel admin terverifikasi.',
        ]));

        Route::get('/menus', [AdminMenuController::class, 'index']);
        Route::post('/menus', [AdminMenuController::class, 'store']);
        Route::put('/menus/{menu}', [AdminMenuController::class, 'update']);
        Route::patch('/menus/{menu}/status', [AdminMenuController::class, 'updateStatus']);

        Route::get('/articles', [AdminArticleController::class, 'index']);
        Route::post('/articles', [AdminArticleController::class, 'store']);
        Route::put('/articles/{article}', [AdminArticleController::class, 'update']);
        Route::patch('/articles/{article}/status', [AdminArticleController::class, 'updateStatus']);
    });
});
