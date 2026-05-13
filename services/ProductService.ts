import { Category, Product, ProductsResponse, ProductVariant } from '@/types';
import { apiClient } from './ApiClient';

export const productService = {
    // Public APIs
    getProducts: async (params?: { page?: number; limit?: number; categoryId?: string; search?: string }) => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.categoryId) queryParams.append('categoryId', params.categoryId);
        if (params?.search) queryParams.append('search', params.search);

        return apiClient.get<{ success: boolean; data: ProductsResponse }>(`/products?${queryParams.toString()}`);
    },

    getProduct: async (id: string) => {
        return apiClient.get<{ success: boolean; data: Product }>(`/products/${id}`);
    },

    getCategories: async () => {
        return apiClient.get<{ success: boolean; data: Category[] }>('/categories');
    },

    getCategory: async (id: string) => {
        return apiClient.get<{ success: boolean; data: Category }>(`/categories/${id}`);
    },

    // Admin APIs
    admin: {
        getAllProducts: async () => {
            return apiClient.get<{ success: boolean; data: Product[] }>('/admin/products');
        },

        createProduct: async (data: { name: string; description?: string; images: string[]; categoryId: string }) => {
            return apiClient.post<{ success: boolean; data: Product }>('/admin/products', data);
        },

        updateProduct: async (
            id: string,
            data: {
                name?: string;
                description?: string;
                images?: string[];
                categoryId?: string;
            },
        ) => {
            return apiClient.put<{ success: boolean; data: Product }>(`/admin/products/${id}`, data);
        },

        deleteProduct: async (id: string) => {
            return apiClient.delete<{ success: boolean; data: any }>(`/admin/products/${id}`);
        },

        createVariant: async (data: {
            productId: string;
            size: string;
            color: string;
            price: number;
            stock: number;
        }) => {
            return apiClient.post<{ success: boolean; data: ProductVariant }>('/admin/variants', data);
        },

        updateVariant: async (
            id: string,
            data: {
                size?: string;
                color?: string;
                price?: number;
                stock?: number;
            },
        ) => {
            return apiClient.put<{ success: boolean; data: ProductVariant }>(`/admin/variants/${id}`, data);
        },

        deleteVariant: async (id: string) => {
            return apiClient.delete<{ success: boolean; data: any }>(`/admin/variants/${id}`);
        },

        getAllCategories: async () => {
            return apiClient.get<{ success: boolean; data: Category[] }>('/admin/categories');
        },

        createCategory: async (data: { name: string; slug: string; description?: string }) => {
            return apiClient.post<{ success: boolean; data: Category }>('/admin/categories', data);
        },

        updateCategory: async (
            id: string,
            data: {
                name?: string;
                slug?: string;
                description?: string;
            },
        ) => {
            return apiClient.put<{ success: boolean; data: Category }>(`/admin/categories/${id}`, data);
        },

        deleteCategory: async (id: string) => {
            return apiClient.delete<{ success: boolean; data: any }>(`/admin/categories/${id}`);
        },
    },
};
