'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/utils/utils';
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    MessageSquare,
    Settings,
    FolderTree,
    Palette,
} from 'lucide-react';

interface NavItem {
    title: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/admin',
        icon: LayoutDashboard,
    },
    {
        title: 'Sản phẩm',
        href: '/admin/products',
        icon: Package,
    },
    {
        title: 'Danh mục',
        href: '/admin/categories',
        icon: FolderTree,
    },
    {
        title: 'Đơn hàng',
        href: '/admin/orders',
        icon: ShoppingCart,
    },
    {
        title: 'Khách hàng',
        href: '/admin/users',
        icon: Users,
    },
    {
        title: 'Tin nhắn',
        href: '/admin/messages',
        icon: MessageSquare,
    },
    {
        title: 'Cài đặt',
        href: '/admin/settings',
        icon: Settings,
    },
];

export function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
            <div className="flex flex-col h-full py-6">
                <div className="px-6 mb-6">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Quản trị viên</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Quản lý cửa hàng</p>
                </div>

                <nav className="flex-1 px-3 space-y-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                            item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                                    isActive
                                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
                                )}
                            >
                                <Icon className="h-5 w-5" />
                                <span>{item.title}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </aside>
    );
}
