import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { comparePassword } from "@/utils/auth";
import { signToken } from "@/utils/jwt";
import { successResponse, errorResponse, ErrorResponses } from "@/utils/response";
import { loginSchema } from "@/utils/validations";

/**
 * POST /api/auth/login
 * Đăng nhập
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = loginSchema.safeParse(body);
    if (!validation.success) {
      return ErrorResponses.validationError(validation.error.issues[0].message);
    }

    const { email, password } = validation.data;

    // Tìm user theo email
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return errorResponse("Email hoặc mật khẩu không đúng", 401);
    }

    // Kiểm tra password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return errorResponse("Email hoặc mật khẩu không đúng", 401);
    }

    // Tạo JWT token
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;

    return successResponse({
      user: userWithoutPassword,
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return ErrorResponses.internalError();
  }
}
