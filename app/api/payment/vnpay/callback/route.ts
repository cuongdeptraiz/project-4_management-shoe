import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/utils/prisma';
import { verifyVNPayCallback } from '@/utils/vnpay';

/**
 * GET /api/payment/vnpay/callback
 * Xử lý callback từ VNPAY (IPN - Instant Payment Notification)
 */
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const vnpParams: any = {};

        // Convert searchParams to object
        searchParams.forEach((value, key) => {
            vnpParams[key] = value;
        });

        // Verify callback
        const { isValid, data } = verifyVNPayCallback(vnpParams);

        if (!isValid) {
            // Redirect về trang thất bại
            return NextResponse.redirect(new URL(`/payment/failed?reason=invalid_signature`, request.url));
        }

        const { orderId, responseCode, transactionNo, bankCode, payDate } = data;

        // Kiểm tra order tồn tại
        const order = await prisma.order.findUnique({
            where: { id: orderId },
        });

        if (!order) {
            return NextResponse.redirect(new URL(`/payment/failed?reason=order_not_found`, request.url));
        }

        if (responseCode === '00') {
            // Lấy thông tin order với items để trừ số lưognj tồn
            const orderWithItems = await prisma.order.findUnique({
                where: { id: orderId },
                include: {
                    items: true,
                },
            });

            if (!orderWithItems) {
                return NextResponse.redirect(new URL(`/payment/failed?reason=order_not_found`, request.url));
            }

            // Cập nhật payment status và trừ stock
            await prisma.$transaction(async (tx) => {
                // Cập nhật đơn hàng
                await tx.order.update({
                    where: { id: orderId },
                    data: {
                        paymentStatus: 'PAID',
                        status: 'PROCESSING', // Tự động chuyển sang processing khi đã thanh toán
                    },
                });

                // Trừ stock cho các items
                for (const item of orderWithItems.items) {
                    await tx.productVariant.update({
                        where: { id: item.variantId },
                        data: {
                            stock: {
                                decrement: item.quantity,
                            },
                        },
                    });
                }

                // Xóa cart items của user
                const cart = await tx.cart.findUnique({
                    where: { userId: orderWithItems.userId },
                });

                if (cart) {
                    await tx.cartItem.deleteMany({
                        where: { cartId: cart.id },
                    });
                }
            });

            // Redirect về trang thành công
            return NextResponse.redirect(
                new URL(
                    `/payment/success?orderId=${orderId}&transactionNo=${transactionNo}&bankCode=${bankCode}`,
                    request.url,
                ),
            );
        } else {
            // Thanh toán thất bại
            await prisma.order.update({
                where: { id: orderId },
                data: {
                    paymentStatus: 'FAILED',
                },
            });

            return NextResponse.redirect(
                new URL(`/payment/failed?orderId=${orderId}&responseCode=${responseCode}`, request.url),
            );
        }
    } catch (error) {
        console.error('VNPAY callback error:', error);
        return NextResponse.redirect(new URL(`/payment/failed?reason=server_error`, request.url));
    }
}
