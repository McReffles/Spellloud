
import { Form, Head } from '@inertiajs/react';
import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/password/confirm';
import { logout } from '@/routes';

export default function ConfirmPassword() {
    return (
        <>
            <Head title="Confirmar contraseña | Spellloud" />

            <div className="space-y-6">
                <div className="flex flex-col items-center text-center">
                    <div className="mb-5 flex size-20 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <ShieldCheck className="size-10" strokeWidth={1.6} />
                    </div>

                    <h2 className="text-xl font-bold tracking-tight text-foreground">
                        Confirma tu identidad
                    </h2>

                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                        Para proteger tu cuenta de Spellloud, necesitamos que
                        confirmes tu contraseña antes de continuar.
                    </p>
                </div>

                <div className="rounded-xl border border-border bg-muted/40 p-4">
                    <div className="flex items-start gap-3">
                        <LockKeyhole className="mt-0.5 size-5 shrink-0 text-primary" />

                        <div>
                            <p className="text-sm font-semibold text-foreground">
                                Tu cuenta está protegida
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                Esta comprobación ayuda a mantener segura tu
                                información y tus operaciones.
                            </p>
                        </div>
                    </div>
                </div>

                <Form
                    {...store.form()}
                    resetOnSuccess
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label
                                    htmlFor="password"
                                    className="text-sm font-semibold"
                                >
                                    Contraseña actual
                                </Label>

                                <div className="relative">
                                    <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />

                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        autoFocus
                                        autoComplete="current-password"
                                        placeholder="Introduce tu contraseña"
                                        className="h-12 rounded-xl bg-background pl-10"
                                    />
                                </div>

                                <InputError message={errors.password} />
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-12 w-full rounded-xl font-semibold shadow-sm transition-all hover:shadow-md"
                            >
                                {processing && <Spinner />}
                                Confirmar contraseña
                            </Button>
                        </>
                    )}
                </Form>

                <div className="border-t border-border pt-5 text-center">
                    <TextLink
                        href={logout()}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        Cerrar sesión
                    </TextLink>
                </div>
            </div>
        </>
    );
}

ConfirmPassword.layout = {
    title: 'Verificación de seguridad',
    description:
        'Confirma tu contraseña para continuar de forma segura en Spellloud.',
};
