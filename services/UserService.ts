import { apiClient } from './ApiClient';

export interface User {
    id: string;
    email: string;
    name: string;
    role: 'USER' | 'ADMIN';
    createdAt: string;
    updatedAt: string;
    _count?: {
        orders: number;
        carts: number;
        addresses: number;
    };
    totalSpending?: number;
    lastOrderDate?: string | null;
    completedOrders?: number;
}

export const userService = {
    admin: {
        getAllUsers: async () => {
            return apiClient.get<{ success: boolean; data: User[] }>('/admin/users');
        },

        updateUserRole: async (id: string, role: 'USER' | 'ADMIN') => {
            return apiClient.put<{ success: boolean; data: User }>(`/admin/users/${id}`, { role });
        },

        deleteUser: async (id: string) => {
            return apiClient.delete<{ success: boolean; data: { message: string } }>(`/admin/users/${id}`);
        },
    },
};
