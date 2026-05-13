'use client';

import Link from 'next/link';
import { UserLayout } from '@/components/layouts/users/UserLayout';
import { Button } from '@/components/ui/button';
import { useProducts } from '@/hooks';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight, ChevronRight } from 'lucide-react';

export default function Home() {
    const { data: productsResponse, isLoading } = useProducts();

    const products = (productsResponse as any)?.data?.products;
    const featuredProducts = products?.slice(0, 3);
    const newArrivals = products?.slice(3, 7);

    return (
        <UserLayout>
            {/* Hero Section - Large Image with Text Overlay */}
            <section className="relative w-full">
                <div className="relative w-full aspect-[16/9] md:aspect-[21/9] bg-gray-100">
                    <img
                        src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1920&q=80"
                        alt="Hero"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />

                    {/* Hero Content */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                        <p className="text-sm md:text-base font-medium text-white mb-4 tracking-wider">JUST IN</p>
                        <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white mb-6 max-w-4xl leading-tight">
                            WINNING ISN'T COMFORTABLE
                        </h1>
                        <p className="text-base md:text-lg text-white/90 mb-8 max-w-2xl">
                            Khám phá bộ sưu tập mới nhất với công nghệ tiên tiến và thiết kế đột phá
                        </p>
                        <Button
                            size="lg"
                            className="bg-white text-black hover:bg-gray-200 rounded-full px-8 h-12 font-medium"
                            asChild
                        >
                            <Link href="/products">Mua ngay</Link>
                        </Button>
                    </div>
                </div>
            </section>

            {/* Featured Products Section */}
            <section className="py-16 px-4 md:px-8 max-w-[1920px] mx-auto">
                <div className="mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Sản phẩm nổi bật</h2>
                    <p className="text-gray-600">Những sản phẩm được yêu thích nhất</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {isLoading ? (
                        Array.from({ length: 3 }).map((_, i) => <ProductSkeleton key={i} />)
                    ) : featuredProducts?.length > 0 ? (
                        featuredProducts.map((product: any) => <ProductCard key={product.id} product={product} />)
                    ) : (
                        <div className="col-span-full py-20 text-center text-gray-400">
                            <p className="text-lg">Chưa có sản phẩm nào</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Banner Section 1 */}
            <section className="py-8 px-4 md:px-8 max-w-[1920px] mx-auto">
                <div className="relative w-full aspect-[16/6] md:aspect-[21/7] bg-gray-100 overflow-hidden">
                    <img
                        src="https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=1920&q=80"
                        alt="Banner"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent" />
                    <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-16 max-w-2xl">
                        <p className="text-sm md:text-base font-medium text-white mb-2 tracking-wider">
                            MEMBER EXCLUSIVE
                        </p>
                        <h2 className="text-3xl md:text-5xl font-black text-white mb-4">GEAR UP FOR VICTORY</h2>
                        <p className="text-white/90 mb-6 text-sm md:text-base">
                            Trang bị cho mình những sản phẩm tốt nhất để chinh phục mọi thử thách
                        </p>
                        <div>
                            <Button
                                className="bg-white text-black hover:bg-gray-200 rounded-full px-6 h-10 font-medium"
                                asChild
                            >
                                <Link href="/products">Khám phá ngay</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            {/* New Arrivals Section */}
            <section className="py-16 px-4 md:px-8 max-w-[1920px] mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Hàng mới về</h2>
                        <p className="text-gray-600">Cập nhật xu hướng mới nhất</p>
                    </div>
                    <Link
                        href="/products?sort=newest"
                        className="flex items-center gap-2 text-sm font-medium hover:underline"
                    >
                        Xem tất cả
                        <ChevronRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {isLoading ? (
                        Array.from({ length: 4 }).map((_, i) => <ProductSkeleton key={i} />)
                    ) : newArrivals?.length > 0 ? (
                        newArrivals.map((product: any) => <ProductCard key={product.id} product={product} />)
                    ) : (
                        <div className="col-span-full py-20 text-center text-gray-400">
                            <p className="text-lg">Chưa có sản phẩm mới</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-16 px-4 md:px-8 max-w-[1920px] mx-auto">
                <div className="mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Mua sắm theo danh mục</h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        {
                            name: 'Giày thể thao',
                            image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&q=80',
                        },
                        {
                            name: 'Giày công sở',
                            image: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=800&q=80',
                        },
                        {
                            name: 'Giày boot',
                            image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800&q=80',
                        },
                        {
                            name: 'Giày sandal',
                            image: 'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=800&q=80',
                        },
                    ].map((category) => (
                        <Link
                            key={category.name}
                            href={`/products?category=${encodeURIComponent(category.name)}`}
                            className="group block"
                        >
                            <div className="relative aspect-square bg-gray-100 overflow-hidden mb-3">
                                <img
                                    src={category.image}
                                    alt={category.name}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                            </div>
                            <h3 className="text-base font-medium text-gray-900 group-hover:underline">
                                {category.name}
                            </h3>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Bottom Banner */}
            <section className="py-8 px-4 md:px-8 max-w-[1920px] mx-auto mb-16">
                <div className="relative w-full aspect-[16/6] md:aspect-[21/7] bg-gray-900 overflow-hidden">
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                        <h2 className="text-3xl md:text-5xl font-black text-white mb-4">BECOME A MEMBER</h2>
                        <p className="text-white/90 mb-6 max-w-2xl text-sm md:text-base">
                            Đăng ký thành viên để nhận ưu đãi độc quyền, miễn phí vận chuyển và nhiều quyền lợi khác
                        </p>
                        <div className="flex gap-4">
                            <Button
                                className="bg-white text-black hover:bg-gray-200 rounded-full px-6 h-10 font-medium"
                                asChild
                            >
                                <Link href="/register">Đăng ký ngay</Link>
                            </Button>
                            <Button
                                variant="outline"
                                className="border-white text-white hover:bg-white hover:text-black rounded-full px-6 h-10 font-medium"
                                asChild
                            >
                                <Link href="/login">Đăng nhập</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </section>
        </UserLayout>
    );
}

function ProductCard({ product }: { product: any }) {
    const images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
    const minPrice = Math.min(...product.variants.map((v: any) => v.price));

    return (
        <Link href={`/products/${product.id}`} className="group block">
            <div className="relative aspect-square bg-gray-100 overflow-hidden mb-3">
                <img
                    src={images[0] || '/placeholder.png'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                {product.isNew && (
                    <div className="absolute top-2 left-2 bg-white text-black text-xs font-medium px-2 py-1">Mới</div>
                )}
            </div>
            <div className="space-y-1">
                <p className="text-xs text-orange-600 font-medium">{product.category.name}</p>
                <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:underline">{product.name}</h3>
                <p className="text-sm font-medium text-gray-900">{minPrice.toLocaleString('vi-VN')} ₫</p>
            </div>
        </Link>
    );
}

function ProductSkeleton() {
    return (
        <div className="space-y-3">
            <Skeleton className="aspect-square w-full bg-gray-200" />
            <div className="space-y-2">
                <Skeleton className="h-3 w-1/4 bg-gray-200" />
                <Skeleton className="h-4 w-3/4 bg-gray-200" />
                <Skeleton className="h-4 w-1/3 bg-gray-200" />
            </div>
        </div>
    );
}
