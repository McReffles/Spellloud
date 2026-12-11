<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use RuntimeException;

class MapboxDirectionsService
{
    /**
     * Calcula la distancia y duración de una ruta en automóvil.
     *
     * Las coordenadas deben recibirse en formato:
     * [longitud, latitud]
     */
    public function getDrivingRoute(
        float $originLongitude,
        float $originLatitude,
        float $destinationLongitude,
        float $destinationLatitude
    ): array {
        $token = config('services.mapbox.access_token');

        if (!$token) {
            throw new RuntimeException(
                'No se ha configurado MAPBOX_ACCESS_TOKEN.'
            );
        }

        $coordinates = implode(';', [
            "{$originLongitude},{$originLatitude}",
            "{$destinationLongitude},{$destinationLatitude}",
        ]);

        $response = Http::timeout(15)->get(
            "https://api.mapbox.com/directions/v5/mapbox/driving/{$coordinates}",
            [
                'access_token' => $token,
                'overview' => 'false',
                'alternatives' => 'false',
                'steps' => 'false',
            ]
        );

        if (!$response->successful()) {
            throw new RuntimeException(
                'Error al consultar Mapbox Directions: ' .
                $response->body()
            );
        }

        $data = $response->json();

        if (
            ($data['code'] ?? null) !== 'Ok' ||
            empty($data['routes'][0]['distance'])
        ) {
            throw new RuntimeException(
                'Mapbox no encontró una ruta entre las ubicaciones indicadas.'
            );
        }

        $route = $data['routes'][0];

       return [
        'distance_meters' => $route['distance'],

        // Valor exacto para cálculos internos.
        'distance_km_exact' => $route['distance'] / 1000,

        // Valor redondeado para mostrar al usuario.
        'distance_km' => round($route['distance'] / 1000, 2),

        'duration_seconds' => $route['duration'],
        'duration_minutes' => round($route['duration'] / 60, 1),
    ];
    }
}
