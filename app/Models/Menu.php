<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Menu extends Model
{
    use HasFactory;

    protected $fillable = [
        'nama_menu',
        'jenis',
        'kategori_penyajian',
        'cocok_diet',
        'kalori_kkal',
        'gula_gram',
        'protein_gram',
        'serat_gram',
        'level_gula',
        'estimasi_harga',
        'alat_masak',
        'bahan_utama',
        'tag',
        'deskripsi',
        'cara_buat',
        'sumber_gizi',
        'is_padang_local',
        'status',
    ];

    protected $appends = [
        'sugar_grade',
    ];

    protected function casts(): array
    {
        return [
            'cocok_diet' => 'array',
            'kalori_kkal' => 'integer',
            'gula_gram' => 'float',
            'protein_gram' => 'float',
            'serat_gram' => 'float',
            'estimasi_harga' => 'integer',
            'alat_masak' => 'array',
            'bahan_utama' => 'array',
            'is_padang_local' => 'boolean',
        ];
    }

    public function scopeAktif(Builder $query): Builder
    {
        return $query->where('status', 'aktif');
    }

    public function foodLogs(): HasMany
    {
        return $this->hasMany(FoodLog::class);
    }

    public static function resolveSugarLevel(float $gulaGram): string
    {
        $rendahMax = (float) config('sehatyuk.sugar_levels.rendah_max', 5);
        $sedangMax = (float) config('sehatyuk.sugar_levels.sedang_max', 15);

        if ($gulaGram <= $rendahMax) {
            return 'rendah';
        }

        if ($gulaGram <= $sedangMax) {
            return 'sedang';
        }

        return 'tinggi';
    }

    public static function resolveSugarGrade(float $gulaGram): string
    {
        if ($gulaGram <= 1.0) {
            return 'A';
        }

        if ($gulaGram <= 5.0) {
            return 'B';
        }

        if ($gulaGram <= 15.0) {
            return 'C';
        }

        return 'D';
    }

    public function getSugarGradeAttribute(): string
    {
        return self::resolveSugarGrade((float) $this->gula_gram);
    }
}
