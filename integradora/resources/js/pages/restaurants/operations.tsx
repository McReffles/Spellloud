
import DeliveryZoneMap from '@/components/maps/delivery-zone-map';
import { Head, Link, useForm, router } from '@inertiajs/react';

type Restaurant = {
    id: string;
    name: string;
    currency: string;
    latitude: number | null;
    longitude: number | null;
};

type Branch = {
    id: string;
    name: string;
    address: string | null;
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

type DeliveryZone = {
    id: string;
    name: string;
    delivery_fee: string;
    minimum_order: string;
    is_active: boolean;
};

type Props = {
    restaurant: Restaurant;
    branch: Branch;
    branches: Branch[];
    openingHours: OpeningHour[];
    deliveryZones: DeliveryZone[];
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
};

const inputClass =
    'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50';

const buttonPrimary =
    'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50';

const buttonSecondary =
    'inline-flex items-center justify-center rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent';

const buttonDanger =
    'inline-flex items-center justify-center rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10';

function SectionHeading({
    title,
    description,
}: {
    title: string;
    description?: string;
}) {
    return (
        <div>
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>

            {description && (
                <p className="mt-1 text-sm text-muted-foreground">
                    {description}
                </p>
            )}
        </div>
    );
}

export default function RestaurantOperations({
    restaurant,
    branch,
    branches,
    openingHours,
    deliveryZones,
}: Props) {
    const hoursForm = useForm<HoursForm>({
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
    });

    const locationForm = useForm<{
        latitude: number | null;
        longitude: number | null;
    }>({
        latitude: branch.latitude,
        longitude: branch.longitude,
    });

    const zoneForm = useForm<ZoneForm>({
        name: '',
        delivery_fee: '0',
        minimum_order: '0',
        is_active: true,
    });

    // --------------------------------------------------
    // UBICACIÓN
    // --------------------------------------------------

    const saveLocation = (event: React.FormEvent) => {
        event.preventDefault();

        if (
            locationForm.data.latitude === null ||
            locationForm.data.longitude === null
        ) {
            window.alert(
                'Primero debes seleccionar la ubicación de la sucursal.',
            );
            return;
        }

        locationForm.put(
            `/restaurants/${restaurant.id}/branches/${branch.id}/operations/location`,
            {
                preserveScroll: true,
            },
        );
    };

    // --------------------------------------------------
    // HORARIOS
    // --------------------------------------------------

    const saveHours = (event: React.FormEvent) => {
        event.preventDefault();

        hoursForm.put(
            `/restaurants/${restaurant.id}/branches/${branch.id}/operations/hours`,
            {
                preserveScroll: true,
            },
        );
    };

    // --------------------------------------------------
    // ZONAS DE ENTREGA
    // --------------------------------------------------

    const createZone = (event: React.FormEvent) => {
        event.preventDefault();

        zoneForm.post(
            `/restaurants/${restaurant.id}/branches/${branch.id}/operations/zones`,
            {
                preserveScroll: true,
                onSuccess: () => zoneForm.reset(),
            },
        );
    };

    const updateZone = (zone: DeliveryZone) => {
        const data = window.prompt(
            'Introduce los datos separados por comas:\nNombre, costo de envío, pedido mínimo, activa (si/no)',
            `${zone.name},${zone.delivery_fee},${zone.minimum_order},${zone.is_active ? 'si' : 'no'}`,
        );

        if (data === null) return;

        const [name, fee, minimum, active] = data
            .split(',')
            .map((value) => value.trim());

        if (
            !name ||
            !fee ||
            !minimum ||
            !['si', 'no'].includes(active?.toLowerCase())
        ) {
            window.alert('Los datos introducidos no son válidos.');
            return;
        }

        router.put(
            `/restaurants/${restaurant.id}/branches/${branch.id}/operations/zones/${zone.id}`,
            {
                name,
                delivery_fee: fee,
                minimum_order: minimum,
                is_active: active.toLowerCase() === 'si',
            },
            {
                preserveScroll: true,
            },
        );
    };

    const deleteZone = (zone: DeliveryZone) => {
        if (!window.confirm(`¿Eliminar la zona "${zone.name}"?`)) return;

        router.delete(
            `/restaurants/${restaurant.id}/branches/${branch.id}/operations/zones/${zone.id}`,
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <>
            <Head title={`Horarios y entregas - ${restaurant.name}`} />

            <div className="mx-auto flex min-h-full w-full max-w-7xl flex-col gap-8 p-4 md:p-8">
                {/* ENCABEZADO */}

                <header className="space-y-5">
                    <Link
                        href={`/restaurants/${restaurant.id}/admin`}
                        className="inline-flex text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                        ← Volver al panel del restaurante
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Operaciones de {branch.name}
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Configura los horarios, la ubicación y las zonas de entrega de esta sucursal.
                        </p>
                    </div>

                    <div className="max-w-md space-y-2">
                        <label className="block text-sm font-medium text-foreground">
                            Sucursal que estás administrando
                        </label>

                        <select
                            value={branch.id}
                            onChange={(event) => {
                                router.get(
                                    `/restaurants/${restaurant.id}/branches/${event.target.value}/operations`,
                                    {},
                                    {
                                        preserveScroll: true,
                                    },
                                );
                            }}
                            className={inputClass}
                        >
                            {branches.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                    {item.status === 'inactive'
                                        ? ' (Inactiva)'
                                        : ''}
                                </option>
                            ))}
                        </select>
                    </div>
                </header>

                {/* HORARIOS */}

                <section className="space-y-4">
                    <SectionHeading
                        title="Horarios de apertura"
                        description="Define los días y horas en los que atiende esta sucursal."
                    />

                    <form
                        onSubmit={saveHours}
                        className="rounded-xl border border-border bg-card p-5 md:p-6"
                    >
                        <div className="divide-y divide-border">
                            {hoursForm.data.hours.map((hour, index) => (
                                <div
                                    key={hour.day_of_week}
                                    className="grid gap-4 py-4 first:pt-0 last:pb-0 sm:grid-cols-[1fr_120px_1fr_1fr] sm:items-center"
                                >
                                    <div className="font-medium text-foreground">
                                        {days[index]}
                                    </div>

                                    <label className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <input
                                            type="checkbox"
                                            checked={hour.is_closed}
                                            onChange={(event) => {
                                                const hours = [
                                                    ...hoursForm.data.hours,
                                                ];

                                                hours[index] = {
                                                    ...hours[index],
                                                    is_closed:
                                                        event.target.checked,
                                                };

                                                hoursForm.setData(
                                                    'hours',
                                                    hours,
                                                );
                                            }}
                                            className="size-4 rounded border-border accent-primary"
                                        />
                                        Cerrado
                                    </label>

                                    <label className="space-y-1.5 text-sm">
                                        <span className="block text-muted-foreground">
                                            Apertura
                                        </span>

                                        <input
                                            type="time"
                                            disabled={hour.is_closed}
                                            value={hour.opens_at}
                                            onChange={(event) => {
                                                const hours = [
                                                    ...hoursForm.data.hours,
                                                ];

                                                hours[index] = {
                                                    ...hours[index],
                                                    opens_at:
                                                        event.target.value,
                                                };

                                                hoursForm.setData(
                                                    'hours',
                                                    hours,
                                                );
                                            }}
                                            className={inputClass}
                                        />
                                    </label>

                                    <label className="space-y-1.5 text-sm">
                                        <span className="block text-muted-foreground">
                                            Cierre
                                        </span>

                                        <input
                                            type="time"
                                            disabled={hour.is_closed}
                                            value={hour.closes_at}
                                            onChange={(event) => {
                                                const hours = [
                                                    ...hoursForm.data.hours,
                                                ];

                                                hours[index] = {
                                                    ...hours[index],
                                                    closes_at:
                                                        event.target.value,
                                                };

                                                hoursForm.setData(
                                                    'hours',
                                                    hours,
                                                );
                                            }}
                                            className={inputClass}
                                        />
                                    </label>
                                </div>
                            ))}
                        </div>

                        {hoursForm.errors.hours && (
                            <p className="mt-4 text-sm text-destructive">
                                {hoursForm.errors.hours}
                            </p>
                        )}

                        <div className="mt-5 border-t border-border pt-5">
                            <button
                                type="submit"
                                disabled={hoursForm.processing}
                                className={buttonPrimary}
                            >
                                {hoursForm.processing
                                    ? 'Guardando...'
                                    : 'Guardar horarios'}
                            </button>
                        </div>
                    </form>
                </section>

                {/* UBICACIÓN */}

                <section className="space-y-4">
                    <SectionHeading
                        title="Ubicación de la sucursal"
                        description="Establece la ubicación física que se utilizará para calcular las entregas."
                    />

                    <div className="space-y-4 rounded-xl border border-border bg-card p-5 md:p-6">
                        <DeliveryZoneMap
                            initialLocation={
                                branch.latitude !== null &&
                                branch.longitude !== null
                                    ? {
                                          latitude: branch.latitude,
                                          longitude: branch.longitude,
                                      }
                                    : null
                            }
                            onLocationChange={(location) => {
                                locationForm.setData({
                                    latitude: location.latitude,
                                    longitude: location.longitude,
                                });
                            }}
                            onZonesChange={(zones) => {
                                console.log('Zonas dibujadas:', zones);
                            }}
                        />

                        <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm">
                            {locationForm.data.latitude !== null &&
                            locationForm.data.longitude !== null ? (
                                <>
                                    <p className="font-medium text-foreground">
                                        Coordenadas seleccionadas
                                    </p>

                                    <div className="mt-2 grid gap-2 text-muted-foreground sm:grid-cols-2">
                                        <p>
                                            Latitud:{' '}
                                            {locationForm.data.latitude.toFixed(
                                                7,
                                            )}
                                        </p>

                                        <p>
                                            Longitud:{' '}
                                            {locationForm.data.longitude.toFixed(
                                                7,
                                            )}
                                        </p>
                                    </div>
                                </>
                            ) : (
                                <p className="text-muted-foreground">
                                    Todavía no has seleccionado la ubicación de esta sucursal.
                                </p>
                            )}
                        </div>

                        <div className="flex justify-start">
                            <button
                                type="button"
                                onClick={saveLocation}
                                disabled={
                                    locationForm.processing ||
                                    locationForm.data.latitude === null ||
                                    locationForm.data.longitude === null
                                }
                                className={buttonPrimary}
                            >
                                {locationForm.processing
                                    ? 'Guardando ubicación...'
                                    : 'Guardar ubicación'}
                            </button>
                        </div>
                    </div>
                </section>

                {/* CREAR ZONA */}

                <section className="space-y-4">
                    <SectionHeading
                        title="Zonas de entrega"
                        description="Define los costos y pedidos mínimos de cada zona."
                    />

                    <form
                        onSubmit={createZone}
                        className="rounded-xl border border-border bg-card p-5 md:p-6"
                    >
                        <h3 className="mb-5 text-sm font-semibold text-foreground">
                            Agregar zona
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="space-y-1.5 text-sm sm:col-span-2">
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

                                {zoneForm.errors.name && (
                                    <span className="block text-sm text-destructive">
                                        {zoneForm.errors.name}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm">
                                <span className="font-medium text-foreground">
                                    Costo de entrega ({restaurant.currency})
                                </span>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={zoneForm.data.delivery_fee}
                                    onChange={(event) =>
                                        zoneForm.setData(
                                            'delivery_fee',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                    required
                                />

                                {zoneForm.errors.delivery_fee && (
                                    <span className="block text-sm text-destructive">
                                        {zoneForm.errors.delivery_fee}
                                    </span>
                                )}
                            </label>

                            <label className="space-y-1.5 text-sm">
                                <span className="font-medium text-foreground">
                                    Pedido mínimo ({restaurant.currency})
                                </span>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={zoneForm.data.minimum_order}
                                    onChange={(event) =>
                                        zoneForm.setData(
                                            'minimum_order',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                    required
                                />

                                {zoneForm.errors.minimum_order && (
                                    <span className="block text-sm text-destructive">
                                        {zoneForm.errors.minimum_order}
                                    </span>
                                )}
                            </label>

                            <label className="flex items-center gap-2 text-sm text-foreground sm:col-span-2">
                                <input
                                    type="checkbox"
                                    checked={zoneForm.data.is_active}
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
                        </div>

                        <div className="mt-5 border-t border-border pt-5">
                            <button
                                type="submit"
                                disabled={zoneForm.processing}
                                className={buttonPrimary}
                            >
                                {zoneForm.processing
                                    ? 'Guardando...'
                                    : 'Agregar zona'}
                            </button>
                        </div>
                    </form>
                </section>

                {/* ZONAS CONFIGURADAS */}

                <section className="space-y-4">
                    <SectionHeading
                        title="Zonas configuradas"
                        description="Zonas de entrega registradas para esta sucursal."
                    />

                    {deliveryZones.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
                            <p className="text-sm text-muted-foreground">
                                Todavía no hay zonas de entrega configuradas.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                            {deliveryZones.map((zone) => (
                                <article
                                    key={zone.id}
                                    className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
                                >
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="font-semibold text-foreground">
                                                {zone.name}
                                            </h3>

                                            <span
                                                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                    zone.is_active
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                        : 'bg-muted text-muted-foreground'
                                                }`}
                                            >
                                                {zone.is_active
                                                    ? 'Activa'
                                                    : 'Inactiva'}
                                            </span>
                                        </div>

                                        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                                            <span>
                                                Entrega: {restaurant.currency}{' '}
                                                {zone.delivery_fee}
                                            </span>

                                            <span>
                                                Pedido mínimo:{' '}
                                                {restaurant.currency}{' '}
                                                {zone.minimum_order}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 gap-2">
                                        <button
                                            type="button"
                                            onClick={() => updateZone(zone)}
                                            className={buttonSecondary}
                                        >
                                            Editar
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => deleteZone(zone)}
                                            className={buttonDanger}
                                        >
                                            Eliminar
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
