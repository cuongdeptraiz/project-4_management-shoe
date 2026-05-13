'use client';

import { useState } from 'react';
import { UserLayout } from '@/components/layouts/users/UserLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useOrders, useConfirmDelivery, useRequestReturn } from '@/hooks';
import { Package, Calendar, MapPin, ChevronRight, ShoppingBag, Clock, CheckCircle, RotateCcw } from 'lucide-react';
import Link from 'next/link';

const STATUS_MAP: Record<string, { label: string; class: string }> = {
    PENDING: { label: 'Chờ xử lý', class: 'bg-blue-50 text-blue-600 border-blue-100' },
    PROCESSING: { label: 'Đang xử lý', class: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
    SHIPPED: { label: 'Đang giao hàng', class: 'bg-cyan-50 text-cyan-600 border-cyan-100' },
    DELIVERED: { label: 'Đã giao thành công', class: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
    CANCELLED: { label: 'Đã hủy', class: 'bg-red-50 text-red-600 border-red-100' },
    RETURN_REQUESTED: { label: 'Yêu cầu trả hàng', class: 'bg-amber-50 text-amber-600 border-amber-100' },
    RETURNED: { label: 'Đã trả hàng', class: 'bg-gray-50 text-gray-600 border-gray-100' },
};

export default function ProfileOrdersPage() {
    const { data: ordersResponse, isLoading } = useOrders();
    const confirmDelivery = useConfirmDelivery();
    const requestReturn = useRequestReturn();
    
    const [confirmDialog, setConfirmDialog] = useState<{ open: boolean; orderId: string | null; action: 'deliver' | 'return' | null }>({
        open: false,
        orderId: null,
        action: null,
    });

    const orders = (ordersResponse as any)?.data || [];

    const handleConfirmDelivery = (orderId: string) => {
        setConfirmDialog({ open: true, orderId, action: 'deliver' });
    };

    const handleRequestReturn = (orderId: string) => {
        setConfirmDialog({ open: true, orderId, action: 'return' });
    };

    const handleConfirmAction = () => {
        if (!confirmDialog.orderId) return;
        
        if (confirmDialog.action === 'deliver') {
            confirmDelivery.mutate(confirmDialog.orderId);
        } else if (confirmDialog.action === 'return') {
            requestReturn.mutate(confirmDialog.orderId);
        }
        
        setConfirmDialog({ open: false, orderId: null, action: null });
    };

    return (
        <UserLayout>
            <div className="min-h-screen bg-slate-50/50 pb-20">
                <div className="container py-10 px-4 md:px-6 mx-auto">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
                        <div className="space-y-1">
                            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Đơn hàng của tôi</h1>
                            <p className="text-muted-foreground italic flex items-center gap-2">
                                <Clock className="h-4 w-4" /> Theo dõi hành trình các đôi giày của bạn
                            </p>
                        </div>
                        <Button
                            asChild
                            variant="outline"
                            className="border-blue-200 text-blue-600 hover:bg-blue-50 rounded-xl"
                        >
                            <Link href="/products">Tiếp tục mua sắm</Link>
                        </Button>
                    </div>

                    {isLoading ? (
                        <div className="space-y-6">
                            {[1, 2, 3].map((i) => (
                                <OrderSkeleton key={i} />
                            ))}
                        </div>
                    ) : orders.length === 0 ? (
                        <Card className="border-none shadow-sm bg-white rounded-3xl overflow-hidden">
                            <CardContent className="py-20 text-center flex flex-col items-center">
                                <div className="bg-blue-50 p-6 rounded-full mb-6">
                                    <ShoppingBag className="h-12 w-12 text-blue-400" />
                                </div>
                                <h2 className="text-2xl font-bold text-slate-800">Bạn chưa có đơn hàng nào</h2>
                                <p className="text-muted-foreground mt-2 max-w-xs mx-auto">
                                    Vẫn còn rất nhiều mẫu giày Ocean cực chất đang chờ bạn khám phá!
                                </p>
                                <Button
                                    asChild
                                    className="mt-8 bg-blue-600 hover:bg-blue-700 px-8 rounded-full shadow-lg shadow-blue-200"
                                >
                                    <Link href="/products">Mua sắm ngay</Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-6">
                            {orders.map((order: any) => (
                                <Card
                                    key={order.id}
                                    className="border-none shadow-sm bg-white rounded-2xl overflow-hidden hover:shadow-md transition-shadow"
                                >
                                    <CardHeader className="bg-slate-50/80 border-b border-slate-100 px-6 py-4">
                                        <div className="flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold">
                                                    #{order.id.slice(-2).toUpperCase()}
                                                </div>
                                                <div>
                                                    <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-900">
                                                        Mã đơn: {order.id.slice(0, 8).toUpperCase()}
                                                    </CardTitle>
                                                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                                                        <Calendar className="h-3 w-3" />
                                                        {new Date(order.createdAt).toLocaleDateString('vi-VN')}
                                                    </div>
                                                </div>
                                            </div>
                                            <Badge
                                                variant="outline"
                                                className={`px-3 py-1 rounded-lg font-medium border ${STATUS_MAP[order.status]?.class}`}
                                            >
                                                {STATUS_MAP[order.status]?.label || order.status}
                                            </Badge>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="p-6">
                                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                            {/* Products List */}
                                            <div className="lg:col-span-7 space-y-4">
                                                {order.items?.map((item: any) => (
                                                    <div key={item.id} className="flex gap-4 group">
                                                        <div className="h-20 w-20 rounded-xl border border-slate-100 overflow-hidden flex-shrink-0 bg-slate-50">
                                                            <img
                                                                src={
                                                                    parseImages(item.variant?.product?.images)[0] ||
                                                                    '/placeholder.png'
                                                                }
                                                                alt="product"
                                                                className="object-cover w-full h-full group-hover:scale-110 transition-transform"
                                                            />
                                                        </div>
                                                        <div className="flex-1 min-w-0 py-1">
                                                            <p className="font-bold text-slate-800 line-clamp-1 hover:text-blue-600 transition-colors">
                                                                {item.variant?.product?.name}
                                                            </p>
                                                            <p className="text-sm text-muted-foreground mt-1 flex items-center gap-2">
                                                                <span className="px-2 py-0.5 bg-slate-100 rounded text-[10px] font-bold">
                                                                    SIZE {item.variant?.size}
                                                                </span>
                                                                <span className="h-1 w-1 bg-slate-300 rounded-full" />
                                                                <span>{item.variant?.color}</span>
                                                                <span className="h-1 w-1 bg-slate-300 rounded-full" />
                                                                <span>SL: {item.quantity}</span>
                                                            </p>
                                                        </div>
                                                        <div className="text-right py-1">
                                                            <p className="font-bold text-slate-900">
                                                                {(item.price * item.quantity).toLocaleString('vi-VN')}đ
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Order Footer Info */}
                                            <div className="lg:col-span-5 flex flex-col justify-between bg-blue-50/30 rounded-2xl p-5 border border-blue-100/50">
                                                <div className="space-y-3">
                                                    <div className="flex items-start gap-2 text-sm">
                                                        <MapPin className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                                                        <div className="space-y-0.5">
                                                            <p className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">
                                                                Địa chỉ nhận hàng
                                                            </p>
                                                            <p className="text-slate-600 line-clamp-2">
                                                                {order.address}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="pt-4 mt-4 border-t border-blue-100 space-y-3">
                                                    <div className="flex items-center justify-between">
                                                        <div>
                                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                                Tổng thanh toán
                                                            </p>
                                                            <p className="text-2xl font-black text-blue-600">
                                                                {order.totalAmount.toLocaleString('vi-VN')}đ
                                                            </p>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            className="text-blue-600 hover:bg-blue-100 rounded-xl gap-1"
                                                        >
                                                            Chi tiết <ChevronRight className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                    
                                                    {/* Action Buttons */}
                                                    {order.status === 'SHIPPED' && (
                                                        <Button
                                                            onClick={() => handleConfirmDelivery(order.id)}
                                                            disabled={confirmDelivery.isPending}
                                                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl gap-2"
                                                        >
                                                            <CheckCircle className="h-4 w-4" />
                                                            Đã nhận được hàng
                                                        </Button>
                                                    )}
                                                    
                                                    {order.status === 'DELIVERED' && (
                                                        <Button
                                                            onClick={() => handleRequestReturn(order.id)}
                                                            disabled={requestReturn.isPending}
                                                            variant="outline"
                                                            className="w-full border-amber-200 text-amber-600 hover:bg-amber-50 rounded-xl gap-2"
                                                        >
                                                            <RotateCcw className="h-4 w-4" />
                                                            Yêu cầu trả hàng
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Confirmation Dialog */}
            <AlertDialog open={confirmDialog.open} onOpenChange={(open) => !open && setConfirmDialog({ open: false, orderId: null, action: null })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {confirmDialog.action === 'deliver' && 'Xác nhận đã nhận hàng'}
                            {confirmDialog.action === 'return' && 'Yêu cầu trả hàng'}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {confirmDialog.action === 'deliver' && (
                                <>
                                    Bạn xác nhận đã nhận được hàng? Sau khi xác nhận, bạn có thể yêu cầu trả hàng trong vòng 7 ngày nếu có vấn đề.
                                </>
                            )}
                            {confirmDialog.action === 'return' && (
                                <>
                                    Bạn muốn yêu cầu trả hàng? Yêu cầu của bạn sẽ được gửi đến admin để xem xét. Lưu ý: chỉ có thể trả hàng trong vòng 7 ngày kể từ khi nhận.
                                </>
                            )}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleConfirmAction}
                            className={confirmDialog.action === 'deliver' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-amber-600 hover:bg-amber-700'}
                        >
                            {confirmDialog.action === 'deliver' && 'Xác nhận đã nhận'}
                            {confirmDialog.action === 'return' && 'Gửi yêu cầu'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </UserLayout>
    );
}

// Helper to parse images safe
function parseImages(images: any) {
    try {
        if (typeof images === 'string') return JSON.parse(images);
        if (Array.isArray(images)) return images;
        return [];
    } catch {
        return [];
    }
}

function OrderSkeleton() {
    return (
        <div className="rounded-2xl border border-slate-100 bg-white p-6 space-y-4">
            <div className="flex justify-between border-b pb-4">
                <Skeleton className="h-6 w-1/4" />
                <Skeleton className="h-6 w-20" />
            </div>
            <div className="flex gap-4">
                <Skeleton className="h-20 w-20 rounded-xl" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-3 w-1/4" />
                </div>
            </div>
            <div className="pt-4 flex justify-between">
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-10 w-24" />
            </div>
        </div>
    );
}
