<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\HttpFoundation\Response;

class AuthController extends Controller
{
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

            UserProfile::create([
                'user_id' => $created->id,
                'target_air_ml' => 2000,
                'target_tidur_jam' => 7.5,
                'budget_harian_default' => 25000,
                'alat_masak' => ['rice_cooker'],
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
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'profile' => $user->profile ? [
                'target_air_ml' => $user->profile->target_air_ml,
                'target_tidur_jam' => $user->profile->target_tidur_jam,
                'budget_harian_default' => $user->profile->budget_harian_default,
                'alat_masak' => $user->profile->alat_masak,
            ] : null,
        ];
    }
}
