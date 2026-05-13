import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAuth } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * PUT /api/messages/[id]/read
 * Đánh dấu tin nhắn đã đọc
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await requireAuth(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const { id } = await params;

        // Kiểm tra message tồn tại
        const message = await prisma.message.findUnique({
            where: { id },
        });

        if (!message) {
            return ErrorResponses.notFound('Message');
        }

        // Chỉ receiver mới có thể đánh dấu đã đọc
        if (message.receiverId !== user.id) {
            return ErrorResponses.forbidden();
        }

        // Cập nhật isRead và readAt
        const updatedMessage = await prisma.message.update({
            where: { id },
            data: { 
                isRead: true,
                readAt: new Date(),
            },
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                    },
                },
            },
        });

        return successResponse(updatedMessage);
    } catch (error) {
        console.error('Mark message as read error:', error);
        return ErrorResponses.internalError();
    }
}
