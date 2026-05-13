'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useCart } from '@/hooks';
import { Trash2, ShoppingBag, Heart } from 'lucide-react';
import Link from 'next/link';
import { UserLayout } from '@/components/layouts/users/UserLayout';

export default function CartPage() {
    const router = useRouter();
    const { cart, isLoading, updateCartItem, removeFromCart } = useCart();

    const subtotal = cart?.items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0) || 0;
    const shipping = 0; // Free shipping
    const total = subtotal + shipping;

    if (isLoading) return <CartLoadingSkeleton />;

    if (!cart || cart.items.length === 0) {
        return (
            <UserLayout>
                <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-20">
                    <div className="flex flex-col items-center justify-center text-center py-20">
                        <ShoppingBag className="h-16 w-16 text-gray-300 mb-6" />
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Giỏ hàng trống</h2>
                        <p className="text-gray-600 mb-8 max-w-md">
                            Bạn chưa có sản phẩm nào trong giỏ hàng
                        </p>
                        <Button 
                            className="bg-black hover:bg-gray-800 text-white rounded-full px-8 h-12"
                            onClick={() => router.push('/products')}
                        >
                            Tiếp tục mua sắm
                        </Button>
                    </div>
                </div>
            </UserLayout>
        );
    }

    return (
        <UserLayout>
            <div className="bg-white min-h-screen">
                <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-8">
                    {/* Header */}
                    <div className="mb-8">
                        <h1 className="text-2xl font-bold text-gray-900">Giỏ hàng</h1>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left: Cart Items */}
                        <div className="lg:col-span-2 space-y-4">
                            {cart.items.map((item) => {
                                const images = typeof item.variant.product.images === 'string'
                                    ? JSON.parse(item.variant.product.images)
                                    : item.variant.product.images;

                                return (
                                    <div 
                                        key={item.id} 
                                        className="flex gap-4 pb-6 border-b border-gray-200"
                                    >
                                        {/* Image */}
                                        <Link 
                                            href={`/products/${item.variant.product.id}`}
                                            className="w-32 h-32 flex-shrink-0 bg-gray-100"
                                        >
                                            <img
                                                src={images[0] || '/placeholder.png'}
                                                alt={item.variant.product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </Link>

                                        {/* Info */}
                                        <div className="flex-1 flex flex-col justify-between">
                                            <div>
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex-1 pr-4">
                                                        <Link href={`/products/${item.variant.product.id}`}>
                                                            <h3 className="font-medium text-gray-900 hover:text-gray-600 text-base">
                                                                {item.variant.product.name}
                                                            </h3>
                                                        </Link>
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            {(item.variant.product as any).category?.name || 'Giày thể thao'}
                                                        </p>
                                                        <div className="flex gap-4 mt-2 text-sm text-gray-600">
                                                            <span>Size {item.variant.size}</span>
                                                            <span>Màu {item.variant.color}</span>
                                                        </div>
                                                    </div>
                                                    <p className="font-medium text-gray-900">
                                                        {item.variant.price.toLocaleString('vi-VN')} ₫
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between mt-4">
                                                {/* Quantity Controls */}
                                                <div className="flex items-center gap-4">
                                                    <div className="flex items-center border border-gray-300 rounded">
                                                        <button
                                                            className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50"
                                                            onClick={() => updateCartItem.mutate({ id: item.id, quantity: item.quantity - 1 })}
                                                            disabled={item.quantity <= 1 || updateCartItem.isPending}
                                                        >
                                                            -
                                                        </button>
                                                        <span className="px-4 py-1 border-x border-gray-300 min-w-[3rem] text-center">
                                                            {item.quantity}
                                                        </span>
                                                        <button
                                                            className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50"
                                                            onClick={() => updateCartItem.mutate({ id: item.id, quantity: item.quantity + 1 })}
                                                            disabled={item.quantity >= item.variant.stock || updateCartItem.isPending}
                                                        >
                                                            +
                                                        </button>
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex items-center gap-2">
                                                        <button
                                                            className="p-2 hover:bg-gray-100 rounded-full"
                                                            title="Yêu thích"
                                                        >
                                                            <Heart className="w-5 h-5 text-gray-600" />
                                                        </button>
                                                        <button
                                                            className="p-2 hover:bg-gray-100 rounded-full"
                                                            onClick={() => removeFromCart.mutate(item.id)}
                                                            disabled={removeFromCart.isPending}
                                                            title="Xóa"
                                                        >
                                                            <Trash2 className="w-5 h-5 text-gray-600" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Right: Summary */}
                        <div className="lg:col-span-1">
                            <div className="border border-gray-200 rounded p-6 sticky top-24">
                                <h2 className="text-xl font-bold text-gray-900 mb-6">Tóm tắt</h2>
                                
                                <div className="space-y-4 mb-6">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Tạm tính</span>
                                        <span className="text-gray-900">{subtotal.toLocaleString('vi-VN')} ₫</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-600">Phí vận chuyển</span>
                                        <span className="text-gray-900">Miễn phí</span>
                                    </div>
                                    <div className="border-t border-gray-200 pt-4">
                                        <div className="flex justify-between">
                                            <span className="font-medium text-gray-900">Tổng cộng</span>
                                            <span className="font-medium text-gray-900">{total.toLocaleString('vi-VN')} ₫</span>
                                        </div>
                                    </div>
                                </div>

                                <Button 
                                    className="w-full bg-black hover:bg-gray-800 text-white rounded-full h-14 text-base font-medium mb-3"
                                    onClick={() => router.push('/checkout')}
                                >
                                    Thanh toán
                                </Button>

                                <Button 
                                    variant="outline"
                                    className="w-full border-gray-300 rounded-full h-14 text-base font-medium"
                                    onClick={() => router.push('/products')}
                                >
                                    Tiếp tục mua sắm
                                </Button>

                                {/* Additional Info */}
                                <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                                    <div className="flex items-start gap-3">
                                        <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                                        </svg>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Giao hàng miễn phí</p>
                                            <p className="text-xs text-gray-600">Áp dụng cho đơn hàng từ 500.000₫</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <svg className="w-6 h-6 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">Đổi trả dễ dàng</p>
                                            <p className="text-xs text-gray-600">Trong vòng 30 ngày</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Favorites Section (Placeholder) */}
                    <div className="mt-16 pt-16 border-t border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-900 mb-8">Sản phẩm yêu thích</h2>
                        <div className="text-center py-12 bg-gray-50">
                            <p className="text-gray-600">Bạn chưa có sản phẩm yêu thích nào</p>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}

function CartLoadingSkeleton() {
    return (
        <UserLayout>
            <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-8">
                <Skeleton className="h-8 w-32 mb-8 bg-gray-200" />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-4">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="flex gap-4 pb-6 border-b border-gray-200">
                                <Skeleton className="w-32 h-32 bg-gray-200" />
                                <div className="flex-1 space-y-3">
                                    <Skeleton className="h-5 w-3/4 bg-gray-200" />
                                    <Skeleton className="h-4 w-1/4 bg-gray-200" />
                                    <Skeleton className="h-4 w-1/2 bg-gray-200" />
                                    <Skeleton className="h-10 w-32 bg-gray-200" />
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="lg:col-span-1">
                        <Skeleton className="h-96 w-full bg-gray-200" />
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
