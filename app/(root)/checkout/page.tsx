'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UserLayout } from '@/components/layouts/users/UserLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAddress, useCart, useCreateOrder } from '@/hooks';
import { toast } from 'sonner';
import {
    Loader2,
    Plus,
    Edit,
    Trash2,
    MapPin,
    Check,
    Wallet,
    DollarSign,
    CreditCard,
    ShoppingBag,
    Info,
} from 'lucide-react';
import { paymentService } from '@/services';
import { cn } from '@/utils/utils';
import { Separator } from '@/components/ui/separator';
import { DeliveryAddress } from '@/types';
import { AddressFormData } from '@/types/types.validate';
import { addressSchema } from '@/types/schema';

export default function CheckoutPage() {
    const router = useRouter();
    const { cart, isLoading: cartLoading } = useCart();
    const {
        addresses,
        isLoading: addressesLoading,
        createAddress,
        deleteAddress,
        setDefaultAddress,
        updateAddress,
    } = useAddress();
    const createOrder = useCreateOrder();

    const [selectedAddress, setSelectedAddress] = useState<DeliveryAddress | null>(null);
    const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState<DeliveryAddress | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [note, setNote] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'COD' | 'VNPAY'>('COD');

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<AddressFormData>({
        resolver: zodResolver(addressSchema),
    });

    // Auto-select default address
    if (addresses && !selectedAddress) {
        const defaultAddr = addresses.find((addr) => addr.isDefault);
        if (defaultAddr) setSelectedAddress(defaultAddr);
    }

    if (cartLoading || addressesLoading) {
        return (
            <UserLayout>
                <div className="container py-20 flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
                    <p className="text-blue-600 font-medium animate-pulse">Đang chuẩn bị đơn hàng...</p>
                </div>
            </UserLayout>
        );
    }

    if (!cart || cart.items.length === 0) {
        return (
            <UserLayout>
                <div className="container py-20 text-center space-y-6">
                    <div className="bg-slate-100 h-20 w-20 rounded-full flex items-center justify-center mx-auto">
                        <ShoppingBag className="text-slate-400 h-10 w-10" />
                    </div>
                    <p className="text-slate-500 text-lg">Giỏ hàng của bạn đang trống</p>
                    <Button className="bg-blue-600 hover:bg-blue-700" onClick={() => router.push('/products')}>
                        Quay lại mua sắm
                    </Button>
                </div>
            </UserLayout>
        );
    }

    const total = cart.items.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);

    const handlePlaceOrder = async () => {
        if (!selectedAddress) {
            toast.error('Vui lòng chọn địa chỉ giao hàng');
            return;
        }

        try {
            setIsProcessing(true);
            const shippingAddress = `${selectedAddress.fullName} - ${selectedAddress.phone}\n${selectedAddress.address}, ${selectedAddress.district}, ${selectedAddress.city}`;
            const orderData = { address: shippingAddress, note, paymentMethod };
            const orderResult = await createOrder.mutateAsync(orderData);
            const orderId = (orderResult as any).id || (orderResult as any).data?.id;

            if (paymentMethod === 'VNPAY') {
                const paymentResponse = await paymentService.createVNPayUrl(orderId);
                if (paymentResponse.success) {
                    window.location.href = paymentResponse.data.paymentUrl;
                } else {
                    toast.error('Không thể tạo link thanh toán');
                    setIsProcessing(false);
                }
            } else {
                toast.success('Đặt hàng thành công!');
                router.push(`/profile/orders`);
            }
        } catch (error) {
            toast.error('Đặt hàng thất bại, vui lòng thử lại');
            setIsProcessing(false);
        }
    };

    return (
        <UserLayout>
            <div className="bg-slate-50/50 min-h-screen">
                <div className="container py-10 px-4 md:px-6 mx-auto">
                    <h1 className="text-3xl font-black text-slate-900 mb-8 tracking-tight">Thanh toán đơn hàng</h1>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        {/* --- LEFT: INFORMATION --- */}
                        <div className="lg:col-span-8 space-y-6">
                            {/* Address Section */}
                            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
                                <CardHeader className="bg-white border-b border-slate-50">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <div className="p-2 bg-blue-50 rounded-lg">
                                                <MapPin className="h-5 w-5 text-blue-600" />
                                            </div>
                                            <div>
                                                <CardTitle className="text-lg">Địa chỉ giao hàng</CardTitle>
                                                <CardDescription>Chúng tôi sẽ gửi hàng đến đây</CardDescription>
                                            </div>
                                        </div>
                                        <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
                                            <DialogTrigger asChild>
                                                <Button
                                                    onClick={() => {
                                                        setEditingAddress(null);
                                                        reset({});
                                                    }}
                                                    variant="outline"
                                                    size="sm"
                                                    className="border-blue-200 text-blue-600 hover:bg-blue-50 rounded-xl"
                                                >
                                                    <Plus className="h-4 w-4 mr-2" /> Thêm mới
                                                </Button>
                                            </DialogTrigger>
                                            <DialogContent className="sm:max-w-[500px] rounded-3xl">
                                                <DialogHeader>
                                                    <DialogTitle>
                                                        {editingAddress ? 'Cập nhật địa chỉ' : 'Địa chỉ mới'}
                                                    </DialogTitle>
                                                </DialogHeader>
                                                <form
                                                    onSubmit={handleSubmit(async (data) => {
                                                        if (editingAddress)
                                                            await updateAddress.mutateAsync({
                                                                id: editingAddress.id,
                                                                data,
                                                            });
                                                        else {
                                                            const res = await createAddress.mutateAsync(data);
                                                            setSelectedAddress(res.data);
                                                        }
                                                        setIsAddressDialogOpen(false);
                                                        reset();
                                                    })}
                                                    className="space-y-4 pt-4"
                                                >
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label>Họ và tên</Label>
                                                            <Input {...register('fullName')} className="rounded-xl" />
                                                            {errors.fullName && (
                                                                <p className="text-xs text-red-500">
                                                                    {errors.fullName.message}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label>Số điện thoại</Label>
                                                            <Input {...register('phone')} className="rounded-xl" />
                                                            {errors.phone && (
                                                                <p className="text-xs text-red-500">
                                                                    {errors.phone.message}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label>Địa chỉ chi tiết</Label>
                                                        <Input
                                                            {...register('address')}
                                                            placeholder="Số nhà, tên đường..."
                                                            className="rounded-xl"
                                                        />
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div className="space-y-2">
                                                            <Label>Quận/Huyện</Label>
                                                            <Input {...register('district')} className="rounded-xl" />
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label>Tỉnh/Thành phố</Label>
                                                            <Input {...register('city')} className="rounded-xl" />
                                                        </div>
                                                    </div>
                                                    <Button
                                                        type="submit"
                                                        className="w-full bg-blue-600 hover:bg-blue-700 rounded-xl py-6 mt-4"
                                                    >
                                                        Lưu địa chỉ này
                                                    </Button>
                                                </form>
                                            </DialogContent>
                                        </Dialog>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {addresses.map((address) => (
                                        <div
                                            key={address.id}
                                            onClick={() => setSelectedAddress(address)}
                                            className={cn(
                                                'relative p-4 rounded-2xl border-2 transition-all cursor-pointer group',
                                                selectedAddress?.id === address.id
                                                    ? 'border-blue-600 bg-blue-50/50 shadow-md shadow-blue-100'
                                                    : 'border-slate-100 hover:border-blue-200 bg-white',
                                            )}
                                        >
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="font-bold text-slate-900">{address.fullName}</div>
                                                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-7 w-7 text-blue-600"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setEditingAddress(address);
                                                            reset(address);
                                                            setIsAddressDialogOpen(true);
                                                        }}
                                                    >
                                                        <Edit className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        size="icon"
                                                        variant="ghost"
                                                        className="h-7 w-7 text-red-500"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if (confirm('Xóa địa chỉ?'))
                                                                deleteAddress.mutate(address.id);
                                                        }}
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                </div>
                                            </div>
                                            <p className="text-sm text-slate-500">{address.phone}</p>
                                            <p className="text-xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                                                {address.address}, {address.district}, {address.city}
                                            </p>
                                            {selectedAddress?.id === address.id && (
                                                <div className="absolute -top-2 -right-2 bg-blue-600 text-white rounded-full p-1 border-4 border-white shadow-sm">
                                                    <Check className="h-3 w-3" />
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>

                            {/* Payment Method */}
                            <Card className="border-none shadow-sm rounded-2xl overflow-hidden">
                                <CardHeader>
                                    <div className="flex items-center gap-2">
                                        <div className="p-2 bg-blue-50 rounded-lg">
                                            <CreditCard className="h-5 w-5 text-blue-600" />
                                        </div>
                                        <CardTitle className="text-lg">Phương thức thanh toán</CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-6 space-y-4">
                                    <div
                                        className={cn(
                                            'flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all',
                                            paymentMethod === 'COD'
                                                ? 'border-blue-600 bg-blue-50/50'
                                                : 'border-slate-100 hover:bg-slate-50',
                                        )}
                                        onClick={() => setPaymentMethod('COD')}
                                    >
                                        <div
                                            className={cn(
                                                'h-10 w-10 rounded-xl flex items-center justify-center',
                                                paymentMethod === 'COD'
                                                    ? 'bg-blue-600 text-white'
                                                    : 'bg-slate-100 text-slate-500',
                                            )}
                                        >
                                            <DollarSign className="h-5 w-5" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-sm">Thanh toán khi nhận hàng (COD)</p>
                                            <p className="text-xs text-slate-500">
                                                Thanh toán bằng tiền mặt khi shipper giao tới
                                            </p>
                                        </div>
                                        {paymentMethod === 'COD' && (
                                            <div className="h-6 w-6 bg-blue-600 rounded-full flex items-center justify-center text-white">
                                                <Check className="h-3 w-3" />
                                            </div>
                                        )}
                                    </div>

                                    {/* <div 
                                        className={cn(
                                            "flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all",
                                            paymentMethod === 'VNPAY' ? "border-blue-600 bg-blue-50/50" : "border-slate-100 hover:bg-slate-50"
                                        )}
                                        onClick={() => setPaymentMethod('VNPAY')}
                                    >
                                        <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", paymentMethod === 'VNPAY' ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500")}>
                                            <Wallet className="h-5 w-5" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-sm">Thanh toán qua VNPay</p>
                                            <p className="text-xs text-slate-500">ATM, Visa, Mastercard, QR Code qua ứng dụng ngân hàng</p>
                                        </div>
                                        {paymentMethod === 'VNPAY' && <div className="h-6 w-6 bg-blue-600 rounded-full flex items-center justify-center text-white"><Check className="h-3 w-3" /></div>}
                                    </div> */}
                                </CardContent>
                            </Card>

                            {/* Note Section */}
                            <div className="space-y-3 px-1">
                                <Label className="text-sm font-bold text-slate-700 flex items-center gap-2">
                                    <Info className="h-4 w-4" /> Ghi chú đơn hàng (Tùy chọn)
                                </Label>
                                <Input
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Lời nhắn cho cửa hàng hoặc shipper..."
                                    className="rounded-2xl border-slate-200 bg-white h-12 focus-visible:ring-blue-500"
                                />
                            </div>
                        </div>

                        {/* --- RIGHT: ORDER SUMMARY --- */}
                        <div className="lg:col-span-4 lg:sticky lg:top-24">
                            <Card className="border-none shadow-xl shadow-blue-900/5 rounded-3xl overflow-hidden bg-white">
                                <div className="p-6 bg-slate-900 text-white flex items-center gap-2">
                                    <ShoppingBag className="h-5 w-5 text-blue-400" />
                                    <h2 className="text-lg font-bold">Đơn hàng của bạn</h2>
                                </div>
                                <CardContent className="p-6 space-y-6">
                                    {/* Item List */}
                                    <div className="max-h-60 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
                                        {cart.items.map((item) => (
                                            <div key={item.id} className="flex gap-3">
                                                <div className="h-14 w-14 rounded-lg overflow-hidden border flex-shrink-0">
                                                    <img
                                                        src={
                                                            typeof item.variant.product.images === 'string'
                                                                ? JSON.parse(item.variant.product.images)[0]
                                                                : item.variant.product.images[0]
                                                        }
                                                        className="h-full w-full object-cover"
                                                        alt="prod"
                                                    />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-bold text-slate-900 line-clamp-1">
                                                        {item.variant.product.name}
                                                    </p>
                                                    <p className="text-[10px] text-slate-500 uppercase mt-0.5">
                                                        {item.variant.size} • {item.variant.color} • SL: {item.quantity}
                                                    </p>
                                                    <p className="text-xs font-bold text-blue-600 mt-1">
                                                        {(item.variant.price * item.quantity).toLocaleString('vi-VN')}đ
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <Separator className="bg-slate-100" />

                                    <div className="space-y-3">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">Tạm tính</span>
                                            <span className="font-semibold">{total.toLocaleString('vi-VN')}đ</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span className="text-slate-500">Phí giao hàng</span>
                                            <span className="text-emerald-600 font-bold tracking-tighter uppercase">
                                                Miễn phí
                                            </span>
                                        </div>
                                        <div className="pt-3 flex justify-between items-end border-t border-dashed border-slate-200">
                                            <span className="font-bold text-slate-900">Tổng cộng</span>
                                            <div className="text-right">
                                                <p className="text-2xl font-black text-blue-600 leading-none">
                                                    {total.toLocaleString('vi-VN')}đ
                                                </p>
                                                <p className="text-[10px] text-slate-400 mt-1 uppercase">
                                                    Đã bao gồm thuế
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <Button
                                        onClick={handlePlaceOrder}
                                        disabled={!selectedAddress || isProcessing}
                                        className="w-full h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-lg font-bold shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                                    >
                                        {isProcessing ? (
                                            <>
                                                <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Đang xử lý...
                                            </>
                                        ) : (
                                            'Xác nhận đặt hàng'
                                        )}
                                    </Button>

                                    <p className="text-[10px] text-center text-slate-400 leading-relaxed px-4">
                                        Bằng cách bấm xác nhận, bạn đồng ý với các Điều khoản & Chính sách của Ocean
                                        Shoes.
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </div>
        </UserLayout>
    );
}
