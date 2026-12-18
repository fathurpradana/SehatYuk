<?php

return [
    'region' => 'Kota Padang, Sumatera Barat',
    'grams_per_teaspoon' => 4,
    'max_sugar_national_gram' => 50,

    'gemini' => [
        'api_key' => env('GEMINI_API_KEY'),
        'model' => env('GEMINI_VISION_MODEL', 'gemini-3.5-flash-lite'),
        'fallback_models' => ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash'],
    ],

    'sugar_levels' => [
        'rendah_max' => 5,
        'sedang_max' => 15,
    ],

    'sugar_grades' => [
        ['grade' => 'A', 'max_gram' => 1.0, 'level' => 'rendah', 'label' => 'Sangat Aman (Nyaris 0 Gula)'],
        ['grade' => 'B', 'max_gram' => 5.0, 'level' => 'rendah', 'label' => 'Rendah Gula (Ramah Diet)'],
        ['grade' => 'C', 'max_gram' => 15.0, 'level' => 'sedang', 'label' => 'Gula Sedang (Perhatikan Porsi)'],
        ['grade' => 'D', 'max_gram' => null, 'level' => 'tinggi', 'label' => 'Tinggi Gula (Batasi / Tukar)'],
    ],

    'scientific_sources' => [
        [
            'code' => 'REF-01',
            'title' => 'Tabel Komposisi Pangan Indonesia (TKPI)',
            'organization' => 'Kementerian Kesehatan RI',
            'usage' => 'Rujukan nilai kalori, protein, serat, dan gula per sajian pada katalog menu & grounding hasil analisis foto makanan.',
            'url' => 'https://panganku.org',
        ],
        [
            'code' => 'REF-02',
            'title' => 'Permenkes RI No. 28 Tahun 2019 — Angka Kecukupan Gizi (AKG)',
            'organization' => 'Kementerian Kesehatan RI',
            'usage' => 'Standar kecukupan energi, protein, serat, dan kebutuhan cairan harian (35 ml/kg BB).',
            'url' => 'https://ayosehat.kemkes.go.id',
        ],
        [
            'code' => 'REF-03',
            'title' => 'Permenkes RI No. 41 Tahun 2014 — Pedoman Gizi Seimbang (Isi Piringku)',
            'organization' => 'Kementerian Kesehatan RI',
            'usage' => 'Acuan evaluasi proporsi seimbang 4 zona piring (karbohidrat, lauk protein, sayur, buah).',
            'url' => 'https://ayosehat.kemkes.go.id/isi-piringku-kebutuhan-gizi-harian-seimbang',
        ],
        [
            'code' => 'REF-04',
            'title' => 'Permenkes RI No. 30/2013 (G4-G1-L5) & WHO Sugars Intake Guideline (2015)',
            'organization' => 'Kemenkes RI & World Health Organization (WHO)',
            'usage' => 'Batas gula harian maks 50 g (~12,5 sdt) nasional, target optimal 25 g (~6 sdt) WHO, dan klasifikasi Sugar Grade A–D.',
            'url' => 'https://www.who.int/publications/i/item/9789241549028',
        ],
        [
            'code' => 'REF-05',
            'title' => 'Klasifikasi IMT Kemenkes RI (P2PTM) & Persamaan Mifflin-St Jeor (1990)',
            'organization' => 'Kemenkes RI & American Journal of Clinical Nutrition',
            'usage' => 'Kategori IMT khusus populasi Indonesia dan kalkulasi BMR/TDEE dengan batas aman defisit kalori.',
            'url' => 'https://p2ptm.kemkes.go.id',
        ],
    ],

    'diet_goals' => [
        [
            'slug' => 'turun_bb',
            'label' => 'Turun Berat Badan',
            'description' => 'Defisit kalori sehat (-400 kkal) dengan batas gula optimal 25 g (~6 sdt/hari).',
        ],
        [
            'slug' => 'jaga_bb',
            'label' => 'Jaga Berat Ideal',
            'description' => 'Kalori seimbang (maintenance) dengan batas gula terkontrol 36 g (~9 sdt/hari).',
        ],
        [
            'slug' => 'naik_bb',
            'label' => 'Naik Berat Badan Sehat',
            'description' => 'Surplus bersih (+300 kkal) tinggi protein dengan batas gula maks 50 g (~12,5 sdt/hari).',
        ],
    ],

    'activity_levels' => [
        ['slug' => 'ringan', 'label' => 'Ringan (Banyak duduk / jarang olahraga)', 'multiplier' => 1.2],
        ['slug' => 'sedang', 'label' => 'Sedang (Olahraga 2–3x seminggu)', 'multiplier' => 1.375],
        ['slug' => 'aktif', 'label' => 'Aktif (Olahraga 4–6x seminggu / kerja fisik)', 'multiplier' => 1.55],
    ],

    'master_slugs' => [
        'alat_masak' => [
            [
                'slug' => 'rice_cooker',
                'label' => 'Rice Cooker',
                'description' => 'Menanak nasi merah/putih, mengukus dada ayam, telur, atau sayur.',
            ],
            [
                'slug' => 'teko_listrik',
                'label' => 'Teko Listrik',
                'description' => 'Membuat oat hangat, telur rebus, atau sup bening rendah minyak.',
            ],
            [
                'slug' => 'kompor',
                'label' => 'Kompor',
                'description' => 'Memasak rebus, kukus, atau tumis minim minyak untuk menu diet.',
            ],
            [
                'slug' => 'wajan',
                'label' => 'Wajan',
                'description' => 'Menumis sayur hijau, panggang teflon dada ayam/ikan/tempe.',
            ],
            [
                'slug' => 'blender',
                'label' => 'Blender',
                'description' => 'Membuat smoothie buah rendah gula dan minuman tinggi protein.',
            ],
            [
                'slug' => 'kulkas',
                'label' => 'Kulkas',
                'description' => 'Menyimpan bahan segar diet (dada ayam, buah, sayur, susu rendah lemak).',
            ],
            [
                'slug' => 'tanpa_alat',
                'label' => 'Tanpa Alat Masak',
                'description' => 'Langsung sorot pilihan beli makanan/minuman sehat di luar (Tier 3).',
            ],
        ],
        'bahan_utama' => [
            ['slug' => 'dada_ayam', 'label' => 'Dada Ayam'],
            ['slug' => 'ikan', 'label' => 'Ikan'],
            ['slug' => 'telur', 'label' => 'Telur'],
            ['slug' => 'tempe', 'label' => 'Tempe'],
            ['slug' => 'tahu', 'label' => 'Tahu'],
            ['slug' => 'sayur_hijau', 'label' => 'Sayur Hijau'],
            ['slug' => 'buah_segar', 'label' => 'Buah Segar'],
            ['slug' => 'oat_gandum', 'label' => 'Oat / Gandum'],
            ['slug' => 'beras_merah', 'label' => 'Beras Merah'],
            ['slug' => 'beras_putih', 'label' => 'Beras Putih'],
            ['slug' => 'kentang_ubi', 'label' => 'Kentang / Ubi'],
            ['slug' => 'susu_rendah_lemak', 'label' => 'Susu Rendah Lemak'],
            ['slug' => 'bawang_rempah', 'label' => 'Bawang & Rempah'],
        ],
    ],
];
