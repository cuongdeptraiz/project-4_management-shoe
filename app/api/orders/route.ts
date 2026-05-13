import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { requireAuth } from "@/utils/auth";
import { successResponse, errorResponse, ErrorResponses } from "@/utils/response";
import { createOrderSchema } from "@/utils/validations";

/**
 * POST /api/orders
 * Tạo đơn hàng từ giỏ hàng
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return ErrorResponses.unauthorized();
    }

    const body = await request.json();

    // Validate input
    const validation = createOrderSchema.safeParse(body);
    if (!validation.success) {
      return ErrorResponses.validationError(validation.error.issues[0].message);
    }

    const { address, paymentMethod = 'COD', note } = validation.data;

    // Lấy giỏ hàng của user
    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            variant: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      return errorResponse("Giỏ hàng trống", 400);
    }

    // Kiểm tra tồn kho cho tất cả items
    for (const item of cart.items) {
      if (item.variant.stock < item.quantity) {
        return errorResponse(
          `Sản phẩm ${item.variant.size} - ${item.variant.color} chỉ còn ${item.variant.stock} trong kho`,
          400
        );
      }
    }

    // Tính tổng tiền
    const totalAmount = cart.items.reduce(
      (sum, item) => sum + Number(item.variant.price) * item.quantity,
      0
    );

    // Transaction: Tạo order, order items, và xử lý stock/cart dựa trên paymentMethod
    const order = await prisma.$transaction(async (tx) => {
      // Tạo order
      const newOrder = await tx.order.create({
        data: {
          userId: user.id,
          totalAmount,
          address,
          status: "PENDING",
          paymentStatus: "PENDING",
        },
      });

      // Tạo order items
      for (const item of cart.items) {
        await tx.orderItem.create({
          data: {
            orderId: newOrder.id,
            variantId: item.variantId,
            quantity: item.quantity,
            price: item.variant.price,
          },
        });
      }

      // Chỉ trừ stock và xóa cart nếu thanh toán COD
      // Với VNPay, sẽ trừ stock và xóa cart khi callback thành công
      if (paymentMethod === 'COD') {
        // Trừ stock
        for (const item of cart.items) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: {
              stock: {
                decrement: item.quantity,
              },
            },
          });
        }

        // Xóa cart items
        await tx.cartItem.deleteMany({
          where: { cartId: cart.id },
        });
      }

      // Lấy order với đầy đủ thông tin
      return tx.order.findUnique({
        where: { id: newOrder.id },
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
    });

    // Parse images JSON
    const orderWithParsedImages = {
      ...order,
      items: order!.items.map((item) => ({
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

    return successResponse(orderWithParsedImages, 201);
  } catch (error) {
    console.error("Create order error:", error);
    return ErrorResponses.internalError();
  }
}

/**
 * GET /api/orders
 * Lấy danh sách đơn hàng của user
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return ErrorResponses.unauthorized();
    }

    const orders = await prisma.order.findMany({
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
        _count: {
          select: { items: true },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Parse images JSON
    const ordersWithParsedImages = orders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({
        ...item,
        variant: {
          ...item.variant,
          product: {
            ...item.variant.product,
            images: JSON.parse(item.variant.product.images),
          },
        },
      })),
    }));

    return successResponse(ordersWithParsedImages);
  } catch (error) {
    console.error("Get orders error:", error);
    return ErrorResponses.internalError();
  }
}
