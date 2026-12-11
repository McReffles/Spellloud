
import { Head, Form } from '@inertiajs/react';
import { MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

export default function VerifyEmail({ status }: { status?: string }) {
    return (
        <>
            <Head title="Verificar correo | Spellloud" />

            <div className="space-y-6">
                <div className="flex flex-col items-center text-center">
                    <div className="mb-5 flex size-20 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                        <MailCheck className="size-10" strokeWidth={1.6} />
                    </div>

                    <h2 className="text-xl font-bold tracking-tight text-foreground">
                        Verifica tu correo electrónico
                    </h2>

                    <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
                        ¡Ya casi estás dentro de Spellloud! Enviamos un enlace
                        de verificación a tu correo electrónico. Ábrelo para
                        confirmar tu dirección y activar tu acceso.
                    </p>
                </div>

                {status === 'verification-link-sent' && (
                    <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-300">
                        <ShieldCheck className="mt-0.5 size-5 shrink-0" />

                        <div>
                            <p className="font-semibold">
                                Correo enviado correctamente
                            </p>

                            <p className="mt-1 leading-relaxed">
                                Hemos enviado un nuevo enlace de verificación.
                                Revisa tu bandeja de entrada.
                            </p>
                        </div>
                    </div>
                )}

                <div className="rounded-xl border border-border bg-muted/40 p-4">
                    <div className="flex items-start gap-3">
                        <MailCheck className="mt-0.5 size-5 shrink-0 text-primary" />

                        <div>
                            <p className="text-sm font-semibold text-foreground">
                                ¿No encuentras el correo?
                            </p>

                            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                Revisa también la carpeta de spam o correo no
                                deseado. Si no aparece, puedes solicitar otro
                                enlace.
                            </p>
                        </div>
                    </div>
                </div>

                <Form
                    {...send.form()}
                    className="flex flex-col gap-4"
                >
                    {({ processing }) => (
                        <>
                            <Button
                                type="submit"
                                disabled={processing}
                                className="h-12 w-full rounded-xl font-semibold shadow-sm transition-all hover:shadow-md"
                            >
                                {processing ? (
                                    <Spinner />
                                ) : (
                                    <RefreshCw className="size-4" />
                                )}

                                Reenviar correo de verificación
                            </Button>

                            <TextLink
                                href={logout()}
                                className="text-center text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                            >
                                Cerrar sesión
                            </TextLink>
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Confirma tu correo',
    description:
        'Verifica tu dirección de correo electrónico para continuar utilizando Spellloud.',
};
