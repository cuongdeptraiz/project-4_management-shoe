'use client';

import { useState } from 'react';
import { AdminLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useAdminOrders, useAdminUpdateOrderStatus, useAdminUpdatePaymentStatus } from '@/hooks';
import { Search, AlertTriangle } from 'lucide-react';

const STATUS_MAP: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
    PENDING: { label: 'Chờ xử lý', variant: 'secondary' },
    PROCESSING: { label: 'Đang xử lý', variant: 'default' },
    SHIPPED: { label: 'Đã gửi hàng', variant: 'outline' },
    DELIVERED: { label: 'Đã giao', variant: 'default' },
    CANCELLED: { label: 'Đã hủy', variant: 'destructive' },
    RETURN_REQUESTED: { label: 'Yêu cầu trả hàng', variant: 'secondary' },
    RETURNED: { label: 'Đã trả hàng', variant: 'outline' },
};

const PAYMENT_STATUS_MAP: Record<
    string,
    { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
    PENDING: { label: 'Chờ thanh toán', variant: 'secondary' },
    PAID: { label: 'Đã thanh toán', variant: 'default' },
    FAILED: { label: 'Thất bại', variant: 'destructive' },
    REFUNDED: { label: 'Hoàn tiền', variant: 'outline' },
};

interface PendingUpdate {
    orderId: string;
    orderCode: string;
    customerName: string;
    fromStatus: string;
    toStatus: string;
}

