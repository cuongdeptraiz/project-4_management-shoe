import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAuth } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * GET /api/messages/conversation/[userId]
 * Lấy tin nhắn giữa current user và user khác
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
    try {
        const user = await requireAuth(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const { userId: otherUserId } = await params;

        // Kiểm tra user khác tồn tại
        const otherUser = await prisma.user.findUnique({
            where: { id: otherUserId },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        if (!otherUser) {
            return ErrorResponses.notFound('User');
        }

        // Lấy tin nhắn giữa 2 user
        const messages = await prisma.message.findMany({
            where: {
                OR: [
                    { senderId: user.id, receiverId: otherUserId },
                    { senderId: otherUserId, receiverId: user.id },
                ],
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
            orderBy: {
                createdAt: 'asc',
            },
        });

        // Đánh dấu tin nhắn từ otherUser là đã đọc
        await prisma.message.updateMany({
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
            otherUser,
            messages,
        });
    } catch (error) {
        console.error('Get conversation error:', error);
        return ErrorResponses.internalError();
    }
}
