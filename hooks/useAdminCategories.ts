import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/services/ProductService';
import { toast } from 'sonner';

// Create category mutation
export function useCreateCategory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { name: string; slug: string; description?: string }) =>
            productService.admin.createCategory(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
            toast.success('Thêm danh mục thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi thêm danh mục');
        },
    });
}

// Update category mutation
export function useUpdateCategory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string;
            data: { name?: string; slug?: string; description?: string };
        }) => productService.admin.updateCategory(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
            toast.success('Cập nhật danh mục thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi cập nhật danh mục');
        },
    });
}

// Delete category mutation
export function useDeleteCategory() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => productService.admin.deleteCategory(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'categories'] });
            toast.success('Xóa danh mục thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi xóa danh mục');
        },
    });
}
