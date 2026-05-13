'use client';

import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { UserLayout } from '@/components/layouts/users/UserLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { useProducts, useCategories } from '@/hooks';
import { SlidersHorizontal, ChevronDown, ChevronUp } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

function ProductsPageContent() {
    const searchParams = useSearchParams();
    const { data: productsResponse, isLoading: productsLoading } = useProducts();
    const { data: categoriesResponse } = useCategories();

    const allProducts = (productsResponse as any)?.data?.products || [];
    const categories = (categoriesResponse as any)?.data || [];

    const [search, setSearch] = useState(searchParams.get('search') || '');
    const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'all');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sortBy, setSortBy] = useState('newest');
    const [showFilters, setShowFilters] = useState(true);

    const filteredProducts = allProducts
        .filter((item: any) => {
            const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
            const matchesCat = selectedCategory === 'all' || item.category.name === selectedCategory;
            const prices = item.variants.map((productVariant: any) => productVariant.price);
            const minPriceProduct = Math.min(...prices);
            const maxPriceProduct = Math.max(...prices);
            const matchesMinPrice = !minPrice || minPriceProduct >= parseFloat(minPrice);
            const matchesMaxPrice = !maxPrice || maxPriceProduct <= parseFloat(maxPrice);
            return matchesSearch && matchesCat && matchesMinPrice && matchesMaxPrice;
        })
        .sort((productA: any, productB: any) => {
            const lowestPriceA = Math.min(...productA.variants.map((v: any) => v.price));
            const lowestPriceB = Math.min(...productB.variants.map((v: any) => v.price));
            if (sortBy === 'price-asc') return lowestPriceA - lowestPriceB;
            if (sortBy === 'price-desc') return lowestPriceB - lowestPriceA;
            return new Date(productB.createdAt).getTime() - new Date(productA.createdAt).getTime();
        });

    const resetFilters = () => {
        setSearch('');
        setSelectedCategory('all');
        setMinPrice('');
        setMaxPrice('');
    };

    return (
        <UserLayout>
            <div className="max-w-[1920px] mx-auto px-4 md:px-8 py-8">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">Giày thể thao ({filteredProducts.length})</h1>
                </div>

                <div className="flex gap-8">
                    {/* Desktop Sidebar */}
                    <aside className="hidden lg:block w-64 flex-shrink-0">
                        <div className="sticky top-24 space-y-6">
                            <FilterContent
                                search={search}
                                setSearch={setSearch}
                                selectedCategory={selectedCategory}
                                setSelectedCategory={setSelectedCategory}
                                categories={categories}
                                minPrice={minPrice}
                                setMinPrice={setMinPrice}
                                maxPrice={maxPrice}
                                setMaxPrice={setMaxPrice}
                                resetFilters={resetFilters}
                                showFilters={showFilters}
                                setShowFilters={setShowFilters}
                            />
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1 min-w-0">
                        {/* Mobile Filter & Sort */}
                        <div className="flex items-center justify-between mb-6 lg:hidden">
                            <Sheet>
                                <SheetTrigger asChild>
                                    <Button variant="outline" size="sm" className="gap-2">
                                        <SlidersHorizontal className="h-4 w-4" />
                                        Bộ lọc
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left" className="w-[300px]">
                                    <SheetHeader className="text-left mb-6">
                                        <SheetTitle>Bộ lọc</SheetTitle>
                                    </SheetHeader>
                                    <FilterContent
                                        search={search}
                                        setSearch={setSearch}
                                        selectedCategory={selectedCategory}
                                        setSelectedCategory={setSelectedCategory}
                                        categories={categories}
                                        minPrice={minPrice}
                                        setMinPrice={setMinPrice}
                                        maxPrice={maxPrice}
                                        setMaxPrice={setMaxPrice}
                                        resetFilters={resetFilters}
                                        showFilters={true}
                                        setShowFilters={() => {}}
                                    />
                                </SheetContent>
                            </Sheet>

                            <Select value={sortBy} onValueChange={setSortBy}>
                                <SelectTrigger className="w-[160px]">
                                    <SelectValue placeholder="Sắp xếp" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="newest">Mới nhất</SelectItem>
                                    <SelectItem value="price-asc">Giá: Thấp đến cao</SelectItem>
                                    <SelectItem value="price-desc">Giá: Cao đến thấp</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Desktop Sort */}
                        <div className="hidden lg:flex items-center justify-end mb-6">
                            <div className="flex items-center gap-4">
                                <span className="text-sm text-gray-600">Sắp xếp theo</span>
                                <Select value={sortBy} onValueChange={setSortBy}>
                                    <SelectTrigger className="w-[180px] border-gray-300">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="newest">Mới nhất</SelectItem>
                                        <SelectItem value="price-asc">Giá: Thấp đến cao</SelectItem>
                                        <SelectItem value="price-desc">Giá: Cao đến thấp</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Product Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {productsLoading
                                ? Array.from({ length: 9 }).map((_, i) => <ProductSkeleton key={i} />)
                                : filteredProducts.map((product: any) => (
                                      <ProductCard key={product.id} product={product} />
                                  ))}
                        </div>

                        {/* Empty State */}
                        {filteredProducts.length === 0 && !productsLoading && (
                            <div className="flex flex-col items-center justify-center py-20 text-center">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Không tìm thấy sản phẩm</h3>
                                <p className="text-gray-600 mb-6">Thử điều chỉnh bộ lọc hoặc tìm kiếm của bạn</p>
                                <Button variant="outline" onClick={resetFilters}>
                                    Xóa tất cả bộ lọc
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}

export default function ProductsPage() {
    return (
        <Suspense
            fallback={
                <UserLayout>
                    <div className="container py-10 px-4 md:px-6 mx-auto" />
                </UserLayout>
            }
        >
            <ProductsPageContent />
        </Suspense>
    );
}

// Filter Content Component
function FilterContent({
    search,
    setSearch,
    selectedCategory,
    setSelectedCategory,
    categories,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    resetFilters,
    showFilters,
    setShowFilters,
}: any) {
    const [showCategories, setShowCategories] = useState(true);
    const [showPrice, setShowPrice] = useState(true);

    return (
        <div className="space-y-6">
            {/* Search */}
            <div className="space-y-3">
                <Input
                    placeholder="Tìm kiếm..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border-gray-300"
                />
            </div>

            {/* Categories */}
            <div className="border-b border-gray-200 pb-6">
                <button
                    onClick={() => setShowCategories(!showCategories)}
                    className="flex items-center justify-between w-full mb-4"
                >
                    <h3 className="text-base font-medium text-gray-900">Danh mục</h3>
                    {showCategories ? (
                        <ChevronUp className="h-5 w-5 text-gray-600" />
                    ) : (
                        <ChevronDown className="h-5 w-5 text-gray-600" />
                    )}
                </button>

                {showCategories && (
                    <div className="space-y-2">
                        <button
                            onClick={() => setSelectedCategory('all')}
                            className={`block w-full text-left px-3 py-2 text-sm rounded transition-colors ${
                                selectedCategory === 'all'
                                    ? 'bg-gray-100 font-medium text-gray-900'
                                    : 'text-gray-700 hover:bg-gray-50'
                            }`}
                        >
                            Tất cả
                        </button>
                        {categories.map((cat: any) => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.name)}
                                className={`block w-full text-left px-3 py-2 text-sm rounded transition-colors ${
                                    selectedCategory === cat.name
                                        ? 'bg-gray-100 font-medium text-gray-900'
                                        : 'text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Price Range */}
            <div className="border-b border-gray-200 pb-6">
                <button
                    onClick={() => setShowPrice(!showPrice)}
                    className="flex items-center justify-between w-full mb-4"
                >
                    <h3 className="text-base font-medium text-gray-900">Khoảng giá</h3>
                    {showPrice ? (
                        <ChevronUp className="h-5 w-5 text-gray-600" />
                    ) : (
                        <ChevronDown className="h-5 w-5 text-gray-600" />
                    )}
                </button>

                {showPrice && (
                    <div className="space-y-3">
                        <Input
                            type="number"
                            placeholder="Giá tối thiểu"
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            className="border-gray-300"
                        />
                        <Input
                            type="number"
                            placeholder="Giá tối đa"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            className="border-gray-300"
                        />
                    </div>
                )}
            </div>

            {/* Reset Button */}
            <Button variant="outline" className="w-full border-gray-300" onClick={resetFilters}>
                Xóa bộ lọc
            </Button>
        </div>
    );
}

// Product Card Component
function ProductCard({ product }: { product: any }) {
    const images = typeof product.images === 'string' ? JSON.parse(product.images) : product.images;
    const minPrice = Math.min(...product.variants.map((v: any) => v.price));

    return (
        <Link href={`/products/${product.id}`} className="group block">
            <div className="space-y-3">
                {/* Image */}
                <div className="relative aspect-square bg-gray-100 overflow-hidden">
                    <img
                        src={images[0] || '/placeholder.png'}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {product.isNew && (
                        <div className="absolute top-2 left-2 bg-white text-black text-xs font-medium px-2 py-1">
                            Mới
                        </div>
                    )}
                </div>

                {/* Info */}
                <div className="space-y-1">
                    <p className="text-xs text-orange-600 font-medium">{product.category.name}</p>
                    <h3 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:underline">
                        {product.name}
                    </h3>
                    <p className="text-sm text-gray-600">{product.variants.length} màu</p>
                    <p className="text-sm font-medium text-gray-900 pt-1">{minPrice.toLocaleString('vi-VN')} ₫</p>
                </div>
            </div>
        </Link>
    );
}

// Product Skeleton
function ProductSkeleton() {
    return (
        <div className="space-y-3">
            <Skeleton className="aspect-square w-full bg-gray-200" />
            <div className="space-y-2">
                <Skeleton className="h-3 w-1/4 bg-gray-200" />
                <Skeleton className="h-4 w-3/4 bg-gray-200" />
                <Skeleton className="h-3 w-1/3 bg-gray-200" />
                <Skeleton className="h-4 w-1/2 bg-gray-200" />
            </div>
        </div>
    );
}
