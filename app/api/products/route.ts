import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { successResponse, ErrorResponses } from "@/utils/response";

/**
 * GET /api/products
 * Lấy danh sách products với pagination & filtering (PUBLIC)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const search = searchParams.get("search");

    // Build where clause
    const where: any = {};
    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (search) {
      where.name = {
        contains: search,
      };
    }

    // Lấy total count
    const total = await prisma.product.count({ where });

    // Lấy products với pagination
    const products = await prisma.product.findMany({
      where,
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
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    // Parse images JSON string
    const productsWithParsedImages = products.map((p) => ({
      ...p,
      images: JSON.parse(p.images),
    }));

    return successResponse({
      products: productsWithParsedImages,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get products error:", error);
    return ErrorResponses.internalError();
  }
}
