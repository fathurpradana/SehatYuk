<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('menus', function (Blueprint $table) {
            $table->string('sumber_gizi', 160)->default('TKPI Kemenkes RI')->after('cara_buat');
            $table->boolean('is_padang_local')->default(false)->after('sumber_gizi');
        });
    }

    public function down(): void
    {
        Schema::table('menus', function (Blueprint $table) {
            $table->dropColumn(['sumber_gizi', 'is_padang_local']);
        });
    }
};
