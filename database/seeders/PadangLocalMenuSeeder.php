<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class PadangLocalMenuSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(MenuCatalogSeeder::class);
    }
}
