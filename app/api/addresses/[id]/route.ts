import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { getCurrentUser } from '@/utils/auth';
import { successResponse, errorResponse, ErrorResponses } from '@/utils/response';
import { z } from 'zod';

const addressSchema = z.object({
    fullName: z.string().min(2, 'Họ tên phải có ít nhất 2 ký tự').optional(),
    phone: z.string().min(10, 'Số điện thoại không hợp lệ').optional(),
    address: z.string().min(10, 'Địa chỉ phải có ít nhất 10 ký tự').optional(),
    city: z.string().min(2, 'Vui lòng nhập tỉnh/thành phố').optional(),
    district: z.string().min(2, 'Vui lòng nhập quận/huyện').optional(),
    isDefault: z.boolean().optional(),
});

// GET /api/addresses/[id] - Lấy chi tiết địa chỉ
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const addressId = (await params).id;

        const address = await prisma.deliveryAddress.findFirst({
            where: {
                id: addressId,
                userId: user.id,
            },
        });

        if (!address) {
            return errorResponse('Không tìm thấy địa chỉ', 404);
        }

        return successResponse(address);
    } catch (error) {
        console.error('GET /api/addresses/[id] error:', error);
        return errorResponse('Không thể lấy thông tin địa chỉ');
    }
}

// PUT /api/addresses/[id] - Cập nhật địa chỉ
export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }


        const addressId = (await params).id;

        // Kiểm tra địa chỉ có thuộc về user không
        const existingAddress = await prisma.deliveryAddress.findFirst({
            where: {
                id: addressId,
                userId: user.id,
            },
        });

        if (!existingAddress) {
            return errorResponse('Không tìm thấy địa chỉ', 404);
        }

        const body = await request.json();
        const validatedData = addressSchema.parse(body);

        // Nếu địa chỉ được đánh dấu là mặc định, bỏ mặc định của các địa chỉ khác
        if (validatedData.isDefault) {
            await prisma.deliveryAddress.updateMany({
                where: {
                    userId: user.id,
                    isDefault: true,
                    id: {
                        not: addressId,
                    },
                },
                data: {
                    isDefault: false,
                },
            });
        }

        const updatedAddress = await prisma.deliveryAddress.update({
            where: {
                id: addressId,
            },
            data: validatedData,
        });

        return successResponse(updatedAddress);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return errorResponse(error.issues[0].message, 400);
        }

        return errorResponse('Không thể cập nhật địa chỉ');
    }
}

// DELETE /api/addresses/[id] - Xóa địa chỉ
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const user = await getCurrentUser(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const addressId = (await params).id;
        // Kiểm tra địa chỉ có thuộc về user không
        const existingAddress = await prisma.deliveryAddress.findFirst({
            where: {
                id: addressId,
                userId: user.id,
            },
        });

        if (!existingAddress) {
            return errorResponse('Không tìm thấy địa chỉ', 404);
        }

        await prisma.deliveryAddress.delete({
            where: {
                id: addressId,
            },
        });

        // Nếu xóa địa chỉ mặc định, đặt địa chỉ đầu tiên làm mặc định
        if (existingAddress.isDefault) {
            const firstAddress = await prisma.deliveryAddress.findFirst({
                where: {
                    userId: user.id,
                },
                orderBy: {
                    createdAt: 'asc',
                },
            });

            if (firstAddress) {
                await prisma.deliveryAddress.update({
                    where: {
                        id: firstAddress.id,
                    },
                    data: {
                        isDefault: true,
                    },
                });
            }
        }

        return successResponse(null);
    } catch (error) {
        console.error('DELETE /api/addresses/[id] error:', error);
        return errorResponse('Không thể xóa địa chỉ');
    }
}
