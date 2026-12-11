
import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Bienvenido" />

            <div className="min-h-screen overflow-hidden bg-[#F6F1EA] text-[#4B2E2A]">
                {/* NAVBAR */}
                <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex size-11 items-center justify-center rounded-2xl bg-[#FF6A2A] text-white shadow-lg shadow-orange-200/60">
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                className="size-6"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path d="M4 10h16M5 10l1.5 10h11L19 10" />
                                <path d="M8 10V6a4 4 0 0 1 8 0v4" />
                                <path d="M9 15h6" />
                            </svg>
                        </div>

                        <div>
                            <span className="block text-xl font-bold tracking-tight">
                                Spellloud
                            </span>
                            <span className="text-[10px] font-semibold tracking-[0.2em] text-[#987A6C] uppercase">
                                Gestión gastronómica
                            </span>
                        </div>
                    </Link>

                    <nav className="flex items-center gap-3">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="rounded-xl bg-[#4B2E2A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#654039]"
                            >
                                Ir al panel
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="hidden rounded-xl px-4 py-3 text-sm font-semibold text-[#4B2E2A] transition hover:bg-[#FFD0A3]/40 sm:block"
                                >
                                    Iniciar sesión
                                </Link>

                                <Link
                                    href={register()}
                                    className="rounded-xl bg-[#FF6A2A] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-200/50 transition hover:-translate-y-0.5 hover:bg-[#EA571C]"
                                >
                                    Comenzar
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                {/* HERO */}
                <main>
                    <section className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 pt-14 pb-24 lg:grid-cols-2 lg:px-10 lg:pt-24">
                        <div className="relative z-10">
                            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#FFD0A3] bg-[#FFF8F0] px-4 py-2 text-xs font-semibold tracking-wide text-[#A65A35]">
                                <span className="size-2 rounded-full bg-[#FF6A2A]" />
                                UNA NUEVA FORMA DE GESTIONAR RESTAURANTES
                            </div>

                            <h1 className="max-w-2xl text-5xl leading-[1.08] font-bold tracking-tight sm:text-6xl lg:text-7xl">
                                Tu restaurante,
                                <span className="block text-[#FF6A2A]">
                                    todo en un
                                </span>
                                solo lugar.
                            </h1>

                            <p className="mt-7 max-w-lg text-base leading-8 text-[#806A60] sm:text-lg">
                                Administra restaurantes, sucursales, productos
                                y equipos de trabajo desde una plataforma
                                diseñada para simplificar tus operaciones.
                            </p>

                            <div className="mt-9 flex flex-wrap items-center gap-4">
                                {auth.user ? (
                                    <Link
                                        href={dashboard()}
                                        className="group inline-flex items-center gap-3 rounded-2xl bg-[#FF6A2A] px-7 py-4 font-semibold text-white shadow-xl shadow-orange-200/60 transition hover:-translate-y-1 hover:bg-[#EA571C]"
                                    >
                                        Ir a mi panel
                                        <span className="transition group-hover:translate-x-1">
                                            →
                                        </span>
                                    </Link>
                                ) : (
                                    <>
                                        <Link
                                            href={register()}
                                            className="group inline-flex items-center gap-3 rounded-2xl bg-[#FF6A2A] px-7 py-4 font-semibold text-white shadow-xl shadow-orange-200/60 transition hover:-translate-y-1 hover:bg-[#EA571C]"
                                        >
                                            Crear una cuenta
                                            <span className="transition group-hover:translate-x-1">
                                                →
                                            </span>
                                        </Link>

                                        <Link
                                            href={login()}
                                            className="rounded-2xl border border-[#E5D7C9] bg-[#FFFCF8] px-7 py-4 font-semibold transition hover:border-[#FF9A4D] hover:bg-white"
                                        >
                                            Ya tengo una cuenta
                                        </Link>
                                    </>
                                )}
                            </div>

                            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[#E8DED3] pt-7">
                                <div>
                                    <p className="text-2xl font-bold">01</p>
                                    <p className="mt-1 text-xs text-[#987A6C]">
                                        Panel centralizado
                                    </p>
                                </div>
                                <div className="h-10 w-px bg-[#E8DED3]" />
                                <div>
                                    <p className="text-2xl font-bold">02</p>
                                    <p className="mt-1 text-xs text-[#987A6C]">
                                        Múltiples sucursales
                                    </p>
                                </div>
                                <div className="h-10 w-px bg-[#E8DED3]" />
                                <div>
                                    <p className="text-2xl font-bold">03</p>
                                    <p className="mt-1 text-xs text-[#987A6C]">
                                        Gestión de equipos
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* VISUAL DEL PANEL */}
                        <div className="relative mx-auto w-full max-w-xl">
                            <div className="absolute -top-16 -right-10 size-64 rounded-full bg-[#FFD0A3]/50 blur-3xl" />
                            <div className="absolute -bottom-12 -left-10 size-56 rounded-full bg-[#FF9A4D]/20 blur-3xl" />

                            <div className="relative rotate-1 rounded-[2rem] border border-[#E8DED3] bg-[#FFFCF8] p-3 shadow-2xl shadow-[#4B2E2A]/10">
                                <div className="overflow-hidden rounded-[1.4rem] bg-[#F6F1EA]">
                                    {/* Barra del panel */}
                                    <div className="flex items-center justify-between border-b border-[#E8DED3] bg-[#FFFCF8] px-5 py-4">
                                        <div className="flex items-center gap-2">
                                            <div className="size-8 rounded-xl bg-[#FF6A2A]" />
                                            <div>
                                                <p className="text-xs font-bold">
                                                    Panel de administración
                                                </p>
                                                <p className="text-[10px] text-[#987A6C]">
                                                    Vista general
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex gap-1.5">
                                            <span className="size-2 rounded-full bg-[#FFD0A3]" />
                                            <span className="size-2 rounded-full bg-[#FF9A4D]" />
                                            <span className="size-2 rounded-full bg-[#FF6A2A]" />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-[90px_1fr] sm:grid-cols-[115px_1fr]">
                                        {/* Menú lateral ilustrativo */}
                                        <aside className="space-y-4 border-r border-[#E8DED3] bg-[#FFFCF8] p-3 sm:p-4">
                                            <div className="mb-7 h-2 w-12 rounded-full bg-[#E8DED3]" />

                                            {[
                                                'Inicio',
                                                'Restaurantes',
                                                'Sucursales',
                                                'Catálogo',
                                                'Personal',
                                            ].map((item, index) => (
                                                <div
                                                    key={item}
                                                    className={`rounded-lg px-2 py-2 text-[9px] font-medium sm:text-[10px] ${
                                                        index === 0
                                                            ? 'bg-[#FFE3CA] text-[#A94D25]'
                                                            : 'text-[#987A6C]'
                                                    }`}
                                                >
                                                    {item}
                                                </div>
                                            ))}
                                        </aside>

                                        {/* Contenido ilustrativo */}
                                        <div className="min-w-0 p-3 sm:p-5">
                                            <div className="mb-5">
                                                <p className="text-sm font-bold sm:text-base">
                                                    Resumen general
                                                </p>
                                                <p className="mt-1 text-[9px] text-[#987A6C] sm:text-[10px]">
                                                    Administra tu negocio
                                                    fácilmente
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                                <div className="rounded-xl border border-[#E8DED3] bg-[#FFFCF8] p-3">
                                                    <div className="mb-3 flex size-7 items-center justify-center rounded-lg bg-[#FFE3CA] text-xs">
                                                        ◈
                                                    </div>
                                                    <p className="text-lg font-bold">
                                                        04
                                                    </p>
                                                    <p className="text-[9px] text-[#987A6C]">
                                                        Restaurantes
                                                    </p>
                                                </div>

                                                <div className="rounded-xl border border-[#E8DED3] bg-[#FFFCF8] p-3">
                                                    <div className="mb-3 flex size-7 items-center justify-center rounded-lg bg-[#FFD0A3]/50 text-xs">
                                                        ⌖
                                                    </div>
                                                    <p className="text-lg font-bold">
                                                        08
                                                    </p>
                                                    <p className="text-[9px] text-[#987A6C]">
                                                        Sucursales
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-3 rounded-xl border border-[#E8DED3] bg-[#FFFCF8] p-3 sm:p-4">
                                                <div className="mb-4 flex items-center justify-between">
                                                    <p className="text-[10px] font-bold sm:text-xs">
                                                        Actividad reciente
                                                    </p>
                                                    <span className="text-[9px] text-[#FF6A2A]">
                                                        Ver todo
                                                    </span>
                                                </div>

                                                {[
                                                    ['Restaurante Centro', 'Activo'],
                                                    ['Sucursal Norte', 'Activa'],
                                                    ['Catálogo', 'Actualizado'],
                                                ].map(([name, status]) => (
                                                    <div
                                                        key={name}
                                                        className="flex items-center justify-between gap-2 border-t border-[#F0E8DE] py-3"
                                                    >
                                                        <div className="flex min-w-0 items-center gap-2">
                                                            <div className="size-7 shrink-0 rounded-lg bg-[#FFE3CA]" />
                                                            <p className="truncate text-[9px] font-medium sm:text-[10px]">
                                                                {name}
                                                            </p>
                                                        </div>
                                                        <span className="shrink-0 rounded-full bg-[#FCE9D8] px-2 py-1 text-[8px] font-semibold text-[#A65A35]">
                                                            {status}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-3 rounded-xl bg-[#4B2E2A] p-3 text-white">
                                                <p className="text-[10px] font-semibold">
                                                    Todo organizado en un solo
                                                    lugar.
                                                </p>
                                                <p className="mt-1 text-[9px] text-[#FFD0A3]">
                                                    Una plataforma, múltiples
                                                    posibilidades.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute -right-4 -bottom-7 rounded-2xl border border-[#E8DED3] bg-[#FFFCF8] px-5 py-4 shadow-xl sm:-right-8">
                                <div className="flex items-center gap-3">
                                    <div className="flex size-10 items-center justify-center rounded-xl bg-[#FFE3CA] text-lg">
                                        ✓
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold">
                                            Gestión centralizada
                                        </p>
                                        <p className="text-[10px] text-[#987A6C]">
                                            Todo bajo control
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* SECCIÓN DE FUNCIONES */}
                    <section className="bg-[#FFFCF8] py-24">
                        <div className="mx-auto max-w-7xl px-6 lg:px-10">
                            <div className="mx-auto max-w-2xl text-center">
                                <span className="text-xs font-bold tracking-[0.2em] text-[#FF6A2A] uppercase">
                                    Una plataforma completa
                                </span>

                                <h2 className="mt-4 text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
                                    Todo lo que necesitas para administrar tu
                                    restaurante.
                                </h2>

                                <p className="mt-5 leading-7 text-[#806A60]">
                                    Organiza los diferentes aspectos de tu
                                    negocio desde una sola herramienta, con
                                    espacios de trabajo claros y fáciles de
                                    utilizar.
                                </p>
                            </div>

                            <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                                {[
                                    {
                                        number: '01',
                                        icon: '◈',
                                        title: 'Restaurantes',
                                        description:
                                            'Administra diferentes restaurantes desde una misma cuenta.',
                                    },
                                    {
                                        number: '02',
                                        icon: '⌖',
                                        title: 'Sucursales',
                                        description:
                                            'Organiza ubicaciones, horarios y zonas de entrega.',
                                    },
                                    {
                                        number: '03',
                                        icon: '▦',
                                        title: 'Catálogo',
                                        description:
                                            'Gestiona productos, variantes, imágenes y modificadores.',
                                    },
                                    {
                                        number: '04',
                                        icon: '♧',
                                        title: 'Personal',
                                        description:
                                            'Invita colaboradores y administra sus responsabilidades.',
                                    },
                                ].map((feature) => (
                                    <article
                                        key={feature.number}
                                        className="group rounded-2xl border border-[#E8DED3] bg-[#F6F1EA] p-7 transition duration-300 hover:-translate-y-1 hover:border-[#FF9A4D] hover:shadow-xl hover:shadow-[#4B2E2A]/5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex size-12 items-center justify-center rounded-2xl bg-[#FFE3CA] text-xl text-[#B9572D] transition group-hover:bg-[#FF6A2A] group-hover:text-white">
                                                {feature.icon}
                                            </div>

                                            <span className="text-xs font-semibold text-[#C7B6A6]">
                                                {feature.number}
                                            </span>
                                        </div>

                                        <h3 className="mt-8 text-lg font-bold">
                                            {feature.title}
                                        </h3>

                                        <p className="mt-3 text-sm leading-7 text-[#806A60]">
                                            {feature.description}
                                        </p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* SECCIÓN FINAL */}
                    <section className="px-6 py-24 lg:px-10">
                        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#4B2E2A] px-8 py-16 text-center text-white sm:px-16">
                            <div className="absolute -top-24 -right-20 size-80 rounded-full bg-[#FF6A2A]/20 blur-3xl" />
                            <div className="absolute -bottom-32 -left-20 size-80 rounded-full bg-[#FF9A4D]/10 blur-3xl" />

                            <div className="relative mx-auto max-w-2xl">
                                <span className="text-xs font-semibold tracking-[0.2em] text-[#FFD0A3] uppercase">
                                    Empieza hoy
                                </span>

                                <h2 className="mt-5 text-3xl leading-tight font-bold tracking-tight sm:text-5xl">
                                    Tu negocio merece una mejor forma de
                                    trabajar.
                                </h2>

                                <p className="mt-6 leading-7 text-[#E4CFC0]">
                                    Centraliza la administración de tus
                                    restaurantes y prepara tu negocio para
                                    crecer.
                                </p>

                                {!auth.user && (
                                    <Link
                                        href={register()}
                                        className="mt-9 inline-flex items-center gap-3 rounded-xl bg-[#FF6A2A] px-7 py-4 font-semibold text-white transition hover:-translate-y-1 hover:bg-[#FF9A4D]"
                                    >
                                        Crear mi cuenta
                                        <span>→</span>
                                    </Link>
                                )}
                            </div>
                        </div>
                    </section>
                </main>

                {/* FOOTER */}
                <footer className="border-t border-[#E8DED3] bg-[#F6F1EA]">
                    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-center sm:flex-row sm:text-left lg:px-10">
                        <div>
                            <p className="font-bold">Spellloud</p>
                            <p className="mt-1 text-xs text-[#987A6C]">
                                Gestión gastronómica
                            </p>
                        </div>

                        <p className="text-xs text-[#987A6C]">
                            Plataforma de administración para restaurantes.
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
