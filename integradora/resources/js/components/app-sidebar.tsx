
import { Link } from '@inertiajs/react';
import { BookOpen, FolderGit2, LayoutGrid } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/McReffles/Spellloud.git',
        icon: FolderGit2,
    },
    {
        title: 'Documentation',
        href: 'https://github.com/McReffles/Spellloud.git',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="
                border-r border-[#e3e3e0]
                bg-[#FDFDFC] text-[#1b1b18]
                dark:border-[#3E3E3A]
                dark:bg-[#161615] dark:text-[#EDEDEC]
                [&_[data-sidebar=sidebar]]:bg-[#FDFDFC]
                [&_[data-sidebar=sidebar]]:text-[#1b1b18]
                dark:[&_[data-sidebar=sidebar]]:bg-[#161615]
                dark:[&_[data-sidebar=sidebar]]:text-[#EDEDEC]
            "
        >
            <SidebarHeader className="border-b border-[#e3e3e0] px-3 py-4 dark:border-[#3E3E3A]">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="
                                rounded-xl px-3
                                hover:bg-[#f3f2ef]
                                dark:hover:bg-[#292927]
                            "
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="px-2 py-4">
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter className="border-t border-[#e3e3e0] px-2 py-3 dark:border-[#3E3E3A]">
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
