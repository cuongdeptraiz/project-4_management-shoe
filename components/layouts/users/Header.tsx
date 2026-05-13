'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { ShoppingCart, Search, User, LogOut, LayoutDashboard, Package, Loader2, Waves, Bell } from 'lucide-react';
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
import { productService } from '@/services/ProductService';
import { useAuth } from '@/hooks/useAuth';
import { Product } from '@/types';

export function Header() {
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
        <header className="sticky top-0 z-50 w-full border-b border-blue-100 bg-white/80 backdrop-blur-md container mx-auto">
            <div className="flex h-16 items-center justify-between px-4">
                <Link href="/" className="flex items-center space-x-2 group">
                    <div className="bg-blue-600 p-1.5 rounded-lg transition-transform group-hover:rotate-12">
                        <Waves className="h-6 w-6 text-white" />
                    </div>
                    <span className="font-extrabold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-cyan-500">
                        SHOE STORE
                    </span>
                </Link>

                <div className="flex-1 max-w-lg mx-8 hidden md:block relative">
                    <form onSubmit={handleSearch} className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-400 z-10" />
                        <Input
                            type="search"
                            placeholder="Tìm đôi giày trong mơ của bạn..."
                            className="pl-10 pr-10 border-blue-100 bg-blue-50/50 focus-visible:ring-blue-500 rounded-full transition-all focus:bg-white"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => searchResults.length > 0 && setShowSearchPopup(true)}
                            onBlur={() => setTimeout(() => setShowSearchPopup(false), 200)}
                        />
                        {isSearching && (
                            <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-blue-500 animate-spin z-10" />
                        )}
                    </form>

                    {showSearchPopup && (
                        <div className="absolute top-full mt-3 w-full bg-white border border-blue-100 rounded-2xl shadow-2xl shadow-blue-200/50 overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
                            <div className="p-2 max-h-[420px] overflow-y-auto">
                                {searchResults.length > 0 ? (
                                    searchResults.map((product) => (
                                        <button
                                            key={product.id}
                                            onClick={() => {
                                                router.push(`/products/${product.id}`);
                                                setSearchQuery('');
                                            }}
                                            className="w-full flex items-center gap-4 p-2.5 hover:bg-blue-50 rounded-xl transition-colors text-left group"
                                        >
                                            <div className="w-14 h-14 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0">
                                                <img
                                                    src={product.images?.[0] || '/placeholder.png'}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                                                />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-semibold text-sm text-slate-800 truncate">
                                                    {product.name}
                                                </p>
                                                <p className="text-xs text-blue-500 font-medium">
                                                    {product.category?.name}
                                                </p>
                                                <p className="text-sm font-bold text-slate-900 mt-0.5">
                                                    {product.variants?.[0]?.price.toLocaleString('vi-VN')}₫
                                                </p>
                                            </div>
                                        </button>
                                    ))
                                ) : !isSearching && searchQuery.length >= 2 ? (
                                    <div className="p-8 text-center">
                                        <p className="text-sm text-muted-foreground">
                                            Rất tiếc, không tìm thấy sản phẩm này 🌊
                                        </p>
                                    </div>
                                ) : null}
                            </div>

                            {searchResults.length >= 5 && (
                                <button
                                    onClick={handleSearch}
                                    className="w-full py-3 bg-blue-50 text-blue-600 text-xs font-bold hover:bg-blue-100 transition-colors uppercase tracking-widest"
                                >
                                    Xem tất cả kết quả
                                </button>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="hidden sm:flex text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                    >
                        <Bell className="h-5 w-5" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="relative text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all"
                        onClick={() => router.push('/cart')}
                    >
                        <ShoppingCart className="h-5 w-5" />
                        {cartItemsCount > 0 && (
                            <Badge className="absolute -top-1 -right-1 h-5 min-w-[20px] bg-blue-600 hover:bg-blue-700 flex items-center justify-center p-1 text-[10px] border-2 border-white animate-in fade-in zoom-in">
                                {cartItemsCount > 99 ? '99+' : cartItemsCount}
                            </Badge>
                        )}
                    </Button>

                    <div className="h-6 w-px bg-slate-200 mx-2 hidden sm:block" />

                    {user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="pl-1 pr-2 gap-2 h-10 rounded-full hover:bg-blue-50 transition-all border border-transparent hover:border-blue-100"
                                >
                                    <Avatar className="h-8 w-8 border border-blue-200">
                                        <AvatarImage src={user.image} />
                                        <AvatarFallback className="bg-blue-600 text-white text-xs">
                                            {user.name.charAt(0).toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm font-semibold text-slate-700 hidden lg:inline-block">
                                        {user.name.split(' ').pop()}
                                    </span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-60 mt-2 rounded-xl p-2" align="end">
                                <DropdownMenuLabel className="p-3">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-bold text-slate-900">{user.name}</p>
                                        <p className="text-xs text-slate-500 truncate">{user.email}</p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator className="bg-blue-50" />

                                <div className="py-1">
                                    {user.role === 'ADMIN' && (
                                        <DropdownMenuItem
                                            className="rounded-lg cursor-pointer text-blue-600 focus:bg-blue-50 focus:text-blue-700"
                                            onClick={() => router.push('/admin')}
                                        >
                                            <LayoutDashboard className="mr-3 h-4 w-4" />
                                            <span className="font-medium">Quản trị hệ thống</span>
                                        </DropdownMenuItem>
                                    )}

                                    <DropdownMenuItem
                                        className="rounded-lg cursor-pointer focus:bg-blue-50"
                                        onClick={() => router.push('/profile/orders')}
                                    >
                                        <Package className="mr-3 h-4 w-4 text-slate-500" />
                                        <span>Lịch sử đơn hàng</span>
                                    </DropdownMenuItem>

                                    <DropdownMenuItem
                                        className="rounded-lg cursor-pointer focus:bg-blue-50"
                                        onClick={() => router.push('/profile')}
                                    >
                                        <User className="mr-3 h-4 w-4 text-slate-500" />
                                        <span>Cài đặt tài khoản</span>
                                    </DropdownMenuItem>
                                </div>

                                <DropdownMenuSeparator className="bg-blue-50" />
                                <DropdownMenuItem
                                    className="rounded-lg cursor-pointer text-red-500 focus:bg-red-50 focus:text-red-600"
                                    onClick={logout}
                                >
                                    <LogOut className="mr-3 h-4 w-4" />
                                    <span className="font-medium">Đăng xuất</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                className="hidden sm:inline-flex text-blue-600 hover:bg-blue-50"
                                onClick={() => router.push('/login')}
                            >
                                Đăng nhập
                            </Button>
                            <Button
                                className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200 rounded-full px-6"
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
