<?php

namespace App\Services;

class DeliveryZoneCoverageService
{
    /**
     * Comprueba si un punto está dentro de una geometría GeoJSON.
     *
     * Las coordenadas GeoJSON utilizan [longitud, latitud].
     */
    public function contains(
        ?array $geoJson,    
        float $longitude,
        float $latitude
    ): bool {
        if (!$geoJson) {
            return false;
        }

        $geometries = $this->extractGeometries($geoJson);

        foreach ($geometries as $geometry) {
            if ($this->geometryContains(
                $geometry,
                $longitude,
                $latitude
            )) {
                return true;
            }
        }

        return false;
    }

    /**
     * Extrae geometrías de FeatureCollection, Feature o Geometry.
     */
    private function extractGeometries(array $geoJson): array
    {
        $type = $geoJson['type'] ?? null;

        if ($type === 'FeatureCollection') {
            $geometries = [];

            foreach ($geoJson['features'] ?? [] as $feature) {
                if (!empty($feature['geometry'])) {
                    $geometries[] = $feature['geometry'];
                }
            }

            return $geometries;
        }

        if ($type === 'Feature') {
            return !empty($geoJson['geometry'])
                ? [$geoJson['geometry']]
                : [];
        }

        return in_array($type, ['Polygon', 'MultiPolygon'], true)
            ? [$geoJson]
            : [];
    }

    /**
     * Comprueba Polygon o MultiPolygon.
     */
    private function geometryContains(
        array $geometry,
        float $longitude,
        float $latitude
    ): bool {
        $type = $geometry['type'] ?? null;
        $coordinates = $geometry['coordinates'] ?? [];

        if ($type === 'Polygon') {
            return $this->polygonContains(
                $coordinates,
                $longitude,
                $latitude
            );
        }

        if ($type === 'MultiPolygon') {
            foreach ($coordinates as $polygon) {
                if ($this->polygonContains(
                    $polygon,
                    $longitude,
                    $latitude
                )) {
                    return true;
                }
            }
        }

        return false;
    }

    /**
     * El primer anillo es el exterior.
     * Los anillos siguientes representan agujeros.
     */
    private function polygonContains(
        array $rings,
        float $longitude,
        float $latitude
    ): bool {
        if (empty($rings[0])) {
            return false;
        }

        if (!$this->ringContains(
            $rings[0],
            $longitude,
            $latitude
        )) {
            return false;
        }

        foreach (array_slice($rings, 1) as $hole) {
            if ($this->ringContains(
                $hole,
                $longitude,
                $latitude
            )) {
                return false;
            }
        }

        return true;
    }

    /**
     * Algoritmo ray casting.
     * Los puntos sobre el borde se consideran dentro.
     */
    private function ringContains(
        array $ring,
        float $longitude,
        float $latitude
    ): bool {
        $count = count($ring);

        if ($count < 3) {
            return false;
        }

        $inside = false;
        $j = $count - 1;
        $epsilon = 0.0000000001;

        for ($i = 0; $i < $count; $i++) {
            $xi = (float) $ring[$i][0];
            $yi = (float) $ring[$i][1];

            $xj = (float) $ring[$j][0];
            $yj = (float) $ring[$j][1];

            // Comprobar si el punto está sobre el segmento.
            $cross = ($longitude - $xi) * ($yj - $yi)
                - ($latitude - $yi) * ($xj - $xi);

            if (
                abs($cross) < $epsilon
                && $longitude >= min($xi, $xj) - $epsilon
                && $longitude <= max($xi, $xj) + $epsilon
                && $latitude >= min($yi, $yj) - $epsilon
                && $latitude <= max($yi, $yj) + $epsilon
            ) {
                return true;
            }

            $intersects = (
                ($yi > $latitude) !== ($yj > $latitude)
            ) && (
                $longitude < (
                    ($xj - $xi) * ($latitude - $yi)
                    / (($yj - $yi) ?: $epsilon)
                ) + $xi
            );

            if ($intersects) {
                $inside = !$inside;
            }

            $j = $i;
        }

        return $inside;
    }
}
