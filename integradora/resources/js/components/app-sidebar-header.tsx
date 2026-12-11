
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    return (
        <header
            className="
                sticky top-0 z-30
                flex h-16 shrink-0 items-center gap-3
                border-b border-[#e3e3e0]
                bg-[#FDFDFC]/95 px-4
                backdrop-blur-md
                transition-[width,height] ease-linear

                group-has-data-[collapsible=icon]/sidebar-wrapper:h-14
                md:px-6

                dark:border-[#3E3E3A]
                dark:bg-[#161615]/95
            "
        >
            <div className="flex min-w-0 items-center gap-3">
                <SidebarTrigger
                    className="
                        -ml-1 size-9 rounded-xl
                        text-[#55554f]
                        transition-colors duration-200

                        hover:bg-[#f3f2ef]
                        hover:text-[#f53003]

                        dark:text-[#b8b8b0]
                        dark:hover:bg-[#292927]
                        dark:hover:text-[#f53003]
                    "
                />

                <div className="h-5 w-px shrink-0 bg-[#e3e3e0] dark:bg-[#3E3E3A]" />

                <div className="min-w-0">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>
        </header>
    );
}
