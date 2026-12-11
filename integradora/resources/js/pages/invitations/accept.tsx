
import { Head, router } from '@inertiajs/react';

interface Props {
    invitation: {
        restaurant: string;
        role: string;
        email: string;
        expires_at: string;
    };
    token: string;
    canAccept: boolean;
    userEmail: string;
}

const roleNames: Record<string, string> = {
    manager: 'Administrador',
    staff: 'Empleado',
    cook: 'Cocinero',
};

export default function AcceptInvitation({
    invitation,
    token,
    canAccept,
    userEmail,
}: Props) {
    function acceptInvitation() {
        router.post(`/staff/invitations/${token}/accept`);
    }

    return (
        <>
            <Head title="Aceptar invitación" />

            <main className="mx-auto max-w-xl p-6">
                <h1 className="text-2xl font-bold">
                    Invitación de restaurante
                </h1>

                <div className="mt-6 rounded-lg border p-5">
                    <p>
                        Has sido invitado a colaborar en:
                    </p>

                    <h2 className="mt-2 text-xl font-semibold">
                        {invitation.restaurant}
                    </h2>

                    <p className="mt-4">
                        Puesto: {roleNames[invitation.role] ?? invitation.role}
                    </p>

                    <p>
                        Correo invitado: {invitation.email}
                    </p>

                    <p className="mt-2 text-sm text-gray-500">
                        Esta invitación vence el: {invitation.expires_at}
                    </p>
                </div>

                {canAccept ? (
                    <button
                        type="button"
                        onClick={acceptInvitation}
                        className="mt-6 rounded-lg bg-black px-5 py-3 text-white"
                    >
                        Aceptar invitación
                    </button>
                ) : (
                    <div className="mt-6 rounded-lg border border-red-300 p-4">
                        <p className="font-semibold text-red-600">
                            No puedes aceptar esta invitación con esta cuenta.
                        </p>

                        <p className="mt-2">
                            La invitación fue enviada a {invitation.email},
                            pero has iniciado sesión como {userEmail}.
                        </p>
                    </div>
                )}
            </main>
        </>
    );
}
