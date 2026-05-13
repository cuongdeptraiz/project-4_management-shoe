import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { hashPassword } from "@/utils/auth";
import { signToken } from "@/utils/jwt";
import { successResponse, errorResponse, ErrorResponses } from "@/utils/response";
import { registerSchema } from "@/utils/validations";

/**
 * POST /api/auth/register
 * Đăng ký tài khoản mới
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validation = registerSchema.safeParse(body);
    if (!validation.success) {
      return ErrorResponses.validationError(validation.error.issues[0].message);
    }

    const { email, password, name } = validation.data;

    // Kiểm tra email đã tồn tại
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return errorResponse("Email đã được sử dụng", 400);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Tạo user mới
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: "USER",
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    // Tạo JWT token
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return successResponse(
      {
        user,
        token,
      },
      201
    );
  } catch (error) {
    console.error("Register error:", error);
    return ErrorResponses.internalError();
  }
}
