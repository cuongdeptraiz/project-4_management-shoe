import { apiClient } from "./ApiClient";

export const paymentService = {
  createVNPayUrl: async (orderId: string) => {
    return apiClient.post<{
      success: boolean;
      data: { paymentUrl: string; orderId: string; amount: number };
    }>("/payment/vnpay/create", { orderId });
  },
};
