<?php

namespace App\Console\Commands;

use App\Services\MapboxDirectionsService;
use Illuminate\Console\Command;
use Throwable;

class TestMapboxDirections extends Command
{
    protected $signature = 'mapbox:test';

    protected $description = 'Prueba el servicio de Mapbox Directions';

    public function handle(MapboxDirectionsService $mapbox): int
    {
        try {
            // Coordenadas de ejemplo:
            // Plaza de Armas de Zacatecas como origen.
            // Cerro de la Bufa como destino.

            $route = $mapbox->getDrivingRoute(
                -102.5736,
                22.7742,
                -102.5635,
                22.7769
            );

            $this->info('Ruta calculada correctamente.');

            $this->table(
                ['Dato', 'Resultado'],
                [
                    ['Distancia', $route['distance_km'] . ' km'],
                    ['Duración', $route['duration_minutes'] . ' minutos'],
                ]
            );

            return self::SUCCESS;

        } catch (Throwable $e) {
            $this->error($e->getMessage());

            return self::FAILURE;
        }
    }
}
