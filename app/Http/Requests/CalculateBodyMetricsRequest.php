<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CalculateBodyMetricsRequest extends FormRequest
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
        return [
            'tinggi_badan_cm' => ['required', 'numeric', 'min:100', 'max:250'],
            'berat_badan_kg' => ['required', 'numeric', 'min:25', 'max:250'],
            'target_berat_kg' => ['nullable', 'numeric', 'min:25', 'max:250'],
            'usia' => ['required', 'integer', 'min:12', 'max:100'],
            'jenis_kelamin' => ['required', Rule::in(['pria', 'wanita'])],
            'level_aktivitas' => ['required', Rule::in(['ringan', 'sedang', 'aktif'])],
            'tujuan_diet' => ['required', Rule::in(['turun_bb', 'jaga_bb', 'naik_bb'])],
        ];
    }
}
