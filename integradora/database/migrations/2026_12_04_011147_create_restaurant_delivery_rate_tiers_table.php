<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('restaurant_delivery_rate_tiers', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('restaurant_id')
                ->constrained('restaurants')
                ->cascadeOnDelete();

            $table->foreignUuid('branch_id')
                ->constrained('restaurant_branches')
                ->cascadeOnDelete();

            $table->decimal('min_distance_km', 8, 2)->default(0);
            $table->decimal('max_distance_km', 8, 2)->nullable();

            $table->decimal('delivery_fee', 10, 2);

            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);

            $table->timestamps();

            $table->index([
                'branch_id',
                'is_active',
                'sort_order',
            ], 'delivery_rate_tiers_branch_active_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('restaurant_delivery_rate_tiers');
    }
};
