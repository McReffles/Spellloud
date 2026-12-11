
import { useEffect, useRef, useState } from 'react';
import type {
    Feature,
    FeatureCollection,
    Polygon,
} from 'geojson';
import type {
    Map as MapboxMap,
    Marker as MapboxMarker,
} from 'mapbox-gl';

import 'mapbox-gl/dist/mapbox-gl.css';
import '@mapbox/mapbox-gl-draw/dist/mapbox-gl-draw.css';

interface RestaurantCoordinates {
    latitude: number;
    longitude: number;
}

interface DeliveryZoneMapProps {
    center?: [number, number];
    zoom?: number;
    initialLocation?: RestaurantCoordinates | null;
    initialZones?: Feature<Polygon>[];
    onLocationChange?: (location: RestaurantCoordinates) => void;
    onZonesChange?: (zones: Feature<Polygon>[]) => void;
    enableZoneDrawing?: boolean;
}

export default function DeliveryZoneMap({
    center = [-99.1332, 19.4326],
    zoom = 11,
    initialLocation = null,
    initialZones = [],
    onLocationChange,
    onZonesChange,
    enableZoneDrawing = true,
}: DeliveryZoneMapProps) {
    const mapContainer = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<MapboxMap | null>(null);
    const markerRef = useRef<MapboxMarker | null>(null);

    const onLocationChangeRef = useRef(onLocationChange);
    const onZonesChangeRef = useRef(onZonesChange);

    const placingLocationRef = useRef(false);

    const [error, setError] = useState<string | null>(null);
    const [placingLocation, setPlacingLocation] = useState(false);

    useEffect(() => {
        onLocationChangeRef.current = onLocationChange;
        onZonesChangeRef.current = onZonesChange;
    }, [onLocationChange, onZonesChange]);

    useEffect(() => {
        let cancelled = false;

        async function initializeMap() {
            try {
                const accessToken =
                    import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;

                if (!accessToken) {
                    setError('No se encontró el token de Mapbox.');
                    return;
                }

                const container = mapContainer.current;

                if (!container) return;

                const mapboxgl = await import('mapbox-gl');

                const MapboxDrawModule = enableZoneDrawing
                    ? await import('@mapbox/mapbox-gl-draw')
                    : null;

                if (cancelled || !mapContainer.current) return;

                mapboxgl.default.accessToken = accessToken;

                const map = new mapboxgl.default.Map({
                    container,
                    style: 'mapbox://styles/mapbox/streets-v12',
                    center: initialLocation
                        ? [
                              initialLocation.longitude,
                              initialLocation.latitude,
                          ]
                        : center,
                    zoom,
                });

                mapInstance.current = map;

                map.addControl(
                    new mapboxgl.default.NavigationControl(),
                    'top-right',
                );

                // --------------------------------------------------
                // HERRAMIENTAS DE DIBUJO
                // --------------------------------------------------

                if (MapboxDrawModule) {
                    const draw = new MapboxDrawModule.default({
                        displayControlsDefault: false,
                        controls: {
                            polygon: true,
                            trash: true,
                        },
                        defaultMode: 'simple_select',
                    });

                    map.addControl(draw, 'top-left');

                    const updateZones = () => {
                        const collection = draw.getAll();

                        const polygons = collection.features.filter(
                            (feature): feature is Feature<Polygon> =>
                                feature.geometry?.type === 'Polygon',
                        );

                        onZonesChangeRef.current?.(polygons);
                    };

                    map.on('draw.create', updateZones);
                    map.on('draw.update', updateZones);
                    map.on('draw.delete', updateZones);

                    // Recuperar los polígonos guardados.
                    map.on('load', () => {
                        if (cancelled) return;

                        const savedZones: FeatureCollection<Polygon> = {
                            type: 'FeatureCollection',
                            features: initialZones,
                        };

                        if (savedZones.features.length > 0) {
                            draw.set(savedZones);
                        }
                    });
                }

                // --------------------------------------------------
                // UBICACIÓN DE LA SUCURSAL
                // --------------------------------------------------

                const emitLocation = (marker: MapboxMarker) => {
                    const coordinates = marker.getLngLat();

                    onLocationChangeRef.current?.({
                        latitude: coordinates.lat,
                        longitude: coordinates.lng,
                    });
                };

                const createMarker = (
                    longitude: number,
                    latitude: number,
                ) => {
                    if (markerRef.current) {
                        markerRef.current.remove();
                    }

                    const marker = new mapboxgl.default.Marker({
                        color: '#16a34a',
                        draggable: true,
                    })
                        .setLngLat([longitude, latitude])
                        .addTo(map);

                    marker.on('dragend', () => {
                        emitLocation(marker);
                    });

                    markerRef.current = marker;

                    emitLocation(marker);
                };

                if (initialLocation) {
                    createMarker(
                        initialLocation.longitude,
                        initialLocation.latitude,
                    );
                }

                // --------------------------------------------------
                // COLOCAR MARCADOR CON UN CLIC
                // --------------------------------------------------

                map.on('click', (event) => {
                    if (!placingLocationRef.current) return;

                    createMarker(
                        event.lngLat.lng,
                        event.lngLat.lat,
                    );

                    placingLocationRef.current = false;
                    setPlacingLocation(false);
                });
            } catch (err) {
                console.error('Error inicializando Mapbox:', err);
                setError('No fue posible cargar el mapa de Mapbox.');
            }
        }

        void initializeMap();

        return () => {
            cancelled = true;

            placingLocationRef.current = false;

            markerRef.current?.remove();
            markerRef.current = null;

            mapInstance.current?.remove();
            mapInstance.current = null;
        };

        // El mapa se reconstruye mediante la key del componente
        // cuando cambia la sucursal o la zona que estamos editando.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const toggleLocationPlacement = () => {
        const nextValue = !placingLocation;

        placingLocationRef.current = nextValue;
        setPlacingLocation(nextValue);
    };

    if (error) {
        return (
            <div className="rounded-xl border p-6 text-sm text-red-600">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="font-semibold">
                        Ubicación del establecimiento
                    </h3>

                    <p className="text-sm text-muted-foreground">
                        Selecciona la ubicación física en el mapa.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={toggleLocationPlacement}
                    className="rounded-md border px-3 py-2 text-sm hover:bg-accent"
                >
                    {placingLocation
                        ? 'Cancelar selección'
                        : 'Colocar ubicación en el mapa'}
                </button>
            </div>

            {placingLocation && (
                <p className="rounded-md bg-muted p-3 text-sm">
                    Haz clic en el mapa para colocar el marcador.
                </p>
            )}

            <div
                ref={mapContainer}
                className="h-[450px] w-full overflow-hidden rounded-xl border"
            />

            <p className="text-xs text-muted-foreground">
                Puedes arrastrar el marcador verde para ajustar la
                ubicación. Después tendrás que guardar los cambios.
            </p>
        </div>
    );
}
