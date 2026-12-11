
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

interface Restaurant {
    id: string;
    name: string;
}

interface User {
    id: string;
    name: string;
    email: string;
}

interface Invitation {
    id: string;
    email: string;
    role: string;
    expires_at: string;
    accepted_at: string | null;
    revoked_at: string | null;
    created_at: string;
    inviter: {
        id: string;
        name: string;
    } | null;
}

interface Member {
    id: string;
    user: User | null;
    role: string;
    status: string;
    joined_at: string | null;
    created_at: string;
}

interface Props {
    restaurant: Restaurant;
    membership: {
        role: string;
        user_id: string;
    };
    members: Member[];
    invitations: Invitation[];
}

const roleNames: Record<string, string> = {
    owner: 'Propietario',
    manager: 'Administrador',
    staff: 'Empleado',
    cook: 'Cocinero',
};

const statusNames: Record<string, string> = {
    active: 'Activo',
    inactive: 'Inactivo',
    pending: 'Pendiente',
    suspended: 'Suspendido',
};

function getInvitationStatus(invitation: Invitation): string {
    if (invitation.accepted_at) {
        return 'Aceptada';
    }

    if (invitation.revoked_at) {
        return 'Revocada';
    }

    if (new Date(invitation.expires_at).getTime() <= Date.now()) {
        return 'Vencida';
    }

    return 'Pendiente';
}

function formatDate(date: string): string {
    return new Date(date).toLocaleDateString('es-MX');
}

function statusStyle(status: string): string {
    switch (status) {
        case 'active':
            return 'bg-green-500/10 text-green-700 dark:text-green-400';
        case 'suspended':
            return 'bg-red-500/10 text-red-700 dark:text-red-400';
        case 'pending':
            return 'bg-amber-500/10 text-amber-700 dark:text-amber-400';
        default:
            return 'bg-muted text-muted-foreground';
    }
}

function invitationStatusStyle(status: string): string {
    switch (status) {
        case 'Aceptada':
            return 'bg-green-500/10 text-green-700 dark:text-green-400';
        case 'Pendiente':
            return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
        case 'Revocada':
            return 'bg-red-500/10 text-red-700 dark:text-red-400';
        default:
            return 'bg-muted text-muted-foreground';
    }
}

const inputClass =
    'rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-ring/30';

