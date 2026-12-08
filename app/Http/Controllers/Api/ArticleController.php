<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Article;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ArticleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'search' => ['sometimes', 'nullable', 'string', 'max:100'],
            'kategori' => ['sometimes', 'nullable', 'string', 'max:80'],
        ]);

        $query = Article::terbit()->latest('id');

        if (! empty($validated['search'])) {
            $keyword = mb_strtolower($validated['search']);
            $query->where(function ($builder) use ($keyword) {
                $builder->whereRaw('LOWER(judul) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(isi_konten) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(sumber) LIKE ?', ["%{$keyword}%"]);
            });
        }

        if (! empty($validated['kategori'])) {
            $query->where('kategori', $validated['kategori']);
        }

        $categories = Article::terbit()
            ->select('kategori')
            ->distinct()
            ->orderBy('kategori')
            ->pluck('kategori')
            ->values()
            ->all();

        $articles = $query->get()->map(fn (Article $article) => [
            'id' => $article->id,
            'judul' => $article->judul,
            'kategori' => $article->kategori,
            'isi_konten' => $article->isi_konten,
            'sumber' => $article->sumber,
            'url_sumber' => $article->url_sumber,
            'created_at' => $article->created_at?->toISOString(),
        ])->all();

        return response()->json([
            'message' => 'Daftar artikel edukasi berhasil dimuat.',
            'data' => [
                'categories' => $categories,
                'articles' => $articles,
            ],
        ]);
    }
}
