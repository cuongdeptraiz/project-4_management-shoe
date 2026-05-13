'use client';
//import
import { useState, Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { AdminLayout } from '@/components/layout';
import { ProductForm } from '@/components/admin';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAdminProducts, useAdminCategories, useCreateProduct, useUpdateProduct, useDeleteProduct } from '@/hooks';
import { Product, Category } from '@/types';
import { Plus, Edit, Trash2, PackageOpen, ChevronLeft, ChevronRight, ChevronDown, ChevronUp } from 'lucide-react';

//code...
export default function AdminProductsPage() {
    // Create variable
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [expandedProducts, setExpandedProducts] = useState<Set<string>>(new Set());

    const { data: productsResponse, isLoading } = useAdminProducts();
    const { data: categoriesResponse } = useAdminCategories();
    const createProduct = useCreateProduct();
    const updateProduct = useUpdateProduct();
    const deleteProduct = useDeleteProduct();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deletingProductId, setDeletingProductId] = useState<string | null>(null);

    const allProducts = (productsResponse?.data || []) as Product[];
    const categories = (categoriesResponse?.data || []) as Category[];
    // End create variable
    // Pagination
    const totalPages = Math.ceil(allProducts.length / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const products = allProducts.slice(startIndex, endIndex);
    // End Pagination
    const toggleProductExpansion = (productId: string) => {
        const newExpanded = new Set(expandedProducts);
        if (newExpanded.has(productId)) {
            newExpanded.delete(productId);
        } else {
            newExpanded.add(productId);
        }
        setExpandedProducts(newExpanded);
    };

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
    };
    // Create product
    const handleCreateProduct = async (data: {
        name: string;
        description?: string;
        images: string[];
        categoryId: string;
    }) => {
        await createProduct.mutateAsync(data);
        setIsFormOpen(false);
    };
    //end create product

    // Update product
    const handleUpdateProduct = async (data: {
        name: string;
        description?: string;
        images: string[];
        categoryId: string;
    }) => {
        if (!editingProduct) return;
        await updateProduct.mutateAsync({ id: editingProduct.id, data });
        setIsFormOpen(false);
        setEditingProduct(undefined);
    };
    // End update product

    // Delete product
    const handleDeleteProduct = async () => {
        if (!deletingProductId) return;
        await deleteProduct.mutateAsync(deletingProductId);
        setDeleteConfirmOpen(false);
        setDeletingProductId(null);

        if (products.length === 1 && page > 1) {
            setPage(page - 1);
        }
    };
    // End delete product

    // Open & close form
    const openEditForm = (product: Product) => {
        setEditingProduct(product);
        setIsFormOpen(true);
    };

    const openDeleteConfirm = (productId: string) => {
        setDeletingProductId(productId);
        setDeleteConfirmOpen(true);
    };

    const closeForm = () => {
        setIsFormOpen(false);
        setEditingProduct(undefined);
    };
    // End open & close form
    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Quản lý sản phẩm</h1>
                        <p className="text-muted-foreground mt-2">Quản lý danh sách sản phẩm trong cửa hàng</p>
                    </div>
                    <Button onClick={() => setIsFormOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Thêm sản phẩm
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Danh sách sản phẩm</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="space-y-3">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <Skeleton key={i} className="h-20 w-full" />
                                ))}
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-25">Hình ảnh</TableHead>
                                        <TableHead>Tên sản phẩm</TableHead>
                                        <TableHead>Danh mục</TableHead>
                                        <TableHead className="text-center">Biến thể</TableHead>
                                        <TableHead className="text-right">Thao tác</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {products.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-8">
                                                <div className="flex flex-col items-center justify-center">
                                                    <PackageOpen className="h-12 w-12 text-muted-foreground mb-2" />
                                                    <p className="text-muted-foreground">Chưa có sản phẩm nào</p>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="mt-4"
                                                        onClick={() => setIsFormOpen(true)}
                                                    >
                                                        <Plus className="mr-2 h-4 w-4" />
                                                        Thêm sản phẩm đầu tiên
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        products.map((product) => (
                                            <Fragment key={product.id}>
                                                <TableRow>
                                                    <TableCell>
                                                        <div className="relative w-16 h-16 rounded-md overflow-hidden border">
                                                            {product.images && product.images.length > 0 ? (
                                                                <Image
                                                                    src={product.images[0]}
                                                                    alt={product.name}
                                                                    fill
                                                                    className="object-cover"
                                                                />
                                                            ) : (
                                                                <div className="w-full h-full bg-muted flex items-center justify-center">
                                                                    <PackageOpen className="h-6 w-6 text-muted-foreground" />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div>
                                                            <Link
                                                                href={`/products/${product.id}`}
                                                                className="font-medium hover:text-primary transition-colors"
                                                            >
                                                                {product.name}
                                                            </Link>
                                                            {product.description && (
                                                                <p className="text-sm text-muted-foreground mt-1">
                                                                    {product.description.length > 60
                                                                        ? `${product.description.substring(0, 60)}...`
                                                                        : product.description}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">
                                                            {product.category?.name || 'N/A'}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-center">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => toggleProductExpansion(product.id)}
                                                            className="gap-2"
                                                        >
                                                            <Badge variant="secondary">
                                                                {product.variants?.length || 0} biến thể
                                                            </Badge>
                                                            {expandedProducts.has(product.id) ? (
                                                                <ChevronUp className="h-4 w-4" />
                                                            ) : (
                                                                <ChevronDown className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                    </TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => openEditForm(product)}
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => openDeleteConfirm(product.id)}
                                                                title="Xóa"
                                                            >
                                                                <Trash2 className="h-4 w-4 text-destructive" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>

                                                {/* Expanded Variants Row */}
                                                {expandedProducts.has(product.id) &&
                                                    product.variants &&
                                                    product.variants.length > 0 && (
                                                        <TableRow>
                                                            <TableCell colSpan={5} className="bg-muted/30 p-0">
                                                                <div className="px-6 py-4">
                                                                    <h4 className="font-semibold mb-3 text-sm">
                                                                        Danh sách biến thể:
                                                                    </h4>
                                                                    <Table>
                                                                        <TableHeader>
                                                                            <TableRow>
                                                                                <TableHead className="w-[150px]">
                                                                                    Size
                                                                                </TableHead>
                                                                                <TableHead className="w-[150px]">
                                                                                    Màu sắc
                                                                                </TableHead>
                                                                                <TableHead className="text-right">
                                                                                    Giá
                                                                                </TableHead>
                                                                                <TableHead className="text-right">
                                                                                    Tồn kho
                                                                                </TableHead>
                                                                            </TableRow>
                                                                        </TableHeader>
                                                                        <TableBody>
                                                                            {product.variants.map((variant) => (
                                                                                <TableRow key={variant.id}>
                                                                                    <TableCell className="font-medium">
                                                                                        {variant.size}
                                                                                    </TableCell>
                                                                                    <TableCell>
                                                                                        <Badge variant="outline">
                                                                                            {variant.color}
                                                                                        </Badge>
                                                                                    </TableCell>
                                                                                    <TableCell className="text-right font-medium">
                                                                                        {formatPrice(variant.price)}
                                                                                    </TableCell>
                                                                                    <TableCell className="text-right">
                                                                                        <Badge
                                                                                            variant={
                                                                                                variant.stock > 0
                                                                                                    ? 'default'
                                                                                                    : 'destructive'
                                                                                            }
                                                                                        >
                                                                                            {variant.stock}
                                                                                        </Badge>
                                                                                    </TableCell>
                                                                                </TableRow>
                                                                            ))}
                                                                        </TableBody>
                                                                    </Table>
                                                                </div>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                            </Fragment>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>

                    {/* Pagination */}
                    {!isLoading && allProducts.length > 0 && (
                        <CardFooter className="flex items-center justify-between border-t px-6 py-4">
                            <div className="text-sm text-muted-foreground">
                                Hiển thị <span className="font-medium">{startIndex + 1}</span> đến{' '}
                                <span className="font-medium">{Math.min(endIndex, allProducts.length)}</span> trong tổng
                                số <span className="font-medium">{allProducts.length}</span> sản phẩm
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(page - 1)}
                                    disabled={page === 1}
                                >
                                    <ChevronLeft className="h-4 w-4 mr-1" />
                                    Trước
                                </Button>
                                <div className="flex items-center gap-1">
                                    {(() => {
                                        const maxVisible = 5;
                                        let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
                                        let endPage = Math.min(totalPages, startPage + maxVisible - 1);

                                        if (endPage - startPage < maxVisible - 1) {
                                            startPage = Math.max(1, endPage - maxVisible + 1);
                                        }

                                        const pages = [];
                                        for (let i = startPage; i <= endPage; i++) {
                                            pages.push(i);
                                        }

                                        return pages.map((pageNum) => (
                                            <Button
                                                key={pageNum}
                                                variant={page === pageNum ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => setPage(pageNum)}
                                                className="min-w-9"
                                            >
                                                {pageNum}
                                            </Button>
                                        ));
                                    })()}
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(page + 1)}
                                    disabled={page === totalPages}
                                >
                                    Sau
                                    <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                            </div>
                        </CardFooter>
                    )}
                </Card>
            </div>

            {/* Product Form Dialog */}
            <ProductForm
                open={isFormOpen}
                onClose={closeForm}
                onSubmit={editingProduct ? handleUpdateProduct : handleCreateProduct}
                product={editingProduct}
                categories={categories}
            />

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa sản phẩm này? Hành động này không thể hoàn tác và sẽ xóa tất cả
                            các biến thể liên quan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteProduct}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Xóa
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AdminLayout>
    );
}
