
import { Head, Link } from '@inertiajs/react';
import { dashboard } from '@/routes';

type Restaurant = {
    id: string;
    name: string;
    slug: string;
    status: string;
    currency: string;
    created_at: string;
};

type RestaurantMembership = {
    id: string;
    role: string;
    status: string;
    joined_at: string | null;
    restaurant: Restaurant;
};

type Props = {
    memberships: RestaurantMembership[];
};

function getRestaurantStatus(status: string) {
    const statuses: Record<string, string> = {
        draft: 'Borrador',
        active: 'Activo',
        suspended: 'Suspendido',
        inactive: 'Inactivo',
    };

    return statuses[status] ?? status;
}

function getRoleName(role: string) {
    const roles: Record<string, string> = {
        owner: 'Propietario',
        manager: 'Administrador',
        staff: 'Personal',
    };

    return roles[role] ?? role;
}

export default function Dashboard({ memberships }: Props) {
    return (
        <>
            <Head title="Panel de administración" />

            <div className="flex h-full flex-1 flex-col gap-6 p-4 md:p-6">
                <div>
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-semibold tracking-tight">
                                Mis restaurantes
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Administra los restaurantes asociados a tu cuenta.
                            </p>
                        </div>

                        <Link
                            href="/restaurants/create"
                            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                        >
                            Crear restaurante
                        </Link>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="rounded-xl border bg-card p-5">
                        <p className="text-sm text-muted-foreground">
                            Restaurantes asociados
                        </p>

                        <p className="mt-2 text-3xl font-semibold">
                            {memberships.length}
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <p className="text-sm text-muted-foreground">
                            Restaurantes activos
                        </p>

                        <p className="mt-2 text-3xl font-semibold">
                            {
                                memberships.filter(
                                    (membership) =>
                                        membership.restaurant.status ===
                                        'active',
                                ).length
                            }
                        </p>
                    </div>

                    <div className="rounded-xl border bg-card p-5">
                        <p className="text-sm text-muted-foreground">
                            Restaurantes en borrador
                        </p>

                        <p className="mt-2 text-3xl font-semibold">
                            {
                                memberships.filter(
                                    (membership) =>
                                        membership.restaurant.status ===
                                        'draft',
                                ).length
                            }
                        </p>
                    </div>
                </div>

                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold">
                            Tus restaurantes
                        </h2>

                        <p className="text-sm text-muted-foreground">
                            Restaurantes en los que tienes una membresía
                            activa.
                        </p>
                    </div>

                    {memberships.length === 0 ? (
                        <div className="rounded-xl border border-dashed p-8 text-center">
                            <h3 className="font-medium">
                                No tienes restaurantes asociados
                            </h3>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Cuando tengas acceso a un restaurante,
                                aparecerá aquí.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {memberships.map((membership) => (
                                <Link
                                    key={membership.id}
                                    href={`/restaurants/${membership.restaurant.id}/admin`}
                                    className="block rounded-xl border bg-card p-5 transition-colors hover:bg-accent/30"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <h3 className="truncate text-lg font-semibold">
                                                {membership.restaurant.name}
                                            </h3>

                                            <p className="mt-1 truncate text-sm text-muted-foreground">
                                                {membership.restaurant.slug}
                                            </p>
                                        </div>

                                        <span className="shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium">
                                            {getRestaurantStatus(
                                                membership.restaurant.status,
                                            )}
                                        </span>
                                    </div>

                                    <div className="mt-6 space-y-2 border-t pt-4 text-sm">
                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">
                                                Tu rol
                                            </span>

                                            <span className="font-medium">
                                                {getRoleName(membership.role)}
                                            </span>
                                        </div>

                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">
                                                Moneda
                                            </span>

                                            <span className="font-medium">
                                                {membership.restaurant.currency}
                                            </span>
                                        </div>

                                        <div className="flex justify-between gap-2">
                                            <span className="text-muted-foreground">
                                                Fecha de creación
                                            </span>

                                            <span className="font-medium">
                                                {new Date(
                                                    membership.restaurant.created_at,
                                                ).toLocaleDateString('es-MX')}
                                            </span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
