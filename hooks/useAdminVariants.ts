import { useMutation, useQueryClient } from '@tanstack/react-query';
import { productService} from '@/services/ProductService';
import { toast } from 'sonner';

export function useCreateVariant() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { productId: string; size: string; color: string; price: number; stock: number }) =>
            productService.admin.createVariant(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
            toast.success('Thêm biến thể thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi thêm biến thể');
        },
    });
}


export function useUpdateVariant() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({
            id,
            data,
        }: {
            id: string;
            data: { size?: string; color?: string; price?: number; stock?: number };
        }) => productService.admin.updateVariant(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
            toast.success('Cập nhật biến thể thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi cập nhật biến thể');
        },
    });
}


export function useDeleteVariant() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => productService.admin.deleteVariant(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
            toast.success('Xóa biến thể thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi xóa biến thể');
        },
    });
}
