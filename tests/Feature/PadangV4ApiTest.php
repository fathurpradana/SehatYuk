<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PadangV4ApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_references_slugs_exposes_padang_region_sugar_grades_and_scientific_sources(): void
    {
        $response = $this->getJson('/api/v1/references/slugs');

        $response->assertOk()
            ->assertJsonPath('data.region', 'Kota Padang, Sumatera Barat')
            ->assertJsonCount(4, 'data.sugar_grades')
            ->assertJsonCount(5, 'data.scientific_sources');
    }

    public function test_padang_swap_menus_works_without_login_and_supports_filter(): void
    {
        $this->seed(DatabaseSeeder::class);

        $guestRes = $this->getJson('/api/v1/padang/swap-menus?kategori=minuman');
        $guestRes->assertOk()
            ->assertJsonPath('meta.is_authenticated', false)
            ->assertJsonPath('meta.batas_gula_harian_gram', 25)
            ->assertJsonStructure([
                'data' => [
                    '*' => [
                        'id',
                        'nama_kuliner',
                        'kategori',
                        'kalori_kkal',
                        'gula_gram',
                        'gula_sdt',
                        'sugar_grade',
                        'sumber_gizi',
                        'setara_olahraga' => ['jalan_cepat_menit', 'jogging_menit', 'konteks_lokal'],
                        'alternatif_sehat' => ['nama_menu', 'hemat_kalori', 'hemat_gula_gram', 'hemat_gula_sdt', 'tips_pesan'],
                    ],
                ],
            ]);

        $searchRes = $this->getJson('/api/v1/padang/swap-menus?search=Teh%20Talua');
        $searchRes->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.sugar_grade', 'D');
    }

    public function test_sugar_label_check_works_for_guest_and_authenticated_user(): void
    {
        $this->seed(DatabaseSeeder::class);

        // Guest mode: serving trap 12g x 2 servings = 24g (Grade D, 96% WHO 25g)
        $guestRes = $this->postJson('/api/v1/sugar-label/check', [
            'nama_produk' => 'Teh Kemasan 500ml',
            'gula_per_sajian_gram' => 12,
            'jumlah_sajian' => 2,
            'kalori_per_sajian' => 60,
        ]);

        $guestRes->assertOk()
            ->assertJsonPath('data.total_gula_gram', 24)
            ->assertJsonPath('data.total_gula_sdt', 6)
            ->assertJsonPath('data.total_kalori_kkal', 120)
            ->assertJsonPath('data.sugar_grade', 'D')
            ->assertJsonPath('data.persen_batas_who_25g', 96)
            ->assertJsonPath('data.persen_batas_kemenkes_50g', 48);

        $this->assertNotNull($guestRes->json('data.peringatan_sajian'));

        // Authenticated mode uses user's profile sugar limit
        $user = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        $user->profile()->update(['batas_gula_gram' => 36]);
        Sanctum::actingAs($user);

        $authRes = $this->postJson('/api/v1/sugar-label/check', [
            'gula_per_sajian_gram' => 9,
            'jumlah_sajian' => 1,
        ]);

        $authRes->assertOk()
            ->assertJsonPath('data.batas_harian_user_gram', 36)
            ->assertJsonPath('data.persen_batas_harian_user', 25)
            ->assertJsonPath('data.sugar_grade', 'C');
    }

    public function test_meal_plan_generate_creates_full_day_and_supports_single_slot_shuffle(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($user);

        $fullRes = $this->postJson('/api/v1/meal-plan/generate', [
            'slot' => 'all',
            'budget_harian' => 45000,
        ]);

        $fullRes->assertOk()
            ->assertJsonPath('data.slot', 'all')
            ->assertJsonStructure([
                'data' => [
                    'target' => ['kalori_harian', 'batas_gula_gram', 'budget_harian'],
                    'plan' => ['pagi', 'siang', 'malam', 'minuman_camilan'],
                    'summary' => ['total_kalori', 'total_gula_gram', 'total_gula_sdt', 'total_protein_gram', 'total_estimasi_harga', 'status_gula'],
                ],
            ]);

        $firstPagiId = $fullRes->json('data.plan.pagi.id');

        $shuffleRes = $this->postJson('/api/v1/meal-plan/generate', [
            'slot' => 'pagi',
            'exclude_menu_ids' => [$firstPagiId],
        ]);

        $shuffleRes->assertOk()
            ->assertJsonPath('data.slot', 'pagi');
        $this->assertNotSame($firstPagiId, $shuffleRes->json('data.plan.pagi.id'));
    }

    public function test_vision_analyze_meal_returns_uniform_schema_for_plate_and_nutrition_label(): void
    {
        $this->seed(DatabaseSeeder::class);
        config(['sehatyuk.gemini.api_key' => 'test-fake-key']);

        $user = User::where('email', 'mahasiswa@sehatyuk.test')->firstOrFail();
        Sanctum::actingAs($user);

        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::sequence()
                ->push([
                    'candidates' => [[
                        'content' => [
                            'parts' => [[
                                'text' => json_encode([
                                    'detected_items' => [
                                        [
                                            'nama' => 'Nasi Putih',
                                            'estimasi_porsi' => '1 centong (~100g)',
                                            'kalori_kkal' => 175,
                                            'gula_gram' => 0.2,
                                            'protein_gram' => 3.5,
                                            'serat_gram' => 0.4,
                                        ],
                                        [
                                            'nama' => 'Asam Padeh Ikan Tongkol',
                                            'estimasi_porsi' => '1 potong sedang',
                                            'kalori_kkal' => 210,
                                            'gula_gram' => 2.0,
                                            'protein_gram' => 28.0,
                                            'serat_gram' => 1.5,
                                        ],
                                    ],
                                    'isi_piringku' => [
                                        'karbohidrat_ok' => true,
                                        'protein_ok' => true,
                                        'sayur_ok' => false,
                                        'buah_ok' => false,
                                        'catatan' => 'Tambahkan rebusan daun singkong agar serat tercukupi.',
                                    ],
                                    'saran_penyesuaian' => 'Lengkapi dengan lalapan atau daun singkong rebus.',
                                ]),
                            ]],
                        ],
                    ]],
                ], 200)
                ->push([
                    'candidates' => [[
                        'content' => [
                            'parts' => [[
                                'text' => json_encode([
                                    'detected_items' => [
                                        [
                                            'nama' => 'Minuman Teh Kemasan 500ml',
                                            'estimasi_porsi' => '1 botol (2 sajian)',
                                            'kalori_kkal' => 140,
                                            'gula_gram' => 24.0,
                                            'protein_gram' => 0.0,
                                            'serat_gram' => 0.0,
                                        ],
                                    ],
                                    'isi_piringku' => [
                                        'karbohidrat_ok' => false,
                                        'protein_ok' => false,
                                        'sayur_ok' => false,
                                        'buah_ok' => false,
                                        'catatan' => 'Minuman kemasan tinggi gula tanpa serat.',
                                    ],
                                    'saran_penyesuaian' => 'Ganti dengan Kopi Kawa tawar atau air putih.',
                                ]),
                            ]],
                        ],
                    ]],
                ], 200),
        ]);

        // 1x1 valid PNG binary
        $tinyPng = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==');

        $plateRes = $this->post('/api/v1/vision/analyze-meal', [
            'image' => UploadedFile::fake()->createWithContent('piring.png', $tinyPng),
            'mode' => 'plate',
            'waktu_makan' => 'siang',
        ], ['Accept' => 'application/json']);

        $plateRes->assertOk()
            ->assertJsonPath('data.mode', 'plate')
            ->assertJsonPath('data.totals.kalori_kkal', 385)
            ->assertJsonPath('data.totals.gula_gram', 2.2)
            ->assertJsonPath('data.totals.sugar_grade', 'B')
            ->assertJsonStructure([
                'data' => [
                    'mode',
                    'detected_items',
                    'totals' => ['kalori_kkal', 'gula_gram', 'gula_sdt', 'protein_gram', 'serat_gram', 'level_gula', 'sugar_grade'],
                    'diet_fit' => ['status', 'label', 'alasan', 'saran_penyesuaian', 'sisa_kalori_setelah', 'sisa_gula_setelah'],
                    'isi_piringku' => ['karbohidrat_ok', 'protein_ok', 'sayur_ok', 'buah_ok', 'catatan'],
                    'disclaimer',
                ],
            ]);

        $labelRes = $this->post('/api/v1/vision/analyze-meal', [
            'image' => UploadedFile::fake()->createWithContent('label.png', $tinyPng),
            'mode' => 'nutrition_label',
        ], ['Accept' => 'application/json']);

        $labelRes->assertOk()
            ->assertJsonPath('data.mode', 'nutrition_label')
            ->assertJsonPath('data.totals.kalori_kkal', 140)
            ->assertJsonPath('data.totals.gula_gram', 24)
            ->assertJsonPath('data.totals.gula_sdt', 6)
            ->assertJsonPath('data.totals.sugar_grade', 'D')
            ->assertJsonPath('data.diet_fit.status', 'melebihi_batas');
    }
}
