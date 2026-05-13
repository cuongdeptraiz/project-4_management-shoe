import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { requireAuth } from "@/utils/auth";
import { successResponse, ErrorResponses } from "@/utils/response";

/**
 * GET /api/cart
 * Lấy giỏ hàng của user hiện tại
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return ErrorResponses.unauthorized();
    }

    // Tìm hoặc tạo cart cho user
    let cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            variant: {
              include: {
                product: {
                  select: {
                    id: true,
                    name: true,
                    images: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!cart) {
      // Tạo cart mới nếu chưa có
      cart = await prisma.cart.create({
        data: {
          userId: user.id,
        },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: {
                    select: {
                      id: true,
                      name: true,
                      images: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
    }

    // Parse images JSON
    const cartWithParsedImages = {
      ...cart,
      items: cart.items.map((item) => ({
        ...item,
        variant: {
          ...item.variant,
          product: {
            ...item.variant.product,
            images: JSON.parse(item.variant.product.images),
          },
        },
      })),
    };

    // Tính tổng giá
    const totalAmount = cart.items.reduce(
      (sum, item) => sum + Number(item.variant.price) * item.quantity,
      0
    );

    return successResponse({
      ...cartWithParsedImages,
      totalAmount,
      totalItems: cart.items.reduce((sum, item) => sum + item.quantity, 0),
    });
  } catch (error) {
    console.error("Get cart error:", error);
    return ErrorResponses.internalError();
  }
}
