
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import DeliveryZoneMap from '../../components/maps/delivery-zone-map';
import type { FeatureCollection, Polygon } from 'geojson';

// --------------------------------------------------
// TIPOS
// --------------------------------------------------

type Restaurant = {
    id: string;
    name: string;
    currency: string;
};

type RestaurantBranch = {
    id: string;
    name: string;
    address: string | null;
    phone: string | null;
    email: string | null;
    latitude: number | null;
    longitude: number | null;
    status: string;
};

type OpeningHour = {
    id: string;
    day_of_week: number;
    opens_at: string | null;
    closes_at: string | null;
    is_closed: boolean;
};

type DeliveryZoneArea = FeatureCollection<Polygon>;

type DeliveryZone = {
    id: string;
    name: string;
    delivery_fee: string;
    minimum_order: string;
    is_active: boolean;
    area: DeliveryZoneArea | null;
};

type DeliveryRateTier = {
    id: string;
    min_distance_km: string;
    max_distance_km: string | null;
    delivery_fee: string;
    is_active: boolean;
    sort_order: number;
};

type Props = {
    restaurant: Restaurant;
    branches: RestaurantBranch[];
    selectedBranch: RestaurantBranch | null;
    openingHours: OpeningHour[];
    deliveryZones: DeliveryZone[];
    deliveryRateTiers: DeliveryRateTier[];
};

type BranchForm = {
    name: string;
    address: string;
    phone: string;
    email: string;
    latitude: string;
    longitude: string;
};

type HoursForm = {
    hours: {
        day_of_week: number;
        is_closed: boolean;
        opens_at: string;
        closes_at: string;
    }[];
};

type ZoneForm = {
    name: string;
    delivery_fee: string;
    minimum_order: string;
    is_active: boolean;
    area: DeliveryZoneArea;
};

type RateTierForm = {
    min_distance_km: string;
    max_distance_km: string;
    delivery_fee: string;
    is_active: boolean;
};

// --------------------------------------------------
// CONFIGURACIÓN
// --------------------------------------------------

const emptyDeliveryZoneArea: DeliveryZoneArea = {
    type: 'FeatureCollection',
    features: [],
};

const days = [
    'Domingo',
    'Lunes',
    'Martes',
    'Miércoles',
    'Jueves',
    'Viernes',
    'Sábado',
];

const emptyBranchForm: BranchForm = {
    name: '',
    address: '',
    phone: '',
    email: '',
    latitude: '',
    longitude: '',
};

const emptyZoneForm: ZoneForm = {
    name: '',
    delivery_fee: '0',
    minimum_order: '0',
    is_active: true,
    area: emptyDeliveryZoneArea,
};

const emptyRateTierForm: RateTierForm = {
    min_distance_km: '0',
    max_distance_km: '',
    delivery_fee: '0',
    is_active: true,
};

function createHoursForm(openingHours: OpeningHour[]): HoursForm {
    return {
        hours: days.map((_, index) => {
            const saved = openingHours.find(
                (hour) => hour.day_of_week === index,
            );

            return {
                day_of_week: index,
                is_closed: saved?.is_closed ?? true,
                opens_at: saved?.opens_at?.slice(0, 5) ?? '09:00',
                closes_at: saved?.closes_at?.slice(0, 5) ?? '22:00',
            };
        }),
    };
}

// --------------------------------------------------
// COMPONENTES AUXILIARES
// --------------------------------------------------

