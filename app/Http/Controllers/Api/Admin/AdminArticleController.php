<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveArticleRequest;
use App\Models\Article;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class AdminArticleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Article::query()->latest('id');

        if ($search = $request->string('search')->trim()->toString()) {
            $keyword = mb_strtolower($search);
            $query->where(function ($builder) use ($keyword) {
                $builder->whereRaw('LOWER(judul) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(sumber) LIKE ?', ["%{$keyword}%"])
                    ->orWhereRaw('LOWER(kategori) LIKE ?', ["%{$keyword}%"]);
            });
        }

        if ($status = $request->string('status')->trim()->toString()) {
            if (in_array($status, ['terbit', 'arsip'], true)) {
                $query->where('status', $status);
            }
        }

        $articles = $query->get();

        return response()->json([
            'message' => 'Data manajemen artikel berhasil dimuat.',
            'data' => [
                'stats' => [
                    'total' => Article::count(),
                    'terbit' => Article::where('status', 'terbit')->count(),
                    'arsip' => Article::where('status', 'arsip')->count(),
                ],
                'articles' => $articles->map(fn (Article $article) => $this->formatArticle($article))->all(),
            ],
        ]);
    }

    public function store(SaveArticleRequest $request): JsonResponse
    {
        $article = Article::create($request->validated());

        return response()->json([
            'message' => 'Artikel edukasi berhasil ditambahkan.',
            'data' => $this->formatArticle($article),
        ], Response::HTTP_CREATED);
    }

    public function update(SaveArticleRequest $request, Article $article): JsonResponse
    {
        $article->update($request->validated());

        return response()->json([
            'message' => 'Artikel edukasi berhasil diperbarui.',
            'data' => $this->formatArticle($article->fresh()),
        ]);
    }

    public function updateStatus(Request $request, Article $article): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['terbit', 'arsip'])],
        ]);

        $article->update(['status' => $validated['status']]);

        return response()->json([
            'message' => $validated['status'] === 'terbit'
                ? 'Artikel berhasil diterbitkan.'
                : 'Artikel berhasil diarsipkan.',
            'data' => $this->formatArticle($article->fresh()),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function formatArticle(Article $article): array
    {
        return [
            'id' => $article->id,
            'judul' => $article->judul,
            'kategori' => $article->kategori,
            'isi_konten' => $article->isi_konten,
            'sumber' => $article->sumber,
            'url_sumber' => $article->url_sumber,
            'status' => $article->status,
            'updated_at' => $article->updated_at?->toISOString(),
        ];
    }
}
