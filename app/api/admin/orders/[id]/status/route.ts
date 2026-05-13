import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAdmin } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';
import { updateOrderStatusSchema } from '@/utils/validations';

/**
 * PUT /api/admin/orders/[id]/status
 * Cập nhật trạng thái đơn hàng (ADMIN only)
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const { id } = await params;
        const body = await request.json();

        // Validate input
        const validation = updateOrderStatusSchema.safeParse(body);
        if (!validation.success) {
            return ErrorResponses.validationError(validation.error.issues[0].message);
        }

        const { status } = validation.data;

        // Kiểm tra order tồn tại
        const order = await prisma.order.findUnique({
            where: { id },
        });

        if (!order) {
            return ErrorResponses.notFound('Order');
        }

        // Cập nhật status
        const updatedOrder = await prisma.order.update({
            where: { id },
            data: { status },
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
        console.error('Update order status error:', error);
        return ErrorResponses.internalError();
    }
}
