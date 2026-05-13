import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * GET /api/categories/[id]
 * Lấy chi tiết category với products (PUBLIC)
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;

        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                products: {
                    include: {
                        variants: {
                            select: {
                                id: true,
                                size: true,
                                color: true,
                                price: true,
                                stock: true,
                            },
                        },
                    },
                },
            },
        });

        if (!category) {
            return ErrorResponses.notFound('Category');
        }

        return successResponse(category);
    } catch (error) {
        console.error('Get category detail error:', error);
        return ErrorResponses.internalError();
    }
}
