
import { Head, Link, useForm } from '@inertiajs/react';

interface Restaurant {
    id: string;
    name: string;
    slug: string;
    description: string | null;
}

interface Theme {
    theme: string;
    configuration: Record<string, any> | null;
    custom_css: string | null;
}

interface Props {
    restaurant: Restaurant;
    theme: Theme;
}

export default function SiteEditor({ restaurant, theme }: Props) {
    const configuration = theme.configuration ?? {};

    const { data, setData, put, processing, errors } = useForm({
        theme: theme.theme || 'default',
        configuration: {
            primary_color: configuration.primary_color || '#FF6A2A',
            background_color: configuration.background_color || '#F6F1EA',
            text_color: configuration.text_color || '#4B2E2A',
            accent_color: configuration.accent_color || '#FFD0A3',
            font_family: configuration.font_family || 'Inter',
            hero_title:
                configuration.hero_title || `Bienvenido a ${restaurant.name}`,
            hero_subtitle:
                configuration.hero_subtitle ||
                restaurant.description ||
                'Descubre nuestro menú y disfruta de nuestros productos.',
            hero_image_url: configuration.hero_image_url || '',
            button_text: configuration.button_text || 'Ver menú',
        },
        custom_css: theme.custom_css || '',
    });

    const updateConfiguration = (
        field: keyof typeof data.configuration,
        value: string
    ) => {
        setData('configuration', {
            ...data.configuration,
            [field]: value,
        });
    };

    const save = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        put(`/restaurants/${restaurant.id}/site`);
    };

    return (
        <>
            <Head title={`Diseño del sitio - ${restaurant.name}`} />

            <div className="min-h-screen bg-background text-foreground">
                <div className="border-b border-border bg-card">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-5">
                        <div>
                            <Link
                                href={`/restaurants/${restaurant.id}/admin`}
                                className="text-sm text-muted-foreground transition hover:text-primary"
                            >
                                ← Volver a administración
                            </Link>

                            <h1 className="mt-2 text-2xl font-semibold">
                                Diseño del sitio
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Personaliza la apariencia de {restaurant.name}.
                            </p>
                        </div>

                        <button
                            type="submit"
                            form="site-editor-form"
                            disabled={processing}
                            className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
                        >
                            {processing ? 'Guardando...' : 'Guardar diseño'}
                        </button>
                    </div>
                </div>

                <form
                    id="site-editor-form"
                    onSubmit={save}
                    className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-[380px_minmax(0,1fr)]"
                >
                    {/* PANEL DE CONFIGURACIÓN */}

                    <div className="space-y-6">
                        <section className="rounded-xl border border-border bg-card p-5">
                            <h2 className="font-semibold">
                                Apariencia general
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Selecciona los colores y la tipografía de tu sitio.
                            </p>

                            <div className="mt-5 space-y-4">
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Color principal
                                    </label>

                                    <div className="flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={data.configuration.primary_color}
                                            onChange={(e) =>
                                                updateConfiguration(
                                                    'primary_color',
                                                    e.target.value
                                                )
                                            }
                                            className="h-10 w-14 cursor-pointer rounded border border-border bg-transparent"
                                        />

                                        <span className="text-sm text-muted-foreground">
                                            {data.configuration.primary_color}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Color de fondo
                                    </label>

                                    <div className="flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={data.configuration.background_color}
                                            onChange={(e) =>
                                                updateConfiguration(
                                                    'background_color',
                                                    e.target.value
                                                )
                                            }
                                            className="h-10 w-14 cursor-pointer rounded border border-border bg-transparent"
                                        />

                                        <span className="text-sm text-muted-foreground">
                                            {data.configuration.background_color}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Color del texto
                                    </label>

                                    <div className="flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={data.configuration.text_color}
                                            onChange={(e) =>
                                                updateConfiguration(
                                                    'text_color',
                                                    e.target.value
                                                )
                                            }
                                            className="h-10 w-14 cursor-pointer rounded border border-border bg-transparent"
                                        />

                                        <span className="text-sm text-muted-foreground">
                                            {data.configuration.text_color}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Color secundario
                                    </label>

                                    <div className="flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={data.configuration.accent_color}
                                            onChange={(e) =>
                                                updateConfiguration(
                                                    'accent_color',
                                                    e.target.value
                                                )
                                            }
                                            className="h-10 w-14 cursor-pointer rounded border border-border bg-transparent"
                                        />

                                        <span className="text-sm text-muted-foreground">
                                            {data.configuration.accent_color}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Tipografía
                                    </label>

                                    <select
                                        value={data.configuration.font_family}
                                        onChange={(e) =>
                                            updateConfiguration(
                                                'font_family',
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                                    >
                                        <option value="Inter">Inter</option>
                                        <option value="Arial">Arial</option>
                                        <option value="Georgia">Georgia</option>
                                        <option value="Roboto">Roboto</option>
                                        <option value="Poppins">Poppins</option>
                                    </select>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-xl border border-border bg-card p-5">
                            <h2 className="font-semibold">
                                Portada del restaurante
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Configura el contenido principal de tu página.
                            </p>

                            <div className="mt-5 space-y-4">
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Título principal
                                    </label>

                                    <input
                                        type="text"
                                        value={data.configuration.hero_title}
                                        onChange={(e) =>
                                            updateConfiguration(
                                                'hero_title',
                                                e.target.value
                                            )
                                        }
                                        maxLength={150}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Descripción
                                    </label>

                                    <textarea
                                        value={data.configuration.hero_subtitle}
                                        onChange={(e) =>
                                            updateConfiguration(
                                                'hero_subtitle',
                                                e.target.value
                                            )
                                        }
                                        rows={4}
                                        maxLength={1000}
                                        className="w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        URL de imagen de portada
                                    </label>

                                    <input
                                        type="url"
                                        value={data.configuration.hero_image_url}
                                        onChange={(e) =>
                                            updateConfiguration(
                                                'hero_image_url',
                                                e.target.value
                                            )
                                        }
                                        placeholder="https://ejemplo.com/imagen.jpg"
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                                    />

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Utiliza una dirección HTTPS de una imagen.
                                    </p>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Texto del botón
                                    </label>

                                    <input
                                        type="text"
                                        value={data.configuration.button_text}
                                        onChange={(e) =>
                                            updateConfiguration(
                                                'button_text',
                                                e.target.value
                                            )
                                        }
                                        maxLength={40}
                                        className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm"
                                    />
                                </div>
                            </div>
                        </section>

                        <section className="rounded-xl border border-border bg-card p-5">
                            <h2 className="font-semibold">
                                Personalización avanzada
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                CSS adicional para personalizar detalles del sitio.
                            </p>

                            <textarea
                                value={data.custom_css}
                                onChange={(e) =>
                                    setData('custom_css', e.target.value)
                                }
                                rows={7}
                                maxLength={20000}
                                placeholder="/* Estilos personalizados */"
                                className="mt-4 w-full resize-y rounded-lg border border-border bg-background px-3 py-2.5 font-mono text-xs"
                            />

                            <p className="mt-2 text-xs text-muted-foreground">
                                El CSS se guardará, pero no se ejecutará en esta vista previa.
                                Antes de publicarlo deberá validarse y aislarse.
                            </p>
                        </section>

                        <div className="rounded-xl border border-border bg-card p-4">
                            <p className="text-sm text-muted-foreground">
                                Los cambios se guardan en la configuración visual
                                del restaurante. Todavía no se publican en un
                                dominio público.
                            </p>
                        </div>

                        {Object.keys(errors).length > 0 && (
                            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                                Revisa los campos: hay errores que impiden guardar.
                            </div>
                        )}
                    </div>

                    {/* VISTA PREVIA */}

                    <div className="min-w-0">
                        <div className="sticky top-6">
                            <div className="mb-3 flex items-center justify-between">
                                <div>
                                    <h2 className="font-semibold">
                                        Vista previa
                                    </h2>

                                    <p className="text-sm text-muted-foreground">
                                        Así podría verse tu sitio público.
                                    </p>
                                </div>

                                <span className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
                                    Vista de escritorio
                                </span>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
                                <div
                                    className="flex min-h-[650px] flex-col"
                                    style={{
                                        backgroundColor:
                                            data.configuration.background_color,
                                        color: data.configuration.text_color,
                                        fontFamily:
                                            data.configuration.font_family,
                                    }}
                                >
                                    {/* ENCABEZADO */}

                                    <header className="flex items-center justify-between border-b border-black/10 px-6 py-5">
                                        <div className="text-lg font-bold">
                                            {restaurant.name}
                                        </div>

                                        <div className="flex items-center gap-5 text-sm">
                                            <span>Inicio</span>
                                            <span>Menú</span>
                                            <span>Contacto</span>
                                        </div>
                                    </header>

                                    {/* PORTADA */}

                                    <section
                                        className="relative flex min-h-[390px] flex-col justify-center px-8 py-16 md:px-16"
                                        style={{
                                            backgroundImage: data.configuration
                                                .hero_image_url
                                                ? `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url("${data.configuration.hero_image_url}")`
                                                : undefined,
                                            backgroundSize: 'cover',
                                            backgroundPosition: 'center',
                                            backgroundColor:
                                                data.configuration.accent_color,
                                            color: data.configuration.hero_image_url
                                                ? '#FFFFFF'
                                                : data.configuration.text_color,
                                        }}
                                    >
                                        <div className="relative max-w-xl">
                                            <p className="mb-4 text-sm font-semibold uppercase tracking-widest opacity-80">
                                                Bienvenido
                                            </p>

                                            <h2 className="text-4xl font-bold leading-tight md:text-5xl">
                                                {data.configuration.hero_title}
                                            </h2>

                                            <p className="mt-5 max-w-lg text-base leading-relaxed opacity-90">
                                                {data.configuration.hero_subtitle}
                                            </p>

                                            <button
                                                type="button"
                                                className="mt-8 rounded-lg px-6 py-3 text-sm font-semibold"
                                                style={{
                                                    backgroundColor:
                                                        data.configuration.primary_color,
                                                    color: '#FFFFFF',
                                                }}
                                            >
                                                {data.configuration.button_text}
                                            </button>
                                        </div>
                                    </section>

                                    {/* SECCIÓN DE MENÚ */}

                                    <section className="px-8 py-14 md:px-16">
                                        <div className="mx-auto max-w-3xl text-center">
                                            <h3 className="text-2xl font-bold">
                                                Nuestro menú
                                            </h3>

                                            <p className="mt-3 text-sm opacity-70">
                                                Explora nuestros productos y
                                                encuentra algo que te encante.
                                            </p>

                                            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3">
                                                {['Producto destacado', 'Especialidad de la casa', 'Favorito de nuestros clientes'].map(
                                                    (item) => (
                                                        <div
                                                            key={item}
                                                            className="rounded-xl border border-black/10 p-5 text-left"
                                                        >
                                                            <div
                                                                className="mb-4 flex h-24 items-center justify-center rounded-lg"
                                                                style={{
                                                                    backgroundColor:
                                                                        data.configuration.accent_color,
                                                                }}
                                                            />

                                                            <p className="text-sm font-semibold">
                                                                {item}
                                                            </p>

                                                            <p className="mt-2 text-xs opacity-60">
                                                                Descripción del producto
                                                            </p>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    </section>

                                    {/* PIE DE PÁGINA */}

                                    <footer
                                        className="mt-auto px-6 py-6 text-center text-sm"
                                        style={{
                                            backgroundColor:
                                                data.configuration.text_color,
                                            color: data.configuration.background_color,
                                        }}
                                    >
                                        {restaurant.name}
                                    </footer>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </>
    );
}
