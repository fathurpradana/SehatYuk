<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('user_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->decimal('tinggi_badan_cm', 5, 1)->default(165.0);
            $table->decimal('berat_badan_kg', 5, 1)->default(62.0);
            $table->decimal('target_berat_kg', 5, 1)->default(58.0);
            $table->unsignedTinyInteger('usia')->default(22);
            $table->enum('jenis_kelamin', ['pria', 'wanita'])->default('pria');
            $table->enum('level_aktivitas', ['ringan', 'sedang', 'aktif'])->default('sedang');
            $table->enum('tujuan_diet', ['turun_bb', 'jaga_bb', 'naik_bb'])->default('jaga_bb');
            $table->unsignedInteger('target_kalori')->default(1900);
            $table->unsignedInteger('batas_gula_gram')->default(36);
            $table->unsignedInteger('target_air_ml')->default(2200);
            $table->decimal('target_tidur_jam', 4, 2)->default(7.50);
            $table->unsignedInteger('budget_harian_default')->nullable()->default(35000);
            $table->json('alat_masak');
            $table->timestamps();
        });

        Schema::create('daily_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('tanggal');
            $table->decimal('berat_badan_hari_ini', 5, 1)->nullable();
            $table->unsignedInteger('air_ml')->default(0);
            $table->decimal('durasi_tidur', 4, 2)->default(0);
            $table->unsignedInteger('aktivitas_menit')->default(0);
            $table->unsignedInteger('target_kalori_harian')->default(1900);
            $table->unsignedInteger('batas_gula_harian')->default(36);
            $table->unsignedInteger('budget_awal')->nullable();
            $table->json('bahan_tersedia')->nullable();
            $table->timestamps();

            $table->unique(['user_id', 'tanggal']);
        });

        Schema::create('menus', function (Blueprint $table) {
            $table->id();
            $table->string('nama_menu');
            $table->enum('jenis', ['makanan', 'minuman'])->default('makanan')->index();
            $table->enum('kategori_penyajian', ['masak', 'beli_sehat'])->default('masak')->index();
            $table->json('cocok_diet');
            $table->unsignedInteger('kalori_kkal')->default(0);
            $table->decimal('gula_gram', 5, 1)->default(0);
            $table->decimal('protein_gram', 5, 1)->default(0);
            $table->decimal('serat_gram', 5, 1)->nullable()->default(0);
            $table->enum('level_gula', ['rendah', 'sedang', 'tinggi'])->default('rendah')->index();
            $table->unsignedInteger('estimasi_harga')->default(0);
            $table->json('alat_masak');
            $table->json('bahan_utama');
            $table->string('tag')->nullable();
            $table->text('deskripsi');
            $table->text('cara_buat')->nullable();
            $table->enum('status', ['aktif', 'nonaktif'])->default('aktif')->index();
            $table->timestamps();
        });

        Schema::create('food_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('daily_log_id')->constrained('daily_logs')->cascadeOnDelete();
            $table->foreignId('menu_id')->nullable()->constrained('menus')->nullOnDelete();
            $table->string('nama_makanan')->nullable();
            $table->enum('waktu_makan', ['pagi', 'siang', 'malam', 'minuman_camilan'])->default('siang');
            $table->decimal('porsi', 4, 2)->default(1.00);
            $table->unsignedInteger('kalori_aktual')->default(0);
            $table->decimal('gula_aktual_gram', 5, 1)->default(0);
            $table->unsignedInteger('harga_aktual')->default(0);
            $table->timestamps();
        });

        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->string('judul');
            $table->string('kategori')->index();
            $table->text('isi_konten');
            $table->string('sumber');
            $table->string('url_sumber');
            $table->enum('status', ['terbit', 'arsip'])->default('terbit')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('articles');
        Schema::dropIfExists('food_logs');
        Schema::dropIfExists('menus');
        Schema::dropIfExists('daily_logs');
        Schema::dropIfExists('user_profiles');
    }
};
