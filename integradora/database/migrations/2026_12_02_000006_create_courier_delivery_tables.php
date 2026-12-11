<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('couriers', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('user_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('status', 30)->default('inactive')->index();
            $table->string('vehicle_type', 40)->nullable();
            $table->string('vehicle_description')->nullable();
            $table->string('license_reference')->nullable();
            $table->timestampsTz();
        });

        Schema::create('deliveries', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('order_id')->unique()->constrained()->restrictOnDelete();
            $table->string('status', 30)->default('pending')->index();
            $table->decimal('delivery_fee', 12, 2)->default(0);
            $table->timestampTz('assigned_at')->nullable();
            $table->timestampTz('picked_up_at')->nullable();
            $table->timestampTz('delivered_at')->nullable();
            $table->text('delivery_notes')->nullable();
            $table->timestampsTz();
        });

        Schema::create('delivery_assignments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('delivery_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('courier_id')->constrained()->restrictOnDelete();
            $table->foreignUuid('assigned_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('status', 30)->default('assigned');
            $table->timestampTz('assigned_at')->useCurrent();
            $table->timestampTz('accepted_at')->nullable();
            $table->timestampTz('completed_at')->nullable();
            $table->timestampsTz();
            $table->index(['courier_id', 'status']);
            $table->index(['delivery_id', 'assigned_at']);
        });

        Schema::create('delivery_status_history', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('delivery_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('changed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->string('from_status', 30)->nullable();
            $table->string('to_status', 30);
            $table->text('notes')->nullable();
            $table->timestampTz('created_at')->useCurrent();
            $table->index(['delivery_id', 'created_at']);
        });

        Schema::create('courier_locations', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('courier_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('delivery_id')->nullable()->constrained()->nullOnDelete();
            $table->decimal('latitude', 10, 7);
            $table->decimal('longitude', 10, 7);
            $table->timestampTz('recorded_at')->useCurrent();
            $table->index(['courier_id', 'recorded_at']);
            $table->index(['delivery_id', 'recorded_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('courier_locations');
        Schema::dropIfExists('delivery_status_history');
        Schema::dropIfExists('delivery_assignments');
        Schema::dropIfExists('deliveries');
        Schema::dropIfExists('couriers');
    }
};
