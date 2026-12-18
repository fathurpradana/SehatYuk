<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateDailyLogRequest extends FormRequest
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
        $validIngredients = array_column(config('sehatyuk.master_slugs.bahan_utama', []), 'slug');

        return [
            'berat_badan_hari_ini' => ['sometimes', 'nullable', 'numeric', 'min:25', 'max:250'],
            'air_ml' => ['sometimes', 'integer', 'min:0', 'max:10000'],
            'durasi_tidur' => ['sometimes', 'numeric', 'min:0', 'max:24'],
            'aktivitas_menit' => ['sometimes', 'integer', 'min:0', 'max:600'],
            'budget_awal' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:2000000'],
            'bahan_tersedia' => ['sometimes', 'nullable', 'array'],
            'bahan_tersedia.*' => ['string', 'distinct', Rule::in($validIngredients)],
        ];
    }
}
