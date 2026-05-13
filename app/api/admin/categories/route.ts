import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { requireAdmin } from "@/utils/auth";
import { successResponse, errorResponse, ErrorResponses } from "@/utils/response";
import { createCategorySchema } from "@/utils/validations";

/**
 * POST /api/admin/categories
 * Tạo category mới (ADMIN only)
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin(request);
    if (!user) {
      return ErrorResponses.forbidden();
    }

    const body = await request.json();

    // Validate input
    const validation = createCategorySchema.safeParse(body);
    if (!validation.success) {
      return ErrorResponses.validationError(validation.error.issues[0].message);
    }

    const { name, slug, description } = validation.data;

    // Kiểm tra slug đã tồn tại
    const existingCategory = await prisma.category.findUnique({
      where: { slug },
    });

    if (existingCategory) {
      return errorResponse("Slug đã được sử dụng", 400);
    }

    // Tạo category mới
    const category = await prisma.category.create({
      data: {
        name,
        slug,
        description,
      },
    });

    return successResponse(category, 201);
  } catch (error) {
    console.error("Create category error:", error);
    return ErrorResponses.internalError();
  }
}

/**
 * GET /api/admin/categories
 * Lấy danh sách tất cả categories với statistics (ADMIN only)
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireAdmin(request);
    if (!user) {
      return ErrorResponses.forbidden();
    }

    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return successResponse(categories);
  } catch (error) {
    console.error("Get categories error:", error);
    return ErrorResponses.internalError();
  }
}
