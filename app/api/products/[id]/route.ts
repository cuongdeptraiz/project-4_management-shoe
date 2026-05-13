import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { successResponse, ErrorResponses } from '@/utils/response';

/**
 * GET /api/products/[id]
 * Lấy chi tiết product với variants (PUBLIC)
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;

        const product = await prisma.product.findUnique({
            where: { id },
            include: {
                category: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                    },
                },
                variants: {
                    select: {
                        id: true,
                        size: true,
                        color: true,
                        price: true,
                        stock: true,
                    },
                    orderBy: [{ size: 'asc' }, { color: 'asc' }],
                },
            },
        });

        if (!product) {
            return ErrorResponses.notFound('Product');
        }

        return successResponse({
            ...product,
            images: JSON.parse(product.images),
        });
    } catch (error) {
        console.error('Get product detail error:', error);
        return ErrorResponses.internalError();
    }
}
