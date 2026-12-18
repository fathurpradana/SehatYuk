<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_creates_user_with_v3_profile_and_requires_login(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Budi Santoso',
            'email' => 'budi@kampus.ac.id',
            'password' => 'Rahasia123!',
            'password_confirmation' => 'Rahasia123!',
            'role' => 'admin',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.user.email', 'budi@kampus.ac.id')
            ->assertJsonPath('data.user.role', 'user')
            ->assertJsonPath('data.user.profile.tujuan_diet', 'jaga_bb')
            ->assertJsonMissingPath('data.token');

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $user = User::where('email', 'budi@kampus.ac.id')->firstOrFail();
        $this->assertDatabaseHas('user_profiles', [
            'user_id' => $user->id,
            'tujuan_diet' => 'jaga_bb',
        ]);
    }

    public function test_register_rejects_duplicate_email_and_weak_password(): void
    {
        $this->seed(DatabaseSeeder::class);

        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Duplikat',
            'email' => 'mahasiswa@sehatyuk.test',
            'password' => '123',
            'password_confirmation' => '456',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['email', 'password']);
    }

    public function test_login_me_and_logout_flow(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'mahasiswa@sehatyuk.test',
            'password' => 'SalahPassword!',
        ])->assertUnauthorized();

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'mahasiswa@sehatyuk.test',
            'password' => 'UserSehatYuk123!',
        ]);
        $login->assertOk()
            ->assertJsonPath('data.user.role', 'user')
            ->assertJsonStructure(['data' => ['token', 'user' => ['profile', 'body_metrics']]]);

        $token = $login->json('data.token');

        $this->withToken($token)->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.user.email', 'mahasiswa@sehatyuk.test');

        $this->withToken($token)->postJson('/api/v1/auth/logout')->assertOk();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_admin_route_enforces_401_and_403_rbac(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/v1/admin/status')->assertUnauthorized();

        $normalUser = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($normalUser);
        $this->getJson('/api/v1/admin/status')->assertForbidden();

        $adminUser = User::where('email', 'admin@gmail.com')->firstOrFail();
        Sanctum::actingAs($adminUser);
        $this->getJson('/api/v1/admin/status')->assertOk();
    }

    public function test_private_weekly_trend_isolates_data_per_user(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/v1/trends/weekly')->assertUnauthorized();

        $this->postJson('/api/v1/auth/register', [
            'name' => 'Akun Baru',
            'email' => 'baru@kampus.ac.id',
            'password' => 'Rahasia123!',
            'password_confirmation' => 'Rahasia123!',
        ])->assertCreated();

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'baru@kampus.ac.id',
            'password' => 'Rahasia123!',
        ])->assertOk();

        $token = $login->json('data.token');

        $this->withToken($token)->getJson('/api/v1/trends/weekly')
            ->assertOk()
            ->assertJsonPath('data.user_name', 'Akun Baru')
            ->assertJsonPath('data.summary.logged_days', 0);
    }
}
