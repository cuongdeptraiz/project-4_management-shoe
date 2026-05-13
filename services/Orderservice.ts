import { Order } from '@/types';
import { apiClient } from './ApiClient';


export const orderService = {
    createOrder: async (data: { address: string; note?: string; paymentMethod?: 'COD' | 'VNPAY' }) => {
        const response = await apiClient.post<{ success: boolean; data: Order }>('/orders', data);
        return response.data;
    },

    getOrders: async () => {
        return apiClient.get<{ success: boolean; data: Order[] }>('/orders');
    },

    getOrder: async (id: string) => {
        return apiClient.get<{ success: boolean; data: Order }>(`/orders/${id}`);
    },

    confirmDelivery: async (id: string) => {
        return apiClient.put<{ success: boolean; data: Order }>(`/orders/${id}/confirm-delivery`, {});
    },

    requestReturn: async (id: string) => {
        return apiClient.put<{ success: boolean; data: Order }>(`/orders/${id}/request-return`, {});
    },

    // Admin APIs
    admin: {
        getAllOrders: async (params?: { status?: string; paymentStatus?: string }) => {
            const queryParams = new URLSearchParams();
            if (params?.status) queryParams.append('status', params.status);
            if (params?.paymentStatus) queryParams.append('paymentStatus', params.paymentStatus);

            return apiClient.get<{ success: boolean; data: Order[] }>(`/admin/orders?${queryParams.toString()}`);
        },

        updateOrderStatus: async (id: string, status: string) => {
            return apiClient.put<{ success: boolean; data: Order }>(`/admin/orders/${id}/status`, { status });
        },

        updatePaymentStatus: async (id: string, paymentStatus: string) => {
            return apiClient.put<{ success: boolean; data: Order }>(`/admin/orders/${id}/payment`, { paymentStatus });
        },
    },
};
