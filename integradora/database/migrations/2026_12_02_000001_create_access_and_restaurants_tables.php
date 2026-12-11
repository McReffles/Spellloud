<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique(); // super_admin, customer, courier
            $table->string('description')->nullable();
            $table->timestampsTz();
        });

        Schema::create('user_roles', function (Blueprint $table) {
            $table->foreignUuid('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('role_id')->constrained()->cascadeOnDelete();
            $table->primary(['user_id', 'role_id']);
            $table->timestampsTz();
        });

        Schema::create('restaurants', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('created_by')->constrained('users')->restrictOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->string('phone', 40)->nullable();
            $table->string('email')->nullable();
            $table->string('status', 30)->default('draft')->index();
            $table->string('timezone', 64)->default('America/Mexico_City');
            $table->char('currency', 3)->default('MXN');
            $table->timestampsTz();
            $table->softDeletesTz();
        });

        Schema::create('restaurant_members', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('restaurant_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('user_id')->constrained()->cascadeOnDelete();
            $table->string('role', 30); // owner, manager, staff
            $table->string('status', 30)->default('active');
            $table->timestampTz('joined_at')->nullable();
            $table->timestampsTz();
            $table->unique(['restaurant_id', 'user_id']);
            $table->index(['user_id', 'status']);
        });

        Schema::create('restaurant_settings', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('restaurant_id')->unique()->constrained()->cascadeOnDelete();
            $table->jsonb('settings')->default('{}');
            $table->timestampsTz();
        });

        Schema::create('restaurant_domains', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('restaurant_id')->constrained()->cascadeOnDelete();
            $table->string('hostname')->unique();
            $table->string('type', 30); // platform_subdomain, custom
            $table->string('verification_status', 30)->default('pending');
            $table->timestampTz('verified_at')->nullable();
            $table->boolean('is_primary')->default(false);
            $table->timestampsTz();
            $table->index(['restaurant_id', 'is_primary']);
        });

        Schema::create('restaurant_themes', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('restaurant_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('theme')->default('default');
            $table->jsonb('configuration')->default('{}');
            $table->text('custom_css')->nullable();
            $table->timestampsTz();
        });

        Schema::create('restaurant_opening_hours', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('restaurant_id')->constrained()->cascadeOnDelete();
            $table->unsignedTinyInteger('day_of_week'); // 0 Sunday ... 6 Saturday
            $table->time('opens_at')->nullable();
            $table->time('closes_at')->nullable();
            $table->boolean('is_closed')->default(false);
            $table->timestampsTz();
            $table->unique(['restaurant_id', 'day_of_week']);
        });

        Schema::create('restaurant_delivery_zones', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('restaurant_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->jsonb('area')->nullable(); // e.g. polygon/coverage definition
            $table->decimal('delivery_fee', 12, 2)->default(0);
            $table->decimal('minimum_order', 12, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestampsTz();
            $table->index(['restaurant_id', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('restaurant_delivery_zones');
        Schema::dropIfExists('restaurant_opening_hours');
        Schema::dropIfExists('restaurant_themes');
        Schema::dropIfExists('restaurant_domains');
        Schema::dropIfExists('restaurant_settings');
        Schema::dropIfExists('restaurant_members');
        Schema::dropIfExists('restaurants');
        Schema::dropIfExists('user_roles');
        Schema::dropIfExists('roles');
    }
};
