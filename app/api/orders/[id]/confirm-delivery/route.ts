import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAuth } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * PUT /api/orders/[id]/confirm-delivery
 * Xác nhận đã nhận hàng (User only) - chuyển từ SHIPPED -> DELIVERED
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await requireAuth(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const { id } = await params;

        // Kiểm tra order tồn tại và thuộc về user
        const order = await prisma.order.findUnique({
            where: { id },
        });

        if (!order) {
            return ErrorResponses.notFound('Order');
        }

        // Chỉ cho phép user xác nhận đơn hàng của mình
        if (order.userId !== user.id) {
            return ErrorResponses.forbidden();
        }

        // Chỉ cho phép xác nhận khi đơn hàng đang ở trạng thái SHIPPED
        if (order.status !== 'SHIPPED') {
            return ErrorResponses.badRequest('Chỉ có thể xác nhận đơn hàng đang được giao');
        }

        // Cập nhật status sang DELIVERED
        const updatedOrder = await prisma.order.update({
            where: { id },
            data: { status: 'DELIVERED' },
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

        // Parse images JSON
        const orderWithParsedImages = {
            ...updatedOrder,
            items: updatedOrder.items.map((item) => ({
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
        console.error('Confirm delivery error:', error);
        return ErrorResponses.internalError();
    }
}
