import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/utils/prisma';
import { successResponse, errorResponse } from '@/utils/response';

// GET /api/admin/online - Get first available admin for customer chat
export async function GET(request: NextRequest) {
    try {
        const admin = await prisma.user.findFirst({
            where: {
                role: 'ADMIN',
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
            },
        });

        if (!admin) {
            return errorResponse('Không tìm thấy admin', 404);
        }

        return successResponse({
                ...admin,
                isOnline: true,
                lastSeen: new Date().toISOString(),
            });
 
    } catch (error) {
        console.error('Get admin error:', error);
        return errorResponse('Lỗi hệ thống', 500);
    }
}
