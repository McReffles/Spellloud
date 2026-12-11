
import { Head, Link, router, useForm } from '@inertiajs/react';
import { FormEvent, useState } from 'react';

interface Restaurant {
    id: string;
    name: string;
    currency: string;
}

interface Category {
    id: string;
    name: string;
}

interface ModifierGroup {
    id: string;
    name: string;
    is_required: boolean;
    min_selections: number;
    max_selections: number;
    sort_order: number;
    options_count?: number;
}

interface ProductVariant {
    id: string;
    name: string;
    price: string;
    is_available: boolean;
    sort_order: number;
}

interface ProductImage {
    id: string;
    path: string;
    url: string;
    alt_text: string | null;
    is_primary: boolean;
    sort_order: number;
}

interface Product {
    id: string;
    category_id: string | null;
    category: Category | null;
    name: string;
    slug: string;
    description: string | null;
    base_price: string;
    is_available: boolean;
    is_featured: boolean;
    sort_order: number;
    variants: ProductVariant[];
    images: ProductImage[];
    modifier_groups: ModifierGroup[];
}

interface PaginatedProducts {
    data: Product[];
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
    products: PaginatedProducts;
    categories: Category[];
    modifierGroups: ModifierGroup[];
}

const inputClass =
    'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50';

const buttonPrimary =
    'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50';

const buttonSecondary =
    'inline-flex items-center justify-center rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent';

const buttonDanger =
    'inline-flex items-center justify-center rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10';

function FieldError({ children }: { children?: string }) {
    if (!children) return null;

    return (
        <p className="mt-1 text-sm text-destructive">
            {children}
        </p>
    );
}

