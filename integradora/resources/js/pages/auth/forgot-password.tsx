
import { Form, Head } from '@inertiajs/react';
import { ArrowLeft, LockKeyhole, ShieldCheck } from 'lucide-react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { update } from '@/routes/password';
import { login } from '@/routes';

type Props = {
    token: string;
    email: string;
    passwordRules: string;
};

export default function ResetPassword({
    token,
    email,
    passwordRules,
}: Props) {
    return (
        <>
            <Head title="Nueva contraseña | Spellloud" />

            <div className="space-y-6">
                <div className="flex flex-col items-center text-center">
                    <div className="mb-5 flex size-20 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <ShieldCheck className="size-10" strokeWidth={1.6} />
                    </div>

                    <h2 className="text-xl font-bold tracking-tight text-foreground">
                        Crea una nueva contraseña
                    </h2>

                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                        Estás a un paso de recuperar tu cuenta de Spellloud.
                        Introduce tu nueva contraseña y confírmala para
                        continuar.
                    </p>
                </div>

                <Form
                    {...update.form()}
                    resetOnSuccess={[
                        'password',
                        'password_confirmation',
                    ]}
                    className="flex flex-col gap-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <input type="hidden" name="token" value={token} />
                            <input type="hidden" name="email" value={email} />

                            <div className="grid gap-2">
                                <Label
                                    htmlFor="password"
                                    className="text-sm font-semibold"
                                >
                                    Nueva contraseña
                                </Label>

                                <div className="relative">
                                    <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 z-10 size-4 -translate-y-1/2 text-muted-foreground" />

                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        autoFocus
                                        autoComplete="new-password"
                                        placeholder="Introduce tu nueva contraseña"
                                        passwordrules={passwordRules}
                                        className="h-12 rounded-xl bg-background pl-10"
                                    />
                                </div>

                                <InputError message={errors.password} />
                            </div>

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
                                        name="password_confirmation"
                                        required
                                        autoComplete="new-password"
                                        placeholder="Repite tu nueva contraseña"
                                        passwordrules={passwordRules}
                                        className="h-12 rounded-xl bg-background pl-10"
                                    />
                                </div>

                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-12 w-full rounded-xl font-semibold shadow-sm transition-all hover:shadow-md"
                            >
                                {processing && <Spinner />}
                                Actualizar contraseña
                            </Button>
                        </>
                    )}
                </Form>

                <div className="border-t border-border pt-5 text-center">
                    <TextLink
                        href={login()}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        Volver a iniciar sesión
                    </TextLink>
                </div>
            </div>
        </>
    );
}

ResetPassword.layout = {
    title: 'Restablece tu contraseña',
    description:
        'Elige una contraseña nueva y segura para tu cuenta de Spellloud.',
};
