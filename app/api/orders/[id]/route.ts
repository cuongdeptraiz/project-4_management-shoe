import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAuth } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * GET /api/orders/[id]
 * Lấy chi tiết đơn hàng
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await requireAuth(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const { id } = await params;

        const order = await prisma.order.findUnique({
            where: { id },
            include: {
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
            },
        });

        if (!order) {
            return ErrorResponses.notFound('Order');
        }

        // Chỉ cho phép user xem đơn hàng của mình (trừ ADMIN)
        if (order.userId !== user.id && user.role !== 'ADMIN') {
            return ErrorResponses.forbidden();
        }

        // Parse images JSON
        const orderWithParsedImages = {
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
        };

        return successResponse(orderWithParsedImages);
    } catch (error) {
        console.error('Get order detail error:', error);
        return ErrorResponses.internalError();
    }
}
