import { NextRequest } from "next/server";
import { getCurrentUser } from "@/utils/auth";
import { successResponse, ErrorResponses } from "@/utils/response";

/**
 * GET /api/auth/profile
 * Lấy thông tin profile của user hiện tại
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return ErrorResponses.unauthorized();
    }

    return successResponse(user);
  } catch (error) {
    console.error("Get profile error:", error);
    return ErrorResponses.internalError();
  }
}
