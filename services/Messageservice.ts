import { Conversation, Message } from "@/types";
import { apiClient } from "./ApiClient";


export const messageService = {
  sendMessage: async (data: { receiverId: string; content: string }) => {
    return apiClient.post<{ success: boolean; data: Message }>(
      "/messages",
      data
    );
  },

  getConversations: async () => {
    return apiClient.get<{ success: boolean; data: Conversation[] }>(
      "/messages"
    );
  },

  getConversation: async (userId: string) => {
    return apiClient.get<{
      success: boolean;
      data: { otherUser: any; messages: Message[] };
    }>(`/messages/conversation/${userId}`);
  },

  markAsRead: async (id: string) => {
    return apiClient.put<{ success: boolean; data: Message }>(
      `/messages/${id}/read`
    );
  },

  markConversationAsRead: async (userId: string) => {
    return apiClient.put<{ success: boolean; data: { message: string; count: number } }>(
      `/messages/conversation/${userId}/read`
    );
  },
};
