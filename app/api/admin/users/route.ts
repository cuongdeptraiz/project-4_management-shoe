import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAdmin } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * GET /api/admin/users
 * Lấy danh sách users với thông tin chi tiết (ADMIN only)
 */
export async function GET(request: NextRequest) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const users = await prisma.user.findMany({
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
                updatedAt: true,
                _count: {
                    select: {
                        orders: true,
                        carts: true,
                        addresses: true,
                    },
                },
                orders: {
                    select: {
                        totalAmount: true,
                        status: true,
                        createdAt: true,
                    },
                    orderBy: {
                        createdAt: 'desc',
                    },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Calculate total spending for each user
        const usersWithStats = users.map(user => {
            const totalSpending = user.orders.reduce((sum, order) => {
                return sum + Number(order.totalAmount);
            }, 0);
            
            const lastOrderDate = user.orders.length > 0 ? user.orders[0].createdAt : null;
            const completedOrders = user.orders.filter(o => o.status === 'DELIVERED').length;

            return {
                ...user,
                totalSpending,
                lastOrderDate,
                completedOrders,
                orders: undefined, // Remove orders array from response
            };
        });

        return successResponse(usersWithStats);
    } catch (error) {
        console.error('Get users error:', error);
        return ErrorResponses.internalError();
    }
}
