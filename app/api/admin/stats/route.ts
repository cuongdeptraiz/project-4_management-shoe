import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAdmin } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * GET /api/admin/stats?period=day|week|month|year
 * Lấy thống kê doanh thu (ADMIN only)
 */
export async function GET(request: NextRequest) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const { searchParams } = new URL(request.url);
        const period = searchParams.get('period') || 'month'; // day | week | month | year

        const now = new Date();

        // ─── Xác định khoảng thời gian hiện tại và kỳ trước ───────────────────
        let currentStart: Date;
        let currentEnd: Date = now;
        let previousStart: Date;
        let previousEnd: Date;

        switch (period) {
            case 'day':
                // Hôm nay vs hôm qua
                currentStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                previousStart = new Date(currentStart);
                previousStart.setDate(previousStart.getDate() - 1);
                previousEnd = new Date(currentStart);
                break;
            case 'week':
                // Tuần này vs tuần trước (bắt đầu từ thứ Hai)
                const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1;
                currentStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
                previousStart = new Date(currentStart);
                previousStart.setDate(previousStart.getDate() - 7);
                previousEnd = new Date(currentStart);
                break;
            case 'year':
                // Năm này vs năm trước
                currentStart = new Date(now.getFullYear(), 0, 1);
                previousStart = new Date(now.getFullYear() - 1, 0, 1);
                previousEnd = new Date(now.getFullYear(), 0, 1);
                break;
            case 'month':
            default:
                // Tháng này vs tháng trước
                currentStart = new Date(now.getFullYear(), now.getMonth(), 1);
                previousStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                previousEnd = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
        }

        // ─── Truy vấn thống kê tổng quan ──────────────────────────────────────
        const [
            currentOrders,
            previousOrders,
            totalProducts,
            totalCustomers,
            deliveredOrders,
            returnedOrders,
        ] = await Promise.all([
            prisma.order.findMany({
                where: {
                    createdAt: { gte: currentStart, lte: currentEnd },
                    status: { not: 'CANCELLED' },
                },
                select: { totalAmount: true, status: true },
            }),
            prisma.order.findMany({
                where: {
                    createdAt: { gte: previousStart, lt: previousEnd },
                    status: { not: 'CANCELLED' },
                },
                select: { totalAmount: true },
            }),
            prisma.product.count(),
            prisma.user.count({ where: { role: 'USER' } }),
            prisma.order.count({
                where: {
                    createdAt: { gte: currentStart, lte: currentEnd },
                    status: 'DELIVERED',
                },
            }),
            prisma.order.count({
                where: {
                    createdAt: { gte: currentStart, lte: currentEnd },
                    status: 'RETURNED',
                },
            }),
        ]);

        // Tính doanh thu từ đơn hàng đã giao (DELIVERED)
        const deliveredRevenue = currentOrders
            .filter(o => o.status === 'DELIVERED')
            .reduce((sum, o) => sum + Number(o.totalAmount), 0);

        const currentRevenue = currentOrders.reduce(
            (sum, o) => sum + Number(o.totalAmount),
            0
        );
        const previousRevenue = previousOrders.reduce(
            (sum, o) => sum + Number(o.totalAmount),
            0
        );

        const revenueChange =
            previousRevenue === 0
                ? 100
                : ((currentRevenue - previousRevenue) / previousRevenue) * 100;

        const orderChange =
            previousOrders.length === 0
                ? 100
                : ((currentOrders.length - previousOrders.length) / previousOrders.length) * 100;

        // ─── Truy vấn dữ liệu biểu đồ theo period ────────────────────────────
        // Chỉ lấy đơn hàng đã giao (DELIVERED) để tính doanh thu thực tế
        let chartData: { label: string; revenue: number; orders: number }[] = [];

        if (period === 'day') {
            // 24 giờ của ngày hôm nay (0h - 23h)
            const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
            const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

            const orders = await prisma.order.findMany({
                where: {
                    createdAt: { gte: todayStart, lte: todayEnd },
                    status: 'DELIVERED',
                },
                select: { totalAmount: true, createdAt: true },
                orderBy: { createdAt: 'asc' },
            });

            // Tạo map 24 giờ
            const hourMap = new Map<string, { revenue: number; orders: number }>();
            for (let h = 0; h < 24; h++) {
                hourMap.set(`${h.toString().padStart(2, '0')}h`, { revenue: 0, orders: 0 });
            }

            orders.forEach((o) => {
                const hour = new Date(o.createdAt).getHours();
                const key = `${hour.toString().padStart(2, '0')}h`;
                if (hourMap.has(key)) {
                    const entry = hourMap.get(key)!;
                    entry.revenue += Number(o.totalAmount);
                    entry.orders++;
                }
            });

            chartData = Array.from(hourMap.entries()).map(([label, v]) => ({
                label,
                ...v,
            }));
        } else if (period === 'week') {
            // 7 ngày trong tuần hiện tại (Thứ 2 → Chủ nhật)
            const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1;
            const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek, 0, 0, 0);
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekEnd.getDate() + 7);

            const orders = await prisma.order.findMany({
                where: {
                    createdAt: { gte: weekStart, lt: weekEnd },
                    status: 'DELIVERED',
                },
                select: { totalAmount: true, createdAt: true },
                orderBy: { createdAt: 'asc' },
            });

            const DAY_NAMES = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
            const weekMap = new Map<string, { revenue: number; orders: number; date: Date }>();
            for (let i = 0; i < 7; i++) {
                const d = new Date(weekStart);
                d.setDate(d.getDate() + i);
                const key = `${DAY_NAMES[i]} ${d.getDate()}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
                weekMap.set(key, { revenue: 0, orders: 0, date: d });
            }

            orders.forEach((o) => {
                const oDate = new Date(o.createdAt);
                for (const [key, v] of weekMap.entries()) {
                    const nextDay = new Date(v.date);
                    nextDay.setDate(nextDay.getDate() + 1);
                    if (oDate >= v.date && oDate < nextDay) {
                        v.revenue += Number(o.totalAmount);
                        v.orders++;
                        break;
                    }
                }
            });

            chartData = Array.from(weekMap.entries()).map(([label, v]) => ({
                label,
                revenue: v.revenue,
                orders: v.orders,
            }));
        } else if (period === 'month') {
            // 30 ngày của tháng hiện tại (hoặc đủ số ngày trong tháng)
            const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0);
            const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
            const daysInMonth = monthEnd.getDate();

            const orders = await prisma.order.findMany({
                where: {
                    createdAt: { gte: monthStart, lte: monthEnd },
                    status: 'DELIVERED',
                },
                select: { totalAmount: true, createdAt: true },
                orderBy: { createdAt: 'asc' },
            });

            const dayMap = new Map<string, { revenue: number; orders: number }>();
            for (let d = 1; d <= daysInMonth; d++) {
                dayMap.set(`${d.toString().padStart(2, '0')}`, { revenue: 0, orders: 0 });
            }

            orders.forEach((o) => {
                const day = new Date(o.createdAt).getDate().toString().padStart(2, '0');
                if (dayMap.has(day)) {
                    const entry = dayMap.get(day)!;
                    entry.revenue += Number(o.totalAmount);
                    entry.orders++;
                }
            });

            chartData = Array.from(dayMap.entries()).map(([label, v]) => ({
                label,
                ...v,
            }));
        } else if (period === 'year') {
            // 12 tháng của năm hiện tại
            const yearStart = new Date(now.getFullYear(), 0, 1, 0, 0, 0);
            const yearEnd = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);

            const orders = await prisma.order.findMany({
                where: {
                    createdAt: { gte: yearStart, lte: yearEnd },
                    status: 'DELIVERED',
                },
                select: { totalAmount: true, createdAt: true },
                orderBy: { createdAt: 'asc' },
            });

            const MONTH_NAMES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
            const monthMap = new Map<string, { revenue: number; orders: number }>();
            for (let m = 0; m < 12; m++) {
                monthMap.set(MONTH_NAMES[m], { revenue: 0, orders: 0 });
            }

            orders.forEach((o) => {
                const month = MONTH_NAMES[new Date(o.createdAt).getMonth()];
                if (monthMap.has(month)) {
                    const entry = monthMap.get(month)!;
                    entry.revenue += Number(o.totalAmount);
                    entry.orders++;
                }
            });

            chartData = Array.from(monthMap.entries()).map(([label, v]) => ({
                label,
                ...v,
            }));
        }

        // ─── Tổng số orders và tổng doanh thu toàn thời gian ──────────────────
        const [allTimeOrderCount, allTimeRevenue] = await Promise.all([
            prisma.order.count({ where: { status: { not: 'CANCELLED' } } }),
            prisma.order.aggregate({
                where: { status: { not: 'CANCELLED' } },
                _sum: { totalAmount: true },
            }),
        ]);

        return successResponse({
            summary: {
                currentRevenue,
                previousRevenue,
                revenueChange: Math.round(revenueChange * 10) / 10,
                currentOrders: currentOrders.length,
                previousOrders: previousOrders.length,
                orderChange: Math.round(orderChange * 10) / 10,
                totalProducts,
                totalCustomers,
                allTimeOrders: allTimeOrderCount,
                allTimeRevenue: Number(allTimeRevenue._sum.totalAmount ?? 0),
                deliveredOrders, // Số đơn hàng đã giao trong kỳ
                returnedOrders, // Số đơn hàng trả lại trong kỳ
                deliveredRevenue, // Doanh thu từ đơn đã giao trong kỳ
            },
            chartData,
            period,
        });
    } catch (error) {
        console.error('Stats API error:', error);
        return ErrorResponses.internalError();
    }
}
