import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAuth } from '@/utils/auth';
import { successResponse, errorResponse, ErrorResponses } from '@/utils/response';
import { updateCartItemSchema } from '@/utils/validations';

/**
 * PUT /api/cart/items/[id]
 * Cập nhật số lượng cart item
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await requireAuth(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const { id } = await params;
        const body = await request.json();

        // Validate input
        const validation = updateCartItemSchema.safeParse(body);
        if (!validation.success) {
            return ErrorResponses.validationError(validation.error.issues[0].message);
        }

        const { quantity } = validation.data;

        // Kiểm tra cart item tồn tại và thuộc về user
        const cartItem = await prisma.cartItem.findUnique({
            where: { id },
            include: {
                cart: true,
                variant: true,
            },
        });

        if (!cartItem || cartItem.cart.userId !== user.id) {
            return ErrorResponses.notFound('Cart item');
        }

        // Kiểm tra số lượng tồn kho
        if (cartItem.variant.stock < quantity) {
            return errorResponse(`Chỉ còn ${cartItem.variant.stock} sản phẩm trong kho`, 400);
        }

        // Cập nhật số lượng
        const updatedItem = await prisma.cartItem.update({
            where: { id },
            data: { quantity },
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
        });

        return successResponse({
            ...updatedItem,
            variant: {
                ...updatedItem.variant,
                product: {
                    ...updatedItem.variant.product,
                    images: JSON.parse(updatedItem.variant.product.images),
                },
            },
        });
    } catch (error) {
        console.error('Update cart item error:', error);
        return ErrorResponses.internalError();
    }
}

/**
 * DELETE /api/cart/items/[id]
 * Xóa item khỏi giỏ hàng
 */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await requireAuth(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const { id } = await params;

        // Kiểm tra cart item tồn tại và thuộc về user
        const cartItem = await prisma.cartItem.findUnique({
            where: { id },
            include: {
                cart: true,
            },
        });

        if (!cartItem || cartItem.cart.userId !== user.id) {
            return ErrorResponses.notFound('Cart item');
        }

        // Xóa cart item
        await prisma.cartItem.delete({
            where: { id },
        });

        return successResponse({
            message: 'Đã xóa sản phẩm khỏi giỏ hàng',
        });
    } catch (error) {
        console.error('Delete cart item error:', error);
        return ErrorResponses.internalError();
    }
}
