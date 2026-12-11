
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowUpRight,
    CheckCircle2,
    CircleAlert,
    Globe,
    Link2,
    Plus,
    ShieldCheck,
    Star,
    Trash2,
} from 'lucide-react';
import { FormEvent } from 'react';

type Restaurant = {
    id: string;
    name: string;
    slug: string;
    status: string;
};

type Domain = {
    id: string;
    hostname: string;
    type: 'platform_subdomain' | 'custom';
    verification_status: 'pending' | 'verified' | 'failed';
    verified_at: string | null;
    is_primary: boolean;
    created_at: string;
};

type Props = {
    restaurant: Restaurant;
    domains: Domain[];
};

const verificationLabels: Record<string, string> = {
    pending: 'Pendiente de verificación',
    verified: 'Verificado',
    failed: 'Verificación fallida',
};

export default function RestaurantDomains({
    restaurant,
    domains,
}: Props) {
    const form = useForm({
        hostname: '',
        type: 'custom',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        form.post(`/restaurants/${restaurant.id}/domains`, {
            preserveScroll: true,
            onSuccess: () => form.reset('hostname'),
        });
    };

    const deleteDomain = (domain: Domain) => {
        if (domain.is_primary) {
            window.alert(
                'No puedes eliminar el dominio principal. Primero debes establecer otro dominio como principal.',
            );
            return;
        }

        if (
            !window.confirm(
                `¿Seguro que deseas eliminar el dominio ${domain.hostname}?\n\nEsta acción no se puede deshacer.`,
            )
        ) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/domains/${domain.id}`,
            {
                preserveScroll: true,
            },
        );
    };

    const setPrimary = (domain: Domain) => {
        if (
            !window.confirm(
                `¿Quieres establecer ${domain.hostname} como dominio principal?`,
            )
        ) {
            return;
        }

        router.put(
            `/restaurants/${restaurant.id}/domains/${domain.id}/primary`,
            {},
            {
                preserveScroll: true,
            },
        );
    };

    const publicUrl = `/r/${restaurant.slug}`;

    return (
        <>
            <Head title={`Dominios - ${restaurant.name}`} />

            <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-4 sm:p-6 lg:p-8">
                <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                    <Link
                        href={`/restaurants/${restaurant.id}/admin`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        Volver a administración
                    </Link>

                    <div className="mt-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                        <div>
                            <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                <Globe className="size-6" />
                            </div>

                            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                                Presencia en internet
                            </p>

                            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                Dominios
                            </h1>

                            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                                Administra las direcciones desde las que tus
                                clientes podrán visitar {restaurant.name}.
                            </p>
                        </div>

                        <span
                            className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                restaurant.status === 'active'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300'
                                    : 'bg-amber-100 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300'
                            }`}
                        >
                            <span className="size-1.5 rounded-full bg-current" />
                            {restaurant.status === 'active'
                                ? 'Sitio publicado'
                                : 'Sitio en borrador'}
                        </span>
                    </div>
                </section>

                {/* Dirección pública actual */}

                <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                    <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-primary/10 p-3 text-primary">
                            <Link2 className="size-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                            <h2 className="font-semibold text-foreground">
                                Dirección pública de Spellloud
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Dirección temporal basada en el slug del
                                restaurante.
                            </p>

                            <div className="mt-4 flex flex-wrap items-center gap-3">
                                <code className="break-all rounded-lg bg-muted px-3 py-2 text-sm text-foreground">
                                    /r/{restaurant.slug}
                                </code>

                                {restaurant.status === 'active' && (
                                    <a
                                        href={publicUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                                    >
                                        Abrir sitio
                                        <ArrowUpRight className="size-4" />
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Registrar dominio */}

                <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-primary/10 p-3 text-primary">
                            <Plus className="size-5" />
                        </div>

                        <div>
                            <h2 className="font-semibold text-foreground">
                                Registrar un dominio
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Añade un subdominio de plataforma o un dominio
                                que hayas adquirido.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={submit} className="mt-6 space-y-5">
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="space-y-2">
                                <label
                                    htmlFor="hostname"
                                    className="text-sm font-medium text-foreground"
                                >
                                    Nombre del dominio
                                </label>

                                <input
                                    id="hostname"
                                    type="text"
                                    value={form.data.hostname}
                                    onChange={(event) =>
                                        form.setData(
                                            'hostname',
                                            event.target.value.toLowerCase(),
                                        )
                                    }
                                    placeholder="www.mirestaurante.com"
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                                    required
                                />

                                {form.errors.hostname && (
                                    <p className="text-sm text-destructive">
                                        {form.errors.hostname}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label
                                    htmlFor="type"
                                    className="text-sm font-medium text-foreground"
                                >
                                    Tipo de dominio
                                </label>

                                <select
                                    id="type"
                                    value={form.data.type}
                                    onChange={(event) =>
                                        form.setData('type', event.target.value)
                                    }
                                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                                >
                                    <option value="platform_subdomain">
                                        Subdominio de Spellloud
                                    </option>
                                    <option value="custom">
                                        Dominio personalizado
                                    </option>
                                </select>

                                {form.errors.type && (
                                    <p className="text-sm text-destructive">
                                        {form.errors.type}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">
                            <p className="font-medium text-foreground">
                                Importante
                            </p>
                            <p className="mt-1">
                                Registrar un dominio aquí no configura
                                automáticamente sus DNS ni lo conecta al
                                servidor. Primero quedará pendiente de
                                verificación.
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Plus className="size-4" />
                            {form.processing
                                ? 'Registrando...'
                                : 'Registrar dominio'}
                        </button>
                    </form>
                </section>

                {/* Dominios registrados */}

                <section className="space-y-4">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight text-foreground">
                            Dominios registrados
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Direcciones asociadas a este restaurante.
                        </p>
                    </div>

                    {domains.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
                            <Globe className="mx-auto size-9 text-muted-foreground" />

                            <h3 className="mt-4 font-semibold text-foreground">
                                Todavía no hay dominios registrados
                            </h3>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Cuando registres uno, aparecerá en esta sección.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {domains.map((domain) => (
                                <article
                                    key={domain.id}
                                    className="rounded-2xl border border-border bg-card p-5 shadow-sm"
                                >
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div className="rounded-xl bg-muted p-3 text-muted-foreground">
                                                <Globe className="size-5" />
                                            </div>

                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="break-all font-semibold text-foreground">
                                                        {domain.hostname}
                                                    </h3>

                                                    {domain.is_primary && (
                                                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-400/10 dark:text-amber-300">
                                                            <Star className="size-3" />
                                                            Principal
                                                        </span>
                                                    )}
                                                </div>

                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {domain.type ===
                                                    'platform_subdomain'
                                                        ? 'Subdominio de Spellloud'
                                                        : 'Dominio personalizado'}
                                                </p>

                                                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                                                    {domain.verification_status ===
                                                    'verified' ? (
                                                        <CheckCircle2 className="size-4 text-emerald-600" />
                                                    ) : (
                                                        <CircleAlert className="size-4 text-amber-600" />
                                                    )}

                                                    <span className="text-muted-foreground">
                                                        {verificationLabels[
                                                            domain.verification_status
                                                        ] ??
                                                            domain.verification_status}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                                            {domain.type === 'custom' && (
                                                <Link
                                                    href={`/restaurants/${restaurant.id}/domains/${domain.id}/verification`}
                                                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
                                                >
                                                    <ShieldCheck className="size-3.5" />
                                                    {domain.verification_status ===
                                                    'verified'
                                                        ? 'Ver detalles'
                                                        : 'Configurar verificación'}
                                                </Link>
                                            )}

                                            {domain.verification_status ===
                                                'verified' &&
                                                !domain.is_primary && (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setPrimary(domain)
                                                        }
                                                        className="rounded-lg border border-border px-3 py-2 text-xs font-semibold text-foreground transition hover:border-primary hover:text-primary"
                                                    >
                                                        Hacer principal
                                                    </button>
                                                )}

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    deleteDomain(domain)
                                                }
                                                disabled={domain.is_primary}
                                                title={
                                                    domain.is_primary
                                                        ? 'Primero establece otro dominio como principal'
                                                        : 'Eliminar dominio'
                                                }
                                                className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-destructive transition hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
                                            >
                                                <Trash2 className="size-3.5" />
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>

                {/* Publicación */}

                <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                    <div className="flex items-start gap-3">
                        <div className="rounded-xl bg-primary/10 p-3 text-primary">
                            <ShieldCheck className="size-5" />
                        </div>

                        <div>
                            <h2 className="font-semibold text-foreground">
                                Estado de publicación
                            </h2>

                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                La publicación controla si el restaurante
                                puede mostrarse mediante su dirección pública.
                                La conexión de dominios personalizados se
                                habilitará después de completar la verificación
                                y la resolución por hostname.
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 rounded-xl bg-muted/50 p-4">
                        <p className="text-sm font-semibold text-foreground">
                            {restaurant.status === 'active'
                                ? 'Tu sitio está publicado.'
                                : 'Tu sitio todavía está en borrador.'}
                        </p>

                        <p className="mt-1 text-sm text-muted-foreground">
                            {restaurant.status === 'active'
                                ? 'Los clientes pueden visitar la dirección pública basada en tu slug.'
                                : 'Puedes publicar el sitio cuando esté preparado.'}
                        </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                        {restaurant.status === 'draft' && (
                            <button
                                type="button"
                                onClick={() =>
                                    router.post(
                                        `/restaurants/${restaurant.id}/publish`,
                                        {},
                                        { preserveScroll: true },
                                    )
                                }
                                className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                            >
                                Publicar sitio - Diseño y características visibles del sitio en desarrollo
                            </button>
                        )}

                        {restaurant.status === 'active' && (
                            <button
                                type="button"
                                onClick={() => {
                                    if (
                                        window.confirm(
                                            '¿Quieres retirar la publicación de este sitio?',
                                        )
                                    ) {
                                        router.post(
                                            `/restaurants/${restaurant.id}/unpublish`,
                                            {},
                                            { preserveScroll: true },
                                        );
                                    }
                                }}
                                className="rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
                            >
                                Retirar publicación
                            </button>
                        )}
                    </div>
                </section>
            </main>
        </>
    );
}
