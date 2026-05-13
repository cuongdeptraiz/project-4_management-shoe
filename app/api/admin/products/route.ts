import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAdmin } from '@/utils/auth';
import { successResponse, ErrorResponses } from '@/utils/response';
import { createProductSchema } from '@/utils/validations';

/**
 * POST /api/admin/products
 * Tạo product mới (ADMIN only)
 */
export async function POST(request: NextRequest) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const body = await request.json();

        // Validate input
        const validation = createProductSchema.safeParse(body);
        if (!validation.success) {
            return ErrorResponses.validationError(validation.error.issues[0].message);
        }

        const { name, description, images, categoryId } = validation.data;

        // Kiểm tra category tồn tại
        const category = await prisma.category.findUnique({
            where: { id: categoryId },
        });

        if (!category) {
            return ErrorResponses.notFound('Category');
        }

        // Tạo product mới
        const product = await prisma.product.create({
            data: {
                name,
                description,
                images: JSON.stringify(images),
                categoryId,
            },
            include: {
                category: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
            },
        });

        return successResponse(
            {
                ...product,
                images: JSON.parse(product.images),
            },
            201,
        );
    } catch (error) {
        console.error('Create product error:', error);
        return ErrorResponses.internalError();
    }
}

/**
 * GET /api/admin/products
 * Lấy danh sách products với đầy đủ thông tin (ADMIN only)
 */
export async function GET(request: NextRequest) {
    try {
        const user = await requireAdmin(request);
        if (!user) {
            return ErrorResponses.forbidden();
        }

        const products = await prisma.product.findMany({
            include: {
                category: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
                variants: true,
                _count: {
                    select: { variants: true },
                },
            },
            orderBy: {
                createdAt: 'desc',
            },
        });

        // Parse images JSON string
        const productsWithParsedImages = products.map((p) => ({
            ...p,
            images: JSON.parse(p.images),
        }));

        return successResponse(productsWithParsedImages);
    } catch (error) {
        console.error('Get products error:', error);
        return ErrorResponses.internalError();
    }
}
