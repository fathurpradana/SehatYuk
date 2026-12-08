<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RecommendationPreviewRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $validTools = array_column(config('sehatyuk.master_slugs.alat_masak', []), 'slug');
        $validIngredients = array_column(config('sehatyuk.master_slugs.bahan_utama', []), 'slug');

        return [
            'alat_masak' => ['present', 'array'],
            'alat_masak.*' => ['string', Rule::in($validTools)],
            'bahan_tersedia' => ['present', 'array'],
            'bahan_tersedia.*' => ['string', Rule::in($validIngredients)],
            'sisa_anggaran' => ['sometimes', 'integer', 'min:-1000000', 'max:10000000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'alat_masak.*.in' => 'Slug alat masak tidak valid dan harus berasal dari daftar master slug baku.',
            'bahan_tersedia.*.in' => 'Slug bahan makanan tidak valid dan harus berasal dari daftar master slug baku.',
        ];
    }
}