export default function AdminOrdersPage() {
    const [filterStatus, setFilterStatus] = useState<string>('ALL');
    const [filterPayment, setFilterPayment] = useState<string>('ALL');
    const [search, setSearch] = useState('');
    const [pending, setPending] = useState<PendingUpdate | null>(null);

    const { data: ordersRes, isLoading } = useAdminOrders({
        status: filterStatus !== 'ALL' ? filterStatus : undefined,
        paymentStatus: filterPayment !== 'ALL' ? filterPayment : undefined,
    });
    const { mutate: updateStatus, isPending: updatingStatus } = useAdminUpdateOrderStatus();
    const { mutate: updatePayment, isPending: updatingPayment } = useAdminUpdatePaymentStatus();

    const orders: any[] = (ordersRes as any)?.data ?? [];

    const filtered = orders.filter((o) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
            o.id.toLowerCase().includes(q) ||
            o.user?.name?.toLowerCase().includes(q) ||
            o.user?.email?.toLowerCase().includes(q)
        );
    });

    function handleSelectChange(order: any, newStatus: string) {
        if (newStatus === order.status) return;
        setPending({
            orderId: order.id,
            orderCode: order.id.slice(0, 8).toUpperCase(),
            customerName: order.user?.name ?? order.userId,
            fromStatus: order.status,
            toStatus: newStatus,
        });
    }

    function handleConfirm() {
        if (!pending) return;
        updateStatus(
            { id: pending.orderId, status: pending.toStatus },
            { onSettled: () => setPending(null) }
        );
    }

    function handleCancel() {
        setPending(null);
    }

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Quản lý đơn hàng</h1>
                    <p className="text-muted-foreground mt-2">Quản lý và xử lý tất cả đơn hàng từ khách hàng</p>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1 max-w-xs">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                        <Input
                            placeholder="Tìm mã đơn, tên, email..."
                            className="pl-9"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <Select value={filterStatus} onValueChange={setFilterStatus}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Trạng thái đơn" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                            {Object.entries(STATUS_MAP).map(([k, v]) => (
                                <SelectItem key={k} value={k}>{v.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <Select value={filterPayment} onValueChange={setFilterPayment}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Thanh toán" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">Tất cả thanh toán</SelectItem>
                            {Object.entries(PAYMENT_STATUS_MAP).map(([k, v]) => (
                                <SelectItem key={k} value={k}>{v.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle>
                            Danh sách đơn hàng
                            {!isLoading && (
                                <span className="ml-2 text-sm font-normal text-muted-foreground">
                                    ({filtered.length} đơn)
                                </span>
                            )}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {isLoading ? (
                            <div className="space-y-3 p-6">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <Skeleton key={i} className="h-16 w-full" />
                                ))}
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead className="pl-6">Mã đơn</TableHead>
                                            <TableHead>Khách hàng</TableHead>
                                            <TableHead>Tổng tiền</TableHead>
                                            <TableHead>Trạng thái</TableHead>
                                            <TableHead>Thanh toán</TableHead>
                                            <TableHead>Ngày đặt</TableHead>
                                            <TableHead className="text-right pr-6">Cập nhật</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filtered.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                                                    Không tìm thấy đơn hàng nào
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filtered.map((order: any) => (
                                                <TableRow key={order.id}>
                                                    <TableCell className="pl-6 font-mono text-sm">
                                                        #{order.id.slice(0, 8).toUpperCase()}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="font-medium text-sm">
                                                            {order.user?.name ?? '—'}
                                                        </div>
                                                        <div className="text-xs text-muted-foreground">
                                                            {order.user?.email ?? order.userId}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-medium">
                                                        {Number(order.totalAmount).toLocaleString('vi-VN')}đ
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant={STATUS_MAP[order.status]?.variant || 'outline'}>
                                                            {STATUS_MAP[order.status]?.label || order.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={
                                                                PAYMENT_STATUS_MAP[order.paymentStatus]?.variant ||
                                                                'outline'
                                                            }
                                                        >
                                                            {PAYMENT_STATUS_MAP[order.paymentStatus]?.label ||
                                                                order.paymentStatus}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-sm">
                                                        {new Date(order.createdAt).toLocaleDateString('vi-VN', {
                                                            day: '2-digit',
                                                            month: '2-digit',
                                                            year: 'numeric',
                                                        })}
                                                    </TableCell>
                                                    <TableCell className="text-right pr-6">
                                                        {order.status === 'PENDING' ? (
                                                            <Select
                                                                value={order.status}
                                                                onValueChange={(val) => handleSelectChange(order, val)}
                                                                disabled={updatingStatus}
                                                            >
                                                                <SelectTrigger className="w-[140px] h-8 text-xs">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="PENDING" className="text-xs">
                                                                        {STATUS_MAP.PENDING.label}
                                                                    </SelectItem>
                                                                    <SelectItem value="SHIPPED" className="text-xs">
                                                                        {STATUS_MAP.SHIPPED.label}
                                                                    </SelectItem>
                                                                    <SelectItem value="CANCELLED" className="text-xs">
                                                                        {STATUS_MAP.CANCELLED.label}
                                                                    </SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        ) : order.status === 'RETURN_REQUESTED' ? (
                                                            <Select
                                                                value={order.status}
                                                                onValueChange={(val) => handleSelectChange(order, val)}
                                                                disabled={updatingStatus}
                                                            >
                                                                <SelectTrigger className="w-[140px] h-8 text-xs">
                                                                    <SelectValue />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    <SelectItem value="RETURN_REQUESTED" className="text-xs">
                                                                        {STATUS_MAP.RETURN_REQUESTED.label}
                                                                    </SelectItem>
                                                                    <SelectItem value="RETURNED" className="text-xs">
                                                                        {STATUS_MAP.RETURNED.label}
                                                                    </SelectItem>
                                                                    <SelectItem value="DELIVERED" className="text-xs" title="Từ chối yêu cầu trả hàng">
                                                                        Từ chối trả hàng
                                                                    </SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                        ) : (
                                                            <Badge variant={STATUS_MAP[order.status]?.variant || 'outline'}>
                                                                {STATUS_MAP[order.status]?.label || order.status}
                                                            </Badge>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Confirmation Dialog */}
            <Dialog open={!!pending} onOpenChange={(open) => !open && handleCancel()}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-amber-500" />
                            Xác nhận cập nhật trạng thái
                        </DialogTitle>
                        <DialogDescription asChild>
                            <div className="space-y-3 pt-1">
                                <p>
                                    Bạn có chắc muốn thay đổi trạng thái đơn hàng{' '}
                                    <span className="font-mono font-semibold text-foreground">
                                        #{pending?.orderCode}
                                    </span>{' '}
                                    của khách{' '}
                                    <span className="font-semibold text-foreground">
                                        {pending?.customerName}
                                    </span>
                                    ?
                                </p>
                                <div className="flex items-center gap-3 rounded-lg border bg-muted/50 px-4 py-3 text-sm">
                                    <Badge variant={STATUS_MAP[pending?.fromStatus ?? '']?.variant || 'outline'}>
                                        {STATUS_MAP[pending?.fromStatus ?? '']?.label ?? pending?.fromStatus}
                                    </Badge>
                                    <span className="text-muted-foreground">→</span>
                                    <Badge variant={STATUS_MAP[pending?.toStatus ?? '']?.variant || 'outline'}>
                                        {STATUS_MAP[pending?.toStatus ?? '']?.label ?? pending?.toStatus}
                                    </Badge>
                                </div>
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={handleCancel} disabled={updatingStatus}>
                            Hủy
                        </Button>
                        <Button onClick={handleConfirm} disabled={updatingStatus}>
                            {updatingStatus ? 'Đang cập nhật...' : 'Xác nhận'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}