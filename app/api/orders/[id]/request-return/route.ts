import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAuth } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * PUT /api/orders/[id]/request-return
 * Yêu cầu trả hàng (User only) - chuyển từ DELIVERED -> RETURN_REQUESTED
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

        // Chỉ cho phép user yêu cầu trả hàng của mình
        if (order.userId !== user.id) {
            return ErrorResponses.forbidden();
        }

        // Chỉ cho phép yêu cầu trả hàng khi đơn hàng đã giao (DELIVERED)
        if (order.status !== 'DELIVERED') {
            return ErrorResponses.badRequest('Chỉ có thể yêu cầu trả hàng khi đơn hàng đã được giao');
        }

        // Kiểm tra thời gian giao hàng (ví dụ: chỉ cho phép trả hàng trong vòng 7 ngày)
        const daysSinceDelivery = Math.floor(
            (Date.now() - order.updatedAt.getTime()) / (1000 * 60 * 60 * 24)
        );
        
        if (daysSinceDelivery > 7) {
            return ErrorResponses.badRequest('Đã quá thời hạn trả hàng (7 ngày kể từ khi nhận)');
        }

        // Cập nhật status sang RETURN_REQUESTED
        const updatedOrder = await prisma.order.update({
            where: { id },
            data: { status: 'RETURN_REQUESTED' },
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
        console.error('Request return error:', error);
        return ErrorResponses.internalError();
    }
}
