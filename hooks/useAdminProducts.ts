import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { productService } from '@/services/ProductService';
import { Product } from '@/types';
import { toast } from 'sonner';

// Get all products (Admin)
export function useAdminProducts() {
    return useQuery({
        queryKey: ['admin', 'products'],
        queryFn: () => productService.admin.getAllProducts(),
    });
}

// Create product mutation
export function useCreateProduct() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { name: string; description?: string; images: string[]; categoryId: string }) =>
            productService.admin.createProduct(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
            toast.success('Thêm sản phẩm thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi thêm sản phẩm');
        },
    });
}

// Update product mutation
export function useUpdateProduct() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string;
            data: { name?: string; description?: string; images?: string[]; categoryId?: string };
        }) => productService.admin.updateProduct(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
            toast.success('Cập nhật sản phẩm thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi cập nhật sản phẩm');
        },
    });
}

// Delete product mutation
export function useDeleteProduct() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => productService.admin.deleteProduct(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
            toast.success('Xóa sản phẩm thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi xóa sản phẩm');
        },
    });
}

// Get admin categories
export function useAdminCategories() {
    return useQuery({
        queryKey: ['admin', 'categories'],
        queryFn: () => productService.admin.getAllCategories(),
    });
}
