'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Search, User, LogOut, LayoutDashboard, Package, Loader2, Bell, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useCart } from '@/hooks';
import { productService} from '@/services/ProductService';
import { useAuth } from '@/hooks/useAuth';
import { Product } from '@/types';

export default function HeaderAdmin() {
    const router = useRouter();
    const { user, logout } = useAuth();
    const { cart } = useCart();
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<Product[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [showSearchPopup, setShowSearchPopup] = useState(false);
    const searchTimeoutRef = useRef<NodeJS.Timeout>(null);

    const cartItemsCount = cart?.items.reduce((sum: number, item) => sum + item.quantity, 0) || 0;

    useEffect(() => {
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

        if (searchQuery.trim().length < 2) {
            setSearchResults([]);
            setShowSearchPopup(false);
            return;
        }

        setIsSearching(true);
        searchTimeoutRef.current = setTimeout(async () => {
            try {
                const response = await productService.getProducts({
                    search: searchQuery.trim(),
                    limit: 5,
                });
                if (response.data) {
                    setSearchResults(response.data.products);
                    setShowSearchPopup(true);
                }
            } catch (error) {
                setSearchResults([]);
            } finally {
                setIsSearching(false);
            }
        }, 300);

        return () => {
            if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
        };
    }, [searchQuery]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            setShowSearchPopup(false);
            router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
        }
    };

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-white dark:bg-slate-900">
            <div className="flex h-16 items-center justify-between px-6">
                <Link href="/" className="flex items-center space-x-2 group">
                    <div className="bg-slate-900 dark:bg-slate-100 p-1.5 rounded-lg">
                        <Menu className="h-5 w-5 text-white dark:text-slate-900" />
                    </div>
                    <span className="font-bold text-lg text-slate-900 dark:text-slate-100">
                        SHOE STORE
                    </span>
                    <Badge variant="secondary" className="text-xs">Admin</Badge>
                </Link>

                <div className="flex-1 max-w-xl mx-8 hidden md:block relative">
                    <form onSubmit={handleSearch} className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 z-10" />
                        <Input
                            type="search"
                            placeholder="Tìm kiếm sản phẩm..."
                            className="pl-10 pr-10 bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => searchResults.length > 0 && setShowSearchPopup(true)}
                            onBlur={() => setTimeout(() => setShowSearchPopup(false), 200)}
                        />
                        {isSearching && (
                            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 animate-spin z-10" />
                        )}
                    </form>

                    {showSearchPopup && (
                        <div className="absolute top-full mt-2 w-full bg-white dark:bg-slate-900 border rounded-lg shadow-lg overflow-hidden z-50">
                            <div className="p-2 max-h-[420px] overflow-y-auto">
                                {searchResults.length > 0 ? (
                                    searchResults.map((product) => (
                                        <button
                                            key={product.id}
                                            onClick={() => {
                                                router.push(`/products/${product.id}`);
                                                setSearchQuery('');
                                            }}
                                            className="w-full flex items-center gap-3 p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors text-left"
                                        >
                                            <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden flex-shrink-0">
                                                <img
                                                    src={product.images?.[0] || '/placeholder.png'}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-sm truncate">
                                                    {product.name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {product.category?.name}
                                                </p>
                                            </div>
                                        </button>
                                    ))
                                ) : !isSearching && searchQuery.length >= 2 ? (
                                    <div className="p-8 text-center">
                                        <p className="text-sm text-slate-500">
                                            Không tìm thấy sản phẩm
                                        </p>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="hidden sm:flex relative"
                    >
                        <Bell className="h-5 w-5" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="relative"
                        onClick={() => router.push('/cart')}
                    >
                        <ShoppingCart className="h-5 w-5" />
                        {cartItemsCount > 0 && (
                            <Badge className="absolute -top-1 -right-1 h-5 min-w-[20px] flex items-center justify-center p-1 text-[10px]">
                                {cartItemsCount > 99 ? '99+' : cartItemsCount}
                            </Badge>
                        )}
                    </Button>

                    {user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="pl-2 pr-3 gap-2 h-10"
                                >
                                    <Avatar className="h-7 w-7">
                                        <AvatarImage src={user.image} />
                                        <AvatarFallback className="bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs">
                                            {user.name.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm font-medium hidden lg:inline-block">
                                        {user.name.split(' ').pop()}
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end">
                                <DropdownMenuLabel>
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium">{user.name}</p>
                                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />

                                <div className="py-1">
                                    {user.role === 'ADMIN' && (
                                        <DropdownMenuItem
                                            className="cursor-pointer"
                                            onClick={() => router.push('/admin')}
                                        >
                                            <LayoutDashboard className="mr-2 h-4 w-4" />
                                            <span>Quản trị hệ thống</span>
                                        </DropdownMenuItem>
                                    )}

                                    <DropdownMenuItem
                                        className="cursor-pointer"
                                        onClick={() => router.push('/profile/orders')}
                                    >
                                        <Package className="mr-2 h-4 w-4" />
                                        <span>Lịch sử đơn hàng</span>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        className="cursor-pointer"
                                        onClick={() => router.push('/profile')}
                                    >
                                        <User className="mr-2 h-4 w-4" />
                                        <span>Cài đặt tài khoản</span>
                                    </DropdownMenuItem>
                                </div>

                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    className="cursor-pointer text-red-600"
                                    onClick={logout}
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Đăng xuất</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                className="hidden sm:inline-flex"
                                onClick={() => router.push('/login')}
                            >
                                Đăng nhập
                            </Button>
                            <Button
                                onClick={() => router.push('/register')}
                            >
                                Đăng ký
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}
