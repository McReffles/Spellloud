
import { Head, Link, useForm } from '@inertiajs/react';

type Restaurant = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    phone: string | null;
    email: string | null;
    status: string;
    timezone: string;
    currency: string;
};

type Props = {
    restaurant: Restaurant;
};

export default function RestaurantSettings({ restaurant }: Props) {
    const form = useForm({
        name: restaurant.name ?? '',
        description: restaurant.description ?? '',
        phone: restaurant.phone ?? '',
        email: restaurant.email ?? '',
        currency: restaurant.currency ?? 'MXN',
        timezone: restaurant.timezone ?? 'America/Mexico_City',
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.put(`/restaurants/${restaurant.id}/settings`, {
            preserveScroll: true,
        });
    }

    const inputClass =
        'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30';

    const labelClass = 'mb-1.5 block text-sm font-medium text-foreground';

    const errorClass = 'mt-1.5 text-sm text-destructive';

    return (
        <>
            <Head title={`Configuración - ${restaurant.name}`} />

            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-8">
                <header>
                    <Link
                        href={`/restaurants/${restaurant.id}/admin`}
                        className="text-sm text-muted-foreground transition hover:text-foreground"
                    >
                        ← Volver al panel del restaurante
                    </Link>

                    <div className="mt-5">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Configuración general
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Información y preferencias de {restaurant.name}.
                        </p>
                    </div>
                </header>

                <form
                    onSubmit={submit}
                    className="overflow-hidden rounded-xl border border-border bg-card"
                >
                    {/* INFORMACIÓN GENERAL */}

                    <section className="space-y-5 p-5 md:p-6">
                        <div>
                            <h2 className="font-semibold">
                                Información del restaurante
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Nombre y descripción.
                            </p>
                        </div>

                        <div>
                            <label htmlFor="name" className={labelClass}>
                                Nombre *
                            </label>

                            <input
                                id="name"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                required
                                maxLength={255}
                                className={inputClass}
                            />

                            {form.errors.name && (
                                <p className={errorClass}>
                                    {form.errors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="description" className={labelClass}>
                                Descripción
                            </label>

                            <textarea
                                id="description"
                                value={form.data.description}
                                onChange={(event) =>
                                    form.setData('description', event.target.value)
                                }
                                rows={4}
                                maxLength={5000}
                                className={`${inputClass} resize-y`}
                                placeholder="Describe tu restaurante..."
                            />

                            {form.errors.description && (
                                <p className={errorClass}>
                                    {form.errors.description}
                                </p>
                            )}
                        </div>
                    </section>

                    <div className="border-t border-border" />

                    {/* CONTACTO */}

                    <section className="space-y-5 p-5 md:p-6">
                        <div>
                            <h2 className="font-semibold">
                                Información de contacto
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Datos de contacto del restaurante.
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label htmlFor="phone" className={labelClass}>
                                    Teléfono
                                </label>

                                <input
                                    id="phone"
                                    type="tel"
                                    value={form.data.phone}
                                    onChange={(event) =>
                                        form.setData('phone', event.target.value)
                                    }
                                    maxLength={40}
                                    className={inputClass}
                                />

                                {form.errors.phone && (
                                    <p className={errorClass}>
                                        {form.errors.phone}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="email" className={labelClass}>
                                    Correo electrónico
                                </label>

                                <input
                                    id="email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData('email', event.target.value)
                                    }
                                    className={inputClass}
                                />

                                {form.errors.email && (
                                    <p className={errorClass}>
                                        {form.errors.email}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    <div className="border-t border-border" />

                    {/* PREFERENCIAS REGIONALES */}

                    <section className="space-y-5 p-5 md:p-6">
                        <div>
                            <h2 className="font-semibold">
                                Preferencias regionales
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Moneda y zona horaria utilizadas por el restaurante.
                            </p>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label htmlFor="currency" className={labelClass}>
                                    Moneda *
                                </label>

                                <input
                                    id="currency"
                                    value={form.data.currency}
                                    onChange={(event) =>
                                        form.setData(
                                            'currency',
                                            event.target.value.toUpperCase().slice(0, 3),
                                        )
                                    }
                                    maxLength={3}
                                    minLength={3}
                                    required
                                    placeholder="MXN"
                                    className={`${inputClass} uppercase`}
                                />

                                <p className="mt-1.5 text-xs text-muted-foreground">
                                    Código ISO 4217. Ejemplo: MXN, USD o EUR.
                                </p>

                                {form.errors.currency && (
                                    <p className={errorClass}>
                                        {form.errors.currency}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="timezone" className={labelClass}>
                                    Zona horaria *
                                </label>

                                <input
                                    id="timezone"
                                    value={form.data.timezone}
                                    onChange={(event) =>
                                        form.setData('timezone', event.target.value)
                                    }
                                    required
                                    placeholder="America/Mexico_City"
                                    className={inputClass}
                                />

                                <p className="mt-1.5 text-xs text-muted-foreground">
                                    Utiliza una zona horaria IANA.
                                </p>

                                {form.errors.timezone && (
                                    <p className={errorClass}>
                                        {form.errors.timezone}
                                    </p>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* ACCIONES */}

                    <footer className="flex flex-col-reverse gap-3 border-t border-border bg-muted/30 p-5 sm:flex-row sm:justify-end md:px-6">
                        <Link
                            href={`/restaurants/${restaurant.id}/admin`}
                            className="rounded-lg border border-border px-4 py-2.5 text-center text-sm font-medium transition hover:bg-accent"
                        >
                            Cancelar
                        </Link>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {form.processing ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                    </footer>
                </form>
            </div>
        </>
    );
}
