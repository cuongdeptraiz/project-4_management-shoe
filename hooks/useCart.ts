import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { cartService } from '@/services';
import { toast } from 'sonner';

export function useCart() {
    const queryClient = useQueryClient();

    const { data, isLoading, error } = useQuery({
        queryKey: ['cart'],
        queryFn: () => cartService.getCart(),
    });

    const addToCart = useMutation({
        mutationFn: (data: { variantId: string; quantity: number }) => cartService.addToCart(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cart'] });
            toast.success('Đã thêm vào giỏ hàng');
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    const updateCartItem = useMutation({
        mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
            cartService.updateCartItem(id, { quantity }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cart'] });
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    const removeFromCart = useMutation({
        mutationFn: (id: string) => cartService.removeFromCart(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cart'] });
            toast.success('Đã xóa khỏi giỏ hàng');
        },
        onError: (error: Error) => {
            toast.error(error.message);
        },
    });

    return {
        cart: data?.data,
        isLoading,
        error,
        addToCart,
        updateCartItem,
        removeFromCart,
    };
}
