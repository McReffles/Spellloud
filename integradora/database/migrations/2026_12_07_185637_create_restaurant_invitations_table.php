<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('restaurant_invitations', function (Blueprint $table) {
            $table->uuid('id')->primary();

            $table->foreignUuid('restaurant_id')
                ->constrained('restaurants')
                ->cascadeOnDelete();

            $table->string('email')->index();

            // owner no se podrá asignar mediante invitaciones.
            $table->string('role', 30);

            $table->foreignUuid('invited_by')
                ->nullable()
                ->constrained('users')
                ->nullOnDelete();

            // Solo almacenamos el hash del token original.
            $table->string('token_hash', 64)->unique();

            $table->timestampTz('expires_at');

            $table->timestampTz('accepted_at')->nullable();

            $table->timestampTz('revoked_at')->nullable();

            $table->timestampsTz();

            $table->index(
                ['restaurant_id', 'email'],
                'restaurant_invitations_restaurant_email_index'
            );

            $table->index(
                ['restaurant_id', 'accepted_at', 'revoked_at'],
                'restaurant_invitations_status_index'
            );

            $table->index('expires_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('restaurant_invitations');
    }
};
