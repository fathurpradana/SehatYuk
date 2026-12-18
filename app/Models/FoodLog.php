<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FoodLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'daily_log_id',
        'menu_id',
        'nama_makanan',
        'waktu_makan',
        'porsi',
        'kalori_aktual',
        'gula_aktual_gram',
        'harga_aktual',
    ];

    protected function casts(): array
    {
        return [
            'porsi' => 'float',
            'kalori_aktual' => 'integer',
            'gula_aktual_gram' => 'float',
            'harga_aktual' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function dailyLog(): BelongsTo
    {
        return $this->belongsTo(DailyLog::class);
    }

    public function menu(): BelongsTo
    {
        return $this->belongsTo(Menu::class);
    }
}
