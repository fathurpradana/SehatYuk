<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFoodLogRequest extends FormRequest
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
            'menu_id' => ['nullable', 'integer', 'exists:menus,id'],
            'nama_makanan' => ['required_without:menu_id', 'nullable', 'string', 'min:2', 'max:150'],
            'waktu_makan' => ['required', Rule::in(['pagi', 'siang', 'malam', 'minuman_camilan'])],
            'porsi' => ['sometimes', 'numeric', 'min:0.25', 'max:10'],
            'kalori_aktual' => ['required_without:menu_id', 'nullable', 'integer', 'min:0', 'max:5000'],
            'gula_aktual_gram' => ['required_without:menu_id', 'nullable', 'numeric', 'min:0', 'max:300'],
            'harga_aktual' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:1000000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nama_makanan.required_without' => 'Nama makanan/minuman wajib diisi jika tidak memilih dari katalog.',
            'kalori_aktual.required_without' => 'Estimasi kalori wajib diisi untuk input manual.',
            'gula_aktual_gram.required_without' => 'Estimasi gula (gram) wajib diisi untuk input manual.',
            'harga_aktual.min' => 'Harga aktual tidak boleh negatif (Rp0 diizinkan).',
        ];
    }
}
