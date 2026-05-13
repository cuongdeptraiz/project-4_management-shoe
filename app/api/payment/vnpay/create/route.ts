import { NextRequest } from 'next/server';
import { prisma } from '@/utils/prisma';
import { requireAuth } from '@/utils/auth';
import { successResponse, errorResponse, ErrorResponses } from '@/utils/response';
import { createVNPayUrl } from '@/utils/vnpay';

/**
 * POST /api/payment/vnpay/create
 * Tạo URL thanh toán VNPAY cho order
 */
export async function POST(request: NextRequest) {
    try {
        const user = await requireAuth(request);
        if (!user) {
            return ErrorResponses.unauthorized();
        }

        const body = await request.json();
        const { orderId } = body;

        if (!orderId) {
            return ErrorResponses.validationError('orderId là bắt buộc');
        }

        // Kiểm tra order tồn tại và thuộc về user
        const order = await prisma.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            return ErrorResponses.notFound('Order');
        }

        if (order.userId !== user.id) {
            return ErrorResponses.forbidden();
        }

        // Kiểm tra order đã thanh toán chưa
        if (order.paymentStatus === 'PAID') {
            return errorResponse('Đơn hàng đã được thanh toán', 400);
        }

        // Lấy IP address và normalize về IPv4
        let ipAddr = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || '127.0.0.1';

        // Lấy IP đầu tiên nếu có nhiều IP
        ipAddr = ipAddr.split(',')[0].trim();

        // Chuyển IPv6 localhost thành IPv4
        if (ipAddr === '::1' || ipAddr === '::ffff:127.0.0.1') {
            ipAddr = '127.0.0.1';
        }

        // Tạo VNPAY URL
        const paymentUrl = createVNPayUrl({
            orderId: order.id,
            amount: Number(order.totalAmount),
            orderInfo: `Thanh toan don hang ${order.id}`,
            ipAddr: ipAddr,
        });

        return successResponse({
            paymentUrl,
            orderId: order.id,
            amount: Number(order.totalAmount),
        });
    } catch (error) {
        console.error('Create VNPAY payment error:', error);
        return ErrorResponses.internalError();
    }
}
