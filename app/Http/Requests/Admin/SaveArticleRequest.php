<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveArticleRequest extends FormRequest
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
        return [
            'judul' => ['required', 'string', 'min:5', 'max:200'],
            'kategori' => ['required', 'string', 'min:2', 'max:80'],
            'isi_konten' => ['required', 'string', 'min:20', 'max:10000'],
            'sumber' => ['required', 'string', 'min:3', 'max:180'],
            'url_sumber' => ['required', 'string', 'url:http,https', 'max:500'],
            'status' => ['required', Rule::in(['terbit', 'arsip'])],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'judul.required' => 'Judul artikel wajib diisi.',
            'kategori.required' => 'Kategori artikel wajib diisi.',
            'isi_konten.required' => 'Isi artikel wajib diisi.',
            'sumber.required' => 'Nama sumber referensi wajib dicantumkan.',
            'url_sumber.required' => 'Tautan sumber referensi wajib diisi.',
            'url_sumber.url' => 'URL sumber harus berupa tautan http:// atau https:// yang valid.',
            'status.in' => 'Status artikel harus terbit atau arsip.',
        ];
    }
}
