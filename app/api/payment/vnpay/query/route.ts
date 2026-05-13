import { NextRequest } from "next/server";
import { requireAuth } from "@/utils/auth";
import { errorResponse, successResponse, ErrorResponses } from "@/utils/response";
import { queryVNPayTransaction } from "@/utils/vnpay";
import { z } from "zod";

const querySchema = z.object({
  orderId: z.string().min(1, "orderId là bắt buộc"),
  transDate: z
    .string()
    .min(14, "transDate phải có định dạng YYYYMMDDHHmmss")
    .max(14),
});

/**
 * POST /api/payment/vnpay/query
 * Truy vấn kết quả thanh toán từ VNPAY
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return ErrorResponses.unauthorized();
    }

    const body = await request.json();

    const validation = querySchema.safeParse(body);
    if (!validation.success) {
      return ErrorResponses.validationError(
        validation.error.issues[0].message
      );
    }

    const { orderId, transDate } = validation.data;

    // Lấy IP address
    let ipAddr =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";
    ipAddr = ipAddr.split(",")[0].trim();
    if (ipAddr === "::1" || ipAddr === "::ffff:127.0.0.1") {
      ipAddr = "127.0.0.1";
    }

    const result = await queryVNPayTransaction({ orderId, transDate, ipAddr });

    return successResponse(result);
  } catch (error) {
    console.error("VNPAY query transaction error:", error);
    return ErrorResponses.internalError();
  }
}
