
import { Head, Link, useForm } from '@inertiajs/react';

const inputClass =
    'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15';

export default function CreateRestaurant() {
    const form = useForm({
        name: '',
        description: '',
        phone: '',
        email: '',
    });

    function submit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        form.post('/restaurants');
    }

    return (
        <>
            <Head title="Crear restaurante" />

            <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4 md:p-8">
                {/* ENCABEZADO */}

                <div className="space-y-3">
                    <Link
                        href="/dashboard"
                        className="inline-flex text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                        ← Volver al dashboard
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Crear restaurante
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Registra un nuevo restaurante para comenzar a configurarlo.
                        </p>
                    </div>
                </div>

                {/* FORMULARIO */}

                <form
                    onSubmit={submit}
                    className="space-y-5 rounded-xl border border-border bg-card p-5 md:p-6"
                >
                    {/* NOMBRE */}

                    <div className="space-y-1.5">
                        <label
                            htmlFor="name"
                            className="text-sm font-medium text-foreground"
                        >
                            Nombre del restaurante *
                        </label>

                        <input
                            id="name"
                            type="text"
                            value={form.data.name}
                            onChange={(event) =>
                                form.setData('name', event.target.value)
                            }
                            placeholder="Ej. Restaurante La Plaza"
                            className={inputClass}
                            required
                        />

                        {form.errors.name && (
                            <p className="text-sm text-destructive">
                                {form.errors.name}
                            </p>
                        )}
                    </div>

                    {/* DESCRIPCIÓN */}

                    <div className="space-y-1.5">
                        <label
                            htmlFor="description"
                            className="text-sm font-medium text-foreground"
                        >
                            Descripción
                        </label>

                        <textarea
                            id="description"
                            value={form.data.description}
                            onChange={(event) =>
                                form.setData(
                                    'description',
                                    event.target.value,
                                )
                            }
                            placeholder="Describe brevemente tu restaurante..."
                            rows={4}
                            className={`${inputClass} resize-y`}
                        />

                        {form.errors.description && (
                            <p className="text-sm text-destructive">
                                {form.errors.description}
                            </p>
                        )}
                    </div>

                    <div className="border-t border-border" />

                    {/* CONTACTO */}

                    <div className="space-y-4">
                        <div>
                            <h2 className="text-sm font-semibold text-foreground">
                                Información de contacto
                            </h2>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Estos datos servirán como contacto del restaurante.
                            </p>
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="phone"
                                className="text-sm font-medium text-foreground"
                            >
                                Teléfono
                            </label>

                            <input
                                id="phone"
                                type="tel"
                                value={form.data.phone}
                                onChange={(event) =>
                                    form.setData('phone', event.target.value)
                                }
                                placeholder="Ej. 492 123 4567"
                                className={inputClass}
                            />

                            {form.errors.phone && (
                                <p className="text-sm text-destructive">
                                    {form.errors.phone}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="email"
                                className="text-sm font-medium text-foreground"
                            >
                                Correo electrónico del restaurante
                            </label>

                            <input
                                id="email"
                                type="email"
                                value={form.data.email}
                                onChange={(event) =>
                                    form.setData('email', event.target.value)
                                }
                                placeholder="contacto@restaurante.com"
                                className={inputClass}
                            />

                            {form.errors.email && (
                                <p className="text-sm text-destructive">
                                    {form.errors.email}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* ACCIONES */}

                    <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center justify-center rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                        >
                            Cancelar
                        </Link>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {form.processing
                                ? 'Creando...'
                                : 'Crear restaurante'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    );
}
