<?php

namespace App\Services;

use App\Models\RestaurantBranch;
use App\Exceptions\DeliveryLocationNotCoveredException;
use App\Exceptions\DeliveryQuoteUnavailableException;
use App\Exceptions\DeliveryBranchClosedException;
use Carbon\CarbonImmutable;

class DeliveryQuoteService
{
    public function __construct(
        protected DeliveryZoneCoverageService $coverageService,
        protected MapboxDirectionsService $directionsService
    ) {}

    /**
     * Calcula una cotización de entrega para una sucursal.
     */
    public function calculate(
        RestaurantBranch $branch,
        float $destinationLongitude,
        float $destinationLatitude
    ): array {
        // 1. Comprobar que la sucursal tenga coordenadas.
        if (
            $branch->latitude === null ||
            $branch->longitude === null
        ) {
            throw new DeliveryQuoteUnavailableException(
                'La sucursal no tiene una ubicación configurada.'
            );
        }

        // 2. Obtener las zonas activas de la sucursal.
        $zones = $branch->deliveryZones()
            ->where('is_active', true)
            ->get();

        if ($zones->isEmpty()) {
            throw new DeliveryLocationNotCoveredException(
                'La sucursal no tiene zonas de entrega activas.'
            );
        }

        // 3. Comprobar si el cliente está dentro de alguna zona.
        $covered = $zones->contains(function ($zone) use (
            $destinationLongitude,
            $destinationLatitude
        ) {
            return $this->coverageService->contains(
                $zone->area,
                $destinationLongitude,
                $destinationLatitude
            );
        });

        if (!$covered) {
            throw new DeliveryLocationNotCoveredException(
                'La ubicación del cliente está fuera de las zonas de entrega.'
            );
        }

        // 4. Calcular la distancia real por carretera.
        try {
            $route = $this->directionsService->getDrivingRoute(
                (float) $branch->longitude,
                (float) $branch->latitude,
                $destinationLongitude,
                $destinationLatitude
            );
        } catch (\Throwable $exception) {
            throw new DeliveryQuoteUnavailableException(
                'No fue posible calcular la ruta de entrega.',
                previous: $exception
            );
        }

        // 5. Buscar la tarifa correspondiente usando distancia exacta.
        $tier = $branch->deliveryRateTiers()
            ->where('is_active', true)
            ->where(
                'min_distance_km',
                '<=',
                $route['distance_km_exact']
            )
            ->where(function ($query) use ($route) {
                $query->whereNull('max_distance_km')
                    ->orWhere(
                        'max_distance_km',
                        '>',
                        $route['distance_km_exact']
                    );
            })
            ->orderBy('min_distance_km', 'desc')
            ->first();

        if (!$tier) {
            throw new DeliveryQuoteUnavailableException(
                'No existe una tarifa configurada para esta distancia.'
            );
        }

        // 6. Devolver la cotización.
        return [
            'branch_id' => $branch->id,
            'covered' => true,
            'distance_km' => $route['distance_km'],
            'duration_minutes' => $route['duration_minutes'],
            'delivery_fee' => (float) $tier->delivery_fee,
            'currency' => $branch->restaurant->currency ?? 'MXN',
            'distance_meters' => $route['distance_meters'],
            'rate_tier' => [
                'id' => $tier->id,
                'min_distance_km' => $tier->min_distance_km,
                'max_distance_km' => $tier->max_distance_km,
            ],
        ];
    }


        public function calculateForRestaurant(
        string $restaurantId,
        float $destinationLongitude,
        float $destinationLatitude
    ): array {
        $branches = RestaurantBranch::query()
            ->with('restaurant')
            ->where('restaurant_id', $restaurantId)
            ->where('status', 'active')
            ->get();

        if ($branches->isEmpty()) {
            throw new DeliveryQuoteUnavailableException(
                'El restaurante no tiene sucursales activas.'
            );
        }

        $quotes = [];
        $hasCoveredBranch = false;
        $hasClosedBranch = false;
        $hasUnavailableBranch = false;

        foreach ($branches as $branch) {

            // 1. Comprobar cobertura antes de consultar Mapbox.
            if (!$this->branchCoversLocation(
                $branch,
                $destinationLongitude,
                $destinationLatitude
            )) {
                continue;
            }

            $hasCoveredBranch = true;

            // 2. Comprobar si la sucursal está abierta.
            if (!$this->isBranchOpenNow($branch)) {
                $hasClosedBranch = true;
                continue;
            }

            // 3. Calcular la cotización.
            try {
                $quote = $this->calculate(
                    $branch,
                    $destinationLongitude,
                    $destinationLatitude
                );

                $quotes[] = $quote;

            } catch (DeliveryLocationNotCoveredException $exception) {
                continue;

            } catch (DeliveryQuoteUnavailableException $exception) {
                $hasUnavailableBranch = true;
                continue;
            }
        }

        // 4. Seleccionar la sucursal con la ruta más corta.
        if (!empty($quotes)) {
            usort($quotes, function ($a, $b) {
                return $a['distance_meters']
                    <=> $b['distance_meters'];
            });

            $selectedQuote = $quotes[0];

            $selectedQuote['selection'] = [
                'mode' => 'automatic',
                'available_branches' => count($quotes),
            ];

            return $selectedQuote;
        }

        if ($hasUnavailableBranch) {
            throw new DeliveryQuoteUnavailableException(
                'No fue posible obtener una cotización de las sucursales disponibles.'
            );
        }

        if ($hasCoveredBranch && $hasClosedBranch) {
            throw new DeliveryBranchClosedException(
                'Las sucursales que cubren tu ubicación están cerradas en este momento.'
            );
        }

        throw new DeliveryLocationNotCoveredException(
            'Ninguna sucursal del restaurante puede entregar en esta ubicación.'
        );
    }

                private function isBranchOpenNow(
            RestaurantBranch $branch
            ): bool {
                $timezone = $branch->restaurant->timezone
                    ?: config('app.timezone');

                try {
                    $now = CarbonImmutable::now($timezone);
                } catch (\Throwable $exception) {
                    throw new DeliveryQuoteUnavailableException(
                        'La zona horaria del restaurante no es válida.',
                        previous: $exception
                    );
                }

                $dayOfWeek = $now->dayOfWeek;

                $schedule = $branch->openingHours()
                    ->where('day_of_week', $dayOfWeek)
                    ->first();

                // Si no existe horario configurado, no está disponible.
                if (!$schedule) {
                    return false;
                }

                if (
                    $schedule->is_closed ||
                    !$schedule->opens_at ||
                    !$schedule->closes_at
                ) {
                    return false;
                }

                $currentTime = $now->format('H:i');
                $openingTime = substr((string) $schedule->opens_at, 0, 5);
                $closingTime = substr((string) $schedule->closes_at, 0, 5);

                return $currentTime >= $openingTime
                    && $currentTime < $closingTime;
            }
            private function branchCoversLocation(
        RestaurantBranch $branch,
        float $longitude,
        float $latitude
        ): bool {
            $zones = $branch->deliveryZones()
                ->where('is_active', true)
                ->get();

            return $zones->contains(function ($zone) use (
                $longitude,
                $latitude
            ) {
                return $this->coverageService->contains(
                    $zone->area,
                    $longitude,
                    $latitude
                );
            });
        }


        
}
