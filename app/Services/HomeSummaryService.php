<?php

namespace App\Services;

use App\Models\Article;
use App\Models\Menu;

class HomeSummaryService
{
    /**
     * Build the Beranda summary payload with low-sugar diet menus and sourced articles.
     *
     * @return array<string, mixed>
     */
    public function getSummary(): array
    {
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);

        $featuredMenus = Menu::aktif()
            ->where('level_gula', 'rendah')
            ->orderBy('gula_gram')
            ->orderBy('id')
            ->limit(3)
            ->get();

        if ($featuredMenus->count() < 3) {
            $fallback = Menu::aktif()
                ->whereNotIn('id', $featuredMenus->pluck('id'))
                ->orderBy('gula_gram')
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
                'total_menu_rendah_gula' => Menu::aktif()->where('level_gula', 'rendah')->count(),
                'total_menu_masak' => Menu::aktif()->where('kategori_penyajian', 'masak')->count(),
                'total_artikel_terbit' => Article::terbit()->count(),
                'batas_gula_nasional_gram' => (int) config('sehatyuk.max_sugar_national_gram', 50),
            ],
            'featured_menus' => $featuredMenus->map(fn (Menu $menu) => [
                'id' => $menu->id,
                'nama_menu' => $menu->nama_menu,
                'jenis' => $menu->jenis,
                'kategori_penyajian' => $menu->kategori_penyajian,
                'cocok_diet' => $menu->cocok_diet,
                'kalori_kkal' => $menu->kalori_kkal,
                'gula_gram' => $menu->gula_gram,
                'gula_sdt' => round($menu->gula_gram / $gramsPerSdt, 1),
                'protein_gram' => $menu->protein_gram,
                'level_gula' => $menu->level_gula,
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
