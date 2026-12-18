<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveMenuRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->isAdmin();
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        $validTools = array_column(config('sehatyuk.master_slugs.alat_masak', []), 'slug');
        $validIngredients = array_column(config('sehatyuk.master_slugs.bahan_utama', []), 'slug');

        return [
            'nama_menu' => ['required', 'string', 'min:3', 'max:150'],
            'jenis' => ['required', Rule::in(['makanan', 'minuman'])],
            'kategori_penyajian' => ['required', Rule::in(['masak', 'beli_sehat'])],
            'cocok_diet' => ['required', 'array', 'min:1'],
            'cocok_diet.*' => ['string', 'distinct', Rule::in(['turun_bb', 'jaga_bb', 'naik_bb'])],
            'kalori_kkal' => ['required', 'integer', 'min:0', 'max:3000'],
            'gula_gram' => ['required', 'numeric', 'min:0', 'max:200'],
            'protein_gram' => ['required', 'numeric', 'min:0', 'max:200'],
            'serat_gram' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'estimasi_harga' => ['required', 'integer', 'min:0', 'max:1000000'],
            'alat_masak' => ['required', 'array', 'min:1'],
            'alat_masak.*' => ['string', 'distinct', Rule::in($validTools)],
            'bahan_utama' => ['required', 'array', 'min:1'],
            'bahan_utama.*' => ['string', 'distinct', Rule::in($validIngredients)],
            'tag' => ['nullable', 'string', 'max:80'],
            'deskripsi' => ['required', 'string', 'min:10', 'max:1000'],
            'cara_buat' => ['nullable', 'string', 'max:2000'],
            'status' => ['required', Rule::in(['aktif', 'nonaktif'])],
        ];
    }
}
