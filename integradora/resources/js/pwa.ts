
export function registerPWA() {
    if (!('serviceWorker' in navigator)) {
        console.warn('Este navegador no soporta Service Workers.');
        return;
    }

    window.addEventListener('load', () => {
        navigator.serviceWorker
            .register('/service-worker.js', {
                scope: '/',
            })
            .then((registration) => {
                console.log(
                    'Spellloud PWA registrada correctamente:',
                    registration.scope,
                );
            })
            .catch((error: unknown) => {
                console.error(
                    'Error al registrar Spellloud PWA:',
                    error,
                );
            });
    });
}
