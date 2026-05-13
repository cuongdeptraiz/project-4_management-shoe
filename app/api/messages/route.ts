import { NextRequest } from "next/server";
import { prisma } from "@/utils/prisma";
import { requireAuth } from "@/utils/auth";
import { successResponse, ErrorResponses } from "@/utils/response";
import { sendMessageSchema } from "@/utils/validations";

/**
 * POST /api/messages
 * Gửi tin nhắn
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return ErrorResponses.unauthorized();
    }

    const body = await request.json();

    // Validate input
    const validation = sendMessageSchema.safeParse(body);
    if (!validation.success) {
      return ErrorResponses.validationError(validation.error.issues[0].message);
    }

    const { receiverId, content } = validation.data;

    // Kiểm tra receiver tồn tại
    const receiver = await prisma.user.findUnique({
      where: { id: receiverId },
    });

    if (!receiver) {
      return ErrorResponses.notFound("Receiver");
    }

    // Tạo message mới
    const message = await prisma.message.create({
      data: {
        senderId: user.id,
        receiverId,
        content,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return successResponse(message, 201);
  } catch (error) {
    console.error("Send message error:", error);
    return ErrorResponses.internalError();
  }
}

/**
 * GET /api/messages
 * Lấy danh sách conversations (người đã nhắn tin với user)
 */
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    if (!user) {
      return ErrorResponses.unauthorized();
    }

    // Lấy tất cả messages liên quan đến user
    const messages = await prisma.message.findMany({
      where: {
        OR: [{ senderId: user.id }, { receiverId: user.id }],
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        receiver: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Group by conversation partner
    const conversationsMap = new Map();

    messages.forEach((msg) => {
      const partnerId = msg.senderId === user.id ? msg.receiverId : msg.senderId;
      const partner = msg.senderId === user.id ? msg.receiver : msg.sender;

      if (!conversationsMap.has(partnerId)) {
        conversationsMap.set(partnerId, {
          partner,
          lastMessage: msg,
          unreadCount: 0,
        });
      }

      // Count unread messages (received by current user)
      if (msg.receiverId === user.id && !msg.isRead) {
        const conv = conversationsMap.get(partnerId);
        conv.unreadCount++;
      }
    });

    const conversations = Array.from(conversationsMap.values());

    return successResponse(conversations);
  } catch (error) {
    console.error("Get conversations error:", error);
    return ErrorResponses.internalError();
  }
}
