import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userService } from '@/services/UserService';
import { User } from '@/types';
import { toast } from 'sonner';

// Get all users (Admin)
export function useAdminUsers() {
    return useQuery({
        queryKey: ['admin', 'users'],
        queryFn: () => userService.admin.getAllUsers(),
    });
}

// Update user role mutation
export function useUpdateUserRole() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: ({ id, role }: { id: string; role: 'USER' | 'ADMIN' }) =>
            userService.admin.updateUserRole(id, role),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
            toast.success('Cập nhật quyền thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi cập nhật quyền');
        },
    });
}

// Delete user mutation
export function useDeleteUser() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (id: string) => userService.admin.deleteUser(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
            toast.success('Xóa người dùng thành công!');
        },
        onError: (error: Error) => {
            toast.error(error.message || 'Có lỗi xảy ra khi xóa người dùng');
        },
    });
}
