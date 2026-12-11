
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

interface Restaurant {
    id: string;
    name: string;
}

interface ModifierOption {
    id: string;
    name: string;
    price_delta: string | number;
    is_available: boolean;
    sort_order: number;
}

interface ModifierGroup {
    id: string;
    name: string;
    is_required: boolean;
    min_selections: number;
    max_selections: number;
    sort_order: number;
    options: ModifierOption[];
}

interface Props {
    restaurant: Restaurant;
    groups: ModifierGroup[];
}

const inputClass =
    'w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15';

const buttonPrimary =
    'inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50';

const buttonSecondary =
    'inline-flex items-center justify-center rounded-lg border border-border bg-card px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent';

const buttonDanger =
    'inline-flex items-center justify-center rounded-lg border border-destructive/30 px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10';

export default function Modifiers({ restaurant, groups }: Props) {
    const [editingGroupId, setEditingGroupId] = useState<string | null>(null);

    const [editingOption, setEditingOption] = useState<{
        groupId: string;
        optionId: string;
    } | null>(null);

    const groupForm = useForm({
        name: '',
        is_required: false,
        min_selections: 0,
        max_selections: 1,
        sort_order: 0,
    });

    const optionForm = useForm({
        name: '',
        price_delta: '0',
        is_available: true,
        sort_order: 0,
    });

    // --------------------------------------------------
    // GRUPOS
    // --------------------------------------------------

    function submitGroup(e: React.FormEvent) {
        e.preventDefault();

        if (editingGroupId) {
            groupForm.put(
                `/restaurants/${restaurant.id}/modifiers/${editingGroupId}`,
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        groupForm.reset();
                        setEditingGroupId(null);
                    },
                },
            );
        } else {
            groupForm.post(
                `/restaurants/${restaurant.id}/modifiers`,
                {
                    preserveScroll: true,
                    onSuccess: () => groupForm.reset(),
                },
            );
        }
    }

    function editGroup(group: ModifierGroup) {
        setEditingGroupId(group.id);

        groupForm.setData({
            name: group.name,
            is_required: group.is_required,
            min_selections: group.min_selections,
            max_selections: group.max_selections,
            sort_order: group.sort_order,
        });
    }

    function cancelGroupEdit() {
        setEditingGroupId(null);
        groupForm.reset();
        groupForm.clearErrors();
    }

    function deleteGroup(group: ModifierGroup) {
        if (!confirm(`¿Eliminar el grupo "${group.name}" y sus opciones?`)) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/modifiers/${group.id}`,
            { preserveScroll: true },
        );

        if (editingGroupId === group.id) {
            cancelGroupEdit();
        }
    }

    // --------------------------------------------------
    // OPCIONES
    // --------------------------------------------------

    function submitOption(e: React.FormEvent, groupId: string) {
        e.preventDefault();

        if (editingOption?.groupId === groupId) {
            optionForm.put(
                `/restaurants/${restaurant.id}/modifiers/${groupId}/options/${editingOption.optionId}`,
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        optionForm.reset();
                        setEditingOption(null);
                    },
                },
            );
        } else {
            optionForm.post(
                `/restaurants/${restaurant.id}/modifiers/${groupId}/options`,
                {
                    preserveScroll: true,
                    onSuccess: () => optionForm.reset(),
                },
            );
        }
    }

    function editOption(groupId: string, option: ModifierOption) {
        setEditingOption({
            groupId,
            optionId: option.id,
        });

        optionForm.setData({
            name: option.name,
            price_delta: String(option.price_delta),
            is_available: option.is_available,
            sort_order: option.sort_order,
        });
    }

    function cancelOptionEdit() {
        setEditingOption(null);
        optionForm.reset();
        optionForm.clearErrors();
    }

    function deleteOption(groupId: string, option: ModifierOption) {
        if (!confirm(`¿Eliminar la opción "${option.name}"?`)) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/modifiers/${groupId}/options/${option.id}`,
            { preserveScroll: true },
        );

        if (
            editingOption?.groupId === groupId &&
            editingOption.optionId === option.id
        ) {
            cancelOptionEdit();
        }
    }

    // --------------------------------------------------
    // CONFIGURACIÓN DEL GRUPO
    // --------------------------------------------------

    function toggleRequired(value: boolean) {
        groupForm.setData((previous) => ({
            ...previous,
            is_required: value,
            min_selections: value
                ? Math.max(1, previous.min_selections)
                : previous.min_selections,
        }));
    }

    return (
        <>
            <Head title={`Modificadores - ${restaurant.name}`} />

            <div className="mx-auto w-full max-w-7xl space-y-6 p-4 md:p-8">
                {/* ENCABEZADO */}

                <div className="space-y-3">
                    <Link
                        href={`/restaurants/${restaurant.id}/admin`}
                        className="inline-flex text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                        ← Volver al panel del restaurante
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-foreground">
                            Modificadores
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Administra las opciones de personalización de tus productos.
                        </p>
                    </div>
                </div>

                {/* FORMULARIO DE GRUPOS */}

                <section className="rounded-xl border border-border bg-card p-5 md:p-6">
                    <div className="border-b border-border pb-4">
                        <h2 className="font-semibold text-foreground">
                            {editingGroupId
                                ? 'Editar grupo'
                                : 'Crear grupo de modificadores'}
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Define qué opciones podrá seleccionar el cliente.
                        </p>
                    </div>

                    <form onSubmit={submitGroup} className="mt-5 space-y-5">
                        {/* NOMBRE */}

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-foreground">
                                Nombre del grupo
                            </label>

                            <input
                                type="text"
                                value={groupForm.data.name}
                                onChange={(e) =>
                                    groupForm.setData('name', e.target.value)
                                }
                                placeholder="Ej. Tipo de queso"
                                className={inputClass}
                                required
                            />

                            {groupForm.errors.name && (
                                <p className="text-sm text-destructive">
                                    {groupForm.errors.name}
                                </p>
                            )}
                        </div>

                        {/* OBLIGATORIO */}

                        <label className="flex items-center gap-2 text-sm text-foreground">
                            <input
                                type="checkbox"
                                checked={groupForm.data.is_required}
                                onChange={(e) =>
                                    toggleRequired(e.target.checked)
                                }
                                className="size-4 rounded border-border accent-primary"
                            />
                            Grupo obligatorio
                        </label>

                        {/* LÍMITES Y ORDEN */}

                        <div className="grid gap-4 sm:grid-cols-3">
                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-foreground">
                                    Selecciones mínimas
                                </label>

                                <input
                                    type="number"
                                    min={groupForm.data.is_required ? 1 : 0}
                                    value={groupForm.data.min_selections}
                                    onChange={(e) =>
                                        groupForm.setData(
                                            'min_selections',
                                            Number(e.target.value),
                                        )
                                    }
                                    className={inputClass}
                                    required
                                />

                                {groupForm.errors.min_selections && (
                                    <p className="text-sm text-destructive">
                                        {groupForm.errors.min_selections}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-foreground">
                                    Selecciones máximas
                                </label>

                                <input
                                    type="number"
                                    min="1"
                                    value={groupForm.data.max_selections}
                                    onChange={(e) =>
                                        groupForm.setData(
                                            'max_selections',
                                            Number(e.target.value),
                                        )
                                    }
                                    className={inputClass}
                                    required
                                />

                                {groupForm.errors.max_selections && (
                                    <p className="text-sm text-destructive">
                                        {groupForm.errors.max_selections}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-sm font-medium text-foreground">
                                    Orden
                                </label>

                                <input
                                    type="number"
                                    min="0"
                                    value={groupForm.data.sort_order}
                                    onChange={(e) =>
                                        groupForm.setData(
                                            'sort_order',
                                            Number(e.target.value),
                                        )
                                    }
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <p className="text-xs text-muted-foreground">
                            El mínimo y máximo determinan cuántas opciones podrá seleccionar el cliente.
                        </p>

                        {/* ACCIONES */}

                        <div className="flex flex-wrap gap-2 border-t border-border pt-5">
                            <button
                                type="submit"
                                disabled={groupForm.processing}
                                className={buttonPrimary}
                            >
                                {groupForm.processing
                                    ? 'Guardando...'
                                    : editingGroupId
                                      ? 'Guardar cambios'
                                      : 'Crear grupo'}
                            </button>

                            {editingGroupId && (
                                <button
                                    type="button"
                                    onClick={cancelGroupEdit}
                                    className={buttonSecondary}
                                >
                                    Cancelar
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                {/* LISTADO DE GRUPOS */}

                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">
                                Grupos creados
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                {groups.length} grupos de modificadores
                            </p>
                        </div>
                    </div>

                    {groups.length === 0 && (
                        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
                            <p className="font-medium text-foreground">
                                Todavía no tienes grupos
                            </p>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Crea tu primer grupo para personalizar tus productos.
                            </p>
                        </div>
                    )}

                    <div className="space-y-4">
                        {groups.map((group) => {
                            const editingThisGroup =
                                editingOption?.groupId === group.id;

                            return (
                                <article
                                    key={group.id}
                                    className="overflow-hidden rounded-xl border border-border bg-card"
                                >
                                    {/* ENCABEZADO DEL GRUPO */}

                                    <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-start">
                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-semibold text-foreground">
                                                {group.name}
                                            </h3>

                                            <div className="mt-2 flex flex-wrap gap-2 text-xs">
                                                <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                                                    {group.is_required
                                                        ? 'Obligatorio'
                                                        : 'Opcional'}
                                                </span>

                                                <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                                                    Mín. {group.min_selections}
                                                </span>

                                                <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                                                    Máx. {group.max_selections}
                                                </span>

                                                <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                                                    Orden {group.sort_order}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() => editGroup(group)}
                                                className={buttonSecondary}
                                            >
                                                Editar grupo
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => deleteGroup(group)}
                                                className={buttonDanger}
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </div>

                                    {/* OPCIONES */}

                                    <div className="border-t border-border px-5 py-4">
                                        <div className="mb-3 flex items-center justify-between gap-3">
                                            <h4 className="text-sm font-semibold text-foreground">
                                                Opciones
                                            </h4>

                                            <span className="text-xs text-muted-foreground">
                                                {group.options.length} opciones
                                            </span>
                                        </div>

                                        {group.options.length === 0 ? (
                                            <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
                                                Este grupo todavía no tiene opciones.
                                            </p>
                                        ) : (
                                            <div className="divide-y divide-border rounded-lg border border-border">
                                                {group.options.map((option) => (
                                                    <div
                                                        key={option.id}
                                                        className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                                                    >
                                                        <div className="min-w-0">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <p className="font-medium text-foreground">
                                                                    {option.name}
                                                                </p>

                                                                <span
                                                                    className={`rounded-full px-2 py-0.5 text-xs ${
                                                                        option.is_available
                                                                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                                                            : 'bg-muted text-muted-foreground'
                                                                    }`}
                                                                >
                                                                    {option.is_available
                                                                        ? 'Disponible'
                                                                        : 'No disponible'}
                                                                </span>
                                                            </div>

                                                            <div className="mt-1 flex flex-wrap gap-3 text-xs text-muted-foreground">
                                                                <span>
                                                                    Precio adicional:{' '}
                                                                    {Number(option.price_delta) >= 0
                                                                        ? '+'
                                                                        : ''}
                                                                    ${Number(option.price_delta).toFixed(2)}
                                                                </span>

                                                                <span>
                                                                    Orden {option.sort_order}
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="flex gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    editOption(
                                                                        group.id,
                                                                        option,
                                                                    )
                                                                }
                                                                className={buttonSecondary}
                                                            >
                                                                Editar
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    deleteOption(
                                                                        group.id,
                                                                        option,
                                                                    )
                                                                }
                                                                className={buttonDanger}
                                                            >
                                                                Eliminar
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* FORMULARIO DE OPCIONES */}

                                    <div className="border-t border-border bg-muted/20 p-5">
                                        <div className="mb-4">
                                            <h4 className="text-sm font-semibold text-foreground">
                                                {editingThisGroup
                                                    ? 'Editar opción'
                                                    : 'Añadir opción'}
                                            </h4>

                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {editingThisGroup
                                                    ? 'Modifica los datos de esta opción.'
                                                    : `Agrega una opción al grupo "${group.name}".`}
                                            </p>
                                        </div>

                                        <form
                                            onSubmit={(e) =>
                                                submitOption(e, group.id)
                                            }
                                            className="space-y-4"
                                        >
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                {/* NOMBRE */}

                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-foreground">
                                                        Nombre de la opción
                                                    </label>

                                                    <input
                                                        type="text"
                                                        value={optionForm.data.name}
                                                        onChange={(e) =>
                                                            optionForm.setData(
                                                                'name',
                                                                e.target.value,
                                                            )
                                                        }
                                                        placeholder="Ej. Queso cheddar"
                                                        className={inputClass}
                                                        required
                                                    />

                                                    {optionForm.errors.name && (
                                                        <p className="text-sm text-destructive">
                                                            {optionForm.errors.name}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* PRECIO */}

                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-foreground">
                                                        Precio adicional
                                                    </label>

                                                    <input
                                                        type="number"
                                                        step="0.01"
                                                        value={optionForm.data.price_delta}
                                                        onChange={(e) =>
                                                            optionForm.setData(
                                                                'price_delta',
                                                                e.target.value,
                                                            )
                                                        }
                                                        className={inputClass}
                                                        required
                                                    />

                                                    {optionForm.errors.price_delta && (
                                                        <p className="text-sm text-destructive">
                                                            {optionForm.errors.price_delta}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="grid gap-4 sm:grid-cols-2">
                                                {/* ORDEN */}

                                                <div className="space-y-1.5">
                                                    <label className="text-sm font-medium text-foreground">
                                                        Orden
                                                    </label>

                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={optionForm.data.sort_order}
                                                        onChange={(e) =>
                                                            optionForm.setData(
                                                                'sort_order',
                                                                Number(e.target.value),
                                                            )
                                                        }
                                                        className={inputClass}
                                                    />
                                                </div>

                                                {/* DISPONIBILIDAD */}

                                                <label className="flex items-center gap-2 self-end pb-2 text-sm text-foreground">
                                                    <input
                                                        type="checkbox"
                                                        checked={optionForm.data.is_available}
                                                        onChange={(e) =>
                                                            optionForm.setData(
                                                                'is_available',
                                                                e.target.checked,
                                                            )
                                                        }
                                                        className="size-4 rounded border-border accent-primary"
                                                    />
                                                    Opción disponible
                                                </label>
                                            </div>

                                            {/* ACCIONES */}

                                            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                                                <button
                                                    type="submit"
                                                    disabled={optionForm.processing}
                                                    className={buttonPrimary}
                                                >
                                                    {optionForm.processing
                                                        ? 'Guardando...'
                                                        : editingThisGroup
                                                          ? 'Guardar opción'
                                                          : 'Añadir opción'}
                                                </button>

                                                {editingThisGroup && (
                                                    <button
                                                        type="button"
                                                        onClick={cancelOptionEdit}
                                                        className={buttonSecondary}
                                                    >
                                                        Cancelar
                                                    </button>
                                                )}
                                            </div>
                                        </form>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
            </div>
        </>
    );
}
