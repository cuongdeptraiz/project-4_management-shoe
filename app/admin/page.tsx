'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AdminLayout } from '@/components/layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Package, ShoppingCart, Users, DollarSign, TrendingUp, TrendingDown, Minus, CheckCircle, RotateCcw } from 'lucide-react';
import {
    AreaChart,
    Area,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as ReTooltip,
    ResponsiveContainer,
    Legend,
} from 'recharts';
import { apiClient } from '@/services';
import { formatCurrency, formatCurrencyFull } from '@/utils/utils';

// ─── Types ────────────────────────────────────────────────────────────────────
type Period = 'day' | 'week' | 'month' | 'year';

interface ChartPoint {
    label: string;
    revenue: number;
    orders: number;
}

interface StatsSummary {
    currentRevenue: number;
    previousRevenue: number;
    revenueChange: number;
    currentOrders: number;
    previousOrders: number;
    orderChange: number;
    totalProducts: number;
    totalCustomers: number;
    allTimeOrders: number;
    allTimeRevenue: number;
    deliveredOrders: number;
    returnedOrders: number;
    deliveredRevenue: number;
}

interface StatsData {
    summary: StatsSummary;
    chartData: ChartPoint[];
    period: Period;
}

interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
}

function TrendBadge({ value }: { value: number }) {
    if (value > 0)
        return (
            <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium">
                <TrendingUp className="h-3 w-3" />+{value}%
            </span>
        );
    if (value < 0)
        return (
            <span className="flex items-center gap-1 text-red-600 text-xs font-medium">
                <TrendingDown className="h-3 w-3" />
                {value}%
            </span>
        );
    return (
        <span className="flex items-center gap-1 text-slate-600 text-xs font-medium">
            <Minus className="h-3 w-3" />
            0%
        </span>
    );
}

const PERIOD_LABELS: Record<Period, string> = {
    day: 'Hôm nay',
    week: 'Tuần này',
    month: 'Tháng này',
    year: 'Năm nay',
};

const PERIOD_COMPARE_LABELS: Record<Period, string> = {
    day: 'so với hôm qua',
    week: 'so với tuần trước',
    month: 'so với tháng trước',
    year: 'so với năm trước',
};

const CHART_RANGE_LABELS: Record<Period, string> = {
    day: '24 giờ hôm nay',
    week: '7 ngày trong tuần',
    month: 'Các ngày trong tháng',
    year: '12 tháng trong năm',
};

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
function CustomTooltip({ active, payload, label }: any) {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-lg border bg-white dark:bg-slate-900 px-3 py-2 text-xs shadow-xl">
            <p className="font-semibold mb-1.5">{label}</p>
            {payload.map((item: any) => (
                <div key={item.dataKey} className="flex justify-between gap-6">
                    <span style={{ color: item.color }}>{item.dataKey === 'revenue' ? 'Doanh thu' : 'Số đơn'}</span>
                    <span className="font-mono font-medium">
                        {item.dataKey === 'revenue' ? formatCurrencyFull(item.value) : item.value.toLocaleString()}
                    </span>
                </div>
            ))}
        </div>
    );
}

