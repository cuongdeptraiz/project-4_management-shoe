import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { requireAdmin } from "@/utils/auth";
import { successResponse, errorResponse, ErrorResponses } from "@/utils/response";
import { createVariantSchema } from "@/utils/validations";

/**
 * POST /api/admin/variants
 * Tạo variant mới cho product (ADMIN only)
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin(request);
    if (!user) {
      return ErrorResponses.forbidden();
    }

    const body = await request.json();

    // Validate input
    const validation = createVariantSchema.safeParse(body);
    if (!validation.success) {
      return ErrorResponses.validationError(validation.error.issues[0].message);
    }

    const { productId, size, color, price, stock } = validation.data;

    // Kiểm tra product tồn tại
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return ErrorResponses.notFound("Product");
    }

    // Kiểm tra variant có bị trùng (product + size + color) không
    const existingVariant = await prisma.productVariant.findFirst({
      where: {
        productId,
        size,
        color,
      },
    });

    if (existingVariant) {
      return errorResponse("Variant với size và màu này đã tồn tại", 400);
    }

    // Tạo variant mới
    const variant = await prisma.productVariant.create({
      data: {
        productId,
        size,
        color,
        price,
        stock,
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return successResponse(variant, 201);
  } catch (error) {
    console.error("Create variant error:", error);
    return ErrorResponses.internalError();
  }
}
