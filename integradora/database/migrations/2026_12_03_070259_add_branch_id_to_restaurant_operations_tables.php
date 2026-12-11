
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;


return new class extends Migration
{
    public function up(): void
    {
        /*
         * 1. Agregar branch_id a los horarios.
         */
        Schema::table('restaurant_opening_hours', function (Blueprint $table) {
            $table->foreignUuid('branch_id')
                ->nullable()
                ->constrained('restaurant_branches')
                ->cascadeOnDelete();
        });

        /*
         * 2. Agregar branch_id a las zonas.
         */
        Schema::table('restaurant_delivery_zones', function (Blueprint $table) {
            $table->foreignUuid('branch_id')
                ->nullable()
                ->constrained('restaurant_branches')
                ->cascadeOnDelete();

            $table->index(['branch_id', 'is_active']);
        });

        /*
         * 3. Migrar los horarios existentes.
         * Se utiliza la sucursal más antigua de cada restaurante,
         * que corresponde a la sucursal principal creada anteriormente.
         */
        DB::table('restaurant_opening_hours')
            ->select('restaurant_id')
            ->distinct()
            ->orderBy('restaurant_id')
            ->get()
            ->each(function ($row) {
                $branch = DB::table('restaurant_branches')
                    ->where('restaurant_id', $row->restaurant_id)
                    ->orderBy('created_at')
                    ->orderBy('id')
                    ->first();

                if (!$branch) {
                    throw new \RuntimeException(
                        "No existe una sucursal para el restaurante {$row->restaurant_id}."
                    );
                }

                DB::table('restaurant_opening_hours')
                    ->where('restaurant_id', $row->restaurant_id)
                    ->update(['branch_id' => $branch->id]);
            });

        /*
         * 4. Migrar las zonas existentes.
         */
        DB::table('restaurant_delivery_zones')
            ->select('restaurant_id')
            ->distinct()
            ->orderBy('restaurant_id')
            ->get()
            ->each(function ($row) {
                $branch = DB::table('restaurant_branches')
                    ->where('restaurant_id', $row->restaurant_id)
                    ->orderBy('created_at')
                    ->orderBy('id')
                    ->first();

                if (!$branch) {
                    throw new \RuntimeException(
                        "No existe una sucursal para el restaurante {$row->restaurant_id}."
                    );
                }

                DB::table('restaurant_delivery_zones')
                    ->where('restaurant_id', $row->restaurant_id)
                    ->update(['branch_id' => $branch->id]);
            });

        /*
         * 5. Verificar que ningún registro haya quedado sin sucursal.
         */
        $missingHours = DB::table('restaurant_opening_hours')
            ->whereNull('branch_id')
            ->exists();

        $missingZones = DB::table('restaurant_delivery_zones')
            ->whereNull('branch_id')
            ->exists();

        if ($missingHours || $missingZones) {
            throw new \RuntimeException(
                'Hay horarios o zonas de entrega sin una sucursal asignada.'
            );
        }

        /*
         * 6. Cada sucursal debe tener como máximo
         * un registro por día de la semana.
         */
        Schema::table('restaurant_opening_hours', function (Blueprint $table) {
            $table->dropUnique(
                'restaurant_opening_hours_restaurant_id_day_of_week_unique'
            );

            $table->unique(
                ['branch_id', 'day_of_week'],
                'opening_hours_branch_day_unique'
            );

            $table->uuid('branch_id')->nullable(false)->change();
        });

        Schema::table('restaurant_delivery_zones', function (Blueprint $table) {
            $table->uuid('branch_id')->nullable(false)->change();
        });
    }

    public function down(): void
    {
        /*
         * Restaurar la restricción anterior de horarios.
         * Esto solo será posible si no se han creado horarios
         * adicionales para otras sucursales.
         */
        Schema::table('restaurant_opening_hours', function (Blueprint $table) {
            $table->dropUnique('opening_hours_branch_day_unique');

            $table->unique(
                ['restaurant_id', 'day_of_week'],
                'restaurant_opening_hours_restaurant_id_day_of_week_unique'
            );

            $table->dropForeign(['branch_id']);
            $table->dropColumn('branch_id');
        });

        Schema::table('restaurant_delivery_zones', function (Blueprint $table) {
            $table->dropIndex(['branch_id', 'is_active']);
            $table->dropForeign(['branch_id']);
            $table->dropColumn('branch_id');
        });
    }
};
