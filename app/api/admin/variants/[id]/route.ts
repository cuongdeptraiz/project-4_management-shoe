import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAdmin } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';
import { updateVariantSchema } from '@/utils/validations';

/**
 * PUT /api/admin/variants/[id]
 * Cập nhật variant (ADMIN only)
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
        const validation = updateVariantSchema.safeParse(body);
        if (!validation.success) {
            return ErrorResponses.validationError(validation.error.issues[0].message);
        }

        // Kiểm tra variant tồn tại
        const variant = await prisma.productVariant.findUnique({
            where: { id },
        });

        if (!variant) {
            return ErrorResponses.notFound('Variant');
        }

        // Cập nhật variant
        const updatedVariant = await prisma.productVariant.update({
            where: { id },
            data: validation.data,
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                    },
                },
            },
        });

        return successResponse(updatedVariant);
    } catch (error) {
        console.error('Update variant error:', error);
        return ErrorResponses.internalError();
    }
}

/**
 * DELETE /api/admin/variants/[id]
 * Xóa variant (ADMIN only)
 */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const { id } = await params;

        // Kiểm tra variant tồn tại
        const variant = await prisma.productVariant.findUnique({
            where: { id },
        });

        if (!variant) {
            return ErrorResponses.notFound('Variant');
        }

        // Xóa variant
        await prisma.productVariant.delete({
            where: { id },
        });

        return successResponse({
            message: 'Đã xóa variant thành công',
        });
    } catch (error) {
        console.error('Delete variant error:', error);
        return ErrorResponses.internalError();
    }
}
