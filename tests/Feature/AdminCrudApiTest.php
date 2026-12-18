<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminCrudApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_guest_and_normal_user_are_blocked_from_admin_crud_endpoints(): void
    {
        $this->getJson('/api/v1/admin/menus')->assertUnauthorized();
        $this->postJson('/api/v1/admin/menus', [])->assertUnauthorized();
        $this->getJson('/api/v1/admin/articles')->assertUnauthorized();

        $user = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($user);

        $this->getJson('/api/v1/admin/menus')->assertForbidden();
        $this->postJson('/api/v1/admin/menus', [])->assertForbidden();
        $this->getJson('/api/v1/admin/articles')->assertForbidden();
    }

    public function test_admin_can_crud_nutrition_menu_and_auto_computes_sugar_level(): void
    {
        $admin = User::where('email', 'admin@gmail.com')->firstOrFail();
        Sanctum::actingAs($admin);

        // Adversarial: free-text slug and negative price rejected 422
        $this->postJson('/api/v1/admin/menus', [
            'nama_menu' => 'Menu Ilegal',
            'jenis' => 'makanan',
            'kategori_penyajian' => 'masak',
            'cocok_diet' => ['turun_bb'],
            'kalori_kkal' => 300,
            'gula_gram' => 2,
            'protein_gram' => 20,
            'estimasi_harga' => -5000,
            'alat_masak' => ['air_fryer_bebas'],
            'bahan_utama' => ['wagyu_bebas'],
            'deskripsi' => 'Deskripsi cukup panjang untuk validasi.',
            'status' => 'aktif',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['estimasi_harga', 'alat_masak.0', 'bahan_utama.0']);

        // Happy path: create nutrition menu with auto level_gula = rendah (3.5g <= 5g)
        $created = $this->postJson('/api/v1/admin/menus', [
            'nama_menu' => 'Pepes Ikan Kemangi Rendah Gula',
            'jenis' => 'makanan',
            'kategori_penyajian' => 'masak',
            'cocok_diet' => ['turun_bb', 'jaga_bb'],
            'kalori_kkal' => 310,
            'gula_gram' => 3.5,
            'protein_gram' => 32.0,
            'estimasi_harga' => 15000,
            'alat_masak' => ['kompor'],
            'bahan_utama' => ['ikan', 'bawang_rempah'],
            'deskripsi' => 'Ikan kukus rempah kemangi tanpa minyak goreng, tinggi protein untuk diet.',
            'cara_buat' => 'Bungkus ikan dengan bumbu kemangi lalu kukus 25 menit.',
            'status' => 'aktif',
        ]);

        $created->assertCreated()
            ->assertJsonPath('data.level_gula', 'rendah')
            ->assertJsonPath('data.kalori_kkal', 310);

        $menuId = $created->json('data.id');

        $this->patchJson("/api/v1/admin/menus/{$menuId}/status", ['status' => 'nonaktif'])
            ->assertOk()
            ->assertJsonPath('data.status', 'nonaktif');

        $this->getJson('/api/v1/menus?search=Pepes%20Ikan%20Kemangi%20Rendah%20Gula')
            ->assertOk()
            ->assertJsonCount(0, 'data');
    }

    public function test_admin_can_crud_article_and_requires_valid_source_url(): void
    {
        $admin = User::where('email', 'admin@gmail.com')->firstOrFail();
        Sanctum::actingAs($admin);

        $this->postJson('/api/v1/admin/articles', [
            'judul' => 'Artikel Tanpa Sumber',
            'kategori' => 'Kontrol Gula',
            'isi_konten' => 'Konten edukasi kesehatan harian yang cukup panjang.',
            'sumber' => '',
            'url_sumber' => 'bukan-url',
            'status' => 'terbit',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['sumber', 'url_sumber']);

        $created = $this->postJson('/api/v1/admin/articles', [
            'judul' => 'Cara Mengurangi Gula Tambahan Pada Minuman Sehari-hari',
            'kategori' => 'Kontrol Gula',
            'isi_konten' => 'Mengganti minuman manis kemasan dengan air putih atau teh tawar menurunkan asupan gula secara signifikan.',
            'sumber' => 'Kementerian Kesehatan RI',
            'url_sumber' => 'https://ayosehat.kemkes.go.id',
            'status' => 'terbit',
        ]);

        $created->assertCreated();
        $articleId = $created->json('data.id');

        $this->patchJson("/api/v1/admin/articles/{$articleId}/status", ['status' => 'arsip'])
            ->assertOk()
            ->assertJsonPath('data.status', 'arsip');

        $this->getJson('/api/v1/articles?search=Mengurangi%20Gula%20Tambahan')
            ->assertOk()
            ->assertJsonCount(0, 'data.articles');
    }
}
