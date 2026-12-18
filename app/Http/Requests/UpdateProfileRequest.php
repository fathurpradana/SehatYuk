<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProfileRequest extends FormRequest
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
            'tinggi_badan_cm' => ['required', 'numeric', 'min:100', 'max:250'],
            'berat_badan_kg' => ['required', 'numeric', 'min:25', 'max:250'],
            'target_berat_kg' => ['required', 'numeric', 'min:25', 'max:250'],
            'usia' => ['required', 'integer', 'min:12', 'max:100'],
            'jenis_kelamin' => ['required', Rule::in(['pria', 'wanita'])],
            'level_aktivitas' => ['required', Rule::in(['ringan', 'sedang', 'aktif'])],
            'tujuan_diet' => ['required', Rule::in(['turun_bb', 'jaga_bb', 'naik_bb'])],
            'target_tidur_jam' => ['sometimes', 'numeric', 'min:4', 'max:12'],
            'budget_harian_default' => ['nullable', 'integer', 'min:0', 'max:2000000'],
            'alat_masak' => ['required', 'array', 'min:1'],
            'alat_masak.*' => ['string', 'distinct', Rule::in($validTools)],
            'bahan_tersedia' => ['sometimes', 'nullable', 'array'],
            'bahan_tersedia.*' => ['string', 'distinct', Rule::in($validIngredients)],
        ];
    }
}
