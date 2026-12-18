<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use App\Models\UserProfile;
use App\Services\BodyMetricsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpFoundation\Response;

class AuthController extends Controller
{
    public function __construct(private readonly BodyMetricsService $bodyMetricsService) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = DB::transaction(function () use ($validated) {
            $created = User::create([
                'name' => $validated['name'],
                'email' => mb_strtolower($validated['email']),
                'password' => Hash::make($validated['password']),
                'role' => 'user',
            ]);

            $metrics = $this->bodyMetricsService->calculate(165.0, 62.0, 22, 'pria', 'sedang', 'jaga_bb', 60.0);

            UserProfile::create([
                'user_id' => $created->id,
                'tinggi_badan_cm' => 165.0,
                'berat_badan_kg' => 62.0,
                'target_berat_kg' => 60.0,
                'usia' => 22,
                'jenis_kelamin' => 'pria',
                'level_aktivitas' => 'sedang',
                'tujuan_diet' => 'jaga_bb',
                'target_kalori' => $metrics['target_kalori'],
                'batas_gula_gram' => $metrics['batas_gula_gram'],
                'target_air_ml' => $metrics['target_air_ml'],
                'target_tidur_jam' => 7.5,
                'budget_harian_default' => 35000,
                'alat_masak' => ['rice_cooker', 'kompor', 'wajan'],
            ]);

            return $created->load('profile');
        });

        return response()->json([
            'message' => 'Registrasi akun berhasil. Silakan masuk menggunakan email dan kata sandi Anda.',
            'data' => [
                'user' => $this->formatUser($user),
            ],
        ], Response::HTTP_CREATED);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $user = User::with('profile')
            ->where('email', mb_strtolower($validated['email']))
            ->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Email atau kata sandi tidak sesuai.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        $token = $user->createToken('sehatyuk-auth')->plainTextToken;

        return response()->json([
            'message' => 'Berhasil masuk ke akun SehatYuk.',
            'data' => [
                'token' => $token,
                'token_type' => 'Bearer',
                'user' => $this->formatUser($user),
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user()->load('profile');

        return response()->json([
            'message' => 'Data akun berhasil dimuat.',
            'data' => [
                'user' => $this->formatUser($user),
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'Berhasil keluar dari akun.',
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatUser(User $user): array
    {
        $profile = $user->profile;
        $metrics = $profile
            ? $this->bodyMetricsService->calculate(
                $profile->tinggi_badan_cm,
                $profile->berat_badan_kg,
                $profile->usia,
                $profile->jenis_kelamin,
                $profile->level_aktivitas,
                $profile->tujuan_diet,
                $profile->target_berat_kg,
            )
            : null;

        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'profile' => $profile ? [
                'tinggi_badan_cm' => $profile->tinggi_badan_cm,
                'berat_badan_kg' => $profile->berat_badan_kg,
                'target_berat_kg' => $profile->target_berat_kg,
                'usia' => $profile->usia,
                'jenis_kelamin' => $profile->jenis_kelamin,
                'level_aktivitas' => $profile->level_aktivitas,
                'tujuan_diet' => $profile->tujuan_diet,
                'target_kalori' => $profile->target_kalori,
                'batas_gula_gram' => $profile->batas_gula_gram,
                'target_air_ml' => $profile->target_air_ml,
                'target_tidur_jam' => $profile->target_tidur_jam,
                'budget_harian_default' => $profile->budget_harian_default,
                'alat_masak' => $profile->alat_masak ?? [],
            ] : null,
            'body_metrics' => $metrics,
        ];
    }
}
