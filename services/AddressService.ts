import { CreateAddressData, UpdateAddressData, DeliveryAddress } from '@/types';
import { apiClient } from './ApiClient';


export const addressService = {
    getAddresses: async () => {
        return await apiClient.get<{ success: boolean; data: DeliveryAddress[] }>('/addresses');
    },

    getAddress: async (id: string) => {
        return await apiClient.get<{ success: boolean; data: DeliveryAddress }>(`/addresses/${id}`);
    },

    createAddress: async (data: CreateAddressData) => {
        return await apiClient.post<{ success: boolean; data: DeliveryAddress }>('/addresses', data);
    },

    updateAddress: async (id: string, data: UpdateAddressData) => {
        return await apiClient.put<{ success: boolean; data: DeliveryAddress }>(`/addresses/${id}`, data);
    },

    deleteAddress: async (id: string) => {
        await apiClient.delete(`/addresses/${id}`);
    },

    setDefaultAddress: async (id: string) => {
        return await apiClient.put<{ success: boolean; data: DeliveryAddress }>(`/addresses/${id}`, { isDefault: true });
    },
};
