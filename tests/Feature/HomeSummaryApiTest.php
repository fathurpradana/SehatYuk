<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\Menu;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\MenuCatalogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class HomeSummaryApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_spa_beranda_route_returns_ok(): void
    {
        $this->withoutVite();

        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('<div id="app"></div>', false);
    }

    public function test_master_slugs_endpoint_returns_v3_diet_slugs(): void
    {
        $response = $this->getJson('/api/v1/references/slugs');

        $response->assertOk()
            ->assertJsonCount(7, 'data.alat_masak')
            ->assertJsonCount(13, 'data.bahan_utama')
            ->assertJsonCount(3, 'data.diet_goals')
            ->assertJsonFragment(['slug' => 'blender'])
            ->assertJsonFragment(['slug' => 'tanpa_alat'])
            ->assertJsonFragment(['slug' => 'dada_ayam'])
            ->assertJsonFragment(['slug' => 'turun_bb']);
    }

    public function test_home_summary_requires_auth_and_excludes_inactive_or_archived(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->getJson('/api/v1/home-summary')->assertUnauthorized();

        Menu::create([
            'nama_menu' => 'Menu Nonaktif Rahasia',
            'jenis' => 'makanan',
            'kategori_penyajian' => 'masak',
            'cocok_diet' => ['turun_bb'],
            'kalori_kkal' => 300,
            'gula_gram' => 1.0,
            'protein_gram' => 20.0,
            'level_gula' => 'rendah',
            'estimasi_harga' => 10000,
            'alat_masak' => ['kompor'],
            'bahan_utama' => ['telur'],
            'deskripsi' => 'Tidak boleh muncul.',
            'status' => 'nonaktif',
        ]);

        Article::create([
            'judul' => 'Artikel Arsip Rahasia',
            'kategori' => 'Kontrol Gula',
            'isi_konten' => 'Tidak boleh muncul.',
            'sumber' => 'Kemenkes RI',
            'url_sumber' => 'https://ayosehat.kemkes.go.id',
            'status' => 'arsip',
        ]);

        $user = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/v1/home-summary');

        $response->assertOk()
            ->assertJsonPath('data.stats.total_menu_aktif', count(MenuCatalogSeeder::definitions()))
            ->assertJsonPath('data.stats.total_artikel_terbit', 4)
            ->assertJsonPath('data.stats.batas_gula_nasional_gram', 50)
            ->assertJsonCount(3, 'data.featured_menus')
            ->assertJsonCount(3, 'data.latest_articles')
            ->assertJsonMissing(['nama_menu' => 'Menu Nonaktif Rahasia'])
            ->assertJsonMissing(['judul' => 'Artikel Arsip Rahasia']);
    }
}
