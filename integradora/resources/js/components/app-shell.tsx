
import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import type { AppVariant } from '@/types';

type Props = {
    children: ReactNode;
    variant?: AppVariant;
};

export function AppShell({ children, variant = 'sidebar' }: Props) {
    const isOpen = usePage().props.sidebarOpen;

    if (variant === 'header') {
        return (
            <div
                className="
                    flex min-h-screen w-full flex-col
                    bg-[#F7F6F3] text-[#1b1b18]
                    dark:bg-[#111110] dark:text-[#EDEDEC]
                "
            >
                {children}
            </div>
        );
    }

    return (
        <SidebarProvider
            defaultOpen={isOpen}
            className="
                min-h-screen w-full
                bg-[#F7F6F3] text-[#1b1b18]
                dark:bg-[#111110] dark:text-[#EDEDEC]
            "
        >
            {children}
        </SidebarProvider>
    );
}
