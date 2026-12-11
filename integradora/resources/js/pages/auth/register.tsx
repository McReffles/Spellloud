
import { useState } from 'react';
import { Form, Head } from '@inertiajs/react';
import {
    UserRound,
    Mail,
    LockKeyhole,
    Store,
    User,
    ChevronDown,
} from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Props = {
    passwordRules: string;
};

type AccountType = 'customer' | 'owner';

export default function Register({ passwordRules }: Props) {
    const [accountType, setAccountType] =
        useState<AccountType>('customer');

    return (
        <>
            <Head title="Crear cuenta | Spellloud" />

            <div className="space-y-6">
                <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
                    <div className="flex items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <UserRound className="size-5" />
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-foreground">
                                Únete a Spellloud
                            </p>

                            <p className="mt-0.5 text-xs text-muted-foreground">
                                Crea tu cuenta y comienza a disfrutar de la plataforma.
                            </p>
                        </div>
                    </div>
                </div>

                <Form
                    {...store.form()}
                    resetOnSuccess={[
                        'password',
                        'password_confirmation',
                    ]}
                    disableWhileProcessing
                    className="flex flex-col gap-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-5">
                                {/* Nombre */}
                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="name"
                                        className="text-sm font-semibold"
                                    >
                                        Nombre completo
                                    </Label>

                                    <div className="relative">
                                        <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                        <Input
                                            id="name"
                                            type="text"
                                            required
                                            autoFocus
                                            tabIndex={1}
                                            autoComplete="name"
                                            name="name"
                                            placeholder="Tu nombre completo"
                                            className="h-12 rounded-xl bg-background pl-10"
                                        />
                                    </div>

                                    <InputError message={errors.name} />
                                </div>

                                {/* Correo */}
                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="email"
                                        className="text-sm font-semibold"
                                    >
                                        Correo electrónico
                                    </Label>

                                    <div className="relative">
                                        <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                        <Input
                                            id="email"
                                            type="email"
                                            required
                                            tabIndex={2}
                                            autoComplete="email"
                                            name="email"
                                            placeholder="correo@ejemplo.com"
                                            className="h-12 rounded-xl bg-background pl-10"
                                        />
                                    </div>

                                    <InputError message={errors.email} />
                                </div>

                                {/* Tipo de cuenta */}
                                <div className="grid gap-3">
                                    <div>
                                        <Label
                                            htmlFor="account_type"
                                            className="text-sm font-semibold"
                                        >
                                            ¿Cómo quieres utilizar Spellloud?
                                        </Label>

                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Selecciona el tipo de cuenta que deseas crear.
                                        </p>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setAccountType('customer')
                                            }
                                            className={`
                                                flex flex-col items-start gap-3
                                                rounded-xl border p-4 text-left
                                                transition-all duration-200
                                                ${
                                                    accountType === 'customer'
                                                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                        : 'border-border bg-card hover:border-primary/40 hover:bg-accent/30'
                                                }
                                            `}
                                        >
                                            <div className={`rounded-xl p-2.5 ${
                                                accountType === 'customer'
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted text-muted-foreground'
                                            }`}>
                                                <UserRound className="size-5" />
                                            </div>

                                            <div>
                                                <p className="text-sm font-semibold text-foreground">
                                                    Cliente
                                                </p>

                                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                    Explora restaurantes y realiza pedidos.
                                                </p>
                                            </div>

                                            <span className={`text-xs font-semibold ${
                                                accountType === 'customer'
                                                    ? 'text-primary'
                                                    : 'text-muted-foreground'
                                            }`}>
                                                {accountType === 'customer'
                                                    ? 'Seleccionado'
                                                    : 'Seleccionar'}
                                            </span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setAccountType('owner')
                                            }
                                            className={`
                                                flex flex-col items-start gap-3
                                                rounded-xl border p-4 text-left
                                                transition-all duration-200
                                                ${
                                                    accountType === 'owner'
                                                        ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                                                        : 'border-border bg-card hover:border-primary/40 hover:bg-accent/30'
                                                }
                                            `}
                                        >
                                            <div className={`rounded-xl p-2.5 ${
                                                accountType === 'owner'
                                                    ? 'bg-primary text-primary-foreground'
                                                    : 'bg-muted text-muted-foreground'
                                            }`}>
                                                <Store className="size-5" />
                                            </div>

                                            <div>
                                                <p className="text-sm font-semibold text-foreground">
                                                    Propietario
                                                </p>

                                                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                                    Registra y administra tu restaurante.
                                                </p>
                                            </div>

                                            <span className={`text-xs font-semibold ${
                                                accountType === 'owner'
                                                    ? 'text-primary'
                                                    : 'text-muted-foreground'
                                            }`}>
                                                {accountType === 'owner'
                                                    ? 'Seleccionado'
                                                    : 'Seleccionar'}
                                            </span>
                                        </button>
                                    </div>

                                    <input
                                        type="hidden"
                                        name="account_type"
                                        value={accountType}
                                    />

                                    <InputError
                                        message={errors.account_type}
                                    />
                                </div>

                                {/* Nombre del restaurante */}
                                {accountType === 'owner' && (
                                    <div className="grid gap-2 rounded-xl border border-primary/20 bg-primary/5 p-4">
                                        <Label
                                            htmlFor="restaurant_name"
                                            className="text-sm font-semibold"
                                        >
                                            Nombre de tu restaurante
                                        </Label>

                                        <p className="text-xs text-muted-foreground">
                                            Este será el nombre inicial de tu restaurante en Spellloud.
                                        </p>

                                        <div className="relative">
                                            <Store className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                            <Input
                                                id="restaurant_name"
                                                type="text"
                                                name="restaurant_name"
                                                required
                                                maxLength={255}
                                                placeholder="Mi restaurante"
                                                tabIndex={4}
                                                className="h-12 rounded-xl bg-background pl-10"
                                            />
                                        </div>

                                        <InputError
                                            message={errors.restaurant_name}
                                        />
                                    </div>
                                )}

                                {/* Contraseña */}
                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="password"
                                        className="text-sm font-semibold"
                                    >
                                        Contraseña
                                    </Label>

                                    <div className="relative">
                                        <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />

                                        <PasswordInput
                                            id="password"
                                            required
                                            tabIndex={5}
                                            autoComplete="new-password"
                                            name="password"
                                            placeholder="Crea una contraseña"
                                            passwordrules={passwordRules}
                                            className="h-12 rounded-xl bg-background pl-10"
                                        />
                                    </div>

                                    <InputError message={errors.password} />
                                </div>

                                {/* Confirmar contraseña */}
                                <div className="grid gap-2">
                                    <Label
                                        htmlFor="password_confirmation"
                                        className="text-sm font-semibold"
                                    >
                                        Confirmar contraseña
                                    </Label>

                                    <div className="relative">
                                        <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />

                                        <PasswordInput
                                            id="password_confirmation"
                                            required
                                            tabIndex={6}
                                            autoComplete="new-password"
                                            name="password_confirmation"
                                            placeholder="Repite tu contraseña"
                                            passwordrules={passwordRules}
                                            className="h-12 rounded-xl bg-background pl-10"
                                        />
                                    </div>

                                    <InputError
                                        message={errors.password_confirmation}
                                    />
                                </div>

                                {/* Enviar */}
                                <Button
                                    type="submit"
                                    className="mt-2 h-12 w-full rounded-xl text-sm font-semibold shadow-sm transition-all hover:shadow-md"
                                    tabIndex={7}
                                    disabled={processing}
                                    data-test="register-user-button"
                                >
                                    {processing && <Spinner />}
                                    Crear cuenta
                                </Button>
                            </div>

                            <div className="border-t border-border pt-5 text-center text-sm text-muted-foreground">
                                ¿Ya tienes una cuenta?{' '}
                                <TextLink
                                    href={login()}
                                    tabIndex={8}
                                    className="font-semibold text-primary hover:underline"
                                >
                                    Iniciar sesión
                                </TextLink>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

Register.layout = {
    title: 'Crea tu cuenta en Spellloud',
    description:
        'Regístrate para descubrir restaurantes o administrar tu propio negocio.',
};
