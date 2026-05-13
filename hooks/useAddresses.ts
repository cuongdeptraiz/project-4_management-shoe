import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addressService, } from '@/services/AddressService';
import { toast } from 'sonner';
import { CreateAddressData, UpdateAddressData } from '@/types';

export function useAddress(id?: string) {
    const queryClient = useQueryClient();

   const { data, isLoading, error } = useQuery({
          queryKey: ['addresses'],
          queryFn: () => addressService.getAddresses(),
      });


    const createAddress = useMutation({
        mutationFn: (data: CreateAddressData) => addressService.createAddress(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
            toast.success('Thêm địa chỉ thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Không thể thêm địa chỉ');
        },
    });

    const updateAddress = useMutation({
        mutationFn: ({ id, data }: { id: string; data: UpdateAddressData }) => 
            addressService.updateAddress(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
            toast.success('Cập nhật địa chỉ thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Không thể cập nhật địa chỉ');
        },
    });

    const deleteAddress = useMutation({
        mutationFn: (id: string) => addressService.deleteAddress(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
            toast.success('Xóa địa chỉ thành công');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Không thể xóa địa chỉ');
        },
    });

    const setDefaultAddress = useMutation({
        mutationFn: (id: string) => addressService.setDefaultAddress(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
            toast.success('Đã đặt làm địa chỉ mặc định');
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Không thể đặt địa chỉ mặc định');
        },
    });

    
    return {
        addresses: data?.data || [],    
        isLoading,
        error,
        createAddress,
        updateAddress,
        deleteAddress,
        setDefaultAddress,
    };
}