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
            $table->unsignedInteger('target_air_ml')->default(2000);
            $table->decimal('target_tidur_jam', 4, 2)->default(7.50);
            $table->unsignedInteger('budget_harian_default')->default(25000);
            $table->json('alat_masak');
            $table->timestamps();
        });

        Schema::create('daily_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('tanggal');
            $table->unsignedInteger('air_ml')->default(0);
            $table->decimal('durasi_tidur', 4, 2)->default(0);
            $table->unsignedInteger('aktivitas_menit')->default(0);
            $table->unsignedInteger('budget_awal')->default(0);
            $table->json('bahan_tersedia');
            $table->timestamps();

            $table->unique(['user_id', 'tanggal']);
        });

        Schema::create('menus', function (Blueprint $table) {
            $table->id();
            $table->string('nama_menu');
            $table->enum('kategori', ['masak', 'warteg'])->index();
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
            $table->enum('waktu_makan', ['pagi', 'siang', 'malam', 'camilan'])->default('siang');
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
