import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { requireAdmin } from "@/utils/auth";
import { errorResponse, successResponse, ErrorResponses } from "@/utils/response";
import { refundVNPayTransaction } from "@/utils/vnpay";
import { z } from "zod";

const refundSchema = z.object({
  orderId: z.string().min(1, "orderId là bắt buộc"),
  amount: z.number().positive("amount phải lớn hơn 0"),
  transDate: z
    .string()
    .min(14, "transDate phải có định dạng YYYYMMDDHHmmss")
    .max(14),
  transactionNo: z.string().min(1, "transactionNo là bắt buộc"),
  transType: z.enum(["02", "03"]).default("02"), // 02: hoàn toàn phần, 03: hoàn một phần
});

/**
 * POST /api/payment/vnpay/refund
 * Hoàn tiền giao dịch VNPAY (chỉ Admin)
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin(request);
    if (!user) {
      return ErrorResponses.forbidden();
    }

    const body = await request.json();

    const validation = refundSchema.safeParse(body);
    if (!validation.success) {
      return ErrorResponses.validationError(
        validation.error.issues[0].message
      );
    }

    const { orderId, amount, transDate, transactionNo, transType } =
      validation.data;

    // Kiểm tra order tồn tại và đã PAID
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) {
      return ErrorResponses.notFound("Order");
    }
    if (order.paymentStatus !== "PAID") {
      return errorResponse("Đơn hàng chưa được thanh toán, không thể hoàn tiền", 400);
    }

    // Lấy IP address
    let ipAddr =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";
    ipAddr = ipAddr.split(",")[0].trim();
    if (ipAddr === "::1" || ipAddr === "::ffff:127.0.0.1") {
      ipAddr = "127.0.0.1";
    }

    const result = await refundVNPayTransaction({
      orderId,
      amount,
      transDate,
      transType,
      transactionNo,
      createdBy: user.email,
      ipAddr,
    });

    // Nếu VNPAY trả về thành công, cập nhật trạng thái đơn hàng
    if (result?.vnp_ResponseCode === "00") {
      await prisma.order.update({
        where: { id: orderId },
        data: { paymentStatus: "REFUNDED" },
      });
    }

    return successResponse(result);
  } catch (error) {
    console.error("VNPAY refund error:", error);
    return ErrorResponses.internalError();
  }
}
