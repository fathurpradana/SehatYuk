<?php

use App\Http\Controllers\Api\ArticleController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\HomeController;
use App\Http\Controllers\Api\MenuController;
use App\Http\Controllers\Api\RecommendationController;
use App\Http\Controllers\Api\ReferenceController;
use App\Http\Controllers\Api\TrendController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public endpoints
    Route::get('/references/slugs', [ReferenceController::class, 'slugs']);
    Route::get('/home-summary', [HomeController::class, 'index']);
    Route::get('/menus', [MenuController::class, 'index']);
    Route::get('/articles', [ArticleController::class, 'index']);
    Route::post('/recommendations/preview', [RecommendationController::class, 'preview']);

    // Auth endpoints (FR-01)
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);

    // Authenticated endpoints (User & Admin)
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/auth/me', [AuthController::class, 'me']);
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/trends/weekly', [TrendController::class, 'weekly']);
    });

    // Admin-only endpoints (RBAC protected)
    Route::middleware(['auth:sanctum', 'role:admin'])->prefix('admin')->group(function () {
        Route::get('/status', fn () => response()->json([
            'message' => 'Akses panel admin terverifikasi.',
        ]));
    });
});
