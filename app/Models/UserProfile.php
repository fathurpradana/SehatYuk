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
        'target_air_ml',
        'target_tidur_jam',
        'budget_harian_default',
        'alat_masak',
    ];

    protected function casts(): array
    {
        return [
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
