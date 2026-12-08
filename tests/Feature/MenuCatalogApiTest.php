<?php

namespace Tests\Feature;

use App\Models\Menu;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class MenuCatalogApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_filters_active_menus_by_category_tool_ingredient_and_search(): void
    {
        Menu::create([
            'nama_menu' => 'Menu Arsip Telur',
            'kategori' => 'masak',
            'estimasi_harga' => 0,
            'alat_masak' => ['rice_cooker'],
            'bahan_utama' => ['telur'],
            'deskripsi' => 'Nonaktif',
            'status' => 'nonaktif',
        ]);

        $response = $this->getJson('/api/v1/menus?kategori=masak&alat_masak=rice_cooker&bahan_utama=telur&search=kecap');

        $response->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nama_menu', 'Nasi Telur Kecap Rice Cooker');
    }

    public function test_filters_warteg_menus_by_max_price(): void
    {
        $response = $this->getJson('/api/v1/menus?kategori=warteg&max_harga=13000');

        $response->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_rejects_invalid_slug_query_with_422(): void
    {
        $response = $this->getJson('/api/v1/menus?alat_masak=oven_listrik_bebas');

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['alat_masak']);
    }
}
