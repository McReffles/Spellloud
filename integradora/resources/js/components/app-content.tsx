
import * as React from 'react';
import { SidebarInset } from '@/components/ui/sidebar';
import type { AppVariant } from '@/types';

type Props = React.ComponentProps<'main'> & {
    variant?: AppVariant;
};

export function AppContent({
    variant = 'sidebar',
    children,
    className,
    ...props
}: Props) {
    const contentClassName = `
        relative flex min-h-0 w-full flex-1 flex-col
        gap-6 p-4 sm:p-6 lg:p-8
        ${className ?? ''}
    `;

    if (variant === 'sidebar') {
        return (
            <SidebarInset
                className={`
                    min-w-0 bg-[#F7F6F3]
                    dark:bg-[#111110]
                    ${contentClassName}
                `}
                {...props}
            >
                {children}
            </SidebarInset>
        );
    }

    return (
        <main
            className={`
                mx-auto min-h-0 w-full max-w-7xl
                rounded-2xl bg-[#F7F6F3]
                dark:bg-[#111110]
                ${contentClassName}
            `}
            {...props}
        >
            {children}
        </main>
    );
}
