'use client';

import { useState, useMemo } from 'react';
import { AdminLayout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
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
import { useAdminUsers, useUpdateUserRole, useDeleteUser } from '@/hooks';
import { User } from '@/types';
import { 
    Users, Trash2, ChevronLeft, ChevronRight, UserCog, ShoppingBag, Crown,
    Search, Calendar, Wallet, MapPin, TrendingUp, Filter
} from 'lucide-react';

type AdminUser = User & {
    totalSpending?: number;
    completedOrders?: number;
    lastOrderDate?: string;
    _count?: {
        orders?: number;
        addresses?: number;
    };
};

export default function UsersPage() {
    const [page, setPage] = useState(1);
    const [pageSize] = useState(10);
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState<'ALL' | 'USER' | 'ADMIN'>('ALL');

    const { data: usersResponse, isLoading } = useAdminUsers();
    const updateUserRole = useUpdateUserRole();
    const deleteUser = useDeleteUser();

    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

    const allUsers = (usersResponse?.data || []) as AdminUser[];

    // Filter and search users
    const filteredUsers = useMemo(() => {
        return allUsers.filter(user => {
            const matchesSearch = 
                user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                user.id.toLowerCase().includes(searchQuery.toLowerCase());
            
            const matchesRole = roleFilter === 'ALL' || user.role === roleFilter;
            
            return matchesSearch && matchesRole;
        });
    }, [allUsers, searchQuery, roleFilter]);

    // Calculate statistics
    const stats = useMemo(() => {
        const totalUsers = allUsers.length;
        const totalCustomers = allUsers.filter(u => u.role === 'USER').length;
        const totalAdmins = allUsers.filter(u => u.role === 'ADMIN').length;
        const totalRevenue = allUsers.reduce((sum, u) => sum + (u.totalSpending || 0), 0);
        
        return { totalUsers, totalCustomers, totalAdmins, totalRevenue };
    }, [allUsers]);

    // Pagination
    const totalPages = Math.ceil(filteredUsers.length / pageSize);
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const users = filteredUsers.slice(startIndex, endIndex);

    const handleRoleChange = async (userId: string, newRole: 'USER' | 'ADMIN') => {
        await updateUserRole.mutateAsync({ id: userId, role: newRole });
    };

    const handleDeleteUser = async () => {
        if (!deletingUserId) return;
        await deleteUser.mutateAsync(deletingUserId);
        setDeleteConfirmOpen(false);
        setDeletingUserId(null);

        // Nếu xóa user cuối cùng của trang, chuyển về trang trước
        if (users.length === 1 && page > 1) {
            setPage(page - 1);
        }
    };

    const openDeleteConfirm = (userId: string) => {
        setDeletingUserId(userId);
        setDeleteConfirmOpen(true);
    };

    const formatDate = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('vi-VN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
            });
        } catch {
            return dateString;
        }
    };

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold">Quản lý khách hàng</h1>
                        <p className="text-muted-foreground mt-2">Quản lý tài khoản người dùng trong hệ thống</p>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Tổng khách hàng</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
                            <p className="text-xs text-muted-foreground">
                                {stats.totalAdmins} quản trị viên
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Tổng doanh thu</CardTitle>
                            <Wallet className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {new Intl.NumberFormat('vi-VN', {
                                    style: 'currency',
                                    currency: 'VND',
                                }).format(stats.totalRevenue)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Từ tất cả khách hàng
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Đơn hàng</CardTitle>
                            <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {allUsers.reduce((sum, u) => sum + (u._count?.orders || 0), 0)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Tổng số đơn hàng
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Trung bình</CardTitle>
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                {new Intl.NumberFormat('vi-VN', {
                                    style: 'currency',
                                    currency: 'VND',
                                }).format(stats.totalCustomers > 0 ? stats.totalRevenue / stats.totalCustomers : 0)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Giá trị/khách hàng
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Search and Filter */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle>Danh sách người dùng</CardTitle>
                                <CardDescription>
                                    {filteredUsers.length} người dùng
                                    {searchQuery && ` (được lọc từ ${allUsers.length})`}
                                </CardDescription>
                            </div>
                            <div className="flex items-center gap-2">
                                <Select
                                    value={roleFilter}
                                    onValueChange={(value: any) => {
                                        setRoleFilter(value);
                                        setPage(1);
                                    }}
                                >
                                    <SelectTrigger className="w-36">
                                        <Filter className="h-4 w-4 mr-2" />
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="ALL">Tất cả</SelectItem>
                                        <SelectItem value="USER">Khách hàng</SelectItem>
                                        <SelectItem value="ADMIN">Quản trị</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Tìm kiếm theo tên, email hoặc ID..."
                                    value={searchQuery}
                                    onChange={(e) => {
                                        setSearchQuery(e.target.value);
                                        setPage(1);
                                    }}
                                    className="pl-9"
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <div className="space-y-3">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <Skeleton key={i} className="h-20 w-full" />
                                ))}
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Người dùng</TableHead>
                                        <TableHead>Email</TableHead>
                                        <TableHead className="text-center">Quyền</TableHead>
                                        <TableHead className="text-right">Tổng chi</TableHead>
                                        <TableHead className="text-center">Đơn hàng</TableHead>
                                        <TableHead className="text-center">Địa chỉ</TableHead>
                                        <TableHead>Đơn gần nhất</TableHead>
                                        <TableHead className="text-right">Thao tác</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {users.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={8} className="text-center py-8">
                                                <div className="flex flex-col items-center justify-center">
                                                    <Users className="h-12 w-12 text-muted-foreground mb-2" />
                                                    <p className="text-muted-foreground">
                                                        {searchQuery || roleFilter !== 'ALL' 
                                                            ? 'Không tìm thấy người dùng nào'
                                                            : 'Chưa có người dùng nào'
                                                        }
                                                    </p>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        users.map((user) => (
                                            <TableRow key={user.id}>
                                                <TableCell>
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
                                                            {user.role === 'ADMIN' ? (
                                                                <Crown className="h-5 w-5 text-primary" />
                                                            ) : (
                                                                <UserCog className="h-5 w-5 text-primary" />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium">{user.name}</p>
                                                            <p className="text-xs text-muted-foreground">ID: {user.id.substring(0, 8)}...</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <code className="text-xs bg-muted px-2 py-1 rounded">
                                                        {user.email}
                                                    </code>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Select
                                                        value={user.role}
                                                        onValueChange={(value: 'USER' | 'ADMIN') =>
                                                            handleRoleChange(user.id, value)
                                                        }
                                                        disabled={updateUserRole.isPending}
                                                    >
                                                        <SelectTrigger className="w-32">
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="USER">User</SelectItem>
                                                            <SelectItem value="ADMIN">Admin</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex flex-col items-end">
                                                        <span className="font-semibold text-green-600">
                                                            {new Intl.NumberFormat('vi-VN', {
                                                                style: 'currency',
                                                                currency: 'VND',
                                                                notation: 'compact',
                                                            }).format(user.totalSpending || 0)}
                                                        </span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {user.completedOrders || 0} hoàn thành
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="outline" className="gap-1">
                                                        <ShoppingBag className="h-3 w-3" />
                                                        {user._count?.orders || 0}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="secondary" className="gap-1">
                                                        <MapPin className="h-3 w-3" />
                                                        {user._count?.addresses || 0}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>
                                                    {user.lastOrderDate ? (
                                                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                                            <Calendar className="h-3 w-3" />
                                                            {formatDate(user.lastOrderDate)}
                                                        </div>
                                                    ) : (
                                                        <span className="text-xs text-muted-foreground italic">Chưa có</span>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => openDeleteConfirm(user.id)}
                                                        title="Xóa người dùng"
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>

                    {/* Pagination */}
                    {!isLoading && filteredUsers.length > 0 && (
                        <CardFooter className="flex items-center justify-between border-t px-6 py-4">
                            <div className="text-sm text-muted-foreground">
                                Hiển thị <span className="font-medium">{startIndex + 1}</span> đến{' '}
                                <span className="font-medium">{Math.min(endIndex, filteredUsers.length)}</span> trong tổng số{' '}
                                <span className="font-medium">{filteredUsers.length}</span> người dùng
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(page - 1)}
                                    disabled={page === 1}
                                >
                                    <ChevronLeft className="h-4 w-4 mr-1" />
                                    Trước
                                </Button>
                                <div className="flex items-center gap-1">
                                    {(() => {
                                        const maxVisible = 5;
                                        let startPage = Math.max(1, page - Math.floor(maxVisible / 2));
                                        let endPage = Math.min(totalPages, startPage + maxVisible - 1);

                                        if (endPage - startPage < maxVisible - 1) {
                                            startPage = Math.max(1, endPage - maxVisible + 1);
                                        }

                                        const pages = [];
                                        for (let i = startPage; i <= endPage; i++) {
                                            pages.push(i);
                                        }

                                        return pages.map((pageNum) => (
                                            <Button
                                                key={pageNum}
                                                variant={page === pageNum ? 'default' : 'outline'}
                                                size="sm"
                                                onClick={() => setPage(pageNum)}
                                                className="min-w-9"
                                            >
                                                {pageNum}
                                            </Button>
                                        ));
                                    })()}
                                </div>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPage(page + 1)}
                                    disabled={page === totalPages}
                                >
                                    Sau
                                    <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                            </div>
                        </CardFooter>
                    )}
                </Card>
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
                        <AlertDialogDescription>
                            Bạn có chắc chắn muốn xóa người dùng này? Hành động này không thể hoàn tác và sẽ xóa tất cả
                            dữ liệu liên quan (đơn hàng, giỏ hàng, địa chỉ...).
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Hủy</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDeleteUser}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Xóa
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </AdminLayout>
    );
}
