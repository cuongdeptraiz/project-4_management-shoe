import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAuth } from '@/utils/auth';
import { successResponse, errorResponse, ErrorResponses } from '@/utils/response';
import { addToCartSchema } from '@/utils/validations';

/**
 * POST /api/cart/items
 * Thêm item vào giỏ hàng
 */
export async function POST(request: NextRequest) {
    try {
        const user = await requireAuth(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const body = await request.json();

        // Kiểm tra input
        const validation = addToCartSchema.safeParse(body);
        if (!validation.success) {
            return ErrorResponses.validationError(validation.error.issues[0].message);
        }

        const { variantId, quantity } = validation.data;

        // Kiểm tra variant tồn tại
        const variant = await prisma.productVariant.findUnique({
            where: { id: variantId },
        });

        if (!variant) {
            return ErrorResponses.notFound('Variant');
        }

        // Kiểm tra số lượng tồn kho
        if (variant.stock < quantity) {
            return errorResponse(`Chỉ còn ${variant.stock} sản phẩm trong kho`, 400);
        }

        // Tìm hoặc tạo cart
        let cart = await prisma.cart.findUnique({
            where: { userId: user.id },
        });

        if (!cart) {
            cart = await prisma.cart.create({
                data: { userId: user.id },
            });
        }

        // Kiểm tra xem item đã có trong cart chưa
        const existingItem = await prisma.cartItem.findUnique({
            where: {
                cartId_variantId: {
                    cartId: cart.id,
                    variantId,
                },
            },
        });

        if (existingItem) {
            // Cập nhật số lượng nếu đã có
            const newQuantity = existingItem.quantity + quantity;

            if (variant.stock < newQuantity) {
                return errorResponse(`Chỉ còn ${variant.stock} sản phẩm trong kho`, 400);
            }

            const updatedItem = await prisma.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: newQuantity },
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
        }

        // Tạo cart item mới
        const cartItem = await prisma.cartItem.create({
            data: {
                cartId: cart.id,
                variantId,
                quantity,
            },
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

        return successResponse(
            {
                ...cartItem,
                variant: {
                    ...cartItem.variant,
                    product: {
                        ...cartItem.variant.product,
                        images: JSON.parse(cartItem.variant.product.images),
                    },
                },
            },
            201,
        );
    } catch (error) {
        console.error('Add to cart error:', error);
        return ErrorResponses.internalError();
    }
}