// ─── Fetch ────────────────────────────────────────────────────────────────────
async function fetchStats(period: Period): Promise<StatsData> {
    const res = await apiClient.get<ApiResponse<StatsData>>(`/admin/stats?period=${period}`);
    if (!res.success || !res.data) throw new Error(res.error ?? 'Lỗi tải dữ liệu');
    return res.data;
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function AdminDashboardPage() {
    const [period, setPeriod] = useState<Period>('month');

    const { data, isLoading, isError } = useQuery({
        queryKey: ['admin-stats', period],
        queryFn: () => fetchStats(period),
        staleTime: 60_000,
    });

    const summary = data?.summary;
    const chartData = data?.chartData ?? [];

    return (
        <AdminLayout>
            <div className="space-y-6">
                {/* Header + Period Selector */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Dashboard</h1>
                        <p className="text-slate-600 dark:text-slate-400 mt-1">Tổng quan hoạt động cửa hàng</p>
                    </div>

                    <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-lg p-1 border self-start sm:self-auto">
                        {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                                    period === p
                                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                                }`}
                            >
                                {PERIOD_LABELS[p]}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* Doanh thu */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                Doanh thu {PERIOD_LABELS[period].toLowerCase()}
                            </CardTitle>
                            <DollarSign className="h-4 w-4 text-slate-400" />
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <>
                                    <Skeleton className="h-8 w-32 mb-1" />
                                    <Skeleton className="h-4 w-40" />
                                </>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold">
                                        {formatCurrencyFull(summary?.currentRevenue ?? 0)}
                                    </div>
                                    <div className="flex items-center gap-1 mt-1">
                                        <TrendBadge value={summary?.revenueChange ?? 0} />
                                        <span className="text-xs text-slate-500">
                                            {PERIOD_COMPARE_LABELS[period]}
                                        </span>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Đơn hàng */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                Đơn hàng {PERIOD_LABELS[period].toLowerCase()}
                            </CardTitle>
                            <ShoppingCart className="h-4 w-4 text-slate-400" />
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <>
                                    <Skeleton className="h-8 w-20 mb-1" />
                                    <Skeleton className="h-4 w-40" />
                                </>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold">
                                        {(summary?.currentOrders ?? 0).toLocaleString()}
                                    </div>
                                    <div className="flex items-center gap-1 mt-1">
                                        <TrendBadge value={summary?.orderChange ?? 0} />
                                        <span className="text-xs text-slate-500">
                                            {PERIOD_COMPARE_LABELS[period]}
                                        </span>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Đơn đã giao */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                Đơn đã giao {PERIOD_LABELS[period].toLowerCase()}
                            </CardTitle>
                            <CheckCircle className="h-4 w-4 text-emerald-500" />
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <>
                                    <Skeleton className="h-8 w-20 mb-1" />
                                    <Skeleton className="h-4 w-32" />
                                </>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold text-emerald-600">
                                        {(summary?.deliveredOrders ?? 0).toLocaleString()}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        DT: {formatCurrencyFull(summary?.deliveredRevenue ?? 0)}
                                    </p>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Đơn trả lại */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                                Đơn trả lại {PERIOD_LABELS[period].toLowerCase()}
                            </CardTitle>
                            <RotateCcw className="h-4 w-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <>
                                    <Skeleton className="h-8 w-20 mb-1" />
                                    <Skeleton className="h-4 w-32" />
                                </>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold text-amber-600">
                                        {(summary?.returnedOrders ?? 0).toLocaleString()}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        {summary?.deliveredOrders ? 
                                            `${((summary.returnedOrders / summary.deliveredOrders) * 100).toFixed(1)}% tỷ lệ trả hàng` 
                                            : 'Chưa có dữ liệu'}
                                    </p>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Sản phẩm */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Sản phẩm</CardTitle>
                            <Package className="h-4 w-4 text-slate-400" />
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <>
                                    <Skeleton className="h-8 w-20 mb-1" />
                                    <Skeleton className="h-4 w-32" />
                                </>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold">
                                        {(summary?.totalProducts ?? 0).toLocaleString()}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Tổng sản phẩm trong hệ thống</p>
                                </>
                            )}
                        </CardContent>
                    </Card>

                    {/* Khách hàng */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">Khách hàng</CardTitle>
                            <Users className="h-4 w-4 text-slate-400" />
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <>
                                    <Skeleton className="h-8 w-20 mb-1" />
                                    <Skeleton className="h-4 w-32" />
                                </>
                            ) : (
                                <>
                                    <div className="text-2xl font-bold">
                                        {(summary?.totalCustomers ?? 0).toLocaleString()}
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">Tổng khách hàng đã đăng ký</p>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* All-time summary */}
                {!isLoading && summary && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Card className="bg-slate-100 dark:bg-slate-800">
                            <CardContent className="pt-4">
                                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium uppercase tracking-wide">
                                    Tổng doanh thu tích lũy
                                </p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                                    {formatCurrencyFull(summary.allTimeRevenue)}
                                </p>
                            </CardContent>
                        </Card>
                        <Card className="bg-slate-100 dark:bg-slate-800">
                            <CardContent className="pt-4">
                                <p className="text-xs text-slate-600 dark:text-slate-400 font-medium uppercase tracking-wide">
                                    Tổng đơn hàng tích lũy
                                </p>
                                <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                                    {summary.allTimeOrders.toLocaleString()} đơn
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                )}

                {/* Revenue Area Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Biểu đồ doanh thu đã giao — {CHART_RANGE_LABELS[period]}</CardTitle>
                        <p className="text-xs text-slate-500 mt-1">Chỉ tính doanh thu từ đơn hàng đã giao (DELIVERED)</p>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <Skeleton className="h-[300px] w-full" />
                        ) : isError ? (
                            <p className="text-sm text-red-600 text-center py-12">
                                Không tải được dữ liệu. Vui lòng thử lại.
                            </p>
                        ) : (
                            <ResponsiveContainer width="100%" height={300}>
                                <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                                    <defs>
                                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                                    <XAxis
                                        dataKey="label"
                                        tick={{ fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={false}
                                        interval={period === 'day' ? 2 : 0}
                                    />
                                    <YAxis
                                        tickFormatter={formatCurrency}
                                        tick={{ fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={false}
                                        width={60}
                                    />
                                    <ReTooltip content={<CustomTooltip />} />
                                    <Legend formatter={(value) => (value === 'revenue' ? 'Doanh thu' : 'Đơn hàng')} />
                                    <Area
                                        type="monotone"
                                        dataKey="revenue"
                                        name="revenue"
                                        stroke="#3b82f6"
                                        strokeWidth={2}
                                        fill="url(#colorRevenue)"
                                        dot={false}
                                        activeDot={{ r: 4 }}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>

                {/* Orders Bar Chart */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Số lượng đơn hàng đã giao — {CHART_RANGE_LABELS[period]}</CardTitle>
                        <p className="text-xs text-slate-500 mt-1">Chỉ tính các đơn hàng đã giao thành công</p>
                    </CardHeader>
                    <CardContent>
                        {isLoading ? (
                            <Skeleton className="h-[260px] w-full" />
                        ) : isError ? null : (
                            <ResponsiveContainer width="100%" height={260}>
                                <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-700" />
                                    <XAxis
                                        dataKey="label"
                                        tick={{ fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={false}
                                        interval={period === 'day' ? 2 : 0}
                                    />
                                    <YAxis
                                        allowDecimals={false}
                                        tick={{ fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={false}
                                        width={40}
                                    />
                                    <ReTooltip content={<CustomTooltip />} />
                                    <Legend formatter={(value) => (value === 'orders' ? 'Số đơn' : value)} />
                                    <Bar
                                        dataKey="orders"
                                        name="orders"
                                        fill="#3b82f6"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={40}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
