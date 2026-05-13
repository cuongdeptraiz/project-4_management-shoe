import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { orderService } from '@/services';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

export function useOrders() {
    return useQuery({
        queryKey: ['orders'],
        queryFn: () => orderService.getOrders(),
    });
}

// ─── Admin hooks ──────────────────────────────────────────────────────────────
export function useAdminOrders(params?: { status?: string; paymentStatus?: string }) {
    return useQuery({
        queryKey: ['admin-orders', params],
        queryFn: () => orderService.admin.getAllOrders(params),
        staleTime: 30_000,
    });
}

export function useAdminUpdateOrderStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }: { id: string; status: string }) =>
            orderService.admin.updateOrderStatus(id, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
            toast.success('Cập nhật trạng thái thành công');
        },
        onError: (error: Error) => toast.error(error.message),
    });
}

export function useAdminUpdatePaymentStatus() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, paymentStatus }: { id: string; paymentStatus: string }) =>
            orderService.admin.updatePaymentStatus(id, paymentStatus),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
            toast.success('Cập nhật thanh toán thành công');
        },
        onError: (error: Error) => toast.error(error.message),
    });
}

export function useOrder(id: string) {
    return useQuery({
        queryKey: ['order', id],
        queryFn: () => orderService.getOrder(id),
        enabled: !!id,
    });
}

export function useCreateOrder() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (data: { address: string; note?: string; paymentMethod?: 'COD' | 'VNPAY' }) =>
            orderService.createOrder(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            queryClient.invalidateQueries({ queryKey: ['cart'] });
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });
}

export function useConfirmDelivery() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => orderService.confirmDelivery(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            toast.success('Đã xác nhận nhận hàng thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Không thể xác nhận nhận hàng');
        },
    });
}

export function useRequestReturn() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => orderService.requestReturn(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['orders'] });
            toast.success('Yêu cầu trả hàng đã được gửi!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Không thể gửi yêu cầu trả hàng');
        },
    });
}
