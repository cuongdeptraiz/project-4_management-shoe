import { Cart, CartItem } from "@/types";
import { apiClient } from "./ApiClient";


export const cartService = {
  getCart: async () => {
    return apiClient.get<{ success: boolean; data: Cart }>("/cart");
  },

  addToCart: async (data: { variantId: string; quantity: number }) => {
    return apiClient.post<{ success: boolean; data: CartItem }>(
      "/cart/items",
      data
    );
  },

  updateCartItem: async (id: string, data: { quantity: number }) => {
    return apiClient.put<{ success: boolean; data: CartItem }>(
      `/cart/items/${id}`,
      data
    );
  },

  removeFromCart: async (id: string) => {
    return apiClient.delete<{ success: boolean; data: any }>(
      `/cart/items/${id}`
    );
  },
};
