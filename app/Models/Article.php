<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Article extends Model
{
    use HasFactory;

    protected $fillable = [
        'judul',
        'kategori',
        'isi_konten',
        'sumber',
        'url_sumber',
        'status',
    ];

    public function scopeTerbit(Builder $query): Builder
    {
        return $query->where('status', 'terbit');
    }
}
