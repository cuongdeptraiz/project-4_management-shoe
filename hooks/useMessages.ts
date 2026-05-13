import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { messageService } from "@/services";
import { toast } from "sonner";

export function useConversations() {
  return useQuery({
    queryKey: ["conversations"],
    queryFn: () => messageService.getConversations(),
  });
}

export function useConversation(userId: string) {
  return useQuery({
    queryKey: ["conversation", userId],
    queryFn: () => messageService.getConversation(userId),
    enabled: !!userId,
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { receiverId: string; content: string }) =>
      messageService.sendMessage(data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      queryClient.invalidateQueries({
        queryKey: ["conversation", variables.receiverId],
      });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
