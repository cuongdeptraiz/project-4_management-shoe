import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAdmin } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';
import { updateProductSchema } from '@/utils/validations';

/**
 * PUT /api/admin/products/[id]
 * Cập nhật product (ADMIN only)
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
        const validation = updateProductSchema.safeParse(body);
        if (!validation.success) {
            return ErrorResponses.validationError(validation.error.issues[0].message);
        }

        // Kiểm tra product tồn tại
        const product = await prisma.product.findUnique({
            where: { id },
        });

        if (!product) {
            return ErrorResponses.notFound('Product');
        }

        // Nếu có categoryId mới, kiểm tra category tồn tại
        if (validation.data.categoryId) {
            const category = await prisma.category.findUnique({
                where: { id: validation.data.categoryId },
            });

            if (!category) {
                return ErrorResponses.notFound('Category');
            }
        }

        // Chuẩn bị data để update
        const updateData: any = { ...validation.data };
        if (validation.data.images) {
            updateData.images = JSON.stringify(validation.data.images);
        }

        // Cập nhật product
        const updatedProduct = await prisma.product.update({
            where: { id },
            data: updateData,
            include: {
                category: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
                variants: true,
            },
        });

        return successResponse({
            ...updatedProduct,
            images: JSON.parse(updatedProduct.images),
        });
    } catch (error) {
        console.error('Update product error:', error);
        return ErrorResponses.internalError();
    }
}

/**
 * DELETE /api/admin/products/[id]
 * Xóa product (ADMIN only)
 * Cascade delete sẽ xóa luôn variants
 */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const { id } = await params;

        // Kiểm tra product tồn tại
        const product = await prisma.product.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { variants: true },
                },
            },
        });

        if (!product) {
            return ErrorResponses.notFound('Product');
        }

        // Xóa product (cascade sẽ xóa variants liên quan)
        await prisma.product.delete({
            where: { id },
        });

        return successResponse({
            message: `Đã xóa product và ${product._count.variants} variants liên quan`,
        });
    } catch (error) {
        console.error('Delete product error:', error);
        return ErrorResponses.internalError();
    }
}
