<?php

namespace Tests\Feature;

use App\Models\Article;
use App\Models\Menu;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomeSummaryApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_spa_beranda_route_returns_ok(): void
    {
        $response = $this->get('/');

        $response->assertOk();
        $response->assertSee('<div id="app"></div>', false);
    }

    public function test_master_slugs_endpoint_returns_standard_slugs(): void
    {
        $response = $this->getJson('/api/v1/references/slugs');

        $response->assertOk()
            ->assertJsonCount(6, 'data.alat_masak')
            ->assertJsonCount(11, 'data.bahan_utama')
            ->assertJsonFragment(['slug' => 'tanpa_alat'])
            ->assertJsonFragment(['slug' => 'rice_cooker'])
            ->assertJsonFragment(['slug' => 'beras']);
    }

    public function test_home_summary_returns_only_active_menus_and_published_articles(): void
    {
        $this->seed(DatabaseSeeder::class);

        Menu::create([
            'nama_menu' => 'Menu Nonaktif Rahasia',
            'kategori' => 'masak',
            'estimasi_harga' => 0,
            'alat_masak' => ['kompor'],
            'bahan_utama' => ['telur'],
            'deskripsi' => 'Tidak boleh muncul.',
            'status' => 'nonaktif',
        ]);

        Article::create([
            'judul' => 'Artikel Arsip Rahasia',
            'kategori' => 'Edukasi',
            'isi_konten' => 'Tidak boleh muncul.',
            'sumber' => 'Kemenkes RI',
            'url_sumber' => 'https://ayosehat.kemkes.go.id',
            'status' => 'arsip',
        ]);

        $response = $this->getJson('/api/v1/home-summary');

        $response->assertOk()
            ->assertJsonPath('data.stats.total_menu_aktif', 8)
            ->assertJsonPath('data.stats.total_artikel_terbit', 4)
            ->assertJsonPath('data.stats.batas_tanggal_tua', 15000)
            ->assertJsonCount(3, 'data.featured_menus')
            ->assertJsonCount(3, 'data.latest_articles')
            ->assertJsonMissing(['nama_menu' => 'Menu Nonaktif Rahasia'])
            ->assertJsonMissing(['judul' => 'Artikel Arsip Rahasia']);
    }

    public function test_home_summary_handles_empty_database_gracefully(): void
    {
        $response = $this->getJson('/api/v1/home-summary');

        $response->assertOk()
            ->assertJsonPath('data.stats.total_menu_aktif', 0)
            ->assertJsonPath('data.stats.total_artikel_terbit', 0)
            ->assertJsonCount(0, 'data.featured_menus')
            ->assertJsonCount(0, 'data.latest_articles');
    }
}
