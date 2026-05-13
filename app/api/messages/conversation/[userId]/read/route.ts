import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAuth } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * PUT /api/messages/conversation/[userId]/read
 * Đánh dấu tất cả tin nhắn trong cuộc trò chuyện đã đọc
 */
export async function PUT(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    try {
        const user = await requireAuth(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const { userId: otherUserId } = await params;

        // Kiểm tra user khác tồn tại
        const otherUser = await prisma.user.findUnique({
            where: { id: otherUserId },
        });

        if (!otherUser) {
            return ErrorResponses.notFound('User');
        }

        // Đánh dấu tất cả tin nhắn từ otherUser là đã đọc
        const result = await prisma.message.updateMany({
            where: {
                senderId: otherUserId,
                receiverId: user.id,
                isRead: false,
            },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });

        return successResponse({
            message: 'Đã đánh dấu tất cả tin nhắn đã đọc',
            count: result.count,
        });
    } catch (error) {
        console.error('Mark conversation as read error:', error);
        return ErrorResponses.internalError();
    }
}
