
import { usePage } from '@inertiajs/react';
import { ChevronsUpDown } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from '@/components/ui/sidebar';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useIsMobile } from '@/hooks/use-mobile';

export function NavUser() {
    const { auth } = usePage().props;
    const { state } = useSidebar();
    const isMobile = useIsMobile();

    if (!auth.user) {
        return null;
    }

    return (
        <SidebarMenu className="border-t border-[#e3e3e0] pt-3 dark:border-[#3E3E3A]">
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            size="lg"
                            className="
                                h-14 rounded-xl border border-transparent px-2
                                text-[#1b1b18]
                                transition-all duration-200

                                hover:border-[#e3e3e0]
                                hover:bg-[#f3f2ef]

                                data-[state=open]:border-[#e3e3e0]
                                data-[state=open]:bg-[#f3f2ef]

                                dark:text-[#EDEDEC]
                                dark:hover:border-[#3E3E3A]
                                dark:hover:bg-[#292927]
                                dark:data-[state=open]:border-[#3E3E3A]
                                dark:data-[state=open]:bg-[#292927]
                            "
                            data-test="sidebar-menu-button"
                        >
                            <UserInfo user={auth.user} />

                            <ChevronsUpDown
                                className="
                                    ml-auto size-4 shrink-0
                                    text-[#85857d]
                                    transition-transform duration-200
                                    group-data-[state=open]:rotate-180
                                    dark:text-[#92928a]
                                "
                            />
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                        className="
                            w-(--radix-dropdown-menu-trigger-width)
                            min-w-56 rounded-xl border border-[#e3e3e0]
                            bg-[#FDFDFC] p-1.5 text-[#1b1b18] shadow-lg
                            dark:border-[#3E3E3A]
                            dark:bg-[#20201e] dark:text-[#EDEDEC]
                        "
                        align="end"
                        side={
                            isMobile
                                ? 'bottom'
                                : state === 'collapsed'
                                  ? 'left'
                                  : 'bottom'
                        }
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        </SidebarMenu>
    );
}
