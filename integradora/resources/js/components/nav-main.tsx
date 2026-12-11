
import { Link } from '@inertiajs/react';
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

export function NavMain({ items }: { items: NavItem[] }) {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <SidebarGroup className="px-2 py-2">
            <SidebarGroupLabel
                className="
                    mb-3 px-3
                    text-[10px] font-semibold uppercase tracking-[0.16em]
                    text-[#8b8b83]
                    dark:text-[#8b8b83]
                "
            >
                Plataforma
            </SidebarGroupLabel>

            <SidebarMenu className="gap-1.5">
                {items.map((item) => {
                    const active = isCurrentUrl(item.href);

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={active}
                                tooltip={{ children: item.title }}
                                className="
                                    group relative h-11 rounded-xl px-3
                                    text-[13px] font-medium
                                    text-[#55554f]
                                    transition-all duration-200

                                    hover:bg-[#f3f2ef]
                                    hover:text-[#1b1b18]

                                    data-[active=true]:bg-[#f53003]
                                    data-[active=true]:text-white
                                    data-[active=true]:shadow-sm

                                    data-[active=true]:hover:bg-[#e62900]

                                    dark:text-[#b8b8b0]
                                    dark:hover:bg-[#292927]
                                    dark:hover:text-[#EDEDEC]
                                    dark:data-[active=true]:bg-[#f53003]
                                    dark:data-[active=true]:text-white
                                    dark:data-[active=true]:hover:bg-[#e62900]
                                "
                            >
                                <Link href={item.href} prefetch>
                                    {item.icon && (
                                        <item.icon
                                            className="
                                                size-[17px] shrink-0
                                                transition-transform duration-200
                                                group-hover:scale-105
                                            "
                                        />
                                    )}

                                    <span className="truncate">
                                        {item.title}
                                    </span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}
