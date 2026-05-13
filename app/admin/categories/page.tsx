'use client';

import { useState } from 'react';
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
import {
    useAdminCategories,
    useCreateCategory,
    useUpdateCategory,
    useDeleteCategory,
} from '@/hooks';

import { Plus, Edit, Trash2, FolderOpen, ChevronLeft, ChevronRight, Tag } from 'lucide-react';
import CategoryForm from '@/components/category/CategoryForm';
import { Category } from '@/types';
import { AdminLayout } from '@/components/layout';

export default function AdminCategoriesPage() {
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);

    const { data: categoriesResponse, isLoading } = useAdminCategories();
    const createCategory = useCreateCategory();
    const updateCategory = useUpdateCategory();
    const deleteCategory = useDeleteCategory();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | undefined>(undefined);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deletingCategoryId, setDeletingCategoryId] = useState<string | null>(null);

    const allCategories = (categoriesResponse?.data || []) as Category[];

    // Phân trang
    const totalPages = Math.ceil(allCategories.length / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const categories = allCategories.slice(startIndex, endIndex);

    const handleCreateCategory = async (data: { name: string; slug: string; description?: string }) => {
        await createCategory.mutateAsync(data);
        setIsFormOpen(false);
    };

    const handleUpdateCategory = async (data: { name: string; slug: string; description?: string }) => {
        if (!editingCategory) return;
        await updateCategory.mutateAsync({ id: editingCategory.id, data });
        setIsFormOpen(false);
        setEditingCategory(undefined);
    };

    const handleDeleteCategory = async () => {
        if (!deletingCategoryId) return;
        await deleteCategory.mutateAsync(deletingCategoryId);
        setDeleteConfirmOpen(false);
        setDeletingCategoryId(null);

        // Nếu xóa danh mục cuối cùng của trang, chuyển về trang trước
        if (categories.length === 1 && page > 1) {
            setPage(page - 1);
        }
    };

    const openEditForm = (category: Category) => {
        setEditingCategory(category);
        setIsFormOpen(true);
    };

    const openDeleteConfirm = (categoryId: string) => {
        setDeletingCategoryId(categoryId);
        setDeleteConfirmOpen(true);
    };

    const closeForm = () => {
        setIsFormOpen(false);
        setEditingCategory(undefined);
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Quản lý danh mục</h1>
                        <p className="text-muted-foreground mt-2">Quản lý các danh mục sản phẩm</p>
                    </div>
                    <Button onClick={() => setIsFormOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        Thêm danh mục
                    </Button>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Danh sách danh mục</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="space-y-3">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <Skeleton key={i} className="h-16 w-full" />
                                ))}
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-20"></TableHead>
                                        <TableHead>Tên danh mục</TableHead>
                                        <TableHead>Slug</TableHead>
                                        <TableHead className="text-center">Số sản phẩm</TableHead>
                                        <TableHead className="text-right">Thao tác</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {categories.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-8">
                                                <div className="flex flex-col items-center justify-center">
                                                    <FolderOpen className="h-12 w-12 text-muted-foreground mb-2" />
                                                    <p className="text-muted-foreground">Chưa có danh mục nào</p>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="mt-4"
                                                        onClick={() => setIsFormOpen(true)}
                                                    >
                                                        <Plus className="mr-2 h-4 w-4" />
                                                        Thêm danh mục đầu tiên
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        categories.map((category) => (
                                            <TableRow key={category.id}>
                                                <TableCell>
                                                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                                                        <Tag className="h-5 w-5 text-primary" />
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div>
                                                        <p className="font-medium">{category.name}</p>
                                                        {category.description && (
                                                            <p className="text-sm text-muted-foreground line-clamp-1 mt-1">
                                                                {category.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <code className="text-xs bg-muted px-2 py-1 rounded">
                                                        {category.slug}
                                                    </code>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="secondary">
                                                        {category._count?.products || 0} sản phẩm
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => openEditForm(category)}
                                                            title="Chỉnh sửa"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => openDeleteConfirm(category.id)}
                                                            title="Xóa"
                                                        >
                                                            <Trash2 className="h-4 w-4 text-destructive" />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>

                    {/* Pagination */}
                    {!isLoading && allCategories.length > 0 && (
                        <CardFooter className="flex items-center justify-between border-t px-6 py-4">
                            <div className="text-sm text-muted-foreground">
                                Hiển thị <span className="font-medium">{startIndex + 1}</span> đến{' '}
                                <span className="font-medium">{Math.min(endIndex, allCategories.length)}</span> trong tổng số{' '}
                                <span className="font-medium">{allCategories.length}</span> danh mục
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


            <CategoryForm
                open={isFormOpen}
                onClose={closeForm}
                onSubmit={editingCategory ? handleUpdateCategory : handleCreateCategory}
                category={editingCategory}
            />

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa danh mục này? Hành động này không thể hoàn tác và sẽ ảnh hưởng
                            đến các sản phẩm liên quan.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteCategory}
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
