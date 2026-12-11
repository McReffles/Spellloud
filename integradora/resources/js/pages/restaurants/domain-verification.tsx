
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    CircleAlert,
    Copy,
    Globe,
    RefreshCw,
    ShieldCheck,
} from 'lucide-react';

type Restaurant = {
    id: string;
    name: string;
};

type Domain = {
    id: string;
    hostname: string;
    type: 'platform_subdomain' | 'custom';
    verification_status: 'pending' | 'verified' | 'failed';
    verification_token: string | null;
    verified_at: string | null;
};

type Props = {
    restaurant: Restaurant;
    domain: Domain;
};

export default function DomainVerification({
    restaurant,
    domain,
}: Props) {
    const recordName = `_spellloud-verification.${domain.hostname}`;

    const recordValue = domain.verification_token
        ? `spellloud-verification=${domain.verification_token}`
        : '';

    const copyValue = async (value: string) => {
        try {
            await navigator.clipboard.writeText(value);
            window.alert('Copiado al portapapeles.');
        } catch {
            window.alert(
                'No fue posible copiar automáticamente. Selecciona y copia el texto manualmente.',
            );
        }
    };

    const verifyDomain = () => {
        router.post(
            `/restaurants/${restaurant.id}/domains/${domain.id}/verify`,
            {},
            { preserveScroll: true },
        );
    };

    const regenerateToken = () => {
        if (
            !window.confirm(
                '¿Deseas generar un nuevo token? El token anterior dejará de ser válido y tendrás que actualizar el registro TXT.',
            )
        ) {
            return;
        }

        router.post(
            `/restaurants/${restaurant.id}/domains/${domain.id}/regenerate-verification`,
            {},
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title={`Verificar ${domain.hostname}`} />

            <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 sm:p-6 lg:p-8">
                <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                    <Link
                        href={`/restaurants/${restaurant.id}/domains`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        Volver a dominios
                    </Link>

                    <div className="mt-7 flex items-center gap-3">
                        <div className="rounded-2xl bg-primary/10 p-3 text-primary">
                            <ShieldCheck className="size-6" />
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                                Configuración del dominio
                            </p>
                            <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                                Verificación DNS
                            </h1>
                        </div>
                    </div>

                    <div className="mt-6 rounded-2xl bg-muted/50 p-4">
                        <p className="text-sm text-muted-foreground">
                            Restaurante
                        </p>
                        <p className="mt-1 font-semibold text-foreground">
                            {restaurant.name}
                        </p>

                        <div className="mt-4 flex items-center gap-2">
                            <Globe className="size-4 text-primary" />
                            <span className="break-all font-semibold text-foreground">
                                {domain.hostname}
                            </span>
                        </div>
                    </div>
                </section>

                {/* Estado de verificación */}

                <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                    <div className="flex items-start gap-3">
                        {domain.verification_status === 'verified' ? (
                            <CheckCircle2 className="mt-0.5 size-6 text-emerald-600" />
                        ) : (
                            <CircleAlert className="mt-0.5 size-6 text-amber-600" />
                        )}

                        <div>
                            <h2 className="font-semibold text-foreground">
                                {domain.verification_status === 'verified'
                                    ? 'Dominio verificado'
                                    : 'Dominio pendiente de verificación'}
                            </h2>

                            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                {domain.verification_status === 'verified'
                                    ? 'Spellloud ha confirmado que tienes acceso a la configuración DNS de este dominio.'
                                    : 'Necesitas añadir un registro TXT en tu proveedor DNS para demostrar que controlas este dominio.'}
                            </p>

                            {domain.verified_at && (
                                <p className="mt-2 text-xs text-muted-foreground">
                                    Verificado el:{' '}
                                    {new Date(
                                        domain.verified_at,
                                    ).toLocaleString()}
                                </p>
                            )}
                        </div>
                    </div>
                </section>

                {/* Instrucciones DNS */}

                {domain.verification_status !== 'verified' && (
                    <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                        <h2 className="text-lg font-bold text-foreground">
                            Configurar registro TXT
                        </h2>

                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            Accede al panel donde administras los DNS de tu
                            dominio. Puede ser el panel de tu registrador o
                            proveedor DNS. Crea un nuevo registro de tipo TXT
                            utilizando exactamente los siguientes valores.
                        </p>

                        <div className="mt-6 space-y-5">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-foreground">
                                    Tipo de registro
                                </label>

                                <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3">
                                    <code className="text-sm font-semibold text-foreground">
                                        TXT
                                    </code>
                                    <button
                                        type="button"
                                        onClick={() => copyValue('TXT')}
                                        className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                        aria-label="Copiar tipo"
                                    >
                                        <Copy className="size-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-foreground">
                                    Nombre / Host
                                </label>

                                <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-3">
                                    <code className="min-w-0 flex-1 break-all text-sm text-foreground">
                                        {recordName}
                                    </code>

                                    <button
                                        type="button"
                                        onClick={() => copyValue(recordName)}
                                        className="shrink-0 rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
                                        aria-label="Copiar nombre del registro"
                                    >
                                        <Copy className="size-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-foreground">
                                    Valor / Contenido
                                </label>

                                <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-3">
                                    <code className="min-w-0 flex-1 break-all text-sm text-foreground">
                                        {recordValue || 'No hay token generado'}
                                    </code>

                                    <button
                                        type="button"
                                        disabled={!recordValue}
                                        onClick={() => copyValue(recordValue)}
                                        className="shrink-0 rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-40"
                                        aria-label="Copiar valor del registro"
                                    >
                                        <Copy className="size-4" />
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-foreground">
                                    TTL
                                </label>

                                <div className="rounded-xl border border-border bg-muted/40 p-3">
                                    <code className="text-sm text-foreground">
                                        Automático o 3600 segundos
                                    </code>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-400/20 dark:bg-amber-400/5">
                            <p className="text-sm font-semibold text-amber-900 dark:text-amber-200">
                                Importante
                            </p>
                            <p className="mt-1 text-sm leading-relaxed text-amber-800 dark:text-amber-100/80">
                                No elimines otros registros DNS de tu dominio.
                                Añade este registro TXT como uno nuevo. La
                                propagación puede tardar dependiendo de tu
                                proveedor.
                            </p>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={verifyDomain}
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                            >
                                <ShieldCheck className="size-4" />
                                Verificar dominio
                            </button>

                            <button
                                type="button"
                                onClick={regenerateToken}
                                className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-3 text-sm font-semibold text-foreground transition hover:bg-muted"
                            >
                                <RefreshCw className="size-4" />
                                Generar nuevo token
                            </button>
                        </div>
                    </section>
                )}

                {domain.verification_status === 'verified' && (
                    <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-400/20 dark:bg-emerald-400/5">
                        <div className="flex items-start gap-3">
                            <CheckCircle2 className="size-6 shrink-0 text-emerald-600" />
                            <div>
                                <h2 className="font-semibold text-emerald-900 dark:text-emerald-200">
                                    Propiedad confirmada
                                </h2>
                                <p className="mt-1 text-sm text-emerald-800 dark:text-emerald-100/80">
                                    Ya puedes regresar a la administración
                                    de dominios y establecer esta dirección
                                    como principal.
                                </p>
                                <Link
                                    href={`/restaurants/${restaurant.id}/domains`}
                                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 underline dark:text-emerald-200"
                                >
                                    Volver a dominios
                                    <ArrowLeft className="size-4 rotate-180" />
                                </Link>
                            </div>
                        </div>
                    </section>
                )}
            </main>
        </>
    );
}