function SectionHeader({
    title,
    description,
    count,
}: {
    title: string;
    description?: string;
    count?: string;
}) {
    return (
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-accent/30 [&::-webkit-details-marker]:hidden">
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-foreground">{title}</h2>

                    {count && (
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                            {count}
                        </span>
                    )}
                </div>

                {description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>

            <span className="shrink-0 text-sm text-muted-foreground transition-transform group-open:rotate-180">
                ▼
            </span>
        </summary>
    );
}

function FieldError({ children }: { children?: string }) {
    if (!children) return null;

    return <p className="text-xs text-destructive">{children}</p>;
}

const inputClass =
    'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground shadow-none outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50';

const buttonPrimary =
    'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50';

const buttonSecondary =
    'inline-flex items-center justify-center rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent';

const cardClass = 'rounded-xl border border-border bg-card';

// --------------------------------------------------
// COMPONENTE PRINCIPAL
// --------------------------------------------------

export default function RestaurantBranches({
    restaurant,
    branches,
    selectedBranch,
    openingHours,
    deliveryZones,
    deliveryRateTiers,
}: Props) {
    const [editingBranch, setEditingBranch] =
        useState<RestaurantBranch | null>(selectedBranch);

    const [isCreating, setIsCreating] = useState(false);
    const [mapVersion, setMapVersion] = useState(0);
    const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
    const [editingRateTierId, setEditingRateTierId] = useState<string | null>(null);

    // --------------------------------------------------
    // FORMULARIOS
    // --------------------------------------------------

    const form = useForm<BranchForm>(emptyBranchForm);
    const hoursForm = useForm<HoursForm>(createHoursForm(openingHours));
    const zoneForm = useForm<ZoneForm>(emptyZoneForm);
    const rateTierForm = useForm<RateTierForm>(emptyRateTierForm);

    // --------------------------------------------------
    // ACTUALIZAR INFORMACIÓN AL CAMBIAR DE SUCURSAL
    // --------------------------------------------------

    useEffect(() => {
        setEditingBranch(selectedBranch);
        setIsCreating(false);
        setEditingZoneId(null);

        if (selectedBranch) {
            form.setData({
                name: selectedBranch.name,
                address: selectedBranch.address ?? '',
                phone: selectedBranch.phone ?? '',
                email: selectedBranch.email ?? '',
                latitude: selectedBranch.latitude?.toString() ?? '',
                longitude: selectedBranch.longitude?.toString() ?? '',
            });
        } else {
            form.reset();
        }

        form.clearErrors();
        hoursForm.setData(createHoursForm(openingHours));
        zoneForm.reset();
        setEditingRateTierId(null);
        rateTierForm.reset();

        setMapVersion((current) => current + 1);

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedBranch?.id, openingHours]);

    // --------------------------------------------------
    // UBICACIÓN Y MAPA
    // --------------------------------------------------

    const hasLocation =
        form.data.latitude !== '' &&
        form.data.longitude !== '';

    const initialLocation = hasLocation
        ? {
              latitude: Number(form.data.latitude),
              longitude: Number(form.data.longitude),
          }
        : null;

    const handleLocationChange = (location: {
        latitude: number;
        longitude: number;
    }) => {
        form.setData((current) => ({
            ...current,
            latitude: location.latitude.toString(),
            longitude: location.longitude.toString(),
        }));

        form.clearErrors('latitude', 'longitude');
    };

    // --------------------------------------------------
    // SELECCIONAR SUCURSAL
    // --------------------------------------------------

    const selectBranch = (branch: RestaurantBranch) => {
        router.get(
            `/restaurants/${restaurant.id}/branches`,
            { branch: branch.id },
            {
                preserveScroll: true,
                preserveState: false,
            },
        );
    };

    // --------------------------------------------------
    // CREAR SUCURSAL
    // --------------------------------------------------

    const startCreating = () => {
        setIsCreating(true);
        setEditingBranch(null);
        setEditingZoneId(null);

        form.reset();
        form.clearErrors();
        zoneForm.reset();

        setMapVersion((current) => current + 1);

        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    const startEditing = (branch: RestaurantBranch) => {
        selectBranch(branch);
    };

    // --------------------------------------------------
    // CANCELAR EDICIÓN
    // --------------------------------------------------

    const cancelEditing = () => {
        setIsCreating(false);
        setEditingBranch(selectedBranch);

        form.clearErrors();

        if (selectedBranch) {
            form.setData({
                name: selectedBranch.name,
                address: selectedBranch.address ?? '',
                phone: selectedBranch.phone ?? '',
                email: selectedBranch.email ?? '',
                latitude: selectedBranch.latitude?.toString() ?? '',
                longitude: selectedBranch.longitude?.toString() ?? '',
            });
        } else {
            form.reset();
        }

        setMapVersion((current) => current + 1);
    };

    // --------------------------------------------------
    // GUARDAR SUCURSAL
    // --------------------------------------------------

    const submitBranch = (event: React.FormEvent) => {
        event.preventDefault();

        if (!hasLocation) {
            form.setError(
                'latitude',
                'Primero debes seleccionar una ubicación en el mapa.',
            );
            return;
        }

        form.clearErrors('latitude', 'longitude');

        if (editingBranch && !isCreating) {
            form.put(
                `/restaurants/${restaurant.id}/branches/${editingBranch.id}`,
                {
                    preserveScroll: true,
                },
            );
        } else {
            form.post(
                `/restaurants/${restaurant.id}/branches`,
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        setIsCreating(false);
                        setEditingBranch(selectedBranch);
                        form.reset();
                        setMapVersion((current) => current + 1);
                    },
                },
            );
        }
    };

    // --------------------------------------------------
    // ACTIVAR / DESACTIVAR SUCURSAL
    // --------------------------------------------------

    const toggleStatus = (branch: RestaurantBranch) => {
        const nextStatus =
            branch.status === 'active' ? 'inactive' : 'active';

        const message =
            nextStatus === 'inactive'
                ? `¿Desactivar la sucursal "${branch.name}"?`
                : `¿Activar la sucursal "${branch.name}"?`;

        if (!window.confirm(message)) return;

        router.patch(
            `/restaurants/${restaurant.id}/branches/${branch.id}/status`,
            { status: nextStatus },
            { preserveScroll: true },
        );
    };

    // --------------------------------------------------
    // HORARIOS
    // --------------------------------------------------

    const saveHours = (event: React.FormEvent) => {
        event.preventDefault();

        if (!selectedBranch || isCreating) return;

        hoursForm.put(
            `/restaurants/${restaurant.id}/branches/${selectedBranch.id}/operations/hours`,
            {
                preserveScroll: true,
            },
        );
    };

    const updateHour = (
        index: number,
        field: 'is_closed' | 'opens_at' | 'closes_at',
        value: boolean | string,
    ) => {
        const hours = [...hoursForm.data.hours];

        hours[index] = {
            ...hours[index],
            [field]: value,
        };

        hoursForm.setData('hours', hours);
    };

    // --------------------------------------------------
    // POLÍGONOS GEOJSON
    // --------------------------------------------------

    const handleZonesChange = (
        features: DeliveryZoneArea['features'],
    ) => {
        const area: DeliveryZoneArea = {
            type: 'FeatureCollection',
            features,
        };

        zoneForm.setData('area', area);
        zoneForm.clearErrors('area');
    };

    const hasValidArea = zoneForm.data.area.features.length > 0;

    // --------------------------------------------------
    // PREPARAR ZONA NUEVA
    // --------------------------------------------------

    const startCreatingZone = () => {
        setEditingZoneId(null);
        zoneForm.reset();
        zoneForm.clearErrors();

        setMapVersion((current) => current + 1);
    };

    // --------------------------------------------------
    // CREAR ZONA
    // --------------------------------------------------

    const createZone = (event: React.FormEvent) => {
        event.preventDefault();

        if (!selectedBranch || !hasValidArea) {
            zoneForm.setError(
                'area',
                'Debes dibujar al menos un polígono en el mapa.',
            );
            return;
        }

        zoneForm.post(
            `/restaurants/${restaurant.id}/branches/${selectedBranch.id}/operations/zones`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    zoneForm.reset();
                    setEditingZoneId(null);
                    setMapVersion((current) => current + 1);
                },
            },
        );
    };

    // --------------------------------------------------
    // EDITAR ZONA
    // --------------------------------------------------

    const editZone = (zone: DeliveryZone) => {
        setEditingZoneId(zone.id);

        zoneForm.setData({
            name: zone.name,
            delivery_fee: zone.delivery_fee,
            minimum_order: zone.minimum_order,
            is_active: zone.is_active,
            area: zone.area ?? emptyDeliveryZoneArea,
        });

        zoneForm.clearErrors();
        setMapVersion((current) => current + 1);
    };

    const saveZoneChanges = (event: React.FormEvent) => {
        event.preventDefault();

        if (!selectedBranch || !editingZoneId) return;

        if (!hasValidArea) {
            zoneForm.setError(
                'area',
                'La zona debe contener al menos un polígono.',
            );
            return;
        }

        zoneForm.put(
            `/restaurants/${restaurant.id}/branches/${selectedBranch.id}/operations/zones/${editingZoneId}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    zoneForm.reset();
                    setEditingZoneId(null);
                    setMapVersion((current) => current + 1);
                },
            },
        );
    };

    const cancelZoneEditing = () => {
        setEditingZoneId(null);
        zoneForm.reset();
        zoneForm.clearErrors();

        setMapVersion((current) => current + 1);
    };

    const deleteZone = (zone: DeliveryZone) => {
        if (!selectedBranch) return;

        if (!window.confirm(`¿Eliminar la zona "${zone.name}"?`)) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/branches/${selectedBranch.id}/operations/zones/${zone.id}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (editingZoneId === zone.id) {
                        cancelZoneEditing();
                    }
                },
            },
        );
    };

    // --------------------------------------------------
    // TARIFAS POR DISTANCIA
    // --------------------------------------------------

    const startCreatingRateTier = () => {
        setEditingRateTierId(null);
        rateTierForm.reset();
        rateTierForm.clearErrors();
    };

    const editRateTier = (tier: DeliveryRateTier) => {
        setEditingRateTierId(tier.id);

        rateTierForm.setData({
            min_distance_km: String(tier.min_distance_km),
            max_distance_km: tier.max_distance_km ?? '',
            delivery_fee: String(tier.delivery_fee),
            is_active: tier.is_active,
        });

        rateTierForm.clearErrors();
    };

    const cancelRateTierEditing = () => {
        setEditingRateTierId(null);
        rateTierForm.reset();
        rateTierForm.clearErrors();
    };

    const submitRateTier = (event: React.FormEvent) => {
        event.preventDefault();

        if (!selectedBranch || isCreating) return;

        const min = Number(rateTierForm.data.min_distance_km);
        const max =
            rateTierForm.data.max_distance_km === ''
                ? null
                : Number(rateTierForm.data.max_distance_km);

        if (!Number.isFinite(min) || min < 0) {
            rateTierForm.setError(
                'min_distance_km',
                'La distancia mínima debe ser un número igual o mayor que cero.',
            );
            return;
        }

        if (max !== null && (!Number.isFinite(max) || max <= min)) {
            rateTierForm.setError(
                'max_distance_km',
                'La distancia máxima debe ser mayor que la mínima.',
            );
            return;
        }

        const url = `/restaurants/${restaurant.id}/branches/${selectedBranch.id}/operations/rates`;

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                rateTierForm.reset();
                setEditingRateTierId(null);
            },
        };

        if (editingRateTierId) {
            rateTierForm.put(`${url}/${editingRateTierId}`, options);
        } else {
            rateTierForm.post(url, options);
        }
    };

    const deleteRateTier = (tier: DeliveryRateTier) => {
        if (!selectedBranch) return;

        if (
            !window.confirm(
                `¿Eliminar la tarifa de ${tier.min_distance_km} km ${
                    tier.max_distance_km
                        ? `a ${tier.max_distance_km} km`
                        : 'en adelante'
                }?`,
            )
        ) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/branches/${selectedBranch.id}/operations/rates/${tier.id}`,
            {
                preserveScroll: true,
                onSuccess: () => {
                    if (editingRateTierId === tier.id) {
                        cancelRateTierEditing();
                    }
                },
            },
        );
    };

    // --------------------------------------------------
    // RENDERIZADO
    // --------------------------------------------------

    return (
        <>
            <Head title={`Sucursales - ${restaurant.name}`} />

            <div className="mx-auto flex min-h-full w-full max-w-7xl flex-col gap-6 p-4 md:p-8">
                {/* ENCABEZADO */}

                <div className="space-y-4">
                    <Link
                        href={`/restaurants/${restaurant.id}/admin`}
                        className="inline-flex text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                        ← Volver al panel del restaurante
                    </Link>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                Sucursales
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Administra los establecimientos de {restaurant.name}.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={startCreating}
                            className={buttonPrimary}
                        >
                            + Nueva sucursal
                        </button>
                    </div>
                </div>

                {/* LISTADO */}

                <section className={`${cardClass} overflow-hidden`}>
                    <div className="border-b border-border px-5 py-4">
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold text-foreground">
                                    Sucursales registradas
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Selecciona una sucursal para administrar sus configuraciones.
                                </p>
                            </div>

                            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                                {branches.length}
                            </span>
                        </div>
                    </div>

                    <div className="p-5">
                        {branches.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground">
                                Todavía no hay sucursales registradas.
                            </div>
                        ) : (
                            <div className="grid gap-4 md:grid-cols-2">
                                {branches.map((branch) => (
                                    <article
                                        key={branch.id}
                                        className={`flex flex-col justify-between gap-5 rounded-xl border p-5 transition-colors ${
                                            selectedBranch?.id === branch.id &&
                                            !isCreating
                                                ? 'border-primary bg-primary/5'
                                                : 'border-border bg-background'
                                        }`}
                                    >
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap items-center justify-between gap-3">
                                                <h3 className="font-semibold text-foreground">
                                                    {branch.name}
                                                </h3>

                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                        branch.status === 'active'
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }`}
                                                >
                                                    {branch.status === 'active'
                                                        ? 'Activa'
                                                        : 'Inactiva'}
                                                </span>
                                            </div>

                                            <div className="space-y-1.5 text-sm text-muted-foreground">
                                                <p>
                                                    {branch.address ||
                                                        'Sin dirección registrada'}
                                                </p>

                                                <p>
                                                    {branch.phone || 'Sin teléfono'}
                                                    {' · '}
                                                    {branch.email || 'Sin correo'}
                                                </p>

                                                <p className="text-xs">
                                                    {branch.latitude !== null &&
                                                    branch.longitude !== null
                                                        ? `${branch.latitude}, ${branch.longitude}`
                                                        : 'Ubicación pendiente'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    startEditing(branch)
                                                }
                                                className={buttonPrimary}
                                            >
                                                Administrar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleStatus(branch)
                                                }
                                                className={buttonSecondary}
                                            >
                                                {branch.status === 'active'
                                                    ? 'Desactivar'
                                                    : 'Activar'}
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* FORMULARIO DE SUCURSAL */}

                {(selectedBranch || isCreating) && (
                    <section className="space-y-5">
                        <div>
                            <h2 className="text-xl font-bold text-foreground">
                                {isCreating
                                    ? 'Nueva sucursal'
                                    : `Administrar ${selectedBranch?.name}`}
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Configura los datos, la ubicación y las operaciones del establecimiento.
                            </p>
                        </div>

                        {/* INFORMACIÓN Y UBICACIÓN */}

                        <section className={`${cardClass} overflow-hidden`}>
                            <details open className="group">
                                <SectionHeader
                                    title="Información y ubicación"
                                    description="Datos de contacto y ubicación física."
                                />

                                <div className="space-y-6 border-t border-border p-5">
                                    <form
                                        onSubmit={submitBranch}
                                        className="space-y-6"
                                    >
                                        <div className="space-y-3">
                                            <div>
                                                <h3 className="text-sm font-semibold text-foreground">
                                                    Ubicación en el mapa
                                                </h3>

                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    Coloca el marcador en el lugar donde se encuentra la sucursal.
                                                    {selectedBranch && !isCreating
                                                        ? ' También puedes dibujar las zonas de entrega.'
                                                        : ''}
                                                </p>
                                            </div>

                                            <DeliveryZoneMap
                                                key={mapVersion}
                                                enableZoneDrawing={
                                                    !!selectedBranch && !isCreating
                                                }
                                                initialLocation={initialLocation}
                                                initialZones={
                                                    editingZoneId
                                                        ? zoneForm.data.area.features
                                                        : []
                                                }
                                                onLocationChange={handleLocationChange}
                                                onZonesChange={handleZonesChange}
                                            />

                                            {hasLocation ? (
                                                <div className="rounded-lg bg-muted/60 p-3 text-sm">
                                                    <p className="font-medium text-foreground">
                                                        Ubicación seleccionada
                                                    </p>

                                                    <p className="mt-1 text-muted-foreground">
                                                        Latitud: {form.data.latitude}
                                                    </p>

                                                    <p className="text-muted-foreground">
                                                        Longitud: {form.data.longitude}
                                                    </p>
                                                </div>
                                            ) : (
                                                <p className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground">
                                                    Selecciona una ubicación en el mapa para continuar.
                                                </p>
                                            )}

                                            <FieldError>
                                                {form.errors.latitude}
                                            </FieldError>
                                            <FieldError>
                                                {form.errors.longitude}
                                            </FieldError>
                                        </div>

                                        <div className="border-t border-border" />

                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div className="sm:col-span-2">
                                                <h3 className="text-sm font-semibold text-foreground">
                                                    Datos de la sucursal
                                                </h3>
                                            </div>

                                            <label className="grid gap-1.5 text-sm sm:col-span-2">
                                                <span className="font-medium text-foreground">
                                                    Nombre de la sucursal
                                                </span>

                                                <input
                                                    value={form.data.name}
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'name',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={inputClass}
                                                    placeholder="Ej. Sucursal Centro"
                                                    required
                                                />

                                                <FieldError>
                                                    {form.errors.name}
                                                </FieldError>
                                            </label>

                                            <label className="grid gap-1.5 text-sm sm:col-span-2">
                                                <span className="font-medium text-foreground">
                                                    Dirección
                                                </span>

                                                <input
                                                    value={form.data.address}
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'address',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={inputClass}
                                                    placeholder="Calle, número, colonia y ciudad"
                                                />

                                                <FieldError>
                                                    {form.errors.address}
                                                </FieldError>
                                            </label>

                                            <label className="grid gap-1.5 text-sm">
                                                <span className="font-medium text-foreground">
                                                    Teléfono
                                                </span>

                                                <input
                                                    value={form.data.phone}
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'phone',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={inputClass}
                                                    placeholder="Teléfono de contacto"
                                                />

                                                <FieldError>
                                                    {form.errors.phone}
                                                </FieldError>
                                            </label>

                                            <label className="grid gap-1.5 text-sm">
                                                <span className="font-medium text-foreground">
                                                    Correo electrónico
                                                </span>

                                                <input
                                                    type="email"
                                                    value={form.data.email}
                                                    onChange={(event) =>
                                                        form.setData(
                                                            'email',
                                                            event.target.value,
                                                        )
                                                    }
                                                    className={inputClass}
                                                    placeholder="sucursal@restaurante.com"
                                                />

                                                <FieldError>
                                                    {form.errors.email}
                                                </FieldError>
                                            </label>
                                        </div>

                                        <div className="flex flex-wrap gap-2 border-t border-border pt-5">
                                            <button
                                                type="submit"
                                                disabled={
                                                    form.processing ||
                                                    !hasLocation
                                                }
                                                className={buttonPrimary}
                                            >
                                                {form.processing
                                                    ? 'Guardando...'
                                                    : isCreating
                                                      ? 'Crear sucursal'
                                                      : 'Guardar cambios'}
                                            </button>

                                            {isCreating && (
                                                <button
                                                    type="button"
                                                    onClick={cancelEditing}
                                                    className={buttonSecondary}
                                                >
                                                    Cancelar
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                </div>
                            </details>
                        </section>

                        {/* OPERACIONES */}

                        {selectedBranch && !isCreating && (
                            <>
                                {/* HORARIOS */}

                                <section className={`${cardClass} overflow-hidden`}>
                                    <details className="group">
                                        <SectionHeader
                                            title="Horarios de apertura"
                                            description="Define los días y horas de atención."
                                        />

                                        <div className="border-t border-border p-5">
                                            <form
                                                onSubmit={saveHours}
                                                className="space-y-4"
                                            >
                                                {hoursForm.data.hours.map(
                                                    (hour, index) => (
                                                        <div
                                                            key={hour.day_of_week}
                                                            className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-[1fr_auto_1fr_1fr] sm:items-end"
                                                        >
                                                            <div className="font-medium text-foreground">
                                                                {days[index]}
                                                            </div>

                                                            <label className="flex items-center gap-2 pb-2 text-sm text-muted-foreground">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={
                                                                        hour.is_closed
                                                                    }
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        updateHour(
                                                                            index,
                                                                            'is_closed',
                                                                            event.target.checked,
                                                                        )
                                                                    }
                                                                    className="size-4 rounded border-border accent-primary"
                                                                />
                                                                Cerrado
                                                            </label>

                                                            <label className="grid gap-1.5 text-sm">
                                                                <span className="text-muted-foreground">
                                                                    Apertura
                                                                </span>

                                                                <input
                                                                    type="time"
                                                                    disabled={
                                                                        hour.is_closed
                                                                    }
                                                                    value={
                                                                        hour.opens_at
                                                                    }
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        updateHour(
                                                                            index,
                                                                            'opens_at',
                                                                            event.target.value,
                                                                        )
                                                                    }
                                                                    className={inputClass}
                                                                />
                                                            </label>

                                                            <label className="grid gap-1.5 text-sm">
                                                                <span className="text-muted-foreground">
                                                                    Cierre
                                                                </span>

                                                                <input
                                                                    type="time"
                                                                    disabled={
                                                                        hour.is_closed
                                                                    }
                                                                    value={
                                                                        hour.closes_at
                                                                    }
                                                                    onChange={(
                                                                        event,
                                                                    ) =>
                                                                        updateHour(
                                                                            index,
                                                                            'closes_at',
                                                                            event.target.value,
                                                                        )
                                                                    }
                                                                    className={inputClass}
                                                                />
                                                            </label>
                                                        </div>
                                                    ),
                                                )}

                                                <FieldError>
                                                    {hoursForm.errors.hours}
                                                </FieldError>

                                                <button
                                                    type="submit"
                                                    disabled={hoursForm.processing}
                                                    className={buttonPrimary}
                                                >
                                                    {hoursForm.processing
                                                        ? 'Guardando...'
                                                        : 'Guardar horarios'}
                                                </button>
                                            </form>
                                        </div>
                                    </details>
                                </section>

                                {/* ZONAS DE ENTREGA */}

                                <section className={`${cardClass} overflow-hidden`}>
                                    <details open className="group">
                                        <SectionHeader
                                            title="Zonas de entrega"
                                            description="Dibuja y configura las áreas de cobertura de esta sucursal."
                                            count={String(deliveryZones.length)}
                                        />

                                        <div className="space-y-5 border-t border-border p-5">
                                            <form
                                                onSubmit={
                                                    editingZoneId
                                                        ? saveZoneChanges
                                                        : createZone
                                                }
                                                className="grid gap-4 rounded-xl border border-border bg-background p-5 sm:grid-cols-2"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                                                    <h3 className="font-semibold text-foreground">
                                                        {editingZoneId
                                                            ? 'Editar zona'
                                                            : 'Nueva zona'}
                                                    </h3>

                                                    {editingZoneId && (
                                                        <button
                                                            type="button"
                                                            onClick={cancelZoneEditing}
                                                            className={buttonSecondary}
                                                        >
                                                            Cancelar edición
                                                        </button>
                                                    )}
                                                </div>

                                                {!editingZoneId && (
                                                    <div className="sm:col-span-2">
                                                        <button
                                                            type="button"
                                                            onClick={startCreatingZone}
                                                            className={buttonSecondary}
                                                        >
                                                            + Preparar nueva zona
                                                        </button>
                                                    </div>
                                                )}

                                                <label className="grid gap-1.5 text-sm sm:col-span-2">
                                                    <span className="font-medium text-foreground">
                                                        Nombre de la zona
                                                    </span>

                                                    <input
                                                        value={zoneForm.data.name}
                                                        onChange={(event) =>
                                                            zoneForm.setData(
                                                                'name',
                                                                event.target.value,
                                                            )
                                                        }
                                                        placeholder="Ej. Centro"
                                                        className={inputClass}
                                                        required
                                                    />

                                                    <FieldError>
                                                        {zoneForm.errors.name}
                                                    </FieldError>
                                                </label>

                                                <label className="grid gap-1.5 text-sm">
                                                    <span className="font-medium text-foreground">
                                                        Costo de entrega ({restaurant.currency})
                                                    </span>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={
                                                            zoneForm.data.delivery_fee
                                                        }
                                                        onChange={(event) =>
                                                            zoneForm.setData(
                                                                'delivery_fee',
                                                                event.target.value,
                                                            )
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />

                                                    <FieldError>
                                                        {zoneForm.errors.delivery_fee}
                                                    </FieldError>
                                                </label>

                                                <label className="grid gap-1.5 text-sm">
                                                    <span className="font-medium text-foreground">
                                                        Pedido mínimo ({restaurant.currency})
                                                    </span>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={
                                                            zoneForm.data.minimum_order
                                                        }
                                                        onChange={(event) =>
                                                            zoneForm.setData(
                                                                'minimum_order',
                                                                event.target.value,
                                                            )
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />

                                                    <FieldError>
                                                        {zoneForm.errors.minimum_order}
                                                    </FieldError>
                                                </label>

                                                <label className="flex items-center gap-2 text-sm text-foreground sm:col-span-2">
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            zoneForm.data.is_active
                                                        }
                                                        onChange={(event) =>
                                                            zoneForm.setData(
                                                                'is_active',
                                                                event.target.checked,
                                                            )
                                                        }
                                                        className="size-4 rounded border-border accent-primary"
                                                    />
                                                    Zona activa
                                                </label>

                                                <div className="rounded-lg border border-dashed border-border p-4 sm:col-span-2">
                                                    <p className="text-sm font-medium text-foreground">
                                                        Geometría de la zona
                                                    </p>

                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        {hasValidArea
                                                            ? `${zoneForm.data.area.features.length} polígono(s) preparado(s) para guardar.`
                                                            : 'Dibuja al menos un polígono utilizando la herramienta del mapa.'}
                                                    </p>

                                                    <FieldError>
                                                        {zoneForm.errors.area}
                                                    </FieldError>
                                                </div>

                                                <div className="flex flex-wrap gap-2 sm:col-span-2">
                                                    <button
                                                        type="submit"
                                                        disabled={
                                                            zoneForm.processing ||
                                                            !hasValidArea
                                                        }
                                                        className={buttonPrimary}
                                                    >
                                                        {zoneForm.processing
                                                            ? 'Guardando...'
                                                            : editingZoneId
                                                              ? 'Guardar cambios'
                                                              : 'Crear zona'}
                                                    </button>

                                                    {editingZoneId && (
                                                        <button
                                                            type="button"
                                                            onClick={cancelZoneEditing}
                                                            className={buttonSecondary}
                                                        >
                                                            Cancelar
                                                        </button>
                                                    )}
                                                </div>
                                            </form>

                                            {/* LISTADO DE ZONAS */}

                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between gap-3">
                                                    <h3 className="font-semibold text-foreground">
                                                        Zonas configuradas
                                                    </h3>

                                                    <span className="text-xs text-muted-foreground">
                                                        {deliveryZones.length} zonas
                                                    </span>
                                                </div>

                                                {deliveryZones.length === 0 ? (
                                                    <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                                                        Todavía no hay zonas de entrega configuradas.
                                                    </div>
                                                ) : (
                                                    deliveryZones.map((zone) => (
                                                        <article
                                                            key={zone.id}
                                                            className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center"
                                                        >
                                                            <div className="space-y-1">
                                                                <div className="flex flex-wrap items-center gap-2">
                                                                    <h4 className="font-semibold text-foreground">
                                                                        {zone.name}
                                                                    </h4>

                                                                    <span className={`rounded-full px-2 py-0.5 text-xs ${
                                                                        zone.is_active
                                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                                            : 'bg-muted text-muted-foreground'
                                                                    }`}>
                                                                        {zone.is_active
                                                                            ? 'Activa'
                                                                            : 'Inactiva'}
                                                                    </span>
                                                                </div>

                                                                <p className="text-sm text-muted-foreground">
                                                                    Entrega: {restaurant.currency} {zone.delivery_fee}
                                                                    {' · '}
                                                                    Mínimo: {restaurant.currency} {zone.minimum_order}
                                                                </p>

                                                                <p className="text-xs text-muted-foreground">
                                                                    {zone.area?.features?.length ?? 0} polígono(s)
                                                                </p>
                                                            </div>

                                                            <div className="flex gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        editZone(zone)
                                                                    }
                                                                    className={buttonSecondary}
                                                                >
                                                                    Editar
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        deleteZone(zone)
                                                                    }
                                                                    className="rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                                                                >
                                                                    Eliminar
                                                                </button>
                                                            </div>
                                                        </article>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    </details>
                                </section>

                                {/* TARIFAS POR DISTANCIA */}

                                <section className={`${cardClass} overflow-hidden`}>
                                    <details open className="group">
                                        <SectionHeader
                                            title="Tarifas por distancia"
                                            description="Configura el costo de entrega según los kilómetros recorridos por carretera."
                                            count={String(deliveryRateTiers.length)}
                                        />

                                        <div className="space-y-5 border-t border-border p-5">
                                            <div className="rounded-lg border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
                                                <p className="font-medium text-foreground">
                                                    Funcionamiento de las tarifas
                                                </p>

                                                <p className="mt-1">
                                                    La distancia mínima se incluye y la máxima se excluye. Por ejemplo, de 0 a 2 km cubre desde 0 hasta menos de 2 km.
                                                </p>

                                                <p className="mt-1">
                                                    Puedes dejar la distancia máxima vacía para establecer el último nivel sin límite superior. La cobertura seguirá dependiendo de los polígonos de entrega.
                                                </p>
                                            </div>

                                            <form
                                                onSubmit={submitRateTier}
                                                className="grid gap-4 rounded-xl border border-border bg-background p-5 sm:grid-cols-2"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
                                                    <h3 className="font-semibold text-foreground">
                                                        {editingRateTierId
                                                            ? 'Editar nivel tarifario'
                                                            : 'Nuevo nivel tarifario'}
                                                    </h3>

                                                    {editingRateTierId && (
                                                        <button
                                                            type="button"
                                                            onClick={cancelRateTierEditing}
                                                            className={buttonSecondary}
                                                        >
                                                            Cancelar edición
                                                        </button>
                                                    )}
                                                </div>

                                                <label className="grid gap-1.5 text-sm">
                                                    <span className="font-medium text-foreground">
                                                        Distancia mínima (km)
                                                    </span>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={
                                                            rateTierForm.data.min_distance_km
                                                        }
                                                        onChange={(event) =>
                                                            rateTierForm.setData(
                                                                'min_distance_km',
                                                                event.target.value,
                                                            )
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />

                                                    <FieldError>
                                                        {rateTierForm.errors.min_distance_km}
                                                    </FieldError>
                                                </label>

                                                <label className="grid gap-1.5 text-sm">
                                                    <span className="font-medium text-foreground">
                                                        Distancia máxima (km)
                                                    </span>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={
                                                            rateTierForm.data.max_distance_km
                                                        }
                                                        onChange={(event) =>
                                                            rateTierForm.setData(
                                                                'max_distance_km',
                                                                event.target.value,
                                                            )
                                                        }
                                                        placeholder="Sin límite"
                                                        className={inputClass}
                                                    />

                                                    <FieldError>
                                                        {rateTierForm.errors.max_distance_km}
                                                    </FieldError>
                                                </label>

                                                <label className="grid gap-1.5 text-sm">
                                                    <span className="font-medium text-foreground">
                                                        Costo de entrega ({restaurant.currency})
                                                    </span>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={
                                                            rateTierForm.data.delivery_fee
                                                        }
                                                        onChange={(event) =>
                                                            rateTierForm.setData(
                                                                'delivery_fee',
                                                                event.target.value,
                                                            )
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />

                                                    <FieldError>
                                                        {rateTierForm.errors.delivery_fee}
                                                    </FieldError>
                                                </label>

                                                <label className="flex items-center gap-2 self-end pb-2 text-sm text-foreground">
                                                    <input
                                                        type="checkbox"
                                                        checked={
                                                            rateTierForm.data.is_active
                                                        }
                                                        onChange={(event) =>
                                                            rateTierForm.setData(
                                                                'is_active',
                                                                event.target.checked,
                                                            )
                                                        }
                                                        className="size-4 rounded border-border accent-primary"
                                                    />
                                                    Nivel activo
                                                </label>

                                                <div className="flex flex-wrap gap-2 sm:col-span-2">
                                                    <button
                                                        type="submit"
                                                        disabled={
                                                            rateTierForm.processing
                                                        }
                                                        className={buttonPrimary}
                                                    >
                                                        {rateTierForm.processing
                                                            ? 'Guardando...'
                                                            : editingRateTierId
                                                              ? 'Guardar cambios'
                                                              : 'Crear nivel tarifario'}
                                                    </button>

                                                    {editingRateTierId && (
                                                        <button
                                                            type="button"
                                                            onClick={cancelRateTierEditing}
                                                            className={buttonSecondary}
                                                        >
                                                            Cancelar
                                                        </button>
                                                    )}
                                                </div>
                                            </form>

                                            {/* LISTADO DE TARIFAS */}

                                            <div className="space-y-3">
                                                <h3 className="font-semibold text-foreground">
                                                    Niveles configurados
                                                </h3>

                                                {deliveryRateTiers.length === 0 ? (
                                                    <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                                                        Todavía no hay tarifas configuradas para esta sucursal.
                                                    </div>
                                                ) : (
                                                    [...deliveryRateTiers]
                                                        .sort(
                                                            (a, b) =>
                                                                Number(a.min_distance_km) -
                                                                Number(b.min_distance_km),
                                                        )
                                                        .map((tier) => (
                                                            <article
                                                                key={tier.id}
                                                                className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-background p-4 sm:flex-row sm:items-center"
                                                            >
                                                                <div className="space-y-1">
                                                                    <div className="flex flex-wrap items-center gap-2">
                                                                        <h4 className="font-semibold text-foreground">
                                                                            {tier.min_distance_km} km –{' '}
                                                                            {tier.max_distance_km
                                                                                ? `${tier.max_distance_km} km`
                                                                                : 'en adelante'}
                                                                        </h4>

                                                                        <span className={`rounded-full px-2 py-0.5 text-xs ${
                                                                            tier.is_active
                                                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                                                : 'bg-muted text-muted-foreground'
                                                                        }`}>
                                                                            {tier.is_active
                                                                                ? 'Activo'
                                                                                : 'Inactivo'}
                                                                        </span>
                                                                    </div>

                                                                    <p className="text-sm text-muted-foreground">
                                                                        Tarifa: {restaurant.currency}{' '}
                                                                        {Number(tier.delivery_fee).toFixed(2)}
                                                                    </p>

                                                                    <p className="text-xs text-muted-foreground">
                                                                        El límite máximo no se incluye.
                                                                    </p>
                                                                </div>

                                                                <div className="flex gap-2">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            editRateTier(tier)
                                                                        }
                                                                        className={buttonSecondary}
                                                                    >
                                                                        Editar
                                                                    </button>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            deleteRateTier(tier)
                                                                        }
                                                                        className="rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                                                                    >
                                                                        Eliminar
                                                                    </button>
                                                                </div>
                                                            </article>
                                                        ))
                                                )}
                                            </div>
                                        </div>
                                    </details>
                                </section>
                            </>
                        )}
                    </section>
                )}
            </div>
        </>
    );
}
