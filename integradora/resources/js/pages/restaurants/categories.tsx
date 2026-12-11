
import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface Restaurant {
    id: string;
    name: string;
    slug: string;
}

interface Category {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    sort_order: number;
    is_active: boolean;
    products_count: number;
}

interface PaginatedCategories {
    data: Category[];
    current_page: number;
    last_page: number;
    total: number;
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
}

interface Props {
    restaurant: Restaurant;
    categories: PaginatedCategories;
}

const inputClass =
    'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15';

const buttonPrimary =
    'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50';

const buttonSecondary =
    'inline-flex items-center justify-center rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent';

export default function Categories({ restaurant, categories }: Props) {
    const [editingCategory, setEditingCategory] = useState<Category | null>(
        null,
    );

    const form = useForm({
        name: '',
        description: '',
        sort_order: 0,
        is_active: true,
    });

    const resetForm = () => {
        form.reset();
        form.clearErrors();
        setEditingCategory(null);
    };

    const startEditing = (category: Category) => {
        setEditingCategory(category);

        form.setData({
            name: category.name,
            description: category.description ?? '',
            sort_order: category.sort_order,
            is_active: category.is_active,
        });

        form.clearErrors();
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (editingCategory) {
            form.put(
                `/restaurants/${restaurant.id}/categories/${editingCategory.id}`,
                {
                    preserveScroll: true,
                    onSuccess: resetForm,
                },
            );
        } else {
            form.post(`/restaurants/${restaurant.id}/categories`, {
                preserveScroll: true,
                onSuccess: resetForm,
            });
        }
    };

    const toggleStatus = (category: Category) => {
        router.put(
            `/restaurants/${restaurant.id}/categories/${category.id}`,
            {
                name: category.name,
                description: category.description,
                sort_order: category.sort_order,
                is_active: !category.is_active,
            },
            {
                preserveScroll: true,
            },
        );
    };

    const deleteCategory = (category: Category) => {
        if (
            !confirm(
                `¿Estás seguro de eliminar la categoría "${category.name}"?`,
            )
        ) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/categories/${category.id}`,
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <>
            <Head title={`Categorías - ${restaurant.name}`} />

            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8">
                {/* ENCABEZADO */}

                <div className="space-y-4">
                    <Link
                        href={`/restaurants/${restaurant.id}/admin`}
                        className="inline-flex text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                        ← Volver al restaurante
                    </Link>

                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                Categorías
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Organiza los productos de {restaurant.name}.
                            </p>
                        </div>

                        <div className="rounded-lg border border-border bg-card px-4 py-2.5 text-sm text-muted-foreground">
                            Total:{' '}
                            <strong className="text-foreground">
                                {categories.total}
                            </strong>
                        </div>
                    </div>

                    <Link
                        href={`/restaurants/${restaurant.id}/products`}
                        className="inline-flex items-center rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent"
                    >
                        Administrar productos →
                    </Link>
                </div>

                {/* CONTENIDO */}

                <div className="grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
                    {/* FORMULARIO */}

                    <section className="rounded-xl border border-border bg-card p-5">
                        <div className="border-b border-border pb-4">
                            <h2 className="font-semibold text-foreground">
                                {editingCategory
                                    ? 'Editar categoría'
                                    : 'Nueva categoría'}
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                {editingCategory
                                    ? 'Modifica los datos de esta categoría.'
                                    : 'Completa los datos para agregar una categoría.'}
                            </p>
                        </div>

                        <form onSubmit={submit} className="mt-5 space-y-4">
                            {/* NOMBRE */}

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">
                                    Nombre
                                </label>

                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={(e) =>
                                        form.setData('name', e.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Ej. Hamburguesas"
                                    required
                                />

                                {form.errors.name && (
                                    <p className="mt-1.5 text-sm text-destructive">
                                        {form.errors.name}
                                    </p>
                                )}
                            </div>

                            {/* DESCRIPCIÓN */}

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">
                                    Descripción
                                </label>

                                <textarea
                                    value={form.data.description}
                                    onChange={(e) =>
                                        form.setData(
                                            'description',
                                            e.target.value,
                                        )
                                    }
                                    className={`${inputClass} resize-y`}
                                    rows={3}
                                    placeholder="Descripción opcional"
                                />

                                {form.errors.description && (
                                    <p className="mt-1.5 text-sm text-destructive">
                                        {form.errors.description}
                                    </p>
                                )}
                            </div>

                            {/* ORDEN */}

                            <div>
                                <label className="mb-1.5 block text-sm font-medium text-foreground">
                                    Orden
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    value={form.data.sort_order}
                                    onChange={(e) =>
                                        form.setData(
                                            'sort_order',
                                            Number(e.target.value),
                                        )
                                    }
                                    className={inputClass}
                                />

                                <p className="mt-1.5 text-xs text-muted-foreground">
                                    Determina la posición de la categoría en el catálogo.
                                </p>
                            </div>

                            {/* ESTADO */}

                            <label className="flex items-center gap-2 text-sm text-foreground">
                                <input
                                    type="checkbox"
                                    checked={form.data.is_active}
                                    onChange={(e) =>
                                        form.setData(
                                            'is_active',
                                            e.target.checked,
                                        )
                                    }
                                    className="size-4 rounded border-border accent-primary"
                                />
                                Categoría activa
                            </label>

                            {/* ACCIONES */}

                            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className={buttonPrimary}
                                >
                                    {form.processing
                                        ? 'Guardando...'
                                        : editingCategory
                                          ? 'Guardar cambios'
                                          : 'Crear categoría'}
                                </button>

                                {editingCategory && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className={buttonSecondary}
                                    >
                                        Cancelar
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>

                    {/* LISTADO */}

                    <section className="overflow-hidden rounded-xl border border-border bg-card">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                            <div>
                                <h2 className="font-semibold text-foreground">
                                    Categorías registradas
                                </h2>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Categorías disponibles para este restaurante.
                                </p>
                            </div>

                            <span className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                                {categories.data.length} de {categories.total}
                            </span>
                        </div>

                        {categories.data.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="font-medium text-foreground">
                                    No hay categorías registradas
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Crea la primera utilizando el formulario.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-border">
                                {categories.data.map((category) => (
                                    <article
                                        key={category.id}
                                        className={`flex flex-col justify-between gap-4 p-5 transition-colors sm:flex-row sm:items-center ${
                                            editingCategory?.id === category.id
                                                ? 'bg-primary/5'
                                                : 'hover:bg-accent/20'
                                        }`}
                                    >
                                        {/* INFORMACIÓN */}

                                        <div className="min-w-0 flex-1 space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-foreground">
                                                    {category.name}
                                                </h3>

                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                                                        category.is_active
                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                            : 'bg-muted text-muted-foreground'
                                                    }`}
                                                >
                                                    {category.is_active
                                                        ? 'Activa'
                                                        : 'Inactiva'}
                                                </span>
                                            </div>

                                            <p className="text-sm text-muted-foreground">
                                                {category.description ||
                                                    'Sin descripción'}
                                            </p>

                                            <p className="text-xs text-muted-foreground">
                                                {category.products_count}{' '}
                                                productos
                                                {' · '}
                                                Orden: {category.sort_order}
                                            </p>
                                        </div>

                                        {/* ACCIONES */}

                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    startEditing(category)
                                                }
                                                className={buttonSecondary}
                                            >
                                                Editar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    toggleStatus(category)
                                                }
                                                className={buttonSecondary}
                                            >
                                                {category.is_active
                                                    ? 'Desactivar'
                                                    : 'Activar'}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    deleteCategory(category)
                                                }
                                                className="inline-flex items-center justify-center rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}

                        {/* PAGINACIÓN */}

                        {categories.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-4">
                                <p className="text-xs text-muted-foreground">
                                    Página {categories.current_page} de{' '}
                                    {categories.last_page}
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {categories.links.map((link, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            disabled={!link.url}
                                            onClick={() =>
                                                link.url &&
                                                router.visit(link.url, {
                                                    preserveScroll: true,
                                                })
                                            }
                                            className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                                                link.active
                                                    ? 'border-primary bg-primary text-primary-foreground'
                                                    : 'border-border bg-card text-foreground hover:bg-accent'
                                            } disabled:cursor-not-allowed disabled:opacity-40`}
                                            dangerouslySetInnerHTML={{
                                                __html: link.label,
                                            }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}
