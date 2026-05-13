import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { getCurrentUser } from '@/utils/auth';
import { successResponse, errorResponse, ErrorResponses } from '@/utils/response';
import { z } from 'zod';

const addressSchema = z.object({
    fullName: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự'),
    phone: z.string().min(10, 'Số điện thoại không hợp lệ'),
    address: z.string().min(10, 'Địa chỉ phải có ít nhất 10 ký tự'),
    city: z.string().min(2, 'Vui lòng nhập tỉnh/thành phố'),
    district: z.string().min(2, 'Vui lòng nhập quận/huyện'),
    isDefault: z.boolean().optional(),
});

// GET /api/addresses - Lấy danh sách địa chỉ của user
export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const addresses = await prisma.deliveryAddress.findMany({
            where: {
                userId: user.id,
            },
            orderBy: [
                { isDefault: 'desc' },
                { createdAt: 'desc' },
            ],
        });

        return successResponse(addresses);
    } catch (error) {
        console.error('GET /api/addresses error:', error);
        return errorResponse('Không thể lấy danh sách địa chỉ');
    }
}

// POST /api/addresses - Tạo địa chỉ mới
export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const body = await request.json();
        const validatedData = addressSchema.parse(body);

        // Nếu địa chỉ mới được đánh dấu là mặc định, bỏ mặc định của các địa chỉ khác
        if (validatedData.isDefault) {
            await prisma.deliveryAddress.updateMany({
                where: {
                    userId: user.id,
                    isDefault: true,
                },
                data: {
                    isDefault: false,
                },
            });
        }

        // Nếu đây là địa chỉ đầu tiên, tự động đặt làm mặc định
        const addressCount = await prisma.deliveryAddress.count({
            where: {
                userId: user.id,
            },
        });

        const address = await prisma.deliveryAddress.create({
            data: {
                ...validatedData,
                userId: user.id,
                isDefault: validatedData.isDefault ?? addressCount === 0,
            },
        });

        return successResponse(address, 201);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return errorResponse(error.issues[0].message, 400);
        }
        console.error('POST /api/addresses error:', error);
        return errorResponse('Không thể tạo địa chỉ');
    }
}
