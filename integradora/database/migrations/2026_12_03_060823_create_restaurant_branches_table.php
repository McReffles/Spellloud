<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('restaurant_branches', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('restaurant_id')
                ->constrained('restaurants')
                ->cascadeOnDelete();

            $table->string('name');
            $table->string('address')->nullable();
            $table->string('phone', 30)->nullable();
            $table->string('email')->nullable();

            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();

            $table->string('status', 20)->default('active');

            $table->timestampsTz();

            $table->index(['restaurant_id', 'status']);
        });

        // Crear una sucursal principal para cada restaurante existente.
        $restaurants = DB::table('restaurants')
            ->select('id', 'latitude', 'longitude')
            ->whereNull('deleted_at')
            ->get();

        foreach ($restaurants as $restaurant) {
            DB::table('restaurant_branches')->insert([
                'id' => (string) Str::uuid(),
                'restaurant_id' => $restaurant->id,
                'name' => 'Sucursal principal',
                'latitude' => $restaurant->latitude,
                'longitude' => $restaurant->longitude,
                'status' => 'active',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('restaurant_branches');
    }
};
