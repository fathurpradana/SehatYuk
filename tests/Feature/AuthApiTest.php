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

    public function test_register_creates_user_with_profile_and_forces_user_role(): void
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
            ->assertJsonPath('data.user.profile.budget_harian_default', 25000)
            ->assertJsonMissingPath('data.token');

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->assertDatabaseHas('users', [
            'email' => 'budi@kampus.ac.id',
            'role' => 'user',
        ]);

        $user = User::where('email', 'budi@kampus.ac.id')->firstOrFail();
        $this->assertDatabaseHas('user_profiles', [
            'user_id' => $user->id,
            'target_air_ml' => 2000,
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

        $badLogin = $this->postJson('/api/v1/auth/login', [
            'email' => 'mahasiswa@sehatyuk.test',
            'password' => 'SalahPassword!',
        ]);
        $badLogin->assertUnauthorized();

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'mahasiswa@sehatyuk.test',
            'password' => 'UserSehatYuk123!',
        ]);
        $login->assertOk()
            ->assertJsonPath('data.user.role', 'user');

        $token = $login->json('data.token');
        $this->assertNotEmpty($token);

        $me = $this->withToken($token)->getJson('/api/v1/auth/me');
        $me->assertOk()->assertJsonPath('data.user.email', 'mahasiswa@sehatyuk.test');

        $logout = $this->withToken($token)->postJson('/api/v1/auth/logout');
        $logout->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_admin_route_enforces_401_and_403_rbac(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/v1/admin/status')->assertUnauthorized();

        $normalUser = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($normalUser);
        $this->getJson('/api/v1/admin/status')->assertForbidden();

        $adminUser = User::where('email', 'admin@sehatyuk.test')->firstOrFail();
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

        $response = $this->withToken($token)->getJson('/api/v1/trends/weekly');

        $response->assertOk()
            ->assertJsonPath('data.is_demo_preview', false)
            ->assertJsonPath('data.user_name', 'Akun Baru')
            ->assertJsonPath('data.summary.logged_days', 0);
    }
}
