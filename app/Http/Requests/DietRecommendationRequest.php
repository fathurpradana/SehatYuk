<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DietRecommendationRequest extends FormRequest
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
            'tujuan_diet' => ['sometimes', Rule::in(['turun_bb', 'jaga_bb', 'naik_bb'])],
            'alat_masak' => ['sometimes', 'array'],
            'alat_masak.*' => ['string', Rule::in($validTools)],
            'bahan_tersedia' => ['sometimes', 'nullable', 'array'],
            'bahan_tersedia.*' => ['string', Rule::in($validIngredients)],
            'sisa_anggaran' => ['sometimes', 'nullable', 'integer', 'min:-1000000', 'max:10000000'],
            'sisa_gula_gram' => ['sometimes', 'nullable', 'numeric', 'min:-500', 'max:500'],
            'sisa_kalori' => ['sometimes', 'nullable', 'integer', 'min:-5000', 'max:10000'],
        ];
    }
}
