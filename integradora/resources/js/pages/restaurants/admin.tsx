
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowUpRight,
    Building2,
    Globe,
    LayoutGrid,
    MapPin,
    Palette,
    Settings2,
    ShieldCheck,
    Store,
    Users,
    Wallet,
    Clock3,
    Mail,
    Phone,
    Hash,
} from 'lucide-react';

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
    created_at: string;
};

type Membership = {
    role: string;
    status: string;
};

type Props = {
    restaurant: Restaurant;
    membership: Membership;
};

const roleNames: Record<string, string> = {
    owner: 'Propietario',
    manager: 'Administrador',
    staff: 'Personal',
    cook: 'Cocinero',
};

const statusNames: Record<string, string> = {
    draft: 'Borrador',
    active: 'Activo',
    suspended: 'Suspendido',
    inactive: 'Inactivo',
};

const statusStyles: Record<string, string> = {
    draft: 'bg-amber-100 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300',
    active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/10 dark:text-emerald-300',
    suspended: 'bg-red-100 text-red-800 dark:bg-red-400/10 dark:text-red-300',
    inactive: 'bg-muted text-muted-foreground',
};

export default function RestaurantAdmin({
    restaurant,
    membership,
}: Props) {
    const status = statusNames[restaurant.status] ?? restaurant.status;
    const role = roleNames[membership.role] ?? membership.role;

    const sections = [
        {
            title: 'Información general',
            description: 'Nombre, descripción y datos de contacto.',
            action: 'Configurar restaurante',
            href: `/restaurants/${restaurant.id}/settings`,
            icon: Settings2,
            color: 'bg-orange-100 text-orange-700 dark:bg-orange-400/10 dark:text-orange-300',
        },
        {
            title: 'Sucursales',
            description: 'Administra sucursales, ubicaciones y estados.',
            action: 'Configurar sucursales',
            href: `/restaurants/${restaurant.id}/branches`,
            icon: MapPin,
            color: 'bg-blue-100 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300',
        },
        {
            title: 'Personal',
            description: 'Administra colaboradores y sus permisos.',
            action: 'Administrar personal',
            href: `/restaurants/${restaurant.id}/staff`,
            icon: Users,
            color: 'bg-violet-100 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300',
        },
        {
            title: 'Catálogo',
            description: 'Categorías, productos y modificadores.',
            action: 'Administrar catálogo',
            href: `/restaurants/${restaurant.id}/categories`,
            icon: LayoutGrid,
            color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300',
        },
        {
            title: 'Diseño del sitio',
            description: 'Personaliza los colores, la portada y la apariencia de tu restaurante.',
            action: 'Personalizar sitio',
            href: `/restaurants/${restaurant.id}/site`,
            icon: Palette,
            color: 'bg-pink-100 text-pink-700 dark:bg-pink-400/10 dark:text-pink-300',
        },
        {
            title: 'Dominios',
            description: 'Administra tus dominios y controla la publicación del sitio.',
            action: 'Administrar dominios',
            href: `/restaurants/${restaurant.id}/domains`,
            icon: Globe,
            color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300',
        },
        {
            title: 'Modificadores',
            description: 'Extras, ingredientes y opciones de personalización.',
            action: 'Administrar modificadores',
            href: `/restaurants/${restaurant.id}/modifiers`,
            icon: Wallet,
            color: 'bg-amber-100 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300',
        },

    ];


    return (
        <>
            <Head title={`${restaurant.name} - Administración`} />

            <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-8 p-4 sm:p-6 lg:p-8">
                {/* Encabezado */}
                <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                    <div className="absolute -right-16 -top-24 size-64 rounded-full bg-primary/10 blur-3xl" />

                    <div className="relative">
                        <Link
                            href="/dashboard"
                            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                        >
                            <ArrowLeft className="size-4" />
                            Volver a mis restaurantes
                        </Link>

                        <div className="mt-7 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                            <div className="flex items-start gap-4">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:size-16">
                                    <Store className="size-7 sm:size-8" />
                                </div>

                                <div className="min-w-0">
                                    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                                        Administración del restaurante
                                    </p>

                                    <h1 className="break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                        {restaurant.name}
                                    </h1>

                                    <p className="mt-2 text-sm text-muted-foreground">
                                        Gestiona la configuración y las
                                        operaciones de tu restaurante desde
                                        un solo lugar.
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 lg:pb-1">
                                <span
                                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[restaurant.status] ?? statusStyles.inactive}`}
                                >
                                    <span className="size-1.5 rounded-full bg-current" />
                                    {status}
                                </span>

                                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground">
                                    <ShieldCheck className="size-3.5 text-primary" />
                                    {role}
                                </span>

                                {restaurant.status === 'active' ? (
                                    <Link
                                        href={`/r/${restaurant.slug}`}
                                        className="
                                            inline-flex items-center justify-center gap-2
                                            rounded-full bg-primary px-4 py-2
                                            text-sm font-semibold text-primary-foreground
                                            shadow-sm transition-all
                                            hover:-translate-y-0.5 hover:shadow-md
                                        "
                                    >
                                        Ver sitio público
                                        <ArrowUpRight className="size-4" />
                                    </Link>
                                ) : (
                                    <span
                                        className="
                                            inline-flex items-center gap-2
                                            rounded-full border border-border
                                            bg-muted px-4 py-2 text-sm
                                            font-medium text-muted-foreground
                                        "
                                        title="Activa tu restaurante para acceder al sitio público"
                                    >
                                        Sitio no publicado
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Indicadores */}
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-muted-foreground">
                                Estado del restaurante
                            </p>
                            <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                                <Building2 className="size-5" />
                            </div>
                        </div>

                        <p className="mt-4 text-2xl font-bold text-foreground">
                            {status}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Estado actual de tu restaurante
                        </p>
                    </article>

                    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-muted-foreground">
                                Moneda de operación
                            </p>
                            <div className="rounded-xl bg-amber-100 p-2.5 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
                                <Wallet className="size-5" />
                            </div>
                        </div>

                        <p className="mt-4 text-2xl font-bold text-foreground">
                            {restaurant.currency}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Moneda configurada para el restaurante
                        </p>
                    </article>

                    <article className="rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-md sm:col-span-2 xl:col-span-1">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-muted-foreground">
                                Tu puesto
                            </p>
                            <div className="rounded-xl bg-violet-100 p-2.5 text-violet-700 dark:bg-violet-400/10 dark:text-violet-300">
                                <ShieldCheck className="size-5" />
                            </div>
                        </div>

                        <p className="mt-4 text-2xl font-bold text-foreground">
                            {role}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Tu rol dentro de este restaurante
                        </p>
                    </article>
                </section>

                {/* Administración */}
                <section className="space-y-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                            Centro de control
                        </p>

                        <h2 className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                            Administración
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Selecciona una sección para administrar tu
                            restaurante.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                        {sections.map((section) => {
                            const Icon = section.icon;

                            return (
                                <Link
                                    key={section.title}
                                    href={section.href}
                                    className="
                                        group flex min-h-52 flex-col
                                        rounded-2xl border border-border
                                        bg-card p-5 shadow-sm
                                        transition-all duration-200
                                        hover:-translate-y-1
                                        hover:border-primary/40
                                        hover:shadow-lg
                                    "
                                >
                                    <div className="flex items-start justify-between">
                                        <div className={`rounded-xl p-3 ${section.color}`}>
                                            <Icon className="size-5" />
                                        </div>

                                        <ArrowUpRight className="size-5 text-muted-foreground transition-all duration-200 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-primary" />
                                    </div>

                                    <h3 className="mt-5 font-semibold text-foreground">
                                        {section.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                        {section.description}
                                    </p>

                                    <p className="mt-auto pt-5 text-sm font-semibold text-primary">
                                        {section.action}
                                    </p>
                                </Link>
                            );
                        })}
{/* 
                        {upcomingSections.map((section) => {
                            const Icon = section.icon;

                            return (
                                <article
                                    key={section.title}
                                    className="flex min-h-52 flex-col rounded-2xl border border-dashed border-border bg-muted/30 p-5"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="rounded-xl bg-muted p-3 text-muted-foreground">
                                            <Icon className="size-5" />
                                        </div>

                                        <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Próximamente
                                        </span>
                                    </div>

                                    <h3 className="mt-5 font-semibold text-foreground">
                                        {section.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                        {section.description}
                                    </p>
                                </article>
                            );
                        })} */}
                    </div>
                </section>

                {/* Información del restaurante */}
                <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <div className="border-b border-border bg-muted/40 px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
                                <Building2 className="size-5" />
                            </div>

                            <div>
                                <h2 className="font-semibold text-foreground">
                                    Información del restaurante
                                </h2>

                                <p className="mt-0.5 text-xs text-muted-foreground">
                                    Datos generales y configuración actual
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-px bg-border sm:grid-cols-2 xl:grid-cols-3">
                        <InfoItem
                            icon={Hash}
                            label="Identificador"
                            value={restaurant.id}
                            breakAll
                        />

                        <InfoItem
                            icon={Store}
                            label="Slug"
                            value={restaurant.slug}
                        />

                        <InfoItem
                            icon={Phone}
                            label="Teléfono"
                            value={restaurant.phone || 'No configurado'}
                        />

                        <InfoItem
                            icon={Mail}
                            label="Correo electrónico"
                            value={restaurant.email || 'No configurado'}
                            breakAll
                        />

                        <InfoItem
                            icon={Clock3}
                            label="Zona horaria"
                            value={restaurant.timezone}
                        />

                        <InfoItem
                            icon={Wallet}
                            label="Moneda"
                            value={restaurant.currency}
                        />
                    </div>
                </section>
            </div>
        </>
    );
}

function InfoItem({
    icon: Icon,
    label,
    value,
    breakAll = false,
}: {
    icon: React.ElementType;
    label: string;
    value: string;
    breakAll?: boolean;
}) {
    return (
        <div className="flex min-w-0 gap-3 bg-card p-5 sm:p-6">
            <div className="mt-0.5 shrink-0 text-muted-foreground">
                <Icon className="size-4" />
            </div>

            <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                    {label}
                </p>

                <p
                    className={`mt-1 text-sm font-medium text-foreground ${breakAll ? 'break-all' : 'break-words'
                        }`}
                >
                    {value}
                </p>
            </div>
        </div>
    );
}
