<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('order_id')->constrained()->restrictOnDelete();
            $table->string('method', 20); // cash, online
            $table->string('status', 30)->default('pending');
            $table->decimal('amount', 12, 2);
            $table->char('currency', 3)->default('MXN');
            $table->string('provider', 60)->nullable();
            $table->string('provider_reference')->nullable();
            $table->timestampTz('paid_at')->nullable();
            $table->jsonb('provider_metadata')->nullable();
            $table->timestampsTz();
            $table->index(['order_id', 'status']);
        });

        Schema::create('payment_transactions', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('payment_id')->constrained()->cascadeOnDelete();
            $table->string('transaction_type', 30);
            $table->string('status', 30);
            $table->string('provider_transaction_id')->nullable()->index();
            $table->decimal('amount', 12, 2);
            $table->jsonb('response_payload')->nullable();
            $table->timestampTz('processed_at')->nullable();
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_transactions');
        Schema::dropIfExists('payments');
    }
};
