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
        'kategori',
        'estimasi_harga',
        'alat_masak',
        'bahan_utama',
        'tag',
        'deskripsi',
        'cara_buat',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'estimasi_harga' => 'integer',
            'alat_masak' => 'array',
            'bahan_utama' => 'array',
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
}
