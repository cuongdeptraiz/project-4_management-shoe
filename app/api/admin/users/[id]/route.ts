import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAdmin } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

interface RouteParams {
    params: Promise<{
        id: string;
    }>;
}

/**
 * PUT /api/admin/users/[id]
 * Cập nhật role user (ADMIN only)
 */
export async function PUT(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const { id } = await params;
        const body = await request.json();
        const { role } = body;

        if (!role || !['USER', 'ADMIN'].includes(role)) {
            return ErrorResponses.validationError('Role không hợp lệ. Chỉ chấp nhận USER hoặc ADMIN');
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: { role },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return successResponse(updatedUser);
    } catch (error) {
        console.error('Update user role error:', error);
        return ErrorResponses.internalError();
    }
}

/**
 * DELETE /api/admin/users/[id]
 * Xóa user (ADMIN only)
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const { id } = await params;

        // Không cho phép xóa chính mình
        if (user.id === id) {
            return ErrorResponses.validationError('Không thể xóa tài khoản của chính bạn');
        }

        await prisma.user.delete({
            where: { id },
        });

        return successResponse({ message: 'Xóa user thành công' });
    } catch (error) {
        console.error('Delete user error:', error);
        return ErrorResponses.internalError();
    }
}
