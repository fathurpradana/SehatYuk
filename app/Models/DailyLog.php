<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class DailyLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'tanggal',
        'air_ml',
        'durasi_tidur',
        'aktivitas_menit',
        'budget_awal',
        'bahan_tersedia',
    ];

    protected function casts(): array
    {
        return [
            'tanggal' => 'date:Y-m-d',
            'air_ml' => 'integer',
            'durasi_tidur' => 'float',
            'aktivitas_menit' => 'integer',
            'budget_awal' => 'integer',
            'bahan_tersedia' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function foodLogs(): HasMany
    {
        return $this->hasMany(FoodLog::class);
    }
}