export default function RestaurantStaff({
    restaurant,
    membership,
    members,
    invitations,
}: Props) {
    const [successMessage, setSuccessMessage] = useState('');

    const canInvite = ['owner', 'manager'].includes(membership.role);

    const availableRoles =
        membership.role === 'owner'
            ? [
                  { value: 'manager', label: 'Administrador' },
                  { value: 'staff', label: 'Empleado' },
                  { value: 'cook', label: 'Cocinero' },
              ]
            : [
                  { value: 'staff', label: 'Empleado' },
                  { value: 'cook', label: 'Cocinero' },
              ];

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        role: 'staff',
    });

    const [roleChanges, setRoleChanges] = useState<Record<string, string>>(
        () =>
            Object.fromEntries(
                members.map((member) => [member.id, member.role]),
            ),
    );

    function canManageMember(member: Member): boolean {
        if (member.status !== 'active' || member.role === 'owner') {
            return false;
        }

        if (membership.role === 'owner') {
            return true;
        }

        return membership.role === 'manager' && member.role !== 'manager';
    }

    function canManageMemberStatus(member: Member): boolean {
        if (
            member.role === 'owner' ||
            member.user?.id === membership.user_id
        ) {
            return false;
        }

        if (membership.role === 'owner') {
            return true;
        }

        return (
            membership.role === 'manager' &&
            ['staff', 'cook'].includes(member.role)
        );
    }

    function getAvailableRoles(): { value: string; label: string }[] {
        if (membership.role === 'owner') {
            return [
                { value: 'manager', label: 'Administrador' },
                { value: 'staff', label: 'Empleado' },
                { value: 'cook', label: 'Cocinero' },
            ];
        }

        return [
            { value: 'staff', label: 'Empleado' },
            { value: 'cook', label: 'Cocinero' },
        ];
    }

    function updateMemberRole(member: Member) {
        const newRole = roleChanges[member.id];

        if (!newRole || newRole === member.role) {
            return;
        }

        router.put(
            `/restaurants/${restaurant.id}/staff/members/${member.id}/role`,
            {
                role: newRole,
            },
            {
                preserveScroll: true,
            },
        );
    }

    function updateMemberStatus(member: Member) {
        const newStatus =
            member.status === 'active' ? 'suspended' : 'active';

        const action =
            newStatus === 'suspended' ? 'suspender' : 'reactivar';

        if (
            !window.confirm(
                `¿Estás seguro de que deseas ${action} a este miembro?`,
            )
        ) {
            return;
        }

        router.patch(
            `/restaurants/${restaurant.id}/staff/members/${member.id}/status`,
            {
                status: newStatus,
            },
            {
                preserveScroll: true,
            },
        );
    }

    function submitInvitation(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setSuccessMessage('');

        post(`/restaurants/${restaurant.id}/staff/invitations`, {
            onSuccess: () => {
                reset('email');
                setSuccessMessage(
                    'La invitación fue enviada correctamente.',
                );
            },
        });
    }

    function revokeInvitation(invitationId: string) {
        if (
            !window.confirm(
                '¿Estás seguro de que deseas revocar esta invitación?',
            )
        ) {
            return;
        }

        router.delete(
            `/restaurants/${restaurant.id}/staff/invitations/${invitationId}`,
            {
                preserveScroll: true,
            },
        );
    }

    return (
        <>
            <Head title={`Personal - ${restaurant.name}`} />

            <main className="mx-auto max-w-7xl space-y-7 p-4 md:p-8">
                <header>
                    <Link
                        href={`/restaurants/${restaurant.id}/admin`}
                        className="text-sm text-muted-foreground transition hover:text-foreground"
                    >
                        ← Volver a administración
                    </Link>

                    <div className="mt-5">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Personal
                        </h1>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Administra los colaboradores de {restaurant.name}.
                        </p>
                    </div>
                </header>

                {/* INVITAR COLABORADOR */}

                {canInvite && (
                    <section className="rounded-xl border border-border bg-card p-5 md:p-6">
                        <div>
                            <h2 className="font-semibold">
                                Invitar colaborador
                            </h2>

                            <p className="mt-1 text-sm text-muted-foreground">
                                Se enviará un correo con un enlace para aceptar
                                la invitación.
                            </p>
                        </div>

                        <form
                            onSubmit={submitInvitation}
                            className="mt-5 grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(180px,1fr)_auto] md:items-end"
                        >
                            <div>
                                <label
                                    htmlFor="invitation-email"
                                    className="mb-1.5 block text-sm font-medium"
                                >
                                    Correo electrónico
                                </label>

                                <input
                                    id="invitation-email"
                                    type="email"
                                    value={data.email}
                                    onChange={(event) =>
                                        setData('email', event.target.value)
                                    }
                                    placeholder="colaborador@correo.com"
                                    required
                                    className={`w-full ${inputClass}`}
                                />

                                {errors.email && (
                                    <p className="mt-1.5 text-sm text-destructive">
                                        {errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="invitation-role"
                                    className="mb-1.5 block text-sm font-medium"
                                >
                                    Puesto
                                </label>

                                <select
                                    id="invitation-role"
                                    value={data.role}
                                    onChange={(event) =>
                                        setData('role', event.target.value)
                                    }
                                    className={`w-full ${inputClass}`}
                                >
                                    {availableRoles.map((role) => (
                                        <option
                                            key={role.value}
                                            value={role.value}
                                        >
                                            {role.label}
                                        </option>
                                    ))}
                                </select>

                                {errors.role && (
                                    <p className="mt-1.5 text-sm text-destructive">
                                        {errors.role}
                                    </p>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {processing ? 'Enviando...' : 'Enviar invitación'}
                            </button>
                        </form>

                        {successMessage && (
                            <p className="mt-4 rounded-lg bg-green-500/10 px-3 py-2 text-sm text-green-700 dark:text-green-400">
                                {successMessage}
                            </p>
                        )}
                    </section>
                )}

                {/* MIEMBROS */}

                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Miembros del restaurante
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Usuarios que forman parte del equipo.
                            </p>
                        </div>

                        <span className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground">
                            {members.length} miembros
                        </span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-border bg-card">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left text-sm">
                                <thead className="bg-muted/60 text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Nombre</th>
                                        <th className="px-4 py-3 font-medium">Correo</th>
                                        <th className="px-4 py-3 font-medium">Puesto</th>
                                        <th className="px-4 py-3 font-medium">Estado</th>
                                        <th className="px-4 py-3 font-medium">Fecha de ingreso</th>
                                        <th className="px-4 py-3 font-medium">Acciones</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-border">
                                    {members.map((member) => (
                                        <tr
                                            key={member.id}
                                            className="transition-colors hover:bg-muted/30"
                                        >
                                            <td className="px-4 py-3.5 font-medium">
                                                {member.user?.name ??
                                                    'Usuario no disponible'}
                                            </td>

                                            <td className="px-4 py-3.5 text-muted-foreground">
                                                {member.user?.email ?? '—'}
                                            </td>

                                            <td className="px-4 py-3.5">
                                                {roleNames[member.role] ??
                                                    member.role}
                                            </td>

                                            <td className="px-4 py-3.5">
                                                <span
                                                    className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle(member.status)}`}
                                                >
                                                    {statusNames[member.status] ??
                                                        member.status}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3.5 text-muted-foreground">
                                                {member.joined_at
                                                    ? formatDate(member.joined_at)
                                                    : '—'}
                                            </td>

                                            <td className="px-4 py-3.5">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    {canManageMember(member) && (
                                                        <>
                                                            <select
                                                                value={
                                                                    roleChanges[member.id] ??
                                                                    member.role
                                                                }
                                                                onChange={(event) =>
                                                                    setRoleChanges(
                                                                        (current) => ({
                                                                            ...current,
                                                                            [member.id]:
                                                                                event.target.value,
                                                                        }),
                                                                    )
                                                                }
                                                                className={`${inputClass} max-w-40`}
                                                            >
                                                                {getAvailableRoles().map(
                                                                    (role) => (
                                                                        <option
                                                                            key={role.value}
                                                                            value={role.value}
                                                                        >
                                                                            {role.label}
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>

                                                            <button
                                                                type="button"
                                                                disabled={
                                                                    !roleChanges[member.id] ||
                                                                    roleChanges[member.id] ===
                                                                        member.role
                                                                }
                                                                onClick={() =>
                                                                    updateMemberRole(member)
                                                                }
                                                                className="rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                                                            >
                                                                Guardar
                                                            </button>
                                                        </>
                                                    )}

                                                    {canManageMemberStatus(member) &&
                                                        (member.status === 'active' ||
                                                            member.status === 'suspended') && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    updateMemberStatus(member)
                                                                }
                                                                className={
                                                                    member.status === 'active'
                                                                        ? 'rounded-lg border border-destructive/30 px-3 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/10'
                                                                        : 'rounded-lg border border-green-600/30 px-3 py-2 text-xs font-medium text-green-700 transition hover:bg-green-500/10 dark:text-green-400'
                                                                }
                                                            >
                                                                {member.status === 'active'
                                                                    ? 'Suspender'
                                                                    : 'Reactivar'}
                                                            </button>
                                                        )}

                                                    {!canManageMember(member) &&
                                                        !canManageMemberStatus(member) && (
                                                            <span className="text-muted-foreground">
                                                                —
                                                            </span>
                                                        )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}

                                    {members.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-4 py-10 text-center text-muted-foreground"
                                            >
                                                Todavía no hay miembros registrados.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                {/* INVITACIONES */}

                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <h2 className="text-lg font-semibold">
                                Invitaciones enviadas
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Consulta el estado de las invitaciones.
                            </p>
                        </div>

                        <span className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground">
                            {invitations.length} invitaciones
                        </span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-border bg-card">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px] text-left text-sm">
                                <thead className="bg-muted/60 text-muted-foreground">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Correo</th>
                                        <th className="px-4 py-3 font-medium">Puesto</th>
                                        <th className="px-4 py-3 font-medium">Invitado por</th>
                                        <th className="px-4 py-3 font-medium">Enviada</th>
                                        <th className="px-4 py-3 font-medium">Vencimiento</th>
                                        <th className="px-4 py-3 font-medium">Estado</th>
                                        <th className="px-4 py-3 font-medium">Acciones</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-border">
                                    {invitations.map((invitation) => {
                                        const status =
                                            getInvitationStatus(invitation);

                                        const canRevoke =
                                            status === 'Pendiente' &&
                                            (membership.role === 'owner' ||
                                                (membership.role === 'manager' &&
                                                    invitation.role !== 'manager'));

                                        return (
                                            <tr
                                                key={invitation.id}
                                                className="transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-4 py-3.5 font-medium">
                                                    {invitation.email}
                                                </td>

                                                <td className="px-4 py-3.5">
                                                    {roleNames[invitation.role] ??
                                                        invitation.role}
                                                </td>

                                                <td className="px-4 py-3.5 text-muted-foreground">
                                                    {invitation.inviter?.name ??
                                                        'Usuario no disponible'}
                                                </td>

                                                <td className="px-4 py-3.5 text-muted-foreground">
                                                    {formatDate(invitation.created_at)}
                                                </td>

                                                <td className="px-4 py-3.5 text-muted-foreground">
                                                    {formatDate(invitation.expires_at)}
                                                </td>

                                                <td className="px-4 py-3.5">
                                                    <span
                                                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${invitationStatusStyle(status)}`}
                                                    >
                                                        {status}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-3.5">
                                                    {canRevoke ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                revokeInvitation(
                                                                    invitation.id,
                                                                )
                                                            }
                                                            className="rounded-lg border border-destructive/30 px-3 py-2 text-xs font-medium text-destructive transition hover:bg-destructive/10"
                                                        >
                                                            Revocar
                                                        </button>
                                                    ) : (
                                                        <span className="text-muted-foreground">
                                                            —
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {invitations.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={7}
                                                className="px-4 py-10 text-center text-muted-foreground"
                                            >
                                                Todavía no se han enviado invitaciones.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <footer className="border-t border-border pt-4">
                    <p className="text-sm text-muted-foreground">
                        Tu nivel de acceso:{' '}
                        <span className="font-medium text-foreground">
                            {roleNames[membership.role] ?? membership.role}
                        </span>
                    </p>
                </footer>
            </main>
        </>
    );
}
