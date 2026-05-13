import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAdmin } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * GET /api/admin/orders
 * Lấy tất cả đơn hàng (ADMIN only)
 */
export async function GET(request: NextRequest) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const paymentStatus = searchParams.get('paymentStatus');

        // Build where clause
        const where: any = {};
        if (status) {
            where.status = status;
        }
        if (paymentStatus) {
            where.paymentStatus = paymentStatus;
        }

        const orders = await prisma.order.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        email: true,
                        name: true,
                    },
                },
                items: {
                    include: {
                        variant: {
                            include: {
                                product: {
                                    select: {
                                        id: true,
                                        name: true,
                                        images: true,
                                    },
                                },
                            },
                        },
                    },
                },
                _count: {
                    select: { items: true },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Parse images JSON
        const ordersWithParsedImages = orders.map((order) => ({
            ...order,
            items: order.items.map((item) => ({
                ...item,
                variant: {
                    ...item.variant,
                    product: {
                        ...item.variant.product,
                        images: JSON.parse(item.variant.product.images),
                    },
                },
            })),
        }));

        return successResponse(ordersWithParsedImages);
    } catch (error) {
        console.error('Get admin orders error:', error);
        return ErrorResponses.internalError();
    }
}