function StatusBadge({
    active,
    children,
}: {
    active: boolean;
    children: string;
}) {
    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                active
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-muted text-muted-foreground'
            }`}
        >
            {children}
        </span>
    );
}

export default function Products({
    restaurant,
    products,
    categories,
    modifierGroups,
}: Props) {
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [expandedProduct, setExpandedProduct] = useState<string | null>(null);
    const [editingVariant, setEditingVariant] =
        useState<ProductVariant | null>(null);
    const [imageInputKey, setImageInputKey] = useState(0);

    const form = useForm({
        category_id: '',
        name: '',
        description: '',
        base_price: '',
        is_available: true,
        is_featured: false,
        sort_order: 0,
        modifier_group_ids: [] as string[],
    });

    const variantForm = useForm({
        name: '',
        price: '',
        is_available: true,
        sort_order: 0,
    });

    const imageForm = useForm({
        images: [] as File[],
        alt_text: '',
    });

    // --------------------------------------------------
    // PRODUCTOS
    // --------------------------------------------------

    const resetForm = () => {
        form.reset();
        form.clearErrors();
        setEditingProduct(null);
        resetImageForm();
    };

    const startEditing = (product: Product) => {
        setEditingProduct(product);
        setExpandedProduct(null);

        form.setData({
            category_id: product.category_id ?? '',
            name: product.name,
            description: product.description ?? '',
            base_price: product.base_price,
            is_available: product.is_available,
            is_featured: product.is_featured,
            sort_order: product.sort_order,
            modifier_group_ids: (product.modifier_groups ?? []).map(
                (group) => group.id,
            ),
        });

        form.clearErrors();
        resetImageForm();
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        form.transform((data) => ({
            ...data,
            category_id: data.category_id || null,
        }));

        if (editingProduct) {
            form.put(
                `/restaurants/${restaurant.id}/products/${editingProduct.id}`,
                {
                    preserveScroll: true,
                    onSuccess: resetForm,
                },
            );
        } else {
            form.post(`/restaurants/${restaurant.id}/products`, {
                preserveScroll: true,
                onSuccess: resetForm,
            });
        }
    };

    const deleteProduct = (product: Product) => {
        if (!confirm(`¿Eliminar el producto "${product.name}"?`)) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/products/${product.id}`,
            {
                preserveScroll: true,
            },
        );
    };

    const toggleAvailability = (product: Product) => {
        router.put(
            `/restaurants/${restaurant.id}/products/${product.id}`,
            {
                category_id: product.category_id,
                name: product.name,
                description: product.description,
                base_price: product.base_price,
                is_available: !product.is_available,
                is_featured: product.is_featured,
                sort_order: product.sort_order,
            },
            {
                preserveScroll: true,
            },
        );
    };

    // --------------------------------------------------
    // VARIANTES
    // --------------------------------------------------

    const resetVariantForm = () => {
        variantForm.reset();
        variantForm.clearErrors();
        setEditingVariant(null);
    };

    const startEditingVariant = (variant: ProductVariant) => {
        setEditingVariant(variant);

        variantForm.setData({
            name: variant.name,
            price: variant.price,
            is_available: variant.is_available,
            sort_order: variant.sort_order,
        });

        variantForm.clearErrors();
    };

    const submitVariant = (
        event: FormEvent,
        product: Product,
    ) => {
        event.preventDefault();

        const options = {
            preserveScroll: true,
            onSuccess: resetVariantForm,
        };

        if (editingVariant) {
            variantForm.put(
                `/restaurants/${restaurant.id}/products/${product.id}/variants/${editingVariant.id}`,
                options,
            );
        } else {
            variantForm.post(
                `/restaurants/${restaurant.id}/products/${product.id}/variants`,
                options,
            );
        }
    };

    const deleteVariant = (
        product: Product,
        variant: ProductVariant,
    ) => {
        if (!confirm(`¿Eliminar la variante "${variant.name}"?`)) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/products/${product.id}/variants/${variant.id}`,
            {
                preserveScroll: true,
            },
        );
    };

    // --------------------------------------------------
    // IMÁGENES
    // --------------------------------------------------

    const resetImageForm = () => {
        imageForm.reset();
        imageForm.clearErrors();
        setImageInputKey((current) => current + 1);
    };

    const submitImages = (
        event: FormEvent,
        product: Product,
    ) => {
        event.preventDefault();

        imageForm.post(
            `/restaurants/${restaurant.id}/products/${product.id}/images`,
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: resetImageForm,
            },
        );
    };

    const updateImage = (
        product: Product,
        image: ProductImage,
        data: {
            alt_text: string;
            sort_order: number;
            is_primary: boolean;
        },
    ) => {
        router.put(
            `/restaurants/${restaurant.id}/products/${product.id}/images/${image.id}`,
            data,
            {
                preserveScroll: true,
            },
        );
    };

    const deleteImage = (
        product: Product,
        image: ProductImage,
    ) => {
        if (!confirm('¿Eliminar esta imagen?')) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/products/${product.id}/images/${image.id}`,
            {
                preserveScroll: true,
            },
        );
    };

    // --------------------------------------------------
    // GALERÍA DE IMÁGENES
    // --------------------------------------------------

    const renderImageSection = (product: Product) => (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h3 className="font-semibold text-foreground">
                        Fotografías del producto
                    </h3>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Estas imágenes aparecerán en el catálogo público.
                    </p>
                </div>

                <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                    {product.images.length} imágenes
                </span>
            </div>

            {/* SUBIR IMÁGENES */}

            <form
                onSubmit={(event) => submitImages(event, product)}
                className="space-y-4 rounded-xl border border-dashed border-border bg-background p-4"
            >
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-foreground">
                        Agregar fotografías
                    </label>

                    <input
                        key={imageInputKey}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={(event) =>
                            imageForm.setData(
                                'images',
                                Array.from(event.target.files ?? []),
                            )
                        }
                        className="w-full rounded-lg border border-border bg-card p-2 text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-2 file:text-sm file:font-medium"
                    />

                    <p className="text-xs text-muted-foreground">
                        Puedes seleccionar varias imágenes. Máximo 10 por
                        subida y 5 MB por imagen.
                    </p>

                    <FieldError>
                        {imageForm.errors.images}
                    </FieldError>

                    <FieldError>
                        {imageForm.errors['images.0']}
                    </FieldError>
                </div>

                {imageForm.data.images.length > 0 && (
                    <div className="space-y-3">
                        <p className="text-sm font-medium text-foreground">
                            Vista previa de archivos seleccionados
                        </p>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {imageForm.data.images.map((file, index) => (
                                <div
                                    key={`${file.name}-${index}`}
                                    className="overflow-hidden rounded-lg border border-border bg-card"
                                >
                                    <div className="flex aspect-square items-center justify-center bg-muted p-2">
                                        <img
                                            src={URL.createObjectURL(file)}
                                            alt={file.name}
                                            className="h-full w-full object-contain"
                                        />
                                    </div>

                                    <p className="truncate p-2 text-xs text-muted-foreground">
                                        {file.name}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-foreground">
                        Texto alternativo
                    </label>

                    <input
                        value={imageForm.data.alt_text}
                        onChange={(event) =>
                            imageForm.setData('alt_text', event.target.value)
                        }
                        placeholder="Ej. Hamburguesa con queso y tocino"
                        className={inputClass}
                    />

                    <FieldError>
                        {imageForm.errors.alt_text}
                    </FieldError>
                </div>

                <button
                    type="submit"
                    disabled={
                        imageForm.processing ||
                        imageForm.data.images.length === 0
                    }
                    className={buttonPrimary}
                >
                    {imageForm.processing
                        ? 'Subiendo imágenes...'
                        : `Subir ${imageForm.data.images.length || ''} fotografías`}
                </button>
            </form>

            {/* IMÁGENES REGISTRADAS */}

            {product.images.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                    {product.images.map((image) => (
                        <div
                            key={image.id}
                            className="overflow-hidden rounded-xl border border-border bg-card"
                        >
                            <div className="relative aspect-[4/3] bg-muted">
                                <img
                                    src={image.url}
                                    alt={image.alt_text ?? product.name}
                                    className="h-full w-full object-cover"
                                />

                                {image.is_primary && (
                                    <span className="absolute left-3 top-3 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                                        Principal
                                    </span>
                                )}
                            </div>

                            <div className="space-y-3 p-4">
                                <div className="space-y-1.5">
                                    <label className="block text-xs font-medium text-foreground">
                                        Texto alternativo
                                    </label>

                                    <input
                                        key={`${image.id}-${image.alt_text}`}
                                        defaultValue={image.alt_text ?? ''}
                                        onBlur={(event) => {
                                            const value = event.target.value;

                                            if (
                                                value !== (image.alt_text ?? '')
                                            ) {
                                                updateImage(product, image, {
                                                    alt_text: value,
                                                    sort_order: image.sort_order,
                                                    is_primary: image.is_primary,
                                                });
                                            }
                                        }}
                                        className={inputClass}
                                        placeholder="Descripción de la imagen"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <label className="block text-xs font-medium text-foreground">
                                        Orden de visualización
                                    </label>

                                    <input
                                        key={`${image.id}-order-${image.sort_order}`}
                                        type="number"
                                        min="0"
                                        defaultValue={image.sort_order}
                                        onBlur={(event) => {
                                            const value = Number(
                                                event.target.value,
                                            );

                                            if (value !== image.sort_order) {
                                                updateImage(product, image, {
                                                    alt_text: image.alt_text ?? '',
                                                    sort_order: value,
                                                    is_primary: image.is_primary,
                                                });
                                            }
                                        }}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="space-y-2 border-t border-border pt-3">
                                    {!image.is_primary && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                updateImage(product, image, {
                                                    alt_text: image.alt_text ?? '',
                                                    sort_order: image.sort_order,
                                                    is_primary: true,
                                                })
                                            }
                                            className={`${buttonSecondary} w-full`}
                                        >
                                            Hacer imagen principal
                                        </button>
                                    )}

                                    {image.is_primary && (
                                        <p className="rounded-lg bg-primary/10 px-3 py-2 text-center text-sm font-medium text-primary">
                                            Esta es la imagen principal
                                        </p>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            deleteImage(product, image)
                                        }
                                        className={`${buttonDanger} w-full`}
                                    >
                                        Eliminar imagen
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-xl border border-dashed border-border p-8 text-center">
                    <p className="font-medium text-foreground">
                        Este producto todavía no tiene fotografías.
                    </p>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Selecciona imágenes arriba para completar su presentación.
                    </p>
                </div>
            )}
        </div>
    );

    // --------------------------------------------------
    // FORMULARIO DE VARIANTES
    // --------------------------------------------------

    const renderVariantForm = (product: Product) => (
        <form
            onSubmit={(event) => submitVariant(event, product)}
            className="space-y-4 rounded-xl border border-border bg-card p-4"
        >
            <div>
                <h5 className="font-semibold text-foreground">
                    {editingVariant
                        ? 'Editar variante'
                        : 'Agregar nueva variante'}
                </h5>

                <p className="mt-1 text-sm text-muted-foreground">
                    Configura otra presentación o tamaño del producto.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-foreground">
                        Nombre de la variante
                    </label>

                    <input
                        value={variantForm.data.name}
                        onChange={(event) =>
                            variantForm.setData('name', event.target.value)
                        }
                        placeholder="Ej. Grande"
                        className={inputClass}
                        required
                    />

                    <FieldError>
                        {variantForm.errors.name}
                    </FieldError>
                </div>

                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-foreground">
                        Precio ({restaurant.currency})
                    </label>

                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={variantForm.data.price}
                        onChange={(event) =>
                            variantForm.setData('price', event.target.value)
                        }
                        placeholder="0.00"
                        className={inputClass}
                        required
                    />

                    <FieldError>
                        {variantForm.errors.price}
                    </FieldError>
                </div>

                <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-foreground">
                        Orden
                    </label>

                    <input
                        type="number"
                        min="0"
                        value={variantForm.data.sort_order}
                        onChange={(event) =>
                            variantForm.setData(
                                'sort_order',
                                Number(event.target.value),
                            )
                        }
                        className={inputClass}
                    />
                </div>

                <label className="flex items-center gap-2 self-end pb-2 text-sm text-foreground">
                    <input
                        type="checkbox"
                        checked={variantForm.data.is_available}
                        onChange={(event) =>
                            variantForm.setData(
                                'is_available',
                                event.target.checked,
                            )
                        }
                        className="size-4 rounded border-border accent-primary"
                    />
                    Variante disponible
                </label>
            </div>

            <FieldError>
                {variantForm.errors.is_available}
            </FieldError>

            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                <button
                    type="submit"
                    disabled={variantForm.processing}
                    className={buttonPrimary}
                >
                    {variantForm.processing
                        ? 'Guardando...'
                        : editingVariant
                          ? 'Guardar variante'
                          : 'Agregar variante'}
                </button>

                {editingVariant && (
                    <button
                        type="button"
                        onClick={resetVariantForm}
                        className={buttonSecondary}
                    >
                        Cancelar
                    </button>
                )}
            </div>
        </form>
    );

    return (
        <>
            <Head title={`Productos - ${restaurant.name}`} />

            <div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
                {/* ENCABEZADO */}

                <header className="space-y-3">
                    <Link
                        href={`/restaurants/${restaurant.id}/categories`}
                        className="inline-flex text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                        ← Volver a categorías
                    </Link>

                    <div className="flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-foreground">
                                Productos
                            </h1>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Administra los productos de {restaurant.name}.
                            </p>
                        </div>

                        <div className="rounded-lg border border-border bg-card px-4 py-2 text-sm text-muted-foreground">
                            Total: <strong className="text-foreground">{products.total}</strong>
                        </div>
                    </div>
                </header>

                <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
                    {/* FORMULARIO DE PRODUCTOS */}

                    <section className="h-fit rounded-xl border border-border bg-card p-5">
                        <div className="border-b border-border pb-4">
                            <h2 className="font-semibold text-foreground">
                                {editingProduct
                                    ? 'Editar producto'
                                    : 'Nuevo producto'}
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                {editingProduct
                                    ? 'Modifica los datos del producto.'
                                    : 'Completa los datos para registrar un producto.'}
                            </p>
                        </div>

                        <form onSubmit={submit} className="mt-5 space-y-4">
                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-foreground">
                                    Nombre
                                </label>

                                <input
                                    type="text"
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                    className={inputClass}
                                    placeholder="Ej. Hamburguesa clásica"
                                    required
                                />

                                <FieldError>{form.errors.name}</FieldError>
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-foreground">
                                    Categoría
                                </label>

                                <select
                                    value={form.data.category_id}
                                    onChange={(event) =>
                                        form.setData(
                                            'category_id',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                >
                                    <option value="">Sin categoría</option>

                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                <FieldError>
                                    {form.errors.category_id}
                                </FieldError>
                            </div>

                            {/* MODIFICADORES */}

                            <div className="space-y-3 rounded-xl border border-border p-4">
                                <div>
                                    <h3 className="text-sm font-semibold text-foreground">
                                        Grupos de modificadores
                                    </h3>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Selecciona las opciones de personalización de este producto.
                                    </p>
                                </div>

                                {modifierGroups.length === 0 ? (
                                    <div className="rounded-lg bg-muted/50 p-3 text-sm text-muted-foreground">
                                        Todavía no tienes grupos de modificadores. Puedes crearlos desde la sección Modificadores.
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {modifierGroups.map((group) => {
                                            const selected =
                                                form.data.modifier_group_ids.includes(
                                                    group.id,
                                                );

                                            return (
                                                <label
                                                    key={group.id}
                                                    className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${
                                                        selected
                                                            ? 'border-primary bg-primary/5'
                                                            : 'border-border hover:bg-accent/40'
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selected}
                                                        onChange={(event) => {
                                                            const nextIds =
                                                                event.target.checked
                                                                    ? [
                                                                          ...form.data.modifier_group_ids,
                                                                          group.id,
                                                                      ]
                                                                    : form.data.modifier_group_ids.filter(
                                                                          (id) =>
                                                                              id !== group.id,
                                                                      );

                                                            form.setData(
                                                                'modifier_group_ids',
                                                                nextIds,
                                                            );
                                                        }}
                                                        className="mt-1 size-4 rounded border-border accent-primary"
                                                    />

                                                    <div className="min-w-0 flex-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-sm font-medium text-foreground">
                                                                {group.name}
                                                            </span>

                                                            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
                                                                {group.is_required
                                                                    ? 'Obligatorio'
                                                                    : 'Opcional'}
                                                            </span>
                                                        </div>

                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            Mín. {group.min_selections}
                                                            {' · '}
                                                            Máx. {group.max_selections}
                                                            {' · '}
                                                            {group.options_count ?? 0} opciones
                                                        </p>
                                                    </div>
                                                </label>
                                            );
                                        })}
                                    </div>
                                )}

                                <p className="text-xs text-muted-foreground">
                                    Puedes seleccionar varios grupos para un mismo producto.
                                </p>

                                <FieldError>
                                    {form.errors.modifier_group_ids}
                                </FieldError>
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-foreground">
                                    Descripción
                                </label>

                                <textarea
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                    rows={3}
                                    placeholder="Describe el producto..."
                                />

                                <FieldError>
                                    {form.errors.description}
                                </FieldError>
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-foreground">
                                    Precio base ({restaurant.currency})
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={form.data.base_price}
                                    onChange={(event) =>
                                        form.setData(
                                            'base_price',
                                            event.target.value,
                                        )
                                    }
                                    className={inputClass}
                                    placeholder="0.00"
                                    required
                                />

                                <FieldError>
                                    {form.errors.base_price}
                                </FieldError>
                            </div>

                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-foreground">
                                    Orden
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    value={form.data.sort_order}
                                    onChange={(event) =>
                                        form.setData(
                                            'sort_order',
                                            Number(event.target.value),
                                        )
                                    }
                                    className={inputClass}
                                />
                            </div>

                            <div className="space-y-3 rounded-lg border border-border p-3">
                                <label className="flex items-center gap-2 text-sm text-foreground">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_available}
                                        onChange={(event) =>
                                            form.setData(
                                                'is_available',
                                                event.target.checked,
                                            )
                                        }
                                        className="size-4 rounded border-border accent-primary"
                                    />
                                    Producto disponible
                                </label>

                                <label className="flex items-center gap-2 text-sm text-foreground">
                                    <input
                                        type="checkbox"
                                        checked={form.data.is_featured}
                                        onChange={(event) =>
                                            form.setData(
                                                'is_featured',
                                                event.target.checked,
                                            )
                                        }
                                        className="size-4 rounded border-border accent-primary"
                                    />
                                    Producto destacado
                                </label>
                            </div>

                            <div className="space-y-2 border-t border-border pt-4">
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className={`${buttonPrimary} w-full`}
                                >
                                    {form.processing
                                        ? 'Guardando...'
                                        : editingProduct
                                          ? 'Guardar cambios'
                                          : 'Crear producto'}
                                </button>

                                {editingProduct && (
                                    <button
                                        type="button"
                                        onClick={resetForm}
                                        className={`${buttonSecondary} w-full`}
                                    >
                                        Cancelar edición
                                    </button>
                                )}
                            </div>
                        </form>

                        {/* FOTOGRAFÍAS */}

                        <div className="mt-6 border-t border-border pt-5">
                            {editingProduct ? (
                                renderImageSection(editingProduct)
                            ) : (
                                <div className="space-y-3 rounded-xl border border-dashed border-border p-4">
                                    <h3 className="font-semibold text-foreground">
                                        Fotografías del producto
                                    </h3>

                                    <p className="text-sm text-muted-foreground">
                                        Primero guarda el producto. Después podrás agregar fotografías, elegir la imagen principal y editar su presentación.
                                    </p>

                                    <p className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground">
                                        La administración de imágenes estará disponible al editar un producto registrado.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* CATÁLOGO */}

                    <section className="min-w-0 overflow-hidden rounded-xl border border-border bg-card">
                        <div className="border-b border-border p-5">
                            <h2 className="font-semibold text-foreground">
                                Productos registrados
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Administra los productos y sus variantes.
                            </p>
                        </div>

                        {products.data.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="font-medium text-foreground">
                                    Todavía no hay productos registrados.
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Utiliza el formulario para crear el primero.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-border">
                                {products.data.map((product) => (
                                    <article
                                        key={product.id}
                                        className="p-5"
                                    >
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                                            {/* INFORMACIÓN */}

                                            <div className="min-w-0 flex-1">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <h3 className="font-semibold text-foreground">
                                                        {product.name}
                                                    </h3>

                                                    {product.is_featured && (
                                                        <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                                            Destacado
                                                        </span>
                                                    )}

                                                    <StatusBadge
                                                        active={product.is_available}
                                                    >
                                                        {product.is_available
                                                            ? 'Disponible'
                                                            : 'No disponible'}
                                                    </StatusBadge>
                                                </div>

                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    {product.category?.name ??
                                                        'Sin categoría'}
                                                </p>

                                                <p className="mt-2 text-lg font-semibold text-foreground">
                                                    {restaurant.currency}{' '}
                                                    {Number(
                                                        product.base_price,
                                                    ).toFixed(2)}
                                                </p>

                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Orden: {product.sort_order}
                                                </p>

                                                {product.images.length > 0 && (
                                                    <p className="mt-2 text-xs text-muted-foreground">
                                                        {product.images.length} fotografías
                                                    </p>
                                                )}

                                                {product.modifier_groups?.length > 0 && (
                                                    <div className="mt-3">
                                                        <p className="mb-2 text-xs font-medium text-muted-foreground">
                                                            Modificadores
                                                        </p>

                                                        <div className="flex flex-wrap gap-1.5">
                                                            {product.modifier_groups.map(
                                                                (group) => (
                                                                    <span
                                                                        key={group.id}
                                                                        className="rounded-full border border-border bg-muted/40 px-2.5 py-1 text-xs text-muted-foreground"
                                                                    >
                                                                        {group.name}
                                                                    </span>
                                                                ),
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* ACCIONES */}

                                            <div className="grid w-full shrink-0 grid-cols-2 gap-2 sm:w-44 sm:grid-cols-1">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEditing(product)
                                                    }
                                                    className={buttonSecondary}
                                                >
                                                    Editar producto
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        toggleAvailability(product)
                                                    }
                                                    className={buttonSecondary}
                                                >
                                                    {product.is_available
                                                        ? 'Desactivar'
                                                        : 'Activar'}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        deleteProduct(product)
                                                    }
                                                    className={buttonDanger}
                                                >
                                                    Eliminar
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setExpandedProduct(
                                                            expandedProduct === product.id
                                                                ? null
                                                                : product.id,
                                                        );
                                                        resetVariantForm();
                                                    }}
                                                    className={
                                                        expandedProduct === product.id
                                                            ? 'rounded-lg border border-primary bg-primary/10 px-3 py-2 text-sm font-medium text-primary'
                                                            : buttonSecondary
                                                    }
                                                >
                                                    {expandedProduct === product.id
                                                        ? 'Ocultar variantes'
                                                        : `Variantes (${product.variants.length})`}
                                                </button>
                                            </div>
                                        </div>

                                        {/* PANEL DE VARIANTES */}

                                        {expandedProduct === product.id && (
                                            <div className="mt-5 space-y-5 rounded-xl border border-border bg-background p-4">
                                                <div>
                                                    <h4 className="font-semibold text-foreground">
                                                        Variantes de {product.name}
                                                    </h4>

                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        Administra tamaños, presentaciones y precios diferentes.
                                                    </p>
                                                </div>

                                                {product.variants.length > 0 ? (
                                                    <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                                                        {product.variants.map(
                                                            (variant) => (
                                                                <div
                                                                    key={variant.id}
                                                                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                                                                >
                                                                    <div>
                                                                        <div className="flex flex-wrap items-center gap-2">
                                                                            <p className="font-medium text-foreground">
                                                                                {variant.name}
                                                                            </p>

                                                                            <StatusBadge
                                                                                active={variant.is_available}
                                                                            >
                                                                                {variant.is_available
                                                                                    ? 'Disponible'
                                                                                    : 'No disponible'}
                                                                            </StatusBadge>
                                                                        </div>

                                                                        <p className="mt-1 text-sm text-muted-foreground">
                                                                            {restaurant.currency}{' '}
                                                                            {Number(
                                                                                variant.price,
                                                                            ).toFixed(2)}
                                                                        </p>

                                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                                            Orden: {variant.sort_order}
                                                                        </p>
                                                                    </div>

                                                                    <div className="flex gap-2">
                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                startEditingVariant(
                                                                                    variant,
                                                                                )
                                                                            }
                                                                            className={buttonSecondary}
                                                                        >
                                                                            Editar
                                                                        </button>

                                                                        <button
                                                                            type="button"
                                                                            onClick={() =>
                                                                                deleteVariant(
                                                                                    product,
                                                                                    variant,
                                                                                )
                                                                            }
                                                                            className={buttonDanger}
                                                                        >
                                                                            Eliminar
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            ),
                                                        )}
                                                    </div>
                                                ) : (
                                                    <div className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                                                        Este producto todavía no tiene variantes.
                                                    </div>
                                                )}

                                                {renderVariantForm(product)}
                                            </div>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}

                        {/* PAGINACIÓN */}

                        {products.last_page > 1 && (
                            <div className="flex flex-wrap gap-2 border-t border-border p-4">
                                {products.links.map((link, index) => (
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
                                        className={`rounded-lg border border-border px-3 py-2 text-sm transition-colors ${
                                            link.active
                                                ? 'border-primary bg-primary text-primary-foreground'
                                                : 'bg-card text-foreground hover:bg-accent'
                                        } disabled:cursor-not-allowed disabled:opacity-40`}
                                        dangerouslySetInnerHTML={{
                                            __html: link.label,
                                        }}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}
