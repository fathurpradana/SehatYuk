<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class UserProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'tinggi_badan_cm',
        'berat_badan_kg',
        'target_berat_kg',
        'usia',
        'jenis_kelamin',
        'level_aktivitas',
        'tujuan_diet',
        'target_kalori',
        'batas_gula_gram',
        'target_air_ml',
        'target_tidur_jam',
        'budget_harian_default',
        'alat_masak',
    ];

    protected function casts(): array
    {
        return [
            'tinggi_badan_cm' => 'float',
            'berat_badan_kg' => 'float',
            'target_berat_kg' => 'float',
            'usia' => 'integer',
            'target_kalori' => 'integer',
            'batas_gula_gram' => 'integer',
            'target_air_ml' => 'integer',
            'target_tidur_jam' => 'float',
            'budget_harian_default' => 'integer',
            'alat_masak' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
