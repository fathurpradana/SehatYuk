<?php

namespace App\Services;

use App\Models\Menu;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use RuntimeException;

class VisionMealAnalyzerService
{
    public function __construct(private readonly DailyIntakeService $dailyIntakeService) {}

    /**
     * Analyze a meal plate photo or nutrition label photo using Gemini Vision API,
     * grounded against TKPI Kemenkes RI references and the user's real-time daily quotas.
     *
     * @return array<string, mixed>
     */
    public function analyze(
        User $user,
        UploadedFile $image,
        string $mode = 'plate',
        ?string $waktuMakan = null
    ): array {
        $apiKey = (string) config('sehatyuk.gemini.api_key');
        if ($apiKey === '') {
            throw new RuntimeException('GEMINI_API_KEY belum dikonfigurasi di server (.env). Silakan tambahkan API key gratis dari Google AI Studio agar fitur analisis foto aktif.');
        }

        $primaryModel = trim((string) config('sehatyuk.gemini.model', 'gemini-3.5-flash-lite'));
        $fallbackModels = (array) config('sehatyuk.gemini.fallback_models', ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash']);
        $modelsToTry = array_values(array_unique(array_filter(array_merge([$primaryModel], $fallbackModels))));

        [$mimeType, $base64Image] = $this->prepareCompressedImage($image);

        $prompt = $this->buildPrompt($mode);
        $response = null;
        $lastStatus = 503;
        $lastErrorDetail = '';

        foreach ($modelsToTry as $model) {
            $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key={$apiKey}";

            try {
                $candidate = Http::timeout(45)->post($endpoint, [
                    'contents' => [
                        [
                            'parts' => [
                                ['text' => $prompt],
                                [
                                    'inline_data' => [
                                        'mime_type' => $mimeType,
                                        'data' => $base64Image,
                                    ],
                                ],
                            ],
                        ],
                    ],
                    'generationConfig' => [
                        'temperature' => 0.2,
                        'responseMimeType' => 'application/json',
                    ],
                ]);
            } catch (\Throwable $e) {
                $safeMessage = preg_replace('/key=[^&\s]+/i', 'key=***', $e->getMessage()) ?? 'Koneksi timeout';
                $lastErrorDetail = $safeMessage;
                Log::warning('Gemini Vision request exception', ['model' => $model, 'error' => $safeMessage]);

                continue;
            }

            $lastStatus = $candidate->status();
            if ($candidate->successful()) {
                $response = $candidate;
                break;
            }

            $apiErr = (string) data_get($candidate->json(), 'error.message', '');
            $lastErrorDetail = $apiErr !== '' ? $apiErr : "HTTP {$lastStatus}";
            Log::warning('Gemini Vision HTTP error', ['model' => $model, 'status' => $lastStatus, 'error' => $lastErrorDetail]);

            if (! in_array($lastStatus, [404, 429, 503], true)) {
                $response = $candidate;
                break;
            }
        }

        if (! $response || ! $response->successful()) {
            $hint = $lastErrorDetail !== '' ? ' ('.$lastErrorDetail.')' : '';
            throw new RuntimeException('Gagal menghubungi layanan analisis foto Gemini [HTTP '.$lastStatus.']'.$hint);
        }

        $parts = (array) data_get($response->json(), 'candidates.0.content.parts', []);
        $rawText = '';
        foreach ($parts as $part) {
            if (empty($part['thought']) && ! empty($part['text'])) {
                $rawText = (string) $part['text'];
                break;
            }
        }
        if ($rawText === '') {
            $rawText = (string) data_get($parts, '0.text', '');
        }

        $parsed = $this->decodeJson($rawText);

        return $this->buildUniformResponse($user, $mode, $waktuMakan, $parsed);
    }

    private function buildPrompt(string $mode): string
    {
        if ($mode === 'nutrition_label') {
            return <<<'PROMPT'
Kamu adalah asisten gizi non-diagnostik SehatYuk Padang (berbasis TKPI Kemenkes RI & Permenkes G4-G1-L5).
Analisis foto LABEL INFORMASI NILAI GIZI (Nutrition Facts) pada kemasan makanan/minuman ini.
Perhatikan "Jumlah sajian per kemasan" (servings per container) jika tertera, lalu hitung total untuk 1 kemasan penuh.
Kembalikan HANYA JSON valid dengan struktur persis berikut:
{
  "detected_items": [
    {
      "nama": "Nama produk / sajian yang terbaca",
      "estimasi_porsi": "Contoh: 1 botol (2 sajian x 250ml)",
      "kalori_kkal": 140,
      "gula_gram": 22.0,
      "protein_gram": 0.0,
      "serat_gram": 0.0
    }
  ],
  "isi_piringku": {
    "karbohidrat_ok": false,
    "protein_ok": false,
    "sayur_ok": false,
    "buah_ok": false,
    "catatan": "Saran singkat edukatif terkait label gula/kalori kemasan ini dalam Bahasa Indonesia."
  },
  "saran_penyesuaian": "Saran praktis dan realistis untuk konsumen di Padang (non-diagnostik)."
}
PROMPT;
        }

        return <<<'PROMPT'
Kamu adalah asisten gizi non-diagnostik SehatYuk Padang (fokus kuliner Indonesia & Kota Padang, berbasis TKPI Kemenkes RI & Pedoman Isi Piringku).
Analisis foto piring makanan atau minuman ini. Kenali setiap komponen makanan/minuman yang terlihat (contoh: nasi putih, rendang, kuah gulai, ayam pop, daun singkong, telur dadar, teh talua, dll.) dan estimasikan nilai gizinya berdasarkan porsi visual yang wajar.
Kembalikan HANYA JSON valid dengan struktur persis berikut:
{
  "detected_items": [
    {
      "nama": "Nama komponen makanan/minuman",
      "estimasi_porsi": "Contoh: 1 centong (~100g) atau 1 potong sedang",
      "kalori_kkal": 175,
      "gula_gram": 0.5,
      "protein_gram": 3.5,
      "serat_gram": 0.5
    }
  ],
  "isi_piringku": {
    "karbohidrat_ok": true,
    "protein_ok": true,
    "sayur_ok": false,
    "buah_ok": false,
    "catatan": "Evaluasi singkat 1 kalimat apakah piring sudah seimbang sesuai Isi Piringku Kemenkes RI."
  },
  "saran_penyesuaian": "Saran praktis 1-2 kalimat cara membuat sajian ini lebih ramah diet/rendah gula (misal kurangi nasi jadi setengah, hindari siraman kuah santan, tambah sayur hijau)."
}
PROMPT;
    }

    /**
     * @return array<string, mixed>
     */
    private function decodeJson(string $rawText): array
    {
        $cleaned = trim($rawText);
        if (Str::startsWith($cleaned, '```')) {
            $cleaned = preg_replace('/^```(?:json)?\s*/i', '', $cleaned) ?? $cleaned;
            $cleaned = preg_replace('/\s*```$/', '', $cleaned) ?? $cleaned;
        }

        $decoded = json_decode($cleaned, true);
        if (! is_array($decoded)) {
            throw new RuntimeException('Format respons analisis foto tidak valid. Pastikan foto makanan/label terlihat jelas.');
        }

        return $decoded;
    }

    /**
     * Build uniform v4.0 response schema for BOTH mode=plate and mode=nutrition_label.
     *
     * @param  array<string, mixed>  $parsed
     * @return array<string, mixed>
     */
    private function buildUniformResponse(User $user, string $mode, ?string $waktuMakan, array $parsed): array
    {
        $gramsPerSdt = (float) config('sehatyuk.grams_per_teaspoon', 4);
        $menus = Menu::aktif()->get();

        $rawItems = is_array($parsed['detected_items'] ?? null) ? $parsed['detected_items'] : [];
        $detectedItems = [];

        foreach ($rawItems as $item) {
            $nama = trim((string) ($item['nama'] ?? 'Makanan Terdeteksi'));
            $matchedMenu = $this->findTkpiMatch($menus, $nama);

            $detectedItems[] = [
                'nama' => $nama,
                'estimasi_porsi' => (string) ($item['estimasi_porsi'] ?? '1 porsi'),
                'kalori_kkal' => max(0, (int) round((float) ($item['kalori_kkal'] ?? 0))),
                'gula_gram' => max(0.0, round((float) ($item['gula_gram'] ?? 0), 1)),
                'protein_gram' => max(0.0, round((float) ($item['protein_gram'] ?? 0), 1)),
                'serat_gram' => max(0.0, round((float) ($item['serat_gram'] ?? 0), 1)),
                'tkpi_matched' => $matchedMenu !== null,
                'sumber_gizi' => $matchedMenu
                    ? ($matchedMenu->sumber_gizi ?? 'TKPI Kemenkes RI')
                    : ($mode === 'nutrition_label'
                        ? 'Label Informasi Nilai Gizi Kemasan & G4-G1-L5 Kemenkes RI'
                        : 'Estimasi Visual + Referensi TKPI Kemenkes RI'),
            ];
        }

        $totalKalori = (int) collect($detectedItems)->sum('kalori_kkal');
        $totalGula = round((float) collect($detectedItems)->sum('gula_gram'), 1);
        $totalProtein = round((float) collect($detectedItems)->sum('protein_gram'), 1);
        $totalSerat = round((float) collect($detectedItems)->sum('serat_gram'), 1);
        $levelGula = Menu::resolveSugarLevel($totalGula);
        $sugarGrade = Menu::resolveSugarGrade($totalGula);

        // Compare against user's live remaining daily calories & sugar
        $todayLog = $this->dailyIntakeService->getOrCreateTodayLog($user);
        $todaySummary = $this->dailyIntakeService->summarize($todayLog);
        $sisaKaloriSekarang = (int) data_get($todaySummary, 'kalori.sisa_kkal', 1800);
        $sisaGulaSekarang = (float) data_get($todaySummary, 'gula.sisa_gram', 25);
        $targetKalori = max(1, (int) data_get($todaySummary, 'kalori.target_kkal', 1900));
        $tujuanDiet = $user->profile?->tujuan_diet ?? 'jaga_bb';

        $sisaKaloriSetelah = $sisaKaloriSekarang - $totalKalori;
        $sisaGulaSetelah = round($sisaGulaSekarang - $totalGula, 1);
        $persenKaloriHarian = round(($totalKalori / $targetKalori) * 100);

        if ($sisaGulaSetelah < 0 || $sisaKaloriSetelah < -150 || ($tujuanDiet === 'turun_bb' && $sugarGrade === 'D')) {
            $fitStatus = 'melebihi_batas';
            $fitLabel = 'Melebihi Batas Hari Ini';
            $fitAlasan = "Sajian ini menyumbang {$totalKalori} kkal ({$persenKaloriHarian}% target harian) dan {$totalGula} g gula (Grade {$sugarGrade}), yang melewati sisa kuota harianmu.";
        } elseif ($sugarGrade === 'C' || $persenKaloriHarian >= 35 || $sisaKaloriSetelah < 200) {
            $fitStatus = 'perlu_penyesuaian';
            $fitLabel = 'Boleh dengan Penyesuaian';
            $fitAlasan = "Sajian ini menyumbang {$totalKalori} kkal ({$persenKaloriHarian}% target harian) dan {$totalGula} g gula (Grade {$sugarGrade}).";
        } else {
            $fitStatus = 'cocok';
            $fitLabel = 'Cocok untuk Target Dietmu';
            $fitAlasan = "Sajian ini selaras dengan sisa kalori dan kuota gula harianmu (Grade {$sugarGrade}, {$totalGula} g gula).";
        }

        $isiPiringkuRaw = is_array($parsed['isi_piringku'] ?? null) ? $parsed['isi_piringku'] : [];

        return [
            'mode' => $mode,
            'waktu_makan' => $waktuMakan,
            'detected_items' => $detectedItems,
            'totals' => [
                'kalori_kkal' => $totalKalori,
                'gula_gram' => $totalGula,
                'gula_sdt' => round($totalGula / $gramsPerSdt, 1),
                'protein_gram' => $totalProtein,
                'serat_gram' => $totalSerat,
                'level_gula' => $levelGula,
                'sugar_grade' => $sugarGrade,
            ],
            'diet_fit' => [
                'status' => $fitStatus,
                'label' => $fitLabel,
                'alasan' => $fitAlasan,
                'saran_penyesuaian' => (string) ($parsed['saran_penyesuaian'] ?? 'Sesuaikan porsi nasi/kuah dan lengkapi dengan sayur hijau serta air putih.'),
                'sisa_kalori_setelah' => $sisaKaloriSetelah,
                'sisa_gula_setelah' => $sisaGulaSetelah,
            ],
            'isi_piringku' => [
                'karbohidrat_ok' => (bool) ($isiPiringkuRaw['karbohidrat_ok'] ?? false),
                'protein_ok' => (bool) ($isiPiringkuRaw['protein_ok'] ?? false),
                'sayur_ok' => (bool) ($isiPiringkuRaw['sayur_ok'] ?? false),
                'buah_ok' => (bool) ($isiPiringkuRaw['buah_ok'] ?? false),
                'catatan' => (string) ($isiPiringkuRaw['catatan'] ?? 'Pastikan piringmu memadukan karbohidrat terukur, lauk protein, dan sayur sesuai Pedoman Isi Piringku Kemenkes RI.'),
            ],
            'disclaimer' => 'Estimasi visual berbasis referensi TKPI Kemenkes RI & Pedoman Isi Piringku (non-diagnostik). Anda dapat menyesuaikan porsi sebelum mencatat ke log harian.',
        ];
    }

    /**
     * Compress and resize large photos to max 1024px JPEG so upload & Vision latency stay fast.
     *
     * @return array{0: string, 1: string}
     */
    private function prepareCompressedImage(UploadedFile $image): array
    {
        $rawBytes = file_get_contents($image->getRealPath());
        $fallbackMime = $image->getMimeType() ?: 'image/jpeg';

        if (! function_exists('imagecreatefromstring') || $rawBytes === false || strlen($rawBytes) < 180000) {
            return [$fallbackMime, base64_encode($rawBytes ?: '')];
        }

        $src = @imagecreatefromstring($rawBytes);
        if (! $src) {
            return [$fallbackMime, base64_encode($rawBytes)];
        }

        $width = imagesx($src);
        $height = imagesy($src);
        $maxSide = 1024;

        if ($width > $maxSide || $height > $maxSide) {
            $ratio = min($maxSide / max(1, $width), $maxSide / max(1, $height));
            $newW = max(1, (int) round($width * $ratio));
            $newH = max(1, (int) round($height * $ratio));
            $dst = imagecreatetruecolor($newW, $newH);
            imagecopyresampled($dst, $src, 0, 0, 0, 0, $newW, $newH, $width, $height);
            imagedestroy($src);
            $src = $dst;
        }

        ob_start();
        imagejpeg($src, null, 82);
        $jpegBytes = ob_get_clean();
        imagedestroy($src);

        if (! is_string($jpegBytes) || $jpegBytes === '') {
            return [$fallbackMime, base64_encode($rawBytes)];
        }

        return ['image/jpeg', base64_encode($jpegBytes)];
    }

    /**
     * @param  Collection<int, Menu>  $menus
     */
    private function findTkpiMatch(Collection $menus, string $detectedName): ?Menu
    {
        $needle = Str::lower($detectedName);
        if (Str::length($needle) < 3) {
            return null;
        }

        return $menus->first(function (Menu $menu) use ($needle): bool {
            $haystack = Str::lower($menu->nama_menu);

            return Str::contains($haystack, $needle) || Str::contains($needle, $haystack);
        });
    }
}
