import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { successResponse, ErrorResponses } from "@/utils/response";

/**
 * GET /api/categories
 * Lấy danh sách categories (PUBLIC)
 */
export async function GET(request: NextRequest) {
  try {
    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        _count: {
          select: { products: true },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return successResponse(categories);
  } catch (error) {
    console.error("Get categories error:", error);
    return ErrorResponses.internalError();
  }
}
