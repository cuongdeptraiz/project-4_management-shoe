'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { UserLayout } from '@/components/layouts/users/UserLayout';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useProduct, useCart } from '@/hooks';
import { ShoppingCart, Heart, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import Link from 'next/link';

export default function ProductDetailPage() {
    const params = useParams();
    const router = useRouter();
    const productId = params.id as string;

    const { data: product, isLoading } = useProduct(productId);
    const { addToCart } = useCart();

    const [selectedSize, setSelectedSize] = useState<string>('');
    const [selectedColor, setSelectedColor] = useState<string>('');
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);

    if (isLoading) return <LoadingSkeleton />;

    if (!product) {
        return (
            <UserLayout>
                <div className="container py-20 text-center">
                    <h2 className="text-2xl font-bold text-gray-900">Sản phẩm không tồn tại</h2>
                    <Button className="mt-4 bg-black hover:bg-gray-800" onClick={() => router.push('/products')}>
                        Quay lại cửa hàng
                    </Button>
                </div>
            </UserLayout>
        );
    }

    const productData = (product as any).data;
    const images = typeof productData.images === 'string' ? JSON.parse(productData.images) : productData.images;
    const sizes = [...new Set(productData.variants.map((v: any) => v.size))] as string[];
    const colors = [...new Set(productData.variants.map((v: any) => v.color))] as string[];
    const selectedVariant = productData.variants.find((v: any) => v.size === selectedSize && v.color === selectedColor);

    const handleAddToCart = () => {
        if (!selectedSize || !selectedColor) {
            toast.error('Vui lòng chọn size và màu sắc');
            return;
        }
        if (selectedVariant.stock < quantity) {
            toast.error('Số lượng trong kho không đủ');
            return;
        }
        addToCart.mutate({ variantId: selectedVariant.id, quantity });
    };

    return (
        <UserLayout>
            <div className="bg-white">
                {/* Breadcrumb */}
                <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-4">
                    <nav className="flex items-center gap-2 text-sm text-gray-600">
                        <Link href="/" className="hover:text-gray-900">
                            Trang chủ
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link href="/products" className="hover:text-gray-900">
                            Sản phẩm
                        </Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-gray-900">{productData.name}</span>
                    </nav>
                </div>

                <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Left: Image Gallery */}
                        <div className="space-y-4">
                            {/* Main Image */}
                            <div className="aspect-square bg-gray-100 overflow-hidden">
                                <img
                                    src={images[selectedImage] || '/placeholder.png'}
                                    alt={productData.name}
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Thumbnail Grid */}
                            <div className="grid grid-cols-4 gap-2">
                                {images.map((img: any, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={`aspect-square bg-gray-100 overflow-hidden border-2 transition-all ${
                                            selectedImage === idx ? 'border-black' : 'border-transparent'
                                        }`}
                                    >
                                        <img
                                            src={img}
                                            className="w-full h-full object-cover"
                                            alt={`Thumbnail ${idx + 1}`}
                                        />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Right: Product Info */}
                        <div className="space-y-6">
                            {/* Title & Price */}
                            <div className="space-y-2">
                                <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{productData.name}</h1>
                                <p className="text-base text-gray-600">{productData.category?.name}</p>
                                <p className="text-2xl font-medium text-gray-900 pt-2">
                                    {selectedVariant
                                        ? `${selectedVariant.price.toLocaleString('vi-VN')} ₫`
                                        : `${Math.min(...productData.variants.map((v: any) => v.price)).toLocaleString('vi-VN')} ₫`}
                                </p>
                            </div>

                            {/* Size Selection */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-base font-medium text-gray-900">Chọn kích cỡ</h3>
                                    <button className="text-sm text-gray-600 hover:text-gray-900 underline">
                                        Hướng dẫn chọn size
                                    </button>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    {sizes.map((size) => (
                                        <button
                                            key={size}
                                            onClick={() => setSelectedSize(size)}
                                            className={`py-3 text-center border text-sm font-medium transition-all rounded-md ${
                                                selectedSize === size
                                                    ? 'border-black bg-black text-white'
                                                    : 'border-gray-300 hover:border-black'
                                            }`}
                                        >
                                            {size}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Color Selection */}
                            <div className="space-y-3">
                                <h3 className="text-base font-medium text-gray-900">Chọn màu sắc</h3>
                                <div className="flex flex-wrap gap-2">
                                    {colors.map((color) => (
                                        <button
                                            key={color}
                                            onClick={() => setSelectedColor(color)}
                                            className={`px-6 py-3 border text-sm font-medium transition-all ${
                                                selectedColor === color
                                                    ? 'border-black bg-black text-white'
                                                    : 'border-gray-300 hover:border-black'
                                            }`}
                                        >
                                            {color}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Stock Info */}
                            {selectedVariant && (
                                <div className="text-sm text-gray-600">
                                    {selectedVariant.stock > 0 ? (
                                        <p>Còn {selectedVariant.stock} sản phẩm</p>
                                    ) : (
                                        <p className="text-red-600">Hết hàng</p>
                                    )}
                                </div>
                            )}

                            {/* Add to Cart & Wishlist */}
                            <div className="space-y-3 pt-4">
                                <Button
                                    size="lg"
                                    className="w-full h-14 bg-black hover:bg-gray-800 text-white rounded-full text-base font-medium"
                                    onClick={handleAddToCart}
                                    disabled={!selectedVariant || addToCart.isPending || selectedVariant?.stock === 0}
                                >
                                    {addToCart.isPending ? 'Đang xử lý...' : 'Thêm vào giỏ hàng'}
                                </Button>

                                <Button
                                    size="lg"
                                    variant="outline"
                                    className="w-full h-14 border-gray-300 rounded-full text-base font-medium"
                                >
                                    <Heart className="mr-2 h-5 w-5" />
                                    Yêu thích
                                </Button>
                            </div>

                            {/* Product Description */}
                            <div className="pt-6 border-t border-gray-200 space-y-4">
                                <h3 className="text-lg font-bold text-gray-900">Mô tả sản phẩm</h3>
                                <div className="text-sm text-gray-600 leading-relaxed space-y-2">
                                    {productData.description ? (
                                        <p>{productData.description}</p>
                                    ) : (
                                        <>
                                            <p>Sản phẩm chất lượng cao, được thiết kế với công nghệ tiên tiến.</p>
                                            <p>Phù hợp cho mọi hoạt động hàng ngày.</p>
                                        </>
                                    )}
                                </div>
                            </div>

                            {/* Delivery & Returns */}
                            <div className="pt-6 border-t border-gray-200 space-y-4">
                                <div className="space-y-3">
                                    <div className="flex items-start gap-3">
                                        <div className="w-6 h-6 flex-shrink-0">
                                            <svg
                                                className="w-full h-full"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                                                />
                                            </svg>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-900">Giao hàng miễn phí</h4>
                                            <p className="text-sm text-gray-600">Áp dụng cho đơn hàng từ 500.000₫</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <div className="w-6 h-6 flex-shrink-0">
                                            <svg
                                                className="w-full h-full"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                                />
                                            </svg>
                                        </div>
                                        <div>
                                            <h4 className="text-sm font-medium text-gray-900">Đổi trả dễ dàng</h4>
                                            <p className="text-sm text-gray-600">Trong vòng 30 ngày</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Reviews Section (Placeholder) */}
                    <div className="mt-20 border-t border-gray-200 pt-12">
                        <h2 className="text-2xl font-bold text-gray-900 mb-8">Đánh giá (0)</h2>
                        <div className="text-center py-12 bg-gray-50">
                            <p className="text-gray-600">Chưa có đánh giá nào cho sản phẩm này</p>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}

function LoadingSkeleton() {
    return (
        <UserLayout>
            <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    <div className="space-y-4">
                        <Skeleton className="aspect-square w-full bg-gray-200" />
                        <div className="grid grid-cols-4 gap-2">
                            {[1, 2, 3, 4].map((i) => (
                                <Skeleton key={i} className="aspect-square bg-gray-200" />
                            ))}
                        </div>
                    </div>
                    <div className="space-y-6">
                        <Skeleton className="h-10 w-3/4 bg-gray-200" />
                        <Skeleton className="h-6 w-1/4 bg-gray-200" />
                        <Skeleton className="h-8 w-1/3 bg-gray-200" />
                        <div className="space-y-3 pt-6">
                            <Skeleton className="h-32 w-full bg-gray-200" />
                            <Skeleton className="h-20 w-full bg-gray-200" />
                            <Skeleton className="h-14 w-full bg-gray-200" />
                            <Skeleton className="h-14 w-full bg-gray-200" />
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
