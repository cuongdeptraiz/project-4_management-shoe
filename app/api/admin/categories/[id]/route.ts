import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAdmin } from '@/utils/auth';
import { successResponse, errorResponse, ErrorResponses } from '@/utils/response';
import { updateCategorySchema } from '@/utils/validations';

/**
 * PUT /api/admin/categories/[id]
 * Cập nhật category (ADMIN only)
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
        const validation = updateCategorySchema.safeParse(body);
        if (!validation.success) {
            return ErrorResponses.validationError(validation.error.issues[0].message);
        }

        // Kiểm tra category tồn tại
        const category = await prisma.category.findUnique({
            where: { id },
        });

        if (!category) {
            return ErrorResponses.notFound('Category');
        }

        // Nếu update slug, kiểm tra slug mới có bị trùng không
        if (validation.data.slug && validation.data.slug !== category.slug) {
            const existingCategory = await prisma.category.findUnique({
                where: { slug: validation.data.slug },
            });

            if (existingCategory) {
                return errorResponse('Slug đã được sử dụng', 400);
            }
        }

        // Cập nhật category
        const updatedCategory = await prisma.category.update({
            where: { id },
            data: validation.data,
        });

        return successResponse(updatedCategory);
    } catch (error) {
        console.error('Update category error:', error);
        return ErrorResponses.internalError();
    }
}

/**
 * DELETE /api/admin/categories/[id]
 * Xóa category (ADMIN only)
 * Cascade delete sẽ xóa luôn products và variants
 */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const { id } = await params;

        // Kiểm tra category tồn tại
        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { products: true },
                },
            },
        });

        if (!category) {
            return ErrorResponses.notFound('Category');
        }

        // Xóa category (cascade sẽ xóa products và variants liên quan)
        await prisma.category.delete({
            where: { id },
        });

        return successResponse({
            message: `Đã xóa category và ${category._count.products} sản phẩm liên quan`,
        });
    } catch (error) {
        console.error('Delete category error:', error);
        return ErrorResponses.internalError();
    }
}
