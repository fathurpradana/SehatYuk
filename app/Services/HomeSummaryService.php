<?php

namespace App\Services;

use App\Models\Article;
use App\Models\Menu;

class HomeSummaryService
{
    /**
     * Build the public landing page payload from live database records.
     *
     * @return array<string, mixed>
     */
    public function getSummary(): array
    {
        $tier1Menu = Menu::aktif()
            ->where('kategori', 'masak')
            ->where('estimasi_harga', 0)
            ->orderBy('id')
            ->first();

        $tier2Menu = Menu::aktif()
            ->where('kategori', 'masak')
            ->where('estimasi_harga', '>', 0)
            ->orderBy('estimasi_harga')
            ->first();

        $tier3Menu = Menu::aktif()
            ->where('kategori', 'warteg')
            ->orderBy('estimasi_harga')
            ->first();

        $featuredMenus = collect([$tier1Menu, $tier2Menu, $tier3Menu])
            ->filter()
            ->unique('id')
            ->values();

        if ($featuredMenus->count() < 3) {
            $fallback = Menu::aktif()
                ->whereNotIn('id', $featuredMenus->pluck('id'))
                ->orderBy('estimasi_harga')
                ->limit(3 - $featuredMenus->count())
                ->get();

            $featuredMenus = $featuredMenus->concat($fallback)->values();
        }

        $latestArticles = Article::terbit()
            ->latest('id')
            ->limit(3)
            ->get();

        return [
            'stats' => [
                'total_menu_aktif' => Menu::aktif()->count(),
                'total_menu_masak' => Menu::aktif()->where('kategori', 'masak')->count(),
                'total_menu_warteg' => Menu::aktif()->where('kategori', 'warteg')->count(),
                'total_artikel_terbit' => Article::terbit()->count(),
                'batas_tanggal_tua' => (int) config('sehatyuk.survival_mode_threshold', 15000),
            ],
            'featured_menus' => $featuredMenus->map(fn (Menu $menu) => [
                'id' => $menu->id,
                'nama_menu' => $menu->nama_menu,
                'kategori' => $menu->kategori,
                'estimasi_harga' => $menu->estimasi_harga,
                'alat_masak' => $menu->alat_masak,
                'bahan_utama' => $menu->bahan_utama,
                'tag' => $menu->tag,
                'deskripsi' => $menu->deskripsi,
            ])->all(),
            'latest_articles' => $latestArticles->map(fn (Article $article) => [
                'id' => $article->id,
                'judul' => $article->judul,
                'kategori' => $article->kategori,
                'isi_konten' => $article->isi_konten,
                'sumber' => $article->sumber,
                'url_sumber' => $article->url_sumber,
            ])->all(),
            'master_slugs' => config('sehatyuk.master_slugs'),
        ];
    }
}
