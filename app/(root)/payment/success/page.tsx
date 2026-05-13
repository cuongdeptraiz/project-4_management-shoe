'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { UserLayout } from '@/components/layouts/users/UserLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ShoppingBag, ArrowRight, Truck, Mail, Copy } from 'lucide-react';
import { toast } from 'sonner';

function PaymentSuccessPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const orderId = searchParams.get('orderId');
    const transactionNo = searchParams.get('transactionNo');
    const bankCode = searchParams.get('bankCode');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new Event('cart-updated'));
        }
    }, []);

    const copyOrderId = () => {
        if (orderId) {
            navigator.clipboard.writeText(orderId);
            toast.success('Đã sao chép mã đơn hàng');
        }
    };

    return (
        <UserLayout>
            <div className="min-h-[80vh] bg-slate-50/50 flex items-center justify-center py-12 px-4 m-auto">
                <div className="max-w-md w-full">
                    <Card className="border-none shadow-2xl shadow-blue-900/10 rounded-[2.5rem] overflow-hidden bg-white">
                        <div className="bg-emerald-500 h-2 py-0" />
                        <CardHeader className="text-center pt-10 pb-6">
                            <div className="flex justify-center mb-6 relative">
                                <div className="absolute inset-0 bg-emerald-100 animate-ping rounded-full scale-150 opacity-20" />
                                <div className="relative bg-emerald-50 p-5 rounded-full border-4 border-white shadow-sm">
                                    <CheckCircle2 className="h-12 w-12 text-emerald-500" />
                                </div>
                            </div>
                            <CardTitle className="text-3xl font-black text-slate-900 tracking-tight">
                                Tuyệt vời!
                            </CardTitle>
                            <p className="text-slate-500 mt-2 px-6 text-sm leading-relaxed">
                                Giao dịch của bạn đã hoàn tất. <br /> Cảm ơn bạn đã tin tưởng chọn{' '}
                                <span className="text-blue-600 font-bold">Ocean Shoes</span>.
                            </p>
                        </CardHeader>

                        <CardContent className="space-y-6 px-8 pb-10">
                            <div className="bg-blue-50/50 border border-blue-100 rounded-3xl p-5 space-y-4">
                                <div className="flex items-center justify-between border-b border-blue-100 pb-3">
                                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">
                                        Mã đơn hàng
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono font-bold text-blue-900 text-sm">
                                            #{orderId?.slice(0, 10).toUpperCase()}
                                        </span>
                                        <button
                                            onClick={copyOrderId}
                                            className="text-blue-400 hover:text-blue-600 transition-colors"
                                        >
                                            <Copy className="h-3 w-3" />
                                        </button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    {transactionNo && (
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-400">Mã giao dịch:</span>
                                            <span className="text-slate-700 font-medium">{transactionNo}</span>
                                        </div>
                                    )}
                                    {bankCode && (
                                        <div className="flex justify-between text-xs">
                                            <span className="text-slate-400">Ngân hàng:</span>
                                            <span className="text-blue-600 font-bold uppercase">{bankCode}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-4 py-2">
                                <div className="flex gap-4 items-start">
                                    <div className="bg-blue-100 p-2 rounded-xl">
                                        <Mail className="h-4 w-4 text-blue-600" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-bold text-slate-800">Xác nhận email</p>
                                        <p className="text-xs text-slate-500">
                                            Chúng tôi đã gửi thông tin chi tiết đơn hàng vào hộp thư của bạn.
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-4 items-start">
                                    <div className="bg-blue-100 p-2 rounded-xl">
                                        <Truck className="h-4 w-4 text-blue-600" />
                                    </div>
                                    <div className="space-y-1">
                                        <p className="text-sm font-bold text-slate-800">Đang chuẩn bị hàng</p>
                                        <p className="text-xs text-slate-500">
                                            Đôi giày của bạn sẽ được đóng gói và giao đi trong vòng 24h tới.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 pt-4">
                                <Button
                                    className="w-full h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-lg font-bold shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                                    onClick={() => router.push('/profile/orders')}
                                >
                                    Theo dõi đơn hàng
                                </Button>
                                <Button
                                    variant="ghost"
                                    className="w-full h-12 rounded-2xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 gap-2 font-medium"
                                    onClick={() => router.push('/products')}
                                >
                                    <ShoppingBag className="h-4 w-4" />
                                    Tiếp tục mua sắm
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    <p className="text-center mt-8 text-xs text-slate-400">
                        Cần hỗ trợ? Liên hệ{' '}
                        <a href="tel:19001234" className="text-blue-500 hover:underline">
                            Hotline 1900 1234
                        </a>
                    </p>
                </div>
            </div>
        </UserLayout>
    );
}

export default function PaymentSuccessPage() {
    return (
        <Suspense fallback={<UserLayout><div className="min-h-[80vh]" /></UserLayout>}>
            <PaymentSuccessPageContent />
        </Suspense>
    );
}
